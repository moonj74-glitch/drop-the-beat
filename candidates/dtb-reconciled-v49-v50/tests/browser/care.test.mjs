// Hearing safety: the headphones tip appears the first time sound plays, never covers or stops
// the music, dismisses, and is not shown again after a reload. The Studio page has it too.
import test from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, watch, open, go } from './helpers.mjs';

let srv;
let browser;
test.before(async () => { srv = await startServer(); browser = await launch(); });
test.after(async () => { await browser.close(); await srv.close(); });

test('headphones tip: once on first play, dismissible, remembered, music keeps playing', async () => {
  const ctx = await browser.newContext({ viewport: { width: 375, height: 812 } });
  const page = await ctx.newPage();
  page.setDefaultTimeout(15000);
  const w = watch(page);
  await open(page, `${srv.base}?test=1`);
  assert.equal(await page.locator('.care-note').count(), 0, 'nothing before any sound');
  await page.click('[data-action="machine-play"]');
  await page.locator('[data-care="tip"]').waitFor();
  assert.match(await page.locator('[data-care="tip"]').textContent(), /volume low/);
  assert.equal(await page.evaluate(() => window.__dtb.engine.state), 'playing', 'the tip never stops the music');
  assert.equal(await page.evaluate(() => window.__dtb.app.ws.ext.care.tip), true);
  await page.focus('[data-action="care-dismiss"]');
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('.care-note').count(), 0);
  assert.equal(await page.evaluate(() => document.activeElement.tagName), 'H1', 'keyboard focus is not dropped');
  await page.click('[data-action="machine-stop"]');
  await page.locator('#save-status', { hasText: 'Saved on this device' }).waitFor();
  await page.reload();
  await page.waitForSelector('html[data-ready="true"]');
  await page.click('[data-action="machine-play"]');
  await page.waitForFunction(() => window.__dtb.engine.state === 'playing');
  assert.equal(await page.locator('.care-note').count(), 0, 'shown only once');
  await page.click('[data-action="machine-stop"]');
  assert.deepEqual(w.errors, []);

  // a fresh player on the Studio page gets it too
  const ctx2 = await browser.newContext({ viewport: { width: 1200, height: 900 } });
  const p2 = await ctx2.newPage();
  p2.setDefaultTimeout(15000);
  await open(p2, `${srv.base}studio.html?test=1`);
  await go(p2, '#/ears/pan');
  await p2.click('button.play:has-text("Hear the beat")');
  await p2.locator('[data-care="tip"]').waitFor();
  await ctx.close();
  await ctx2.close();
});
