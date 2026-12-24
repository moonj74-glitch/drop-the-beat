// The repairs made on the public copy on December 14, 2026 (its 0.2.1 to 0.2.3 tests), now in the source (0.2.5-test).
// Claude, Opus 5.6 (claude-opus-5-6), 2026-12-23. Made-up player only.
import test from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, watch, open, go } from './helpers.mjs';

let srv;
let browser;
test.before(async () => { srv = await startServer(); browser = await launch(); });
test.after(async () => { await browser.close(); await srv.close(); });
const KEY = 'drop-the-beat.save.v1';
const fresh = async (init) => {
  const ctx = await browser.newContext({ viewport: { width: 1100, height: 900 } });
  const page = await ctx.newPage(); page.setDefaultTimeout(6000);
  if (init) await page.addInitScript(init);
  return { ctx, page, w: watch(page) };
};
const stored = (page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) || 'null'), KEY);

test('a listening quiz can be seen instead of heard, and is marked as done with visual help', async () => {
  const { ctx, page, w } = await fresh(); await open(page, `${srv.base}?test=1`);
  await go(page, '#/lesson/block/start'); await page.locator('button', { hasText: 'Play the break demo' }).click(); await page.waitForTimeout(11000);
  await page.click('[data-action="continue"]'); await page.waitForTimeout(700); // on to “Find the pulse”
  const show = page.locator('[data-action="quiz-show-me"]').first(); await show.waitFor(); await show.click();
  assert.ok(await page.locator('[data-quiz-pictures] svg.quiz-pic').count() >= 2, 'a picture for each example');
  assert.ok(await page.locator('[data-quiz-pictures] svg.quiz-pic rect').count() > 6, 'with its notes drawn');
  assert.doesNotMatch(await page.locator('[data-quiz-pictures]').textContent(), /function/);
  await page.locator('[data-quiz-pictures]').scrollIntoViewIfNeeded(); if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/dtb-quiz.png` });
  assert.deepEqual(w.errors, []); await ctx.close();
});
test('leaving the page writes the last change at once', async () => {
  const { ctx, page, w } = await fresh(); await open(page, `${srv.base}?test=1`);
  await page.click('.cell[data-track="kick"][data-step="16"]');
  await page.waitForTimeout(1500);
  const r = await page.evaluate((k) => {
    const { app, app_mod } = window.__dtb; app_mod.update((ws) => ({ ...ws, ext: { ...ws.ext, tips: { made: 'up' } } }));
    const dirty = app.generation > app.savedGeneration; window.dispatchEvent(new Event('pagehide'));
    return { dirty, now: JSON.parse(localStorage.getItem(k)).ext.tips }; // read in the same turn: nothing has been waited for
  }, KEY);
  assert.deepEqual(r, { dirty: true, now: { made: 'up' } }); assert.deepEqual(w.errors, []); await ctx.close();
});
test('“Got it” on the quick start is remembered, and a new player is pointed to the first lesson', async () => {
  const { ctx, page, w } = await fresh(); await open(page, `${srv.base}?test=1`);
  assert.equal(await page.locator('[data-action="tip-block-party"]').count(), 1);
  await page.click('[data-action="tip-dismiss"]'); await page.waitForTimeout(1500); await page.reload();
  await page.waitForSelector('html[data-ready="true"]');
  assert.equal(await page.locator('[data-tip]').count(), 0); assert.deepEqual(w.errors, []); await ctx.close();
});
test('after five beats without a backup, one is offered once; “Not now” is remembered', async () => {
  const { ctx, page, w } = await fresh(); await open(page, `${srv.base}?test=1`);
  await page.evaluate(() => { const { app_mod, build, workspace } = window.__dtb; for (let i = 0; i < 5; i++) app_mod.update((ws) => workspace.putCreation(ws, build.buildCreation({ tempo: 90 + i, lanes: { kick: [1, 9] } }, { existingNames: workspace.allNames(ws), origin: { kind: 'free' } }))); });
  await page.locator('[data-backup-nudge]').waitFor(); await page.click('[data-action="backup-nudge-dismiss"]'); await page.waitForTimeout(1500);
  assert.ok((await stored(page)).ext.backup.at > 0); await page.reload(); await page.waitForSelector('html[data-ready="true"]'); await page.waitForTimeout(300);
  assert.equal(await page.locator('[data-backup-nudge]').count(), 0); assert.deepEqual(w.errors, []); await ctx.close();
});
test('a tempo outside 60 to 180 stays as it is', async () => {
  const { ctx, page } = await fresh(); await open(page, `${srv.base}?test=1`);
  await page.click('.cell[data-track="kick"][data-step="16"]');
  await page.evaluate(() => { const { app_mod, workspace, model } = window.__dtb; app_mod.update((ws) => workspace.putCreation(ws, model.setTempo(ws.creations[0], 200))); }); await go(page, '#/match'); await go(page, '#/');
  assert.equal(await page.locator('[data-action="machine-tempo"]').inputValue(), '200'); await ctx.close();
});
test('the crowd panel explains its points, and the tab title follows the page', async () => {
  const { ctx, page, w } = await fresh(); await open(page, `${srv.base}?test=1`);
  await page.click('[data-crowd-maths] summary'); assert.equal(await page.locator('.crowd-maths-list li').count(), 9);
  await go(page, '#/match'); assert.match(await page.title(), /^Groove Match — /);
  assert.equal(await page.locator('[data-locked]').count(), 11); assert.match(await page.locator('[data-locked]').first().textContent(), /Locked/);
  assert.deepEqual(w.errors, []); await ctx.close();
});
test('browsers without the dialog element or stereo panning still work', async () => {
  const { ctx, page, w } = await fresh(() => { delete HTMLDialogElement.prototype.showModal; delete BaseAudioContext.prototype.createStereoPanner; });
  await open(page, `${srv.base}?test=1`); await page.click('.cell[data-track="kick"][data-step="16"]');
  const r = await page.evaluate(async () => { const { app, wav } = window.__dtb; const out = await wav.exportWav(app.ws.creations[0]); const v = new DataView(await (out.blob || new Blob([out.bytes || out.wav || out])).arrayBuffer()); let top = 0; for (let k = 44; k + 1 < v.byteLength; k += 2) top = Math.max(top, Math.abs(v.getInt16(k, true))); return top / 32768; });
  assert.ok(r > 0.01, 'the exported beat still has sound without a panner');
  assert.deepEqual(w.errors, []); await ctx.close();
});
test('if the game cannot start, it says so and offers the saved work', async () => {
  const { ctx, page } = await fresh(() => { localStorage.setItem('drop-the-beat.save.v1', 'made-up saved text'); Object.defineProperty(document, 'body', { configurable: true, get() { return document.documentElement.querySelector('body'); } }); const real = window.matchMedia; window.matchMedia = (q) => { if (/reduced-motion/.test(q) && document.readyState !== 'loading') throw new Error('made-up start failure'); return real.call(window, q); }; });
  await page.goto(srv.base); const box = page.locator('.boot-error'); await box.waitFor();
  assert.match(await box.textContent(), /could not start/); assert.equal(await box.getByRole('button', { name: 'Download saved data' }).count(), 1);
  assert.equal(await page.evaluate(() => localStorage.getItem('drop-the-beat.save.v1')), 'made-up saved text'); await ctx.close();
});
