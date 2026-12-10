// Self-contained MCP App resource. The host supplies all account data over the
// MCP Apps bridge. The iframe makes no network requests and stores no data.
export const NETWORK_BRIEF_HTML = String.raw`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Gravity | Network brief</title>
<style>
:root{color-scheme:light;--surface:#f9faf6;--panel:#fff;--ink:#202821;--muted:#505c52;--line:#d3ddd0;--green:#195c39;--dark:#162e23;--accent:#ccf4b9;--pale:#eaf5e6;--warm:#f6e9d7;--warn:#733d0b;font:14px/1.45 system-ui,sans-serif}
:root[data-display=fullscreen] main{max-width:1060px}
:root[data-display=fullscreen] .people-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(310px,100%),1fr));gap:12px;align-items:start}
:root[data-theme=dark]{color-scheme:dark;--surface:#17221d;--panel:#202e25;--ink:#f3f8f0;--muted:#bdcdbf;--line:#43584b;--green:#bde7b1;--dark:#14281d;--accent:#ccf4b9;--pale:#283e30;--warm:#523b25;--warn:#ffe0a9}
*{box-sizing:border-box}
body{margin:0;background:var(--surface);color:var(--ink)}
button,input,textarea{font:inherit}
button{color:inherit;cursor:pointer}
button:disabled{cursor:default;opacity:.58}
button:focus-visible,input:focus-visible,textarea:focus-visible{outline:2px solid var(--green);outline-offset:3px}
main{max-width:760px;margin:0 auto;padding:18px}
header{position:relative;overflow:hidden;isolation:isolate;background:var(--dark);border-radius:23px;padding:23px 24px 24px;color:#f6fbf3}
header:after{position:absolute;z-index:-1;content:"";width:330px;height:330px;top:-125px;right:-162px;border-radius:50%;background:repeating-radial-gradient(circle,#d0fbb71c 0 1px,transparent 2px 24px);pointer-events:none}
.brand{display:flex;align-items:center;gap:8px;margin:0 0 17px;color:#d9ebd5;font-size:12px;font-weight:700;letter-spacing:.06em}
.brand-mark{display:inline-block;width:16px;height:16px;border:1px solid #c4eaa9;border-radius:50%;box-shadow:inset 0 0 0 3px var(--dark),inset 0 0 0 5px #c4eaa9}
h1,h2,h3,p{margin:0}
h1{font-size:clamp(27px,6vw,40px);letter-spacing:-.055em;line-height:1.04}
.lede{margin-top:8px;color:#daead6;font-size:13px}
.header-action{position:absolute;top:22px;right:23px;color:#daead6;border:0;background:none;padding:0;font-size:12px;font-weight:650;text-decoration:underline;text-underline-offset:.25em}
.header-action:focus-visible{outline-color:var(--accent)}
.controls{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin:15px 0 11px}
.group{display:flex;flex-wrap:wrap;align-items:center;gap:5px}
.group button,.secondary{border:1px solid var(--line);background:var(--panel);border-radius:9px;padding:6px 10px;font-size:12px;font-weight:650;white-space:nowrap}
.group button[aria-pressed=true]{border-color:var(--green);background:var(--pale);color:var(--green)}
.filter-count{display:inline-block;margin-left:4px;padding:0 5px;border-radius:12px;background:var(--pale);color:var(--green);font-size:10px;font-weight:750}
.search{display:flex;gap:8px;margin:0 0 12px}
.search input{min-width:0;flex:1;background:var(--panel);color:var(--ink);border:1px solid var(--line);border-radius:9px;padding:9px 11px}
.primary{padding:8px 10px;border:1px solid transparent;border-radius:9px;background:var(--green);color:var(--surface);font-weight:680;font-size:12px}
.link-button{border:0;background:none;padding:0;color:var(--green);font-weight:680;text-decoration:underline;text-underline-offset:.24em;text-align:left;overflow-wrap:anywhere}
.status{display:flex;justify-content:space-between;align-items:center;gap:8px;min-height:29px;color:var(--muted);font-size:12px;margin:0 0 9px}
.status:empty{display:none}
.status[data-error=true]{color:var(--warn)}
.section-heading{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin:17px 0 10px}
h2{font-size:19px;letter-spacing:-.035em}
h3{font-size:16px;letter-spacing:-.025em;line-height:1.25}
.count{color:var(--muted);font-size:12px}
.card{padding:15px;border:1px solid var(--line);border-radius:15px;background:var(--panel);margin-bottom:9px}
.card-head{display:flex;align-items:flex-start;justify-content:space-between;gap:8px}
.card-main{min-width:0}
.identity{overflow-wrap:anywhere}
.sub,.reason,.evidence,.notice{color:var(--muted);font-size:12px;overflow-wrap:anywhere}
.sub{margin-top:3px}
.reason{margin-top:9px}
.badge{padding:3px 8px;border-radius:20px;background:var(--pale);color:var(--green);font-size:11px;font-weight:720;white-space:nowrap}
.badge[data-tone=cooling]{background:var(--warm);color:var(--warn)}
.card-foot{display:flex;align-items:center;flex-wrap:wrap;gap:7px;margin-top:11px}
.route,.signal{background:var(--surface);border-radius:10px;padding:9px 11px;margin-top:10px}
.route{display:flex;align-items:center;flex-wrap:wrap;gap:6px}
.route b{color:var(--green)}
.signal{border-left:3px solid var(--line);overflow-wrap:anywhere}
.signal p{margin-bottom:4px;font-size:13px}
.signal small{color:var(--muted);font-size:11px}
.move{margin-top:10px;font-size:13px;overflow-wrap:anywhere}
.move b{display:block}
.notice{margin:11px 0}
.empty{border:1px dashed var(--line);border-radius:13px;padding:20px;color:var(--muted)}
.path{margin:9px 0;border:1px solid var(--line);border-radius:12px;padding:10px 11px}
.path label{display:flex;align-items:flex-start;gap:7px;font-weight:720;cursor:pointer}
.path input{accent-color:var(--green);margin:3px 2px 0 0}
.legs{display:flex;align-items:center;flex-wrap:wrap;gap:5px;font-size:12px;margin:6px 0}
.leg{display:inline-block;background:var(--pale);color:var(--green);border-radius:7px;padding:3px 7px;font-weight:650}
.evidence{margin:4px 0}
.intro-draft{margin-top:14px;padding:13px;border:1px solid var(--line);border-radius:12px;background:var(--surface)}
.intro-draft h3{margin-bottom:5px}
.intro-draft label{display:block;margin:10px 0 4px;font-weight:700}
.intro-draft textarea{display:block;width:100%;min-height:104px;resize:vertical;padding:9px 11px;border:1px solid var(--line);border-radius:9px;background:var(--panel);color:var(--ink)}
.intro-draft-preview{margin-top:10px;padding:10px 11px;border:1px solid var(--line);border-radius:9px;background:var(--panel);white-space:pre-wrap;overflow-wrap:anywhere}
.intro-draft [data-error=true]{color:var(--warn)}

[hidden]{display:none!important}
@media(max-width:390px){main{padding:11px}header{padding:18px}.card{padding:11px}.group button{padding:6px 8px}.controls{gap:7px}}

.reach-map{margin:16px 0 8px;display:grid;grid-template-columns:184px minmax(0,1fr);align-items:center;gap:14px;padding:14px 22px 14px 8px;color:#effbeb;background:radial-gradient(ellipse at 8% 100%,#285447,transparent 64%),#182d29;border-radius:18px;overflow:hidden}
.orbits{width:178px;height:178px;position:relative;margin:auto;background:radial-gradient(circle,#c7f4bf22 0 3%,transparent 52%);isolation:isolate}
.orbits::before,.orbits::after{position:absolute;content:"";border:1px solid #b6e8cc64;inset:calc(50% - 38px);border-radius:50%;z-index:-1}
.orbits::after{inset:calc(50% - 72px);border-style:dashed;border-color:#b6e8cc4d}
.orbit-self,.orbit-person{position:absolute;transform:translate(-50%,-50%);display:grid;place-items:center;line-height:1;border-radius:100%;font-size:11px;font-weight:750}
.orbit-self{left:50%;top:50%;height:33px;width:33px;background:#14251e;border:1px solid #d1f1c4;color:#e2fadb}
.orbit-person{width:30px;height:30px;border:1px solid #d0f7d0;background:#cbf9b3;color:#163d2d;box-shadow:0 2px 10px #061c274d;transition:scale .16s}
.orbit-person[data-route=intro]{background:#9edbd1;border-color:#bcfff0}
.orbit-person:hover,.orbit-person:focus-visible{scale:1.07;outline:2px solid white;outline-offset:2px}
.reach-map h2{font-size:22px;color:#f1ffeb;margin-bottom:7px}
.map-key{display:flex;align-items:center;gap:7px;margin:6px 0;font-size:12px;color:#d5eadc}.map-key i{width:9px;height:9px;background:#cbf9b3;border-radius:100%}.map-key[data-route=intro] i{background:#9edbd1}
.reach-map .map-missing{color:#c0d1c8;font-size:11px;margin-top:9px}
@media(max-width:420px){.reach-map{grid-template-columns:160px minmax(0,1fr);gap:0;padding:6px 11px 6px 0}.orbits{transform:scale(.88);transform-origin:45% 50%;margin-left:-3px}.reach-map h2{font-size:19px}}
@media(max-width:315px){.reach-map{grid-template-columns:1fr}.reach-map section{padding:0 14px 10px}}
@media(prefers-reduced-motion:reduce){.orbit-person{transition:none}}
</style>
</head>
<body>
<main id="gravity">
  <header>
    <p class="brand"><span class="brand-mark" aria-hidden="true"></span>Gravity</p>
    <button id="manage-watches" class="header-action" type="button" disabled>Watch updates</button>
    <h1>Network brief</h1>
    <p class="lede">See what changed and who can help you reach someone.</p>
  </header>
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
  <form class="search" id="search">
    <input type="search" aria-label="Find a person" id="person-search" placeholder="Name or LinkedIn URL" maxlength="300">
    <button class="primary" type="submit" id="find-person" disabled>Find person</button>
  </form>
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
    if (currentArgs.person && typeof args.draft_text === "string") currentArgs.draft_text = args.draft_text;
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
    delete currentArgs.draft_text;
    delete lastArgs.draft_text;
    const errorText = result?.content?.find((item) => item.type === "text")?.text ?? "";
    const requiresSignIn = /sign in|unauthorized|invalid.token|401|403/i.test(errorText);
    showError(requiresSignIn ? "Reconnect Gravity in ChatGPT, then retry." : "Gravity could not load this view. Try again.", true);
    return;
  }
  if (currentArgs.connected_mail && data.view !== "connected_mail") {
    delete currentArgs.draft_text;
    delete lastArgs.draft_text;
    showError("This Gravity connection could not return your email network. Check again after updating the connection.", true);
    return;
  }
  current = data.view === "person" && typeof data.draftText === "string" ? { ...data } : data;
  if ([7, 30, 90].includes(data.window)) currentArgs = { ...currentArgs, window: data.window };
  if (data.view === "person" && typeof data.draftText === "string") {
    currentArgs = { ...currentArgs, person: data.person.id, draft_text: data.draftText };
  }
  if (data.view === "connected_mail") {
    currentArgs = { window: currentArgs.window, connected_mail: true };
    lastArgs = currentArgs;
  }
  syncControls();
  render();
  // The user-provided text is a one-time editor seed. Refresh and later
  // renders must read the stored draft rather than reapplying the old seed.
  if (current?.view === "person") delete current.draftText;
  delete currentArgs.draft_text;
  lastArgs = currentArgs;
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

function renderRow(person) {
  const card = text("article", null, "card");
  const head = text("div", null, "card-head");
  const identity = text("div", null, "card-main");
  identity.append(text("h3", person.name, "identity"), text("p", [person.title, person.company].filter(Boolean).join(" · "), "sub"));
  head.append(identity);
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
      route.append(text("b", "Direct"), text("span", "· " + person.route.label));
    } else {
      route.append(text("b", "Via " + person.route.who), text("span", "· " + person.route.label));
    }
    card.append(route);
  }
  person.signals.forEach((signal) => appendSignal(card, signal));
  appendMove(card, person.move);
  const foot = text("div", null, "card-foot");
  const subject = { id: person.personId, prospectId: person.prospectId };
  if (person.personId) foot.append(button("View routes", () => load({ window: current.window, person: person.personId })));
  if ((subject.id || subject.prospectId) && !["already_asked","keep_warming","review_public_signal","review_route"].includes(person.move.kind)) {
    foot.append(draftAction("Draft in ChatGPT", "approach", subject));
  }
  if (subject.id || subject.prospectId) {
    if (canDraftCall(person.move, person.signals)) foot.append(draftAction("Draft call opener", "call", subject));
    if (hasPublicSignal(person.signals)) foot.append(draftAction("Draft a post", "post", subject));
  }
  if (foot.childElementCount) card.append(foot);
  return card;
}

function introDraftComposer(person, getRoute, lockRoutes, kind = "intro", initialText = "") {
  const direct = kind === "direct";
  const labelText = direct ? "Direct message" : "Intro draft";
  const section = text("section", null, "intro-draft");
  section.setAttribute("aria-label", direct ? "Direct message draft" : "Introduction draft");
  section.hidden = true;
  let previewRequest = null;
  let draftText = initialText;

  const launch = button(direct ? "Draft direct message" : "Draft intro ask", () => begin(Boolean(draftText)), "primary");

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
        lockRoutes(false);
        actions(...(draftText ? [] : [fallback(route)]), button("Refresh draft", () => begin(Boolean(draftText))), cancel());
        return;
      }
      if (!keepText) draftText = result.text;
      edit(result, keepText ? "Gravity rechecked the relationship. Review your text again before saving." : "");
    } catch {
      if (disposed || !section.isConnected || previewRequest !== read.id) return;
      previewRequest = null;
      show("Gravity draft unavailable", "This connection could not preview a draft. You can still draft in chat.", true);
      lockRoutes(false);
      actions(...(draftText ? [] : [fallback(route)]), button("Refresh draft", () => begin(Boolean(draftText))), cancel());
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
        actions(button("Reopen saved draft", () => begin(false)));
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

  return { launch, section, begin };
}

function renderPerson(result) {
  const person = result.person;
  const card = text("article", null, "card");
  card.append(text("h2", person.name, "identity"), text("p", [person.title, person.company].filter(Boolean).join(" · "), "sub"));
  if (person.direct) {
    const route = text("div", null, "route");
    route.append(text("b", "1 step"), text("span", "You → " + person.name), text("span", "· " + person.direct.label));
    card.append(route);
    if (person.direct.evidence?.length) card.append(text("p", person.direct.evidence.join(" · "), "evidence"));
  }
  if (!person.direct && !person.paths.length) card.append(text("p", "No visible relationship route.", "reason"));
  let selected = person.paths.find((path) => path.ask.ok);
  const foot = text("div", null, "card-foot");
  const subject = { id: person.id };
  const routeInputs = [];
  let intro;
  let direct;
  const lockDrafts = (source) => (locked) => {
    for (const { input, available } of routeInputs) input.disabled = locked || !available;
    if (source !== "intro" && intro) intro.launch.disabled = locked;
    if (source !== "direct" && direct) direct.launch.disabled = locked;
  };
  intro = selected && introDraftComposer(person, () => selected, lockDrafts("intro"));
  direct = person.direct && introDraftComposer(person, () => null, lockDrafts("direct"), "direct", result.draftText ?? "");
  if (person.paths.length) {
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
      name.append(radio, text("span", path.who + " · 2 steps"));
      const legs = text("div", null, "legs");
      legs.append(text("span", "You"), "→", text("span", path.toIntroducer.label, "leg"), text("span", path.who), "→",
        text("span", path.toTarget.label, "leg"), text("span", person.name));
      option.append(name, legs);
      const evidence = [...new Set([...path.toIntroducer.evidence, ...path.toTarget.evidence])].slice(0, 4);
      if (evidence.length) option.append(text("p", evidence.join(" · "), "evidence"));
      if (!path.ask.ok) option.append(text("p", path.ask.instead ?? path.ask.why, "evidence"));
      card.append(option);
    }
  }
  result.signals.forEach((signal) => appendSignal(card, signal));
  appendMove(card, person.move);
  if (direct) foot.append(direct.launch);
  if (intro) foot.append(intro.launch);
  else if (!direct && ["message_direct","reconnect_first","warm_message"].includes(person.move.kind)) foot.append(draftAction("Draft in ChatGPT", "approach", subject));
  if (canDraftCall(person.move, result.signals)) foot.append(draftAction("Draft call opener", "call", subject));
  if (hasPublicSignal(result.signals)) foot.append(draftAction("Draft a post", "post", subject));
  if (foot.childElementCount) card.append(foot);
  if (direct) card.append(direct.section);
  if (intro) card.append(intro.section);
  if (typeof result.draftText === "string" && !direct) {
    card.append(text("p", "This person has no direct relationship available for this message. Choose a verified direct contact to review and save it.", "notice"));
  }
  content.append(card);
  if (typeof result.draftText === "string" && direct) void direct.begin(true);
}


function renderReachMap(people) {
  const reachable = people.filter((p) => p.personId && p.route);
  if (!reachable.length) return;
  const widget = text("div", null, "reach-map");
  const orbits = text("div", null, "orbits");
  orbits.setAttribute("role","group");
  orbits.setAttribute("aria-label","Network distance. Choose a person to see the path.");
  orbits.append(text("span", "You", "orbit-self"));
  const key = text("section");
  key.append(text("h2", "Your reach"));
  for (const kind of ["direct","intro"]) {
    const group = reachable.filter((p) => p.route.kind === kind);
    const radius = kind === "direct" ? 38 : 72;
    const legend = text("p", null, "map-key");
    legend.dataset.route = kind;
    legend.append(text("i"), group.length + (kind === "direct" ? " direct" : " via an intro"));
    key.append(legend);
    group.forEach((p, index) => {
      const nameParts = p.name.trim().split(/\s+/u);
      const initials = [nameParts[0], ...(nameParts.length > 1 ? [nameParts.at(-1)] : [])].map((part) => Array.from(part)[0]).join("");
      const node = button(initials, () => load({ window: current.window, person: p.personId }), "orbit-person");
      const angle = (2 * Math.PI * index / group.length) + (kind === "direct" ? -1.1 : .55);
      node.style.left = (89 + radius * Math.cos(angle)) + "px";
      node.style.top = (89 + radius * Math.sin(angle)) + "px";
      node.dataset.route = kind;
      node.title = p.name + (kind === "direct" ? " · direct" : " · via " + p.route.who);
      node.setAttribute("aria-label", node.title + ". View relationship.");
      orbits.append(node);
    });
  }
  const unknown = people.length - reachable.length;
  if (unknown) key.append(text("p", unknown + " with no confirmed path in this brief", "map-missing"));
  widget.append(orbits, key);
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
    content.append(text("p", current.note, "empty"));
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
