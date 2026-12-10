---
name: find-intro-path
description: Use Gravity to find and compare visible warm paths to a person or company, explain relationship distance, and preview a short introduction ask.
---

# Find an intro path

Use this for “Do I know anyone at Acme?”, “How far am I from the head of partnerships?”, or “Who could introduce us?”

1. Take a person’s name, LinkedIn profile, or company and role. Without an authorized Gravity account, use only evidence already selected for this conversation. Label connection strength unknown where unsupported and do not assume an introduction route. Do not query another connector or send the chat evidence to Gravity. If the request lacks a target, ask who or which company. With an authorized Gravity account, call `who_knows` with the search phrase. If several people could be the intended target, show the names, roles, and companies and wait for a choice. Use the selected person’s exact Gravity ID for `profile` or other person tools that support it.
2. Compare up to three returned doors. Show a direct connection as “You → person.” Show a named intermediary as “You → [name] → person,” with Gravity’s teammate or friend label and reported strength. Use path detail only when Gravity returns it. Report light, unknown, or missing routes as such. Never assume an intermediary has agreed to make an intro.
3. If Gravity is connected, use its reason, next move, and any existing ask from `profile`. Quote only the minimum evidence needed to explain a choice in the user’s private chat. Preserve consent. Never reveal someone else’s contact details, draft text, or private activity. If there is an active or prior ask, tell the user before suggesting an additional one.
4. If the user wants a draft, write the preview in chat. Address the selected introducer, state a specific reason, make the forwardable ask short, and give the introducer an easy way to decline. If the reason is missing and would change the draft materially, ask for it. Keep internal relationship evidence out of the draft.
5. The current Gravity `draft` tool saves intro asks. Never call it to make a preview or replay an uncertain write. If the user explicitly wants a save, show the exact change and ask for approval. In the local Gravity panel, choose an eligible route, open the intro editor, preview the exact text, and use its approval button. The app-only save action verifies the draft version and route again. From chat, use only an available save tool that can preserve the approved text, recheck permissions and the current ask/version, and prevent duplicate saves. If that tool is unavailable, leave the draft in chat and explain that there is no save in this flow. Stop on cancellation. For a transient read failure, retry the same read once if the user has not canceled.

Fictional example: “Sam → Mina at Orchard Labs” is the strongest returned path. Ask Sam, “Would you be comfortable introducing me to Mina? I’d like to compare notes on how small teams handle partner onboarding. No worries if the timing isn’t right.” If Gravity only reports a light link, show that and suggest waiting or a short direct note.
