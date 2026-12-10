import { randomBytes } from 'node:crypto';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

// Keep this service independent of the app's sessions, OAuth tokens, and persisted demo store.
const reads = new Set(['who_knows', 'profile', 'timeline', 'find_buyers', 'hooks_for', 'where_to_sell', 'warming', 'news', 'network_brief', 'search_people_mentions']);
export async function openDemo(root) {
  const require = createRequire(join(root, 'package.json'));
  const viteURL = pathToFileURL(require.resolve('vite')).href;
  const { createServer } = await import(viteURL);
  const { WebStandardStreamableHTTPServerTransport } = require('@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js');
  const loader = await createServer({ root, configFile: false, envFile: false, appType: 'custom', logLevel: 'error',
    resolve: { alias: { '@': root } }, server: { middlewareMode: true, hmr: false, watch: null, ws: false } });
  const [{ gravityMcpServer }, { demoAccount, demoNetwork, demoReads }, { fixtureProspects }] = await Promise.all([
    loader.ssrLoadModule('/lib/mcp/server.ts'), loader.ssrLoadModule('/lib/network/demo.ts'), loader.ssrLoadModule('/data/fixtures.ts')
  ]);
  const day = new Date().toISOString().slice(0, 10);
  const prospects = fixtureProspects();
  const network = demoNetwork(prospects, day);
  const unavailable = () => { throw Error('This review uses read-only fictional data.'); };
  const ctx = {
    account: demoAccount(), today: day, db: { query: unavailable, tx: unavailable },
    prospects: async () => prospects,
    demo: { network: async () => network, saveAsk: unavailable,
      reads: list => demoReads(async () => network, list, day),
      sell: async () => ({ website: '', product: 'Sales planning', icp: 'VP Sales', tone: ['plain'], goal: 'Find relevant introductions', updatedAt: '' }) }
  };
  let sandboxReady;
  async function createSandbox() {
    const { PGlite } = require('@electric-sql/pglite');
    const [client, fixture, store] = await Promise.all([
      loader.ssrLoadModule('/lib/db/client.ts'), loader.ssrLoadModule('/lib/network/__tests__/trend-fixture.ts'), loader.ssrLoadModule('/lib/network/pg-store.ts')
    ]);
    const pg = new PGlite(); // Process memory only. Never use getDb() or any project environment.
    const db = client.pgliteDb(pg);
    await client.migrate(db, join(root, 'db/migrations'));
    const buyers = await fixture.seedFixture(db, day);
    const account = await store.getAccount(db, fixture.ID.sam);
    return {
      ctx: { db, today:day, account, prospects:async () => buyers },
      access: { versionKey: randomBytes(32).toString('hex'), recheck: async tx => Boolean(await store.getAccount(tx, fixture.ID.sam)) }
    };
  }
  return {
    async respond(request, rpc, useSandbox = false) {
      const allowed = new Set(reads);
      if (useSandbox) {
        allowed.add('preview_outreach_draft');
        allowed.add('save_outreach_draft');
      }
      if (rpc.method === 'tools/call' && !allowed.has(rpc.params?.name)) {
        return Response.json({ jsonrpc: '2.0', id: rpc.id ?? null, error: { code: -32602, message: 'The local demo only runs read tools.' } });
      }
      let context = ctx, access;
      if (useSandbox) {
        sandboxReady ||= createSandbox().catch(error => { sandboxReady = undefined; throw error; });
        const sandbox = await sandboxReady;
        context = sandbox.ctx;
        access = sandbox.access;
      }
      const server = gravityMcpServer(context, access);
      const transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
      await server.connect(transport);
      try {
        const response = await transport.handleRequest(request, { parsedBody: rpc });
        if (rpc.method === 'tools/list' && response.ok) {
          const data = await response.json();
          if (data.result?.tools) data.result.tools = data.result.tools.filter(t => allowed.has(t.name) && (t.annotations?.readOnlyHint === true || (useSandbox && t.name === 'save_outreach_draft')));
          return Response.json(data, { status: response.status, headers: response.headers });
        }
        return response;
      } finally { await server.close(); }
    }
  };
}
