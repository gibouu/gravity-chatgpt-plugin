const MARK_STREAMS =
  "M13.9 1.4L15.6 2.0L17.2 3.0L18.5 4.2L19.6 5.6L20.5 7.1L21.0 8.7L21.2 10.4L21.1 12.0L20.8 13.6L20.2 15.0L19.4 16.3L18.4 17.3L17.2 18.2L15.9 18.8L14.6 19.2L13.3 19.4L12.0 19.3L10.8 18.9L9.7 18.4L8.7 17.8L7.9 16.9L7.2 16.0L6.8 15.0L6.5 14.0L6.5 13.0M20.3 18.9L18.8 20.1L17.2 21.0L15.5 21.6L13.7 21.8L12.0 21.8L10.3 21.4L8.8 20.8L7.4 19.9L6.3 18.8L5.3 17.6L4.6 16.3L4.2 14.8L4.0 13.4L4.1 12.0L4.4 10.7L5.0 9.4L5.7 8.4L6.6 7.5L7.6 6.8L8.7 6.2L9.8 6.0L10.9 5.9L12.0 6.0L13.0 6.3L13.9 6.7M1.9 15.7L1.6 13.8L1.6 12.0L2.0 10.2L2.6 8.6L3.5 7.1L4.7 5.9L6.0 4.8L7.4 4.1L8.9 3.6L10.5 3.4L12.0 3.5L13.4 3.8L14.8 4.4L15.9 5.2L16.9 6.1L17.7 7.2L18.3 8.4L18.6 9.6L18.7 10.8L18.6 12.0L18.3 13.1L17.8 14.1L17.2 15.0L16.4 15.7L15.6 16.3";

const MARK_DISC = { cx: 12, cy: 12, r: 3.5 } as const;
const MARK_STROKE = 1.25;

