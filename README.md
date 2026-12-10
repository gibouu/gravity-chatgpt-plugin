# Gravity for ChatGPT

Gravity helps a rep answer three questions in a conversation. Why reach out now? Who can introduce me? What should I say?

## Try it

Open Gravity in ChatGPT and choose **Draft from this chat**. Try “Who should I reconnect with, based on what I’ve shared here?” Gravity helps you choose a next step and draft what to say using only the professional details you chose for the conversation. No Gravity account is needed for this first recommendation.

![Gravity starter in the browser demo, with Draft from this chat and Find a reconnect buttons](demo/start-gravity.png)

Connect Gravity when you want to read your saved network. Ask “Who should I reconnect with from the last six months?” Gravity reports the dates and sources it can see from its stored records. If the evidence is sparse, you can choose to expand up to two years. The tool reports gaps in coverage.

Explore the [interactive browser demo](https://gibouu.github.io/gravity-chatgpt-plugin/) with fictional people, or run it locally. Open a person, compare introduction paths, and review an unsent draft.

![Example network brief with a relationship map and suggested next steps](demo/network-map.png)

Gravity uses its own OAuth connection for saved data. Choose which sources to sync in [Gravity](https://app.buildgravity.co/settings#sources). Anything you choose to bring to ChatGPT separately stays in the conversation during the chat-only workflow. Gravity does not use another plugin’s mailbox or calendar grant.

## Install the team plugin

Run these commands with the Codex CLI. The first adds the Gravity team catalog. The second installs the plugin.

```sh
codex plugin marketplace add gibouu/gravity-chatgpt-plugin --ref marketplace
codex plugin add gravity-chatgpt-plugin@gravity-team
```

Restart the ChatGPT desktop app and open a new chat in Codex or Work mode. Choose Gravity and start in the conversation. Connect your Gravity account only when you want a live lookup. If your Codex CLI does not prompt for authorization, run `codex mcp list` to see the configured server name, then use `codex mcp login <name>`.

Workspace admins who use package uploads can download the [v0.3.0 portable plugin ZIP](https://github.com/gibouu/gravity-chatgpt-plugin/releases/download/v0.3.0/gravity-chatgpt-plugin-0.3.0.zip). [OpenAI marketplace setup](https://developers.openai.com/plugins/build/plugins/)

## Workflows

| Ask | Skill | Result |
| --- | --- | --- |
| Can I try Gravity before connecting? | onboard-gravity | A first recommendation from context you choose in ChatGPT |
| Who should I reconnect with from six months? | network-brief | A read of available Gravity records and their coverage |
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

The ChatGPT ZIP declares mixed authentication and dynamic client registration. The Git catalog uses authentication on first protected use and omits the OpenAI-specific server extension for compatibility with Codex CLI 0.173. Run `python3 scripts/check_marketplace.py` to check a local catalog, or add `--github` to check the live branch. The check uses a signed-out Codex profile.

Run `python3 scripts/package.py --submission-candidate` for the separate OpenAI directory review candidate. It includes reproducible cases. The public browser demo uses fictional data and is not a recording of the plugin in ChatGPT.

Edit the sales workflows under `skills/`. The [server contributor guide](server/README.md) covers the brief, mentions, interactive panel and reviewed draft tools. To run the SDK integration demo, set `GRAVITY_REPO` to a service checkout with those tools and its dependencies installed before starting the demo server. Use `node review/check-mcp.mjs` for the local protocol checks.

Open an issue for plugin support. Include the prompt, the result you expected and the result you saw. Use fictional names in examples and screenshots. [Plugin issues](https://github.com/gibouu/gravity-chatgpt-plugin/issues)

## Hackathon baseline

Gravity's network, scoring, OAuth and data sources existed before the event. The seven sales skills, conversation panel, reach map, mention picker, reviewed draft flow and demo are the hackathon work. The event guide asks teams to show what they built onsite. [Hackathon guide](https://built-for-chatgpt-dec-2026.openai.chatgpt.site/#measure-demo-and-submit)
