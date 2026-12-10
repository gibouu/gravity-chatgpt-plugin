# Gravity for ChatGPT

Gravity helps a rep answer three questions in a conversation. Why reach out now? Who can introduce me? What should I say?

## Try it

Choose **Set up Gravity** after installation. On hosts that support onboarding, Setup opens the bundled skill in this conversation or a new one. Start with a person, a company and role, or a writing task. You can also ask for setup on a later visit.

Choose **My email network** to see people from a synced mailbox. On first connection, authorize Gravity and optionally connect Gmail in the same visit. ChatGPT resumes the conversation after authorization. If you need to add a mailbox later, choose **Connect** in the panel. The panel refreshes on return and also has a **Check again** button. Select a verified contact to review the relationship and prepare outreach.

You can start a direct draft from a prompt, even before opening the panel: “For Ines Roux, use this exact message: …”. Once Gravity uniquely identifies the person, ChatGPT opens their profile with that text unchanged. If you give only a goal, ChatGPT proposes a message in the appropriate language for you to edit. A saved direct draft requires a verified contact from your connected mailbox. Review the recipient and text, then choose **Preview draft** and **Approve and save** in the panel. The prompt alone does not save or send anything.

Choose a suggested question or type “Find people in sales at Stripe.” Gravity can return up to six visible network matches and three further prospects from its board. **Keep** and **Skip** let you review each person and **Undo** changes a decision. **Review next 5** continues through available matches. Choose **Find more people** for a fresh batch of up to three public professional profiles with source links. ChatGPT compares results with people already shown in this conversation. For a kept Gravity contact, choose a draft or watch when you want one.

To build an initial contact list or writing profile, choose the work sources for this chat. The skill can use available Gmail, Calendar, and CRM tools for bounded reads. It uses original text from your own sent messages for a tone sample when you request it. You can also draft from a goal and details you provide in chat.

Explore the [interactive browser demo](https://gibouu.github.io/gravity-chatgpt-plugin/) with fictional people, or run it locally. Open a person, compare introduction paths, and review an unsent draft.

![Example network brief with a relationship map and suggested next steps](demo/network-map.png)

Gravity uses its own OAuth connection for saved data. For email, the panel opens [Gravity’s mailbox connection page](https://app.buildgravity.co/connect/email). Anything you choose to bring to ChatGPT separately stays in the conversation during the chat-only workflow. Gravity does not use another plugin’s mailbox or calendar grant.

## Install the team plugin

Run these commands with the Codex CLI. The first adds the Gravity team catalog. The second installs the plugin.

```sh
codex plugin marketplace add gibouu/gravity-chatgpt-plugin --ref marketplace
codex plugin add gravity-chatgpt-plugin@gravity-team
```

Restart the ChatGPT desktop app and open a new chat in Codex or Work mode. Choose Gravity and run Setup or enter a task. Connect your Gravity account for live network results. For an existing team installation, run `codex plugin marketplace upgrade gravity-team` and `codex plugin add gravity-chatgpt-plugin@gravity-team` to install the current catalog version. If your Codex CLI does not prompt for authorization, run `codex mcp list` to see the configured server name, then use `codex mcp login <name>`.

Workspace admins who use package uploads can download a portable plugin ZIP from the releases page. [Gravity releases](https://github.com/gibouu/gravity-chatgpt-plugin/releases) · [OpenAI marketplace setup](https://developers.openai.com/plugins/build/plugins/)

## Workflows

| Ask | Skill | Result |
| --- | --- | --- |
| Set up my work sources and writing style | onboard-gravity | A sourced contact shortlist and a draft in the sender’s voice |
| Find people in sales at Stripe | find-reachable-buyers | Network routes and additional board matches for that company and role |
| Watch this person | watch-network | A verified Gravity watch for the selected identity |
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
