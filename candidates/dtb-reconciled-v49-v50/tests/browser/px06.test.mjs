import test from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, open } from './helpers.mjs';
import { STEP_REFS } from '../../js/content/curriculum.js';
import { MATCH_ROUNDS } from '../../js/core/match.js';

let server, browser;
test.before(async () => { server = await startServer(); browser = await launch(); });
test.after(async () => { await browser.close(); await server.close(); });
const size = (p, width, height) => p.setViewportSize({ width, height });
const settle = p => p.evaluate(() => new Promise(r =>
  requestAnimationFrame(() => requestAnimationFrame(() => r()))));
async function fresh(t, studio = false, viewport = { width: 1280, height: 800 }) {
  const p = await browser.newPage({ serviceWorkers: 'block', viewport });
  t.after(() => p.close());
  p.setDefaultTimeout(5000);
  await open(p, server.base + (studio ? 'studio.html' : '') + '?test=1');
  return p;
}
const phones = [[390, 844], [844, 390], [667, 375]];
for (const [w, h] of [...phones, [1280, 800]]) {
  test('Tab to pads and Play ' + w, async t => {
    const p = await fresh(t, false, { width: w, height: h });
    await p.locator('.machine-head h1').focus();
    if (h > 480) {
      for (const action of ['tip-block-party', 'tip-dismiss']) {
        await p.keyboard.press('Tab');
        assert.equal(await p.evaluate(() => document.activeElement.dataset.action), action);
      }
    }
    for (const id of ['kick', 'snare', 'clap', 'hatC', 'hatO', 'perc']) {
      await p.keyboard.press('Tab');
      assert.equal(await p.evaluate(() => document.activeElement.dataset.pad), id);
    }
    await p.keyboard.press('Tab');
    assert.equal(await p.locator('.hw-transport .primary:focus').count(), 1);
    assert.deepEqual(await p.locator('.machine > :is(.hw-unit,.crowd,.stage)')
      .evaluateAll(a => a.map(e => e.classList[0])), ['hw-unit', 'crowd', 'stage']);
  });
  test('first visit without dismissal ' + w, async t => {
    const p = await fresh(t, false, { width: w, height: h });
    assert.ok(await p.locator('[data-tip]').isVisible());
    const boxes = await p.locator('.pad,.hw-transport .primary').evaluateAll(a =>
      a.map(e => e.getBoundingClientRect().toJSON()));
    assert.equal(boxes.length, 7);
    for (const b of boxes) assert.ok(b.height && b.width && b.top >= 0 &&
      b.bottom <= h && b.left >= 0 && b.right <= w, JSON.stringify(b));
    const tip = await p.locator('[data-tip]').boundingBox();
    const unit = await p.locator('.hw-unit').boundingBox();
    if (h <= 480) assert.ok(tip.y >= unit.y + unit.height);
    else assert.ok(tip.y + tip.height <= unit.y);
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  });
}
test('both hint controls stay focused and visible across orientation changes', async t => {
  const p = await fresh(t, false, { width: 390, height: 844 });
  for (const action of ['tip-dismiss', 'tip-block-party']) {
    await p.locator('[data-action="' + action + '"]').focus();
    for (const [w, h] of [[844, 390], [390, 844], [844, 390], [1280, 800]]) {
      await size(p, w, h);
      await settle(p);
      const pos = await p.evaluate(() => {
        const el = document.activeElement;
        const { top, bottom } = el.getBoundingClientRect();
        const header = document.querySelector('.app-header').getBoundingClientRect().bottom;
        return { action: el.dataset.action, top, bottom, header };
      });
      assert.equal(pos.action, action);
      assert.ok(pos.top >= pos.header && pos.bottom <= h, JSON.stringify(pos));
    }
  }
});
test('Pads heading and names survive rotation', async t => {
  const p = await fresh(t);
  for (const [w, h] of [...phones, phones[0]]) {
    await size(p, w, h);
    const pads = p.getByRole('region', { name: 'Pads', exact: true });
    assert.equal(await pads.getByRole('heading', { name: 'Pads', level: 2 }).count(), 1);
    assert.equal(await pads.getByRole('button', { name: /pad\. Shortcut key [1-6]\./ }).count(), 6);
    assert.equal(await p.locator('.hw-transport').getByRole('button', { name: /Play/ }).count(), 1);
  }
});

