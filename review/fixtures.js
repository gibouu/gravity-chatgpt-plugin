const signal = { kind: 'hook', text: 'Turning customer feedback into a weekly product decision', date: '2026-12-07', source: 'Field Notes Summit', url: 'https://example.org/field-notes-summit' };
const casey = { id: 'demo-casey', name: 'Casey Vale', title: 'Head of Growth', company: 'Northline Studio' };
const simon = { id: 'demo-simon', name: 'Simon Park', title: 'VP of Partnerships', company: 'Paper Kite' };
const move = { kind: 'ask_intro', title: 'Ask Rowan for an introduction', why: 'Rowan and Casey worked together on a launch this quarter.' };
const nextMove = { kind: 'message_direct', title: 'Reconnect directly', why: 'Your last shared project closed three months ago.' };
const path = { memberId: 'demo-rowan', who: 'Rowan Gray', via: 'teammate', label: 'good', toIntroducer: { label: 'strong', evidence: ['You work on the same team.'] }, toTarget: { label: 'good', evidence: ['They led a launch together.'] }, ask: { ok: true } };
const otherPath = { memberId: 'demo-morgan', who: 'Morgan Moss', via: 'teammate', label: 'good', toIntroducer: { label: 'good', evidence: ['You worked on the same product.'] }, toTarget: { label: 'good', evidence: ['Morgan and Casey served on a project team.'] }, ask: { ok: true } };
const people = [
  { personId: casey.id, prospectId: null, name: casey.name, title: casey.title, company: casey.company, direction: 'warmer', reason: 'Two recent exchanges with your teammate.', route: { kind: 'intro', who: path.who, label: path.label }, move, signals: [signal] },
  { personId: simon.id, prospectId: null, name: simon.name, title: simon.title, company: simon.company, direction: 'cooling', reason: 'Fewer exchanges this month.', route: { kind: 'direct', label: 'strong' }, move: nextMove, signals: [] },
];
export function searchResult({ company, role }) {
  const matches = (value, term) => value.toLowerCase().includes(term.trim().toLowerCase());
  const network = people.filter(person => company.trim() && role.trim()
    && matches(person.company, company) && matches(person.title, role)).map(person => ({
      personId:person.personId, name:person.name, title:person.title, company:person.company,
      route:person.route.kind, via:person.route.who, evidence:person.reason,
    }));
  return { structuredContent:{view:'search', company, role, network, outside:[],
    coverage:'The fictional sample includes Growth at Northline Studio and Partnerships at Paper Kite.'},
    content:[] };
}
export function toolResult({ window = 30, person, connected_mail = false, explore, company, role, band, offset = 0 } = {}) {
  let result;
  const query = String(person || '').trim().toLowerCase();
  if (connected_mail) {
    result = { view: 'connected_mail', window, mail: { state: 'not_connected', people: [] } };
  } else if (explore) {
    const rows = people.map(person => ({...person, roleGroup:person.personId === casey.id ? 'marketing' : 'partnerships'}));
    const visible = rows.filter(p => (!company || p.company === company) && (!role || p.roleGroup === role)
      && (!band || (['strong','good'].includes(p.route.label) ? 'warm' : p.route.label === 'light' ? 'cool' : 'unknown') === band));
    result = { view:'brief', explore:true, window, scope:{company,role,band}, total:visible.length,
      people:visible.slice(offset, offset + 60), nextOffset:null, notices:[], note:null,
      facets:{companies:rows.map(p => p.company), roles:rows.map(p => p.roleGroup)} };
  } else if (!query) {
    result = { view: 'brief', window, people, exploreAvailable: true, notices: [] };
  } else if (query === 'casey') {
    result = { view: 'choices', window, people: [casey, { id: 'demo-casey-r', name: 'Casey River', title: 'Founder', company: 'Brink' }] };
  } else if ([casey.id, casey.name.toLowerCase()].includes(query)) {
    result = { view: 'person', window, person: { ...casey, direct: null, paths: [path, otherPath], move }, signals: [signal] };
  } else if ([simon.id, simon.name.toLowerCase(), 'simon'].includes(query)) {
    result = { view: 'person', window, person: { ...simon, direct: { label: 'strong', evidence: ['You worked together.'] }, paths: [], move: nextMove }, signals: [] };
  } else if (query === 'demo-casey-r' || query === 'casey river') {
    result = { view: 'person', window, person: { id: 'demo-casey-r', name: 'Casey River', company: 'Brink', direct: null, paths: [], move: { kind: 'review_route', title: 'Check for a route', why: 'Gravity has no visible route.' } }, signals: [] };
  } else {
    result = { view: 'empty', window, note: 'No visible person found. Try a full name or LinkedIn URL.' };
  }
  return { content: [{ type: 'text', text: result.note || 'Fictional Gravity review data.' }], structuredContent: result };
}

// Ephemeral approvals for the UI-fixture mode. Replays return the original receipt.
export function createDraftFixture() {
  const saves = new Map();
  let version = 1;
  const response = structuredContent => ({ structuredContent, content: [] });
  return function call(name, input, mode) {
    const route = [path, otherPath].find(p => p.memberId === input.introducer_id);
    if (input.person_id !== casey.id || !route) return response({ outcome:'unavailable', message:'The test user cannot see that route.' });
    if (name === 'preview_outreach_draft') {
      return response({ outcome:'preview', person_id:casey.id, introducer_id:route.memberId, recipient:route.who, version:String(version), text:'Hi ' + route.who.split(' ')[0] + ', would you be comfortable introducing me to Casey about their work at Northline?' });
    }
    if (input.approved !== true || typeof input.text !== 'string' || !input.text.trim() || input.text.length > 4000) {
      return response({ outcome:'unavailable', message:'Approve the exact non-empty text before saving.' });
    }
    const key = JSON.stringify([input.person_id, input.introducer_id, input.text, input.version]);
    const previous = saves.get(key);
    if (previous) return response(previous);
    if (mode === 'conflict') version++;
    if (input.version !== String(version)) return response({ outcome:'conflict', message:'The route changed in this fictional workspace.' });
    const receipt = { outcome:'saved', ask_id:'fictional-draft-' + (saves.size + 1), sent:false };
    saves.set(key, receipt);
    version++;
    if (mode === 'lost') return { isError:true, content:[{type:'text', text:'Simulated lost save response.'}] };
    return response(receipt);
  };
}
