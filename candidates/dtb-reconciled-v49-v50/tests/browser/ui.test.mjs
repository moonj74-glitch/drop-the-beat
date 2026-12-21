// Editors, accessibility, layouts, guards and HTTP root/subpath operation.
import test from 'node:test';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createServer } from '../../tools/serve.mjs';
import assert from 'node:assert/strict';
import { startServer, launch, watch, open, go, block } from './helpers.mjs';

let srv;
let browser;
test.before(async () => { srv = await startServer(); browser = await launch(); });
test.after(async () => { await browser.close(); await srv.close(); });

async function fresh(viewport = { width: 1280, height: 900 }, extra = {}) {
  const ctx = await browser.newContext({ viewport, ...extra });
  const page = await ctx.newPage();
  page.setDefaultTimeout(15000);
  const w = watch(page);
  await open(page, `${srv.base}?test=1`);
  return { ctx, page, w };
}
const lastCreation = (page) => page.evaluate(() => window.__dtb.app.ws.creations.at(-1));

test('beat editor: bass Place/Set Pitch, percussion per lane, Undo covers mute, solo is never saved, remix gets a new id', async () => {
  const { ctx, page, w } = await fresh();
  await go(page, '#/create');
  await page.click('[data-action="new-beat"]');
  await page.click('[data-key="pick-bass"]');
  await page.click('[data-pitch="40"]');
  await page.click('.cell[data-track="bass"][data-step="1"]');
  await page.click('[data-key="bassmode-pitch"]');
  await page.click('.cell[data-track="bass"][data-step="1"]');
  for (const m of [43, 45, 45, 36]) await page.click(`[data-pitch="${m}"]`);
  let c = await lastCreation(page);
  let bass = c.patterns[0].events.filter((e) => e.track === 'bass');
  assert.deepEqual(bass.map((e) => e.midi), [36], 'pitch changes never delete the note');
  // tapping an empty step in Set Pitch mode adds nothing
  await page.click('.cell[data-track="bass"][data-step="5"]');
  c = await lastCreation(page);
  assert.equal(c.patterns[0].events.filter((e) => e.track === 'bass').length, 1);
  // percussion sound is chosen per lane
  await page.click('[data-key="pick-perc"]');
  await page.selectOption('select[data-key="perc-sound"]', 'dtb.cowbell.v1');
  c = await lastCreation(page);
  assert.equal(c.tracks.find((t) => t.id === 'perc').sound, 'dtb.cowbell.v1');
  // mute is persisted and undoable; solo is not part of the creation
  await page.click('.mixer-wrap summary');
  await page.click('[data-key="mute-kick"]');
  c = await lastCreation(page);
  assert.equal(c.tracks.find((t) => t.id === 'kick').mute, true);
  await page.click('[data-key="solo-snare"]');
  const withSolo = JSON.stringify((await lastCreation(page)).tracks);
  await page.click('[data-action="undo"]');
  c = await lastCreation(page);
  assert.equal(c.tracks.find((t) => t.id === 'kick').mute, false, 'Undo reverted the mute');
  assert.ok(!withSolo.includes('solo'));
  await page.locator('#save-status', { hasText: 'Saved on this device' }).waitFor();
  const stored = await page.evaluate(() => localStorage.getItem('drop-the-beat.save.v1'));
  assert.ok(!stored.includes('solo'));
  const before = c.id;
  await page.click('[data-action="remix"]');
  await page.locator('.beat-editor').waitFor();
  const after = await lastCreation(page);
  assert.notEqual(after.id, before);
  assert.equal(after.origin.from, before);
  assert.deepEqual(w.errors, []);
  await ctx.close();
});

