// The Studio module (studio.html): song writing, the desk, sessions, cross-page links and
// shared saves with Drop the Beat.
import test from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, watch, open, go } from './helpers.mjs';

let srv;
let browser;
test.before(async () => { srv = await startServer(); browser = await launch(); });
test.after(async () => { await browser.close(); await srv.close(); });

const KEY = 'drop-the-beat.save.v1';

async function fresh(opts = {}, path = 'studio.html?test=1') {
  const ctx = await browser.newContext({ viewport: { width: 1200, height: 900 }, ...opts });
  const page = await ctx.newPage();
  page.setDefaultTimeout(15000);
  const w = watch(page);
  await open(page, `${srv.base}${path}`);
  return { ctx, page, w };
}

async function writeSong(page, mood = 'sunny', form = 'short') {
  await go(page, '#/new');
  await page.click(`[data-mood="${mood}"] .mood-pick`);
  await page.click(`[data-form="${form}"]`);
  await page.click('[data-action="write-song"]');
  await page.waitForSelector('[data-desk]');
  return page.evaluate(() => location.hash.split('/')[2]);
}
const song = (page, id) => page.evaluate((x) => window.__dtb.app.ws.creations.find((c) => c.id === x), id);
const waitSaved = (page) => page.waitForFunction(() => document.querySelector('#save-status').dataset.save === 'saved', null, { timeout: 8000 });
const setRange = (page, sel, v) => page.$eval(sel, (el, val) => { el.value = String(val); el.dispatchEvent(new Event('change', { bubbles: true })); }, v);

test('the Studio opens as its own module: Knobs (fictional), no sound before a tap, nothing saved, links both ways', async () => {
  const { ctx, page, w } = await fresh();
  assert.equal(await page.locator('main h1').textContent(), 'The Studio');
  assert.match(await page.locator('[data-knobs]').first().textContent(), /Knobs.*Fictional robot.*made-up robot/);
  assert.equal(await page.locator('.room svg').count(), 1, 'control room art');
  assert.equal(await page.evaluate(() => window.__dtb.engine.ctx), null, 'no audio context before interaction');
  assert.equal(await page.evaluate(() => window.__dtb.app.ws.creations.length), 0);
  assert.match(await page.locator('#save-status').textContent(), /Nothing to save yet/);
  assert.match(await page.locator('footer').textContent(), /no microphone or recording/);
  assert.equal(await page.locator('[data-cross="dtb"]').getAttribute('href'), 'index.html');
  await page.click('[data-cross="dtb"]');
  await page.waitForSelector('html[data-ready="true"]');
  assert.equal(await page.locator('main h1').textContent(), 'Beat machine');
  assert.equal(await page.locator('[data-cross="studio"]').getAttribute('href'), 'studio.html');
  assert.deepEqual(w.errors, []);
  await ctx.close();
});

test('Knobs writes a song from the wizard; it saves, survives reload and shows in the Drop the Beat library', async () => {
  const { ctx, page, w } = await fresh();
  const id = await writeSong(page, 'chill', 'full');
  const c = await song(page, id);
  assert.deepEqual(c.ext.studio, { v: 1, mood: 'chill', form: 'full' });
  assert.equal(c.sections.length, 8);
  assert.equal(await page.locator('.tl-block').count(), 8);
  assert.match(await page.locator('[data-song-meta]').textContent(), /Chill · 8 sections · 32 bars · 1:31 · 84 BPM/);
  await waitSaved(page);
  await page.reload();
  await page.waitForSelector('[data-desk]');
  assert.equal(await page.locator('.tl-block').count(), 8, 'desk reopens after reload');
  await page.goto(`${srv.base}index.html?test=1#/library`);
  await page.waitForSelector('html[data-ready="true"]');
  const link = page.locator(`[data-open-studio="${id}"]`);
  assert.equal(await link.count(), 1);
  await link.click();
  await page.waitForSelector('[data-desk]');
  assert.equal(await page.evaluate(() => location.pathname.endsWith('studio.html')), true);
  assert.deepEqual(w.errors, []);
  await ctx.close();
});

