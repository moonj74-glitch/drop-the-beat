// Machine skins: earned from progress, announced once, equipped at once, kept after reload.
import test from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, watch, open } from './helpers.mjs';

let srv;
let browser;
test.before(async () => { srv = await startServer(); browser = await launch(); });
test.after(async () => { await browser.close(); await srv.close(); });

test('skins: Classic at first; an earned skin is announced once, equips at once and survives reload', async () => {
  const ctx = await browser.newContext({ viewport: { width: 1200, height: 900 } });
  const page = await ctx.newPage();
  page.setDefaultTimeout(15000);
  const w = watch(page);
  await open(page, `${srv.base}?test=1`);
  assert.equal(await page.locator('.hw-unit').getAttribute('data-skin'), 'classic');
  assert.equal(await page.locator('.skin-chip:not([disabled])').count(), 1, 'only Classic to start');
  assert.equal(await page.locator('.skin-chip[disabled]').count(), 6);
  assert.equal(await page.evaluate(() => window.__dtb.app.ws.creations.length), 0, 'looking at skins saves nothing');

  // synthetic progress: an encore earns Deep blue
  await page.evaluate(() => window.__dtb.app_mod.update((ws) => ({ ...ws, ext: { ...(ws.ext || {}), machine: { ...((ws.ext || {}).machine || {}), bestShow: 90 } } })));
  await page.locator('.toast', { hasText: 'New machine skin: Deep blue' }).waitFor();
  await page.locator('#announcer', { hasText: 'New machine skin: Deep blue' }).waitFor(); // screen readers hear it too (toasts are aria-hidden)
  await page.click('[data-skin-id="ocean"]');
  assert.equal(await page.locator('.hw-unit').getAttribute('data-skin'), 'ocean');
  assert.equal(await page.locator('[data-skin-id="ocean"]').getAttribute('aria-pressed'), 'true');
  assert.equal(await page.evaluate(() => document.activeElement.dataset.skinId), 'ocean', 'focus stays on the chosen skin');
  await page.locator('#save-status', { hasText: 'Saved on this device' }).waitFor();

  await page.reload();
  await page.waitForSelector('html[data-ready="true"]');
  assert.equal(await page.locator('.hw-unit').getAttribute('data-skin'), 'ocean');
  await page.waitForTimeout(500);
  assert.equal(await page.locator('.toast', { hasText: 'New machine skin' }).count(), 0, 'announced only once');
  assert.deepEqual(w.errors, []);
  await ctx.close();
});

test('on a phone the pads come first and the locked skins last, under the challenges (0.2.6-test)', async () => {
  for (const width of [360, 390, 700]) {
    const ctx = await browser.newContext({ viewport: { width, height: 844 } });
    const page = await ctx.newPage();
    await open(page, `${srv.base}?test=1`);
    const order = await page.evaluate(() => ['.machine-head', '.hw-unit', '.crowd', '.challenge:last-of-type', '.skins', '.machine-links'].map((s) => [s, Math.round((s.startsWith('.challenge') ? [...document.querySelectorAll('.machine > .challenge')].pop() : document.querySelector('.machine > ' + s)).getBoundingClientRect().top)]));
    const tops = order.map((x) => x[1]);
    assert.deepEqual(tops, [...tops].sort((a, b) => a - b), `${width}: ${JSON.stringify(order)}`);
    await ctx.close();
  }
});
