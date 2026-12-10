import { createHmac, randomUUID } from "node:crypto";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";
import type { Db } from "../db/client";
import { askDraft } from "../network/intros";
import { AlreadyAskedError, insertAsk } from "../network/pg-store";
import type { ToolContext } from "./tools";

export interface OutreachDraftAccess {
  /** Bound to the authenticated MCP connection. Kept on the server. */
  versionKey: string;
  /** Check the access grant inside the same transaction as the write. */
  recheck: (db: Db) => Promise<boolean>;
}

type Route = { person_id: string; introducer_id: string };
type ApprovedDraft = Route & { version: string; text: string };
type StoredDraft = { id: string; introducer_id: string | null; draft: string | null; revision: string };
type Refusal = { outcome: "conflict" | "unavailable"; message: string };
type Preview = Route & { outcome: "preview"; recipient: string; text: string; version: string };
type Saved = { outcome: "saved"; ask_id: string; sent: false };

const missing: Refusal = { outcome: "unavailable", message: "This introduction route is unavailable. Refresh Gravity and check the route." };
const changed: Refusal = { outcome: "conflict", message: "The draft changed. Preview the latest version before saving." };
const differentIntroducer: Refusal = { outcome: "conflict", message: "A draft already exists with a different introducer. Open that route to review it." };

const routeSchema = {
  person_id: z.string().trim().min(1).max(200).describe("The Gravity person ID in the selected route."),
  introducer_id: z.string().trim().min(1).max(200).describe("The Gravity member ID of the selected introducer."),
};

function versionFor(access: OutreachDraftAccess, accountId: string, route: Route, draft?: StoredDraft) {
  return createHmac("sha256", access.versionKey)
    .update(JSON.stringify(["gravity:outreach-draft:v1", accountId, route.person_id, route.introducer_id, draft]))
    .digest("hex");
}

async function currentDraft(db: Db, accountId: string, personId: string, lock = false) {
  const [draft] = await db.query<StoredDraft>(
    `select id, introducer_id, draft, at::text as revision
     from asks where asker_id = $1 and person_id = $2 and status = 'drafted'${lock ? " for update" : ""}`,
    [accountId, personId],
  );
  return draft;
}

async function previewDraft(ctx: ToolContext, access: OutreachDraftAccess, route: Route): Promise<Preview | Refusal> {
  if (ctx.demo) return missing;
  const preview = await askDraft(ctx.db, ctx.account, route.person_id, route.introducer_id);
  if (!preview.ok) return { outcome: "unavailable", message: preview.error };
  const existing = await currentDraft(ctx.db, ctx.account.id, route.person_id);
  if (existing && existing.introducer_id !== route.introducer_id) return differentIntroducer;
  return {
    outcome: "preview",
    ...route,
    recipient: preview.introducer,
    text: existing?.draft ?? preview.text,
    version: versionFor(access, ctx.account.id, route, existing),
  };
}

