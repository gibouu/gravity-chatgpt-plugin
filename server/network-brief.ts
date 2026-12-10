import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";
import type { TrendDoor, TrendWindow } from "../network/trend";
import type { NewsItem } from "../network/watches";
import { NETWORK_BRIEF_HTML } from "./network-brief-panel";
import { introPaths, news, pathFinder, SeveralMatches, ToolError, visible, warming, withCachedNetwork, type ToolContext } from "./tools";

export const NETWORK_BRIEF_URI = "ui://gravity/network-brief";
const mimeType = "text/html;profile=mcp-app";
const maxPeople = 6;
const maxSignals = 3;
const maxPaths = 4;

type Move = { kind: string; title: string; why: string };
type BriefOptions = { window?: TrendWindow; person?: string };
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

export async function networkBrief(rawContext: ToolContext, { window = 30, person }: BriefOptions) {
  let prospects: ReturnType<ToolContext["prospects"]> | undefined;
  const ctx = withCachedNetwork({ ...rawContext, prospects: () => (prospects ??= rawContext.prospects()) });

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
      };
    } catch (error) {
      if (error instanceof SeveralMatches) return { view: "choices" as const, window, people: error.people };
      if (error instanceof ToolError && error.message.startsWith("Nobody you can see matches")) {
        return { view: "empty" as const, window, note: "No visible person found. Try a full name or LinkedIn URL." };
      }
      throw error;
    }
  }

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
  return { view: "brief" as const, window, people, note, notices };
}

type Brief = Awaited<ReturnType<typeof networkBrief>>;

function describeSignal(signal: NewsItem) {
  return `${signal.text} (${signal.date} · ${signal.source}${signal.url ? ` · ${signal.url}` : ""})`;
}

function briefText(result: Brief): string {
  if (result.view === "empty") return result.note;
  if (result.view === "choices") return ["Which person did you mean?", ...result.people.map((p) => [p.name, p.title, p.company, p.id].filter(Boolean).join(" · "))].join("\n");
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
  const meta = { ui: { prefersBorder: true, csp: { connectDomains: [], resourceDomains: [] } } };
  server.registerResource("Gravity network brief", NETWORK_BRIEF_URI, { mimeType, _meta: meta }, async () => ({
    contents: [{
      uri: NETWORK_BRIEF_URI,
      mimeType,
      text: NETWORK_BRIEF_HTML,
      _meta: meta,
    }],
  }));
  server.registerTool(
    "network_brief",
    {
      title: "Gravity Network Brief",
      description: "Review changes in your Gravity network and dated news about people you already watch. When you supply a person, compare the relationship on each leg of their visible routes. Read-only.",
      inputSchema: {
        window: z.union([z.literal(7), z.literal(30), z.literal(90)]).optional().describe("Days to review. Defaults to 30."),
        person: z.string().trim().min(1).max(300).optional().describe("Optional person ID, name or LinkedIn URL for relationship routes."),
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
