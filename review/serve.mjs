import { gravityCheckout } from './gravity-root.mjs';
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const gravityRoot = gravityCheckout();
const source = gravityRoot
  ? resolve(gravityRoot, 'lib/mcp/network-brief-panel.ts')
  : resolve(here, '../server/network-brief-panel.ts');
const starter = resolve(here, '../server/start-panel.ts');
let demo;
let port = Number(process.env.PORT ?? 4317);
const files = new Map([
  ['/', ['index.html', 'text/html']],
  ['/review.js', ['review.js', 'application/javascript']],
  ['/fixtures.js', ['fixtures.js', 'application/javascript']],
  ['/review.css', ['review.css', 'text/css']],
]);
const server = createServer(async (req, res) => {
  const fail = (status, message) => { res.writeHead(status, { 'Content-Type': 'text/plain' }); res.end(message); };
  if (req.headers.host !== '127.0.0.1:' + port && req.headers.host !== 'localhost:' + port) return fail(403, 'Local requests only.');
  try {
    if (req.url === '/mcp' || req.url === '/mcp-sandbox') {
      if (!gravityRoot) return fail(404, 'This local demo uses fictional scenes. Set GRAVITY_REPO to run SDK integration tests.');
      if (req.method !== 'POST') return fail(405, 'Use MCP Streamable HTTP POST.');
      if (req.headers.origin && req.headers.origin !== 'http://' + req.headers.host) return fail(403, 'Use the local review origin.');
      if (!(req.headers['content-type'] || '').startsWith('application/json')) return fail(415, 'Use application/json.');
      const chunks = [];
      let length = 0;
      for await (const chunk of req) {
        length += chunk.length;
        if (length > 65536) return fail(413, 'Request too large.');
        chunks.push(chunk);
      }
      const body = Buffer.concat(chunks).toString();
      let rpc;
      try { rpc = JSON.parse(body); } catch { return fail(400, 'Invalid JSON.'); }
      if (!rpc || rpc.jsonrpc !== '2.0' || typeof rpc.method !== 'string') return fail(400, 'Expected one JSON-RPC request.');
      demo ||= import('./demo-mcp.mjs').then(m => m.openDemo(gravityRoot));
      const request = new Request('http://' + req.headers.host + '/mcp', { method: 'POST', headers: {
        accept: req.headers.accept || 'application/json, text/event-stream', 'content-type': 'application/json',
        ...(req.headers['mcp-protocol-version'] ? { 'mcp-protocol-version': req.headers['mcp-protocol-version'] } : {})
      }, body });
      const response = await (await demo).respond(request, rpc, req.url === '/mcp-sandbox');
      res.writeHead(response.status, Object.fromEntries(response.headers));
      res.end(await response.text());
      return;
    }
    if (req.method !== 'GET') return fail(405, 'Use GET.');
    if (['/panel', '/panel.json', '/starter.json'].includes(req.url)) {
      const isStarter = req.url === '/starter.json';
      const path = isStarter ? starter : source;
      const stamp = (await stat(path)).mtimeMs;
      const moduleURL = pathToFileURL(path);
      moduleURL.searchParams.set('version', String(stamp));
      const resource = await import(moduleURL.href);
      const html = isStarter ? resource.START_PANEL : resource.NETWORK_BRIEF_HTML;
      if (typeof html !== 'string') throw Error('Missing panel HTML');
      const revision = createHash('sha256').update(html).digest('hex').slice(0, 12);
      res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify({ revision, html, hasGravityServer: Boolean(gravityRoot) }));
      return;
    }
    const entry = files.get(req.url);
    if (!entry) return fail(404, 'Unknown review resource.');
    res.writeHead(200, { 'Content-Type': entry[1] + ';charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(await readFile(resolve(here, entry[0])));
  } catch (error) {
    if (!res.headersSent) fail(500, gravityRoot ? 'Cannot load the integrated Gravity checkout. Check GRAVITY_REPO.' : 'Cannot load the packaged Gravity panel. Use Node 22.18 or later.');
    else res.end();
    console.error(error.message);
  }
});
server.listen(port, '127.0.0.1', () => {
  port = server.address().port;
  console.log('Gravity review at http://127.0.0.1:' + port);
});