test('timeline: select, repeat, move, add (copy, same, empty), own copy for shared patterns, remove, and Undo', async () => {
  const { ctx, page, w } = await fresh();
  const id = await writeSong(page, 'sunny', 'full');
  const roles = async () => (await song(page, id)).sections.map((s) => `${s.role}${s.repeats > 1 ? 'x' + s.repeats : ''}`).join(',');
  assert.equal(await roles(), 'intro,verse,chorus,verse,chorus,bridge,chorus,outro');
  await page.click('[data-section="2"]');
  assert.equal(await page.getAttribute('[data-section="2"]', 'aria-pressed'), 'true');
  assert.match(await page.locator('.editor-head h2').textContent(), /Edit: Chorus/);
  assert.match(await page.locator('[data-shared]').textContent(), /used by 3 sections/);
  await page.click('[data-action="rep-plus"]');
  assert.equal(await roles(), 'intro,verse,chorusx2,verse,chorus,bridge,chorus,outro');
  await page.click('[data-action="move-left"]');
  assert.equal(await roles(), 'intro,chorusx2,verse,verse,chorus,bridge,chorus,outro');
  assert.equal(await page.getAttribute('[data-section="1"]', 'aria-pressed'), 'true', 'selection follows the move');
  await page.click('[data-action="undo"]');
  await page.click('[data-action="undo"]');
  assert.equal(await roles(), 'intro,verse,chorus,verse,chorus,bridge,chorus,outro', 'two undos restore the order');
  // own copy of a shared pattern
  await page.click('[data-section="6"]');
  const pBefore = (await song(page, id)).patterns.length;
  await page.click('[data-action="own-copy"]');
  let c = await song(page, id);
  assert.equal(c.patterns.length, pBefore + 1);
  assert.notEqual(c.sections[6].pattern, c.sections[2].pattern);
  // add a break using an empty pattern after section 6
  await page.selectOption('[data-add-role]', 'break');
  await page.selectOption('[data-add-from]', 'empty');
  await page.click('[data-action="add-section"]');
  c = await song(page, id);
  assert.equal(c.sections[7].role, 'break');
  assert.equal(c.patterns.find((p) => p.id === c.sections[7].pattern).events.length, 0);
  assert.equal(await page.getAttribute('[data-section="7"]', 'aria-pressed'), 'true');
  // same pattern
  await page.selectOption('[data-add-role]', 'outro');
  await page.selectOption('[data-add-from]', 'same');
  await page.click('[data-action="add-section"]');
  c = await song(page, id);
  assert.equal(c.sections[8].pattern, c.sections[7].pattern);
  await page.click('[data-action="remove-section"]');
  assert.equal((await song(page, id)).sections.length, 9);
  assert.deepEqual(w.errors, []);
  await ctx.close();
});

test('keyboard: desk controls keep focus after they rebuild their part of the page', async () => {
  const { ctx, page, w } = await fresh();
  await writeSong(page, 'sunny', 'full');
  const pressKeeps = async (sel, key) => {
    await page.focus(sel);
    await page.keyboard.press('Enter');
    assert.equal(await page.evaluate(() => document.activeElement.dataset.key || document.activeElement.tagName), key, sel);
  };
  await pressKeeps('[data-action="next-tip"]', 'next-tip');
  await pressKeeps('[data-scope="pattern"]', 'scope-pattern');
  const tl = await page.getAttribute('[data-section="2"]', 'data-key');
  await pressKeeps('[data-section="2"]', tl);
  await pressKeeps('[data-action="rep-plus"]', 'rep-plus');
  await pressKeeps('[data-part="bass"]', 'part-bass');
  await page.focus('[data-sec-role]');
  await page.selectOption('[data-sec-role]', 'bridge');
  assert.equal(await page.evaluate(() => document.activeElement.dataset.key), 'sec-role', 'a select that rebuilds keeps focus too');
  assert.deepEqual(w.errors, []);
  await ctx.close();
});

