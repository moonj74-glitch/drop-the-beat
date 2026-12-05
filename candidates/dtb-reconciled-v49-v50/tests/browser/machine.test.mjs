// The beat machine first screen: pads, grid, controls, persistence and navigation.
import test from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, watch, open, go } from './helpers.mjs';

let srv;
let browser;
test.before(async () => { srv = await startServer(); browser = await launch(); });
test.after(async () => { await browser.close(); await srv.close(); });

const KEY = 'drop-the-beat.save.v1';
const mainEvents = (page) => page.evaluate(() => {
  const { app } = window.__dtb;
  const id = app.ws.ext && app.ws.ext.machine && app.ws.ext.machine.creation;
  const c = app.ws.creations.find((x) => x.id === id);
  return c ? c.patterns[0].events.map((e) => `${e.track}@${e.on / 24 + 1}`).sort() : null;
});

async function fresh(opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1200, height: 900 }, ...opts });
  const page = await ctx.newPage();
  page.setDefaultTimeout(15000);
  const w = watch(page);
  await open(page, `${srv.base}?test=1`);
  return { ctx, page, w };
}

test('first visit opens the beat machine with a starter groove, no sound before a tap, nothing saved yet', async () => {
  const { ctx, page, w } = await fresh();
  assert.equal(await page.locator('main h1').textContent(), 'Beat machine');
  assert.match(await page.locator('[data-instructions]').textContent(), /Tap pads to hear sounds\. Tap the grid to build your beat\./);
  assert.equal(await page.locator('.pad').count(), 6);
  for (const a of ['machine-play', 'machine-stop', 'machine-tempo', 'machine-undo', 'machine-clear']) assert.equal(await page.locator(`[data-action="${a}"]`).count(), 1, a);
  assert.equal(await page.locator('.cell[data-track="kick"][aria-pressed="true"]').count(), 3, 'starter groove shown');
  assert.equal(await page.evaluate(() => window.__dtb.engine.ctx), null, 'no audio context before any interaction');
  assert.equal(await page.evaluate(() => window.__dtb.app.ws.creations.length), 0);
  assert.match(await page.locator('.mentor-name').textContent(), /DJ Penny.*Fictional DJ/);
  assert.deepEqual(w.errors, []);
  await ctx.close();
});

test('pads: one tap = one live sound through the engine; mouse, keyboard and shortcut keys; pads never add notes', async () => {
  const { ctx, page } = await fresh();
  const before = await page.locator('.cell[aria-pressed="true"]').count();
  await page.click('[data-pad="kick"]');
  let s = await page.evaluate(() => ({ n: window.__dtb.engine.stats.auditions, last: window.__dtb.engine.stats.lastAudition, state: window.__dtb.engine.ctx.state }));
  assert.deepEqual([s.n, s.last], [1, 'dtb.kick.v1'], 'exactly one trigger for one click');
  assert.equal(s.state, 'running');
  assert.match(await page.locator('[data-pad-status]').textContent(), /Kick/);
  await page.locator('[data-pad="snare"]').focus();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Space');
  s = await page.evaluate(() => ({ n: window.__dtb.engine.stats.auditions, last: window.__dtb.engine.stats.lastAudition }));
  assert.deepEqual([s.n, s.last], [3, 'dtb.snare.v1']);
  await page.locator('main h1').focus();
  await page.keyboard.press('4');
  s = await page.evaluate(() => ({ n: window.__dtb.engine.stats.auditions, last: window.__dtb.engine.stats.lastAudition }));
  assert.deepEqual([s.n, s.last], [4, 'dtb.hatc.v1']);
  await page.keyboard.down('6');
  await page.keyboard.down('6'); // auto-repeat is ignored
  await page.keyboard.up('6');
  s = await page.evaluate(() => window.__dtb.engine.stats);
  assert.equal(s.auditions, 5);
  assert.equal(s.lastAudition, 'dtb.clave.v1');
  assert.equal(await page.locator('.cell[aria-pressed="true"]').count(), before, 'pads did not place notes');
  assert.equal(await page.evaluate(() => window.__dtb.app.ws.creations.length), 0, 'pads did not save anything');
  // pads go through the protected graph: master → ceiling → listening gain
  assert.equal(await page.evaluate(() => !!window.__dtb.engine.graph.shaper), true);
  await ctx.close();
});

test('grid edits change the loop, save once and survive reload; repeat visits create no duplicate starters', async () => {
  const { ctx, page } = await fresh();
  await page.click('.cell[data-track="clap"][data-step="13"]');
  await page.locator('#save-status', { hasText: 'Saved on this device' }).waitFor();
  const ev = await mainEvents(page);
  assert.ok(ev.includes('clap@13'));
  assert.equal(await page.evaluate(() => window.__dtb.app.ws.creations.length), 1);
  for (let i = 0; i < 3; i++) { await go(page, '#/library'); await go(page, '#/'); }
  await page.reload();
  await page.waitForSelector('html[data-ready="true"]');
  assert.deepEqual(await mainEvents(page), ev);
  assert.equal(await page.locator('.cell[data-track="clap"][data-step="13"][aria-pressed="true"]').count(), 1);
  await page.click('.cell[data-track="hatO"][data-step="15"]');
  await page.locator('#save-status', { hasText: 'Saved on this device' }).waitFor();
  assert.equal(await page.evaluate((k) => JSON.parse(localStorage.getItem(k)).creations.length, KEY), 1, 'still one beat');
  // a fresh visit with no edits does not create a starter
  const ctx2 = await browser.newContext();
  const p2 = await ctx2.newPage();
  await open(p2, `${srv.base}?test=1`);
  await go(p2, '#/library'); await go(p2, '#/');
  await p2.waitForTimeout(800);
  assert.equal(await p2.evaluate((k) => localStorage.getItem(k), KEY), null);
  await ctx2.close();
  await ctx.close();
});

