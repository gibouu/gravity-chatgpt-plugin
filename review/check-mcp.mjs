import { gravityCheckout } from './gravity-root.mjs';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const gravity = gravityCheckout();
if (!gravity) throw Error('Set GRAVITY_REPO to the integrated checkout before running SDK tests.');
const req = createRequire(resolve(gravity, 'package.json'));
const { Client } = req('@modelcontextprotocol/sdk/client/index.js');
const { StreamableHTTPClientTransport } = req('@modelcontextprotocol/sdk/client/streamableHttp.js');
const client = new Client({ name: 'gravity-local-check', version: '1.0.0' });
try {
  await client.connect(new StreamableHTTPClientTransport(new URL('http://127.0.0.1:' + (Number(process.env.PORT) || 4317) + '/mcp')));
  const { tools } = await client.listTools();
  assert.ok(tools.length >= 10 && tools.every(t => t.annotations?.readOnlyHint && !['add_fact','draft'].includes(t.name)));
  const panel = tools.find(t => t.name === 'network_brief');
  assert.ok(panel?._meta?.['openai/ui']?.entrypoints?.find(e => e.type === 'thread'));
  const resource = await client.readResource({ uri: panel._meta.ui.resourceUri });
  assert.match(resource.contents[0].mimeType, /mcp-app/);
  const brief = async args => (await client.callTool({ name: 'network_brief', arguments: args })).structuredContent;
  const first = await brief({ window: 30 });
  assert.equal(first.view, 'brief');
  assert.ok(first.people.length && first.people.some(p => p.signals.length));
  assert.deepEqual(await brief({ window: 30 }), first);
  const person = await brief({ person: 'James Okafor' });
  assert.equal(person.view, 'person');
  assert.ok(person.person.paths.length);
  const ambiguous = await brief({ person: 'Ledgerline' });
  assert.equal(ambiguous.view, 'choices');
  assert.equal((await brief({ person: 'Nobody Example Missing' })).view, 'empty');
  const matches = await client.callTool({ name: 'search_people_mentions', arguments: { query: 'Okafor' } });
  const link = matches.structuredContent.items[0];
  const details = await client.readResource({ uri: link.uri });
  assert.equal(JSON.parse(details.contents[0].text).name, 'James Okafor');
  await assert.rejects(client.callTool({ name: 'draft', arguments: { person: person.person.id, kind: 'intro' } }), /only runs read tools/);
  console.log('PASS MCP SDK connects via HTTP, discovers read tools and the thread resource, reads real computed signals and routes, handles empty and ambiguous input, repeats a read consistently, resolves a composer mention, and rejects a write.');
} finally { await client.close(); }