test('playback: the control room, meters and playhead follow real notes only; Stop and leaving clean up', async () => {
  const { ctx, page, w } = await fresh();
  await writeSong(page, 'bouncy', 'short');
  assert.deepEqual(await page.evaluate(() => ({ ...document.querySelector('.room').dataset })), {}, 'nothing reacts before sound');
  await page.click('[data-section="2"]'); // chorus: full drums
  await page.click('[data-scope="pattern"]');
  await page.click('.desk-transport .btn.play');
  await page.waitForTimeout(2600);
  const during = await page.evaluate(() => ({ ...document.querySelector('.room').dataset }));
  assert.ok(Number(during.kick) >= 3, `kick pulsed the monitors (${during.kick})`);
  assert.ok(Number(during.hat) >= 4 && Number(during.bass) >= 1 && Number(during.tune) >= 1, JSON.stringify(during));
  assert.equal(await page.locator('.playhead').isHidden(), false, 'playhead shows while playing');
  assert.equal(await page.locator('.tl-block.playing').count(), 1);
  const hits = await page.$eval('[data-strip="kick"] .meter', (m) => Number(m.dataset.hits || 0));
  assert.ok(hits >= 3, `kick meter moved (${hits})`);
  await page.click('.desk-transport .btn.play'); // Stop
  await page.waitForTimeout(300);
  const after = await page.evaluate(() => ({ ...document.querySelector('.room').dataset }));
  await page.waitForTimeout(600);
  assert.deepEqual(await page.evaluate(() => ({ ...document.querySelector('.room').dataset })), after, 'nothing animates after Stop');
  assert.equal(await page.locator('.playhead').isHidden(), true);
  // play the song then leave the page: audio stops
  await page.click('[data-scope="arrangement"]');
  await page.click('.desk-transport .btn.play');
  await page.waitForTimeout(500);
  await go(page, '#/sessions');
  assert.equal(await page.evaluate(() => window.__dtb.engine.state), 'idle');
  assert.deepEqual(w.errors, []);
  await ctx.close();
});

test('sessions: nothing counts on arrival; an edit that makes one pass counts once, is remembered and survives reload', async () => {
  const { ctx, page, w } = await fresh();
  const id = await writeSong(page, 'sunny', 'short');
  assert.equal(await page.locator('.desk-session.done').count(), 0);
  await setRange(page, 'input[data-key="swing"]', 62);
  await page.waitForFunction(() => (window.__dtb.app.ws.ext?.studio?.met || []).includes('swing'));
  assert.equal(await page.locator('[data-desk-session="swing"].done').count(), 1);
  // Undo, then make it pass again: still counted once
  await page.click('[data-action="undo"]');
  await setRange(page, 'input[data-key="swing"]', 64);
  assert.deepEqual(await page.evaluate(() => window.__dtb.app.ws.ext.studio.met), ['swing']);
  // wide mix through the channel strips
  await setRange(page, 'input[data-pan="hatC"]', -50);
  await setRange(page, 'input[data-pan="perc"]', 40);
  await page.waitForFunction(() => window.__dtb.app.ws.ext.studio.met.includes('wide'));
  // lead up front
  await setRange(page, 'input[data-level="melody"]', 80);
  await page.waitForFunction(() => window.__dtb.app.ws.ext.studio.met.includes('lead'));
  await waitSaved(page);
  await page.reload();
  await page.waitForSelector('[data-desk]');
  await go(page, '#/sessions');
  assert.match(await page.locator('[data-sessions-done]').textContent(), /3 of 8 sessions done/);
  assert.equal(await page.locator('.session-card.done').count(), 3);
  // a song that already meets a session on arrival does not count it
  await go(page, `#/song/${id}`);
  assert.match(await page.locator('[data-desk-session="swing"]').textContent(), /Find the swing/);
  assert.deepEqual(w.errors, []);
  await ctx.close();
});

