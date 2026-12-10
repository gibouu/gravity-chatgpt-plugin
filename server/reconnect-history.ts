import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { loadNetworkFor } from "../network/pg-store";
import type { Contact, Interaction } from "../network/types";
import type { ToolContext } from "./tools";

type Source = "mail" | "calendar";
type Bounds = { from: string; through: string };
type Evidence = { source: Source; date: string; text: string };
type Candidate = {
  contact: Contact;
  work: boolean;
  exchange: boolean;
  last: Evidence;
};

const WORK_TIES = new Set(["cofounder", "former-colleague", "colleague", "advisor", "investor", "customer"]);
const LIMIT = 3;

function monthsBefore(day: string, months: number) {
  const anchor = new Date(day + "T00:00:00Z");
  const first = new Date(Date.UTC(anchor.getUTCFullYear(), anchor.getUTCMonth() - months, 1));
  const lastDay = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  first.setUTCDate(Math.min(anchor.getUTCDate(), lastDay));
  return first.toISOString().slice(0, 10);
}

// Name can fall back to an email in the stored graph. Never expose an address as a label.
function label(value?: string) {
  const text = value?.trim();
  return text && !text.includes("@") ? text : undefined;
}

function activitySource(row: Interaction): Source | null {
  if (row.source === "mail" && row.kind === "email") return "mail";
  if (row.source === "calendar" && row.kind === "meeting") return "calendar";
  return null;
}

async function reconnectHistory(ctx: ToolContext, months: 6 | 24) {
  // An owned interaction is itself a visible direct connection. Exclude other
  // members' rows when the graph is loaded, including currently shared circles.
  const viewerId = ctx.account.id;
  const network = ctx.demo ? await ctx.demo.network() : await loadNetworkFor(ctx.db, viewerId, { ownOnly: true });
  const contacts = new Map(network.contacts.map(contact => [contact.id, contact]));
  const through = ctx.today ?? new Date().toISOString().slice(0, 10);
  const from = monthsBefore(through, months);
  const observed: Record<Source, Bounds | null> = { mail: null, calendar: null };
  const workTies = new Set<string>();
  const personalTies = new Set<string>();
  for (const tie of network.ties) {
    if (tie.memberId !== viewerId) continue;
    if (WORK_TIES.has(tie.type)) workTies.add(tie.contactId);
    if (tie.type === "friend") personalTies.add(tie.contactId);
  }

  const candidates = new Map<string, Candidate>();
  for (const row of network.interactions) {
    if (row.memberId !== viewerId) continue;
    const source = activitySource(row);
    if (!source || row.date < from || row.date > through || (row.count ?? 1) <= 0) continue;
    const contact = contacts.get(row.contactId);
    if (!contact) continue;
    const bounds = observed[source];
    if (!bounds) observed[source] = { from: row.date, through: row.date };
    else {
      if (row.date < bounds.from) bounds.from = row.date;
      if (row.date > bounds.through) bounds.through = row.date;
    }
    if (!label(contact.id) || !label(contact.name) || contact.name === "Unknown") continue;
    if (personalTies.has(contact.id) && !workTies.has(contact.id)) continue;
    const work = workTies.has(contact.id) || Boolean(label(contact.company) || label(contact.title));
    const exchange = source === "calendar" || row.reciprocal === true;
    const last: Evidence = {
      source,
      date: row.date,
      text: source === "calendar" ? "A past meeting appears on your calendar." : "Your Gravity history records email with this contact.",
    };
    const existing = candidates.get(contact.id);
    if (existing) {
      existing.exchange ||= exchange;
      if (row.date > existing.last.date || (row.date === existing.last.date && source === "calendar")) existing.last = last;
    } else {
      candidates.set(contact.id, { contact, work, exchange, last });
    }
  }

  const eligible = [...candidates.values()].filter(person => person.work || person.exchange);
  eligible.sort((a, b) => Number(b.work) - Number(a.work) || Number(b.exchange) - Number(a.exchange)
    || b.last.date.localeCompare(a.last.date) || a.contact.id.localeCompare(b.contact.id));
  const selected = eligible.slice(0, LIMIT);
  const mail = selected.filter(person => person.last.source === "mail");
  if (mail.length && !ctx.demo) {
    // The de-duplicated graph preserves date and reciprocity but drops mail direction.
    // Only claim a sender when the member's original records for that exact date say so.
    const rows = await ctx.db.query<{ person_id: string; incoming: boolean; outgoing: boolean }>(
      `select e.person_id, bool_or(e.direction in ('in', 'both')) as incoming,
              bool_or(e.direction in ('out', 'both')) as outgoing
       from events e join unnest($2::text[], $3::date[]) as shortlist(person_id, day)
         on shortlist.person_id = e.person_id and shortlist.day = e.at
       where e.owner_id = $1 and e.source = 'mail' and e.kind = 'email'
       group by e.person_id`,
      [ctx.account.id, mail.map(p => p.contact.id), mail.map(p => p.last.date)],
    );
    for (const p of mail) {
      const direction = rows.find(r => r.person_id === p.contact.id);
      if (direction?.incoming && direction.outgoing) p.last.text = "Your records show incoming and outgoing email on this date.";
      else if (direction?.incoming) p.last.text = "Your records show email from this contact.";
      else if (direction?.outgoing) p.last.text = "Your records show email you sent to this contact.";
    }
  }

  const people = selected.map(({ contact, work, last }) => ({
    personId: contact.id, name: contact.name, title: label(contact.title), company: label(contact.company),
    lastEvidence: last,
    nextAction: !work ? "Confirm this is a work contact before drafting outreach."
      : last.source === "calendar" ? "Check the meeting for an agreed next step before drafting a follow-up."
      : "Review your last exchange for a specific follow-up.",
  }));
  return {
    months, window: { from, through }, observed, coverage: "limited_to_stored_records" as const,
    candidateCount: eligible.length, sparse: eligible.length < LIMIT, people,
    note: "Based on your dated mail and calendar records already in Gravity. Source history may be incomplete. Calendar records do not confirm attendance.",
  };
}

export function registerReconnectHistory(server: McpServer, ctx: ToolContext) {
  server.registerTool("reconnect_history", {
    title: "Review past contacts",
    description: "Find up to three people to reconnect with from the signed-in member’s existing mail and calendar records. Start with six calendar months. Use 24 only when the user chooses the longer search.",
    inputSchema: { months: z.union([z.literal(6), z.literal(24)]).optional().describe("Calendar months of stored history. Default 6. Use 24 only on request.") },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    _meta: { securitySchemes: [{ type: "oauth2", scopes: ["gravity"] }] },
  }, async ({ months = 6 }) => {
    try {
      const result = await reconnectHistory(ctx, months);
      const lines = result.people.map(p => `${p.name} · ${p.lastEvidence.date}: ${p.lastEvidence.text} ${p.nextAction}`);
      const text = [`Records from ${result.window.from} through ${result.window.through} (UTC).`,
        ...lines, ...(lines.length ? [] : ["No eligible contacts were found in these records. Explain the observed coverage in chat. Offer the longer window only for a sparse six-month search and wait for the user to choose it."]), result.note].join("\n");
      return { content: [{ type: "text", text }], structuredContent: result };
    } catch {
      return { isError: true, content: [{ type: "text", text: "Gravity could not read your stored relationship history. Try again." }] };
    }
  });
}