test('returning players keep existing creations; the machine adopts nothing of theirs and changes nothing', async () => {
  const { ctx, page } = await fresh();
  await go(page, '#/create');
  await page.click('[data-action="new-beat"]');
  await page.click('.cell[data-track="kick"][data-step="2"]');
  await page.locator('#save-status', { hasText: 'Saved on this device' }).waitFor();
  const theirs = await page.evaluate(() => JSON.stringify(window.__dtb.app.ws.creations));
  await open(page, `${srv.base}?test=1&return=1`); // a returning visit to the plain address
  assert.equal(await page.locator('main h1').textContent(), 'Beat machine');
  assert.equal(await page.evaluate(() => JSON.stringify(window.__dtb.app.ws.creations)), theirs);
  await page.click('.cell[data-track="snare"][data-step="9"]');
  await page.locator('#save-status', { hasText: 'Saved on this device' }).waitFor();
  const all = await page.evaluate(() => window.__dtb.app.ws.creations);
  assert.equal(all.length, 2);
  assert.equal(JSON.stringify(all[0]), JSON.parse(theirs).map((c) => JSON.stringify(c))[0], 'their beat untouched');
  await ctx.close();
});

test('Undo and Clear: Clear empties only this beat and is undoable', async () => {
  const { ctx, page } = await fresh();
  await go(page, '#/create');
  await page.click('[data-action="new-beat"]');
  await page.click('.cell[data-track="kick"][data-step="1"]');
  await go(page, '#/');
  await page.click('.cell[data-track="clap"][data-step="5"]');
  const other = await page.evaluate(() => JSON.stringify(window.__dtb.app.ws.creations[0]));
  const ev = await mainEvents(page);
  await page.click('[data-action="machine-clear"]');
  assert.deepEqual(await mainEvents(page), []);
  assert.equal(await page.locator('.machine-grid .cell[aria-pressed="true"]').count(), 0);
  await page.click('[data-action="machine-undo"]');
  assert.deepEqual(await mainEvents(page), ev);
  await page.click('[data-action="machine-undo"]');
  assert.ok(!(await mainEvents(page)).includes('clap@5'), 'undo also reverts grid edits');
  assert.equal(await page.evaluate(() => JSON.stringify(window.__dtb.app.ws.creations[0])), other, 'other creations untouched');
  // tempo is an undoable edit too
  await page.locator('[data-action="machine-tempo"]').fill('120');
  assert.equal(await page.evaluate(() => window.__dtb.app.ws.creations.find((c) => c.id === window.__dtb.app.ws.ext.machine.creation).tempo), 120);
  await page.click('[data-action="machine-undo"]');
  assert.equal(await page.evaluate(() => window.__dtb.app.ws.creations.find((c) => c.id === window.__dtb.app.ws.ext.machine.creation).tempo), 96);
  await ctx.close();
});

test('Play loops the beat with a step readout; Stop and navigation clean up audio', async () => {
  const { ctx, page } = await fresh();
  await page.click('[data-action="machine-play"]');
  await page.locator('[data-position]', { hasText: /Playing — beat \d, step \d+ of 16/ }).waitFor({ timeout: 5000 });
  assert.ok(await page.locator('.machine-grid .cell.now').count() > 0, 'playhead shown on the grid');
  // Loops live on the audio clock, which can run behind wall time on a busy machine: wait until
  // the audio clock has passed two whole loops, then require both to have been counted.
  const loop = await page.evaluate(() => { const e = window.__dtb.engine; return { start: e.cycleStart - e.cycle * e.timeline.musicEnd, len: e.timeline.musicEnd }; });
  await page.waitForFunction(({ start, len }) => window.__dtb.engine.ctx.currentTime >= start + 2 * len, loop, { timeout: 20000 });
  let s = await page.evaluate(() => ({ state: window.__dtb.engine.state, cycles: window.__dtb.engine.stats.cycles }));
  assert.equal(s.state, 'playing');
  assert.ok(s.cycles >= 2, `it loops (${s.cycles} loops counted)`);
  await page.click('[data-action="machine-stop"]');
  await page.waitForTimeout(400);
  s = await page.evaluate(() => ({ state: window.__dtb.engine.state, timer: window.__dtb.engine.timer, active: window.__dtb.engine.graph.activeCount() }));
  assert.deepEqual([s.state, s.timer, s.active], ['idle', null, 0]);
  assert.equal(await page.locator('[data-position]').textContent(), 'Stopped.');
  await page.click('[data-action="machine-play"]');
  await page.waitForTimeout(500);
  await page.click('[data-pad="kick"]');
  await go(page, '#/map');
  await page.waitForTimeout(400);
  s = await page.evaluate(() => ({ state: window.__dtb.engine.state, timer: window.__dtb.engine.timer, active: window.__dtb.engine.graph.activeCount() }));
  assert.deepEqual([s.state, s.timer, s.active], ['idle', null, 0]);
  await ctx.close();
});

