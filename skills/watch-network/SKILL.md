---
name: watch-network
description: Set up a recurring sales watchlist brief or help a dot monitor Gravity for professional signals. Use when the user asks for ongoing updates, a cadence, or alerts for a specific account or person.
---

# Monitor a Gravity watchlist

For a one-time request, run the network brief immediately. Use this workflow when the user wants updates in the future.

1. Resolve named people using Gravity's `who_knows`. For ambiguous names, show safe options and wait for a selection. `news` reads people the user already watches. Help them review [Tracking](https://app.buildgravity.co/tracking) if the requested target needs to be added. Use an existing authorized account. Never imply a person is watched simply because a name search succeeded.
2. Preview the exact scope, cadence, local time zone, delivery location, and condition for notifying or stopping. Use a private ChatGPT thread unless the user chooses another destination. Ask the user to approve creation or edits. If they cancel, leave the schedule alone.
3. Use the host's scheduling tool only when available and authorized. Before creating or updating, re-read available jobs and their current settings. Reuse an identical schedule. If the intended job changed after preview, return the revised preview. Do not overwrite another edit. For a timed-out write, inspect the job list before retrying. If the host cannot verify access, state, or a safe update, return the ready-to-use scheduled prompt. Claim an active monitor only after verifying the saved schedule.
4. Each run should read `news` and `warming` using current Gravity consent. Select the shortest supported window that covers the interval. Use returned dates and the prior successful run to identify new items. Deduplicate by person ID, public source, date, and change. If the host provides no run history, label the report a snapshot. Never fabricate a change or a successful sync.
5. Return the public work signal, its source/date, the best visible route, and one professional next step. Include a short call opener or post idea if requested. Keep private relationship evidence within the brief. A sign-in failure means coverage is unknown. Report it without claiming there were no changes. Respect quiet runs and the user's stop condition.

Example scheduled prompt: “Each Monday, check my watched buyers for new work signals since our last brief. In this thread show up to three people, why now, how I can reach them, and one useful post idea. If nothing changed, skip the notification.”
