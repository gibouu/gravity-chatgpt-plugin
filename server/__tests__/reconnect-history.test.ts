import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { Db } from "@/lib/db/client";
import { freshDb } from "@/lib/db/__tests__/fresh-db";
import { getAccount } from "@/lib/network/pg-store";
import { registerReconnectHistory } from "../reconnect-history";

const tool = "reconnect_history";
let db: Db;
let server: McpServer;
let client: Client;
let sequence: number;
let clock: { today: string };

beforeEach(async () => {
  db = await freshDb();
  sequence = 0;
  await db.exec(`insert into accounts (id,email,name,sharing) values
    ('viewer','viewer@fixture.invalid','Viewer','{}'),
    ('outside','other@fixture.invalid','Other','{"mail":true,"calendar":true}');
    insert into shares(owner_id,grantee_id,grantee_email,status) values
      ('outside','viewer','viewer@fixture.invalid','accepted');`);
  const account = (await getAccount(db, "viewer"))!;
  clock = { today: "2024-08-31" };
  server = new McpServer({ name: "history-test", version: "1" });
  registerReconnectHistory(server, {
    db, account, get today() { return clock.today; },
    prospects: async () => { throw Error("History must use only stored interactions."); },
  });
  client = new Client({ name: "history-test", version: "1" });
  const [user, host] = InMemoryTransport.createLinkedPair();
  await Promise.all([server.connect(host), client.connect(user)]);
});

afterEach(async () => {
  await client?.close();
  await server?.close();
});

async function person(id: string, name: string, company = "", owner = "viewer") {
  await db.query("insert into people(id) values ($1)", [id]);
  for (const [field, value] of [["name", name], ["company", company]].filter(([, value]) => value)) {
    await db.query("insert into facts(person_id,field,value,source,owner_id) values ($1,$2,$3,'manual',$4)",
      [id, field, value, owner]);
  }
}

async function event(id: string, day: string, kind = "email", direction: string | null = "in", owner = "viewer") {
  await db.query(`insert into events(owner_id,person_id,kind,direction,at,source,source_ref)
    values ($1,$2,$3,$4,$5,$6,$7)`, [owner, id, kind, direction, day, kind === "meeting" ? "calendar" : "mail", String(++sequence)]);
}

function call(args: Record<string, unknown> = {}) {
  return client.callTool({ name: tool, arguments: args });
}

type RecordBounds = { from: string; through: string };
type Result = {
  months: number; window: RecordBounds; observed: { mail: RecordBounds | null; calendar: RecordBounds | null };
  sparse: boolean; candidateCount: number; coverage: string;
  people: { personId: string; name: string; lastEvidence: { source: string; date: string; text: string }; nextAction: string }[];
};

async function read(args: Record<string, unknown> = {}): Promise<Result> {
  const result = await call(args);
  expect(result.isError).toBeFalsy();
  return result.structuredContent as unknown as Result;
}

describe("stored reconnect history", () => {
  it("advertises a read-only OAuth tool and rejects unsupported or unclear month values", async () => {
    expect((await client.listTools()).tools[0]).toMatchObject({
      name: tool, annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
      _meta: { securitySchemes: [{ type: "oauth2", scopes: ["gravity"] }] },
    });
    for (const months of [7, 30, 90, 12, "6", null]) expect((await call({ months })).isError).toBe(true);
    expect(await read()).toMatchObject({ months: 6, sparse: true, candidateCount: 0, people: [],
      observed: { mail: null, calendar: null }, coverage: "limited_to_stored_records" });
  });

  it("includes exact UTC calendar-month bounds and excludes older and future days", async () => {
    await person("one", "Person One", "Fixture Co");
    await person("two", "Person Two", "Next Co");
    await event("one", "2024-02-28");
    await event("one", "2024-02-29");
    await event("two", "2024-08-31", "meeting");
    await event("two", "2024-09-01", "meeting");
    expect(await read()).toMatchObject({ months: 6, window: { from: "2024-02-29", through: "2024-08-31" },
      observed: { mail: { from: "2024-02-29", through: "2024-02-29" }, calendar: { from: "2024-08-31", through: "2024-08-31" } } });
    await event("one", "2022-08-30");
    await event("one", "2022-08-31");
    expect(await read({ months: 24 })).toMatchObject({ months: 24, window: { from: "2022-08-31" },
      observed: { mail: { from: "2022-08-31" } } });
    clock.today = "2024-02-29";
    expect((await read({ months: 24 })).window.from).toBe("2022-02-28");
  });

  it("keeps shared activity out of dates, sender attribution and recommendations", async () => {
    await person("a", "Parker Lane", "Fixture Co");
    await person("other", "Outside Contact", "Outside Co", "outside");
    await event("a", "2024-06-01", "email", "out");
    await event("a", "2024-06-01", "email", "in", "outside");
    await event("a", "2024-08-15", "meeting", null, "outside");
    await event("other", "2024-08-30", "email", "in", "outside");
    const result = await read({ viewer: "outside" });
    expect(result).toMatchObject({ candidateCount: 1, observed: { mail: { through: "2024-06-01" }, calendar: null },
      people: [{ personId: "a", lastEvidence: { source: "mail", date: "2024-06-01", text: "Your records show email you sent to this contact." } }] });
    expect(JSON.stringify(result)).not.toMatch(/Outside Contact|other@|viewer@/);
  });

  it("limits output, prefers work context and omits bare addresses and personal-only ties", async () => {
    for (const name of ["a","b","c","d"]) {
      await person(name, "Person " + name, "Fixture Co");
      await event(name, "2024-08-01");
    }
    await person("anonymous", "private@fixture.invalid", "Fixture Co");
    await event("anonymous", "2024-08-31");
    await person("friend", "Private Friend", "Fixture Co");
    await event("friend", "2024-08-31", "meeting");
    await db.query("insert into ties(owner_id,person_id,source,type) values ('viewer','friend','manual','friend')");
    await person("unsure", "Another Contact");
    await event("unsure", "2024-08-31", "meeting");
    await person("oneway", "One-way Sender");
    await event("oneway", "2024-08-31");
    const result = await read();
    expect(result.candidateCount).toBe(5);
    expect(result.sparse).toBe(false);
    expect(result.people.map(p => p.personId)).toEqual(["a","b","c"]);
    expect(JSON.stringify(result)).not.toMatch(/@|Private Friend|One-way Sender/);
  });

  it("gives bounded evidence when mail direction or work context is missing", async () => {
    await person("a", "Company Contact", "Fictional Ltd");
    await event("a", "2024-07-07", "email", null);
    await person("b", "Calendar Contact");
    await event("b", "2024-07-08", "meeting", null);
    const result = await read();
    expect(result.people[0].lastEvidence.text).toBe("Your Gravity history records email with this contact.");
    expect(result.people[1]).toMatchObject({ lastEvidence: { source: "calendar" },
      nextAction: "Confirm this is a work contact before drafting outreach." });
    const before = await read();
    await expect(client.callTool({ name: tool, arguments: {} }, undefined, {
      signal: AbortSignal.abort(new Error("User canceled")),
    })).rejects.toThrow("User canceled");
    expect(await read()).toEqual(before);
    for (const table of ["asks", "sync_jobs", "watches"]) {
      expect(await db.query(`select count(*)::int as count from ${table}`)).toEqual([{ count: 0 }]);
    }
  });
});
