// Sound Cards collection: locked until earned, earned from progress, playable with sources.
import test from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, watch, open, go } from './helpers.mjs';

let srv;
let browser;
test.before(async () => { srv = await startServer(); browser = await launch(); });
test.after(async () => { await browser.close(); await srv.close(); });

test('Sound Cards: all locked at first; synthetic progress collects two; their demos play and cite sources', async () => {
  const ctx = await browser.newContext({ viewport: { width: 1200, height: 900 } });
  const page = await ctx.newPage();
  page.setDefaultTimeout(15000);
  const w = watch(page);
  await open(page, `${srv.base}?test=1`);
  await go(page, '#/map');
  assert.match(await page.locator('[data-link="cards"]').textContent(), /0 of 5/);
  await page.click('[data-link="cards"]');
  await page.waitForTimeout(300);
  assert.equal(await page.locator('[data-card][data-owned="no"]').count(), 5);
  assert.match(await page.locator('[data-card="dub"]').textContent(), /Finish the Kingston dub bonus stop/);

  // made-up progress: the drum-machines step done and the Kingston stop finished
  await page.evaluate(() => window.__dtb.app_mod.update((ws) => ({ ...ws,
    progress: { ...ws.progress, steps: [...ws.progress.steps, { ref: 'studio/tr808', done: true }] },
    ext: { ...(ws.ext || {}), dub: { done: true } } })));
  await go(page, '#/map');
  await go(page, '#/cards');
  assert.equal(await page.locator('[data-card][data-owned="yes"]').count(), 2);
  const dub = page.locator('[data-card="dub"]');
  assert.match(await dub.textContent(), /King Tubby/);
  assert.equal(await dub.locator('.source-box').count(), 1);
  await dub.locator('button.play').click();
  await dub.locator('button.play[aria-pressed="true"]').waitFor();
  await page.click('[data-card="dub"] button.play');
  assert.deepEqual(w.errors, []);
  await ctx.close();
});
