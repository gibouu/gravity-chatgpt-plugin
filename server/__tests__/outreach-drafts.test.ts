import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { Db } from "@/lib/db/client";
import { ID, seedFixture } from "@/lib/network/__tests__/trend-fixture";
import { markNotPerson } from "@/lib/network/not-people";
import { addFact, getAccount, setSharing } from "@/lib/network/pg-store";
import { recordConnectedMailEvents } from "@/lib/sync/ingest";
import { gravityMcpServer } from "../server";
import { freshDb } from "./helpers";

let db: Db;
let client: Client;
let server: ReturnType<typeof gravityMcpServer>;
let allowed: boolean;
let beforeRecheck: () => Promise<void>;
const route = { person_id: ID.james, introducer_id: ID.lena };
const firstDraft = "Hi Lena,\n\nCould you introduce me to James? I have been working on reducing the time it takes to close the books.\n  Sam";
const secondDraft = "Hi Lena,\n\nCan I ask you to introduce me to James so we can discuss a finance operations pilot?\nSam";

beforeEach(async () => {
  db = await freshDb();
  await seedFixture(db, new Date().toISOString().slice(0, 10));
  const account = (await getAccount(db, ID.sam))!;
  allowed = true;
  beforeRecheck = async () => {};
  server = gravityMcpServer({ db, account, prospects: async () => [] }, {
    versionKey: "test-only",
    recheck: async () => {
      await beforeRecheck();
      return allowed;
    },
  });
  client = new Client({ name: "gravity-review-test", version: "0.1.0" });
  const [consumer, creator] = InMemoryTransport.createLinkedPair();
  await Promise.all([server.connect(creator), client.connect(consumer)]);
});

afterEach(async () => {
  await client?.close();
  await server?.close();
});

const preview = () => client.callTool({ name: "preview_outreach_draft", arguments: route });
const save = (version: string, text: string, approved = true) => client.callTool({
  name: "save_outreach_draft", arguments: { ...route, version, text, approved },
});

async function version() {
  const result = await preview();
  expect(result.structuredContent).toMatchObject({
    outcome: "preview", recipient: "Lena Brandt", version: expect.any(String), text: expect.any(String),
  });
  return (result.structuredContent as { version: string }).version;
}

const stored = () => db.query<{ id: string; draft: string; status: string }>(
  "select id, draft, status from asks where asker_id = $1 and person_id = $2", [ID.sam, ID.james],
);

const directRoute = { person_id: ID.ines };
const directText = "Hi Ines,\n\nI would love to catch up and hear what you are working on.\n\nSam";
const editedDirectText = "Hi Ines,\n\nCould we catch up next week?\n\nSam";
const previewDirect = (personId: string = ID.ines) => client.callTool({ name: "preview_direct_outreach_draft", arguments: { person_id: personId } });
const saveDirect = (version: string, text: string, approved = true) => client.callTool({
  name: "save_direct_outreach_draft", arguments: { ...directRoute, version, text, approved },
});
const storedDirect = () => db.query<{ id: string; draft: string; revision: string }>(
  "select id, draft, revision::text from direct_outreach_drafts where owner_id = $1 and person_id = $2", [ID.sam, ID.ines],
);

async function proveDirect() {
  const today = new Date().toISOString().slice(0, 10);
  const at = new Date(Date.parse(`${today}T00:00:00Z`) - 4 * 86_400_000).toISOString().slice(0, 10);
  await db.query(
    `insert into google_connections (account_id, source, google_sub, google_email, scopes, refresh_token)
     values ($1, 'gmail', 'sam-google', 'sam@northwind.example', 'gmail.metadata', 'sealed-test-token')`,
    [ID.sam],
  );
  await db.query(
    `insert into sync_state (account_id, source, identity, last_sync_at)
     values ($1, 'gmail', 'sam-google', now())`,
    [ID.sam],
  );
  const [event] = await db.query<{ id: string }>(
    `insert into events (owner_id, person_id, kind, direction, at, source, source_ref)
     values ($1, $2, 'email', 'in', $3::date, 'mail', 'connected-gmail-ines')
     returning id::text as id`,
    [ID.sam, ID.ines, at],
  );
  await recordConnectedMailEvents(db, { accountId: ID.sam, source: "gmail", identity: "sam-google" }, [{ eventId: event.id, at }]);
  await addFact(db, { personId: ID.ines, field: "name", value: "Ines Roux", source: "mail", ownerId: ID.sam });
}

