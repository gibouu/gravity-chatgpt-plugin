import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";
import type { TrendDoor, TrendWindow } from "../network/trend";
import type { NewsItem } from "../network/watches";
import { loadNetworkFor } from "../network/pg-store";
import { selfContactIds } from "../network/self-contact";
import { sameCompany } from "../network/paths";
import { roleGroup, roleMatcher } from "./role-matcher";
import { connectionStatus } from "../sync/store";
import { NETWORK_BRIEF_HTML } from "./network-brief-panel";
import { graphFor, introPaths, news, pathFinder, SeveralMatches, ToolError, visible, warming, withCachedNetwork, type ToolContext } from "./tools";

export const NETWORK_BRIEF_URI = "ui://gravity/network-brief-v2";
const LEGACY_BRIEF_URI = "ui://gravity/network-brief";
const mimeType = "text/html;profile=mcp-app";
const maxPeople = 6;
const maxSignals = 3;
const maxPaths = 4;

type Move = { kind: string; title: string; why: string };
type ExploreScope = { company?: string; role?: string; band?: "warm" | "cool" | "unknown" };
type BriefOptions = ExploreScope & { window?: TrendWindow; person?: string; connected_mail?: boolean; explore?: boolean; draft_text?: string; offset?: number };
type Subject = { personId: string | null; prospectId: string | null };
type Route = Pick<TrendDoor, "via" | "label" | "who">;
type Recommendation = { bestDoor: Route | null; move: Move };

function sameSubject(a: Subject, b: Subject) {
  return Boolean((a.personId && a.personId === b.personId) || (a.prospectId && a.prospectId === b.prospectId));
}

function safeSignal({ kind, text, date, source, url }: NewsItem): NewsItem {
  if (url) {
    try {
      const link = new URL(url);
      if (link.protocol === "https:" && !link.username && !link.password) return { kind, text, date, source, url: link.href };
    } catch {
      // Keep the signal even when its source link cannot be opened.
    }
  }
  return { kind, text, date, source };
}

function routeOf(door: Route | null) {
  if (!door) return null;
  return {
    kind: door.via === "you" ? "direct" : "intro",
    label: door.label,
    ...(door.via === "you" ? {} : { who: door.who }),
  };
}

function unverifiedMove(signals: NewsItem[]): Move {
  return signals.some((signal) => (signal.kind === "post" || signal.kind === "hook") && signal.url)
    ? { kind: "review_public_signal", title: "Review the public signal", why: "Check the source before drafting a comment or post." }
    : { kind: "review_route", title: "Check your route", why: "Confirm how you know them before drafting outreach." };
}

function briefRow(
  subject: { personId: string | null; prospectId: string | null; name: string; title?: string; company?: string; direction: string; reason: string },
  recommendation: Recommendation | undefined,
  items: NewsItem[],
) {
  const { personId, prospectId, name, title, company, direction, reason } = subject;
  const signals = items.slice(0, maxSignals).map(safeSignal);
  return { personId, prospectId, name, title, company, direction, reason, signals, route: routeOf(recommendation?.bestDoor ?? null), move: recommendation?.move ?? unverifiedMove(signals) };
}

const mailSources = new Set(["gmail", "outlook", "imap"]);
const maxMailPeople = 20;
type MailState = "not_connected" | "syncing" | "needs_attention" | "ready" | "empty";
type ConnectedMailResult = {
  view: "connected_mail";
  window: TrendWindow;
  mail: {
    state: MailState;
    people: { id: string; name: string }[];
    reason?: "sync_issue" | "provenance_unavailable";
    note?: string;
  };
};