test('Knobs’ helpers: chords, bass from chords and melody suggestions are single undoable edits', async () => {
  const { ctx, page, w } = await fresh();
  const id = await writeSong(page, 'sunny', 'short');
  await page.click('[data-section="1"]');
  const pid = (await song(page, id)).sections[1].pattern;
  const notes = async (track) => (await song(page, id)).patterns.find((p) => p.id === pid).events.filter((e) => e.track === track).map((e) => `${e.on}:${e.midi}`).sort().join(' ');
  await page.click('[data-part="harmony"]');
  await page.selectOption('[data-prog]', 'lift');
  await page.click('[data-action="use-prog"]');
  const harm = await notes('harmony');
  assert.match(harm, /^0:60 0:65 0:69 /, 'bar 1 is F');
  await page.click('[data-part="bass"]');
  await page.click('[data-action="bass-helper"]');
  assert.match(await notes('bass'), /^0:41/, 'bass starts on the F root');
  await page.click('[data-part="melody"]');
  const mel0 = await notes('melody');
  await page.click('[data-action="melody-helper"]');
  const mel1 = await notes('melody');
  assert.ok(mel1.length > 0);
  await page.click('[data-action="undo"]');
  assert.equal(await notes('melody'), mel0, 'Undo restores the earlier melody');
  assert.equal(await page.locator('.melody-grid, [class*="melody"]').count() > 0, true);
  assert.deepEqual(w.errors, []);
  await ctx.close();
});

test('a beat becomes a NEW song; the original beat is unchanged', async () => {
  const { ctx, page, w } = await fresh();
  const beatId = await page.evaluate(() => {
    const { model, workspace, app_mod } = window.__dtb;
    let c = model.newCreation({ origin: { kind: 'free' } });
    for (const s of [0, 4, 8, 12]) c = model.toggleStep(c, c.main, 'kick', s, 24);
    app_mod.update((ws) => workspace.putCreation(ws, c));
    return c.id;
  });
  const before = JSON.stringify(await song(page, beatId));
  await go(page, '#/songs');
  await page.click(`[data-beat="${beatId}"] [data-action="from-beat"]`);
  await page.waitForSelector('[data-desk]');
  const newId = await page.evaluate(() => location.hash.split('/')[2]);
  assert.notEqual(newId, beatId);
  const c = await song(page, newId);
  assert.equal(c.ext.studio.from, 'beat');
  assert.deepEqual(c.sections.map((s) => [s.role, s.repeats]), [['verse', 2]]);
  assert.equal(JSON.stringify(await song(page, beatId)), before, 'original beat untouched');
  assert.deepEqual(w.errors, []);
  await ctx.close();
});

test('leaving for Drop the Beat flushes saves; if saving is not possible the person decides and nothing is claimed', async () => {
  // normal storage: a pending edit is saved before the page changes
  const { ctx, page } = await fresh();
  const id = await writeSong(page, 'dreamy', 'short');
  await setRange(page, 'input[data-key="swing"]', 66);
  await page.click('[data-cross="dtb"]');
  await page.waitForSelector('html[data-ready="true"]');
  await page.waitForFunction(() => location.pathname.endsWith('index.html'));
  const stored = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)), KEY);
  assert.equal(stored.creations.find((c) => c.id === id).swing, 66, 'the latest edit reached storage');
  await ctx.close();

  // storage blocked: memory only. Leaving asks first; Stay keeps the work on screen
  const c2 = await browser.newContext({ viewport: { width: 1200, height: 900 } });
  await c2.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { configurable: true, get() { throw new DOMException('blocked', 'SecurityError'); } });
  });
  const p2 = await c2.newPage();
  await open(p2, `${srv.base}studio.html?test=1`);
  assert.equal(await p2.evaluate(() => window.__dtb.app.mode), 'memory');
  await writeSong(p2, 'sunny', 'short');
  assert.match(await p2.locator('#save-status').textContent(), /Not saving/);
  assert.ok(!/Saved on this device/.test(await p2.locator('body').textContent()));
  await p2.click('[data-cross="dtb"]');
  await p2.waitForSelector('dialog[open], [role="dialog"]');
  assert.match(await p2.locator('[role="dialog"], dialog[open]').first().textContent(), /Leave without saving\?.*not saved on this device yet/s);
  await p2.click('text=Stay here');
  await p2.waitForTimeout(300);
  assert.equal(await p2.locator('[data-desk]').count(), 1, 'still on the desk with the work');
  await c2.close();
});

