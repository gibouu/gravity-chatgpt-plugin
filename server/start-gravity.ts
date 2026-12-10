import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { CallToolResult, Resource } from "@modelcontextprotocol/sdk/types.js";
import { START_PANEL } from "./start-panel";

export const START_TOOL = "start_gravity";
export const START_URI = "ui://gravity/start";
const START_UI_META = { ui: { prefersBorder: true, csp: { connectDomains: [], resourceDomains: [] } } };
export const START_RESOURCE: Resource = {
  uri: START_URI,
  name: "Get started with Gravity",
  mimeType: "text/html;profile=mcp-app",
  _meta: START_UI_META,
};

export function startResult(): CallToolResult {
  return {
    content: [{ type: "text", text: "Choose Draft from this chat to write a message from details you share here, Find a reconnect to review six months of activity in your linked Gravity account, or My email network to check the live email source authorized in Gravity. The starter needs no account, and drafting in chat does not link one." }],
    structuredContent: { view: "start", choices: ["draft_from_chat", "review_gravity_history", "my_email_network"] },
  };
}

export function readStartPanel() {
  return { contents: [{ uri: START_URI, mimeType: START_RESOURCE.mimeType, text: START_PANEL, _meta: START_UI_META }] };
}

export function registerStartGravity(server: McpServer) {
  server.registerResource(START_RESOURCE.name, START_URI, { mimeType: START_RESOURCE.mimeType, _meta: START_UI_META }, readStartPanel);
  server.registerTool(START_TOOL, {
    title: "Start Gravity",
    description: "Open Gravity in ChatGPT to choose a chat-only draft, a reconnect review, or a live check of the email source authorized in Gravity. No account or personal data is needed to open this screen.",
    inputSchema: {},
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
    _meta: { securitySchemes: [{ type: "noauth" }], ui: { resourceUri: START_URI, visibility: ["model", "app"] }, "openai/ui": { entrypoints: [{ type: "thread" }] } },
  }, startResult);
}