const lessons = 'block/subdivide block/variation block/arrange block/soundtrack rooftop/soundtrack laundromat/lock laundromat/soundtrack junction/waltz junction/soundtrack studio/dynamics studio/song studio/soundtrack';
const wide = 'laundromat/lock laundromat/bass laundromat/soundtrack junction/waltz junction/soundtrack studio/song studio/soundtrack';
async function grids(t, rotate) {
  const p = await fresh(t);
  await p.evaluate(() => { location.hash = '#/create'; });
  await p.locator('[data-action=new-beat]').click();
  await p.waitForURL(/#\/beat\//);
  const id = p.url().split('/').pop();
  await p.evaluate(async ([refs, rounds]) => {
    const { app, app_mod } = window.__dtb;
    await app_mod.saveNow();
    app.ws.progress.steps = refs.map(ref => ({ ref, done: true, stars: {} }));
    app.ws.ext = { ...app.ws.ext, match: { best: Object.fromEntries(rounds.map(r => [r, 1])) } };
  }, [STEP_REFS, MATCH_ROUNDS.map(r => r.id)]);
  const routes = (rotate ? lessons : wide).split(' ').map(s => 'lesson/' + s);
  if (rotate) routes.push(...MATCH_ROUNDS.slice(1).map(r => 'match/' + r.id));
  routes.push('beat/' + id, 'studio/' + id);
  const pages = routes.map(route => [p, route]);
  const desk = await fresh(t, true);
  await desk.evaluate(() => { location.hash = '#/new'; });
  for (const s of ['[data-mood=sunny] .mood-pick', '[data-form=short]', '[data-action=write-song]'])
    await desk.locator(s).click();
  await desk.waitForSelector('[data-desk]');
  pages.push([desk, desk.url().split('#/')[1]]);
  return pages;
}
async function visit(p, route) {
  await p.evaluate(r => new Promise(resolve => {
    const hash = '#/' + r;
    if (location.hash === hash) return resolve();
    addEventListener('hashchange', () => resolve(), { once: true });
    location.hash = hash;
  }), route);
  await settle(p);
  assert.equal(await p.evaluate(() => location.hash), '#/' + route);
}
test('26 grids retain focused step on rotation without editing', async t => {
  const pages = await grids(t, true), failed = [];
  assert.equal(pages.length, 26);
  for (const [p, route] of pages) {
    await size(p, 844, 390);
    await visit(p, route);
    const cell = p.locator('.lane:not(.selected) .cell:visible').nth(4);
    const key = await cell.getAttribute('data-key');
    const snapshot = () => p.evaluate(() => JSON.stringify(window.__dtb.app.ws.creations));
    const before = await snapshot();
    await cell.focus();
    await size(p, 390, 844);
    await settle(p);
    if (!await p.evaluate(k => document.activeElement.dataset.key === k &&
      document.activeElement.matches('.lane.selected .cell') &&
      document.activeElement.getClientRects().length > 0, key)) failed.push(route);
    assert.equal(await snapshot(), before);
    await p.locator('.brand').focus();
    await size(p, 844, 390);
    await settle(p);
    assert.equal(await p.locator('.brand:focus').count(), 1);
  }
  assert.deepEqual(failed, []);
});
test('10 grids put tools before steps at the wide breakpoint', async t => {
  const pages = await grids(t, false), failed = [];
  assert.equal(pages.length, 10);
  for (const [p, route] of pages) {
    await visit(p, route);
    const tools = p.locator('.lane-tools:visible').first();
    if (!await tools.count()) await p.locator('.part-picker .lane-bass').first().evaluate(e => e.click());
    for (const w of [899, 900, 1280]) {
      await size(p, w, 800);
      if (!await tools.evaluate(e => e.getBoundingClientRect().bottom <=
        e.closest('.lane').querySelector('.cell').getBoundingClientRect().top + 1))
        failed.push([route, w]);
      await tools.locator('button,select,input').last().focus();
      await p.keyboard.press('Tab');
      assert.equal(await p.locator('.lane.selected .cell:focus').count(), 1, route);
    }
  }
  assert.deepEqual(failed, []);
});
for (const studio of [false, true]) test('warning header ' + (studio ? 'Studio' : 'game'), async t => {
  const p = await fresh(t, studio);
  await p.evaluate(() => { window.__dtb.app.save.status = 'not-written'; });
  await visit(p, 'privacy');
  const failed = [];
  for (const [w, h] of phones) for (const expanded of [false, true]) {
    await size(p, w, h);
    const menu = p.locator('.nav-toggle');
    if ((await menu.getAttribute('aria-expanded') === 'true') !== expanded) await menu.click();
    assert.equal(await p.locator('.save-actions :visible').count(), 2);
    const visual = await p.locator('.app-header :is(a,button):visible:not(.skip)').evaluateAll(a =>
      a.map(e => ({ name: e.innerText, r: e.getBoundingClientRect() }))
        .sort((a,b) => a.r.bottom <= b.r.top ? -1 : b.r.bottom <= a.r.top ? 1 : a.r.x - b.r.x)
        .map(x => x.name));
    await p.locator('.brand').focus();
    const actual = [];
    for (let i = 0; i < visual.length; i++) {
      actual.push(await p.evaluate(() => document.activeElement.innerText));
      await p.keyboard.press('Tab');
    }
    if (actual.join('|') !== visual.join('|')) failed.push([w, expanded, actual, visual]);
  }
  assert.deepEqual(failed, []);
});
