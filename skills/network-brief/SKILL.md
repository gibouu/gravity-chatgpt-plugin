---
name: network-brief
description: Use Gravity to review your watched people and relationship changes, explain why now, and rank who to contact, reconnect with, or leave for later.
---

# Network brief

Use this for requests like “Who should I reach out to this week?” or “What changed for people I’m watching?” Use the authenticated Gravity account’s existing watchlist. A brief is a snapshot. Only describe ongoing alerts if the user has set one up separately.

When the user wants to explore or map their network, use `network_brief` with `explore: true` if the connected tool supports it. Pass a named employer as `company`, a job family or title as `role`, and a requested relationship group as `band`. Warm includes strong and good ties. Cool means light. Unknown stays separate. A company or role filter applies to all visible matches, including later pages. Use the returned next offset to show more when requested. A role group comes from a recorded title and may differ from the person's actual team.

Use chat to interpret the brief, ask questions, resolve names, report empty results, and draft public posts. Keep the panel for the reach map, contact evidence, and explicit review actions. A warmer relationship is evidence of activity. Verify buyer fit separately from role, company, need, and the user’s offer.

1. Use 7 days for “this week,” the requested supported window (7, 30, or 90 days), or the 30-day default. Say which window you used. With authorized Gravity access, resolve a named person with `who_knows` and use their exact returned ID when needed. If matches are ambiguous, ask for their company or role.
2. With an authorized Gravity account, use `network_brief` when available for the request. For the explicit My email network choice or an equivalent request about the user's connected email network, call `network_brief` with `connected_mail: true` and show its interactive panel in the conversation. Use only live sources authorized in Gravity; do not substitute demo fixtures, imports, or another ChatGPT connector. If Gravity reports that a provider connection is indispensable, point to **Connect** in the panel, which opens [mailbox authorization](https://app.buildgravity.co/connect/email), then resume in the same panel. It refreshes on return and also supports “Check again”. Never treat permission as proof of completed sync or available history; report observed coverage. For ordinary briefs, if `network_brief` is unavailable on the connected Gravity server, call `news` and `warming` with the same window. Query `warming` with `direction: "cooling"` for reconnect requests or a review of both directions. Use `who_knows` for shortlisted people when you need the actual route or the result lacks enough detail.
3. Keep dated public news and changes in relationship strength as separate evidence. A company announcement can make contact timely; it does not make a relationship warmer. Retain source links and dates when returned. Never invent an interaction, date, route, or reason to act.
4. Return up to three priorities when the user gives no count. For each, show the person, what changed, the best visible route, a specific next action, and public evidence if used. Honor Gravity’s next move and any existing ask. A light, unknown, or absent route can justify waiting, a neutral direct approach, or useful public engagement.
5. For an empty brief, state what Gravity returned and offer a longer supported window or a named person. If access is missing, offer a private chat-only recommendation from evidence already shared. Do not query another connector or send that evidence to Gravity.
6. If the user wants a six-month look at past professional interactions, call `reconnect_history` with `months: 6` or omit the argument. If the result reports `sparse: true`, ask before requesting `months: 24` and report the coverage and gaps Gravity returned.
7. If an approved 24-month read is still sparse or empty, state the observed sources and dates. Offer to review future activity as it syncs to Gravity, or draft in this chat from a few details the user chooses to share. Do not imply that past activity was backfilled.
8. Use `watch-network` only for a separate request for a recurring brief. Preview its cadence and ask for approval before creating one. Retry a transient read once if the user has not canceled.

In a fictional example, a watched buyer speaks about onboarding at an industry event and a teammate has a good connection. Show the public talk as “why now” and the teammate as the suggested route. If only the talk is known, show it as a conversation topic and leave relationship strength unknown.

This workflow reads Gravity and drafts recommendations in chat. It never changes a watchlist, starts an automation, saves an ask, or contacts anyone. Stop when the user cancels.
