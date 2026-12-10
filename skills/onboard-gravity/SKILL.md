---
name: onboard-gravity
description: Set up Gravity on first use, build a work-contact shortlist from sources the user chooses, or learn the user's outreach style from their own sent writing. Also handles “try Gravity” in an existing chat.
---

# Set up Gravity

Start with the user's task. If they already asked for salespeople at a company, a reconnect, or a draft, carry out that task immediately. Use the setup flow when the host launches this skill during installation or the user asks to try, set up, or personalize Gravity. It works in a new or existing conversation.

## First use

1. For setup, an open-ended tryout, or an explicit request to open Gravity, call `start_gravity` with `{}`. If the user already asked for a specific task, skip the picker and run that task’s tool directly. A people search opens its own results view. If the host cannot render a view, continue in chat. For an open-ended request, offer “Find someone”, “See who I’ve been in touch with”, and “Draft in my voice”. Ask only for the missing choice. Never substitute a fictional person for missing evidence. If the user explicitly provides a fictional scenario, keep the answer within that scenario.
2. When setting up a connected account, call `account_context` with `{}`. Summarize the connected sources, any setup gaps, and any supported writing-style observations relevant to the task. Attribute them to Gravity. A configured source may have no observed activity. For a first contact list, call `reconnect_history` with `months: 6` and use its returned people, dates, evidence, and observed coverage. Offer a 24-month lookback only when the six-month response is sparse and the user chooses to extend it. For company and role search, use `find-reachable-buyers` instead. For a chat-only request, use only the selected conversation details and skip the account reads.
3. If account authorization is required, let the host offer the Gravity connection or open [Gravity in Plugins](https://chatgpt.com/plugins). Keep a chat-only path available. If a user wants Gravity itself to sync a source, direct them to [Sources and sync](https://app.buildgravity.co/settings#sources). A Gmail, Calendar, or CRM grant in ChatGPT applies to that app. It does not authorize background access or transfer records into Gravity.

## Initial queries from selected ChatGPT sources

If the user wants to build a profile from other apps, ask which connected work sources to use for this conversation and whether to include a small sample of their own sent writing. A request that already specifies the task, source, and account is enough. Use the source tools available in this host only after selection. If there are multiple work accounts and the intended account is unclear, ask which to read. If the requested connector is unavailable, name the gap and continue with the other selected sources. Leave unrelated chats, accounts, and personal contacts out of scope.

- **Gmail contacts.** Search the selected mailbox for `in:sent newer_than:90d`, narrowing to the requested company or recipient when supplied. Start with at most 20 results. Use sender, direct recipient, and date for eligible work correspondence. Exclude the user’s own identities, list mail, notifications, and automated mail. CC, BCC, and a single message are insufficient to establish a warm introduction.
- **Google Calendar.** Search the selected work calendar over the last 90 days, up to 20 past events. For relevant events only, read attendee names if the search omitted them and the authorized connector can return them. Exclude declined, cancelled, and large group events. Label invitations as calendar evidence and preserve the date. Do not infer attendance or a discussion topic from an invitation.
- **CRM.** Use the selected CRM connector’s company/contact search, restricted to the requested account, role, owner, or recent activity. Read up to ten matching work profiles and the latest relevant interaction if available. Use the CRM’s recorded title, company, update date, and record link. Label weak or outdated matches. A contact record alone establishes no direct relationship.
- **Conversations.** Use explicit professional details already selected in this thread or the specific conversation the user designates and can supply. Keep a requested example separate from the user's real contacts.

Build a short list by matching contacts across selected sources using a stable work identity or corroborated company and name. Leave ambiguous people separate. For each, give the verified name, available role/company, strongest direct evidence and date, and one useful next action. Attribute each claim to its source, link to the original when available, and distinguish missing facts from inferences. Cross-app results and proposed enrichment stay in this chat. Do not upload other apps’ records, identifiers, messages, event bodies, or writing samples to Gravity. Use separate Gravity source authorization for persistent account sync. Do not persist new facts or start a watch during setup.

## Writing style

When the user asks for voice personalization, use the writing evidence available in `account_context`. Distinguish a kept preference from a proposal. If the user chose Gmail for voice, search `in:sent from:me newer_than:90d`. Select three to five recent individual work messages across different recipients. Read only the author’s own original paragraphs. Remove quoted replies, forwarded material, automated templates, signatures, and disclaimers. Snippets that do not clearly contain the author’s writing cannot support a style observation. Never sample someone else's inbox or infer a correspondent's personality.

Summarize concrete habits such as greeting, language, formality, sentence length, and how the sender makes an ask. Say how many examples support the summary. With fewer than three usable messages, label it provisional or invite the user to supply an example. Apply the observed style to one short draft for the chosen person and goal. Keep the samples and draft private to this conversation. The account owner can review or set a persistent Gravity preference under [How you write](https://app.buildgravity.co/settings#voice).

On a later visit, go directly to the requested task. Use `watch-network` for an explicit request to follow someone and `plan-outreach` for a draft. Revisit setup when the user changes sources or asks to update their writing preferences.
