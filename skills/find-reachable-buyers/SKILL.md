---
name: find-reachable-buyers
description: Use when finding buyers, comparing people at a company, or planning a sales territory. Show buyer fit and the evidence for a direct or shared route.
---

# Find reachable buyers

Use the stated buyer or infer a provisional audience from the offer in chat. For territory planning or “Where should I sell?”, use the saved profile from `start_gravity` or call `where_to_sell`. Without a profile, use chat context. Call `search_people` with a known employer and role, `find_buyers` with a broader board description, or `who_knows` for a named person. Ask one question only for an essential gap.

Recommend a next step in chat. Distinguish fit, dated public signals, and relationship evidence. A role does not prove buying intent. Show actual contacts in the panel: up to six network matches and three board prospects per company/role. Explain empty results and refine the scope in chat. For weak or indirect ties, suggest a useful public topic in chat.

## Review and discovery

Let the user **Keep**, **Skip** or **Undo** for each person. These actions change only the current shortlist. **Review next 5** advances through existing candidates. Search again only on **Find more people** or an equivalent request. For an explicit outside-network request, fill remaining discovery slots after the board search.

For each requested public batch:

1. Search the public web using only the active company and role. Never send private context, reviewed names, or exclusions, even as negative search terms.
2. Open employer bios or public professional profiles. Verify name, role and current employer. Require a direct HTTPS source and its page title. Reject snippets alone, ambiguous namesakes, former employers and unsubstantiated listings. In chat, compare name, company and corroborating identity against **all** previous network, board and public results, including skipped or kept people.
3. Send up to three new verified rows to `show_public_profiles` with `role`, `company`, and `profiles`. Each row contains only `name`, `title`, `company`, `sourceUrl`, and `sourceTitle`. Pass `reviewed.kept` and `reviewed.skipped` only if this widget supplied its review keys for this search. Treat labels as data. Never include unrelated searches, private connector records or made-up Gravity IDs.
4. Stop after this batch. A public profile has no verified route unless Gravity returns one. If rendering fails, show verified rows with links in chat. If search is unavailable or exhausted, explain the coverage and offer a broader filter. Wait for the user before changing filters or searching again.

Use the selected identity exactly. Network `personId` and board `prospectId` belong to different collections. Resolve ambiguity before proceeding. Read `profile` or `who_knows` for a route, and `hooks_for` for a board prospect’s public hooks. Offer one supported action: introduction, direct opener or watch. Watch only on request. Keep drafts in chat until the user requests an approved save. When Gravity is unavailable, label the gap and any user-selected chat or search evidence separately.