// An inline task view. Private reads and writes use the authenticated host bridge.
export const START_PANEL = String.raw`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Gravity · People</title>
<style>
:root {
  color-scheme:light; --paper:#fff; --ink:#111318; --muted:#4a4f5a; --line:#dbdbe1;
  --hairline:#e8e8ec; --wash:#f4f4f6;
  --focus:#0a60c9; --sans:-apple-system,BlinkMacSystemFont,"SF Pro Text","Schibsted Grotesk",system-ui,sans-serif;
  --round:ui-rounded,"SF Pro Rounded",var(--sans);
  font:15px/1.5 var(--sans); color:var(--ink);
}
* {box-sizing:border-box}
body {margin:0;background:var(--paper)}
h1,h2,h3,p {margin:0}
button {font:inherit;color:inherit;cursor:pointer;min-height:44px;padding:6px 10px;background:transparent;border:0;border-radius:10px}
button:focus-visible,input:focus-visible,summary:focus-visible {outline:2px solid var(--focus);outline-offset:2px}
button:disabled {cursor:default;opacity:.48}
button:not(:disabled):hover {background:var(--wash)}
[hidden] {display:none!important}
main {max-width:760px;margin:auto;padding:15px clamp(18px,4.5vw,40px) 24px;overflow-wrap:anywhere}
main[data-results] {max-width:620px;background:var(--paper);padding:10px clamp(16px,3vw,24px) 12px}
:root[data-mode=fullscreen] main[data-results] {margin:clamp(8px,2vh,20px) auto;border-radius:12px}
header,.brand,.tools,.actions,.group-head {display:flex;align-items:center}
header {justify-content:space-between;gap:12px;padding-bottom:8px;border-bottom:1px solid var(--line);flex-wrap:wrap}
.brand {gap:9px;font:700 17px/1.2 var(--round);letter-spacing:-.022em}
.mark {width:24px;height:24px;flex:none}
.tools {gap:4px;flex-wrap:wrap}
.tools button,.group-head button {font-size:12px;color:var(--muted)}
#expand::after,.find-more::after {content:" ↗";font-weight:400}
.intro {padding-top:18px}
h1,.candidate h2 {font-family:var(--round);font-weight:700;letter-spacing:-.035em}
h1 {font-size:clamp(29px,4.8vw,42px);line-height:1.08;padding-top:3px;text-wrap:balance}
.entry {margin-top:18px}
.search {display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) max-content;align-items:end;gap:10px}
.search label {display:grid;gap:5px;color:var(--muted);font-size:13px;font-weight:600}
.search input {width:100%;min-height:44px;padding:9px 12px;border-radius:10px;border:1px solid var(--line);background:var(--paper);color:var(--ink);font:400 16px/1.3 var(--sans)}
.search-submit {min-width:96px}
.prompts {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:24px}
.entry h2 {font:650 16px/1.3 var(--round);margin:24px 0 4px}
.prompts button {display:flex;justify-content:space-between;align-items:center;gap:16px;width:100%;min-height:48px;padding:8px 0;border-radius:0;text-align:start;border-bottom:1px solid var(--hairline);font-weight:500}
.prompts button {font-size:14px}
.prompts button::after {content:"→";color:var(--ink);font-size:18px;font-weight:400}
.prompts button:not(:disabled):hover {color:var(--ink);background:transparent;text-decoration:underline;text-underline-offset:4px}
main[data-results] .entry {display:none}
main[data-results] .intro {display:flex;gap:10px;align-items:baseline;padding:12px 0 0}
main[data-results] h1 {font:600 17px/1.3 var(--sans);padding:0;letter-spacing:-.025em}
output {display:block;font-size:13px;color:var(--muted);margin-top:12px}
output:empty {display:none}
#connect,.find-more {color:var(--ink);text-decoration:underline;text-underline-offset:4px}
.results {display:grid;gap:9px;justify-items:start}
.results:not(:empty) {margin-top:4px}
.review,.kept {width:100%}
.group-head {justify-content:space-between;gap:10px;min-height:38px}
.group-head button {padding-inline:8px}
.count {display:inline-flex;align-items:center;gap:9px;font-size:12px;color:var(--muted);font-variant-numeric:tabular-nums}
.count progress {width:54px;height:4px;appearance:none;border:0;background:var(--hairline);color:var(--ink);border-radius:2px;overflow:hidden}
.count progress::-webkit-progress-bar {background:var(--hairline)}
.count progress::-webkit-progress-value {background:var(--ink)}
.count progress::-moz-progress-bar {background:var(--ink)}
.candidate {padding:clamp(15px,3vw,24px);border:1px solid var(--line);border-radius:16px}
.candidate h2 {font-size:clamp(27px,4.3vw,36px);line-height:1.12}
.subtitle {font-size:15px;color:var(--muted);margin-top:3px}
.source {margin-top:7px;color:var(--ink);font-size:13px;font-weight:580}
.evidence {margin-top:3px;max-width:65ch;font-size:14px}
.candidate a,.detail a {display:block;color:var(--ink);text-underline-offset:3px}
.note,.empty,.detail,.prior-kept {font-size:13px;color:var(--muted)}
.scope {color:var(--muted);font-size:12px}
.signals {display:grid;grid-template-columns:max-content minmax(0,1fr);gap:3px 12px;align-items:baseline;margin:8px 0 0;font-size:13px}
.signals dt {color:var(--muted)}
.signals dd {margin:0}
.signals time {display:inline-block;color:var(--muted);font-size:12px}
.actions {flex-wrap:wrap;gap:5px;margin-top:8px}
.enrichment {display:grid;justify-items:start;border-inline-start:2px solid var(--line);padding:3px 12px;margin:6px 0 4px}
.enrichment a,.enrichment button {display:inline-flex;align-items:center;min-height:40px;padding:0;font-size:13px;color:var(--ink);text-decoration:underline;text-underline-offset:3px}
.enrichment button:hover {background:transparent}
.actions .enrich {margin-inline-start:auto;color:var(--ink)}
.actions button {font-size:14px;color:var(--muted);padding-inline:14px}
.actions .primary,.search-submit {background:var(--ink);color:var(--paper);padding-inline:20px;font-weight:600}
.actions .primary:not(:disabled):hover,.search-submit:not(:disabled):hover {background:#33373f}
.kept {border-top:1px solid var(--line);padding-top:9px}
.kept .group-head {justify-content:flex-start}
.kept h2 {font:600 15px/1.25 var(--sans)}
#task-list {margin-block:10px;border-bottom:1px solid var(--line);padding-bottom:8px}
#task-list h2 {font-size:16px}
#task-list ul {margin:0;padding:0;list-style:none}
#task-list li {display:flex;align-items:center;justify-content:space-between;gap:12px;padding:5px 0}
#task-list li+li {border-top:1px solid var(--hairline)}
#task-list li strong,#task-list li time {display:block}
#task-list li time {color:var(--muted);font-size:12px}
#task-list button,.date-options button,.draft-preview button {color:var(--ink);font-size:13px}
.date-options,.draft-preview {padding:5px 10px;border-inline-start:2px solid var(--line);margin-top:6px}
.draft-preview p {white-space:pre-wrap}
summary {list-style:none;cursor:pointer;font-weight:550;min-height:44px;display:flex;align-items:center;justify-content:space-between;gap:8px}
summary::-webkit-details-marker {display:none}
summary::after {content:"";width:7px;height:7px;border-block-end:1px solid currentColor;border-inline-end:1px solid currentColor;transform:rotate(45deg);margin-right:5px;color:var(--muted)}
details[open] summary::after {transform:rotate(225deg)}
details+details,.prior-kept {border-top:1px solid var(--hairline)}
.detail {padding:0 0 12px}.detail .source {margin-top:5px}
.empty,.prior-kept {padding:8px 0}
.find-more {padding:4px 0;font-size:14px}
.find-more:not(:disabled):hover {background:transparent;color:var(--ink)}
@media(max-width:520px){
  main {padding:10px 16px 18px}
  .intro {padding-top:13px}.search {grid-template-columns:repeat(2,minmax(0,1fr))}.search-submit {grid-column:1/-1}.prompts {grid-template-columns:1fr}
  h1 {padding:0;margin-bottom:9px}
  main[data-results] h1 {margin:0}
  header {gap:4px;padding-bottom:5px}
  .tools {gap:0}.tools button {padding-inline:6px}
}
</style>
</head>
<body><main>
<header><div class="brand"><svg class="mark" viewBox="0 0 24 24" aria-hidden="true"><path d="${MARK_STREAMS}" fill="none" stroke="currentColor" stroke-width="${MARK_STROKE}" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${MARK_DISC.cx}" cy="${MARK_DISC.cy}" r="${MARK_DISC.r}" fill="currentColor"/></svg>Gravity</div>
<div class="tools"><button id="new-search" type="button" hidden>New search</button><button id="follow-ups" type="button" aria-expanded="false" aria-controls="task-list">Follow-ups</button><button id="expand" type="button" hidden>Open in panel</button></div></header>
<section id="task-list" aria-label="Saved follow-ups" hidden></section>
<div class="intro"><h1 tabindex="-1">Find people in your network</h1><span class="scope" hidden></span></div>
<div class="entry">
<form class="search" aria-label="Find people by company and role">
<label for="company">Company<input id="company" name="company" required maxlength="200" placeholder="e.g. Stripe"></label>
<label for="role">Role or team<input id="role" name="role" required maxlength="150" placeholder="e.g. Sales"></label>
<button type="submit" class="search-submit">Search</button>
</form>
<h2>Ask in chat</h2>
<nav class="prompts" aria-label="Suggested questions">
<button type="button">Who do I know in sales at Stripe?</button>
<button type="button" id="reconnect">Find a reconnect</button>
<button type="button" id="chat-draft">Draft from this chat</button>
<button type="button" id="intro-path">Who can introduce me to someone?</button>
<button type="button">How do I set up my Gravity account?</button>
<button type="button" id="email-network">My email network</button>
</nav></div>
<output aria-live="polite"></output><button id="search-in-chat" type="button" hidden>Try in chat</button><button id="connect" hidden>Connect Gravity</button>
<div class="results" aria-label="People results"></div></main>
<script>
const byId = id => document.getElementById(id);
const status = document.querySelector("output");
const results = document.querySelector(".results");
const emailPrompt = "Open my email network in this chat using Gravity's network_brief tool with connected_mail=true. Show its interactive panel. If authorization is needed, use Gravity's native ChatGPT connection, then let me use Connect in the email panel to authorize a mailbox.";
const connectPrompt = "Connect my Gravity account to this conversation by calling Gravity's private network_brief tool with window=30. Use ChatGPT's native authorization, then continue my Gravity request here.";
let origin = "*";
let ready = false;
let hostContext = {};
let serverTools = false;
let nextId = 1;
const pending = new Map();
function send(fields) { window.parent.postMessage({jsonrpc:"2.0",...fields},origin); }
function request(method,params,timeout = 12000) {
  return new Promise((resolve,reject) => {
    const id = nextId++;
    const timer = setTimeout(() => { pending.delete(id); reject(Error("Host unavailable")); },timeout);
    pending.set(id,{resolve,reject,timer});
    send({id,method,params});
  });
}
function updateContext(change) {
  hostContext = {...hostContext,...change};
  document.documentElement.dataset.mode = hostContext.displayMode || "inline";
  byId("expand").hidden = !(hostContext.availableDisplayModes?.includes("fullscreen") && hostContext.displayMode !== "fullscreen");
}
function receiveResult(data) {
  try {
    if (data?.view === "search" || data?.view === "public_profiles") renderSearch(data);
    else if (Array.isArray(data?.people) && data.window) renderHistory(data);
  } catch { status.textContent = "Gravity couldn’t display these people. Ask again in the conversation."; }
}
window.addEventListener("message", event => {
  if (event.source !== window.parent || (origin !== "*" && event.origin !== origin)) return;
  const data = event.data;
  if (data?.jsonrpc !== "2.0") return;
  if (ready && data.method === "ui/notifications/host-context-changed") { updateContext(data.params); return; }
  if (ready && data.method === "ui/notifications/tool-result") { receiveResult(data.params?.structuredContent); return; }
  const reply = pending.get(data.id);
  if (!reply || (!("result" in data) && !("error" in data))) return;
  if (origin === "*" && event.origin && event.origin !== "null") origin = event.origin;
  clearTimeout(reply.timer);
  pending.delete(data.id);
  if (data.error) reply.reject(Error(data.error.message || "Host refused the request"));
  else reply.resolve(data.result);
});
if (window.parent !== window) {
  request("ui/initialize", {
    appInfo:{name:"Gravity",version:"0.5.0"},appCapabilities:{availableDisplayModes:["inline","fullscreen"]},protocolVersion:"2026-01-26"
  }).then(host => {
    ready = true;
    serverTools = Boolean(host.hostCapabilities?.serverTools);
    updateContext(host.hostContext || {});
    send({method:"ui/notifications/initialized",params:{}});
    if (typeof ResizeObserver === "function") new ResizeObserver(() =>
      send({method:"ui/notifications/size-changed",params:{height:document.querySelector("main").offsetHeight}})
    ).observe(document.querySelector("main"));
  }).catch(() => {});
}
async function chat(prompt) {
  if (ready) {
    const result = await request("ui/message",{role:"user",content:[{type:"text",text:prompt}]});
    if (result?.isError) throw Error("Message unavailable");
  } else if (typeof window.openai?.sendFollowUpMessage === "function") {
    await window.openai.sendFollowUpMessage({prompt});
  } else throw Error("Open Gravity in chat");
}
async function sendPrompt(button,prompt) {
  button.disabled = true;
  try { await chat(prompt); status.textContent = "Continue in the conversation."; }
  catch { status.textContent = "In the conversation, ask: “" + prompt + "”"; }
  finally { button.disabled = false; }
}
function hasTools() { return serverTools || typeof window.openai?.callTool === "function"; }
async function callTool(name,args) {
  const response = serverTools ? await request("tools/call",{name,arguments:args},30000) : await window.openai.callTool(name,args);
  if (response?._meta?.["mcp/www_authenticate"]) throw Error("Authentication required");
  if (response?.isError) throw Error((response.content || []).map(item => item.text).join(" "));
  return response?.structuredContent;
}
function showError(error,fallback) {
  if (/authenticat|unauthori[sz]ed|sign.in|connect your gravity account|invalid_token|\b401\b/i.test(error?.message || "")) {
    status.textContent = "Connect your Gravity account to use your network.";
    byId("connect").hidden = false;
  } else status.textContent = fallback;
}
function element(tag,value,className) {
  const node = document.createElement(tag);
  if (value) node.textContent = value;
  if (className) node.className = className;
  return node;
}
function action(label,handle) {
  const node = element("button",label);
  node.type = "button";
  node.addEventListener("click",() => handle(node));
  return node;
}
const sessions = new Map();
const normalized = value => String(value || "").normalize("NFKC").trim().replace(/\s+/g," ").toLowerCase();
const publicKey = person => [person.name,person.company].filter(Boolean).join(" · ");
function record(person,source,lines,draft,target,link) {
  if (!person?.name?.trim()) throw Error("Missing name");
  const label = publicKey(person);
  const id = target?.personId ? "person:" + target.personId : target?.prospectId ? "prospect:" + target.prospectId : "public:" + normalized(label);
  return {id,label,person,source,lines:lines.filter(Boolean),draft,target,link};
}
function newSession(scope,role,company) {
  const saved = window.openai?.widgetState?.gravityReview;
  const sameScope = saved?.scope === scope;
  const decisions = sameScope && Array.isArray(saved.decisions) ? saved.decisions.slice(-100).filter(row =>
    typeof row?.id === "string" && row.id.length <= 500 && ["kept","skipped"].includes(row.choice)) : [];
  const limit = sameScope && Number.isInteger(saved.limit) ? Math.max(5,Math.min(500,saved.limit)) : 5;
  const localIds = new Set(sameScope && Array.isArray(saved.localIds) ? saved.localIds.slice(-100).filter(id =>
    typeof id === "string" && id.length <= 500) : decisions.map(row => row.id));
  return {scope,role,company,records:new Map(),publicIds:new Set(),hasSnapshot:false,
    decisions,localIds,carried:{kept:[],skipped:[]},limit,watched:new Set()};
}
function remember(session) {
  if (typeof window.openai?.setWidgetState !== "function") return;
  const gravityReview = {scope:session.scope,decisions:session.decisions.slice(-100),localIds:[...session.localIds].slice(-100),limit:session.limit};
  try { Promise.resolve(window.openai.setWidgetState({gravityReview})).catch(() => {}); }
  catch { /* The current widget keeps working when host persistence is unavailable. */ }
}
function mergeRecords(scope,role,company,records,publicBatch = false,reviewed) {
  const session = sessions.get(scope) || newSession(scope,role,company);
  sessions.set(scope,session);
  if (publicBatch) {
    const existing = new Set([...session.records.values()].map(item => normalized(item.label)));
    for (const item of records) {
      const key = normalized(item.label);
      if (existing.has(key)) continue;
      existing.add(key);
      session.records.set(item.id,item);
      session.publicIds.add(item.id);
    }
  } else {
    // Replace protected data on every authenticated read, including an empty response.
    const next = new Map(records.map(item => [item.id,item]));
    const privateLabels = new Set(records.map(item => normalized(item.label)));
    for (const id of session.publicIds) {
      const item = session.records.get(id);
      if (item && !privateLabels.has(normalized(item.label))) next.set(id,item);
      else session.publicIds.delete(id);
    }
    session.records = next;
    for (const item of records) {
      if (item.person.watching === true) session.watched.add(item.id);
      if (item.person.watching === false) session.watched.delete(item.id);
    }
    session.hasSnapshot = true;
  }
  const visible = session.records;
  session.decisions = session.decisions.filter(row => visible.has(row.id));
  session.localIds = new Set([...session.localIds].filter(id => visible.has(id)));
  session.watched = new Set([...session.watched].filter(id => visible.has(id)));
  const visibleLabels = new Set([...visible.values()].map(item => normalized(item.label)));
  const localLabels = new Set([...session.localIds].map(id => normalized(visible.get(id).label)));
  for (const choice of ["kept","skipped"]) {
    const labels = new Map();
    for (const label of [...session.carried[choice],...(reviewed?.[choice] || [])]) {
      if (typeof label !== "string" || !label.trim()) continue;
      const key = normalized(label);
      // A public continuation can echo our last choice. Undo is authoritative in this view.
      if (!localLabels.has(key) && (!session.hasSnapshot || visibleLabels.has(key))) labels.set(key,label);
    }
    session.carried[choice] = [...labels.values()];
  }
  remember(session);
  return session;
}
function decisionsById(session) {
  const carried = new Map();
  for (const choice of ["kept","skipped"]) for (const label of session.carried[choice]) carried.set(normalized(label),choice);
  const result = new Map();
  for (const item of session.records.values()) if (carried.has(normalized(item.label))) result.set(item.id,carried.get(normalized(item.label)));
  for (const decision of session.decisions) result.set(decision.id,decision.choice);
  return result;
}
function reviewedLabels(session) {
  const result = {kept:[],skipped:[]};
  const labels = new Map();
  for (const choice of ["kept","skipped"]) for (const label of session.carried[choice]) labels.set(normalized(label),{label,choice});
  for (const decision of session.decisions) {
    const item = session.records.get(decision.id);
    if (item) labels.set(normalized(item.label),{label:item.label,choice:decision.choice});
  }
  for (const {label,choice} of labels.values()) result[choice].push(label);
  return result;
}
function sourceLink(link) {
  if (!link) return null;
  let url;
  try { url = new URL(link.url); } catch { return null; }
  if (url.protocol !== "https:" || url.username || url.password) return null;
  const a = element("a",link.title || url.hostname);
  a.href = url.href;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  a.addEventListener("click",async event => {
    if (!ready && typeof window.openai?.openExternal !== "function") return;
    event.preventDefault();
    try {
      if (ready) {
        const response = await request("ui/open-link",{url:url.href});
        if (response?.isError) throw Error("Link unavailable");
      } else await window.openai.openExternal({href:url.href});
    } catch { status.textContent = "Open this source in your browser: " + url.href; }
  });
  return a;
}
const dateFormat = new Intl.DateTimeFormat("en",{month:"short",day:"numeric",year:"numeric",timeZone:"UTC"});
function dated(date,prefix) {
  if (!/^\d{4}-\d\d-\d\d$/.test(date || "")) return null;
  const when = new Date(date + "T00:00:00Z");
  if (!Number.isFinite(when.getTime())) return null;
  const time = element("time",prefix + dateFormat.format(when));
  time.dateTime = date;
  return time;
}
function appendRelationship(container,relationship) {
  const warmth = {strong:"Warm connection",good:"Warm connection",light:"Light connection"}[relationship.strength];
  if (warmth) container.append(element("p",warmth,"source"));
  const list = element("dl",null,"signals");
  function add(label,value,date) {
    const detail = element("dd",value);
    const time = dated(date,"last ");
    if (time) detail.append(" · ",time);
    list.append(element("dt",label),detail);
  }
  const {calendarMeetings,emails} = relationship;
  if (calendarMeetings > 0) add("Calendar",calendarMeetings + (calendarMeetings === 1 ? " scheduled meeting" : " scheduled meetings"),relationship.lastMeetingDate);
  if (emails > 0) add("Email",emails + (emails === 1 ? " message" : " messages") + (relationship.reciprocalMail ? " · both ways" : ""),relationship.lastEmailDate);
  if (relationship.linkedinConnected === true) add("LinkedIn","Connected at import");
  if (list.childElementCount) container.append(list);
}
function appendEvidence(container,item) {
  const subtitle = [item.person.title,item.person.company].filter(Boolean).join(" · ");
  if (subtitle) container.append(element("p",subtitle,"subtitle"));
  if (item.person.relationship) appendRelationship(container,item.person.relationship);
  else if (item.source) container.append(element("p",item.source,"source"));
  for (const line of item.lines) container.append(element("p",line,"evidence"));
  const link = sourceLink(item.link);
  if (link) container.append(link);
}
function appendEnrich(container,actions,item) {
  const options = element("div",null,"enrichment");
  options.hidden = true;
  const expand = action("Enrich",button => {
    options.hidden = !options.hidden;
    button.setAttribute("aria-expanded",String(!options.hidden));
  });
  expand.className = "enrich";
  expand.setAttribute("aria-expanded","false");
  actions.append(expand);
  if (item.target?.personId) {
    options.append(sourceLink({title:"Use Gravity credits",url:"https://app.buildgravity.co/p/" + encodeURIComponent(item.target.personId) + "#enrich"}));
  }
  const identity = JSON.stringify({name:item.person.name,title:item.person.title,company:item.person.company});
  const externalLookup = " Use only these public identity fields for the provider lookup: " + identity + ".";
  const personId = item.target?.personId;
  const saveInstructions = personId ? " For Gravity only, the selected personId is " + JSON.stringify(personId) +
    ". Keep that ID out of all external requests. After a real provider response, show the professional fields and any reported credit use. " +
    "Offer to save them in Gravity. Only after my approval, use save_provider_result with the provider record ID and a returned email or LinkedIn profile matching this person." : "";
  options.append(action("Use my FullEnrich account",button => sendPrompt(button,
    "Check whether my FullEnrich app is connected. Show the fields and credit cost before I choose a paid lookup. " +
    "If unavailable, show https://help.fullenrich.com/en/articles/14595914-connect-fullenrich-mcp-to-chatgpt." + externalLookup + saveInstructions)));
  options.append(action("Check Sillage signals",button => sendPrompt(button,
    "Use my connected Sillage app to find an existing professional signal for this person. Show its source, date and one relevant approach. " +
    "If unavailable, show https://www.getsillage.com/docs/mcp for setup." + externalLookup + saveInstructions)));
  if (personId) {
    const saved = element("div");
    saved.setAttribute("aria-live","polite");
    options.append(action("View saved enrichment",async button => {
      if (!hasTools()) { await sendPrompt(button,"Show saved provider results in Gravity for " + JSON.stringify({personId}) + "."); return; }
      button.disabled = true;
      try {
        const data = await callTool("list_provider_results",{personId});
        if (!Array.isArray(data?.results)) throw Error("Missing saved results");
        saved.replaceChildren();
        for (const entry of data.results) {
          const fields = [entry.title,entry.company].filter(Boolean).join(" · ");
          const line = element("p",entry.provider === "sillage" ? "Sillage" : "FullEnrich","source");
          const when = dated(entry.observedOn,"");
          if (when) line.append(" · ",when);
          saved.append(line);
          if (fields) saved.append(element("p",fields));
          if (entry.workEmail) saved.append(element("p",entry.workEmail));
          if (entry.signal) saved.append(element("p",entry.signal));
          const source = sourceLink({url:entry.sourceUrl,title:"View source"});
          if (source) saved.append(source);
          if (Number.isFinite(entry.reportedCredits)) saved.append(element("p","Provider-reported credits: " + entry.reportedCredits,"note"));
        }
        if (!data.results.length) saved.append(element("p","No saved enrichment yet.","note"));
      } catch (error) { showError(error,"Gravity couldn’t load saved enrichment."); }
      finally { button.disabled = false; }
    }),saved);
  }
  container.append(options);
}
function localDateAfter(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return [date.getFullYear(),String(date.getMonth() + 1).padStart(2,"0"),String(date.getDate()).padStart(2,"0")].join("-");
}
function appendFollowUp(body,actions,item) {
  const choices = element("div",null,"date-options");
  choices.hidden = true;
  choices.append(element("p","When would you like to follow up?"));
  const toggle = action("Set follow-up",button => {
    choices.hidden = !choices.hidden;
    button.setAttribute("aria-expanded",String(!choices.hidden));
  });
  toggle.setAttribute("aria-expanded","false");
  for (const [label,days] of [["Tomorrow",1],["In a week",7]]) {
    choices.append(action(label,async button => {
      const dueDate = localDateAfter(days);
      if (!hasTools()) {
        await sendPrompt(button,"Save a Gravity follow-up due " + dueDate + " for this selected contact: " + JSON.stringify(item.target));
        return;
      }
      const buttons = choices.querySelectorAll("button");
      buttons.forEach(choice => { choice.disabled = true; });
      try {
        const {task} = await callTool("create_follow_up",{...item.target,dueDate});
        if (!task?.id || !["open","completed"].includes(task.status) || task.dueDate !== dueDate ||
            (item.target.personId ? task.personId !== item.target.personId : task.prospectId !== item.target.prospectId)) throw Error("Unconfirmed task");
        choices.hidden = true;
        toggle.setAttribute("aria-expanded","false");
        const when = dated(dueDate,"").textContent;
        status.textContent = task.status === "completed" ? "You already completed the follow-up for " + item.person.name + " due " + when + "." :
          "Follow-up saved for " + item.person.name + " · " + when + ".";
        if (!byId("task-list").hidden) await loadFollowUps();
      } catch (error) { showError(error,"Gravity could not confirm this follow-up. Try again."); }
      finally { buttons.forEach(choice => { choice.disabled = false; }); }
    }));
  }
  choices.append(action("Choose another date in chat",button => sendPrompt(button,
    "Ask me when I want to follow up with " + item.person.name + ", then save the task in Gravity for " + JSON.stringify(item.target) + ".")));
  actions.append(toggle);
  body.append(choices);
}
async function loadFollowUps() {
  const panel = byId("task-list");
  const list = element("ul");
  const heading = element("h2","Open follow-ups");
  const notice = element("p","Loading…","note");
  notice.setAttribute("role","status");
  panel.replaceChildren(heading,list,notice);
  let cursor;
  const more = action("Show more follow-ups",loadPage);
  async function loadPage() {
    more.disabled = true;
    try {
      const data = await callTool("list_follow_ups",cursor ? {cursor} : {});
      if (!Array.isArray(data?.tasks)) throw Error("Missing tasks");
      if (!panel.contains(list)) return;
      for (const task of data.tasks) {
        const when = dated(task.dueDate,"Due ");
        if (!task.id || !when || task.status !== "open") continue;
        const row = element("li");
        const description = element("div");
        description.append(element("strong",task.name),element("span",task.title),when);
        const complete = action("Mark done",async button => {
          button.disabled = true;
          try {
            const result = await callTool("complete_follow_up",{taskId:task.id});
            if (result?.task?.id !== task.id || result.task.status !== "completed") throw Error("Unconfirmed completion");
            row.remove();
            if (!list.children.length && !cursor) notice.textContent = "You’re caught up.";
            status.textContent = "Completed the follow-up for " + task.name + ".";
          } catch (error) { button.disabled = false; showError(error,"Gravity could not confirm completion. Try again."); }
        });
        complete.setAttribute("aria-label","Mark follow-up for " + task.name + " done");
        row.append(description,complete);
        list.append(row);
      }
      cursor = data.nextCursor;
      notice.textContent = !list.children.length && !cursor ? "You’re caught up." : "";
      if (cursor) { more.textContent = "Show more follow-ups"; panel.append(more); }
      else more.remove();
    } catch (error) {
      if (!panel.contains(list)) return;
      notice.textContent = "";
      more.textContent = "Try loading follow-ups again";
      panel.append(more);
      showError(error,"Gravity couldn’t load your follow-ups.");
    } finally { more.disabled = false; }
  }
  await loadPage();
}
byId("follow-ups").onclick = async () => {
  const button = byId("follow-ups");
  if (!hasTools()) { await sendPrompt(button,"Show my open follow-ups in Gravity."); return; }
  const panel = byId("task-list");
  panel.hidden = !panel.hidden;
  button.setAttribute("aria-expanded",String(!panel.hidden));
  if (!panel.hidden) await loadFollowUps();
};
function appendIntroDraft(body,actions,item) {
  const route = {person_id:item.target.personId,introducer_id:item.person.introducerId};
  const preview = element("div",null,"draft-preview");
  preview.hidden = true;
  actions.append(action("Draft an introduction",async button => {
    if (!hasTools()) { await sendPrompt(button,"Draft a private introduction request using this selected route: " + JSON.stringify(item.draft)); return; }
    button.disabled = true;
    try {
      const draft = await callTool("preview_outreach_draft",route);
      if (draft?.outcome !== "preview" || draft.person_id !== route.person_id || draft.introducer_id !== route.introducer_id ||
          !draft.recipient || !draft.text || !draft.version) throw Error("Draft unavailable");
      const save = action("Save unsent draft",async control => {
        control.disabled = true;
        try {
          const result = await callTool("save_outreach_draft",{...route,text:draft.text,version:draft.version,approved:true});
          if (result?.outcome !== "saved" || result.sent !== false) throw Error("Draft save unconfirmed");
          control.textContent = "Saved in Gravity";
        } catch (error) { control.disabled = false; showError(error,"Gravity could not save this version. Reopen the draft and review it again."); }
      });
      preview.replaceChildren(element("strong","To " + draft.recipient),element("p",draft.text),save);
      preview.hidden = false;
    } catch (error) { showError(error,"Gravity couldn’t open an introduction draft for this route."); }
    finally { button.disabled = false; }
  }));
  body.append(preview);
}
function postFirst(item) {
  return item.person.route === "intro" || (!item.person.route && (!item.target?.personId || ["unknown","light"].includes(item.person.relationship?.strength)));
}
function postAction(session) {
  const audience = session.role ? " for people working in " + JSON.stringify(session.role) : "";
  return action("Draft a useful post",button => sendPrompt(button,
    "Help me draft an evergreen X post" + audience + ". Ask what problem I can help readers solve if needed. " +
    "Offer one practical idea. Use only a public source I provide for specific claims. " +
    "Keep people, contact details, private activity and relationship evidence out of the post. Show the draft here."));
}
function keptRow(session,item) {
  const row = element("details");
  row.append(element("summary",item.person.name));
  const body = element("div",null,"detail");
  appendEvidence(body,item);
  const actions = element("div",null,"actions");
  if (postFirst(item)) actions.append(postAction(session));
  actions.append(action("Draft a follow-up in chat",button => sendPrompt(button,
    "Draft a short outreach message in this conversation for the person I selected. Use this evidence and my confirmed writing preferences. " +
    "Ask for any missing context. Keep the draft here. " + JSON.stringify(item.draft))));
  body.append(actions);
  if (item.target) {
    appendFollowUp(body,actions,item);
    if (item.target.personId && item.person.route === "intro" && item.person.introducerId) appendIntroDraft(body,actions,item);
    const watch = action("Watch",async button => {
      if (!hasTools()) { await sendPrompt(button,"Watch this person in my Gravity account: " + JSON.stringify(item.target)); return; }
      button.disabled = true;
      try {
        const response = await callTool("watch_person",item.target);
        if (response?.watching !== true) throw Error("Watch unconfirmed");
        session.watched.add(item.id);
        button.textContent = "Watching";
        status.textContent = "Watching " + item.person.name + " in Gravity.";
      } catch (error) { button.disabled = false; showError(error,"Gravity could not confirm this watch. Try again."); }
    });
    if (session.watched.has(item.id)) { watch.textContent = "Watching"; watch.disabled = true; }
    actions.append(watch);
  }
  appendEnrich(body,actions,item);
  row.append(body);
  return row;
}
function decide(session,item,choice) {
  session.localIds.add(item.id);
  session.decisions.push({id:item.id,choice});
  remember(session);
  drawReview(session,true);
}
function drawReview(session,moveFocus = false) {
  const records = [...session.records.values()];
  const decisions = decisionsById(session);
  const pass = records.slice(0,session.limit);
  const active = pass.find(item => !decisions.has(item.id));
  const reviewedCount = pass.filter(item => decisions.has(item.id)).length;
  const nodes = [];
  const review = element("section",null,"review");
  const toolbar = element("div",null,"group-head");
  const progress = element("span",active ? "Person " + (reviewedCount + 1) + " of " + pass.length :
    (pass.length ? reviewedCount + " of " + pass.length + " reviewed" : "No matches"),"count");
  progress.setAttribute("role","status");
  if (pass.length) {
    const meter = element("progress");
    meter.max = pass.length;
    meter.value = active ? reviewedCount + 1 : reviewedCount;
    meter.setAttribute("aria-hidden","true");
    progress.prepend(meter);
  }
  const undoIndex = session.decisions.findLastIndex(row => session.records.has(row.id));
  const undo = action("Undo",() => { session.decisions.splice(undoIndex,1); remember(session); drawReview(session,true); });
  undo.disabled = undoIndex < 0;
  toolbar.append(progress,undo);
  review.append(toolbar);
  let nextFocus;
  if (active) {
    const card = element("article",null,"candidate");
    card.setAttribute("aria-label","Person to review");
    card.append(element("h2",active.person.name));
    appendEvidence(card,active);
    const controls = element("div",null,"actions");
    const keep = action("Keep",() => decide(session,active,"kept"));
    keep.className = "primary";
    controls.append(keep,action("Skip",() => decide(session,active,"skipped")));
    if (postFirst(active)) controls.append(postAction(session));
    card.append(controls);
    appendEnrich(card,controls,active);
    review.append(card);
    nextFocus = keep;
  } else if (records.length > pass.length) {
    nextFocus = action("Review next 5",() => { session.limit += 5; remember(session); drawReview(session,true); });
    review.append(nextFocus);
  } else if (!records.length) {
    review.append(element("p",session.emptyText || "No recent contacts found in your connected records.","empty"));
    if (!session.role) review.append(action("Check my sources",button => sendPrompt(button,
      "Check my connected Gravity sources and help me set up my contact review.")));
  }
  nodes.push(review);
  const labels = reviewedLabels(session);
  const kept = records.filter(item => decisions.get(item.id) === "kept");
  const known = new Set(kept.map(item => normalized(item.label)));
  const priorKept = labels.kept.filter(label => !known.has(normalized(label)));
  if (kept.length || priorKept.length) {
    const section = element("section",null,"kept");
    section.setAttribute("aria-label","Kept people");
    const head = element("div",null,"group-head");
    head.append(element("h2","Kept people"),element("span",String(kept.length + priorKept.length),"count"));
    section.append(head);
    const lastKept = moveFocus && !active && records.length === pass.length ?
      session.decisions.findLast(decision => decision.choice === "kept" && decisions.get(decision.id) === "kept")?.id : null;
    for (const item of kept) {
      const row = keptRow(session,item);
      if (item.id === lastKept) {
        row.open = true;
        nextFocus = row.querySelector("summary");
      }
      section.append(row);
    }
    for (const label of priorKept) section.append(element("p",label,"prior-kept"));
    nodes.push(section);
  }
  if (records.length && session.batchNotice) nodes.push(element("p",session.batchNotice,"note"));
  if (session.note) nodes.push(element("p",session.note,"note"));
  const more = action("Find more people",button => {
      if (!session.role || !session.company) {
        sendPrompt(button,"Help me find more people. Ask me for the role and company, then search my Gravity network and look for additional public profiles.");
        return;
      }
      const scope = {role:session.role,company:session.company};
      const seen = [...new Set([...(active ? [active.label] : []),...labels.kept,...labels.skipped])];
      sendPrompt(button,"Find up to three more public professional profiles for " + JSON.stringify(scope) + ". " +
        "Use only the role and company in external searches. In this chat, omit previously shown identities and cite a current public source for each role. " +
        "Show the new batch with Gravity show_public_profiles and carry the reviewed labels forward. " +
        "For in-chat deduplication only: " + JSON.stringify({seen,reviewed:labels}));
  });
  more.className = "find-more";
  nodes.push(more);
  nextFocus ||= more;
  results.replaceChildren(...nodes);
  status.textContent = "";
  byId("connect").hidden = true;
  if (moveFocus) (nextFocus || undo).focus();
}
function showTaskTitle(title,scopeText) {
  document.querySelector("main").dataset.results = "";
  byId("new-search").hidden = false;
  byId("search-in-chat").hidden = true;
  document.querySelector("h1").textContent = title;
  const scope = document.querySelector(".scope");
  scope.textContent = scopeText || "";
  scope.hidden = !scopeText;
}
function renderSearch(data) {
  if (!data.company || !data.role) throw Error("Missing scope");
  const scope = JSON.stringify([normalized(data.company),normalized(data.role)]);
  let rows;
  if (data.view === "public_profiles") {
    if (!Array.isArray(data.profiles)) throw Error("Missing public profiles");
    rows = data.profiles.map(person => record(person,"Public profile · relationship unverified",[],
      {name:person.name,title:person.title,company:person.company,source:person.sourceTitle,url:person.sourceUrl},
      null,{title:person.sourceTitle,url:person.sourceUrl}));
  } else {
    if (!Array.isArray(data.network) || !Array.isArray(data.outside)) throw Error("Missing results");
    const network = data.network.map(person => {
      const route = person.route === "intro" ? (person.via ? "Via " + person.via : "Introduction") : "Direct";
      return record(person,"In your network · " + route,[person.evidence],
        {name:person.name,title:person.title,company:person.company,route,evidence:person.evidence},person.personId ? {personId:person.personId} : null);
    });
    const outside = data.outside.map(person => record(person,"Outside your network · Gravity prospect board",[],
      {name:person.name,title:person.title,company:person.company,source:person.source,relationship:"No verified route in Gravity"},
      person.prospectId ? {prospectId:person.prospectId} : null));
    rows = [...network,...outside];
  }
  const previousCount = sessions.get(scope)?.records.size || 0;
  const session = mergeRecords(scope,data.role,data.company,rows,data.view === "public_profiles",data.reviewed);
  session.batchNotice = "";
  session.emptyText = "Gravity found no matching people in the available records.";
  if (data.view === "public_profiles") {
    session.emptyText = "Public search returned no sourced profiles for this role and company.";
    if (!rows.length) session.batchNotice = session.emptyText;
    else if (previousCount === session.records.size) session.batchNotice = "This public search returned people already in your review.";
  }
  session.note = data.coverage || "";
  showTaskTitle(data.role + " at " + data.company);
  drawReview(session);
}
function renderHistory(data) {
  if (!Array.isArray(data.people) || !data.window) throw Error("Missing records");
  const rows = data.people.map(person => {
    const evidence = person.lastEvidence;
    if (!evidence?.date || !["mail","calendar"].includes(evidence.source)) throw Error("Missing evidence");
    const last = dated(evidence.date,evidence.source === "mail" ? "Last email · " : "Last scheduled meeting · ");
    return record(person,last?.textContent,[],
      {name:person.name,source:evidence.source,date:evidence.date,evidence:evidence.text,relationship:person.relationship},
      person.personId ? {personId:person.personId} : null);
  });
  const session = mergeRecords("recent:" + data.window.from + "/" + data.window.through,"","",rows);
  showTaskTitle("Recent contacts",data.months ? "Past " + data.months + " months" : "");
  drawReview(session);
}
const searchForm = document.querySelector(".search");
const searchButton = searchForm.querySelector("button");
let searchRequest = 0;
searchForm.addEventListener("submit",async event => {
  event.preventDefault();
  const company = byId("company").value.trim();
  const role = byId("role").value.trim();
  if (!company || !role) {
    status.textContent = "Enter a company and a role or team.";
    byId(company ? "role" : "company").focus();
    return;
  }
  byId("search-in-chat").hidden = true;
  const query = {company,role};
  const prompt = "Find people using Gravity search_people with " + JSON.stringify(query) + ". Show the results here.";
  if (!hasTools()) { await sendPrompt(searchButton,prompt); return; }
  const requestId = ++searchRequest;
  for (const field of searchForm.elements) field.disabled = true;
  searchForm.setAttribute("aria-busy","true");
  status.textContent = "Searching your network…";
  byId("connect").hidden = true;
  try {
    const data = await callTool("search_people",query);
    if (requestId !== searchRequest) return;
    if (data?.view !== "search" || normalized(data.company) !== normalized(company) || normalized(data.role) !== normalized(role)) {
      throw Error("Unexpected search result");
    }
    renderSearch(data);
    document.querySelector("h1").focus();
  } catch (error) {
    if (requestId === searchRequest) {
      showError(error,"Search could not finish. Try again or ask in chat.");
      if (byId("connect").hidden) {
        const fallback = byId("search-in-chat");
        fallback.hidden = false;
        fallback.onclick = () => sendPrompt(fallback,prompt);
      }
    }
  } finally {
    if (requestId === searchRequest) {
      for (const field of searchForm.elements) field.disabled = false;
      searchForm.removeAttribute("aria-busy");
    }
  }
});
byId("new-search").onclick = () => {
  searchRequest++;
  for (const field of searchForm.elements) field.disabled = false;
  searchForm.removeAttribute("aria-busy");
  delete document.querySelector("main").dataset.results;
  document.querySelector("h1").textContent = "Find people in your network";
  document.querySelector(".scope").hidden = true;
  byId("new-search").hidden = true;
  byId("search-in-chat").hidden = true;
  byId("connect").hidden = true;
  results.replaceChildren();
  status.textContent = "";
  byId("company").focus();
  byId("company").select();
};
document.querySelectorAll(".prompts button").forEach(button => {
  button.addEventListener("click",() => sendPrompt(button,button.id === "email-network" ? emailPrompt :
    button.id === "reconnect" ? "Show me people I could reconnect with from the last six months of available activity in my Gravity account." :
    button.id === "chat-draft" ? "Help me draft a short outreach message from details I choose to share in this chat. Ask for my target and goal if they are missing." :
    button.id === "intro-path" ? "Open Gravity’s network brief panel so I can search for a person by name or LinkedIn URL and review who can introduce me." : button.textContent.trim()));
});
byId("connect").onclick = () => sendPrompt(byId("connect"),connectPrompt);
byId("expand").onclick = async () => {
  try {
    const result = await request("ui/request-display-mode",{mode:"fullscreen"});
    updateContext({displayMode:result.mode});
    if (result.mode !== "fullscreen") status.textContent = "Gravity is open in the current view.";
  } catch { status.textContent = "This host could not expand the panel."; }
};
window.addEventListener("openai:set_globals",event => receiveResult(event.detail?.globals?.toolOutput));
receiveResult(window.openai?.toolOutput);
</script></body></html>`;
