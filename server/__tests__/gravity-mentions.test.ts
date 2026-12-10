import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { Db } from "@/lib/db/client";
import { ID, seedFixture, TODAY } from "@/lib/network/__tests__/trend-fixture";
import { getAccount, setHidden } from "@/lib/network/pg-store";
import { gravityMcpServer } from "../server";
import { freshDb } from "./helpers";

const SEARCH = "search_people_mentions";
const resourceUri = (personId: string) => `gravity://person/${personId}`;

let db: Db;
let client: Client;
let server: ReturnType<typeof gravityMcpServer>;

beforeEach(async () => {
  db = await freshDb();
  await seedFixture(db);
  const account = (await getAccount(db, ID.sam))!;
  server = gravityMcpServer({ db, account, prospects: async () => [], today: TODAY });
  client = new Client({ name: "gravity-mentions-test", version: "0.1.0" });
  const [user, host] = InMemoryTransport.createLinkedPair();
  await Promise.all([server.connect(host), client.connect(user)]);
});

afterEach(async () => {
  await client?.close();
  await server?.close();
});

const search = (query: string) => client.callTool({ name: SEARCH, arguments: { query } });

describe("Gravity composer mentions", () => {
  it("advertises the app-only, read-only mention search capability", async () => {
    expect(client.getServerCapabilities()).toMatchObject({
      extensions: { "openai/mentions": { searchTool: SEARCH } },
    });
    expect((await client.listTools()).tools.find(({ name }) => name === SEARCH)).toMatchObject({
      annotations: { readOnlyHint: true },
      _meta: { ui: { visibility: ["app"] } },
    });
    expect((await client.listResourceTemplates()).resourceTemplates).toEqual(expect.arrayContaining([
      expect.objectContaining({ uriTemplate: "gravity://person/{personId}" }),
    ]));
  });

  it("returns consented results as named resource links and keeps retries read-only", async () => {
    const result = await search("Ledgerline");
    expect(result.content).toEqual([]);
    expect(result.structuredContent).toEqual({
      items: [expect.objectContaining({ type: "resource_link", name: "James Okafor", uri: resourceUri(ID.james) })],
    });
    expect((await search("Ines")).structuredContent).toEqual({
      items: [expect.objectContaining({ type: "resource_link", name: "Ines Roux", uri: resourceUri(ID.ines) })],
    });
    expect(await search("Ledgerline")).toEqual(result);
    expect(JSON.stringify(result)).not.toMatch(/Daniel|@ledgerline\.example/);
    expect((await search("")).structuredContent).toEqual({ items: [] });
    expect((await search("james@ledgerline.example")).structuredContent).toEqual({ items: [] });
    expect((await client.callTool({ name: SEARCH, arguments: {} })).isError).toBe(true);

    const canceled = new AbortController();
    canceled.abort(new Error("Search canceled"));
    await expect(client.callTool({ name: SEARCH, arguments: { query: "Ledgerline" } }, undefined, {
      signal: canceled.signal,
    })).rejects.toThrow("Search canceled");
    expect(await search("Ledgerline")).toEqual(result);
  });

  it("reads minimal person context and rechecks permission after a selection", async () => {
    const resource = (await client.readResource({ uri: resourceUri(ID.james) })).contents[0];
    expect("text" in resource && JSON.parse(resource.text)).toMatchObject({ id: ID.james, name: "James Okafor" });
    expect(JSON.stringify(resource)).not.toMatch(/@ledgerline\.example|Lena Brandt/);
    await expect(client.readResource({ uri: resourceUri(ID.daniel) })).rejects.toMatchObject({ code: -32002 });

    await setHidden(db, ID.lena, ID.james, true);
    try {
      await expect(client.readResource({ uri: resourceUri(ID.james) })).rejects.toMatchObject({ code: -32002 });
      expect((await search("James Okafor")).structuredContent).toEqual({ items: [] });
    } finally {
      await setHidden(db, ID.lena, ID.james, false);
    }
  });
});
