// This public resource never receives mailbox records, credentials or identifiers.
export const START_PANEL = String.raw`<!doctype html><html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Get started with Gravity</title>
<style>
:root{color-scheme:light dark;font:15px/1.45 system-ui,sans-serif;color:light-dark(#1c2c25,#eaf5ef);background:transparent}
*{box-sizing:border-box}body{margin:0}main{max-width:700px;margin:auto;padding:clamp(18px,4vw,32px);border:1px solid light-dark(#d9e6de,#394b42);border-radius:20px;background:radial-gradient(ellipse at 96% 2%,light-dark(#ddf8e4,#1f4432),transparent 55%),light-dark(#fcfefb,#17221c)}
header{display:flex;align-items:center;gap:8px;font-weight:650}header i{width:18px;height:18px;border-radius:50%;border:4px solid #329461;box-shadow:inset 0 0 0 2px light-dark(#fff,#17221c);background:#81c796}
h1{margin:20px 0 14px;font-size:clamp(23px,5vw,32px);line-height:1.1;letter-spacing:-.045em}
.actions{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(215px,100%),1fr));gap:10px}
button{min-height:86px;text-align:left;color:inherit;cursor:pointer;font:inherit;padding:13px 15px;border-radius:13px;background:light-dark(#fff,#24332a);border:1px solid light-dark(#cbded2,#496051)}
button:hover{border-color:#45986c}button:focus-visible{outline:3px solid #4ca178;outline-offset:2px}button strong{display:block;font-size:16px;margin-bottom:3px}button span{font-size:13px;opacity:.82}button:disabled{opacity:.65;cursor:wait}
output{display:block;margin-top:12px;font-size:13px}output:empty{display:none}
</style></head><body><main><header><i aria-hidden="true"></i>Gravity</header>
<h1>Who do you want to reach?</h1><div class="actions">
<button type="button" data-choice="draft"><strong>Draft from this chat</strong><span>Use a person and a goal you choose to share.</span></button>
<button type="button" data-choice="history"><strong>Find a reconnect</strong><span>Use six months of activity from your linked Gravity account.</span></button>
<button type="button" data-choice="email"><strong>My email network</strong><span>Find people in the email source you authorized in Gravity.</span></button>
</div><output aria-live="polite"></output></main>
<script>
const prompts = {
  draft: "Help me draft a short outreach message from details I choose to share in this chat. Ask for my target and goal if they are missing.",
  history: "Show me people I could reconnect with from the last six months of available activity in my Gravity account.",
  email: "Show my email network in Gravity. Call Gravity's network_brief with connected_mail=true and display its interactive panel here. Use only live sources authorized in my Gravity account. If a provider connection is indispensable, show the Connect button in that panel. I’ll authorize the mailbox on the page it opens, return here, and choose Check again. Do not use another ChatGPT connector, demo fixtures, or imports."
};
const status = document.querySelector("output");
const buttons = Array.from(document.querySelectorAll("button"));
let origin = "*";
let ready = false;
let nextId = 1;
const pending = new Map();
function request(method, params) {
  return new Promise((resolve, reject) => {
    const id = nextId++;
    const timer = setTimeout(() => { pending.delete(id); reject(Error("Host unavailable")); }, 3500);
    pending.set(id, { resolve, reject, timer });
    window.parent.postMessage({ jsonrpc: "2.0", id, method, params }, origin);
  });
}
window.addEventListener("message", event => {
  if (event.source !== window.parent || (origin !== "*" && event.origin !== origin)) return;
  const data = event.data;
  if (!data || data.jsonrpc !== "2.0") return;
  const reply = pending.get(data.id);
  if (!reply || (!("result" in data) && !("error" in data))) return;
  if (origin === "*" && event.origin && event.origin !== "null") origin = event.origin;
  clearTimeout(reply.timer);
  pending.delete(data.id);
  if (data.error) reply.reject(Error("Host refused the request"));
  else reply.resolve(data.result);
});
if (window.parent !== window) {
  request("ui/initialize", { appInfo: { name: "Gravity", version: "0.3.0" }, appCapabilities: {}, protocolVersion: "2026-01-26" })
    .then(() => { ready = true; window.parent.postMessage({ jsonrpc: "2.0", method: "ui/notifications/initialized", params: {} }, origin); })
    .catch(() => {});
}
buttons.forEach(button => button.addEventListener("click", async () => {
  const prompt = prompts[button.dataset.choice];
  buttons.forEach(item => item.disabled = true);
  try {
    if (ready) {
      const result = await request("ui/message", { role: "user", content: [{ type: "text", text: prompt }] });
      if (result?.isError) throw Error("Host did not deliver the message");
    } else if (typeof window.openai?.sendFollowUpMessage === "function") {
      await window.openai.sendFollowUpMessage({ prompt });
    } else {
      throw Error("No chat host");
    }
    status.textContent = "Continue in the conversation.";
  } catch {
    status.textContent = "In the conversation, ask: “" + prompt + "”";
  } finally {
    buttons.forEach(item => item.disabled = false);
  }
}));
</script></body></html>`;