/** Only live mail provenance for the token's own active, healthy connections. */
async function connectedMail(ctx: ToolContext, window: TrendWindow): Promise<ConnectedMailResult> {
  const base = { view: "connected_mail" as const, window };
  if (ctx.demo) return { ...base, mail: { state: "not_connected" as const, people: [] } };

  const today = ctx.today ?? new Date().toISOString().slice(0, 10);
  const now = ctx.today ? Date.parse(`${today}T12:00:00Z`) : Date.now();
  const connections = (await connectionStatus(ctx.db, ctx.account.id, now))
    .filter((connection) => mailSources.has(connection.source));
  if (!connections.length) return { ...base, mail: { state: "not_connected" as const, people: [] } };
  const healthy = connections.filter((connection) => connection.lastSyncAt && !connection.lastError && !connection.stalled);
  if (!healthy.length && connections.some((connection) => connection.lastError || connection.stalled)) {
    return { ...base, mail: { state: "needs_attention" as const, reason: "sync_issue" as const, people: [] } };
  }
  if (!healthy.length) {
    return { ...base, mail: { state: "syncing" as const, people: [] } };
  }

  // The view is backed by links to real events and an active connection.
  // Only IDs of this owner's healthy connections are accepted; imports,
  // stopped mailboxes, other owners, and legacy events without links stay out.
  const rows = await ctx.db.query<{ person_id: string }>(
    `select cm.person_id
     from connected_mail_people cm
     where cm.account_id = $1 and cm.source in ('gmail', 'outlook', 'imap')
       and cm.last_mail_at > $2::date - $3::integer and cm.last_mail_at <= $2::date
       and cm.connection_id = any($4::text[])
     group by cm.person_id
     order by max(cm.last_mail_at) desc, cm.person_id`,
    [ctx.account.id, today, window, healthy.map((connection) => connection.id)],
  );
  const network = rows.length ? await loadNetworkFor(ctx.db, ctx.account.id, { ownOnly: true }) : null;
  const contacts = new Map(network?.contacts.map((contact) => [contact.id, contact]) ?? []);
  const people = rows.flatMap(({ person_id }) => {
    const contact = contacts.get(person_id);
    const name = contact?.name?.trim();
    // contactsFrom falls back to an email address when no name fact exists.
    if (!name || name === "Unknown" || name.includes("@")) return [];
    return [{ id: person_id, name }];
  }).slice(0, maxMailPeople);
  if (people.length) return { ...base, mail: { state: "ready", people } };
  return {
    ...base,
    mail: {
      state: "empty",
      people: [],
      note: "No verified names from a connected mailbox in this period. Older and imported mail is excluded.",
    },
  };
}

const explorePageSize = 60;
const strengthRank = { strong: 0, good: 1, light: 2, unknown: 3 };

function publicName(value?: string) {
  return value && !value.includes("@") && value.trim().toLowerCase() !== "unknown" ? value.trim() : undefined;
}

async function exploreNetwork(ctx: ToolContext, window: TrendWindow, offset: number, scope: ExploreScope) {
  const graph = await graphFor(ctx);
  const self = await selfContactIds(ctx.db, ctx.account, graph.net, Boolean(ctx.demo));
  const companies = new Set<string>();
  const roles = new Set<string>();
  const matchesRole = scope.role ? roleMatcher(scope.role) : null;
  const rows = graph.net.contacts.flatMap(contact => {
    const name = publicName(contact.name);
    if (!name || self.has(contact.id) || contact.id.includes("@")) return [];
    const doors = graph.doorsTo(contact.id);
    const door = doors.find(link => link.via === "you") ?? doors.find(link => publicName(link.memberName));
    if (!door) return [];
    const company = publicName(contact.company);
    const title = publicName(contact.title);
    const group = roleGroup(title);
    if (company) companies.add(company);
    if (group) roles.add(group);
    if (scope.company && company?.toLowerCase() !== scope.company.toLowerCase() && !sameCompany(company, scope.company)) return [];
    if (matchesRole && (!title || !matchesRole(title))) return [];
    const band = door.label === "unknown" ? "unknown" : door.label === "light" ? "cool" : "warm";
    if (scope.band && band !== scope.band) return [];
    const direct = door.via === "you";
    const reason = direct ? (door.lastInteraction ? "Last contact " + door.lastInteraction : "") : "Via " + door.memberName;
    return [{ personId: contact.id, name, title, company, roleGroup: group,
      route: { kind: direct ? "direct" : "intro", label: door.label, ...(direct ? {} : { who: door.memberName }) },
      reason, signals: [] }];
  });
  rows.sort((a, b) => strengthRank[a.route.label] - strengthRank[b.route.label]
    || a.name.localeCompare(b.name) || a.personId.localeCompare(b.personId));
  const people = rows.slice(offset, offset + explorePageSize);
  const next = offset + people.length;
  return { view: "brief" as const, explore: true as const, window, scope, people, total: rows.length,
    nextOffset: next < rows.length ? next : null, facets: { companies: [...companies].sort(), roles: [...roles].sort() },
    notices: [], note: null };
}