test('full editor: 3/4 pattern, melody, harmony as individual pitches; simplified view stays read-only and the 16-step copy explains omissions', async () => {
  const { ctx, page, w } = await fresh();
  await go(page, '#/create');
  await page.click('[data-action="new-song"]');
  await page.locator('.full-editor').waitFor();
  await page.click('[data-part="melody"]');
  await page.click('.mcell[data-step="1"][data-midi="60"]');
  await page.click('.mcell[data-step="1"][data-midi="64"]'); // replaces, monophonic
  await page.click('[data-part="harmony"]');
  await page.click('[data-bar="1"][data-chord="C"]');
  await page.click('[data-bar="1"][data-chord="G"]');
  await page.selectOption('select[data-key="new-meter"]', '3/4');
  await page.click('[data-action="add-pattern"]');
  let c = await lastCreation(page);
  assert.equal(c.patterns.length, 2);
  assert.deepEqual(c.patterns[1].meter, { num: 3, den: 4 });
  const p0 = c.patterns[0].events;
  assert.deepEqual(p0.filter((e) => e.track === 'melody').map((e) => e.midi), [64]);
  assert.equal(p0.filter((e) => e.track === 'harmony').length, 3, 'one chord = three individual pitches');
  const snapshot = JSON.stringify(c);
  await go(page, `#/beat/${c.id}`);
  await page.locator('.note.warn', { hasText: 'read-only' }).waitFor();
  assert.equal(await page.locator('.cell[aria-disabled="true"]').count() > 0, true);
  await page.click('[data-action="copy16"]');
  const dlgText = await page.locator('dialog').textContent();
  assert.match(dlgText, /leaves out/);
  assert.match(dlgText, /melody note/);
  assert.match(dlgText, /arrangement/);
  await page.click('dialog [data-confirm="yes"]');
  await page.locator('.beat-editor').waitFor();
  const all = await page.evaluate(() => window.__dtb.app.ws.creations);
  assert.equal(JSON.stringify(all.find((x) => x.id === c.id)), snapshot, 'original unchanged');
  assert.equal(all.at(-1).origin.kind, 'copy16');
  assert.deepEqual(w.errors, []);
  await ctx.close();
});

