// Lagos call-and-response bonus: practice before scoring, hearing gates, one-layer hints,
// an unjudged variation, silent audio, return navigation, reopen and Save Code restore.
import test from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, watch, open, go } from './helpers.mjs';

let srv;
let browser;
test.before(async () => { srv = await startServer(); browser = await launch(); });
test.after(async () => { await browser.close(); await srv.close(); });

const tap = async (page, track, steps) => { for (const s of steps) await page.click(`[data-lagos-step="${page._step}"] .cell[data-track="${track}"][data-step="${s}"]`); };
const inStep = (page, step) => { page._step = step; };

test('Lagos: practise the answer, rebuild both layers by ear, make a variation, and it is kept', async () => {
  const ctx = await browser.newContext({ viewport: { width: 1200, height: 900 } });
  const page = await ctx.newPage();
  page.setDefaultTimeout(15000);
  const w = watch(page);
  await open(page, `${srv.base}?test=1`);
  await go(page, '#/map');
  await page.click('[data-bonus-stop="lagos"] a');
  await page.waitForTimeout(300);
  assert.match(await page.locator('main h1').textContent(), /Lagos: call and response/);
  assert.equal(await page.locator('[data-claim] .source-box').count(), 2, 'each history note has sources');
  assert.match(await page.locator('[data-lagos-step="call"]').textContent(), /not all of Afrobeat/);

  // practice comes first: scoring and the variation are locked
  assert.equal(await page.locator('[data-lagos-locked="both"]').count(), 1);
  assert.equal(await page.locator('[data-lagos-locked="variation"]').count(), 1);
  assert.equal(await page.locator('[data-action="lagos-practice-check"]').isDisabled(), true, 'cannot try before hearing the answer');
  inStep(page, 'practice');
  assert.equal(await page.locator('[data-lagos-step="practice"] .cell[data-track="perc"]').count(), 0, 'practice is the answer lane only');
  await tap(page, 'clap', [10, 11, 13]);
  await page.locator('button.play', { hasText: 'Hear the answer' }).click();
  await page.locator('[data-lagos-answer-heard="yes"]').waitFor({ timeout: 20000 });
  await page.click('[data-action="lagos-practice-check"]');
  assert.match(await page.locator('[data-lagos-practice]').textContent(), /3 of 4 in place, 1 missing/);
  assert.equal(await page.locator('[data-lagos-locked="both"]').count(), 1, 'a near miss does not open scoring');
  await page.click('[data-action="lagos-show-answer"]');
  await page.click('[data-action="lagos-practice-check"]');
  assert.match(await page.locator('[data-lagos-practice]').textContent(), /✓ Claps/);
  assert.equal(await page.locator('[data-lagos-step="both"][data-open="yes"]').count(), 1, 'an exact practice opens scoring');
  assert.equal(await page.evaluate(() => window.__dtb.app.ws.ext.lagos), undefined, 'practice saves nothing');

  // scored: a hint shows only its layer; checking waits for hearing both layers
  inStep(page, 'both');
  assert.equal(await page.locator('[data-action="lagos-check"]').isDisabled(), true);
  await page.click('[data-hint="perc"]');
  assert.equal(await page.locator('[data-lagos-step="both"] .cell[data-track="perc"][aria-pressed="true"]').count(), 4);
  assert.equal(await page.locator('[data-lagos-step="both"] .cell[data-track="clap"][aria-pressed="true"]').count(), 0, 'the other layer stays hidden');
  await tap(page, 'clap', [10, 11, 13, 15]);
  await page.locator('button.play', { hasText: 'Hear both layers' }).click();
  await page.locator('[data-lagos-heard="yes"]').waitFor({ timeout: 20000 });
  await page.click('[data-action="lagos-check"]');
  assert.match(await page.locator('[data-lagos-stars]').textContent(), /together! ★★☆/, 'one layer shown costs one star');
  await page.locator('#save-status', { hasText: 'Saved on this device' }).waitFor();
  assert.deepEqual(await page.evaluate(() => window.__dtb.app.ws.ext.lagos), { best: 2 });

  // variation: open after a star; the unchanged original does not count, any change does
  assert.equal(await page.locator('[data-lagos-step="variation"][data-open="yes"]').count(), 1);
  const playVar = page.locator('[data-lagos-step="variation"] button.play');
  await playVar.click();
  await page.locator('[data-lagos-status]', { hasText: 'still the original' }).waitFor({ timeout: 20000 });
  await playVar.click(); // stop the loop
  inStep(page, 'variation');
  await tap(page, 'clap', [16]);
  await playVar.click();
  await page.locator('[data-lagos-status="done"]').waitFor({ timeout: 20000 });
  assert.doesNotMatch(await page.locator('[data-lagos-status]').textContent(), /wrong|better|worse/i);
  await page.locator('.toast', { hasText: 'Lagos bonus complete' }).waitFor();
  assert.deepEqual(await page.evaluate(() => window.__dtb.app.ws.ext.lagos), { best: 2, done: true });
  assert.equal(await page.evaluate(() => window.__dtb.app.ws.creations.length), 0, 'no beat added to the library');
  await page.locator('#save-status', { hasText: 'Saved on this device' }).waitFor();

  // return navigation and reopen
  await page.click('.machine-links a:has-text("Back to Learn")');
  await page.waitForTimeout(300);
  assert.match(await page.locator('[data-bonus-stop="lagos"]').textContent(), /★/);
  await page.reload();
  await page.waitForSelector('html[data-ready="true"]');
  await go(page, '#/lagos');
  assert.match(await page.locator('main header').textContent(), /You finished this bonus/);
  assert.equal(await page.locator('[data-lagos-step="both"][data-open="yes"]').count(), 1, 'a saved star keeps scoring open');
  assert.equal(await page.locator('[data-lagos-status="done"]').count(), 1);

  // a Save Code brings it back on a fresh device
  const code = await page.evaluate(() => window.__dtb.app_mod.workspaceCode());
  const ctx2 = await browser.newContext({ viewport: { width: 1200, height: 900 } });
  const p2 = await ctx2.newPage();
  p2.setDefaultTimeout(15000);
  await open(p2, `${srv.base}?test=1`);
  await go(p2, '#/data');
  await p2.locator('[data-import-code]').fill(code);
  await p2.click('[data-action="preview-import"]');
  await p2.click('[data-action="import-replace"]');
  await p2.locator('dialog [data-confirm="yes"]').click();
  await p2.locator('.note.ok', { hasText: 'Workspace replaced' }).waitFor();
  assert.deepEqual(await p2.evaluate(() => window.__dtb.app.ws.ext.lagos), { best: 2, done: true });
  await go(p2, '#/map');
  assert.match(await p2.locator('[data-bonus-stop="lagos"]').textContent(), /★/);
  assert.deepEqual(w.errors, []);
  await ctx2.close();
  await ctx.close();
});

test('Lagos: with no sound nothing counts as heard, and nothing is saved', async () => {
  const ctx = await browser.newContext({ viewport: { width: 1200, height: 900 } });
  const page = await ctx.newPage();
  page.setDefaultTimeout(15000);
  const w = watch(page);
  await open(page, `${srv.base}?test=1`);
  await page.evaluate(() => { window.__dtb.engine.play = async () => { throw new Error('no sound'); }; });
  await go(page, '#/lagos');
  await page.locator('button.play', { hasText: 'Hear the answer' }).click();
  await page.locator('[data-nosound]').waitFor();
  await page.waitForTimeout(500);
  assert.equal(await page.locator('[data-lagos-answer-heard="no"]').count(), 1);
  assert.equal(await page.locator('[data-action="lagos-practice-check"]').isDisabled(), true);
  assert.equal(await page.evaluate(() => (window.__dtb.app.ws.ext || {}).lagos), undefined);
  assert.deepEqual(w.errors, []);
  await ctx.close();
});
