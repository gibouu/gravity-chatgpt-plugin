import { toolResult, searchResult, createDraftFixture } from './fixtures.js';

const fixtureDraft = createDraftFixture();
const $ = id => document.getElementById(id);
const base = new URL('./', location.href);
const storageKey = 'gravity.panel.review.v1' + (base.pathname === '/' ? '' : base.pathname);
let state;
try { state = JSON.parse(localStorage.getItem(storageKey)) || {}; } catch { state = {}; }
state.revisions ||= {};
state.screens ||= {};
state.notes ||= [];
const scenes = { brief: {}, email: { connected_mail: true }, person: { person: 'demo-casey' }, choices: { person: 'Casey' }, empty: { person: 'Unknown' } };
let frame, revision, screen = '', route, args, result;
let currentConversation;
const activeRevisions = {};
const panelKind = () => $('scene').value === 'starter' ? 'starter' : 'network';
let generation = 0;
let nextId = 0, handshake, protocol = '2025-11-25';
const liveScenes = { brief: {}, email: scenes.email, person: { person: 'James Okafor' }, choices: { person: 'Ledgerline' }, empty: { person: 'Nobody Example Missing' } };
function selectedArgs() {
  return ($('provider').value === 'fixtures' ? scenes : liveScenes)[$('scene').value] || {};
}
async function rpc(method, params, notifyOnly = false) {
  const headers = { 'content-type': 'application/json', accept: 'application/json, text/event-stream', 'mcp-protocol-version': protocol };
  const payload = { jsonrpc: '2.0', method, params };
  if (!notifyOnly) payload.id = ++nextId;
  const endpoint = $('provider').value === 'sandbox' ? '/mcp-sandbox' : '/mcp';
  const response = await fetch(endpoint, { method: 'POST', headers, body: JSON.stringify(payload) });
  if (!response.ok) throw Error('Gravity demo returned HTTP ' + response.status);
  if (notifyOnly) return;
  const data = await response.json();
  if (data.error) throw Error(data.error.message);
  return data.result;
}
async function readBrief(input) {
  if ($('provider').value === 'fixtures') return toolResult(input);
  handshake ||= (async () => {
    const initialized = await rpc('initialize', { protocolVersion: protocol, capabilities: {}, clientInfo: {name: 'gravity-panel-review', version: '1.0.0'} });
    protocol = initialized.protocolVersion;
    await rpc('notifications/initialized', {}, true);
  })().catch(error => { handshake = undefined; throw error; });
  await handshake;
  return rpc('tools/call', { name: 'network_brief', arguments: input });
}
function recordRead(nextArgs, data) {
  args = nextArgs;
  result = data;
  route = $('provider').value + '/' + (data?.structuredContent?.view || 'error') + '/' + (args.person || 'network') + '/' + (args.window || 30);
}
const pending = new Map();

