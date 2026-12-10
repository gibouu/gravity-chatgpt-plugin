# Gravity for ChatGPT

Gravity helps a rep answer three questions in a conversation. Why reach out now? Who can introduce me? What should I say?

## Try it

Explore the [interactive demo](https://gibouu.github.io/gravity-chatgpt-plugin/) with a fictional team, or run it locally. With the plugin installed in ChatGPT, ask “Who should I reconnect with this week?” Open a person, compare introduction paths, then ask for a call opener or a post based on a public source.

![Example network brief with a relationship map and suggested next steps](demo/network-map.png)

Gravity uses its existing HTTPS MCP endpoint and OAuth consent. Users choose which sources to sync in [Gravity](https://app.buildgravity.co/settings#sources). Gmail, calendar, and contacts supply different evidence. A native ChatGPT mail or calendar connection can provide additional context in a conversation when the user asks. It does not grant those permissions to Gravity. LinkedIn connections use an export.

## Install the team plugin

Run these commands with the Codex CLI. The first adds the Gravity team catalog. The second installs the plugin.

```sh
codex plugin marketplace add gibouu/gravity-chatgpt-plugin --ref marketplace
codex plugin add gravity-chatgpt-plugin@gravity-team
```

Restart the ChatGPT desktop app and open a new chat in Codex or Work mode. Choose Gravity, connect your own Gravity account when prompted, and ask “Who should I reconnect with this week?” The team plugin connects to `https://app.buildgravity.co/api/mcp` using OAuth.

Workspace admins who use package uploads can download the [v0.2.0 portable plugin ZIP](https://github.com/gibouu/gravity-chatgpt-plugin/releases/download/v0.2.0/gravity-chatgpt-plugin-0.2.0.zip). [OpenAI marketplace setup](https://developers.openai.com/plugins/build/plugins/)

## Workflows

| Ask | Skill | Result |
| --- | --- | --- |
| How do I connect my contacts? | onboard-gravity | A source choice and a first question |
| Who should I reach out to this week? | network-brief | Watched signals, relationship changes and next steps |
| Which buyers are already within reach? | find-reachable-buyers | Accounts that fit, named routes and a next action |
| Who can introduce me to this person? | find-intro-path | Direct and shared routes, strengths, existing asks |
| Give me a call opener and a useful post | plan-outreach | A spoken opener, discovery question or sourced post draft |
| What should I know before my buyer call? | prepare-for-meeting | Shared context, two questions and an opener |
| Let me know on Mondays if something changed | watch-network | A schedule preview for an available host scheduler |

## Why these tools

Reps select a buyer, look for a reason to call, choose a channel and follow up. Gravity puts the public reason and the relationship evidence next to each other. A prospect speaking at a conference gives a rep a subject to discuss. It does not strengthen a private relationship. [Salesforce prospecting guide](https://trailhead.salesforce.com/content/learn/modules/prospecting-to-improve-sales/know-when-to-reach-out-th)

The Finance watchlist inspired the brief. Health’s source controls inspired the onboarding flow. Gigi’s warm paths inspired showing each person in an introduction. The Gravity view ties those patterns to a sales decision using its own data and design. [ChatGPT Finances](https://help.openai.com/en/articles/20001222-finances-in-chatgpt) · [ChatGPT Health](https://help.openai.com/en/articles/20001036-health-in-chatgpt) · [Gigi](https://gigi.co)

## Run the demo

Use Node 22.18 or later. No package install or account is required.

```sh
git clone https://github.com/gibouu/gravity-chatgpt-plugin.git
cd gravity-chatgpt-plugin
node review/serve.mjs
```

Open [localhost:4317](http://127.0.0.1:4317). Explore the reach map, choose a path, edit an intro, preview it, then cancel or save it. The demo uses fictional people. Drafts in the standalone demo last for the session. Right-click a point to save a review note in your browser.

## Build and test

```sh
node --test review/standalone.test.mjs
python3 scripts/package.py
```

The build needs Python 3.9+ and Ruby. It writes a ZIP with the icon, seven skills and the Gravity connection under `dist/`. To prepare a release catalog, run `python3 scripts/package.py --team-marketplace dist/team-marketplace` with a fresh output directory. Its `.agents/plugins/marketplace.json` and `plugins/` directory form the full contents of the `marketplace` branch. The interactive panel comes from the Gravity MCP server at run time.

The ChatGPT ZIP declares OpenAI OAuth and dynamic client registration. For the Git catalog, the packager emits the same HTTPS URL in the portable MCP format that Codex CLI 0.173 accepts. Codex discovers OAuth through the server’s protected-resource challenge. Run `python3 scripts/check_marketplace.py` to check the catalog, or add `--github` to check the live branch. The check uses a temporary Codex configuration and a signed-out session.

Edit the sales workflows under `skills/`. The [server contributor guide](server/README.md) covers the brief, mentions, interactive panel and reviewed draft tools. To run the SDK integration demo, set `GRAVITY_REPO` to a service checkout with those tools and its dependencies installed before starting the demo server. Use `node review/check-mcp.mjs` for the local protocol checks.

Open an issue for plugin support. Include the prompt, the result you expected and the result you saw. Use fictional names in examples and screenshots. [Plugin issues](https://github.com/gibouu/gravity-chatgpt-plugin/issues)

## Hackathon baseline

Gravity's network, scoring, OAuth and data sources existed before the event. The seven sales skills, conversation panel, reach map, mention picker, reviewed draft flow and demo are the hackathon work. The event guide asks teams to show what they built onsite. [Hackathon guide](https://built-for-chatgpt-dec-2026.openai.chatgpt.site/#measure-demo-and-submit)
