// The golden record: a finish made by editing can bring it (always by the tenth), it is told
// once without blocking play, shown on the Sound Cards page, kept after reload; imports never roll.
import test from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, watch, open, go } from './helpers.mjs';

let srv;
let browser;
test.before(async () => { srv = await startServer(); browser = await launch(); });
test.after(async () => { await browser.close(); await srv.close(); });

test('the tenth finish brings the golden record: told once, on the Sound Cards page, kept after reload', async () => {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  page.setDefaultTimeout(15000);
  const w = watch(page);
  await open(page, `${srv.base}?test=1`);
  await go(page, '#/cards');
  assert.equal(await page.locator('[data-gold]').getAttribute('data-gold'), 'hidden');
  assert.match(await page.locator('[data-gold]').textContent(), /by your 10th finish/);
  await go(page, '#/');
  // nine finishes already counted (made-up progress), then one real finish by editing
  await page.evaluate(() => window.__dtb.app_mod.update((ws) => ({ ...ws, ext: { ...ws.ext, gold: { n: 9 } } })));
  assert.equal(await page.evaluate(() => window.__dtb.app.ws.ext.gold.found), undefined, 'opening and changing nothing finished never rolls');
  for (const st of [5, 13]) await page.click(`.cell[data-track="kick"][data-step="${st}"]`);
  assert.deepEqual(await page.evaluate(() => window.__dtb.app.ws.ext.gold), { n: 10, found: true });
  await page.locator('#announcer', { hasText: 'golden record' }).waitFor({ state: 'attached' }); // visually hidden
  assert.equal(await page.locator('.toast', { hasText: 'golden record' }).count(), 1);
  await page.locator('#save-status', { hasText: 'Saved on this device' }).waitFor();
  await page.reload();
  await page.waitForSelector('html[data-ready="true"]');
  await page.click('.cell[data-track="snare"][data-step="5"]');
  assert.equal(await page.locator('.toast', { hasText: 'golden record' }).count(), 0, 'told only once');
  await go(page, '#/cards');
  assert.equal(await page.locator('[data-gold]').getAttribute('data-gold'), 'found');
  assert.equal(await page.locator('.gold-disc[role="img"]').count(), 1);
  assert.deepEqual(w.errors, []);
  await ctx.close();
});

test('importing a workspace never rolls for, or announces, the golden record', async () => {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  page.setDefaultTimeout(15000);
  await open(page, `${srv.base}?test=1`);
  const code = await page.evaluate(() => {
    const m = window.__dtb.app_mod;
    const met = ['four', 'offbeat', 'swing', 'clave', 'lock', 'less', 'warmuptempo', 'backbeat'];
    return m.workspaceCode({ ...m.app.ws, ext: { machine: { met }, gold: { n: 3, found: true } } });
  });
  await go(page, '#/data');
  await page.locator('[data-import-code]').fill(code);
  await page.click('[data-action="preview-import"]');
  await page.click('[data-action="import-replace"]');
  await page.locator('dialog [data-confirm="yes"]').click();
  await page.locator('.note.ok', { hasText: 'Workspace replaced' }).waitFor();
  assert.equal((await page.evaluate(() => window.__dtb.app.ws.ext.machine.met)).length, 8);
  assert.deepEqual(await page.evaluate(() => window.__dtb.app.ws.ext.gold), { n: 3, found: true }, 'kept as imported, no roll');
  await page.waitForTimeout(300);
  assert.equal(await page.locator('.toast', { hasText: 'golden record' }).count(), 0, 'a restored golden record is not news');
  assert.doesNotMatch(await page.locator('#announcer').textContent(), /golden record/);
  await ctx.close();
});
