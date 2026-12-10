import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { Db } from "@/lib/db/client";
import { dayBefore, ID, noah, seedFixture, TODAY } from "@/lib/network/__tests__/trend-fixture";
import { addFact, getAccount } from "@/lib/network/pg-store";
import { watch } from "@/lib/network/watches";
import { NETWORK_BRIEF_URI } from "../network-brief";
import { gravityMcpServer } from "../server";
import { freshDb } from "./helpers";

let db: Db;
let client: Client;
let server: ReturnType<typeof gravityMcpServer>;

beforeEach(async () => {
  db = await freshDb();
  await seedFixture(db);
  const account = (await getAccount(db, ID.sam))!;
  const buyer = noah();
  buyer.hooks = [{
    kind: "upcoming_talk",
    title: "Warehouses that run themselves",
    url: "https://example.com/talk",
    date: dayBefore(-20),
    upcoming: true,
    source: "fixture",
  }];
  await watch(db, account, { prospectId: buyer.id }, [buyer]);
  server = gravityMcpServer({ db, account, prospects: async () => [buyer], today: TODAY });
  client = new Client({ name: "gravity-brief-test", version: "0.1.0" });
  const [consumer, creator] = InMemoryTransport.createLinkedPair();
  await Promise.all([server.connect(creator), client.connect(consumer)]);
});

afterEach(async () => {
  await client?.close();
  await server?.close();
});

const call = (args: Record<string, unknown> = {}) => client.callTool({ name: "network_brief", arguments: args });

describe("the Gravity network brief app", () => {
  it("registers a read-only MCP App for the sidebar and thread, with a useful text result", async () => {
    const { tools } = await client.listTools();
    const tool = tools.find(({ name }) => name === "network_brief");
    expect(tool?.annotations?.readOnlyHint).toBe(true);
    expect(tool?._meta).toMatchObject({
      ui: { resourceUri: NETWORK_BRIEF_URI },
      "openai/ui": { entrypoints: [{ type: "global" }, { type: "thread" }] },
    });
    const { contents } = await client.readResource({ uri: NETWORK_BRIEF_URI });
    expect(contents[0]).toMatchObject({ mimeType: "text/html;profile=mcp-app", text: expect.stringContaining('request("ui/initialize"') });
    const result = await call();
    expect(result).toMatchObject({
      structuredContent: {
        view: "brief",
        window: 30,
        people: expect.arrayContaining([expect.objectContaining({
          name: "Noah Berger",
          direction: "warmer",
          signals: [expect.objectContaining({ source: "fixture", url: "https://example.com/talk", date: dayBefore(-20) })],
        })]),
      },
      content: [expect.objectContaining({ text: expect.stringContaining("https://example.com/talk") })],
    });
    expect(JSON.stringify(result)).not.toMatch(/northwind\.example|@ledgerline\.example|p-daniel/);
  });

  it("keeps a steady contact's best route and next move when only their news changed", async () => {
    const account = (await getAccount(db, ID.sam))!;
    await watch(db, account, { personId: ID.james }, []);
    await watch(db, account, { personId: ID.ines }, []);
    for (const [personId, company] of [[ID.james, "Ledgerline Group"], [ID.ines, "Foundry Labs"]]) {
      await addFact(db, { personId, field: "company", value: "Old Company", source: "manual", ownerId: ID.sam, observedAt: dayBefore(200) });
      await addFact(db, { personId, field: "company", value: company, source: "manual", ownerId: ID.sam, observedAt: dayBefore(4) });
    }
    await db.query("update facts set observed_at = $1::timestamptz where field = 'company' and person_id = any($2::text[]) and source <> 'manual'", [dayBefore(220), [ID.james, ID.ines]]);
    const result = await call({ window: 7 });
    expect(result.structuredContent).toMatchObject({
      view: "brief",
      people: expect.arrayContaining([
        expect.objectContaining({
          personId: ID.james,
          direction: "steady",
          route: { kind: "intro", who: "Lena Brandt", label: "strong" },
          move: expect.objectContaining({ kind: "ask_intro" }),
          signals: [expect.objectContaining({ text: "Now at Ledgerline Group (was Old Company)" })],
        }),
        expect.objectContaining({
          personId: ID.ines,
          direction: "steady",
          route: expect.objectContaining({ kind: "direct" }),
          move: expect.objectContaining({ kind: "message_direct" }),
          signals: [expect.objectContaining({ text: "Now at Foundry Labs (was Old Company)" })],
        }),
        expect.objectContaining({ personId: null, prospectId: "prospect-noah", route: null }),
      ]),
    });
  });

  it("shows both legs of a consented route and asks the user to choose an ambiguous person", async () => {
    for (const [personId, company] of [[ID.james, "Ledgerline"], [ID.ines, "Ledgerline Labs"]]) {
      await addFact(db, { personId, field: "company", value: company, source: "manual", ownerId: ID.sam });
    }
    const choice = await call({ person: "Ledgerline" });
    expect(choice.structuredContent).toMatchObject({
      view: "choices",
      people: expect.arrayContaining([expect.objectContaining({ id: ID.james }), expect.objectContaining({ id: ID.ines })]),
    });
    const focused = await call({ person: ID.james });
    expect(focused.structuredContent).toMatchObject({
      view: "person",
      person: {
        name: "James Okafor",
        direct: null,
        paths: [expect.objectContaining({
          who: "Lena Brandt",
          toIntroducer: expect.objectContaining({ label: "good" }),
          toTarget: expect.objectContaining({ label: "strong" }),
        })],
      },
    });
    expect((await call({ person: ID.daniel })).structuredContent).toMatchObject({ view: "empty" });
    expect((await call({ person: "  " })).isError).toBe(true);
    expect((await call({ window: 14 })).isError).toBe(true);
  });

  it("returns the same brief on retry and leaves Gravity watches and asks alone", async () => {
    const snapshot = () => db.query<{ watches: number; asks: number }>(
      "select (select count(*)::int from watches) as watches, (select count(*)::int from asks) as asks",
    );
    const before = await snapshot();
    const first = await call({ window: 7 });
    const retry = await call({ window: 7 });
    expect(retry.structuredContent).toEqual(first.structuredContent);
    expect(await snapshot()).toEqual(before);
  });
});
