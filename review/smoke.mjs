import { gravityCheckout } from './gravity-root.mjs';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const gravityRoot = gravityCheckout();
const require = createRequire(gravityRoot ? resolve(gravityRoot, 'package.json') : import.meta.url);
const { chromium } = require('playwright');
const address = process.env.GRAVITY_REVIEW_URL || ('http://127.0.0.1:' + (Number(process.env.PORT) || 4317));
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1152, height: 850 } });
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on('pageerror', error => errors.push(String(error)));
  const panel = page.frameLocator('iframe');
  const selects = id => page.locator('#' + id);
  const see = async (selector, matcher) => {
    await selector.filter({ hasText: matcher }).first().waitFor();
  };
  await page.goto(address);
  await panel.getByRole('heading', {name:'Your reach'}).waitFor();
  assert.equal(await panel.getByRole('searchbox').count(), 0);
  assert.equal(await panel.getByRole('button', {name:/^(7|30|90) days$/}).count(), 0);
  assert.equal(await panel.getByRole('group', {name:'Filter network changes'}).count(), 0);
  await selects('review-toggle').click();
  await page.locator('#diagnostics summary').click();
  if (await selects('provider').locator('option[value="sandbox"]').count()) {
    await selects('provider').selectOption('sandbox');
    await selects('scene').selectOption('person');
    await panel.getByText(/Lena Brandt/).first().waitFor({timeout:30000});
    await panel.getByRole('button', {name:'Draft intro ask'}).click();
    const sandboxText = 'Hi Lena, could you introduce me to James about the Ledgerline pilot?';
    await panel.getByLabel('Intro draft', {exact:true}).fill(sandboxText);
    await panel.getByRole('button', {name:'Preview draft'}).click();
    assert.equal(await panel.locator('.intro-draft-preview').innerText(), sandboxText);
    await panel.getByRole('button', {name:'Approve and save'}).click();
    await panel.getByRole('heading', {name:'Draft saved in Gravity.'}).waitFor();
    await selects('provider').selectOption('fixtures');
    await selects('scene').selectOption('brief');
  }
  await selects('close-review').click();
  const contact = panel.getByRole('button', {name:'Open Casey Vale'});
  await contact.waitFor();
  const map = panel.getByRole('group',{name:/Network distance/});
  const readStamp = async locator => locator.evaluate(node => ({
    strength:node.dataset.strength,
    color:getComputedStyle(node).backgroundColor,
  }));
  const samples = [
    {name:'Casey Vale',strength:'good'},
    {name:'Simon Park',strength:'strong'},
  ];
  const stamps = new Map();
  for (const sample of samples) {
    const tile = panel.getByRole('button',{name:'Open ' + sample.name});
    const node = map.getByRole('button',{name:new RegExp(sample.name)});
    const stamp = await readStamp(tile.locator('.sketch'));
    assert.equal(stamp.strength,sample.strength);
    assert.equal(await tile.evaluate(el => getComputedStyle(el).backgroundColor),'rgb(255, 255, 255)');
    assert.equal(await node.getAttribute('data-strength'),sample.strength);
    assert.deepEqual(await readStamp(node.locator('.sketch')),stamp);
    stamps.set(sample.name,stamp);
  }
  assert.equal(stamps.get('Casey Vale').color,'rgb(234, 164, 172)');
  assert.equal(stamps.get('Simon Park').color,'rgb(148, 52, 73)');
  for (const width of [375,1152]) {
    await page.setViewportSize({width,height:850});
    const distances = await map.evaluate(el => {
      const center = node => {
        const box = node.getBoundingClientRect();
        return {x:box.x + box.width/2,y:box.y + box.height/2};
      };
      const you = center(el.querySelector('.orbit-self'));
      return Object.fromEntries([...el.querySelectorAll('.orbit-person')].map(node => {
        const point = center(node);
        return [node.dataset.strength,Math.hypot(point.x - you.x,point.y - you.y)];
      }));
    });
    assert.ok(distances.strong < distances.good, width + 'px map should place Strong inside Good');
  }
  console.log('PASS white cards, consistent relationship stamps and strength-based map distance');
  await map.getByRole('button',{name:/Casey Vale/}).click();
  const dialog = panel.getByRole('dialog',{name:'Casey Vale'});
  await dialog.getByRole('heading',{name:'Casey Vale'}).waitFor();
  assert.deepEqual(await readStamp(dialog.locator('.card-stamp').first()),stamps.get('Casey Vale'));
  await page.keyboard.press('Escape');
  await dialog.waitFor({state:'hidden'});
  await selects('review-toggle').click();
  await selects('mode').selectOption('fail');
  await selects('close-review').click();
  await contact.click();
  await dialog.getByRole('button',{name:'Retry'}).click();
  await dialog.getByRole('heading',{name:'Casey Vale'}).waitFor();
  await selects('review-toggle').click();
  await selects('mode').selectOption('decline');
  await selects('close-review').click();
  await dialog.getByRole('button',{name:'What should I post?'}).click();
  const fallback = dialog.getByRole('textbox');
  assert.match(await fallback.inputValue(), /public post for X/);
  await dialog.getByRole('button',{name:'What should I post?'}).click();
  await see(selects('request'),'What should I post?');
  assert.equal(await dialog.locator('textarea').count(),0);
  await selects('hide-chat').click();
  await selects('review-toggle').click();
  await panel.getByRole('radio',{name:/Morgan Moss/}).check();
  const editDraft = async text => {
    await panel.getByRole('button', { name: 'Draft intro ask' }).click();
    await panel.getByLabel('Intro draft', {exact:true}).fill(text);
    await panel.getByRole('button', { name:'Preview draft', exact:true }).click();
    assert.equal(await panel.locator('.intro-draft-preview').innerText(), text);
  };
  const exact = 'Hi Morgan, could you introduce me to Casey?';
  await editDraft(exact);
  await panel.getByRole('button', { name:'Cancel draft' }).click();
  await editDraft(exact);
  await selects('mode').selectOption('conflict');
  await panel.getByRole('button', { name:'Approve and save' }).click();
  await panel.getByRole('heading', {name:'Draft needs a fresh review'}).waitFor();
  await panel.getByRole('button', {name:'Refresh draft'}).click();
  assert.equal(await panel.getByLabel('Intro draft', {exact:true}).inputValue(), exact);
  await panel.getByRole('button', { name:'Preview draft', exact:true }).click();
  await selects('mode').selectOption('lost');
  await panel.getByRole('button', { name:'Approve and save' }).click();
  await panel.getByRole('button', { name:'Retry same save' }).click();
  await panel.getByRole('heading', { name:'Draft saved in Gravity.' }).waitFor();
  console.log('PASS exact edited preview, cancellation, refreshed approval after conflict, lost receipt and idempotent retry');
  console.log('PASS contact sheets, route selection and post handoff to chat');
  await panel.getByRole('heading', { name:'Casey Vale', exact:true }).click({ button:'right' });
  await page.getByLabel('Review note').last().fill('Show the shared work next to this leg.');
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('gravity.panel.review.v1' + (new URL('./',location.href).pathname === '/' ? '' : new URL('./',location.href).pathname))).notes.at(-1));
  assert.ok(saved.element && saved.x >= 0 && saved.y >= 0 && saved.route.includes('demo-casey'));
  await page.reload();
  await page.locator('iframe[data-ready="true"]').waitFor();
  await selects('review-toggle').click();
  await see(panel.locator('body'), 'People to review');
  await selects('history').selectOption(saved.screen);
  await see(panel.locator('body'), 'Rowan Gray');
  assert.equal(await page.getByLabel('Review note').last().inputValue(), saved.text);
  assert.equal(await panel.getByRole('radio', { name: /Morgan Moss/ }).isChecked(), true);
  console.log('PASS exact-point notes and historical screen survive reload');
  await selects('history').selectOption('');
  if (await selects('provider').inputValue() !== 'fixtures') {
    await page.locator('#diagnostics summary').click();
    await selects('provider').selectOption('fixtures');
  }
  await selects('close-review').click();
  await contact.waitFor();
  await page.setViewportSize({ width: 375, height: 780 });
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
  assert.equal(await panel.locator('html').evaluate(el => el.scrollWidth > el.clientWidth), false);
  await contact.click();
  await dialog.getByRole('heading',{name:'Casey Vale'}).waitFor();
  assert.equal(await panel.locator('html').evaluate(el => el.scrollWidth > el.clientWidth),false);
  if (process.env.GRAVITY_SCREENSHOT) await page.screenshot({path:process.env.GRAVITY_SCREENSHOT});
  // Inject all four categories for this test without changing the public demo data.
  const categories = [
    ['unknown', 'Relationship unknown', 'rgb(54, 93, 145)'],
    ['light', 'Light connection', 'rgb(201, 223, 244)'],
    ['strong', 'Strong connection', 'rgb(148, 52, 73)'],
    ['good', 'Good connection', 'rgb(234, 164, 172)'],
  ];
  const colorsPage = await browser.newPage();
  colorsPage.on('pageerror', error => errors.push(String(error)));
  await colorsPage.goto(address);
  const colorsPanel = colorsPage.frameLocator('iframe');
  await colorsPanel.getByRole('heading',{name:'Your reach'}).waitFor();
  await colorsPage.locator('iframe').evaluate((element,expected) => {
    const people = expected.map(([strength],index) => ({
      personId:'qa-' + strength, name:'Sample ' + strength, direction:index%2 ? 'warmer' : 'cooling',
      route:strength === 'unknown' ? null : {kind:'direct',label:strength}, signals:[],
      move:{kind:'review_route',title:'Review relationship',why:'Test fixture.'},
    }));
    element.contentWindow.postMessage({jsonrpc:'2.0',method:'ui/notifications/tool-result',
      params:{structuredContent:{view:'brief',window:30,people,notices:[]}}},location.origin);
  },categories);
  for (const [strength,label,color] of categories) {
    const tile = colorsPanel.getByRole('button',{name:'Open Sample ' + strength});
    assert.equal(await tile.locator('.strength-label').innerText(),label);
    assert.doesNotMatch(await tile.innerText(),/\b(?:warmer|warming|cooling|new)\b/i);
    const cardStamp = await readStamp(tile.locator('.sketch'));
    assert.deepEqual(cardStamp,{strength,color});
    const mapStamp = colorsPanel.locator('.orbit-person[data-strength="' + strength + '"] .sketch');
    assert.deepEqual(await readStamp(mapStamp),cardStamp);
  }
  assert.equal(await colorsPanel.locator('.connections path').count(),3);
  await colorsPage.close();
  console.log('PASS all four relationship labels and exact map and card colors');
  assert.deepEqual(errors, []);
  console.log('PASS mobile layout and no browser errors');
} finally {
  await browser.close();
}