test('phone: large pads, one part at a time, touch taps work, no horizontal scroll', async () => {
  const { ctx, page } = await fresh({ viewport: { width: 360, height: 780 }, isMobile: true, hasTouch: true });
  const r = await page.evaluate(() => {
    const pad = document.querySelector('.pad').getBoundingClientRect();
    const lanes = [...document.querySelectorAll('.machine-grid .lane')].filter((l) => getComputedStyle(l).display !== 'none').length;
    const cell = document.querySelector('.machine-grid .lane.selected .cell').getBoundingClientRect();
    return { pw: pad.width, ph: pad.height, lanes, cw: cell.width, ch: cell.height, overflow: document.documentElement.scrollWidth - innerWidth };
  });
  assert.ok(r.pw >= 44 && r.ph >= 44, `pad ${r.pw}×${r.ph}`);
  assert.ok(r.cw >= 44 && r.ch >= 44);
  assert.equal(r.lanes, 1);
  assert.ok(r.overflow <= 0, `overflow ${r.overflow}`);
  await page.tap('[data-pad="clap"]');
  assert.equal(await page.evaluate(() => window.__dtb.engine.stats.auditions), 1, 'one tap, one sound');
  // tapping a pad selects that part in the grid
  assert.equal(await page.locator('.machine-grid .lane.selected').getAttribute('data-lane'), 'clap');
  await page.tap('.machine-grid .lane.selected .cell[data-step="4"]');
  assert.ok((await mainEvents(page)).includes('clap@4'));
  await ctx.close();
});

test('lessons, map, library, save codes and the full editor stay reachable; complex beats are never flattened', async () => {
  const { ctx, page } = await fresh();
  for (const [link, h1] of [['learn', 'Learn: lessons and stops'], ['library', 'My library'], ['data', 'Save codes and storage'], ['create', 'Free Create']]) {
    await go(page, '#/');
    await page.click(`[data-link="${link}"]`);
    await page.locator('main h1', { hasText: h1 }).waitFor();
  }
  await go(page, '#/map');
  await page.click('.lesson-card[data-lesson="block"] a');
  await page.locator('main h1', { hasText: 'Block Party' }).waitFor();
  await go(page, '#/lesson/block/start');
  assert.match(await page.locator('.mentor-name').textContent(), /DJ Penny/);
  // full editor from the machine saves the starter first, then opens it
  await go(page, '#/');
  await page.click('[data-link="editor"]');
  await page.locator('.full-editor').waitFor();
  const id = await page.evaluate(() => window.__dtb.app.ws.ext.machine.creation);
  assert.ok(id);
  // make it complex in the full editor (add a 3/4 pattern), then return to the machine
  await page.selectOption('select[data-key="new-meter"]', '3/4');
  await page.click('[data-action="add-pattern"]');
  const snapshot = await page.evaluate(() => JSON.stringify(window.__dtb.app.ws.creations.find((c) => c.id === window.__dtb.app.ws.ext.machine.creation)));
  await go(page, '#/');
  await page.locator('[data-machine-complex]').waitFor();
  assert.equal(await page.evaluate(() => JSON.stringify(window.__dtb.app.ws.creations.find((c) => c.id === window.__dtb.app.ws.ext.machine.creation))), snapshot, 'not flattened');
  await page.click('[data-action="machine-new"]');
  await page.locator('.pad').first().waitFor();
  await page.click('.cell[data-track="kick"][data-step="2"]');
  const st = await page.evaluate(() => ({ n: window.__dtb.app.ws.creations.length, ptr: window.__dtb.app.ws.ext.machine.creation }));
  assert.equal(st.n, 2);
  assert.notEqual(st.ptr, id);
  await ctx.close();
});

// ---- DTBv34 regressions -------------------------------------------------------------

test('tempo Undo keeps the slider, the displayed tempo and its accessible description in sync; keyboard adjusts from there', async () => {
  const { ctx, page } = await fresh();
  const slider = page.locator('[data-action="machine-tempo"]');
  const machineTempo = () => page.evaluate(() => window.__dtb.app.ws.creations.find((c) => c.id === window.__dtb.app.ws.ext.machine.creation).tempo);
  await slider.fill('120');
  assert.equal(await machineTempo(), 120);
  await page.click('[data-action="machine-undo"]');
  assert.equal(await machineTempo(), 96);
  assert.equal(await slider.inputValue(), '96', 'slider value follows Undo');
  assert.equal(await slider.getAttribute('aria-valuetext'), '96 beats per minute');
  assert.match(await page.locator('.machine-controls .slider span').first().textContent(), /Tempo 96 BPM/);
  await slider.focus();
  await page.keyboard.press('ArrowRight');
  assert.equal(await slider.inputValue(), '97');
  assert.equal(await machineTempo(), 97, 'keyboard adjustment continues from the undone value');
  assert.equal(await slider.getAttribute('aria-valuetext'), '97 beats per minute');
  await ctx.close();
});