function save() {
  try { localStorage.setItem(storageKey, JSON.stringify(state)); }
  catch { $('status').textContent = 'Browser storage is full or unavailable. Keep this page open to retain these notes.'; }
}
function option(value, label) {
  const item = document.createElement('option');
  item.value = value;
  item.textContent = label;
  return item;
}
function showRevisions() {
  const kind = panelKind();
  const choices = Object.values(state.revisions).filter(item => (item.kind || 'network') === kind).reverse();
  $('revision').replaceChildren(...choices.map(item => option(item.revision,
    item.revision + (item.revision === activeRevisions[kind] ? ' · Current' : ''))));
  $('revision').value = revision;
}
function showConversation(turn) {
  currentConversation = turn;
  $('conversation').hidden = !turn;
  $('request').textContent = turn ? 'You: ' + turn.request : '';
  $('answer').textContent = turn ? 'Gravity: ' + turn.answer : '';
}
function screens() {
  $('history').replaceChildren(option('', 'Live preview'));
  for (const entry of Object.values(state.screens).reverse()) {
    if (entry.revision === revision) $('history').append(option(entry.id, entry.route + ' · ' + new Date(entry.time).toLocaleTimeString()));
  }
  $('history').value = screen;
}
function setFixture(nextArgs) {
  args = nextArgs;
  result = null;
  route = '';
}
function snapshotHTML() {
  const root = frame?.contentDocument?.documentElement;
  if (!root?.querySelector('body') || !frame.dataset.ready) return '';
  const copy = root.cloneNode(true);
  const controls = root.querySelectorAll('input');
  copy.querySelectorAll('input').forEach((field, i) => {
    if (field.type === 'radio' || field.type === 'checkbox') field.toggleAttribute('checked', controls[i].checked);
    else field.setAttribute('value', controls[i].value);
  });
  const textareas = root.querySelectorAll('textarea');
  copy.querySelectorAll('textarea').forEach((field, i) => { field.textContent = textareas[i].value; });
  for (const el of copy.querySelectorAll('script,[data-review-pins]')) el.remove();
  for (const el of copy.querySelectorAll('*')) {
    for (const attr of Array.from(el.attributes)) if (attr.name.startsWith('on')) el.removeAttribute(attr.name);
  }
  return '<!doctype html>' + copy.outerHTML;
}
function capture() {
  if (screen) return screen;
  const html = snapshotHTML();
  if (!html) return '';
  const existing = Object.values(state.screens).find(s => s.revision === revision && s.html === html && s.route === route);
  if (existing) return existing.id;
  const id = crypto.randomUUID();
  state.screens[id] = { id, revision, route, html, conversation: currentConversation, time: Date.now() };
  save();
  screens();
  return id;
}
function anchor(target) {
  const parts = [];
  let el = target;
  while (el && el.tagName !== 'HTML') {
    if (el.id) { parts.unshift('#' + CSS.escape(el.id)); break; }
    const siblings = [...(el.parentElement?.children || [])].filter(s => s.tagName === el.tagName);
    parts.unshift(el.tagName.toLowerCase() + ':nth-of-type(' + (siblings.indexOf(el) + 1) + ')');
    el = el.parentElement;
  }
  return parts.join(' > ');
}
function relevantNotes(snapshot = screen) {
  return state.notes.filter(n => n.revision === revision && (snapshot ? n.screen === snapshot : n.screen === latestSnapshotForLive()));
}
function latestSnapshotForLive() {
  if (screen) return screen;
  return frame?.dataset.snapshot || '';
}
function noteList(focus) {
  const list = $('notes'); list.replaceChildren();
  for (const note of relevantNotes()) {
    const wrap = document.createElement('label'); wrap.className = 'note';
    const where = document.createElement('small'); where.textContent = note.route + ' · ' + note.x + ', ' + note.y;
    const field = document.createElement('textarea');
    field.value = note.text;
    field.setAttribute('aria-label', 'Review note');
    field.addEventListener('input', () => { note.text = field.value; save(); });
    wrap.append(where, field); list.append(wrap);
    if (focus === note.id) field.focus();
  }
}
function pins() {
  const doc = frame.contentDocument;
  doc?.querySelector('[data-review-pins]')?.remove();
  if (!doc?.body) return;
  const layer = doc.createElement('div');
  layer.dataset.reviewPins = '';
  // A note taken on a wider screen keeps its coordinates without widening the panel.
  layer.style.cssText = 'position:absolute;inset:0;overflow-x:clip;pointer-events:none;';
  for (const n of relevantNotes()) {
    const marker = doc.createElement('button');
    marker.type = 'button';
    marker.dataset.reviewPin = n.id;
    marker.textContent = String(state.notes.indexOf(n) + 1);
    marker.setAttribute('aria-label', 'Open review note ' + marker.textContent);
    marker.style.cssText = 'position:absolute;z-index:99999;min-width:19px;height:19px;padding:0 3px;border:1px solid white;border-radius:50%;background:#913b13;color:white;font:600 11px/16px system-ui;box-shadow:0 0 0 1px #913b13;left:' + n.x + 'px;top:' + n.y + 'px;';
    marker.style.pointerEvents = 'auto';
    marker.style.minHeight = '19px';
    marker.onclick = () => noteList(n.id);
    layer.append(marker);
  }
  doc.body.append(layer);
}
function attachNotes() {
  const doc = frame.contentDocument;
  const section = doc.getElementById('gravity') || doc.querySelector('main');
  if (!screen && panelKind() === 'starter') doc.addEventListener('click', event => {
    if (event.target.closest('#new-search')) {
      capture();
      route = 'fixtures/starter';
      showConversation();
      delete frame.dataset.snapshot;
    }
  },true);
  if (section && !screen) {
    const targetFrame = frame;
    new MutationObserver(() => {
      if (frame !== targetFrame || screen || !state.notes.length) return;
      const html = snapshotHTML();
      const item = Object.values(state.screens).find(s => s.route === route && s.revision === revision && s.html === html);
      if ((frame.dataset.snapshot || '') === (item?.id || '')) return;
      frame.dataset.snapshot = item?.id || '';
      noteList(); pins();
    }).observe(section, { childList: true, attributes: true, subtree: true });
  }
  doc.addEventListener('contextmenu', e => {
    e.preventDefault();
    const id = crypto.randomUUID();
    const snapshot = capture();
    if (!snapshot) return;
    frame.dataset.snapshot = snapshot;
    state.notes.push({ id, revision, route, screen: snapshot, element: anchor(e.target), x: Math.round(e.pageX), y: Math.round(e.pageY), text: '', time: Date.now() });
    save(); noteList(id); pins();
  });
}
function mount(snapshot = '') {
  generation++;
  for (const timer of pending.values()) clearTimeout(timer);
  pending.clear();
  screen = snapshot;
  $('status').textContent = '';
  const archived = state.screens[screen];
  if (archived) route = archived.route;
  else if (panelKind() === 'starter') route = 'fixtures/starter';
  showConversation(archived?.conversation);
  frame = document.createElement('iframe');
  frame.title = archived ? 'Saved Gravity panel' : panelKind() === 'starter' ? 'Get started with Gravity' : 'Gravity network panel';
  frame.classList.toggle('starter', panelKind() === 'starter');
  const current = frame;
  frame.addEventListener('load', () => {
    if (current !== frame || !frame.contentDocument?.body) return;
    attachNotes();
    if (archived) {
      frame.dataset.ready = 'true';
      frame.dataset.snapshot = screen;
      if (panelKind() === 'starter') frame.style.height = Math.min(960,Math.max(180,frame.contentDocument.querySelector('main').offsetHeight + 8)) + 'px';
      // Archived panel content is for visual comparison only.
      frame.contentDocument.addEventListener('click', e => { if (!e.target.closest('[data-review-pin]')) e.preventDefault(); }, true);
      pins();
    }
  });
  frame.srcdoc = archived?.html ?? state.revisions[revision].html;
  $('mount').replaceChildren(frame);
  screens(); noteList();
}
function send(data) {
  frame.contentWindow.postMessage({ jsonrpc: '2.0', ...data }, location.origin);
}
function notify() { send({ method: 'ui/notifications/tool-result', params: result }); }
window.addEventListener('message', async e => {
  if (e.source !== frame?.contentWindow || e.origin !== location.origin || screen) return;
  const msg = e.data;
  if (!msg || msg.jsonrpc !== '2.0') return;
  const reply = payload => send({ id: msg.id, result: payload });
  if (msg.method === 'ui/initialize') {
    reply({ protocolVersion: msg.params?.protocolVersion || '2026-01-26', hostInfo: { name: 'Gravity local review', version: '1.0.0' }, hostCapabilities: { serverTools: {}, openLinks: {}, message: {} }, hostContext: { theme: 'light' } });
  } else if (msg.method === 'ui/notifications/initialized') {
    if (panelKind() === 'starter') { frame.dataset.ready = 'true'; return; }
    const ticket = generation;
    send({method:'ui/notifications/tool-input',params:{arguments:args}});
    let data;
    try { data = await readBrief(args); }
    catch { data = { isError:true, content:[{ type: 'text', text: 'Cannot load the local Gravity demo. Retry the read.' }] }; }
    if (ticket !== generation) return;
    recordRead(args, data);
    frame.dataset.ready = 'true';
    notify();
  } else if (msg.method === 'ui/notifications/size-changed' && panelKind() === 'starter') {
    const height = Number(msg.params?.height);
    if (Number.isFinite(height)) frame.style.height = Math.min(960, Math.max(180,height + 8)) + 'px';
  } else if (msg.method === 'tools/call' && msg.params?.name === 'search_people' && panelKind() === 'starter') {
    const {company,role} = msg.params.arguments;
    const mode = $('mode').value;
    $('mode').value = 'normal';
    if (mode === 'fail') { reply({isError:true,content:[{type:'text',text:'The sample search could not finish.'}]}); return; }
    capture();
    route = 'fixtures/starter/search/' + [company,role].map(encodeURIComponent).join('/');
    showConversation();
    delete frame.dataset.snapshot;
    reply(searchResult({company,role}));
  } else if (msg.method === 'tools/call' && msg.params?.name === 'network_brief') {
    capture();
    const mode = $('mode').value;
    $('mode').value = 'normal';
    const ticket = generation;
    const timer = setTimeout(async () => {
      if (ticket !== generation || !pending.has(msg.id)) return;
      if (mode === 'fail') {
        reply({ isError: true, content: [{ type: 'text', text: 'Gravity could not load the network brief. Try again.' }] });
      } else {
        const nextArgs = msg.params.arguments || {};
        let data;
        try { data = await readBrief(nextArgs); }
        catch { data = { isError:true, content:[{ type:'text', text:'Cannot load the local Gravity demo. Retry the read.' }] }; }
        if (ticket !== generation || !pending.has(msg.id)) return;
        recordRead(nextArgs, data);
        delete frame.dataset.snapshot;
        reply(result);
      }
      pending.delete(msg.id); noteList(); pins();
    }, mode === 'slow' ? 1800 : 15);
    pending.set(msg.id, timer);
  } else if (msg.method === 'tools/call' && ['preview_outreach_draft', 'save_outreach_draft'].includes(msg.params?.name)) {
    const ticket = generation;
    const { name, arguments: input } = msg.params;
    const mode = $('mode').value;
    if (name === 'save_outreach_draft') $('mode').value = 'normal';
    try {
      const response = $('provider').value === 'fixtures'
        ? fixtureDraft(name, input, mode)
        : await rpc('tools/call', msg.params);
      if (ticket === generation) reply(response);
    } catch (error) {
      if (ticket === generation) send({ id:msg.id, error:{code:-32602, message:error.message} });
    }
  } else if (msg.method === 'notifications/cancelled') {
    clearTimeout(pending.get(msg.params.requestId)); pending.delete(msg.params.requestId);
  } else if (msg.method === 'ui/message' || msg.method === 'ui/open-link') {
    if (msg.method === 'ui/message' && panelKind() === 'starter') {
      const mode = $('mode').value;
      $('mode').value = 'normal';
      if (mode === 'decline') { reply({ isError: true }); return; }
      if (mode === 'fail') {
        send({ id:msg.id, error:{ code:-32000, message:'Mock host declined the message.' } });
        return;
      }
      capture();
      const request = (msg.params.content || []).map(x => x.text || '').join(' ');
      if (request.includes('connected_mail')) {
        reply({});
        $('scene').value = 'email';
        sceneChanged();
        return;
      }
      if (request.includes('name or LinkedIn URL')) {
        reply({});
        $('scene').value = 'brief';
        sceneChanged();
        return;
      }
      if (request === 'Who do I know in sales at Stripe?' || request.includes('Gravity search_people with')) {
        let query = {company:'Stripe',role:'Sales'};
        if (request.includes('Gravity search_people with')) {
          try { query = JSON.parse(request.slice(request.indexOf('{'),request.lastIndexOf('}')+1)); } catch {}
        }
        reply({});
        route = 'fixtures/starter/search/' + [query.company,query.role].map(encodeURIComponent).join('/');
        send({method:'ui/notifications/tool-result',params:searchResult(query)});
        showConversation({request,answer:'These results use the fictional people in the review sample.'});
        return;
      }
      const history = request.includes('six months');
      route = 'fixtures/starter/' + (history ? 'history' : 'draft');
      showConversation({ request, answer: history
        ? 'The fictional six-month sample contains one work contact. Simon Park at Paper Kite appears on a September 17 calendar entry. Check the meeting notes for a next step. You can also ask to look back two years.'
        : 'Who would you like to reach, and what would you like to ask them?' });
      delete frame.dataset.snapshot;
      reply({});
      return;
    }
    $('status').textContent = msg.method === 'ui/message' ? 'Draft request in mock chat: ' + (msg.params.content || []).map(x => x.text || '').join(' ') : 'Source selected: ' + msg.params.url;
    reply({});
  } else if (msg.id !== undefined) {
    send({ id: msg.id, error: { code: -32601, message: 'Unsupported review action' } });
  }
});
function sceneChanged() {
  handshake = undefined;
  capture();
  revision = activeRevisions[panelKind()];
  showRevisions();
  for (const item of $('mode').options) {
    item.hidden = panelKind() === 'starter' ? !['normal', 'fail', 'decline'].includes(item.value) : item.value === 'decline';
  }
  $('mode').value = 'normal';
  $('data-source').hidden = panelKind() === 'starter' || $('provider').options.length === 1;
  setFixture(selectedArgs());
  mount();
}
$('provider').onchange = $('scene').onchange = sceneChanged;
$('revision').onchange = () => { capture(); revision = $('revision').value; setFixture(selectedArgs()); mount(); };
$('history').onchange = () => {
  const requested = $('history').value;
  capture();
  if (!requested) setFixture(selectedArgs());
  mount(requested);
};
try {
  const [current, starter] = await Promise.all(['panel.json', 'starter.json'].map(async path => {
    const response = await fetch(new URL(path, base));
    if (!response.ok) throw Error(await response.text());
    return response.json();
  }));
  if (current.hasGravityServer) {
    $('provider').prepend(option('mcp', 'Gravity demo'), option('sandbox', 'Draft sandbox'));
    $('provider').value = 'mcp';
    $('data-source').hidden = false;
  }
  for (const [kind, resource] of Object.entries({ network: current, starter })) {
    state.revisions[resource.revision] ||= { ...resource, kind, time: Date.now() };
    activeRevisions[kind] = resource.revision;
  }
  save();
  const requestedScene = new URLSearchParams(location.search).get('scene');
  if (requestedScene && [...$('scene').options].some(item => item.value === requestedScene)) $('scene').value = requestedScene;
  sceneChanged();
} catch (error) { $('status').textContent = error.message; }
