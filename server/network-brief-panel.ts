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
.primary,.secondary { min-height:44px; padding:7px 12px; border:1px solid var(--line); border-radius:10px; line-height:1.2; font-size:13px; font-weight:600; background:white; }
.primary { background:var(--ink); border-color:var(--ink); color:white; }
.primary:hover:enabled { background:#363941; }
.secondary:hover:enabled { border-color:#a7aaa3; }
.controls { display:flex; gap:6px; flex-wrap:wrap; }
.link-button { min-height:44px; padding:0; border:0; background:none; text-align:left; font-weight:650; }
.status { display:flex; justify-content:space-between; align-items:center; min-height:32px; color:var(--muted); font-size:13px; }
.status:empty,[hidden] { display:none!important; }
.status[data-error=true],.intro-draft [data-error=true] { color:var(--warn); }

.reach-map { display:grid; grid-template-columns:minmax(115px, .72fr) minmax(0, 1.28fr); align-items:center; padding:12px clamp(14px,3vw,27px); border:1px solid var(--line); border-radius:18px 21px 17px 20px; overflow:hidden; background-color:#fafaf7; background-image:radial-gradient(#85877938 .65px,transparent .85px); background-size:12px 12px; }
.reach-map h2 { font:italic 500 clamp(24px,4vw,34px)/1.12 "Baskervville",Georgia,serif; letter-spacing:-.055em; margin-bottom:9px; }
.map-key { display:flex; align-items:center; gap:8px; margin-top:3px; color:var(--muted); font-size:13px; }
.map-key i { width:17px; border-top:2px solid #777b77; transform:rotate(-7deg); }
.map-key[data-route=intro] i { border-top-style:dashed; }
.map-missing { margin-top:7px; font-size:12px; color:var(--muted); }
.orbits { position:relative; width:100%; max-width:410px; justify-self:center; }
.connections { position:absolute; inset:0; width:100%; height:100%; pointer-events:none; }
.connections path { fill:none; stroke:#888c84; stroke-width:1.4; stroke-linecap:round; vector-effect:non-scaling-stroke; }
.connections path[data-route=intro] { stroke-dasharray:3 5; }
.orbit-person,.orbit-self { position:absolute; transform:translate(-50%,-50%); display:grid; place-items:center; }
.orbit-self { left:50%; top:50%; width:45px; height:43px; border-radius:49% 53% 48% 44%; background:var(--ink); color:white; font:italic 16px Georgia,serif; }
.orbit-person { width:44px; height:44px; border:0; padding:0; background:transparent; }
.sketch { display:grid; place-items:center; border:1.25px solid var(--stamp-ink,#554633); color:var(--stamp-ink,#554633); background:var(--stamp,#f2dfbe); border-radius:47% 56% 42% 51% / 44% 45% 55% 59%; position:relative; isolation:isolate; }
.sketch:after { position:absolute; content:""; inset:2px -2px -1px 1px; border:1px solid currentColor; opacity:.35; border-radius:52% 44% 57% 41% / 52% 58% 45% 45%; transform:rotate(-8deg); z-index:-1; pointer-events:none; }
.orbit-person .sketch { height:32px; width:33px; font:italic 600 12px Georgia,serif; }
.orbit-person[data-route=intro] .sketch { border-style:dashed; }
.stamp-name { position:absolute; top:calc(50% + 17px); width:68px; text-align:center; overflow:hidden; white-space:nowrap; text-overflow:ellipsis; color:#444743; background:#fafaf7; font-size:10px; line-height:1.1; }
.orbit-person:hover .sketch,.orbit-person:focus-visible .sketch { transform:rotate(-5deg) scale(1.12); }
.sketch[data-strength=strong] { --stamp:#943449; --stamp-ink:#fff7f3; border-color:#742637; }
.sketch[data-strength=good] { --stamp:#eaa49e; --stamp-ink:#55272c; }
.sketch[data-strength=light] { --stamp:#f6c395; --stamp-ink:#65401f; }
.sketch[data-strength=unknown] { --stamp:#d2e4f5; --stamp-ink:#2d506e; }
.map-hint { margin:7px 0 11px; color:var(--muted); font-size:12px; }

.section-heading { display:flex; justify-content:space-between; align-items:baseline; gap:8px; margin:23px 0 12px; }
.count,.sub,.reason,.evidence,.notice { color:var(--muted); font-size:13px; overflow-wrap:anywhere; }
.people-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(295px,100%),1fr)); gap:12px; align-items:start; }
.card { min-width:0; padding:18px; border:1px solid var(--line); border-radius:14px 16px 15px 13px; background:white; box-shadow:0 2px 3px #10131706; overflow-wrap:anywhere; }
#body > .card,#body > .empty { margin-top:12px; }
.card-head { display:flex; align-items:center; gap:10px; }
.card-main { flex:1; min-width:0; }
.card-stamp { width:39px; height:38px; flex:0 0 39px; font:italic 600 15px Georgia,serif; }
.contact-tile { width:100%; text-align:left; display:grid; gap:10px; color:var(--ink); background:white; min-height:112px; }
.contact-tile .identity { display:block; font-size:18px; font-weight:670; line-height:1.2; letter-spacing:-.035em; }
.contact-tile .sub { display:block; line-height:1.25; }
.contact-tile .reason { margin:0; color:#46494d; }
.contact-tile .temperature { font-size:12px; color:#35373c; font-weight:650; }
.contact-tile .card-head { align-items:center; }
#contact-sheet { width:min(calc(100% - 32px),540px); max-height:min(84dvh,720px); padding:0; background:#fff; color:var(--ink); border:1px solid #dcdedb; border-radius:22px; box-shadow:0 18px 65px #11131830; overscroll-behavior:contain; }
#contact-sheet::backdrop { background:#16191f54; }
#contact-sheet .sheet-bar { position:sticky; top:0; z-index:1; display:flex; justify-content:flex-end; padding:7px 9px 0; background:#fff; }
#close-contact { display:grid; place-items:center; width:44px; height:44px; background:transparent; border:0; border-radius:50%; color:#40434a; font:28px/1 sans-serif; }
#close-contact:hover { background:var(--surface); }
#contact-sheet .card { border:0; border-radius:0; box-shadow:none; padding:0 22px 22px; }
#contact-sheet .card-stamp { width:49px; height:48px; flex-basis:49px; }
#contact-sheet .identity { font-size:25px; }
#sheet-status:not(:empty),#sheet-body > .empty { margin:8px 20px 14px; }
#sheet-body > .secondary { margin:0 20px 16px; }
#contact-sheet::backdrop { animation:none; }
.chat-prompt { margin-top:12px; font-size:13px; display:block; }
.chat-prompt textarea { display:block; width:100%; min-height:88px; margin-top:4px; padding:8px; border:1px solid var(--line); border-radius:8px; font-size:13px; }
@media (prefers-reduced-motion:no-preference) {
  #contact-sheet[open] { animation:sheet-in .16s ease-out; }
  @keyframes sheet-in { from { opacity:.4; transform:translateY(8px); } }
}
@media(max-width:530px) {
  #contact-sheet { margin:auto 0 0; width:100%; max-width:100%; max-height:85dvh; border-radius:20px 20px 0 0; padding-bottom:env(safe-area-inset-bottom,0); }
}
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
  .map-hint { order:1; flex-basis:100%; margin:0; }
  .reach-map h2 { flex:1 0 auto; margin:0; white-space:nowrap; }
  .orbits { max-width:330px; }
  .card { padding:14px; }
  .controls { gap:3px; }
}
</style>
</head>
<body>
<main id="gravity">
  <header>
    <p class="brand"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M13.9 1.4L15.6 2.0L17.2 3.0L18.5 4.2L19.6 5.6L20.5 7.1L21.0 8.7L21.2 10.4L21.1 12.0L20.8 13.6L20.2 15.0L19.4 16.3L18.4 17.3L17.2 18.2L15.9 18.8L14.6 19.2L13.3 19.4L12.0 19.3L10.8 18.9L9.7 18.4L8.7 17.8L7.9 16.9L7.2 16.0L6.8 15.0L6.5 14.0L6.5 13.0M20.3 18.9L18.8 20.1L17.2 21.0L15.5 21.6L13.7 21.8L12.0 21.8L10.3 21.4L8.8 20.8L7.4 19.9L6.3 18.8L5.3 17.6L4.6 16.3L4.2 14.8L4.0 13.4L4.1 12.0L4.4 10.7L5.0 9.4L5.7 8.4L6.6 7.5L7.6 6.8L8.7 6.2L9.8 6.0L10.9 5.9L12.0 6.0L13.0 6.3L13.9 6.7M1.9 15.7L1.6 13.8L1.6 12.0L2.0 10.2L2.6 8.6L3.5 7.1L4.7 5.9L6.0 4.8L7.4 4.1L8.9 3.6L10.5 3.4L12.0 3.5L13.4 3.8L14.8 4.4L15.9 5.2L16.9 6.1L17.7 7.2L18.3 8.4L18.6 9.6L18.7 10.8L18.6 12.0L18.3 13.1L17.8 14.1L17.2 15.0L16.4 15.7L15.6 16.3" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="12" r="3.5" fill="currentColor"/></svg>Gravity</p>
    <h1>Network brief</h1>
  </header>
  <div class="controls">
    <button class="secondary" type="button" id="back" hidden>Back to network</button>
    <button class="secondary" type="button" id="refresh" hidden disabled>Retry</button>
    <button class="secondary" type="button" id="cancel" hidden>Cancel</button>
  </div>
  <p id="status" class="status" role="status" aria-live="polite">Connecting to Gravity…</p>
  <div id="body" aria-live="polite" aria-busy="true"></div>
</main>
<dialog id="contact-sheet" aria-label="Contact details">
  <div class="sheet-bar"><button type="button" id="close-contact" aria-label="Close contact" autofocus>×</button></div>
  <div id="sheet-body"></div>
  <p id="sheet-status" class="status" role="status" aria-live="polite"></p>
</dialog>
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
const sheet = byId("contact-sheet");
const sheetBody = byId("sheet-body");
let sheetRead = null;
let sheetTrigger = null;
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
  const target = sheet.open ? byId("sheet-status") : status;
  target.textContent = message;
  target.dataset.error = String(error);
}

function setLoading(active) {
  byId("cancel").hidden = !active;
  byId("refresh").disabled = active || !ready;
  content.setAttribute("aria-busy", String(active));
}

function syncControls() {
  const emailView = currentArgs.connected_mail === true;
  byId("refresh").disabled = !ready || activeRequest !== null;
  byId("refresh").hidden = !emailView;
  byId("refresh").textContent = emailView ? "Check again" : "Retry";
  byId("back").hidden = !currentArgs.person && !emailView;
  byId("back").textContent = currentArgs.person && returnToEmail ? "Back to email network" : "Back to network";
}

function showError(message, cleared = false) {
  if (cleared) {
    byId("gravity").hidden = false;
    current = undefined;
    render();
  }
  setStatus(message, true);
  byId("refresh").hidden = false;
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
    showError("Request cancelled. You can retry.");
  } else if (message.method === "ui/notifications/host-context-changed") {
    applyHostContext(message.params);
  } else if (message.method === "ui/resource-teardown" && "id" in message) {
    clearTimeout(initialTimer);
    send({ id: message.id, result: {} });
    disposed = true;
    closeContact();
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
  if (data.view === "choices" || data.view === "empty") {
    // The host presents lookup results as conversation text. Leave an existing
    // brief on screen. A fresh lookup has no visual result to display.
    if (!current) byId("gravity").hidden = true;
    setStatus("");
    return;
  }
  byId("gravity").hidden = false;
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
  closeContact();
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

// Distances share the same drawing units on both axes and at every screen size.
const reachRadii = {strong:76, good:96, light:115, unknown:132};
function reachStrength(label) {
  return Object.hasOwn(reachRadii, label) ? label : "unknown";
}

function makeStamp(name, strength, className) {
  const words = name.replace(/\s*\([^)]*\)\s*$/u, "").trim().split(/\s+/u);
  const initials = [words[0], ...(words.length > 1 ? [words.at(-1)] : [])]
    .filter(Boolean).map((word) => Array.from(word)[0]).join("").toLocaleUpperCase();
  const stamp = text("span", initials, "sketch " + className);
  stamp.dataset.strength = reachStrength(strength);
  stamp.setAttribute("aria-hidden", "true");
  return stamp;
}

function postAction(foot, card, subject) {
  const area = text("div");
  card.append(area);
  const trigger = button("What should I post?", async () => {
    if (draftPending) return;
    const id = subject.id || subject.prospectId;
    const reference = id ? (subject.id ? " Gravity person ID " : " Gravity board buyer ID ") + JSON.stringify(id) + "." : "";
    const prompt = "Suggest a useful public post for X for my target audience." + reference
      + " Use verified public professional sources if available. If none are available, draft an evergreen idea and say so."
      + " Keep private names, contact details, messages and relationship history out of the public draft. Draft here in chat only. Do not publish or save.";
    draftPending = true;
    trigger.disabled = true;
    area.replaceChildren();
    try {
      if (typeof window.openai?.sendFollowUpMessage === "function") {
        await window.openai.sendFollowUpMessage({prompt});
      } else {
        const response = await request("ui/message", {role:"user",content:[{type:"text",text:prompt}]}).promise;
        if (response?.isError) throw Error("Message declined");
      }
      if (trigger.isConnected && !disposed) setStatus("Continue in the conversation.");
    } catch {
      if (!trigger.isConnected || disposed) return;
      const label = text("label", "Copy this request into the conversation", "chat-prompt");
      const field = document.createElement("textarea");
      field.readOnly = true;
      field.value = prompt;
      label.append(field);
      area.append(label);
      field.focus();
      field.select();
      setStatus("ChatGPT could not open this request.", true);
    } finally {
      draftPending = false;
      trigger.disabled = false;
    }
  }, "primary");
  foot.prepend(trigger);
}

function renderRow(person) {
  const tile = button("", (event) => openContact(person, event.currentTarget), "card contact-tile");
  tile.setAttribute("aria-label", "Open " + person.name);
  tile.setAttribute("aria-haspopup", "dialog");
  const head = text("span", null, "card-head");
  const identity = text("span", null, "card-main");
  identity.append(text("span", person.name, "identity"), text("span", [person.title, person.company].filter(Boolean).join(" · "), "sub"));
  head.append(makeStamp(person.name, person.route?.label, "card-stamp"), identity);
  tile.append(head);
  const strength = person.route?.label || "unknown";
  const meaning = strength === "unknown" ? "Relationship unknown" : strength[0].toUpperCase() + strength.slice(1) + " connection";
  const trend = {warmer:"warming",cooling:"cooling",new:"new"}[person.direction];
  tile.append(text("span", [meaning,trend].filter(Boolean).join(" · "), "temperature"));
  if (person.reason) tile.append(text("span", person.reason, "reason"));
  return tile;
}

// Keep the brief mounted while loading the selected person. The request belongs
// to this sheet, so closing it cannot cancel an unrelated mailbox or brief read.
function closeContact() {
  if (sheetRead !== null) {
    stopRequest(sheetRead);
    sheetRead = null;
  }
  if (!sheet.open) return;
  sheet.close();
  sheetBody.replaceChildren();
  byId("sheet-status").textContent = "";
  if (sheetTrigger?.isConnected) sheetTrigger.focus({preventScroll:true});
  sheetTrigger = null;
}

async function openContact(person, trigger) {
  closeContact();
  sheetTrigger = trigger;
  sheet.setAttribute("aria-label", person.name);
  sheet.showModal();
  byId("close-contact").focus({preventScroll:true});
  if (!person.personId) {
    const detail = text("article", null, "card");
    const heading = text("div", null, "card-head");
    heading.append(makeStamp(person.name, person.route?.label, "card-stamp"), text("h2", person.name, "identity"));
    detail.append(heading);
    if (person.reason) detail.append(text("p", person.reason, "reason"));
    person.signals.forEach((signal) => appendSignal(detail, signal));
    appendMove(detail, person.move);
    const foot = text("div", null, "card-foot");
    detail.append(foot);
    const subject = {prospectId:person.prospectId};
    postAction(foot, detail, subject);
    if (person.prospectId && canDraftCall(person.move, person.signals)) foot.append(draftAction("Draft call opener", "call", subject));
    sheetBody.append(detail);
    return;
  }
  setStatus("Opening contact…");
  const read = request("tools/call", {name:"network_brief",arguments:{window:current.window,person:person.personId}});
  sheetRead = read.id;
  try {
    const response = await read.promise;
    if (sheetRead !== read.id || !sheet.open || disposed) return;
    const result = response?.structuredContent;
    if (response?.isError || result?.view !== "person" || result.person.id !== person.personId) throw Error("Contact unavailable");
    renderPerson(result, sheetBody, reachStrength(person.route?.label));
    setStatus("");
  } catch {
    if (sheetRead !== read.id || !sheet.open || disposed) return;
    setStatus("This contact could not be opened. Try again.", true);
    sheetBody.append(button("Retry", () => openContact(person, trigger)));
  } finally {
    if (sheetRead === read.id) sheetRead = null;
  }
}
byId("close-contact").addEventListener("click", closeContact);
sheet.addEventListener("cancel", (event) => { event.preventDefault(); closeContact(); });
sheet.addEventListener("click", (event) => {
  if (event.target !== sheet) return;
  const box = sheet.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) closeContact();
});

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

function renderPerson(result, target = content, selectedStrength) {
  const person = result.person;
  const card = text("article", null, "card");
  const heading = text("div", null, "card-head");
  const identity = text("div", null, "card-main");
  identity.append(text("h2", person.name, "identity"), text("p", [person.title, person.company].filter(Boolean).join(" · "), "sub"));
  heading.append(makeStamp(person.name, selectedStrength ?? person.direct?.label ?? person.paths[0]?.label, "card-stamp"), identity);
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
  const postActions = text("div", null, "card-foot");
  card.append(postActions);
  postAction(postActions, card, subject);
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
  card.append(foot);
  if (!foot.childElementCount) foot.remove();
  if (direct) card.append(direct.section);
  if (intro) card.append(intro.section);
  target.append(card);
}


function renderReachMap(people) {
  if (!people.length) return;
  const widget = text("div", null, "reach-map");
  const orbits = text("div", null, "orbits");
  orbits.setAttribute("role", "group");
  orbits.setAttribute("aria-label", "Network distance. Choose a person to see the path.");
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", "connections");
  svg.setAttribute("aria-hidden", "true");
  orbits.append(svg, text("span", "You", "orbit-self"));
  const key = text("section");
  key.append(text("h2", "Your reach"), text("p", "Closer means a stronger tie.", "map-hint"));
  for (const kind of ["direct", "intro"]) {
    const count = people.filter((person) => person.route?.kind === kind).length;
    if (!count) continue;
    const legend = text("p", null, "map-key");
    legend.dataset.route = kind;
    legend.append(text("i"), count + (kind === "direct" ? " direct" : " via an intro"));
    key.append(legend);
  }
  const width = 340;
  const points = people.map((person, index) => {
    const strength = reachStrength(person.route?.label);
    const radius = reachRadii[strength];
    const angle = (index * 360 / people.length - 150) * Math.PI / 180;
    return {person, strength, dx:radius * Math.cos(angle), dy:radius * Math.sin(angle)};
  });
  // Fit the height to the actual contacts while leaving room for names and focus rings.
  const height = 2 * (Math.max(45, ...points.map(point => Math.abs(point.dy))) + 38);
  orbits.style.aspectRatio = width + " / " + height;
  svg.setAttribute("viewBox", "0 0 " + width + " " + height);
  points.forEach(({person, strength, dx, dy}) => {
    const x = width / 2 + dx;
    const y = height / 2 + dy;
    if (person.route) {
      const path = document.createElementNS(svg.namespaceURI, "path");
      const bendX = width / 2 + dx * .5 - dy * .09;
      const bendY = height / 2 + dy * .5 + dx * .09;
      path.setAttribute("d", "M" + width / 2 + " " + height / 2 + " Q" + bendX + " " + bendY + " " + x + " " + y);
      path.dataset.route = person.route.kind;
      svg.append(path);
    }
    const node = button("", (event) => openContact(person, event.currentTarget), "orbit-person");
    node.setAttribute("aria-haspopup", "dialog");
    const stamp = makeStamp(person.name, strength, "");
    const name = person.name.trim();
    const shortName = Array.from(name).length <= 14 ? name : name.split(/\s+/u)[0];
    const caption = text("span", shortName, "stamp-name");
    caption.setAttribute("aria-hidden", "true");
    node.append(stamp, caption);
    node.style.left = x / width * 100 + "%";
    node.style.top = y / height * 100 + "%";
    node.dataset.strength = strength;
    node.dataset.route = person.route?.kind || "unverified";
    const routeLabel = person.route?.kind === "intro" ? "via " + person.route.who : person.route ? "direct" : "no confirmed path";
    node.title = person.name + " · " + routeLabel + " · " + (strength === "unknown" ? "strength unverified" : strength + " connection");
    node.setAttribute("aria-label", node.title + ". View relationship.");
    orbits.append(node);
  });
  const unknown = people.filter(person => !person.route).length;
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
  closeContact();
  if (!current) return;
  if (current.view === "connected_mail") {
    renderEmailNetwork(current.mail);
  } else if (current.view === "person") {
    renderPerson(current);
  } else {
    const people = current.people;
    renderReachMap(people);
    const heading = text("div", null, "section-heading");
    heading.append(text("h2", "People to review"), text("span", people.length + (people.length === 1 ? " person" : " people"), "count"));
    content.append(heading);
    const grid = text("div", null, "people-grid");
    for (const person of people) grid.append(renderRow(person));
    if (people.length) content.append(grid);
    if (!people.length) {
      const empty = current.note || "No changes in this period.";
      content.append(text("p", empty, "empty"));
    }
    for (const notice of current.notices ?? []) content.append(text("p", notice, "notice"));
  }
}

byId("back").addEventListener("click", () => {
  load(currentArgs.person && returnToEmail
    ? { window: currentArgs.window, connected_mail: true }
    : { window: currentArgs.window });
});
byId("refresh").addEventListener("click", () => load(lastArgs));
byId("cancel").addEventListener("click", () => {
  if (activeRequest === null) return;
  stopRequest(activeRequest);
  activeRequest = null;
  setLoading(false);
  showError("Request cancelled. You can retry.");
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
        if (!disposed) send({ method: "ui/notifications/size-changed", params: { width: root.hidden ? document.documentElement.clientWidth : root.offsetWidth, height: root.offsetHeight } });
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
