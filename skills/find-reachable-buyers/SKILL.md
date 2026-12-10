---
name: find-reachable-buyers
description: Find which accounts a seller can reach, who fits their customer profile, and which buyer to approach first. Use for territory planning, prospecting, and questions like “Where should I sell this week?”
---

# Find reachable buyers

Without an authorized Gravity account, compare the accounts or people the user already supplied against the stated goal. Keep the result in chat. Do not query another connector or imply that you searched the user’s network.

With an authorized Gravity account, if the rep asks for the best market or segment, call `where_to_sell` using the current Gravity account. If Gravity needs a customer profile, ask what the rep sells and to whom. A stated target can be used with `find_buyers` immediately. Offer the Gravity sales settings page if they want to save their target for later.

For a specific role, company, or territory in connected Gravity, call `find_buyers` with a concise query and the requested count (default five). Use the board’s returned buyer IDs when calling `hooks_for`. Resolve a person in `who_knows` before using a network ID with `profile`. Similar names across the two tools need a verified identity match.

Return three or fewer accounts by default. For each give the reason it fits, the reachable person or named introducer if visible, the relationship evidence, and one next step. Explain whether there is a visible path to an actual buyer or only a contact at the company. Keep unknown strength labeled unknown. Prefer an existing open ask or upcoming meeting over duplicate outreach.

For the top account, suggest one call opening or a short forwardable intro ask. Use public work evidence for timing. Cite dated sources where available. A lack of matches is an answer. Offer to relax one filter or inspect a named company. If results are ambiguous, let the rep choose. On cancellation stop. Retry transient reads once, and recheck access after a reconnect. Keep recommendations and copy in chat.
