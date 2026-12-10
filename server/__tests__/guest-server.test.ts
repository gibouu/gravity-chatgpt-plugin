import { describe, expect, it, vi } from "vitest";
import { GET, POST } from "@/app/api/mcp/route";
import { START_URI } from "../start-gravity";

vi.mock("@/lib/db/client", () => ({
  getDb: () => { throw Error("Anonymous requests must not open the account database."); },
}));

const url = "https://gravity.test/api/mcp";
async function rpc(method: string, params: object = {}) {
  const response = await POST(new Request(url, {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json, text/event-stream" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
  }));
  return { response, body: await response.json() };
}

describe("Gravity first use inside ChatGPT", () => {
  it("initializes without a provider account and describes each tool's sign-in policy", async () => {
    const hello = await rpc("initialize", {
      protocolVersion: "2025-11-25", capabilities: {}, clientInfo: { name: "guest-test", version: "1" },
    });
    expect(hello.response.status).toBe(200);
    expect(hello.body.result.serverInfo).toEqual({ name: "gravity", version: "0.3.0" });
    const { body } = await rpc("tools/list");
    const tools: {name: string; _meta: Record<string,unknown>}[] = body.result.tools;
    expect(tools.map(t => t.name)).toEqual(expect.arrayContaining(["start_gravity","reconnect_history","save_outreach_draft"]));
    for (const tool of tools) {
      expect(tool._meta.securitySchemes, tool.name).toEqual(tool.name === "start_gravity" ? [{ type: "noauth" }] : [{ type: "oauth2", scopes: ["gravity"] }]);
    }
  });

  it("opens the same zero-input starter and public resource on retries", async () => {
    const args = { name: "start_gravity", arguments: {} };
    const first = await rpc("tools/call", args);
    expect(first.response.status).toBe(200);
    expect(first.body.result.structuredContent).toEqual({view:"start",access:"guest"});
    expect(first.body.result.content[0].text).toContain("Ask one focused question");
    expect(first.body.result.content[0].text).toContain("find_buyers");
    const offered = (await rpc("tools/list")).body.result.tools.find((tool: { name: string }) => tool.name === "start_gravity");
    expect(offered._meta.ui?.resourceUri).toBeUndefined();
    expect((await rpc("tools/call", args)).body).toEqual(first.body);
    expect((await rpc("tools/call", { name: "start_gravity", arguments: { person: "example" } })).body.error.code).toBe(-32602);
    const list = await rpc("resources/list");
    expect(list.body.result.resources.map((r: { uri: string }) => r.uri)).toEqual([START_URI]);
    const { body } = await rpc("resources/read", { uri: START_URI });
    expect(body.result.contents[0]._meta).toEqual(list.body.result.resources[0]._meta);
    expect(body.result.contents[0]._meta["openai/ui"].preferredDisplayMode).toBe("fullscreen");
    expect(body.result.contents[0].mimeType).toBe("text/html;profile=mcp-app");
    expect(body.result.contents[0].text).toContain("<main hidden");
    expect(body.result.contents[0].text).not.toMatch(/<form\b|<input\b|Ask in chat|New search/);

  });

  it("challenges every private tool, including writes, before accessing a database", async () => {
    const { body } = await rpc("tools/list");
    for (const tool of body.result.tools.filter((t: { name: string }) => t.name !== "start_gravity")) {
      const denied = await rpc("tools/call", { name: tool.name, arguments: {} });
      expect(denied.response.status, tool.name).toBe(401);
      expect(denied.body.result.isError).toBe(true);
      const challenge = denied.response.headers.get("www-authenticate");
      expect(challenge).toContain("scope=\"gravity\"");
      expect(denied.body.result._meta["mcp/www_authenticate"]).toEqual([challenge]);
    }
    const resource = await rpc("resources/read", { uri: "gravity://person/example" });
    expect(resource.response.status).toBe(401);
    expect(resource.body.error).toBeTruthy();
    expect((await GET(new Request(url))).status).toBe(401);
    const stream = await GET(new Request(url, { headers: { accept: "text/event-stream" } }));
    expect(stream.status).toBe(405);
    expect(stream.headers.get("www-authenticate")).toBeNull();
  });
});