test('one physical press = one sound: long mouse holds, held Enter/Space and auto-repeat; quick repeated taps still each play', async () => {
  const { ctx, page } = await fresh();
  const count = () => page.evaluate(() => window.__dtb.engine.stats.auditions || 0);
  await page.locator('[data-pad="kick"]').scrollIntoViewIfNeeded();
  const box = await page.locator('[data-pad="kick"]').boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(1700);
  await page.mouse.up();
  await page.waitForTimeout(100);
  assert.equal(await count(), 1, 'a 1.7 s hold plays once');
  await page.locator('[data-pad="snare"]').focus();
  await page.keyboard.down('Enter');
  for (let i = 0; i < 4; i++) await page.keyboard.down('Enter'); // auto-repeat keydowns
  await page.keyboard.up('Enter');
  assert.equal(await count(), 2, 'held Enter plays once');
  await page.keyboard.down(' ');
  for (let i = 0; i < 4; i++) await page.keyboard.down(' ');
  await page.keyboard.up(' ');
  assert.equal(await count(), 3, 'held Space plays once');
  for (let i = 0; i < 3; i++) await page.click('[data-pad="clap"]');
  assert.equal(await count(), 6, 'three quick taps play three times');
  await page.locator('main h1').focus();
  await page.keyboard.press('2');
  assert.equal(await count(), 7, 'number shortcut still works');
  assert.equal(await page.evaluate(() => window.__dtb.app.ws.creations.length), 0, 'pads still add nothing');
  await ctx.close();
});

test('the machine never claims a save that did not happen: memory-only, pending and UNKNOWN states', async () => {
  // storage blocked → memory-only
  const ctx = await browser.newContext({ viewport: { width: 1200, height: 900 } });
  await ctx.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { configurable: true, get() { throw new DOMException('blocked', 'SecurityError'); } });
  });
  const page = await ctx.newPage();
  await open(page, `${srv.base}?test=1`);
  assert.equal(await page.evaluate(() => window.__dtb.app.mode), 'memory');
  await page.click('.cell[data-track="clap"][data-step="13"]');
  await page.waitForTimeout(800);
  const body = await page.locator('main').textContent();
  assert.ok(!/saved to your library|automatically|Saved on this device/i.test(body), body);
  assert.match(await page.locator('[data-machine-save]').textContent(), /Not saving/);
  assert.equal(await page.locator('[data-machine-save] a[href="#/data"]').count(), 1, 'export guidance offered');
  await ctx.close();

  // writer mode: pending → saved, then an UNKNOWN save is reported as unknown, not saved
  const { ctx: c2, page: p2 } = await fresh();
  await p2.click('.cell[data-track="clap"][data-step="13"]');
  const pending = await p2.locator('[data-machine-save]').textContent();
  assert.match(pending, /Saving soon|Saving…/);
  assert.ok(!/null|undefined|\.\.|…\./.test(pending), `clean wording: ${pending}`);
  await p2.locator('[data-machine-save]', { hasText: 'Saved on this device' }).waitFor();
  await p2.evaluate((k) => {
    const orig = Storage.prototype.setItem;
    let done = false;
    Storage.prototype.setItem = function patched(key, value) { if (key === k && !done) { done = true; return undefined; } return orig.call(this, key, value); };
  }, KEY);
  await p2.click('.cell[data-track="clap"][data-step="15"]');
  await p2.locator('[data-machine-save]', { hasText: 'Save status unknown' }).waitFor({ timeout: 5000 });
  assert.ok(!/Saved on this device/.test(await p2.locator('[data-machine-save]').textContent()));
  assert.equal(await p2.locator('[data-machine-save] a[href="#/data"]').count(), 1);
  await c2.close();
});

// ---- stage, grooves, swing, challenges, export/share, art ----------------------------

test('the courtyard stage reacts only to notes that actually play, and never while stopped', async () => {
  const { ctx, page, w } = await fresh();
  await page.selectOption('[data-action="machine-groove"]', 'empty');
  for (const s of [1, 5, 9, 13]) await page.click(`.cell[data-track="hatC"][data-step="${s}"]`);
  await page.waitForTimeout(300);
  const before = await page.evaluate(() => (() => { const d = { ...document.querySelector('.stage').dataset }; delete d.energy; return d; })());
  assert.deepEqual(before, {}, 'no reactions before any sound');
  await page.click('[data-action="machine-play"]');
  await page.waitForTimeout(2800);
  await page.click('[data-action="machine-stop"]');
  const after = await page.evaluate(() => (() => { const d = { ...document.querySelector('.stage').dataset }; delete d.energy; return d; })());
  assert.ok(Number(after.hat) >= 4, `hats lit the lights (${after.hat})`);
  assert.equal(after.kick, undefined, 'no kick in the beat → speakers never pulsed');
  assert.equal(after.clap, undefined);
  await page.waitForTimeout(600);
  const settled = await page.evaluate(() => (() => { const d = { ...document.querySelector('.stage').dataset }; delete d.energy; return d; })());
  assert.deepEqual(settled, after, 'nothing animates after Stop');
  await page.click('[data-pad="kick"]');
  await page.waitForTimeout(200);
  assert.equal(await page.evaluate(() => document.querySelector('.stage').dataset.kick), '1', 'a pad tap is a real note too');
  assert.deepEqual(w.errors, []);
  await ctx.close();
});