test('phone: Studio home, wizard, desk and sessions fit without horizontal scrolling', async () => {
  const { ctx, page, w } = await fresh({ viewport: { width: 375, height: 740 }, hasTouch: true, isMobile: true });
  const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  assert.ok(await overflow() <= 1, 'home');
  await go(page, '#/new');
  assert.ok(await overflow() <= 1, 'wizard');
  await page.tap('[data-mood="chill"] .mood-pick');
  await page.tap('[data-action="write-song"]');
  await page.waitForSelector('[data-desk]');
  assert.ok(await overflow() <= 1, `desk (${await overflow()})`);
  await page.tap('[data-section="2"]');
  assert.equal(await page.getAttribute('[data-section="2"]', 'aria-pressed'), 'true');
  for (const sel of ['.tl-block', '[data-action="add-section"]', '[data-mute="kick"]']) {
    const box = await page.locator(sel).first().boundingBox();
    assert.ok(box.height >= 43, `${sel} is a big enough target (${box.height})`);
  }
  await go(page, '#/sessions');
  assert.ok(await overflow() <= 1, 'sessions');
  assert.deepEqual(w.errors, []);
  await ctx.close();
});

test('share links opened in the Studio go to Drop the Beat’s shared view; unknown pages point back', async () => {
  const { ctx, page, w } = await fresh();
  await go(page, '#/map');
  assert.match(await page.locator('main').textContent(), /part of Drop the Beat/);
  await page.goto(`${srv.base}studio.html?test=1#share=DTB1:C.bad.00000000`);
  await page.waitForFunction(() => location.pathname.endsWith('index.html'));
  assert.match(await page.evaluate(() => location.hash), /^#share=/);
  await page.waitForSelector('html[data-ready="true"]');
  assert.deepEqual(w.errors.filter((e) => !/HTTP 4/.test(e)), []);
  await ctx.close();
});

test('mentors have portraits in lessons and on the map; Knobs hosts the Studio and Studio Time', async () => {
  const { ctx, page, w } = await fresh({}, '?test=1');
  await go(page, '#/map');
  assert.equal(await page.locator('.host-line svg').count(), 6, 'six lesson hosts');
  assert.match(await page.locator('[data-lesson="studio"] .host-line').textContent(), /Host: Knobs \(fictional\)/);
  await go(page, '#/lesson/block/start');
  assert.equal(await page.locator('[data-portrait="penny"] svg').count(), 1);
  assert.deepEqual(w.errors, []);
  await ctx.close();
});

test('the desk Drums editor has the crowd, hearing the section being edited (Knobs speaks)', async () => {
  const { ctx, page, w } = await fresh();
  await writeSong(page, 'sunny', 'short');
  await page.click('[data-section="2"]');
  await page.click('[data-part="drums"]');
  await page.waitForSelector('.drums-with-crowd [data-crowd]');
  assert.match(await page.locator('.drums-with-crowd [data-crowd-say]').textContent(), /^Knobs:/);
  const e0 = await page.evaluate(() => Number(document.querySelector('.drums-with-crowd .crowd-meter').dataset.energy));
  assert.ok(e0 > 0, 'a written chorus has some energy');
  await page.click('.drums-with-crowd .cell[data-track="snare"][data-step="5"]');
  assert.match(await page.locator('.drums-with-crowd [data-crowd-say]').textContent(), /Knobs: A little more space/, 'the clap still keeps the backbeat');
  await page.click('.drums-with-crowd .cell[data-track="clap"][data-step="5"]');
  assert.match(await page.locator('.drums-with-crowd [data-crowd-say]').textContent(), /Knobs: .*took away a backbeat/i);
  assert.equal(await page.locator('.drums-with-crowd [data-compare]').isHidden(), false);
  assert.deepEqual(w.errors, []);
  await ctx.close();
});
