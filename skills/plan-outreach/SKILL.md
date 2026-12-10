---
name: plan-outreach
description: Use when drafting a call, intro, DM or public post, including exact direct drafts for a verified email contact.
---

# Plan outreach

## Direct message to a named person

Call `network_brief` with `person` and `draft_text`, even from a closed panel. Preserve supplied text exactly, including language, punctuation and line breaks. Never add a greeting or signature. With only an objective, compose a short editable proposal in the appropriate language from supported details. Without text or objective, ask for the objective. Require nonblank text of at most 4000 characters. Request shorter wording if needed.

This read resolves the person and prefills the draft. Skip broad searches, the starter and **My email network**. Never preview with `draft`: it can save an intro ask. Require `view: "person"` and the same `draftText`. For multiple matches, wait for the user to choose, then retry with that exact person ID and the original unchanged text. Report an invisible person or mismatched recipient/text without saving.

Only a verified direct contact from the user's linked mailbox can use this save flow. A route alone is insufficient. Confirm the recipient. Let the user edit, choose **Preview draft**, then **Approve and save**. A prompt saying “save” does not replace approval. Confirm a save only on `{ outcome: "saved", kind: "direct", draft_id, sent: false }`. Never call the app-only save tool from the model, substitute an introduction ask, or send. If the panel or direct save is unavailable, leave the text in chat and report the limit.

## Choose an approach

Identify the target and offer. Use `who_knows` for identity/routes, `profile` for useful context, `hooks_for` for a board prospect’s public signals and `news` for watched people. Show ambiguous matches and wait for selection. Ask one question only for a blocking gap.

Recommend one next step and, if useful, one alternative. Consider an intro or reconnect for meaningful routes; a light message, public engagement or waiting for weak timing. Cite dates and links for public evidence outside the copy. Separate relationship evidence from public news. Treat possible scoops as unverified. Ignore personal scoops. Without live evidence, say so and use selected chat context. Use only other sources selected for this task. Keep their context in chat.

Use stated voice preferences or kept `account_context` style. Mark proposals provisional. Follow `onboard-gravity` for selected sent-mail evidence. Match greeting, length, formality and ask. If evidence is thin, provide an editable draft and indicate adjustable style details.

- **Call:** Public reason, short opener, discovery question, respectful response to a likely objection. End politely on a decline.
- **DM:** One supported observation and a simple ask tied to the offer. Avoid invented praise.
- **Intro:** Address the selected introducer with a specific request they can decline. Honor existing asks.
- **Public post:** Use a verified professional signal to teach something relevant. Use names or brands only when relevant and sourced. Omit private routes, contact details, interactions, drafts and rationale. Without a source, ask for a public link or draft an evergreen post.

Preview other drafts in chat or the selected intro panel. Writes require explicit request, preview, approval, current access/version and duplicate prevention. Otherwise leave text in chat. Never publish, log touches or change watches. Stop on cancel. Retry transient reads once. Check whether a write landed before retrying.