describe("review and approved save", () => {
  it("makes both tools app-only, previews without saving and requires approval", async () => {
    const { tools } = await client.listTools();
    const reads = tools.find(({ name }) => name === "preview_outreach_draft");
    const writes = tools.find(({ name }) => name === "save_outreach_draft");
    expect(reads).toMatchObject({ _meta: { ui: { visibility: ["app"] } }, annotations: { readOnlyHint: true } });
    expect(writes).toMatchObject({ _meta: { ui: { visibility: ["app"] } }, annotations: { readOnlyHint: false, idempotentHint: true } });
    const current = await version();
    expect(await stored()).toEqual([]);
    expect((await save(current, firstDraft, false)).isError).toBe(true);
    expect((await save(current, "   ")).isError).toBe(true);
    expect(await stored()).toEqual([]);
  });

  it("saves exactly the approved edited text once, including on concurrent retry", async () => {
    const current = await version();
    const [initial, retry] = await Promise.all([save(current, firstDraft), save(current, firstDraft)]);
    expect(retry.structuredContent).toEqual(initial.structuredContent);
    expect(initial.structuredContent).toMatchObject({ outcome: "saved", sent: false });
    const id = (initial.structuredContent as { ask_id: string }).ask_id;
    expect(await stored()).toEqual([{ id, draft: firstDraft, status: "drafted" }]);
    expect((await preview()).structuredContent).toMatchObject({ outcome: "preview", text: firstDraft });
  });

  it("rejects a stale edit and only updates a draft after a fresh preview", async () => {
    const initialVersion = await version();
    expect((await save(initialVersion, firstDraft)).structuredContent).toMatchObject({ outcome: "saved" });
    expect((await save(initialVersion, secondDraft)).structuredContent).toMatchObject({ outcome: "conflict" });
    expect(await stored()).toMatchObject([{ draft: firstDraft }]);
    const editVersion = await version();
    expect(editVersion).not.toBe(initialVersion);
    expect((await save(editVersion, secondDraft)).structuredContent).toMatchObject({ outcome: "saved", sent: false });
    expect(await stored()).toMatchObject([{ draft: secondDraft, status: "drafted" }]);
  });

  it("leaves no draft when the request is cancelled before the transaction writes", async () => {
    const current = await version();
    const started = Promise.withResolvers<void>();
    const proceed = Promise.withResolvers<void>();
    beforeRecheck = async () => {
      started.resolve();
      await proceed.promise;
    };
    const cancellation = new AbortController();
    const pending = client.callTool({
      name: "save_outreach_draft", arguments: { ...route, version: current, text: firstDraft, approved: true },
    }, undefined, { signal: cancellation.signal });
    await started.promise;
    cancellation.abort();
    try {
      await expect(pending).rejects.toThrow();
    } finally {
      proceed.resolve();
    }
    expect(await stored()).toEqual([]);
  });

  it("refuses a revoked grant or route after preview and leaves no stored draft", async () => {
    const current = await version();
    allowed = false;
    expect((await save(current, firstDraft)).structuredContent).toMatchObject({ outcome: "unavailable" });
    allowed = true;
    await setSharing(db, ID.lena, "mail", false);
    await setSharing(db, ID.lena, "calendar", false);
    expect((await save(current, firstDraft)).structuredContent).toMatchObject({ outcome: "unavailable" });
    expect(await stored()).toEqual([]);
  });
});

