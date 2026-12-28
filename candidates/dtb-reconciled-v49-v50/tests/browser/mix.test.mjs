// Studio client missions and Golden Ears: fix a rough mix on the faders, see the numbers, the
// client is remembered as happy; one Golden Ears question waits for listening, then answers.
import test from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, watch, open, go } from './helpers.mjs';

let srv;
let browser;
test.before(async () => { srv = await startServer(); browser = await launch(); });
test.after(async () => { await browser.close(); await srv.close(); });

const setRange = (page, sel, v) => page.locator(sel).evaluate((el, val) => { el.value = String(val); el.dispatchEvent(new Event('change', { bubbles: true })); }, v);

test('client mission: the rough mix fails with numbers, muting is no fix, a real fix makes the client happy and is kept', async () => {
  const ctx = await browser.newContext({ viewport: { width: 1200, height: 900 } });
  const page = await ctx.newPage();
  page.setDefaultTimeout(15000);
  const w = watch(page);
  await open(page, `${srv.base}studio.html?test=1`);
  assert.equal(await page.locator('.main-nav a[href="#/missions"]').count(), 1, 'in the Studio menu');
  await go(page, '#/missions');
  assert.equal(await page.locator('[data-mission]').count(), 5);
  const card = await page.locator('[data-mission="wide"]').boundingBox();
  await page.mouse.click(card.x + card.width - 20, card.y + card.height - 15);
  await page.waitForFunction(() => location.hash === '#/mission/wide'); // the whole card is the tap target
  await page.locator('[data-action="mix-check"]').waitFor(); // the mission page itself: two address changes in one moment draw the next page twice
  await go(page, '#/mission/nope');
  assert.match(await page.locator('.flash').textContent(), /does not exist/);

  await go(page, '#/mission/hats');
  await page.click('[data-action="mix-check"]');
  assert.equal(await page.locator('[data-mix-verdict]').getAttribute('data-pass'), 'no');
  assert.match(await page.locator('[data-mix-results]').textContent(), /Closed hat vs snare: \+4\.4 dB/);
  await page.click('[data-mute="hatC"]');
  await page.click('[data-action="mix-check"]');
  assert.match(await page.locator('[data-mix-results]').textContent(), /Switched off or nearly silent: Closed hat/);
  await page.click('[data-mute="hatC"]');

  await setRange(page, '[data-level="hatC"]', 35);
  await setRange(page, '[data-level="hatO"]', 40);
  await page.click('[data-action="mix-check"]');
  assert.equal(await page.locator('[data-mix-verdict]').getAttribute('data-pass'), 'yes');
  await page.locator('.toast', { hasText: 'Theo Marsh is happy' }).waitFor();
  assert.deepEqual(await page.evaluate(() => window.__dtb.app.ws.ext.mix.done), ['hats']);
  assert.equal(await page.evaluate(() => window.__dtb.app.ws.creations.length), 0, 'no song added to the library');
  await page.locator('#save-status', { hasText: 'Saved on this device' }).waitFor();
  await page.reload();
  await page.waitForSelector('html[data-ready="true"]');
  await go(page, '#/missions');
  assert.match(await page.locator('[data-missions-done]').textContent(), /1 of 5 clients happy/);

  // Golden Ears: answers stay closed until the clip is heard to the end
  await go(page, '#/ears/pan');
  assert.equal(await page.locator('[data-answer="left"]').isDisabled(), true);
  await page.click('button.play:has-text("Hear the beat")');
  await page.locator('[data-ears-heard="yes"]').waitFor({ timeout: 20000 });
  await page.click('[data-answer="center"]');
  assert.match(await page.locator('[data-ears-feedback]').textContent(), /(Right|Not quite).*hats were/);
  assert.equal(await page.locator('[data-action="ears-next"]').count(), 1);
  assert.equal(await page.evaluate(() => document.activeElement.dataset.action), 'ears-next', 'focus moves to Next question');
  // listening again after answering never reopens the answers (one answer per question)
  await page.click('button.play:has-text("Hear the beat")');
  await page.locator('button.play[aria-pressed="true"]').waitFor();
  await page.locator('button.play[aria-pressed="true"]').waitFor({ state: 'detached', timeout: 20000 });
  assert.equal(await page.locator('[data-answer="left"]').isDisabled(), true);
  assert.equal(await page.locator('[data-action="ears-next"]').count(), 1);
  await page.click('[data-action="ears-next"]');
  assert.equal(await page.evaluate(() => document.activeElement.dataset.earsQ), '2', 'focus moves to the new question');
  assert.deepEqual(w.errors, []);
  await ctx.close();
});
