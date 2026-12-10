// Build the public fictional-data demo from the same panel used by the plugin.
import { createHash } from 'node:crypto';
import { copyFile, mkdir, readdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { NETWORK_BRIEF_HTML as html } from '../server/network-brief-panel.ts';

const here = dirname(fileURLToPath(import.meta.url));
const target = resolve(process.argv[2] || resolve(here, '../dist/pages'));
const files = ['index.html', 'review.css', 'review.js', 'fixtures.js'];
const panelFile = 'panel.json';
await mkdir(target, { recursive: true });
const existing = await readdir(target);
if (existing.some(name => !files.includes(name) && name !== panelFile)) {
  throw Error('Use an empty folder for the public Pages build.');
}
await Promise.all(files.map(name => copyFile(resolve(here, name), resolve(target, name))));
const revision = createHash('sha256').update(html).digest('hex').slice(0, 12);
await writeFile(resolve(target, panelFile), JSON.stringify({ revision, html, hasGravityServer: false }));
console.log('Built the fictional Gravity demo at ' + target);
