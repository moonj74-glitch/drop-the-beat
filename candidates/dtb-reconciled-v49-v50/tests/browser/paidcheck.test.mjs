// The code check of 2026-12-26, made to happen through the page. Made-up saves only; Chromium, nothing listened to.
// Claude, Opus 5.6 (claude-opus-5-6), 0.2.7.
import test from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, watch, open, go, block } from './helpers.mjs';

let srv, browser;
test.before(async () => { srv = await startServer(); browser = await launch(); });
test.after(async () => { await browser.close(); await srv.close(); });
const fresh = async (page_ = '') => { const ctx = await browser.newContext({ viewport: { width: 1100, height: 900 } }), page = await ctx.newPage(); page.setDefaultTimeout(8000); const w = watch(page); await open(page, `${srv.base}${page_}?test=1`); return { ctx, page, w }; };
// marks every step before `ref` as done, so the step can be opened
const reach = (page, ref, also = []) => page.evaluate(async ([ref, also]) => { const { LESSONS } = await import('/js/content/curriculum.js'), { putStepRecord } = await import('/js/core/workspace.js'); const refs = LESSONS.flatMap((l) => l.steps.map((s) => `${l.id}/${s}`)); const upto = refs.slice(0, refs.indexOf(ref)).concat(also);
  window.__dtb.app_mod.update((ws) => upto.reduce((x, r) => putStepRecord(x, { ref: r, done: true, at: Date.now() }), ws), { reward: false }); }, [ref, also]);
const cell = (b, t, s) => b.locator(`.cell[data-track="${t}"][data-step="${s}"]`);

for (const p of ['', 'studio.html']) test(`“Skip to content” stays on the page and goes to the content (${p || 'the game'})`, async () => {
  const { ctx, page, w } = await fresh(p); await go(page, '#/settings'); await page.focus('.skip'); await page.keyboard.press('Enter'); await page.waitForTimeout(300);
  assert.equal(await page.evaluate(() => location.hash), '#/settings'); assert.equal(await page.evaluate(() => document.activeElement.id), 'main'); assert.match(await page.textContent('main h1'), /Settings/); assert.deepEqual(w.errors, []); await ctx.close();
});
test('Groove Match: a hint goes once its step is right, the new layer is the one shown, and Undo can be put right again', async () => {
  const { ctx, page, w } = await fresh(); await reach(page, 'block/backbeat'); await go(page, '#/lesson/block/backbeat'); const b = block(page, 'groove');
  await b.locator('[data-key="ghint-groove"]').click(); const h = b.locator('.cell.hint').first(); await h.waitFor(); const step = await h.getAttribute('data-step'); await h.click(); await page.waitForTimeout(100); assert.equal(await b.locator('.cell.hint').count(), 0, 'the mark is gone');
  for (const s of ['1', '4', '9', '11']) if (s !== step) await cell(b, 'kick', s).click(); await page.waitForTimeout(150);
  assert.equal(await b.locator('[data-key="pick-snare"]').getAttribute('aria-checked'), 'true', 'the grid opens on the layer to build');
  await b.locator('[data-key="gundo-groove"]').click(); await page.waitForTimeout(150); assert.match(await b.locator('.layers li.current').textContent(), /Kick/, 'back to the layer that lost a hit');
  const last = await page.evaluate(() => [1, 4, 9, 11].find((s) => document.querySelector(`.groove .cell[data-track="kick"][data-step="${s}"]`).getAttribute('aria-pressed') !== 'true')); await cell(b, 'kick', last).click();
  for (const s of [5, 13]) await cell(b, 'snare', s).click(); for (const s of [1, 3, 5, 7, 9, 11, 13, 15]) await cell(b, 'hatC', s).click(); await b.locator('.star.on', { hasText: 'Full groove' }).waitFor(); assert.deepEqual(w.errors, []); await ctx.close();
});
test('Escape on “Keep which version?” goes back to the step with the new work still there', async () => {
  const { ctx, page, w } = await fresh(); await reach(page, 'block/backbeat', ['block/backbeat']); await go(page, '#/lesson/block/backbeat'); const b = block(page, 'groove');
  for (const [t, ss] of [['kick', [1, 4, 9, 11]], ['snare', [5, 13]], ['hatC', [1, 3, 5, 7, 9, 11, 13, 15]]]) for (const s of ss) await cell(b, t, s).click(); await b.locator('.star.on', { hasText: 'Full groove' }).waitFor();
  const at = await page.evaluate(() => location.hash); await page.click('[data-action="continue"]'); await page.locator('[data-choice="new"]').waitFor(); await page.keyboard.press('Escape'); await page.waitForTimeout(400);
  assert.equal(await page.evaluate(() => location.hash), at); assert.equal(await b.locator('.star.on', { hasText: 'Full groove' }).count(), 1); assert.deepEqual(w.errors, []); await ctx.close();
});
test('the kick lab song follows the slider of the kick it uses', async () => {
  const { ctx, page, w } = await fresh(); await reach(page, 'studio/kicklab'); await go(page, '#/lesson/studio/kicklab');
  const set = (k, v) => page.$eval(`[data-slider="${k}"]`, (e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }, v);
  const hear = async (k) => { await page.click(`[data-key="${k}-hear"]`); await page.locator(`[data-slot="${k}"]`, { hasText: '✓' }).waitFor({ timeout: 15000 }); };
  await page.click('[data-key="choice-short"]'); await set('short', '0.15'); await hear('short'); await set('long', '0.8'); await hear('long'); await page.click('[data-action="continue"]'); await page.waitForTimeout(500);
  const got = await page.evaluate(() => JSON.stringify(window.__dtb.app.ws).match(/"decay":[\d.]+/g)); assert.ok(got && got.includes('"decay":0.15') && !got.includes('"decay":0.35'), String(got)); assert.deepEqual(w.errors, []); await ctx.close();
});
test('the desk’s meters show the real level', async () => {
  const { ctx, page, w } = await fresh('studio.html'); await page.evaluate(async () => { const { buildCreation } = await import('/js/core/build.js'), { putCreation } = await import('/js/core/workspace.js'); const c = buildCreation({ tempo: 120, lanes: { kick: [1, 5, 9, 13] } }, { seed: 'paid/desk' }); window.__dtb.app_mod.update((ws) => putCreation(ws, { ...c, name: 'Made up' })); location.hash = `#/song/${c.id}`; });
  await page.waitForTimeout(700); await page.locator('.transport .btn.play').first().click(); const top = await page.evaluate(async () => { let m = 0; const t = performance.now(); while (performance.now() - t < 2500) { for (const e of document.querySelectorAll('[style*="--lvl"]')) m = Math.max(m, parseFloat(e.style.getPropertyValue('--lvl')) || 0); await new Promise(requestAnimationFrame); } return m; });
  assert.ok(top > 0.3, `highest meter ${top}`); assert.deepEqual(w.errors, []); await ctx.close();
});