test('grooves load as one undoable edit; swing slider stays in sync through Undo', async () => {
  const { ctx, page } = await fresh();
  await page.selectOption('[data-action="machine-groove"]', 'house');
  let ev = await mainEvents(page);
  assert.ok(ev.includes('kick@5') && ev.includes('hatO@15') && ev.includes('clap@13'));
  assert.equal(await page.locator('[data-action="machine-tempo"]').inputValue(), '122');
  await page.click('[data-action="machine-undo"]');
  ev = await mainEvents(page);
  assert.ok(!ev.includes('hatO@15') && ev.includes('kick@11'), 'starter groove back');
  assert.equal(await page.locator('[data-action="machine-tempo"]').inputValue(), '96');
  await page.selectOption('[data-action="machine-groove"]', 'clave');
  assert.match(await page.locator('[data-pad="perc"]').textContent(), /Clave/);
  const swing = page.locator('[data-action="machine-swing"]');
  await swing.fill('66');
  assert.equal(await page.evaluate(() => window.__dtb.app.ws.creations.find((c) => c.id === window.__dtb.app.ws.ext.machine.creation).swing), 66);
  await page.click('[data-action="machine-undo"]');
  assert.equal(await swing.inputValue(), '50');
  assert.equal(await swing.getAttribute('aria-valuetext'), '50 percent');
  await ctx.close();
});

test('DJ Penny’s challenge levels: met only by editing, remembered after reload, next level unlocks after six', async () => {
  const { ctx, page } = await fresh();
  const box = page.locator('[data-challenge]');
  assert.match(await box.textContent(), /Four on the floor/);
  assert.equal(await box.locator('[data-challenge-met]').getAttribute('data-challenge-met'), 'no');
  assert.equal(await page.locator('[data-level="groove"]').isDisabled(), true, 'level 2 starts locked');
  for (const st of [5, 13]) await page.click(`.cell[data-track="kick"][data-step="${st}"]`);
  assert.equal(await box.locator('[data-challenge-met]').getAttribute('data-challenge-met'), 'yes');
  await page.locator('#save-status', { hasText: 'Saved on this device' }).waitFor();
  let met = await page.evaluate(() => window.__dtb.app.ws.ext.machine.met);
  assert.deepEqual(met, ['four']);
  // meet five more through the real controls
  await page.click('[data-challenge-id="offbeat"]');
  await page.click('[data-key="pick-hatO"]');
  for (const st of [3, 7, 11, 15]) await page.click(`.cell[data-track="hatO"][data-step="${st}"]`);
  await page.click('[data-challenge-id="swing"]');
  await page.locator('[data-action="machine-swing"]').fill('64');
  // changed in DTBv64: swing alone does not meet "Swing it" while every hit is on an odd step
  assert.equal(await box.locator('[data-challenge-met]').getAttribute('data-challenge-met'), 'no', 'nothing on an in-between step yet');
  await page.click('[data-key="pick-hatC"]');
  await page.click('.cell[data-track="hatC"][data-step="2"]');
  assert.equal(await box.locator('[data-challenge-met]').getAttribute('data-challenge-met'), 'yes', 'a hat on step 2 gives swing something to move');
  await page.click('[data-challenge-id="warmuptempo"]');
  await page.locator('[data-action="machine-tempo"]').fill('88');
  await page.click('[data-challenge-id="lock"]');
  await page.click('[data-key="pick-bass"]');
  for (const st of [1, 5]) await page.click(`.cell[data-track="bass"][data-step="${st}"]`);
  await page.click('[data-challenge-id="clave"]');
  await page.click('[data-key="pick-perc"]');
  await page.selectOption('select[data-key="perc-sound"]', 'dtb.clave.v1');
  for (const st of [1, 4, 7, 11, 13]) await page.click(`.cell[data-track="perc"][data-step="${st}"]`);
  met = await page.evaluate(() => window.__dtb.app.ws.ext.machine.met);
  assert.equal(met.length, 6, JSON.stringify(met));
  assert.equal(await page.locator('[data-level="groove"]').isDisabled(), false, 'level 2 unlocked');
  // a beat that already meets a challenge on arrival does not count it again
  await page.locator('#save-status', { hasText: 'Saved on this device' }).waitFor();
  await page.reload();
  await page.waitForSelector('html[data-ready="true"]');
  assert.equal((await page.evaluate(() => window.__dtb.app.ws.ext.machine.met)).length, 6, 'remembered after reload');
  await page.click('[data-level="groove"]');
  assert.match(await box.textContent(), /Syncopated snap/);
  await ctx.close();
});

test('Space bar plays and stops the machine; the quick-start tip can be dismissed and goes away after the first edit', async () => {
  const { ctx, page } = await fresh();
  assert.equal(await page.locator('[data-tip]').count(), 1);
  await page.click('[data-action="tip-dismiss"]');
  assert.equal(await page.locator('[data-tip]').count(), 0);
  await page.locator('main h1').focus();
  await page.keyboard.press(' ');
  await page.waitForTimeout(400);
  assert.equal(await page.evaluate(() => window.__dtb.engine.state), 'playing');
  await page.keyboard.press(' ');
  await page.waitForTimeout(200);
  assert.equal(await page.evaluate(() => window.__dtb.engine.state), 'idle');
  // Space on a grid cell still toggles the cell, not playback
  await page.locator('.cell[data-track="kick"][data-step="2"]').focus();
  await page.keyboard.press(' ');
  assert.equal(await page.evaluate(() => window.__dtb.engine.state), 'idle');
  assert.ok((await mainEvents(page)).includes('kick@2'));
  const ctx2 = await browser.newContext();
  const p2 = await ctx2.newPage();
  await open(p2, `${srv.base}?test=1`);
  await p2.click('.cell[data-track="clap"][data-step="9"]');
  assert.equal(await p2.locator('[data-tip]').count(), 0, 'first edit hides the tip');
  await ctx2.close();
  await ctx.close();
});

