// Self-contained MCP App resource. The host supplies all account data over the
// MCP Apps bridge. The iframe makes no network requests and stores no data.
export const NETWORK_BRIEF_HTML = String.raw`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Gravity | Network brief</title>
<style>
:root {
  color-scheme: only light;
  --surface: #f8f8f6;
  --panel: #fff;
  --ink: #17191e;
  --muted: #595c61;
  --line: #e1e2dd;
  --action: #17191e;
  --pale: #f1f0eb;
  --warn: #894e2e;
  font: 15px/1.45 "SF Pro Text", -apple-system, BlinkMacSystemFont, "Inter", sans-serif;
}
* { box-sizing: border-box }
body { margin: 0; background: white; color: var(--ink); }
button,input,textarea { font: inherit; color: inherit }
button { cursor: pointer; }
button:disabled { cursor: default; opacity: .55; }
:focus-visible { outline: 3px solid #606cc0; outline-offset: 3px; }
main { width: min(100%, 790px); margin: auto; padding: 16px clamp(16px, 4vw, 36px) 26px; }
:root[data-display=fullscreen] main { width: min(100%, 1060px); }
h1,h2,h3,p { margin: 0; }
header { display: grid; grid-template-columns: 1fr auto; align-items: center; }
.brand { display:flex; gap:8px; align-items:center; font-size:18px; font-weight:720; letter-spacing:-.065em; }
.brand svg { flex:0 0 27px; width:27px; height:27px; }
.header-action { justify-self: end; min-height:44px; border:0; background:none; color:var(--muted); font-size:13px; }
.header-action:hover,.link-button:hover { text-decoration:underline; }
h1 { grid-column:1/-1; font-family:"Baskervville",Georgia,serif; font-weight:500; font-size:clamp(34px,5vw,50px); line-height:1.1; margin:16px 0 17px; letter-spacing:-.054em; }
h2 { font-size:21px; letter-spacing:-.045em; line-height:1.2; }
h3 { font-size:18px; letter-spacing:-.038em; line-height:1.2; }
.search { display:flex; align-items:center; gap:8px; padding:5px 5px 5px 16px; border:1px solid #cecfca; border-radius:14px; background:#fff; box-shadow:0 2px 5px #1e202507; }
.search:focus-within { border-color:#72798b; }
.search svg { flex:0 0 18px; color:#676b70; }
.search input { min-width:0; width:100%; flex:1; min-height:44px; padding:6px 0; border:0; background:transparent; font-size:16px; }
.search input:focus { outline:none; }
.primary,.secondary,.group button { min-height:44px; padding:7px 12px; border:1px solid var(--line); border-radius:10px; line-height:1.2; font-size:13px; font-weight:600; background:white; }
.primary { background:var(--ink); border-color:var(--ink); color:white; }
.primary:hover:enabled { background:#363941; }
.secondary:hover:enabled,.group button:hover:enabled { border-color:#a7aaa3; }
.controls { display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin:12px 0 6px; }
.group { display:flex; gap:3px; flex-wrap:wrap; align-items:center; }
.group button { background:transparent; border-color:transparent; padding-inline:9px; color:var(--muted); }
.group button[aria-pressed=true] { background:var(--pale); color:var(--ink); }
#filters { margin:10px 0 4px; column-gap:5px; }
#filters button { border-radius:0; border-bottom:2px solid transparent; }
#filters button[aria-pressed=true] { border-bottom-color:var(--ink); background:transparent; }
.filter-count { margin-left:5px; color:#62665f; font-size:11px; font-variant-numeric:tabular-nums; }
.link-button { min-height:44px; padding:0; border:0; background:none; text-align:left; font-weight:650; }
.status { display:flex; justify-content:space-between; align-items:center; min-height:32px; color:var(--muted); font-size:13px; }
.status:empty,[hidden] { display:none!important; }
.status[data-error=true],.intro-draft [data-error=true] { color:var(--warn); }

.reach-map { display:grid; grid-template-columns:minmax(115px, .72fr) minmax(250px, 1.28fr); align-items:center; padding:12px clamp(14px,3vw,27px); border:1px solid var(--line); border-radius:18px 21px 17px 20px; overflow:hidden; background-color:#fafaf7; background-image:radial-gradient(#85877938 .65px,transparent .85px); background-size:12px 12px; }
.reach-map h2 { font:italic 500 clamp(24px,4vw,34px)/1.12 "Baskervville",Georgia,serif; letter-spacing:-.055em; margin-bottom:9px; }
.map-key { display:flex; align-items:center; gap:8px; margin-top:3px; color:var(--muted); font-size:13px; }
.map-key i { width:17px; border-top:2px solid #777b77; transform:rotate(-7deg); }
.map-key[data-route=intro] i { border-top-style:dashed; }
.map-missing { margin-top:7px; font-size:12px; color:var(--muted); }
.orbits { position:relative; width:100%; max-width:490px; justify-self:center; height:184px; }
.connections { position:absolute; inset:0; width:100%; height:100%; pointer-events:none; }
.connections path { fill:none; stroke:#888c84; stroke-width:1.4; stroke-linecap:round; vector-effect:non-scaling-stroke; }
.connections path[data-route=intro] { stroke-dasharray:3 5; }
.orbit-person,.orbit-self { position:absolute; transform:translate(-50%,-50%); display:grid; place-items:center; }
.orbit-self { left:50%; top:51%; width:45px; height:43px; border-radius:49% 53% 48% 44%; background:var(--ink); color:white; font:italic 16px Georgia,serif; }
.orbit-person { width:44px; height:44px; border:0; padding:0; background:transparent; }
.sketch { display:grid; place-items:center; border:1.25px solid var(--stamp-ink,#554633); color:var(--stamp-ink,#554633); background:var(--stamp,#f2dfbe); border-radius:47% 56% 42% 51% / 44% 45% 55% 59%; position:relative; isolation:isolate; }
.sketch:after { position:absolute; content:""; inset:2px -2px -1px 1px; border:1px solid currentColor; opacity:.35; border-radius:52% 44% 57% 41% / 52% 58% 45% 45%; transform:rotate(-8deg); z-index:-1; pointer-events:none; }
.orbit-person .sketch { height:32px; width:33px; font:italic 600 12px Georgia,serif; }
.orbit-person[data-route=intro] .sketch { border-style:dashed; }
.stamp-name { position:absolute; top:calc(50% + 17px); width:76px; text-align:center; overflow:hidden; white-space:nowrap; text-overflow:ellipsis; color:#444743; background:#fafaf7; font-size:10px; line-height:1.1; }
.orbit-person:hover .sketch,.orbit-person:focus-visible .sketch { transform:rotate(-5deg) scale(1.12); }
[data-pigment="1"] { --stamp:#dce8dd; --stamp-ink:#405843; }
[data-pigment="2"] { --stamp:#e1e4f5; --stamp-ink:#485074; }
[data-pigment="3"] { --stamp:#f4dbd1; --stamp-ink:#784d42; }
[data-pigment="4"] { --stamp:#dcebef; --stamp-ink:#365965; }
[data-pigment="5"] { --stamp:#ede3f1; --stamp-ink:#664c70; }

.section-heading { display:flex; justify-content:space-between; align-items:baseline; gap:8px; margin:23px 0 12px; }
.count,.sub,.reason,.evidence,.notice { color:var(--muted); font-size:13px; overflow-wrap:anywhere; }
.people-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(295px,100%),1fr)); gap:12px; align-items:start; }
.card { min-width:0; padding:18px; border:1px solid var(--line); border-radius:14px 16px 15px 13px; background:white; box-shadow:0 2px 3px #10131706; overflow-wrap:anywhere; }
#body > .card,#body > .empty { margin-top:12px; }
.card-head { display:flex; align-items:center; gap:10px; }
.card-main { flex:1; min-width:0; }
.card-stamp { width:39px; height:38px; flex:0 0 39px; font:italic 600 15px Georgia,serif; }
.badge { display:inline-flex; align-items:center; gap:4px; color:#775126; font-size:11px; font-weight:600; white-space:nowrap; }
.badge::before { content:"↗"; font-size:16px; font-style:italic; }
.badge[data-tone=cooling] { color:#505d88; }
.badge[data-tone=cooling]::before { content:"↘"; }
.badge[data-tone=new]::before { content:"+"; }
.sub:not(:empty) { margin-top:3px; }
.reason,.signal,.route { margin-top:12px; }
.route,.legs { display:flex; align-items:center; flex-wrap:wrap; gap:5px; font-size:13px; }
.route { color:#51544f; }
.signal { border-left:2px solid #bfc7c3; padding-left:11px; }
.signal p { margin-bottom:4px; }
.signal small,.evidence { color:var(--muted); font-size:12px; }
.evidence { margin:5px 0; }
.move { margin-top:14px; padding-top:12px; border-top:1px solid var(--line); }
.move b { display:block; line-height:1.3; font-weight:650; font-size:15px; }
.move .sub { display:block; }
.card-foot { display:flex; flex-wrap:wrap; align-items:center; gap:6px; margin-top:13px; }
.card-foot .secondary,.card-foot .primary { font-size:12px; padding:7px 9px; }
.card-foot .primary + .primary { background:white; color:var(--ink); border-color:var(--line); }
.path,.intro-draft,.empty { margin:12px 0; padding:14px; background:var(--surface); border:1px solid var(--line); border-radius:11px; }
.empty p,.notice { margin:8px 0; }
.path label,.intro-draft label { display:flex; align-items:center; gap:7px; min-height:44px; font-weight:600; }
.path input { accent-color:var(--ink); }
.legs { margin:4px 0; }
.leg { background:white; border:1px solid var(--line); padding:2px 6px; border-radius:6px; }
.intro-draft label:has(textarea) { display:block; margin-top:10px; }
.intro-draft label textarea { margin-top:6px; }
.intro-draft textarea { display:block; width:100%; min-height:105px; padding:10px; resize:vertical; background:white; border:1px solid #b8bcb8; border-radius:9px; }
.intro-draft-preview { padding:12px; margin-top:9px; border:1px solid var(--line); border-radius:8px; background:white; white-space:pre-wrap; }
@media (prefers-reduced-motion:no-preference) {
  .sketch,.card { transition:transform .2s ease,box-shadow .2s ease; }
  .people-grid > .card { animation:appear .28s both; }
  @keyframes appear { from { opacity:.3; translate:0 5px; } to { opacity:1; translate:0 0; } }
}
@media (hover:hover) {
  .people-grid > .card:hover { box-shadow:0 4px 12px #1013170c; transform:translateY(-2px); }
}
@media(max-width:530px) {
  main { padding:10px 13px 20px; }
  h1 { margin-top:12px; }
  .reach-map { grid-template-columns:1fr; padding:12px 14px; }
  .reach-map section { display:flex; align-items:baseline; flex-wrap:wrap; gap:4px 12px; }
  .reach-map h2 { flex:1 0 auto; margin:0; white-space:nowrap; }
  .orbits { height:174px; }
  .card { padding:14px; }
  .search { padding-left:12px; }
  .controls { gap:3px; }
}
</style>
</head>
<body>
<main id="gravity">
  <header>
    <p class="brand"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M13.9 1.4L15.6 2.0L17.2 3.0L18.5 4.2L19.6 5.6L20.5 7.1L21.0 8.7L21.2 10.4L21.1 12.0L20.8 13.6L20.2 15.0L19.4 16.3L18.4 17.3L17.2 18.2L15.9 18.8L14.6 19.2L13.3 19.4L12.0 19.3L10.8 18.9L9.7 18.4L8.7 17.8L7.9 16.9L7.2 16.0L6.8 15.0L6.5 14.0L6.5 13.0M20.3 18.9L18.8 20.1L17.2 21.0L15.5 21.6L13.7 21.8L12.0 21.8L10.3 21.4L8.8 20.8L7.4 19.9L6.3 18.8L5.3 17.6L4.6 16.3L4.2 14.8L4.0 13.4L4.1 12.0L4.4 10.7L5.0 9.4L5.7 8.4L6.6 7.5L7.6 6.8L8.7 6.2L9.8 6.0L10.9 5.9L12.0 6.0L13.0 6.3L13.9 6.7M1.9 15.7L1.6 13.8L1.6 12.0L2.0 10.2L2.6 8.6L3.5 7.1L4.7 5.9L6.0 4.8L7.4 4.1L8.9 3.6L10.5 3.4L12.0 3.5L13.4 3.8L14.8 4.4L15.9 5.2L16.9 6.1L17.7 7.2L18.3 8.4L18.6 9.6L18.7 10.8L18.6 12.0L18.3 13.1L17.8 14.1L17.2 15.0L16.4 15.7L15.6 16.3" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="12" r="3.5" fill="currentColor"/></svg>Gravity</p>
    <button id="manage-watches" class="header-action" type="button" disabled>Watch updates</button>
    <h1>Network brief</h1>
  </header>
  <form class="search" id="search">
    <svg xmlns="http://www.w3.org/2000/svg" role="presentation" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="10.3" cy="10.3" r="6.5"/><path d="m15.4 15.4 5.4 5.4" stroke-linecap="round"/></svg>
    <input type="search" aria-label="Find a person" id="person-search" placeholder="Name or LinkedIn URL" maxlength="300">
    <button class="primary" type="submit" id="find-person" disabled>Find person</button>
  </form>
  <div class="controls">
    <div class="group" role="group" aria-label="Review period" id="period">
      <button type="button" data-window="7" aria-pressed="false">7 days</button>
      <button type="button" data-window="30" aria-pressed="true">30 days</button>
      <button type="button" data-window="90" aria-pressed="false">90 days</button>
    </div>
    <div class="group">
      <button class="secondary" type="button" id="email-network" aria-pressed="false" disabled>My email network</button>
      <button class="secondary" type="button" id="back" hidden>Back to network</button>
      <button class="secondary" type="button" id="refresh" disabled>Refresh</button>
      <button class="secondary" type="button" id="cancel" hidden>Cancel</button>
    </div>
  </div>

  <div class="group" role="group" aria-label="Filter network changes" id="filters" hidden>
    <button type="button" data-filter="all" aria-pressed="true">All</button>
    <button type="button" data-filter="news" aria-pressed="false">News</button>
    <button type="button" data-filter="warmer" aria-pressed="false">Warmer</button>
    <button type="button" data-filter="cooling" aria-pressed="false">Cooling</button>
  </div>
  <p id="status" class="status" role="status" aria-live="polite">Connecting to Gravity…</p>
  <div id="body" aria-live="polite" aria-busy="true"></div>
</main>
<script>
"use strict";
const byId = (id) => document.getElementById(id);
const content = byId("body");
const status = byId("status");
const parentWindow = window.parent;
const embedded = parentWindow !== window;
let hostOrigin = "*";
let nextId = 1;
let ready = false;
let current;
let currentArgs = { window: 30 };
let lastArgs = currentArgs;
let returnToEmail = false;
let pendingMailReturn = false;
function resumeMail() {
  if (!pendingMailReturn || document.hidden || disposed || !ready || !currentArgs.connected_mail) return;
  pendingMailReturn = false;
  if (activeRequest === null) load(currentArgs);
}
document.addEventListener("visibilitychange", resumeMail);
window.addEventListener("focus", resumeMail);
let activeRequest = null;
let selectedFilter = "all";
let draftPending = false;
let initialTimer;
let ignoreInitialResult = false;
let initialToolStarted = false;
let disposed = false;
const requests = new Map();

function send(fields) {
  parentWindow.postMessage({ jsonrpc: "2.0", ...fields }, hostOrigin);
}

function request(method, params, timeout = 15000) {
  const id = nextId++;
  let timer;
  const promise = new Promise((resolve, reject) => {
    timer = setTimeout(() => {
      requests.delete(id);
      reject(new Error("Timed out"));
    }, timeout);
    requests.set(id, {
      resolve: (value) => { clearTimeout(timer); resolve(value); },
      reject: (error) => { clearTimeout(timer); reject(error); }
    });
    send({ id, method, params });
  });
  return { id, promise };
}

function stopRequest(requestId) {
  const entry = requests.get(requestId);
  if (!entry) return;
  requests.delete(requestId);
  entry.reject(new Error("Cancelled"));
  send({ method: "notifications/cancelled", params: { requestId, reason: "User cancelled the Gravity read" } });
}

function text(tag, value, className) {
  const node = document.createElement(tag);
  if (value !== null && value !== undefined) node.textContent = value;
  if (className) node.className = className;
  return node;
}

function button(label, onClick, className = "secondary") {
  const node = text("button", label, className);
  node.type = "button";
  node.addEventListener("click", onClick);
  return node;
}

function setStatus(message, error = false) {
  status.textContent = message;
  status.dataset.error = String(error);
}

function setLoading(active) {
  byId("cancel").hidden = !active;
  byId("refresh").disabled = active || !ready;
  content.setAttribute("aria-busy", String(active));
}

function syncControls() {
  const emailView = currentArgs.connected_mail === true;
  byId("refresh").disabled = !ready || activeRequest !== null;
  byId("refresh").textContent = emailView ? "Check again" : "Refresh";
  byId("email-network").disabled = !ready;
  byId("email-network").setAttribute("aria-pressed", String(emailView));
  byId("find-person").disabled = !ready;
  byId("manage-watches").disabled = !ready;
  byId("back").hidden = !currentArgs.person && !emailView;
  byId("back").textContent = currentArgs.person && returnToEmail ? "Back to email network" : "Back to network";
  byId("period").querySelectorAll("button").forEach((node) => {
    node.setAttribute("aria-pressed", String(Number(node.dataset.window) === currentArgs.window));
    node.disabled = !ready;
  });
}

function showError(message, cleared = false) {
  if (cleared) {
    current = undefined;
    render();
  }
  setStatus(message, true);
  byId("refresh").textContent = "Retry";
}

function applyHostContext(context) {
  if (!context) return;
  if (context.theme === "dark" || context.theme === "light") document.documentElement.dataset.theme = context.theme;
  if (typeof context.displayMode === "string") document.documentElement.dataset.display = context.displayMode;
  const deepLink = context["openai/deepLink"]?.url;
  if (typeof deepLink === "string" && /^\/person\?id=/.test(deepLink)) {
    const person = new URL(deepLink, "https://gravity.internal").searchParams.get("id");
    if (person && /^[A-Za-z0-9_-]{1,150}$/.test(person)) load({ window: currentArgs.window, person });
  }
}

window.addEventListener("message", (event) => {
  if (!embedded || disposed || event.source !== parentWindow || (hostOrigin !== "*" && event.origin !== hostOrigin)) return;
  const message = event.data;
  if (!message || message.jsonrpc !== "2.0") return;
  if ("id" in message && !message.method && requests.has(message.id)) {
    const entry = requests.get(message.id);
    requests.delete(message.id);
    if (message.error) entry.reject(new Error("Host declined the request"));
    else {
      if (!ready && typeof event.origin === "string" && event.origin !== "null") hostOrigin = event.origin;
      entry.resolve(message.result);
    }
    return;
  }
  if (!ready) return;
  if (message.method === "ui/notifications/tool-input" && !ignoreInitialResult) {
    initialToolStarted = true;
    const args = message.params?.arguments ?? {};
    currentArgs = { window: [7, 30, 90].includes(args.window) ? args.window : 30 };
    if (typeof args.person === "string" && args.person) currentArgs.person = args.person;
    else if (args.connected_mail === true) currentArgs.connected_mail = true;
    returnToEmail = false;
    lastArgs = currentArgs;
    syncControls();
  } else if (message.method === "ui/notifications/tool-result" && !ignoreInitialResult) {
    clearTimeout(initialTimer);
    setLoading(false);
    acceptResult(message.params);
  } else if (message.method === "ui/notifications/tool-cancelled" && !ignoreInitialResult) {
    clearTimeout(initialTimer);
    setLoading(false);
    setStatus("Request cancelled. Refresh to try again.");
  } else if (message.method === "ui/notifications/host-context-changed") {
    applyHostContext(message.params);
  } else if (message.method === "ui/resource-teardown" && "id" in message) {
    clearTimeout(initialTimer);
    send({ id: message.id, result: {} });
    disposed = true;
    for (const entry of requests.values()) entry.reject(new Error("Panel closed"));
    requests.clear();
  }
});

function acceptResult(result) {
  const data = result?.structuredContent;
  if (result?.isError || !data || !["brief", "person", "choices", "empty", "connected_mail"].includes(data.view)) {
    const errorText = result?.content?.find((item) => item.type === "text")?.text ?? "";
    const requiresSignIn = /sign in|unauthorized|invalid.token|401|403/i.test(errorText);
    showError(requiresSignIn ? "Reconnect Gravity in ChatGPT, then retry." : "Gravity could not load this view. Try again.", true);
    return;
  }
  if (currentArgs.connected_mail && data.view !== "connected_mail") {
    showError("This Gravity connection could not return your email network. Check again after updating the connection.", true);
    return;
  }
  current = data;
  if ([7, 30, 90].includes(data.window)) currentArgs = { ...currentArgs, window: data.window };
  if (data.view === "connected_mail") {
    currentArgs = { window: currentArgs.window, connected_mail: true };
    lastArgs = currentArgs;
  }
  syncControls();
  render();
  setStatus("");
}

async function load(args) {
  if (!ready) return;
  pendingMailReturn = false;
  const fromEmail = Boolean(args.person && (currentArgs.connected_mail || returnToEmail));
  ignoreInitialResult = true;
  clearTimeout(initialTimer);
  if (activeRequest !== null) stopRequest(activeRequest);
  lastArgs = args;
  setStatus("Loading Gravity…");
  setLoading(true);
  const read = request("tools/call", { name: "network_brief", arguments: args });
  activeRequest = read.id;
  try {
    const result = await read.promise;
    if (disposed || activeRequest !== read.id) return;
    activeRequest = null;
    setLoading(false);
    currentArgs = args;
    returnToEmail = fromEmail;
    syncControls();
    acceptResult(result);
  } catch {
    if (disposed || activeRequest !== read.id) return;
    activeRequest = null;
    setLoading(false);
    showError("Gravity did not respond. Retry or keep reviewing the previous view.");
  }
}

function appendSignal(parent, signal) {
  const element = text("div", null, "signal");
  const description = text("p", signal.text);
  const date = text("time", signal.date);
  date.dateTime = signal.date;
  const meta = text("small");
  meta.append(date, " · ");
  if (signal.url) {
    meta.append(button(signal.source, async () => {
      try {
        const url = new URL(signal.url);
        if (url.protocol !== "https:" || url.username || url.password) throw new Error("Invalid source URL");
        await request("ui/open-link", { url: url.href }).promise;
      } catch {
        setStatus("ChatGPT could not open this source.", true);
      }
    }, "link-button"));
  } else {
    meta.append(signal.source);
  }
  element.append(description, meta);
  parent.append(element);
}

function appendMove(parent, move) {
  const row = text("div", null, "move");
  row.append(text("b", move.title), text("span", move.why, "sub"));
  parent.append(row);
}

const chatRequest = {
  approach: "Draft a short outreach approach in this chat",
  post: "Draft a useful public post in this chat based only on verified public material",
  intro: "Draft a short introduction request in this chat",
  call: "Draft a 20-second call opener and one discovery question in this chat. If the evidence does not justify reaching out, say what to verify first"
};

async function askChat(kind, { id, prospectId }, route, trigger) {
  if (draftPending || (!id && !prospectId)) return;
  draftPending = true;
  trigger.disabled = true;
  setStatus("Opening the draft request in ChatGPT…");
  const subject = id ? "Gravity person ID " + JSON.stringify(id) : "Gravity board buyer ID " + JSON.stringify(prospectId);
  const selected = route ? ". User-selected Gravity introducer ID " + JSON.stringify(route) : "";
  const prompt = chatRequest[kind] + " for " + subject + selected
    + ". Recheck the current Gravity facts and access. Provide draft text only. Do not call any write tool, save, send, or post it.";
  try {
    await request("ui/message", { role: "user", content: [{ type: "text", text: prompt }] }).promise;
    setStatus("Draft requested in this chat.");
  } catch {
    setStatus("ChatGPT could not start the draft. Try again.", true);
  } finally {
    draftPending = false;
    trigger.disabled = false;
  }
}

function draftAction(label, kind, subject, getRoute = () => undefined) {
  return button(label, (event) => askChat(kind, subject, getRoute(), event.currentTarget), "primary");
}

function hasPublicSignal(signals) {
  return signals.some((signal) => signal.url && ["post", "hook"].includes(signal.kind));
}

function canDraftCall(move, signals) {
  return move.kind !== "already_asked" && (["message_direct", "warm_message"].includes(move.kind) || hasPublicSignal(signals));
}

function matchesFilter(person, filter) {
  return filter === "all" || (filter === "news" ? person.signals.length > 0 : person.direction === filter);
}

function updateFilterCounts(people) {
  byId("filters").querySelectorAll("button").forEach((item) => {
    const label = { all: "All", news: "News", warmer: "Warmer", cooling: "Cooling" }[item.dataset.filter];
    const count = people.filter((person) => matchesFilter(person, item.dataset.filter)).length;
    const badge = text("span", count, "filter-count");
    badge.setAttribute("aria-hidden", "true");
    item.replaceChildren(label, badge);
  });
}

function makeStamp(name, identity, className) {
  const words = name.replace(/\s*\([^)]*\)\s*$/u, "").trim().split(/\s+/u);
  const initials = [words[0], ...(words.length > 1 ? [words.at(-1)] : [])]
    .filter(Boolean).map((word) => Array.from(word)[0]).join("").toLocaleUpperCase();
  const stamp = text("span", initials, "sketch " + className);
  const color = Array.from(identity || name).reduce((sum, letter) => sum + letter.codePointAt(0), 0) % 6;
  stamp.dataset.pigment = String(color);
  stamp.setAttribute("aria-hidden", "true");
  return stamp;
}

function postIdeaAction(foot, card, subject) {
  const section = text("section", null, "intro-draft");
  section.hidden = true;
  const label = text("label", "Example post for X");
  const editor = document.createElement("textarea");
  editor.maxLength = 2000;
  editor.setAttribute("aria-label", label.textContent);
  editor.value = "Before a product demo, try asking: “What did you do the last time this problem came up?” A real example tells you more than a wish list. What question gets you the most useful answer?";
  label.append(editor);
  const note = text("p", "An evergreen sales topic. Edit it for the people you want to reach.", "sub");
  const actions = text("div", null, "card-foot");
  const launch = button("What should I post?", () => {
    section.hidden = !section.hidden;
    launch.setAttribute("aria-expanded", String(!section.hidden));
    if (!section.hidden) editor.focus();
  }, "primary");
  launch.setAttribute("aria-expanded", "false");
  const tailor = button("Tailor in ChatGPT", async () => {
    if (draftPending || !editor.value.trim()) return;
    draftPending = true;
    tailor.disabled = true;
    try {
      const reference = subject.id ? "Gravity person ID " + JSON.stringify(subject.id)
        : subject.prospectId ? "Gravity board buyer ID " + JSON.stringify(subject.prospectId) : "";
      const context = reference ? " Check for verified public professional work by " + reference + "." : "";
      const prompt = "Help me refine this public post for X." + context
        + " Use only verified public material for claims about a person. If none is available, keep the idea evergreen."
        + " Keep names, private contact details, relationship evidence, and routes out of the post."
        + " Draft in chat only. Do not publish or save it. My editable draft: " + JSON.stringify(editor.value.trim());
      const result = await request("ui/message", {role:"user",content:[{type:"text",text:prompt}]}).promise;
      if (result?.isError) throw Error("Chat unavailable");
      setStatus("Draft opened in this chat.");
    } catch {
      setStatus("ChatGPT could not open this draft. You can still edit it here.", true);
    } finally {
      draftPending = false;
      tailor.disabled = !editor.value.trim();
    }
  }, "primary");
  editor.addEventListener("input", () => { tailor.disabled = draftPending || !editor.value.trim(); });
  actions.append(tailor);
  section.append(note, label, actions);
  foot.prepend(launch);
  card.append(section);
}

function renderRow(person) {
  const card = text("article", null, "card");
  const head = text("div", null, "card-head");
  const identity = text("div", null, "card-main");
  identity.append(text("h3", person.name, "identity"), text("p", [person.title, person.company].filter(Boolean).join(" · "), "sub"));
  head.append(makeStamp(person.name, person.personId || person.prospectId, "card-stamp"), identity);
  if (["warmer", "cooling", "new"].includes(person.direction)) {
    const label = { warmer: "Warmer", cooling: "Cooling", new: "New connection" }[person.direction];
    const badge = text("span", label, "badge");
    badge.dataset.tone = person.direction;
    head.append(badge);
  }
  card.append(head);
  if (person.reason) card.append(text("p", person.reason, "reason"));
  if (person.route) {
    const route = text("div", null, "route");
    if (person.route.kind === "direct") {
      route.append(text("b", person.route.label[0].toUpperCase() + person.route.label.slice(1) + " connection"));
    } else {
      route.append(text("b", "Via " + person.route.who), text("span", "· " + person.route.label));
    }
    card.append(route);
  }
  person.signals.forEach((signal) => appendSignal(card, signal));
  appendMove(card, person.move);
  const foot = text("div", null, "card-foot");
  const subject = { id: person.personId, prospectId: person.prospectId };
  if (person.personId) foot.append(button(person.route?.kind === "direct" ? "View contact" : "View routes", () => load({ window: current.window, person: person.personId })));
  if ((subject.id || subject.prospectId) && !["already_asked","keep_warming","review_public_signal","review_route"].includes(person.move.kind)) {
    foot.append(draftAction("Draft in ChatGPT", "approach", subject));
  }
  if (subject.id || subject.prospectId) {
    if (canDraftCall(person.move, person.signals)) foot.append(draftAction("Draft call opener", "call", subject));
    if (hasPublicSignal(person.signals)) foot.append(draftAction("Draft a post", "post", subject));
  }
  card.append(foot);
  if (person.route?.kind !== "direct" || ["unknown", "light"].includes(person.route.label) || person.move.kind === "keep_warming") {
    postIdeaAction(foot, card, subject);
  }
  if (!foot.childElementCount) foot.remove();
  return card;
}

function introDraftComposer(person, getRoute, lockRoutes, kind = "intro") {
  const direct = kind === "direct";
  const labelText = direct ? "Direct message" : "Intro draft";
  const section = text("section", null, "intro-draft");
  section.setAttribute("aria-label", direct ? "Direct message draft" : "Introduction draft");
  section.hidden = true;
  let previewRequest = null;
  let draftText = "";

  const launch = button(direct ? "Draft direct message" : "Draft intro ask", () => begin(), "primary");

  function show(title, description, error = false) {
    const heading = text("h3", title);
    const message = text("p", description, "sub");
    message.setAttribute("role", "status");
    if (error) message.dataset.error = "true";
    section.replaceChildren(heading, message);
    return heading;
  }

  function actions(...buttons) {
    const row = text("div", null, "card-foot");
    row.append(...buttons);
    section.append(row);
  }

  function close() {
    if (previewRequest !== null) {
      stopRequest(previewRequest);
      previewRequest = null;
    }
    draftText = "";
    section.replaceChildren();
    section.hidden = true;
    launch.hidden = false;
    lockRoutes(false);
    launch.focus();
  }

  const cancel = () => button("Cancel draft", close);
  const fallback = (route) => direct
    ? draftAction("Draft in ChatGPT", "approach", { id: person.id })
    : draftAction("Draft in ChatGPT", "intro", { id: person.id }, () => route.memberId);

  function edit(preview, note = "") {
    show("Edit " + labelText.toLowerCase(), note || ("To " + preview.recipient + ". Review before saving."));
    const label = text("label", labelText);
    label.htmlFor = direct ? "gravity-direct-draft" : "gravity-intro-draft";
    const input = document.createElement("textarea");
    input.id = label.htmlFor;
    input.maxLength = 4000;
    input.value = draftText;
    const reviewButton = button("Preview draft", () => review(preview), "primary");
    reviewButton.disabled = !draftText.trim();
    input.addEventListener("input", () => {
      draftText = input.value;
      reviewButton.disabled = !draftText.trim();
    });
    section.append(label, input);
    actions(reviewButton, cancel());
    input.focus();
  }

  function review(preview) {
    const approved = {
      person_id: preview.person_id,
      ...(direct ? {} : { introducer_id: preview.introducer_id }),
      text: draftText,
      version: preview.version,
      approved: true
    };
    const heading = show("Review " + labelText.toLowerCase(), "To " + preview.recipient + ". Saving adds an unsent draft to Gravity.");
    section.append(text("div", approved.text, "intro-draft-preview"));
    actions(
      button("Approve and save", () => save(approved), "primary"),
      button("Edit draft", () => edit(preview)),
      cancel()
    );
    heading.tabIndex = -1;
    heading.focus();
  }

  async function begin(keepText = false) {
    const route = direct ? null : getRoute();
    if (!direct && !route?.ask?.ok) return;
    section.hidden = false;
    launch.hidden = true;
    lockRoutes(true);
    show("Preparing " + labelText.toLowerCase(), direct ? "Checking your connected email relationship in Gravity…" : "Checking the selected relationship in Gravity…");
    actions(cancel());
    const requestArgs = direct ? { person_id: person.id } : { person_id: person.id, introducer_id: route.memberId };
    const read = request("tools/call", { name: direct ? "preview_direct_outreach_draft" : "preview_outreach_draft", arguments: requestArgs });
    previewRequest = read.id;
    try {
      const response = await read.promise;
      if (disposed || !section.isConnected || previewRequest !== read.id) return;
      previewRequest = null;
      const result = response?.structuredContent;
      if (response?.isError || result?.outcome !== "preview" || result.person_id !== requestArgs.person_id
        || (direct ? result.kind !== "direct" : result.introducer_id !== requestArgs.introducer_id)
        || typeof result.text !== "string"
        || typeof result.version !== "string" || typeof result.recipient !== "string") {
        show("Gravity draft unavailable", result?.message || "This connection could not preview a draft. You can still draft in chat.", true);
        actions(fallback(route), button("Refresh draft", () => begin(keepText)), cancel());
        return;
      }
      if (!keepText) draftText = result.text;
      edit(result, keepText ? "Gravity rechecked the relationship. Review your text again before saving." : "");
    } catch {
      if (disposed || !section.isConnected || previewRequest !== read.id) return;
      previewRequest = null;
      show("Gravity draft unavailable", "This connection could not preview a draft. You can still draft in chat.", true);
      actions(fallback(route), button("Refresh draft", () => begin(keepText)), cancel());
    }
  }

  async function save(approved) {
    show("Saving " + labelText.toLowerCase(), "Gravity is checking the relationship and the approved version…");
    try {
      const response = await request("tools/call", { name: direct ? "save_direct_outreach_draft" : "save_outreach_draft", arguments: approved }).promise;
      if (disposed || !section.isConnected) return;
      const result = response?.structuredContent;
      if (!response?.isError && result?.outcome === "saved" && typeof (direct ? result.draft_id : result.ask_id) === "string" && result.sent === false) {
        show("Draft saved in Gravity.", "Nothing was sent.");
        draftText = "";
        return;
      }
      if (["conflict", "unavailable"].includes(result?.outcome)) {
        const conflict = result.outcome === "conflict";
        show(conflict ? "Draft needs a fresh review" : "Draft cannot be saved", result.message ||
          (conflict ? "The Gravity record changed. Get a fresh preview before saving." : "Gravity could not confirm access to this relationship."), true);
        actions(button("Refresh draft", () => begin(true)), cancel());
        return;
      }
      showUncertainSave(approved);
    } catch {
      if (disposed || !section.isConnected) return;
      showUncertainSave(approved);
    }
  }

  function showUncertainSave(approved) {
    show("Save could not be confirmed", "Retry the same approved draft to check whether Gravity already saved it.", true);
    section.append(text("div", approved.text, "intro-draft-preview"));
    actions(button("Retry same save", () => save(approved), "primary"));
  }

  return { launch, section };
}

function renderPerson(result) {
  const person = result.person;
  const card = text("article", null, "card");
  const heading = text("div", null, "card-head");
  const identity = text("div", null, "card-main");
  identity.append(text("h2", person.name, "identity"), text("p", [person.title, person.company].filter(Boolean).join(" · "), "sub"));
  heading.append(makeStamp(person.name, person.id, "card-stamp"), identity);
  card.append(heading);
  if (person.direct) {
    const route = text("div", null, "route");
    route.append(text("b", person.direct.label[0].toUpperCase() + person.direct.label.slice(1) + " connection"));
    card.append(route);
    if (person.direct.evidence?.length) card.append(text("p", person.direct.evidence.join(" · "), "evidence"));
  }
  if (!person.direct && !person.paths.length) card.append(text("p", "No visible relationship route.", "reason"));
  let selected = person.paths.find((path) => path.ask.ok);
  const foot = text("div", null, "card-foot");
  const subject = { id: person.id };
  appendMove(card, person.move);
  if (!person.direct || ["unknown", "light"].includes(person.direct.label) || person.move.kind === "keep_warming") {
    const postActions = text("div", null, "card-foot");
    card.append(postActions);
    postIdeaAction(postActions, card, subject);
  }
  result.signals.forEach((signal) => appendSignal(card, signal));
  const routeInputs = [];
  let intro;
  let direct;
  const lockDrafts = (source) => (locked) => {
    for (const { input, available } of routeInputs) input.disabled = locked || !available;
    if (source !== "intro" && intro) intro.launch.disabled = locked;
    if (source !== "direct" && direct) direct.launch.disabled = locked;
  };
  intro = selected && introDraftComposer(person, () => selected, lockDrafts("intro"));
  direct = returnToEmail && person.direct && introDraftComposer(person, () => null, lockDrafts("direct"), "direct");
  if (person.paths.length) {
    const alternatives = person.direct ? document.createElement("details") : null;
    if (alternatives) {
      alternatives.append(text("summary", "Other ways to reach them"));
      card.append(alternatives);
    }
    for (const path of person.paths) {
      const option = text("div", null, "path");
      const name = text("label");
      const radio = document.createElement("input");
      radio.type = "radio";
      radio.name = "introducer";
      radio.disabled = !path.ask.ok;
      radio.checked = path === selected;
      routeInputs.push({ input: radio, available: path.ask.ok });
      radio.addEventListener("change", () => { selected = path; });
      name.append(radio, text("span", "Through " + path.who));
      const legs = text("div", null, "legs");
      legs.append(text("span", "You"), "→", text("span", path.toIntroducer.label, "leg"), text("span", path.who), "→",
        text("span", path.toTarget.label, "leg"), text("span", person.name));
      option.append(name, legs);
      const evidence = [...new Set([...path.toIntroducer.evidence, ...path.toTarget.evidence])].slice(0, 4);
      if (evidence.length) option.append(text("p", evidence.join(" · "), "evidence"));
      if (!path.ask.ok) option.append(text("p", path.ask.instead ?? path.ask.why, "evidence"));
      (alternatives || card).append(option);
    }
  }
  if (direct) foot.append(direct.launch);
  if (intro) foot.append(intro.launch);
  else if (!direct && ["message_direct","reconnect_first","warm_message"].includes(person.move.kind)) foot.append(draftAction("Draft in ChatGPT", "approach", subject));
  if (canDraftCall(person.move, result.signals)) foot.append(draftAction("Draft call opener", "call", subject));
  if (hasPublicSignal(result.signals)) foot.append(draftAction("Draft a post", "post", subject));
  card.append(foot);
  if (!foot.childElementCount) foot.remove();
  if (direct) card.append(direct.section);
  if (intro) card.append(intro.section);
  content.append(card);
}


function renderReachMap(people) {
  const reachable = people.filter((p) => p.personId && p.route);
  if (!reachable.length) return;
  const widget = text("div", null, "reach-map");
  const orbits = text("div", null, "orbits");
  orbits.setAttribute("role", "group");
  orbits.setAttribute("aria-label", "Network distance. Choose a person to see the path.");
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", "connections");
  svg.setAttribute("viewBox", "0 0 100 100");
  svg.setAttribute("preserveAspectRatio", "none");
  svg.setAttribute("aria-hidden", "true");
  orbits.append(svg, text("span", "You", "orbit-self"));
  const key = text("section");
  key.append(text("h2", "Your reach"));
  for (const kind of ["direct", "intro"]) {
    const count = reachable.filter((person) => person.route.kind === kind).length;
    if (!count) continue;
    const legend = text("p", null, "map-key");
    legend.dataset.route = kind;
    legend.append(text("i"), count + (kind === "direct" ? " direct" : " via an intro"));
    key.append(legend);
  }
  // The brief has at most six people. Spread the first two across the page;
  // remaining names occupy distinct seats instead of piling up on one orbit.
  const seats = [[17,32],[81,64],[65,16],[25,76],[86,26],[52,84]];
  reachable.forEach((person, index) => {
    const [x, y] = seats[index % seats.length];
    const path = document.createElementNS(svg.namespaceURI, "path");
    const bend = index % 2 ? 7 : -8;
    path.setAttribute("d", "M50 51 Q" + ((50+x)/2+bend) + " " + ((51+y)/2-bend) + " " + x + " " + y);
    path.dataset.route = person.route.kind;
    svg.append(path);
    const node = button("", () => load({window:current.window, person:person.personId}), "orbit-person");
    const stamp = makeStamp(person.name, person.personId, "");
    const name = person.name.trim();
    const shortName = Array.from(name).length <= 14 ? name : name.split(/\s+/u)[0];
    const caption = text("span", shortName, "stamp-name");
    caption.setAttribute("aria-hidden", "true");
    node.append(stamp, caption);
    node.style.left = x + "%";
    node.style.top = y + "%";
    node.dataset.route = person.route.kind;
    node.title = person.name + (person.route.kind === "direct" ? " · direct" : " · via " + person.route.who);
    node.setAttribute("aria-label", node.title + ". View relationship.");
    orbits.append(node);
  });
  const unknown = people.length - reachable.length;
  if (unknown) key.append(text("p", unknown + " with no confirmed path in this brief", "map-missing"));
  widget.append(key, orbits);
  content.append(widget);
}

function renderEmailNetwork(mail) {
  const section = text("section", null, "card");
  section.append(text("h2", "My email network"));
  const descriptions = {
    not_connected: "Connect your mailbox to see your email network here.",
    syncing: "Your mailbox is connected. Gravity is waiting for a completed sync. Check again in a moment.",
    needs_attention: "Gravity could not verify your email contacts. You can review the connection or check again.",
    empty: "Gravity found no verified email contacts in the past " + currentArgs.window + " days.",
    ready: "Choose a person to see how you are connected."
  };
  const state = mail?.state;
  const reasons = {
    provenance_unavailable: "Your mailbox is connected. Gravity has email history for this period, but cannot tell which contacts came from this mailbox.",
    sync_issue: "Gravity reports a sync problem with your mailbox. You can review the connection or check again.",
    auth: "Your mailbox needs authorization. Choose Connect to continue."
  };
  const description = state === "needs_attention" && Object.hasOwn(reasons, mail.reason)
    ? reasons[mail.reason] : Object.hasOwn(descriptions, state) ? descriptions[state] : "The status of your email connection is unavailable.";
  section.append(text("p", description, "reason"));
  if (state === "not_connected" || state === "needs_attention") {
    const actions = text("div", null, "card-foot");
    const url = "https://app.buildgravity.co/connect/email";
    actions.append(button("Connect", async (event) => {
      const control = event.currentTarget;
      control.disabled = true;
      pendingMailReturn = true;
      try {
        const response = await request("ui/open-link", { url }).promise;
        if (response?.isError) throw new Error("Link unavailable");
        if (section.isConnected) setStatus("Return here after authorization. Use Check again if needed.");
      } catch {
        if (section.isConnected) {
          const link = text("a", "Open the email connection page");
          link.href = url;
          link.onclick = () => { pendingMailReturn = true; };
          link.target = "_blank";
          link.rel = "noopener noreferrer";
          setStatus("ChatGPT could not open the connection. ", true);
          status.append(link);
        }
      } finally {
        control.disabled = false;
      }
    }, "primary"));
    section.append(actions);
  }
  content.append(section);
  if (state === "ready") {
    for (const person of mail.people) {
      const row = text("article", null, "card");
      row.append(button(person.name, () => load({ window: currentArgs.window, person: person.id }), "link-button"));
      content.append(row);
    }
  }
}

function render() {
  content.replaceChildren();
  byId("filters").hidden = current?.view !== "brief";
  if (!current) return;
  if (current.view === "connected_mail") {
    renderEmailNetwork(current.mail);
  } else if (current.view === "empty") {
    const empty = text("section", null, "empty");
    empty.append(text("p", current.note));
    const actions = text("div", null, "card-foot");
    empty.append(actions);
    postIdeaAction(actions, empty, {});
    content.append(empty);
  } else if (current.view === "choices") {
    content.append(text("h2", "Which person did you mean?", "section-heading"));
    for (const person of current.people) {
      const label = [person.name, person.title, person.company].filter(Boolean).join(" · ");
      const row = text("div", null, "card");
      row.append(button(label, () => load({ window: current.window, person: person.id }), "link-button"));
      content.append(row);
    }
  } else if (current.view === "person") {
    renderPerson(current);
  } else {
    updateFilterCounts(current.people);
    const people = current.people.filter((person) => matchesFilter(person, selectedFilter));
    renderReachMap(people);
    const heading = text("div", null, "section-heading");
    heading.append(text("h2", "People to review"), text("span", people.length + (people.length === 1 ? " person" : " people"), "count"));
    content.append(heading);
    const grid = text("div", null, "people-grid");
    for (const person of people) grid.append(renderRow(person));
    if (people.length) content.append(grid);
    if (!people.length) {
      const empty = selectedFilter === "all" ? current.note || "No changes in this period." : "No people match this filter.";
      content.append(text("p", empty, "empty"));
    }
    if (people.length && current.note) content.append(text("p", current.note, "notice"));
    for (const notice of current.notices ?? []) content.append(text("p", notice, "notice"));
  }
}

byId("period").addEventListener("click", (event) => {
  const period = event.target.closest("button[data-window]");
  if (period) load({ ...lastArgs, window: Number(period.dataset.window) });
});
byId("filters").addEventListener("click", (event) => {
  const filter = event.target.closest("button[data-filter]");
  if (!filter) return;
  selectedFilter = filter.dataset.filter;
  byId("filters").querySelectorAll("button").forEach((item) => item.setAttribute("aria-pressed", String(item === filter)));
  render();
});
byId("search").addEventListener("submit", (event) => {
  event.preventDefault();
  const person = byId("person-search").value.trim();
  if (!person) {
    setStatus("Enter a name or LinkedIn URL.", true);
    byId("person-search").focus();
  } else {
    load({ window: currentArgs.window, person });
  }
});
byId("back").addEventListener("click", () => {
  byId("person-search").value = "";
  load(currentArgs.person && returnToEmail
    ? { window: currentArgs.window, connected_mail: true }
    : { window: currentArgs.window });
});
byId("email-network").addEventListener("click", () => load({ window: currentArgs.window, connected_mail: true }));
byId("refresh").addEventListener("click", () => load(lastArgs));
byId("manage-watches").addEventListener("click", async () => {
  const prompt = "Show updates from my Gravity watchlist here. Use the news tool for the last " + currentArgs.window + " days.";
  try {
    const result = await request("ui/message", { role: "user", content: [{ type: "text", text: prompt }] }).promise;
    if (result?.isError) throw new Error("Message unavailable");
    setStatus("Watch updates requested in this conversation.");
  } catch {
    setStatus("In the conversation, ask: “" + prompt + "”");
  }
});
byId("cancel").addEventListener("click", () => {
  if (activeRequest === null) return;
  stopRequest(activeRequest);
  activeRequest = null;
  setLoading(false);
  setStatus("Request cancelled. Refresh to try again.");
});

async function initialize() {
  if (!embedded) {
    setLoading(false);
    setStatus("Open the Gravity network brief in ChatGPT to connect your account.");
    return;
  }
  try {
    const result = await request("ui/initialize", {
      protocolVersion: "2026-01-26",
      appInfo: { name: "Gravity Network Brief", version: "0.1.0" },
      appCapabilities: {}
    }, 8000).promise;
    if (!result?.protocolVersion) throw new Error("Unsupported host");
    ready = true;
    send({ method: "ui/notifications/initialized", params: {} });
    syncControls();
    setStatus("Loading Gravity…");
    initialTimer = setTimeout(() => {
      if (!initialToolStarted && result.hostCapabilities?.serverTools) {
        load(currentArgs);
      } else {
        initialTimer = setTimeout(() => {
          setLoading(false);
          showError("Gravity did not return a network brief. Retry to load it.");
        }, 10000);
      }
    }, 4000);
    applyHostContext(result.hostContext);
    if (typeof ResizeObserver !== "undefined") {
      new ResizeObserver(() => {
        const root = byId("gravity");
        if (!disposed) send({ method: "ui/notifications/size-changed", params: { width: root.offsetWidth, height: root.offsetHeight } });
      }).observe(byId("gravity"));
    }
  } catch {
    setLoading(false);
    setStatus("ChatGPT could not connect the Gravity panel. Reopen the panel to try again.", true);
  }
}
initialize();
</script>
</body>
</html>`;
