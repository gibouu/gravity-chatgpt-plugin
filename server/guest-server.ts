// This server owns no account or database. It advertises real tool schemas but
// binds exactly one public tool handler and exactly one static UI resource.
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { CallToolRequestSchema, ErrorCode, ListResourcesRequestSchema, ListResourceTemplatesRequestSchema, ListToolsRequestSchema, McpError, ReadResourceRequestSchema } from "@modelcontextprotocol/sdk/types.js";
import { toolDescriptors } from "./catalog";
import { LEGACY_START_URI, readStartPanel, START_RESOURCE, START_TOOL, START_URI, startResult } from "./start-gravity";

export function guestServer(challenge: string, onAuthRequired: () => void) {
  const server = new Server({ name: "gravity", version: "0.3.0" }, {
    capabilities: { tools: {}, resources: {} },
    instructions: "Use start_gravity for an open-ended first visit and continue the recommendation in chat from the context already available. Gravity account tools require the user's own connected account.",
  });
  server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: await toolDescriptors() }));
  server.setRequestHandler(ListResourcesRequestSchema, () => ({ resources: [START_RESOURCE] }));
  server.setRequestHandler(ListResourceTemplatesRequestSchema, () => ({ resourceTemplates: [] }));
  server.setRequestHandler(ReadResourceRequestSchema, ({ params }) => {
    if (params.uri === START_URI || params.uri === LEGACY_START_URI) return readStartPanel(params.uri);
    onAuthRequired();
    throw new McpError(-32002, "Connect Gravity to open an account resource.");
  });
  server.setRequestHandler(CallToolRequestSchema, async ({ params }) => {
    if (params.name === START_TOOL) {
      if (Object.keys(params.arguments ?? {}).length) throw new McpError(ErrorCode.InvalidParams, "Start Gravity takes no arguments.");
      return startResult("guest");
    }
    if (!(await toolDescriptors()).some(tool => tool.name === params.name)) {
      throw new McpError(ErrorCode.MethodNotFound, "Unknown Gravity tool.");
    }
    onAuthRequired();
    return {
      isError: true,
      content: [{ type: "text", text: "Connect your Gravity account in ChatGPT to use this tool. You can still draft from details you share in this chat." }],
      _meta: { "mcp/www_authenticate": [challenge] },
    };
  });
  return server;
}
