import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { Db } from "@/lib/db/client";
import { ID, seedFixture } from "@/lib/network/__tests__/trend-fixture";
import { getAccount, setSharing } from "@/lib/network/pg-store";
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
