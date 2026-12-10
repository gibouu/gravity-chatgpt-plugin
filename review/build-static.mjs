// Build the public fictional-data demo from the same panel used by the plugin.
import { createHash } from 'node:crypto';
import { copyFile, mkdir, readdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { NETWORK_BRIEF_HTML as html } from '../server/network-brief-panel.ts';
import { START_PANEL } from '../server/start-panel.ts';

const here = dirname(fileURLToPath(import.meta.url));
const target = resolve(process.argv[2] || resolve(here, '../dist/pages'));
const files = ['index.html', 'review.css', 'review.js', 'fixtures.js'];
const panels = { 'panel.json': html, 'starter.json': START_PANEL };
await mkdir(target, { recursive: true });
const existing = await readdir(target);
if (existing.some(name => !files.includes(name) && !(name in panels))) {
  throw Error('Use an empty folder for the public Pages build.');
}
await Promise.all(files.map(name => copyFile(resolve(here, name), resolve(target, name))));
for (const [name, content] of Object.entries(panels)) {
  const revision = createHash('sha256').update(content).digest('hex').slice(0, 12);
  await writeFile(resolve(target, name), JSON.stringify({ revision, html: content, hasGravityServer: false }));
}
console.log('Built the fictional Gravity demo at ' + target);