export async function networkBrief(rawContext: ToolContext, { window = 30, person, connected_mail, draft_text, explore, offset = 0, company, role, band }: BriefOptions) {
  let prospects: ReturnType<ToolContext["prospects"]> | undefined;
  const ctx = withCachedNetwork({ ...rawContext, prospects: () => (prospects ??= rawContext.prospects()) });

  if (draft_text !== undefined && !person) {
    return { view: "empty" as const, window, note: "Choose a person before reviewing this draft." };
  }
  if (connected_mail && draft_text === undefined) return connectedMail(ctx, window);

  if (person) {
    try {
      const result = await introPaths(ctx, { person });
      const newsResult = await news(ctx, { window });
      const signals = newsResult.people.find((row) => row.personId === result.id)?.news ?? [];
      return {
        view: "person" as const,
        window,
        person: {
          id: result.id,
          name: result.name,
          title: result.title,
          company: result.company,
          direct: result.you,
          move: result.move,
          paths: result.paths.slice(0, maxPaths).map(({ memberId, who, via, toIntroducer, toTarget, label, ask }) => ({
            memberId, who, via, toIntroducer, toTarget, label, ask,
          })),
        },
        signals: signals.slice(0, maxSignals).map(safeSignal),
        ...(draft_text === undefined ? {} : { draftText: draft_text }),
      };
    } catch (error) {
      if (error instanceof SeveralMatches) return { view: "choices" as const, window, people: error.people };
      if (error instanceof ToolError && error.message.startsWith("Nobody you can see matches")) {
        return { view: "empty" as const, window, note: "No visible person found. Try a full name or LinkedIn URL." };
      }
      throw error;
    }
  }

  if (explore || company || role || band) return exploreNetwork(ctx, window, offset, { company, role, band });

  const [currentNews, warmer, cooling] = await Promise.all([
    news(ctx, { window }),
    warming(ctx, { window, direction: "warmer" }),
    warming(ctx, { window, direction: "cooling" }),
  ]);
  const trends = [...warmer.people, ...cooling.people];
  const withNews = currentNews.people.slice(0, maxPeople).map((item) => ({
    item,
    trend: trends.find((row) => sameSubject(item, row)),
  }));
  const finder = withNews.some(({ item, trend }) => item.personId && !trend) ? await pathFinder(ctx) : null;
  const people = withNews.map(({ item, trend }) => {
    const id = item.personId;
    if (trend || !finder || !id || !visible(finder.graph, id)) return briefRow(item, trend, item.news);
    // A signal can be new even while the relationship itself stays steady.
    const door = finder.graph.doorsTo(id)[0];
    const bestDoor = door ? { via: door.via, label: door.label, who: door.memberName } : null;
    return briefRow(item, { bestDoor, move: finder.paths(id).move }, item.news);
  });
  for (const trend of trends) {
    if (people.length === maxPeople) break;
    if (!people.some((row) => sameSubject(row, trend))) people.push(briefRow(trend, trend, []));
  }
  const note = people.length ? currentNews.note : (currentNews.note ?? "No relationship changes in this period.");
  const notices = [...new Set([...currentNews.notices, ...warmer.notices, ...cooling.notices])];
  return { view: "brief" as const, exploreAvailable: true, window, people, note, notices };
}

type Brief = Awaited<ReturnType<typeof networkBrief>>;

function describeSignal(signal: NewsItem) {
  return `${signal.text} (${signal.date} · ${signal.source}${signal.url ? ` · ${signal.url}` : ""})`;
}

