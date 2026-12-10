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
  async function exploreMap(view) {
    await view.getByRole('button',{name:'Explore network'}).click();
    const groups = view.getByRole('combobox',{name:'Company or team'});
    const companies = groups.locator('optgroup[label="Companies"] option');
    const roles = groups.locator('optgroup[label="Roles"] option');
    await roles.first().waitFor({state:'attached'});
    const group = await companies.first().getAttribute('value');
    const role = await roles.first().getAttribute('value');
    const tiles = view.locator('.contact-tile');
    await groups.selectOption(group);
    await tiles.first().waitFor();
    await view.locator('select[aria-label="Company or team"] option:checked').filter({hasText:JSON.parse(group)[1]}).waitFor({state:'attached'});
    await groups.selectOption(role);
    await view.locator('select[aria-label="Company or team"] option:checked').filter({hasText:JSON.parse(role)[1]}).waitFor({state:'attached'});
    await tiles.first().waitFor();
    assert.equal(await view.locator('.orbit-person').count(),await tiles.count());
  }
  await page.goto(address);
  await panel.getByRole('heading', {name:'Your reach'}).waitFor();
  assert.equal(await panel.getByRole('searchbox').count(), 0);
  assert.equal(await panel.getByRole('button', {name:/^(7|30|90) days$/}).count(), 0);
  assert.equal(await panel.getByRole('group', {name:'Filter network changes'}).count(), 0);
  await selects('review-toggle').click();
  await page.locator('#diagnostics summary').click();
  if (await selects('provider').locator('option[value="sandbox"]').count()) {
    await selects('provider').selectOption('sandbox');
    await selects('close-review').click();
    await exploreMap(panel);
    await selects('review-toggle').click();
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
  async function checkMapNavigation(viewWidth) {
    await page.setViewportSize({width:viewWidth,height:850});
    const viewport = panel.locator('.map-viewport');
    const world = panel.locator('.map-world');
    const size = () => world.evaluate(node => node.getBoundingClientRect().width);
    const original = await size();
    assert.equal(await panel.getByRole('button',{name:/^(Zoom in|Zoom out|Reset map|Refresh)$/i}).count(),0);
    await viewport.press('=');
    assert.ok(await size() > original,'Keyboard zoom enlarges the map');
    await viewport.press('-');
    await viewport.press('Home');
    assert.ok(Math.abs(await size() - original) < 1,'Reset restores default scale');
    await viewport.hover();
    await page.keyboard.down('Control');
    await page.mouse.wheel(0,-120);
    await page.keyboard.up('Control');
    await world.evaluate((el,original) => new Promise((resolve,reject) => {
      const deadline = performance.now()+1000;
      const check = () => {
        if (el.getBoundingClientRect().width>original+1) resolve();
        else if (performance.now()>deadline) reject(new Error('Trackpad zoom did not enlarge the map'));
        else requestAnimationFrame(check);
      };
      check();
    }),original);
    await viewport.press('=');
    const node = map.getByRole('button',{name:/Casey Vale/});
    await node.scrollIntoViewIfNeeded();
    const center = await node.boundingBox();
    const scroll = () => viewport.evaluate(el => ({left:el.scrollLeft,top:el.scrollTop,max:el.scrollWidth-el.clientWidth}));
    const before = await scroll();
    const offset = before.left > before.max/2 ? 48 : -48;
    const x = center.x + center.width/2;
    const y = center.y + center.height/2;
    await page.mouse.move(x,y);
    await page.mouse.down();
    await page.mouse.move(x + offset,y + 5,{steps:8});
    await page.mouse.up();
    const after = await scroll();
    assert.ok(Math.abs(after.left-before.left)>10,'Dragged contact must pan the map');
    assert.equal(await panel.locator('dialog[open]').count(),0,'Dragging cannot open a contact');
    await viewport.press('Home');
    await node.click();
    await panel.getByRole('dialog',{name:'Casey Vale'}).getByRole('heading',{name:'Casey Vale'}).waitFor();
    await page.keyboard.press('Escape');
  }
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
  for (const width of [375,1152]) await checkMapNavigation(width);
  console.log('PASS keyboard and trackpad map zoom, reset, pointer drag and subsequent contact activation');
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
  const requestCopy = await fallback.inputValue();
  assert.match(requestCopy, /LinkedIn or X post/);
  assert.match(requestCopy, /format to test/);
  assert.match(requestCopy, /original post/);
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
  await panel.getByRole('heading',{name:'Your reach'}).waitFor();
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
  await exploreMap(colorsPanel);
  console.log('PASS explorer opens and applies server-backed company and role scopes');
  await colorsPage.reload();
  await colorsPanel.getByRole('heading',{name:'Your reach'}).waitFor();
  const renderContacts = async includeGroups => colorsPage.locator('iframe').evaluate((element,{categories,includeGroups}) => {
    const groups = [{company:'Northline'},{company:'Northline Studio',team:'Client services'},
      {company:'Paper Kite'},{company:'Northline Studio',department:'Research'}];
    const people = categories.map(([strength],index) => ({
      personId:'qa-' + strength, name:'Sample ' + strength, direction:index%2 ? 'warmer' : 'cooling',
      route:strength === 'unknown' ? null : {kind:'direct',label:strength}, signals:[],
      move:{kind:'review_route',title:'Review relationship',why:'Test fixture.'},
      ...(includeGroups ? groups[index] : {}),
    }));
    element.contentWindow.postMessage({jsonrpc:'2.0',method:'ui/notifications/tool-result',
      params:{structuredContent:{view:'brief',window:30,people,notices:[]}}},location.origin);
  },{categories,includeGroups});
  await renderContacts(false);
  await colorsPanel.getByRole('button',{name:'Open Sample unknown'}).waitFor();
  const groups = colorsPanel.getByRole('combobox',{name:'Company or team'});
  assert.equal(await groups.isVisible(),false);
  await renderContacts(true);
  await groups.waitFor();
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
  const relationship = colorsPanel.getByRole('group',{name:'Relationship',exact:true});
  async function selectRelationship(label) {
    const button = relationship.getByRole('button',{name:label,exact:true});
    await button.click();
    assert.equal(await button.getAttribute('aria-pressed'),'true');
  }
  async function verifySelection(expected) {
    const strengths = selector => colorsPanel.locator(selector).evaluateAll(nodes => nodes.map(node => node.dataset.strength).sort());
    assert.deepEqual(await strengths('.orbit-person'),[...expected].sort());
    assert.deepEqual(await strengths('.contact-tile .sketch'),[...expected].sort());
  }
  const allGroup = await groups.inputValue();
  async function filterGroup(label) {
    const option = groups.getByRole('option',{name:new RegExp(label)});
    assert.equal(await option.count(),1);
    await groups.selectOption(await option.getAttribute('value'));
  }
  for (const width of [375,1152]) {
    await colorsPage.setViewportSize({width,height:850});
    for (const [label,expected] of [['Warm',['strong','good']],['Cool',['light']],['Unknown',['unknown']]]) {
      await selectRelationship(label);
      await verifySelection(expected);
    }
    await selectRelationship('All');
    await filterGroup('Northline Studio');
    await verifySelection(['good','light']);
    await selectRelationship('Warm');
    await verifySelection(['good']);
    await selectRelationship('All');
    await filterGroup('Client services');
    await verifySelection(['light']);
    await filterGroup('Research');
    await verifySelection(['good']);
    await groups.selectOption(allGroup);
    await verifySelection(['strong','good','light','unknown']);
    assert.equal(await colorsPanel.locator('html').evaluate(el => el.scrollWidth > el.clientWidth),false);
  }
  console.log('PASS combined relationship and organization filters at phone and desktop widths');
  await colorsPage.close();
  console.log('PASS all four relationship labels and exact map and card colors');
  assert.deepEqual(errors, []);
  console.log('PASS mobile layout and no browser errors');
} finally {
  await browser.close();
}
