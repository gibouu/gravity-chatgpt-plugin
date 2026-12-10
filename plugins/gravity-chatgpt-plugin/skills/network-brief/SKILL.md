---
name: network-brief
description: Use when reviewing changes to watched people, exploring the reach map, or deciding whom to contact, reconnect with or leave for later.
---

# Network brief

Use the authenticated account’s existing watchlist. A brief is a snapshot. Show the map, contacts, relationship evidence and explicit reviews in the panel. Interpret results, resolve names, ask questions, report empty searches and draft public posts in chat.

## Choose the read

- **Changes.** Call `network_brief` for 7 days for “this week”, the requested supported window (7, 30 or 90 days), or 30 days by default. State the window. If unavailable, call `news` and `warming` with the same window. Request `direction: "cooling"` for reconnects or a review of both directions.
- **Network explorer.** When supported, call `network_brief` with `explore: true`. Pass the requested employer as `company`, recorded title or job family as `role`, and strength group as `band`. Warm covers strong and good ties, Cool covers light ties, and Unknown stays separate. Company and role filter across all matching pages. Use the returned next offset only for requested further pages. A job-title group can differ from an actual team.
- **Named person or missing route.** Resolve with `who_knows`, keep the exact ID, and ask for company or role if ambiguous.
- **My email network.** Call `network_brief` with `connected_mail: true` and show its interactive panel. Use only live Gravity-authorized sources. Never substitute fixtures, imported snapshots, or another ChatGPT connector. When Gravity requires a provider, use **Connect** for [mailbox authorization](https://app.buildgravity.co/connect/email). Resume in the same panel on return, or use **Check again** to repeat the read. Report observed coverage. Permission alone never proves sync.
- **Past interactions.** Call `reconnect_history` with `months: 6` or omit it. Read 24 months only after `sparse: true` and user approval. Report observed source dates, coverage and gaps. If the approved longer read stays sparse, offer to review future synced activity or draft from details supplied in chat. Never imply a backfill.

## Recommend a next step

By default, give up to three people. For each, explain the change, best visible route, and one specific action. Honor Gravity’s next move and existing asks. Weak, unknown or absent ties can justify waiting, neutral direct outreach or a useful public post.

Cite dates and links for public news. Keep it separate from relationship activity and buyer fit. Verify fit from role, company, need and offer. Never invent interactions, routes or timing. For empty results, offer a longer supported window or a named person. Without access, use evidence already shared in chat only. Do not query another connector or send that evidence to Gravity.

Retry a transient read once. Stop on cancel. This workflow reads and drafts. For an explicitly requested recurring brief, use `watch-network`, preview the cadence and obtain approval. Describe ongoing alerts only if separately configured.