function briefText(result: Brief): string {
  if (result.view === "connected_mail") {
    if (result.mail.state === "not_connected") return "Use Connect in the My email network panel to authorize your mailbox.";
    if (result.mail.state === "syncing") return "Your email connection is syncing. Check again shortly.";
    if (result.mail.state === "needs_attention") return result.mail.reason === "provenance_unavailable"
      ? (result.mail.note ?? "Mail provenance is unavailable.")
      : "Gravity reports a problem with your email connection. Use Connect in the My email network panel to review it.";
    if (result.mail.state === "empty") return result.mail.note ?? `No verified email contacts in the past ${result.window} days.`;
    return result.mail.people.map((person) => person.name).join("\n");
  }
  if (result.view === "empty") return result.note;
  if (result.view === "choices") return ["Ask which person the user means in chat.", ...result.people.map((p) => [p.name, p.title, p.company].filter(Boolean).join(" · "))].join("\n");
  if (result.view === "person") {
    const p = result.person;
    return [
      [p.name, p.title, p.company].filter(Boolean).join(" · "),
      ...(p.direct ? [`Direct relationship · ${p.direct.label}`] : []),
      ...p.paths.map((route) => `You → ${route.who} (${route.toIntroducer.label}) → ${p.name} (${route.toTarget.label})${route.ask.ok ? "" : `. ${route.ask.why}`}`),
      ...(!p.direct && !p.paths.length ? ["No visible route."] : []),
      `${p.move.title}. ${p.move.why}`,
      ...result.signals.map(describeSignal),
    ].join("\n");
  }
  if ("explore" in result) return [
    result.total + " visible contacts" + (result.scope.company ? " at " + result.scope.company : "") + ".",
    ...result.people.map(p => [p.name, p.title, p.company, p.route.label].filter(Boolean).join(" · ")),
  ].join("\n");
  return [
    `Gravity network brief · ${result.window} days`,
    ...result.people.map((p) => [
      [p.name, p.title, p.company].filter(Boolean).join(" · "),
      p.reason,
      ...(p.route ? [p.route.kind === "direct" ? `Direct · ${p.route.label}` : `Via ${p.route.who} · ${p.route.label}`] : []),
      `${p.move.title}. ${p.move.why}`,
      ...p.signals.map(describeSignal),
    ].join("\n")),
    ...(result.note ? [result.note] : []),
    ...result.notices,
  ].join("\n\n");
}

export function registerNetworkBrief(server: McpServer, ctx: ToolContext) {
  const meta = {
    ui: { prefersBorder: true, csp: { connectDomains: [], resourceDomains: [] } },
    "openai/ui": { availableDisplayModes: ["inline", "fullscreen"], preferredDisplayMode: "fullscreen" },
  };
  for (const [name, uri] of [["Gravity network brief", NETWORK_BRIEF_URI], ["Gravity network brief (legacy)", LEGACY_BRIEF_URI]]) {
    server.registerResource(name, uri, { mimeType, _meta: meta }, async () => ({
      contents: [{ uri, mimeType, text: NETWORK_BRIEF_HTML, _meta: meta }],
    }));
  }
  server.registerTool(
    "network_brief",
    {
      title: "Gravity Network Brief",
      description: "Review changes in your Gravity network and dated news about people you already watch. Open the reach map and contact details in the panel. Discuss the customer profile, questions, and post drafts in chat. For an unresolved name or LinkedIn URL, use who_knows in chat first. Supply the matched person ID for their visual detail. Set explore for the full visible network, optionally filtered by employer, role or connection strength. Set connected_mail for verified mailbox contacts. Supply person and draft_text to review the user's exact words in their contact panel. Read-only.",
      inputSchema: {
        window: z.union([z.literal(7), z.literal(30), z.literal(90)]).optional().describe("Days to review. Defaults to 30."),
        person: z.string().trim().min(1).max(300).optional().describe("Optional person ID, name or LinkedIn URL for relationship routes."),
        explore: z.boolean().optional().describe("Browse the visible network beyond the brief."),
        company: z.string().trim().min(1).max(200).optional().describe("Current employer to map."),
        role: z.string().trim().min(1).max(150).optional().describe("Job title or occupational group to map."),
        band: z.enum(["warm", "cool", "unknown"]).optional(),
        offset: z.number().int().nonnegative().optional().describe("Next offset returned by an explorer page."),
        connected_mail: z.boolean().optional().describe("Show the status and verified people from your own connected email account."),
        draft_text: z.string().max(4000).refine((value) => value.trim().length > 0, "Enter draft text to review.").optional()
          .describe("Exact user-provided draft text to prefill after resolving person. Preserve whitespace, line breaks and punctuation. Does not save."),
      },
      annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
      _meta: {
        securitySchemes: [{ type: "oauth2", scopes: ["gravity"] }],
        ui: { resourceUri: NETWORK_BRIEF_URI, visibility: ["model", "app"] },
        "openai/ui": { entrypoints: [{ type: "global" }, { type: "thread" }] },
      },
    },
    async (args): Promise<CallToolResult> => {
      try {
        const result = await networkBrief(ctx, args);
        return { content: [{ type: "text", text: briefText(result) }], structuredContent: result };
      } catch (error) {
        console.error("[gravity:mcp] network brief failed", error instanceof Error ? error.name : "Unknown error");
        return { isError: true, content: [{ type: "text", text: "Gravity could not load the network brief. Try again." }] };
      }
    },
  );
}
