// Groove Match by ear: hearing gate, lane feedback, stars, hints, unlocks and persistence.
import test from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, watch, open, go } from './helpers.mjs';

let srv;
let browser;
test.before(async () => { srv = await startServer(); browser = await launch(); });
test.after(async () => { await browser.close(); await srv.close(); });

const KEY = 'drop-the-beat.save.v1';
const tap = async (page, track, steps) => { for (const s of steps) await page.click(`.cell[data-track="${track}"][data-step="${s}"]`); };
const hear = async (page) => {
  await page.locator('button.play', { hasText: 'Hear the target' }).click();
  await page.locator('[data-match-heard="yes"]').waitFor({ timeout: 20000 });
};

test('rebuild a groove by ear: check waits for hearing, lanes get feedback, stars save and unlock the next round', async () => {
  const ctx = await browser.newContext({ viewport: { width: 1200, height: 900 } });
  const page = await ctx.newPage();
  page.setDefaultTimeout(15000);
  const w = watch(page);
  await open(page, `${srv.base}?test=1`);
  assert.equal(await page.locator('.main-nav a[href="#/match"]').count(), 1, 'in the main menu');
  await go(page, '#/match');
  assert.equal(await page.locator('main h1').textContent(), 'Groove Match');
  assert.equal(await page.locator('a[data-round]').count(), 1, 'only the first round is open');
  assert.equal(await page.locator('[data-round]').count(), 12);

  await go(page, '#/match/backbeat');
  assert.match(await page.locator('.flash').textContent(), /opens after you earn a star/);
  await go(page, '#/match/nope');
  assert.match(await page.locator('.flash').textContent(), /does not exist/);

  await go(page, '#/match/pulse');
  assert.equal(await page.locator('[data-action="match-check"]').isDisabled(), true, 'cannot check before hearing');
  await tap(page, 'kick', [1, 5, 9, 11]);
  await hear(page);
  await page.click('[data-action="match-check"]');
  assert.match(await page.locator('[data-lane-feedback="kick"]').textContent(), /3 of 4 in place, 1 missing, 1 extra/);
  assert.match(await page.locator('[data-match-stars]').textContent(), /60% match/);
  assert.equal(await page.evaluate(() => (window.__dtb.app.ws.ext.match || {}).best?.pulse ?? 0), 1);
  await tap(page, 'kick', [11, 13]);
  await page.click('[data-action="match-check"]');
  assert.match(await page.locator('[data-match-stars]').textContent(), /Exact match! ★★★/);
  await page.locator('#save-status', { hasText: 'Saved on this device' }).waitFor();
  assert.deepEqual(await page.evaluate((k) => JSON.parse(localStorage.getItem(k)).ext.match.best, KEY), { pulse: 3 });
  assert.equal(await page.evaluate(() => window.__dtb.app.ws.creations.length), 0, 'no beat added to the library');
  await page.click('[data-action="match-next"]');
  await page.waitForTimeout(300);

  // a hint shows exactly one lane and costs one star
  assert.match(await page.locator('main h1').textContent(), /Kick and snare/);
  await page.click('[data-hint="kick"]');
  assert.equal(await page.locator('.cell[data-track="kick"][aria-pressed="true"]').count(), 2);
  assert.equal(await page.locator('.cell[data-track="snare"][aria-pressed="true"]').count(), 0, 'other lanes stay hidden');
  await page.click('[data-action="match-reset"]');
  await page.click('[data-action="match-reset"]');
  await tap(page, 'kick', [1, 9]);
  await tap(page, 'snare', [5, 13]);
  await hear(page);
  await page.click('[data-action="match-check"]');
  assert.match(await page.locator('[data-match-stars]').textContent(), /Exact match! ★★☆/, 'Start over does not erase a hint');
  await go(page, '#/match');
  await go(page, '#/match/backbeat');
  assert.equal(await page.locator('[data-hint="kick"]').getAttribute('data-hinted'), 'yes', 'leaving and coming back does not erase a hint');
  assert.match(await page.locator('[data-hint="kick"]').textContent(), /Show Kick again/);
  await page.click('[data-hint="kick"]');
  assert.equal(await page.locator('.cell[data-track="kick"][aria-pressed="true"]').count(), 2, 'a paid-for lane can be shown again');
  assert.equal(await page.evaluate(() => document.activeElement.dataset.hint), 'kick', 'focus stays on the hint button');
  await page.click('.cell[data-track="snare"][data-step="5"]');
  assert.equal(await page.evaluate(() => document.activeElement.dataset.track), 'snare', 'editing keeps focus on the grid');

  // stars survive a reload; a lower score never replaces a better one
  await page.locator('#save-status', { hasText: 'Saved on this device' }).waitFor();
  await page.reload();
  await page.waitForSelector('html[data-ready="true"]');
  await go(page, '#/match');
  assert.match(await page.locator('[data-match-total]').textContent(), /Stars: 5 of 36/);
  assert.equal(await page.locator('a[data-round]').count(), 3);
  assert.deepEqual(w.errors, []);
  await ctx.close();
});

test('phones: editing a lane keeps that lane selected and focused (the grid is refreshed, not rebuilt)', async () => {
  const ctx = await browser.newContext({ viewport: { width: 375, height: 812 }, hasTouch: true });
  const page = await ctx.newPage();
  page.setDefaultTimeout(15000);
  const w = watch(page);
  await open(page, `${srv.base}?test=1`);
  await page.evaluate(() => window.__dtb.app_mod.update((ws) => ({ ...ws, ext: { ...(ws.ext || {}), match: { best: { pulse: 1 } } } }))); // made-up progress opens round 2
  await go(page, '#/match/backbeat');
  await page.click('.part-picker button:has-text("Snare")');
  const grid = await page.locator('.part-picker').evaluateHandle((el) => el.closest('[data-lane]')?.parentElement || el.parentElement);
  await page.click('.cell[data-track="snare"][data-step="5"]');
  await page.click('.cell[data-track="snare"][data-step="13"]');
  assert.equal(await page.locator('.part-picker button[aria-checked="true"]').textContent(), 'Snare', 'still on Snare after editing');
  assert.equal(await page.locator('.lane.selected').getAttribute('data-lane'), 'snare');
  assert.equal(await page.evaluate(() => document.activeElement.dataset.track), 'snare', 'focus stays on the grid');
  assert.equal(await grid.evaluate((el) => el.isConnected), true, 'the same grid, not a new one');
  assert.deepEqual(w.errors, []);
  await ctx.close();
});