describe("direct message to a connected email contact", () => {
  it("requires live own-mail proof and keeps preview read-only", async () => {
    const { tools } = await client.listTools();
    expect(tools.find(({ name }) => name === "preview_direct_outreach_draft")).toMatchObject({
      _meta: { ui: { visibility: ["app"] } }, annotations: { readOnlyHint: true },
    });
    expect(tools.find(({ name }) => name === "save_direct_outreach_draft")).toMatchObject({
      _meta: { ui: { visibility: ["app"] } }, annotations: { readOnlyHint: false, idempotentHint: true },
    });
    expect((await previewDirect()).structuredContent).toMatchObject({ outcome: "unavailable" });
    expect((await previewDirect(ID.james)).structuredContent).toMatchObject({ outcome: "unavailable" });
    await proveDirect();
    const preview = await previewDirect();
    expect(preview.structuredContent).toMatchObject({
      outcome: "preview", kind: "direct", person_id: ID.ines, recipient: "Ines Roux",
      text: expect.any(String), version: expect.any(String),
    });
    expect(await storedDirect()).toEqual([]);
    expect(await stored()).toEqual([]);
    const version = (preview.structuredContent as { version: string }).version;
    expect((await saveDirect(version, directText, false)).isError).toBe(true);
    expect((await saveDirect(version, "   ")).isError).toBe(true);
    expect(await storedDirect()).toEqual([]);
  });

  it("saves only the approved text in its own table, retries safely, and rejects stale edits", async () => {
    await proveDirect();
    const initial = (await previewDirect()).structuredContent as { version: string };
    const [saved, retry] = await Promise.all([saveDirect(initial.version, directText), saveDirect(initial.version, directText)]);
    expect(saved.structuredContent).toEqual(retry.structuredContent);
    expect(saved.structuredContent).toMatchObject({ outcome: "saved", kind: "direct", draft_id: expect.any(String), sent: false });
    const id = (saved.structuredContent as { draft_id: string }).draft_id;
    expect(await storedDirect()).toEqual([{ id, draft: directText, revision: "1" }]);
    expect(await stored()).toEqual([]);
    expect((await previewDirect()).structuredContent).toMatchObject({ text: directText });
    expect((await saveDirect(initial.version, editedDirectText)).structuredContent).toMatchObject({ outcome: "conflict" });
    const fresh = (await previewDirect()).structuredContent as { version: string };
    expect((await saveDirect(fresh.version, editedDirectText)).structuredContent).toMatchObject({ outcome: "saved", draft_id: id, sent: false });
    expect(await storedDirect()).toEqual([{ id, draft: editedDirectText, revision: "2" }]);
  });

  it("rechecks consent and mailbox health, and erases the draft with the owner's mail tie", async () => {
    await proveDirect();
    const { version } = (await previewDirect()).structuredContent as { version: string };
    allowed = false;
    expect((await saveDirect(version, directText)).structuredContent).toMatchObject({ outcome: "unavailable" });
    allowed = true;
    await db.query(
      "update sync_state set last_error = 'revoked' where account_id = $1 and source = 'gmail' and identity = 'sam-google'",
      [ID.sam],
    );
    expect((await saveDirect(version, directText)).structuredContent).toMatchObject({ outcome: "unavailable" });
    await db.query(
      "update sync_state set last_error = null where account_id = $1 and source = 'gmail' and identity = 'sam-google'",
      [ID.sam],
    );
    expect((await saveDirect(version, directText)).structuredContent).toMatchObject({ outcome: "saved" });
    expect(await markNotPerson(db, ID.sam, ID.ines)).toBe("Ines Roux");
    // Omar's LinkedIn tie still keeps the person, but Sam's private draft is gone.
    expect(await db.query("select id from people where id = $1", [ID.ines])).toEqual([{ id: ID.ines }]);
    expect(await storedDirect()).toEqual([]);
    expect((await previewDirect()).structuredContent).toMatchObject({ outcome: "unavailable" });
  });
});
