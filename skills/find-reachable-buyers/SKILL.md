---
name: find-reachable-buyers
description: Find people by company and role, compare visible network matches with additional Gravity prospects, and show evidence for a direct or warm approach. Use for buyer search and territory planning.
---

# Find people by company and role

For “Find people in sales at Stripe,” call the connected Gravity `search_people` tool with `company: "Stripe"` and `role: "sales"`. Extract filters from what the user actually said. If a required filter is missing, ask for it. Prefer the task view when it is available.

Show up to six returned people in the user's visible network. Give each person’s current known role, company, and returned route or relationship evidence. Follow with up to three additional matches from the Gravity prospect board outside that visible network. Label the source and whether a path is known. If either group is empty, state the gap or offer to broaden a filter. The board is a bounded discovery source. Never claim a search of the entire web, invent a person to fill a slot, or turn a weak match into a warm route.

When the user asks for people outside the network and fewer than three board matches were returned, use the host's public web search if available. Build the public query from just the requested company and role, for example `Stripe sales leadership`. Do not send the account's contact names, email addresses, routes, or private notes in a web query. Open relevant public professional pages. Verify the person's identity, employer, and role against an employer bio or a current public professional profile, cite the page, and skip unsupported results. Deduplicate against both Gravity groups using the identity evidence already in the chat. Fill only the remaining discovery slots, up to three total. Label these rows “Public search · relationship unverified” unless Gravity itself confirms the relationship status. A public result has no Gravity ID. Do not invent one for a profile or watch action. If public search is unavailable or yields no verified matches, report the actual count.

For a selected person, carry their exact ID forward. A network `personId` and a board `prospectId` belong to different collections. Use `profile` or `who_knows` for visible relationship context and `hooks_for` for an identified board prospect. If identities conflict, ask the user which person they mean. Offer one action from the evidence: ask a named introducer, draft a direct opener, or watch the selected person. Start a watch only when requested. Keep drafts in chat until the user asks to save an approved one.

For “Where should I sell?” call `where_to_sell`. If Gravity needs a customer profile, ask what the rep sells and to whom. For broader prospect-board searches using a stated target, use `find_buyers`. Keep fit, public signals, and evidence of a relationship distinct. If Gravity is unavailable, report that and use user-selected chat evidence or another explicitly selected search source with its own label. Do not represent those results as Gravity network matches.