async function saveDraft(ctx: ToolContext, access: OutreachDraftAccess, approved: ApprovedDraft, signal: AbortSignal): Promise<Saved | Refusal> {
  if (ctx.demo) return missing;
  const accountId = ctx.account.id;
  const personId = approved.person_id;
  const introducerId = approved.introducer_id;
  return ctx.db.tx(async (db) => {
    signal.throwIfAborted();
    await db.query("select pg_advisory_xact_lock(hashtext('gravity:intro-target:' || $1))", [personId]);
    // Hold the selected owner, share and target through the consent check and
    // save. A hide uses the target FK, as does deleting the target itself.
    const accounts = await db.query("select id from accounts where id = any($1::text[]) order by id for share", [[accountId, introducerId]]);
    const people = await db.query("select id from people where id = $1 for update", [personId]);
    if (accounts.length !== 2 || !people.length || !await access.recheck(db)) return missing;
    const shares = await db.query(
      `select owner_id, grantee_id from shares
       where (owner_id = $2 and grantee_id = $1) or (owner_id = $1 and grantee_id = $2)
       order by id for share`,
      [accountId, introducerId],
    );
    if (!shares.some((share) => share.owner_id === introducerId)) return missing;
    const check = await askDraft(db, ctx.account, personId, introducerId);
    if (!check.ok) return { outcome: "unavailable", message: check.error };
    const existing = await currentDraft(db, accountId, personId, true);
    if (existing && existing.introducer_id !== introducerId) return differentIntroducer;
    // The exact same approved text is already saved if a previous reply was lost.
    if (existing?.draft === approved.text) return { outcome: "saved", ask_id: existing.id, sent: false };
    if (versionFor(access, accountId, approved, existing) !== approved.version) return changed;

    signal.throwIfAborted();
    if (existing) {
      await db.query(
        "update asks set draft = $1, at = clock_timestamp() where id = $2 and asker_id = $3 and status = 'drafted'",
        [approved.text, existing.id, accountId],
      );
      signal.throwIfAborted();
      return { outcome: "saved", ask_id: existing.id, sent: false };
    }
    const id = `ask-${randomUUID()}`;
    const saved = await insertAsk(db, {
      id,
      askerId: accountId,
      introducerId,
      contactId: personId,
      at: new Date().toISOString(),
      status: "drafted",
      draft: approved.text,
    }, { guardRecent: true });
    signal.throwIfAborted();
    // Another Gravity entry point may win the unique constraint for an open draft.
    if (saved.introducerId !== introducerId || saved.draft !== approved.text) return changed;
    return { outcome: "saved", ask_id: saved.id, sent: false };
  });
}

function wireResult(result: Preview | Saved | Refusal): CallToolResult {
  const { outcome } = result;
  return {
    content: [{ type: "text", text: outcome === "preview" ? "Review and edit the intro draft in Gravity." : outcome === "saved" ? "Saved as an unsent Gravity draft." : result.message }],
    structuredContent: result,
  };
}

function safely(action: () => Promise<Preview | Saved | Refusal>, signal: AbortSignal) {
  return Promise.resolve().then(async () => {
    signal.throwIfAborted();
    return wireResult(await action());
  }).catch((error: unknown) => {
    if (signal.aborted) return wireResult({ outcome: "unavailable", message: "Cancelled." });
    if (error instanceof AlreadyAskedError) return wireResult({ outcome: "unavailable", message: error.message });
    const sqlState = typeof error === "object" && error && "code" in error ? error.code : undefined;
    if (sqlState === "40P01" || sqlState === "40001") return wireResult(changed);
    // Do not send a database error or draft text to the client or logs.
    return wireResult({ outcome: "unavailable", message: "Gravity could not complete this request. Try again." });
  });
}

export function registerOutreachDrafts(server: McpServer, ctx: ToolContext, access?: OutreachDraftAccess) {
  const app = { securitySchemes: [{ type: "oauth2", scopes: ["gravity"] }], ui: { visibility: ["app"] } };
  server.registerTool("preview_outreach_draft", {
    title: "Preview intro draft",
    description: "Open an editable, unsent Gravity draft for a selected introduction route. Does not save.",
    inputSchema: routeSchema,
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
    _meta: app,
  }, (args, extra) => safely(() => access ? previewDraft(ctx, access, args) : Promise.resolve(missing), extra.signal));

  server.registerTool("save_outreach_draft", {
    title: "Save approved intro draft",
    description: "Save the exact intro draft approved in the Gravity panel. Does not send, post, or notify anyone.",
    inputSchema: {
      ...routeSchema,
      text: z.string().max(4000).refine((value) => value.trim().length > 0, "Enter the approved draft text."),
      version: z.string().regex(/^[0-9a-f]{64}$/),
      approved: z.literal(true).describe("The user explicitly approved saving this exact text after preview."),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: false },
    _meta: app,
  }, (args, extra) => safely(() => access ? saveDraft(ctx, access, args, extra.signal) : Promise.resolve(missing), extra.signal));
}