test('phones: one part at a time, 44px targets, no horizontal page scroll (375 and 320 px, and 200% text)', async () => {
  for (const width of [375, 320]) {
    const { ctx, page } = await fresh({ width, height: 800 }, { isMobile: true, hasTouch: true });
    await go(page, '#/create');
    await page.click('[data-action="new-beat"]');
    await page.locator('.beat-editor').waitFor();
    const r = await page.evaluate(() => {
      const lanes = [...document.querySelectorAll('.lane')].filter((l) => getComputedStyle(l).display !== 'none');
      const cell = document.querySelector('.lane.selected .cell').getBoundingClientRect();
      return { visible: lanes.length, cw: cell.width, ch: cell.height, overflow: document.documentElement.scrollWidth - window.innerWidth };
    });
    assert.equal(r.visible, 1, 'only the selected part is shown');
    assert.ok(r.cw >= 44 && r.ch >= 44, `cell ${r.cw}×${r.ch}`);
    assert.ok(r.overflow <= 0, `no horizontal scroll at ${width}px (${r.overflow})`);
    for (const hash of ['#/', '#/map', '#/lesson/block/start', '#/settings', '#/data']) {
      await go(page, hash);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${hash} at ${width}px`);
    }
    await go(page, '#/settings');
    await page.click('input[name="ts"][value="200"]');
    for (const hash of ['#/', '#/map', '#/lesson/block/start']) {
      await go(page, hash);
      const ov = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      assert.ok(ov <= 0, `${hash} at ${width}px and 200% text overflows by ${ov}`);
    }
    await ctx.close();
  }
});

test('keyboard: grid arrow keys and Space; dialogs contain focus and return it; failed gates move focus to the message', async () => {
  const { ctx, page } = await fresh();
  await go(page, '#/create');
  await page.click('[data-action="new-beat"]');
  await page.locator('.cell[data-track="kick"][data-step="1"]').focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Space');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  const c = await lastCreation(page);
  const ev = c.patterns[0].events.map((e) => `${e.track}@${e.on / 24 + 1}`).sort();
  assert.deepEqual(ev, ['kick@3', 'snare@3']);
  await go(page, '#/library');
  const del = page.locator('[data-action="delete"]').first();
  await del.focus();
  await page.keyboard.press('Enter');
  await page.locator('dialog').waitFor();
  for (let i = 0; i < 6; i++) await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(() => !!document.activeElement.closest('dialog')), true, 'focus stays inside the dialog');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(100);
  assert.equal(await page.evaluate(() => document.activeElement.dataset.action), 'delete', 'focus returns to the opener');
  await go(page, '#/lesson/block/start');
  await page.locator('[data-action="continue"]').focus();
  await page.keyboard.press('Enter');
  assert.equal(await page.evaluate(() => document.activeElement.classList.contains('gate-message')), true);
  await ctx.close();
});

test('stray opening clicks cannot answer a newly opened panel', async () => {
  const { ctx, page } = await fresh();
  // complete block/start so pulse (with a quiz) opens
  await go(page, '#/lesson/block/start');
  await block(page, 'card').locator('.btn.play').click();
  await block(page, 'card').locator('.heard-flag', { hasText: '✓' }).waitFor({ timeout: 20000 });
  await page.click('[data-action="continue"]');
  await page.locator('main h1', { hasText: 'Find the pulse' }).waitFor();
  const r = await page.evaluate(async () => {
    // a press that began before the panel opened, released on an answer after it opened
    document.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    location.hash = '#/lesson/block/pulse?again=1';
    await new Promise((res) => setTimeout(res, 150));
    const btn = document.querySelector('[data-answer="a"]');
    btn.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 }));
    return btn.getAttribute('aria-pressed');
  });
  assert.equal(r, 'false');
  await page.waitForTimeout(400);
  await page.click('[data-answer="a"]');
  assert.equal(await page.locator('[data-answer="a"]').getAttribute('aria-pressed'), 'true', 'a fresh tap works');
  await ctx.close();
});

test('settings: reduced motion, left-handed layout; read-aloud speaks ≤160-character chunks and cancels', async () => {
  const { ctx, page } = await fresh(undefined, { reducedMotion: 'reduce' });
  assert.equal(await page.evaluate(() => document.documentElement.dataset.motion), 'reduce', 'follows the device setting');
  await go(page, '#/settings');
  await page.click('input[name="rm"][value="off"]');
  assert.equal(await page.evaluate(() => document.documentElement.dataset.motion), 'full');
  await page.click('input[name="rm"][value="on"]');
  assert.equal(await page.evaluate(() => document.documentElement.dataset.motion), 'reduce');
  await page.click('[data-setting="leftHanded"]');
  assert.equal(await page.evaluate(() => document.documentElement.dataset.hand), 'left');
  await page.addInitScript(() => {
    window.__spoken = [];
    window.__cancels = 0;
    const synth = { speak: (u) => { window.__spoken.push(u.text); }, cancel: () => { window.__cancels++; } };
    Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
    window.SpeechSynthesisUtterance = function U(t) { this.text = t; };
  });
  await page.reload();
  await page.waitForSelector('html[data-ready="true"]');
  await go(page, '#/lesson/block/start');
  await page.click('[data-action="read-aloud"]');
  const first = await page.evaluate(() => window.__spoken.slice());
  assert.ok(first.length === 1 && first[0].length <= 160);
  await page.click('[data-action="read-aloud"]'); // Stop reading
  const cancels = await page.evaluate(() => window.__cancels);
  assert.ok(cancels >= 1);
  await page.click('[data-action="read-aloud"]');
  await go(page, '#/');
  assert.ok(await page.evaluate(() => window.__cancels) > cancels, 'route change cancels speech');
  await ctx.close();
});

test('HTTP root and subpath: packaged local assets only, no failed requests, no console errors', async () => {
  for (const base of [srv.base, srv.sub]) {
    const ctx = await browser.newContext();
    const page = await ctx.newPage();
    const w = watch(page);
    await open(page, base);
    for (const hash of ['#/', '#/map', '#/lesson/block/start', '#/create', '#/library', '#/data', '#/settings', '#/privacy', '#/about', '#/stop/chicago']) {
      await go(page, hash);
      await page.locator('main h1').waitFor();
    }
    await go(page, '#/create');
    await page.click('[data-action="new-beat"]');
    await page.click('.cell[data-track="kick"][data-step="1"]');
    await page.click('.transport .btn.play');
    await page.waitForTimeout(800);
    const origin = new URL(base).origin;
    const foreign = w.requests.filter((u) => !u.startsWith(origin) && !u.startsWith('blob:') && !u.startsWith('data:'));
    assert.deepEqual(foreign, [], `only same-origin requests from ${base}`);
    assert.ok(w.requests.some((u) => u.includes('/js/main.js')));
    if (base === srv.sub) assert.ok(w.requests.every((u) => !u.startsWith(origin) || u.startsWith(srv.sub)), 'subpath build requests stay under the subpath');
    assert.deepEqual(w.errors, []);
    await ctx.close();
  }
});

// page.waitForFunction does not wait for an async check, so poll one
async function untilTrue(page, fn, ms = 15000) {
  for (const end = Date.now() + ms; Date.now() < end; await page.waitForTimeout(100)) if (await page.evaluate(fn)) return;
  throw new Error('timed out waiting for the offline copy');
}

test('offline: after one visit the game opens without a network connection (service worker, network first)', async () => {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await open(page, `${srv.base}?test=1`);
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  // one visit only: the files this page loaded before the worker took over get kept
  await untilTrue(page, async () => {
    const own = performance.getEntriesByType('resource').map((r) => r.name).filter((u) => u.startsWith(location.origin));
    return own.length > 20 && (await Promise.all(own.map((u) => caches.match(u)))).every(Boolean);
  });
  await ctx.setOffline(true);
  await page.reload();
  await page.waitForSelector('html[data-ready="true"]', { timeout: 15000 });
  assert.equal(await page.locator('main h1').textContent(), 'Beat machine');
  await page.click('.cell[data-track="clap"][data-step="13"]');
  await page.locator('#save-status', { hasText: 'Saved on this device' }).waitFor();
  await ctx.setOffline(false);
  await ctx.close();
});

test('offline: the built game opens both pages without a connection after one visit to the first', { skip: !fs.existsSync(new URL('../../dist/drop-the-beat/studio.js', import.meta.url)) && 'build first' }, async () => {
  const dist = createServer({ root: fileURLToPath(new URL('../../dist/drop-the-beat/', import.meta.url)) });
  await new Promise((r) => dist.listen(0, '127.0.0.1', r));
  const base = `http://localhost:${dist.address().port}/`;
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await page.goto(`${base}index.html`);
  await page.waitForSelector('html[data-ready="true"]');
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await untilTrue(page, async () => {
    const urls = ['app.js', 'studio.js', 'css/app.css', 'css/studio.css', 'studio.html'].map((u) => new URL(u, location.href).href);
    return (await Promise.all(urls.map((u) => caches.match(u)))).every(Boolean);
  });
  await ctx.setOffline(true);
  await page.goto(`${base}studio.html`);
  await page.waitForSelector('html[data-ready="true"]', { timeout: 15000 });
  await ctx.setOffline(false);
  await ctx.close();
  await new Promise((r) => dist.close(r));
});

test('a share link cut off mid-code explains itself instead of a blank page', async () => {
  const b = await launch();
  const page = await b.newPage();
  const w = watch(page);
  await open(page, `${srv.base}?test=1#share=DTB1%3`);
  assert.equal(await page.locator('main h1').textContent(), 'Shared creation');
  assert.equal(await page.locator('main [role="alert"]').count(), 1);
  assert.deepEqual(w.errors, []);
  await b.close();
});

test('settings: the volume and read-aloud labels follow their sliders', async () => {
  const b = await launch();
  const page = await b.newPage();
  await open(page, `${srv.base}?test=1`);
  await go(page, '#/settings');
  const vol = page.locator('input[type="range"]').first();
  await vol.focus();
  for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowLeft');
  assert.equal(await vol.getAttribute('aria-valuetext'), '75 percent');
  assert.equal(await page.locator('label.slider span').first().textContent(), 'Volume 75%');
  await b.close();
});

test('device care: after the first save the browser is asked once to keep storage (a refusal changes nothing); Settings and Data explain the silent switch and Home Screen storage', async () => {
  const b = await launch();
  const page = await b.newPage();
  // the browser refuses: saving must carry on regardless
  await page.addInitScript(() => { window.__persistAsked = 0; if (navigator.storage) navigator.storage.persist = async () => { window.__persistAsked++; throw new Error('refused'); }; });
  await open(page, `${srv.base}?test=1`);
  assert.equal(await page.evaluate(() => window.__persistAsked), 0, 'not on arrival');
  for (const step of [13, 14]) {
    await page.click(`.cell[data-track="clap"][data-step="${step}"]`);
    await page.locator('#save-status', { hasText: 'Saved on this device' }).waitFor();
  }
  assert.equal(await page.evaluate(() => window.__persistAsked), 1, 'once, after the first confirmed save');
  await go(page, '#/settings');
  assert.match(await page.locator('[data-silent-note]').textContent(), /silent switch/);
  await go(page, '#/data');
  assert.match(await page.locator('[data-home-screen-note]').textContent(), /Home Screen/);
  await b.close();
});

test('How to play: reachable from the footer, covers every part of the app', async () => {
  const b = await launch();
  const page = await b.newPage();
  const w = watch(page);
  await open(page, `${srv.base}?test=1`);
  await page.click('[data-help-link]');
  await page.waitForSelector('[data-help]');
  const text = await page.locator('[data-help]').textContent();
  for (const part of ['beat machine', 'crowd', 'Challenges', 'Learn', 'Free Create', 'The Studio', 'Save code']) assert.ok(text.includes(part), part);
  assert.deepEqual(w.errors, []);
  await b.close();
});

test('phones: one compact header row, a Menu button for the links, and the drum machine first', async () => {
  const b = await launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  const w = watch(page);
  await open(page, `${srv.base}?test=1`);
  const header = await page.locator('.app-header').boundingBox();
  assert.ok(header.height < 90, `header ${header.height}px`);
  assert.equal(await page.locator('.main-nav').isHidden(), true, 'links folded away');
  const unitTop = (await page.locator('[data-hw]').boundingBox()).y;
  const stageTop = (await page.locator('.stage').boundingBox()).y;
  assert.ok(unitTop < stageTop, 'drum machine before the stage on phones');
  await page.tap('[data-action="menu"]');
  assert.equal(await page.getAttribute('[data-action="menu"]', 'aria-expanded'), 'true');
  await page.tap('.main-nav a[href="#/library"]');
  await page.waitForTimeout(300);
  assert.equal(await page.evaluate(() => location.hash), '#/library');
  assert.equal(await page.locator('.main-nav').isHidden(), true, 'menu closes after choosing');
  await page.tap('[data-action="menu"]');
  await page.keyboard.press('Escape');
  assert.equal(await page.getAttribute('[data-action="menu"]', 'aria-expanded'), 'false');
  const desk = await b.newPage({ viewport: { width: 1200, height: 900 } });
  await open(desk, `${srv.base}?test=1`);
  assert.equal(await desk.locator('[data-action="menu"]').isHidden(), true, 'no Menu button on wide screens');
  assert.equal(await desk.locator('.main-nav').isVisible(), true);
  assert.deepEqual(w.errors, []);
  await b.close();
});

test('Learn map: open places link to their lesson, locked ones are dimmed, "You are here" marks the next lesson', async () => {
  const b = await launch();
  const page = await b.newPage({ viewport: { width: 1100, height: 800 }, reducedMotion: 'reduce' }); // the bobbing marker rests
  const w = watch(page);
  await open(page, `${srv.base}?test=1#/map`);
  assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('.tm-here')).animationName), 'none', 'no bobbing with reduced motion');
  await page.waitForSelector('[data-town-map]');
  assert.equal(await page.locator('[data-map-spot]').count(), 6);
  assert.equal(await page.locator('[data-map-spot="block"].open.here').count(), 1);
  assert.equal(await page.locator('[data-map-spot="festival"].locked').count(), 1);
  assert.equal(await page.locator('[data-town-map] a').count(), 1, 'only open places are links');
  assert.equal(await page.getAttribute('[data-town-map] a', 'tabindex'), '-1', 'the cards carry the keyboard links');
  await page.click('[data-map-spot="block"]');
  await page.waitForTimeout(400);
  assert.match(await page.evaluate(() => location.hash), /^#\/lesson\/block/);
  assert.deepEqual(w.errors, []);
  await b.close();
});
