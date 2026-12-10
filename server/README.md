# Gravity MCP extension

These modules add the sales tools and ChatGPT entry points to the existing Gravity service. The standalone demo runs the same panel with fictional data. Its setup uses only the public checkout. See the [demo instructions](../README.md#run-the-demo).

| Module | What it does |
| --- | --- |
| network-brief.ts | Combines visible network changes and public signals. Registers the brief tool and the sidebar and conversation panel. |
| network-brief-panel.ts | Renders the brief, person view, route choices and draft editor. |
| gravity-mentions.ts | Finds visible people for the composer. Checks access again when ChatGPT opens the selected person. |
| outreach-drafts.ts | Previews an intro, checks approval and current access, then saves one unsent ask per approved request. |

## Service development

The production service supplies OAuth, the network graph, consent checks and draft storage. These modules import those services in the Gravity app checkout. A contributor with service access can sync changed files from this directory into the matching paths under `lib/mcp/` in that checkout, then run:

```sh
npm run typecheck
npx --no-install vitest run lib/mcp/__tests__/network-brief.test.ts lib/mcp/__tests__/gravity-mentions.test.ts lib/mcp/__tests__/outreach-drafts.test.ts
```

The tests use fictional contacts and a fresh test database. They cover ambiguous names, revoked sharing, signed previews, stale edits, cancellation and repeated saves. Production uses the signed-in member and the existing Gravity grant at `https://app.buildgravity.co/api/mcp`.
