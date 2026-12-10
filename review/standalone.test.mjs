import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { createDraftFixture, toolResult } from './fixtures.js';

test('serves the public panel on loopback using only Node and local files', {timeout: 10000}, async t => {
  const child = spawn(process.execPath, [fileURLToPath(new URL('./serve.mjs', import.meta.url))], {
    env: { ...process.env, GRAVITY_REPO: '', PORT: '0' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  t.after(async () => {
    if (child.exitCode === null && child.signalCode === null) {
      const done = once(child, 'exit');
      child.kill();
      await done;
    }
  });
  const url = await new Promise((resolve, reject) => {
    child.once('error', reject);
    child.once('exit', code => reject(Error('Review server exited with code ' + code)));
    child.stdout.on('data', text => {
      const match = text.toString().match(/http:\/\/127\.0\.0\.1:\d+/);
      if (match) resolve(match[0]);
    });
  });
  const page = await fetch(url);
  assert.equal(page.status, 200);
  assert.match(await page.text(), /Fictional data/);
  const panelResponse = await fetch(url + '/panel');
  assert.equal(panelResponse.status, 200);
  const panel = await panelResponse.json();
  assert.equal(panel.hasGravityServer, false);
  assert.match(panel.html, /ui\/initialize/);
  assert.match(panel.html, /network_brief/);
  assert.match(panel.revision, /^[0-9a-f]{12}$/);
  const starterResponse = await fetch(url + '/starter.json');
  assert.equal(starterResponse.status, 200);
  const starter = await starterResponse.json();
  assert.match(starter.html, /<main hidden/);
  assert.doesNotMatch(starter.html, /<form\b|<input\b|Ask in chat|New search/);
  assert.match(starter.html, /Person to review/);
  assert.notEqual(starter.revision, panel.revision);
  assert.equal((await fetch(url + '/mcp-sandbox', { method:'POST' })).status, 404);
});

test('fictional search and route choices use stable IDs', () => {
  assert.deepEqual(toolResult({connected_mail:true}).structuredContent, {
    view:'connected_mail', window:30, mail:{state:'not_connected',people:[]}
  });
  assert.equal(toolResult().structuredContent.view, 'brief');
  const choices = toolResult({person:'Casey'}).structuredContent;
  assert.equal(choices.people.length, 2);
  const person = toolResult({person:choices.people[0].id}).structuredContent.person;
  assert.equal(person.paths.length, 2);
  assert.equal(toolResult({person:'Missing contact'}).structuredContent.view, 'empty');
});

test('fictional draft requires exact approval and returns one receipt after a retry', () => {
  const call = createDraftFixture();
  const route = {person_id:'demo-casey', introducer_id:'demo-morgan'};
  const preview = () => call('preview_outreach_draft', route).structuredContent;
  const save = (payload, mode) => call('save_outreach_draft', payload, mode);
  const start = preview();
  assert.equal(start.recipient, 'Morgan Moss');
  const change = { ...route, text:'Hi Morgan, can you introduce me to Casey?', approved:false, version:start.version };
  assert.equal(save(change).structuredContent.outcome, 'unavailable');
  assert.deepEqual(preview(), start);
  change.approved = true;
  assert.equal(save(change, 'conflict').structuredContent.outcome, 'conflict');
  change.version = preview().version;
  assert.ok(save(change, 'lost').isError);
  const receipt = save(change).structuredContent;
  assert.equal(receipt.ask_id, 'fictional-draft-1');
  assert.equal(receipt.sent, false);
  assert.deepEqual(save(change).structuredContent, receipt);
});
