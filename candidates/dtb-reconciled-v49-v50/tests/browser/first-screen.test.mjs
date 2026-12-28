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

for (const [name, width, height] of [['phone upright', 390, 844], ['phone sideways', 844, 390], ['computer', 1280, 800]]) {
  test(`${name}, first visit: Tab goes down the page the way the eye does, the headings are there, Play is in view`, async () => {
    const ctx = await browser.newContext({ viewport: { width, height } });
    const page = await ctx.newPage();
    page.setDefaultTimeout(15000);
    const w = watch(page);
    await open(page, `${srv.base}?test=1`);
    assert.equal(await page.locator('[data-tip]').count(), 1);
    await page.evaluate(() => scrollTo(0, 0));
    const ends = await page.locator('.hw-transport .btn.primary').first().evaluate((el) => el.getBoundingClientRect().bottom);
    assert.ok(ends <= height, `Play ends at ${ends} of ${height} with the hint open`);
    for (const pad of await page.locator('.pad').all()) assert.ok(await pad.evaluate((el) => el.getBoundingClientRect().bottom) <= height);
    assert.equal(await page.getByRole('heading', { name: 'Pads', exact: true }).count(), 1);
    // Every part of the machine page, in page order, starts lower than the one before it.
    const tops = await page.evaluate(() => [...document.querySelector('.machine').children].filter((e) => e.offsetParent).map((e) => e.getBoundingClientRect().top + scrollY));
    assert.deepEqual(tops, [...tops].sort((a, b) => a - b));
    await page.locator('.machine h1').focus();
    let last = -1; let pads = 0; let seen = 0;
    for (let i = 0; i < 40; i++) {
      await page.keyboard.press('Tab');
      const at = await page.evaluate(() => { const e = document.activeElement; const part = e.closest('.machine > *'); return part ? { part: [...part.parentElement.children].indexOf(part), pad: e.matches('.pad') } : null; });
      if (!at) break;
      assert.ok(at.part >= last, `Tab ${i + 1} went back up from part ${last} to ${at.part}`);
      last = at.part; seen++; if (at.pad) pads++;
    }
    assert.ok(seen > 8); assert.equal(pads, 6);
    assert.deepEqual(w.errors, []);
    await ctx.close();
  });
}

test('turning the phone moves the hint with the screen and keeps the keyboard where it was', async () => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await open(page, `${srv.base}?test=1`);
  const hintFirst = () => page.evaluate(() => Boolean(document.querySelector('[data-tip]').compareDocumentPosition(document.querySelector('.hw-unit')) & Node.DOCUMENT_POSITION_FOLLOWING));
  assert.equal(await hintFirst(), true);
  await page.locator('[data-action="tip-dismiss"]').focus();
  await page.setViewportSize({ width: 844, height: 390 });
  await page.waitForFunction(() => document.querySelector('.hw-unit').nextElementSibling?.matches('[data-tip]'));
  assert.equal(await page.evaluate(() => document.activeElement.dataset.action), 'tip-dismiss');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForFunction(() => document.querySelector('.hw-unit').previousElementSibling?.matches('[data-tip]'));
  assert.equal(await page.evaluate(() => document.activeElement.dataset.action), 'tip-dismiss');
  await ctx.close();
});
