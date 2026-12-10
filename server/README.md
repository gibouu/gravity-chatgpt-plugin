# Gravity MCP extension

These modules add the sales tools and ChatGPT entry points to the existing Gravity service. The standalone demo runs the same panel with fictional data. Its setup uses only the public checkout. See the [demo instructions](../README.md#run-the-demo).

| Module | What it does |
| --- | --- |
| network-brief.ts | Combines visible network changes and public signals. Registers the brief tool and the sidebar and conversation panel. |
| network-brief-panel.ts | Renders the brief, person view, route choices and draft editor. |
| gravity-mentions.ts | Finds visible people for the composer. Checks access again when ChatGPT opens the selected person. |
| outreach-drafts.ts | Previews an intro, checks approval and current access, then saves one unsent ask per approved request. |
| start-gravity.ts | Registers the public zero-input start tool and its thread resource. |
| start-panel.ts | Renders only contacts returned by search or history in a review panel. |
| guest-server.ts | Serves only the starter and its resource to guests. It advertises protected tools and returns their OAuth challenge on use. |
| reconnect-history.ts | Ranks direct evidence visible to the connected account and returns the requested and observed coverage. |

## Service development

The production service allows an anonymous starter and requires its OAuth grant for personal reads and actions. It supplies the network graph, consent checks and draft storage. These modules import those services in the Gravity app checkout. In that checkout, register `registerStartGravity(server, () => whereToSell(ctx))` and `registerReconnectHistory(server, ctx)` with the existing tools. The HTTP transport uses `guestServer(challenge, onAuthRequired)` for a request without a bearer token and keeps the rest of its OAuth verification. The guest uses the authenticated server’s tool descriptors as a catalog and never calls its personal handlers. The public checkout mirrors extension modules. It depends on the Gravity app for account and storage services.

A contributor with service access can sync changed files from this directory into the matching paths under `lib/mcp/` in that checkout, then run:

```sh
npm run typecheck
npx --no-install vitest run lib/mcp/__tests__/network-brief.test.ts lib/mcp/__tests__/gravity-mentions.test.ts lib/mcp/__tests__/outreach-drafts.test.ts lib/mcp/__tests__/guest-server.test.ts lib/mcp/__tests__/reconnect-history.test.ts
```

The tests use fictional contacts and a fresh test database. They cover ambiguous names, revoked sharing, signed previews, stale edits, cancellation and repeated saves. Production uses the signed-in member and the existing Gravity grant at `https://app.buildgravity.co/api/mcp`.
