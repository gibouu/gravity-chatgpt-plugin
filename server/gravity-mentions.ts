// Native composer search and the minimal person resource selected from it.
import { type McpServer, ResourceTemplate } from "@modelcontextprotocol/sdk/server/mcp.js";
import { McpError } from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";
import { findPeople, graphFor, visible, type ToolContext } from "./tools";

const MENTION_SEARCH_TOOL = "search_people_mentions";
const PERSON_RESOURCE = "gravity://person/{personId}";
const PERSON_MIME_TYPE = "application/json";
const MAX_MENTIONS = 8;
const RESOURCE_NOT_FOUND = -32002;

const personLink = z.object({
  type: z.literal("resource_link"),
  uri: z.string(),
  name: z.string(),
  description: z.string().optional(),
  mimeType: z.literal(PERSON_MIME_TYPE),
});

export function registerGravityMentions(server: McpServer, ctx: ToolContext) {
  server.server.registerCapabilities({
    extensions: { "openai/mentions": { searchTool: MENTION_SEARCH_TOOL } },
  });
  server.registerTool(
    MENTION_SEARCH_TOOL,
    {
      title: "Find a person to mention",
      description: "Find people visible to you by name or company for a Gravity composer mention.",
      inputSchema: { query: z.string().max(300) },
      outputSchema: { items: z.array(personLink) },
      annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
      _meta: { securitySchemes: [{ type: "oauth2", scopes: ["gravity"] }], ui: { visibility: ["app"] } },
    },
    async ({ query }) => {
      const text = query.trim();
      // Typeahead does not list the network on focus or match private addresses.
      if (text.length < 2 || text.includes("@") || /linkedin\.com\/in\//i.test(text)) {
        return { content: [], structuredContent: { items: [] } };
      }
      const graph = await graphFor(ctx);
      const items = findPeople(graph, text)
        .slice(0, MAX_MENTIONS)
        .map(({ id, name, title, company }) => ({
          type: "resource_link" as const,
          uri: `gravity://person/${encodeURIComponent(id)}`,
          name,
          description: [title, company].filter(Boolean).join(" · ") || undefined,
          mimeType: PERSON_MIME_TYPE,
        }));
      return { content: [], structuredContent: { items } };
    },
  );

  server.registerResource(
    "gravity-person",
    new ResourceTemplate(PERSON_RESOURCE, { list: undefined }),
    {
      title: "Gravity person",
      description: "The selected person's visible name, role, company, and Gravity ID.",
      mimeType: PERSON_MIME_TYPE,
    },
    async (uri, { personId }) => {
      const graph = await graphFor(ctx);
      // Check the current grant again when the attachment is read.
      const id = typeof personId === "string" ? personId : "";
      const person = graph.contact(id);
      if (!person || !visible(graph, id)) {
        throw new McpError(RESOURCE_NOT_FOUND, "This Gravity person is unavailable.");
      }
      const { name, title, company } = person;
      return {
        contents: [{ uri: uri.href, mimeType: PERSON_MIME_TYPE, text: JSON.stringify({ id, name, title, company }) }],
      };
    },
  );
}
