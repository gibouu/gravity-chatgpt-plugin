---
name: network-brief
description: Use Gravity to review your watched people and relationship changes, explain why now, and rank who to contact, reconnect with, or leave for later.
---

# Network brief

Use this for requests like “Who should I reach out to this week?” or “What changed for people I’m watching?” Use the authenticated Gravity account’s existing watchlist. A brief is a snapshot. Only describe ongoing alerts if the user has set one up separately.

1. Use 7 days for “this week,” the requested supported window (7, 30, or 90 days), or the 30-day default. Say which window you used. For a named person, resolve them with `who_knows`; use exact returned IDs when a subsequent tool accepts them. Ask for a company or role if the matches are ambiguous.
2. Use `network_brief` when the connected server offers it and its inputs match the request. Otherwise call `news` and `warming` with the same window. Query `warming` with `direction: "cooling"` for reconnect requests or a review of both directions. Use `who_knows` for shortlisted people when you need the actual route or the result lacks enough detail.
3. Keep dated public news and changes in relationship strength as separate evidence. A company announcement can make contact timely; it does not make a relationship warmer. Retain source links and dates when returned. Never invent an interaction, date, route, or reason to act.
4. Return up to three priorities when the user gives no count. For each, show the person, what changed, the best visible route, a specific next action, and public evidence if used. Honor Gravity’s next move and any existing ask. A light, unknown, or absent route can justify waiting, a neutral direct approach, or useful public engagement.
5. For an empty brief, state what Gravity returned and offer to check a longer supported window or a named person. If sign-in or access is missing, ask the user to reconnect Gravity. Treat unavailable data as unavailable; do not imply the result is complete. Retry a transient read once with the same inputs if the user has not canceled.

In a fictional example, a watched buyer speaks about onboarding at an industry event and a teammate has a good connection. Show the public talk as “why now” and the teammate as the suggested route. If only the talk is known, show it as a conversation topic and leave relationship strength unknown.

This workflow reads Gravity and drafts recommendations in chat. It never changes a watchlist, starts an automation, saves an ask, or contacts anyone. Stop when the user cancels.