test('Export WAV and Share link open from the machine; art appears on the machine, the map and in Block Party', async () => {
  const { ctx, page } = await fresh();
  await page.click('[data-action="machine-export"]');
  await page.locator('dialog [data-action="render"]').waitFor();
  await page.keyboard.press('Escape');
  await page.click('[data-action="machine-share"]');
  assert.match(await page.locator('[data-share-link]').inputValue(), /#share=DTB1:C\./);
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('.machine-head .art-penny').count(), 1);
  assert.equal(await page.locator('.stage .stage-art').count(), 1);
  await go(page, '#/map');
  assert.equal(await page.locator('.lesson-card .art-icon').count(), 6);
  assert.equal(await page.locator('.stop-card .art-icon').count(), 3);
  await go(page, '#/lesson/block/start');
  assert.equal(await page.locator('.block.mentor .art-penny').count(), 1);
  await ctx.close();
});

test('the crowd reacts to what the beat contains: energy, a named change, and the next idea', async () => {
  const { ctx, page, w } = await fresh();
  const energy = () => page.evaluate(() => Number(document.querySelector('.crowd-meter').dataset.energy));
  const start = await energy();
  assert.ok(start > 0, 'starter groove has some energy');
  assert.match(await page.locator('[data-crowd-say]').textContent(), /react to what you actually put in the beat/);
  await page.click('.cell[data-track="snare"][data-step="5"]');
  assert.match(await page.locator('[data-crowd-say]').textContent(), /took away a backbeat/);
  assert.ok(await energy() < start, 'losing the backbeat lowers the energy');
  assert.match(await page.locator('[data-crowd-idea]').textContent(), /steps 5 and 13/);
  await page.click('.cell[data-track="snare"][data-step="5"]');
  assert.match(await page.locator('[data-crowd-say]').textContent(), /That's a backbeat! .*clap along/);
  assert.equal(await energy(), start);
  assert.equal(await page.getAttribute('.crowd-meter', 'aria-valuenow'), String(start));
  assert.ok(['low', 'mid', 'high'].includes(await page.evaluate(() => document.querySelector('.stage').dataset.energy)));
  assert.deepEqual(w.errors, []);
  await ctx.close();
});

test('compare: after an edit, "Hear before" plays the old beat and "Hear now" the new one', async () => {
  const { ctx, page, w } = await fresh();
  assert.equal(await page.locator('[data-compare]').isHidden(), true, 'nothing to compare before an edit');
  await page.click('.cell[data-track="clap"][data-step="13"]');
  assert.equal(await page.locator('[data-compare]').isHidden(), false);
  const claps = () => page.evaluate(() => window.__dtb.engine.timeline ? window.__dtb.engine.timeline.events.filter((e) => e.track === 'clap').length : -1);
  await page.click('[data-key="ab-before"]');
  await page.waitForFunction(() => window.__dtb.engine.state === 'playing');
  assert.equal(await claps(), 0, 'before: no clap');
  await page.click('[data-key="ab-now"]');
  await page.waitForFunction(() => window.__dtb.engine.state === 'playing');
  assert.ok(await claps() >= 1, 'now: the clap is there');
  await page.click('[data-action="machine-stop"]');
  assert.deepEqual(w.errors, []);
  await ctx.close();
});

test('perform: two loops for the crowd, a reaction at the end, and a best show that survives reload', async () => {
  const { ctx, page, w } = await fresh();
  await page.click('[data-key="perform"]');
  await page.waitForSelector('[data-show-result] .show-cheer', { timeout: 20000 });
  const cheer = await page.locator('[data-show-result] .show-cheer').textContent();
  assert.match(cheer, /energy \d+\/100/);
  assert.match(await page.locator('[data-show-result]').textContent(), /Your first show/);
  const best = await page.evaluate(() => window.__dtb.app.ws.ext.machine.bestShow);
  assert.ok(Number.isInteger(best) && best > 0);
  await page.waitForTimeout(1200);
  await page.reload();
  await page.waitForSelector('html[data-ready="true"]');
  assert.match(await page.locator('[data-best-show]').textContent(), new RegExp(`Best show: ${best}/100`));
  assert.deepEqual(w.errors, []);
  await ctx.close();
});

test('Free Create beats get the crowd too: energy, change notes and before/now', async () => {
  const { ctx, page, w } = await fresh();
  const id = await page.evaluate(() => {
    const { model, workspace, app_mod } = window.__dtb;
    let c = model.newCreation({ origin: { kind: 'free' } });
    for (const s of [0, 8]) c = model.toggleStep(c, c.main, 'kick', s, 24);
    app_mod.update((ws) => workspace.putCreation(ws, c));
    return c.id;
  });
  await page.evaluate((x) => { location.hash = `#/beat/${x}`; }, id);
  await page.waitForSelector('[data-crowd]');
  assert.match(await page.locator('[data-crowd-idea]').textContent(), /steps 5 and 13/);
  await page.click('.cell[data-track="clap"][data-step="5"]');
  await page.click('.cell[data-track="clap"][data-step="13"]');
  assert.match(await page.locator('[data-crowd-say]').textContent(), /backbeat/i);
  assert.equal(await page.locator('[data-compare]').isHidden(), false);
  assert.deepEqual(w.errors, []);
  await ctx.close();
});

test('"Show me" puts the next idea into the beat as one edit, and Undo takes it back', async () => {
  const { ctx, page, w } = await fresh();
  await page.click('.cell[data-track="snare"][data-step="5"]'); // remove the backbeat
  assert.match(await page.locator('[data-crowd-idea]').textContent(), /steps 5 and 13/);
  const before = await page.locator('.cell[data-track="snare"][aria-pressed="true"]').count();
  await page.click('[data-action="show-me"]');
  assert.equal(await page.locator('.cell[data-track="snare"][data-step="5"][aria-pressed="true"]').count(), 1, 'backbeat added');
  assert.match(await page.locator('[data-crowd-say]').textContent(), /backbeat/i);
  await page.click('[data-action="machine-undo"]');
  assert.equal(await page.locator('.cell[data-track="snare"][aria-pressed="true"]').count(), before, 'one Undo removes the whole idea');
  assert.deepEqual(w.errors, []);
  await ctx.close();
});

test('new grooves load as one undoable edit; Shuffle also sets its swing', async () => {
  const { ctx, page, w } = await fresh();
  for (const id of ['funk', 'trap', 'dembow']) {
    await page.selectOption('[data-action="machine-groove"]', id);
    assert.ok(await page.locator('.cell[data-track="kick"][aria-pressed="true"]').count() >= 4, id);
  }
  assert.equal(await page.locator('.cell[data-track="snare"][data-step="4"][aria-pressed="true"]').count(), 1, 'dembow snare on 4');
  await page.selectOption('[data-action="machine-groove"]', 'shuffle');
  assert.equal(await page.inputValue('[data-action="machine-swing"]'), '66');
  await page.click('[data-action="machine-undo"]');
  assert.equal(await page.locator('.cell[data-track="snare"][data-step="4"][aria-pressed="true"]').count(), 1, 'undo brings back dembow');
  assert.notEqual(await page.inputValue('[data-action="machine-swing"]'), '66');
  assert.deepEqual(w.errors, []);
  await ctx.close();
});

test('a groove without its own swing resets swing to 50%, so Shuffle never leaks (Vibe DTBv50 repair)', async () => {
  const { ctx, page, w } = await fresh();
  await page.selectOption('[data-action="machine-groove"]', 'shuffle');
  assert.equal(await page.inputValue('[data-action="machine-swing"]'), '66');
  for (const id of ['starter', 'boombap', 'house', 'empty']) {
    await page.selectOption('[data-action="machine-groove"]', id);
    assert.equal(await page.inputValue('[data-action="machine-swing"]'), '50', `swing after ${id}`);
  }
  await page.click('[data-action="machine-undo"]');
  assert.equal(await page.inputValue('[data-action="machine-swing"]'), '50', 'undo of a non-swing groove keeps 50');
  await page.selectOption('[data-action="machine-groove"]', 'shuffle');
  await page.click('[data-action="machine-undo"]');
  assert.equal(await page.inputValue('[data-action="machine-swing"]'), '50', 'undo of Shuffle brings back the earlier swing');
  assert.deepEqual(w.errors, []);
  await ctx.close();
});

test('One drop, Techno, Disco, Afrobeat and Surprise me load real grooves (Vibe DTBv50 grooves)', async () => {
  const { ctx, page, w } = await fresh();
  const tempo = () => page.inputValue('[data-action="machine-tempo"]');
  const on = (track, step) => page.locator(`.cell[data-track="${track}"][data-step="${step}"][aria-pressed="true"]`).count();
  await page.selectOption('[data-action="machine-groove"]', 'onedrop');
  assert.equal(await tempo(), '76');
  assert.equal(await on('kick', 9), 1); assert.equal(await on('kick', 1), 0);
  await page.selectOption('[data-action="machine-groove"]', 'techno');
  assert.equal(await tempo(), '130'); assert.equal(await on('hatC', 2), 1);
  await page.selectOption('[data-action="machine-groove"]', 'disco');
  assert.equal(await tempo(), '116'); assert.equal(await on('hatO', 3), 1);
  await page.selectOption('[data-action="machine-groove"]', 'afrobeat');
  assert.equal(await tempo(), '102'); assert.equal(await on('kick', 6), 1);
  for (let i = 0; i < 6; i++) {
    await page.selectOption('[data-action="machine-groove"]', 'surprise');
    assert.equal(await page.inputValue('[data-action="machine-groove"]'), '', 'select resets');
    assert.ok(await page.locator('.cell[aria-pressed="true"]').count() > 0, 'surprise is never the empty grid');
  }
  assert.deepEqual(w.errors, []);
  await ctx.close();
});

// DTBv59: Shuffle's 66% swing must be audible. Swing delays only the even one-based steps
// (isSwungTick), so the preset now has closed hats on all 16 steps. Checked through the real
// groove select and the real buildTimeline, over two loops.
test('Shuffle: hats on all 16 steps; at 66% exactly the eight even-step hats are delayed, by 0.32 of a sixteenth', async () => {
  const { ctx, page, w } = await fresh();
  await page.selectOption('[data-action="machine-groove"]', 'shuffle');
  const r = await page.evaluate(() => {
    const { app, timeline, model } = window.__dtb;
    const c = app.ws.creations.find((x) => x.id === app.ws.ext.machine.creation);
    const pick = (tl) => ({ musicEnd: tl.musicEnd, events: tl.events.map((e) => ({ track: e.track, t: e.t, dur: e.dur, vel: e.vel, sound: e.sound })) });
    return {
      tempo: c.tempo, swing: c.swing,
      pattern: model.getPattern(c, c.main).events.map((e) => ({ track: e.track, on: e.on, gate: e.gate, vel: e.vel })),
      at66: pick(timeline.buildTimeline(c, { loops: 2 })),
      at50: pick(timeline.buildTimeline(model.setSwing(c, 50), { loops: 2 })),
    };
  });
  const eps = 1e-9;
  const d = 60 / (92 * 4);
  assert.equal(r.tempo, 92);
  assert.equal(r.swing, 66);
  const steps = (track) => r.pattern.filter((e) => e.track === track).map((e) => e.on / 24 + 1).sort((a, b) => a - b);
  assert.deepEqual(steps('kick'), [1, 9, 11]);
  assert.deepEqual(steps('snare'), [5, 13]);
  assert.deepEqual(steps('hatC'), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]);
  assert.equal(r.pattern.length, 21, '3 kicks + 2 snares + 16 closed hats');
  for (const e of r.pattern) { assert.equal(e.gate, 24); assert.equal(e.vel, 100); }
  for (const [label, tl, late] of [['66%', r.at66, 0.32 * d], ['50%', r.at50, 0]]) {
    assert.equal(tl.events.length, 42, `${label}: 21 events per loop, two loops`);
    assert.ok(Math.abs(tl.musicEnd - 2 * (60 / 23)) < eps, `${label}: two bars of music last 2 × 60/23 s`);
    const expected = [];
    for (let loop = 0; loop < 2; loop++) for (const e of r.pattern) {
      const s = e.on / 24 + 1;
      expected.push({ track: e.track, t: loop * 16 * d + (s - 1) * d + (s % 2 === 0 ? late : 0) });
    }
    const order = (a, b) => a.t - b.t || a.track.localeCompare(b.track);
    const got = [...tl.events].sort(order);
    expected.sort(order);
    got.forEach((e, i) => {
      assert.equal(e.track, expected[i].track, `${label} event ${i} track`);
      assert.ok(Math.abs(e.t - expected[i].t) < eps, `${label} event ${i} (${e.track}) at ${e.t}, expected ${expected[i].t}`);
      assert.ok(Math.abs(e.dur - d) < eps, `${label} event ${i} length`);
      assert.ok(Math.abs(e.vel - 100 / 127) < eps, `${label} event ${i} velocity`);
    });
    const delayed = got.filter((e) => Math.abs(e.t / d - Math.round(e.t / d)) > 1e-6);
    assert.equal(delayed.length, late ? 16 : 0, `${label}: eight delayed events per loop`);
    assert.ok(delayed.every((e) => e.track === 'hatC'), `${label}: only hats are delayed`);
    const hats = got.filter((e) => e.track === 'hatC').map((e) => e.t);
    hats.push(tl.musicEnd); // step 16 → the next loop's step 1
    for (let i = 1; i < hats.length; i++) {
      const want = late ? (i % 2 ? 1.32 * d : 0.68 * d) : d;
      assert.ok(Math.abs(hats[i] - hats[i - 1] - want) < eps, `${label}: hat interval ${i} is ${hats[i] - hats[i - 1]}, expected ${want}`);
    }
  }
  const lateHat = r.at66.events.filter((e) => e.track === 'hatC')[1].t - r.at50.events.filter((e) => e.track === 'hatC')[1].t;
  assert.ok(Math.abs(lateHat - 6 / 115) < eps, `step-2 hat is ${lateHat} s later at 66% than at 50% (6/115 s)`);
  // the same sound is used by every hat; tempo and swing were set by the one groove edit
  assert.equal(new Set(r.at66.events.filter((e) => e.track === 'hatC').map((e) => e.sound)).size, 1);
  await page.click('[data-action="machine-undo"]');
  assert.notEqual(await page.inputValue('[data-action="machine-swing"]'), '66', 'Undo takes the Shuffle edit back');
  assert.deepEqual(w.errors, []);
  await ctx.close();
});

test('swing says when it has nothing to move: hint on odd-only beats, gone once a hit is on an in-between step (DTBv64)', async () => {
  const { ctx, page, w } = await fresh();
  const hint = page.locator('[data-swing-hint]');
  assert.equal(await hint.isVisible(), false, 'no hint at 50%');
  await page.locator('[data-action="machine-swing"]').fill('62');
  assert.equal(await page.inputValue('[data-action="machine-swing"]'), '62');
  assert.equal(await hint.isVisible(), true, 'starter groove has hits only on odd steps');
  assert.equal(await page.locator('.crowd-has li', { hasText: 'Swing' }).count(), 0, 'the crowd does not credit swing it cannot hear');
  await page.locator('.cell[data-track="hatC"][data-step="2"]').click();
  assert.equal(await hint.isVisible(), false, 'a hit on step 2 gives swing something to move');
  await page.selectOption('[data-action="machine-groove"]', 'starter');
  assert.equal(await hint.isVisible(), false, 'starter resets swing to 50%');
  await page.selectOption('[data-action="machine-groove"]', 'shuffle');
  assert.equal(await hint.isVisible(), false, 'Shuffle has hats on the even steps');
  assert.deepEqual(w.errors, []);
  await ctx.close();
});
