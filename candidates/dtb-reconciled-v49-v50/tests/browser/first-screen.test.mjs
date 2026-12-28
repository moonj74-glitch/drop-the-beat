// The first screen shows the machine: pads and Play without scrolling once the quick start is read, on a phone upright,
// a phone held sideways and a computer. Claude, Opus 5.6 (claude-opus-5-6), 0.2.8.
import test from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, watch, open } from './helpers.mjs';

let srv;
let browser;
test.before(async () => { srv = await startServer(); browser = await launch(); });
test.after(async () => { await browser.close(); await srv.close(); });

for (const [name, width, height] of [['phone upright', 390, 844], ['phone sideways', 844, 390], ['small phone sideways', 667, 375], ['computer', 1280, 800]]) {
  test(`${name}: the pads and Play are in view, the menu works, nothing runs off the side`, async () => {
    const ctx = await browser.newContext({ viewport: { width, height } });
    const page = await ctx.newPage();
    page.setDefaultTimeout(15000);
    const w = watch(page);
    await open(page, `${srv.base}?test=1`);
    await page.locator('[data-action="tip-dismiss"]').click();
    await page.evaluate(() => scrollTo(0, 0));
    const bottom = (sel) => page.locator(sel).first().evaluate((el) => el.getBoundingClientRect().bottom);
    assert.ok(await bottom('.pad') <= height, `pads end at ${await bottom('.pad')} of ${height}`);
    const play = page.locator('.hw-transport .btn.primary').first();
    const end = await play.evaluate((el) => el.getBoundingClientRect().bottom);
    assert.ok(end <= height, `Play ends at ${end} of ${height}`);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    const menu = page.locator('[data-action="menu"]');
    if (await menu.isVisible()) { await menu.click(); }
    await page.locator('.main-nav a', { hasText: 'Library' }).click();
    await page.waitForFunction(() => location.hash.startsWith('#/library'));
    assert.deepEqual(w.errors, []);
    await ctx.close();
  });
}

test('one row at a time on an upright phone, and the page says so; every row on a wider screen', async () => {
  for (const [width, height, one] of [[390, 844, true], [844, 390, false], [1280, 800, false]]) {
    const ctx = await browser.newContext({ viewport: { width, height } });
    const page = await ctx.newPage();
    await open(page, `${srv.base}?test=1`);
    const rows = await page.locator('.machine .lane').evaluateAll((a) => a.filter((x) => x.offsetParent !== null).length);
    assert.equal(rows === 1, one, `${width}: ${rows} rows`);
    assert.equal(await page.locator('.machine [data-part-hint]').isVisible(), one);
    await ctx.close();
  }
});
