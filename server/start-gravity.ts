import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { CallToolResult, Resource } from "@modelcontextprotocol/sdk/types.js";
import { START_PANEL } from "./start-panel";

export const START_TOOL = "start_gravity";
export const START_URI = "ui://gravity/start-v2";
export const LEGACY_START_URI = "ui://gravity/start";
const START_UI_META = { ui: { prefersBorder: false, csp: { connectDomains: [], resourceDomains: [] } }, "openai/ui": { availableDisplayModes: ["inline","fullscreen"], preferredDisplayMode: "fullscreen" } };
export const START_RESOURCE: Resource = {
  uri: START_URI,
  name: "Gravity contact review",
  mimeType: "text/html;profile=mcp-app",
  _meta: START_UI_META,
};

const START_GUIDANCE = [
  "Continue the sales task in this chat now. Respect any explicit target, limits or task already given.",
  "For an open-ended visit, use a saved Gravity customer profile first when returned. Otherwise use the user's offer, customers, and problem from this conversation and relevant context or memory ChatGPT actually supplied. When the user requests earlier context and the host offers an authorized chat-history lookup, look up the product or buying problem before asking a question. Keep source conversations in chat and send Gravity only buyer filters.",
  "Describe the likely buyer as a hypothesis and give the specific reason for the fit. Search the authorized account with search_people for a named company and role, find_buyers with a short audience description for a broader target, or who_knows for a named person.",
  "Report verified relationships separately. A fitting title, a meeting or an email alone does not establish purchase intent or a sale. When results are empty, explain the search limits in chat and use existing context to refine it. Ask one focused question only if an essential detail is missing.",
  "Write the recommendation and any proposed post in chat. A useful public post about the audience’s problem is a first step when contact is weak. Keep private contact data out of public copy. Do not save, send, post or start watching during onboarding.",
].join(" ");

type SavedMarket = { icp: string; total: number; segments: unknown[] };
export function startResult(access: "guest" | "connected" = "guest", market?: SavedMarket): CallToolResult {
  const account = market ? "Saved Gravity customer profile and visible network matches are included below."
    : access === "guest" ? "This visit has no Gravity account grant. Continue using the available chat context. A real network lookup requires the user's Gravity connection."
    : "A saved Gravity customer profile was unavailable. Continue from the current conversation.";
  return {
    content: [{ type: "text", text: [account, START_GUIDANCE, ...(market ? [JSON.stringify(market)] : [])].join("\n") }],
    structuredContent: { view: "start", access, ...(market && { market }) },
  };
}

export function readStartPanel(uri = START_URI) {
  return { contents: [{ uri, mimeType: START_RESOURCE.mimeType, text: START_PANEL, _meta: START_UI_META }] };
}

export function registerStartGravity(server: McpServer, readMarket?: () => Promise<SavedMarket>) {
  server.registerResource(START_RESOURCE.name, START_URI, { mimeType: START_RESOURCE.mimeType, _meta: START_UI_META }, () => readStartPanel());
  server.registerResource(START_RESOURCE.name + " (legacy)", LEGACY_START_URI, { mimeType: START_RESOURCE.mimeType, _meta: START_UI_META }, () => readStartPanel(LEGACY_START_URI));
  server.registerTool(START_TOOL, {
    title: "Start Gravity",
    description: "Start a buyer recommendation in the current chat. A connected account returns saved customer-profile matches when available. For an explicit company and role, call search_people directly.",
    inputSchema: {},
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
    _meta: { securitySchemes: [{ type: "noauth" }], "openai/ui": { entrypoints: [{ type: "thread" }] } },
  }, async () => {
    let market: SavedMarket | undefined;
    if (readMarket) {
      try { market = await readMarket(); }
      catch { /* An account can have no saved profile, or its read can be unavailable. */ }
    }
    return startResult("connected", market);
  });
}
