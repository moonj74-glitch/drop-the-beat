// Kingston dub bonus stop: sourced story, dub board, goals, finish only after hearing the dub.
import test from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, watch, open, go } from './helpers.mjs';

let srv;
let browser;
test.before(async () => { srv = await startServer(); browser = await launch(); });
test.after(async () => { await browser.close(); await srv.close(); });

test('Kingston dub: dub the riddim, meet the goals, hear it to the end, and the stop is kept', async () => {
  const ctx = await browser.newContext({ viewport: { width: 1200, height: 900 } });
  const page = await ctx.newPage();
  page.setDefaultTimeout(15000);
  const w = watch(page);
  await open(page, `${srv.base}?test=1`);
  await go(page, '#/map');
  assert.equal(await page.locator('.stop-cards [data-stop], .stop-cards li').count() >= 4, true);
  await page.click('[data-bonus-stop="dub"] a');
  await page.waitForTimeout(300);
  assert.match(await page.locator('main h1').textContent(), /Kingston, 1970s: dub/);
  assert.equal(await page.locator('[data-claim] .source-box').count(), 3, 'each history note has sources');
  assert.equal(await page.locator('[data-goal][data-ok="yes"]').count(), 0, 'the full riddim meets no goal');

  await page.click('[data-cell="skank-1"]');
  await page.click('[data-cell="melody-1"]');
  await page.click('[data-cell="echo-3"]');
  assert.equal(await page.locator('[data-goal][data-ok="yes"]').count(), 3);
  await page.locator('button.play', { hasText: 'Play my dub' }).click();
  await page.locator('[data-dub-status="done"]').waitFor({ timeout: 30000 });
  await page.locator('.toast', { hasText: 'Kingston dub stop complete' }).waitFor();
  assert.deepEqual(await page.evaluate(() => window.__dtb.app.ws.ext.dub), { done: true });
  assert.equal(await page.evaluate(() => window.__dtb.app.ws.creations.length), 0, 'no beat added to the library');
  await page.locator('#save-status', { hasText: 'Saved on this device' }).waitFor();
  await page.reload();
  await page.waitForSelector('html[data-ready="true"]');
  await go(page, '#/map');
  assert.match(await page.locator('[data-bonus-stop="dub"]').textContent(), /★/);
  assert.deepEqual(w.errors, []);
  await ctx.close();
});
