// When the game cannot finish loading it says so and offers a reload (js/bootwatch.js),
// instead of leaving "Loading…" on screen for ever. Real browser, synthetic saves only.
import test from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, watch, open } from './helpers.mjs';

let srv;
let browser;
test.before(async () => { srv = await startServer(); browser = await launch(); });
test.after(async () => { await browser.close(); await srv.close(); });

const SAVE = 'drop-the-beat.save.v1';

test('a normal start never shows the loading message, even long after', async () => {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await page.clock.install();
  const w = watch(page);
  await open(page, `${srv.base}?test=1`);
  await page.clock.runFor(30000);
  assert.equal(await page.locator('.bootfail').count(), 0);
  assert.deepEqual(w.errors, []);
  await ctx.close();
});

test('a game file that fails to download → a message and a Reload that recovers', async () => {
  const ctx = await browser.newContext({ serviceWorkers: 'block' });
  const page = await ctx.newPage();
  await page.route('**/js/main.js', (r) => r.fulfill({ status: 404, body: 'gone' }));
  await page.goto(srv.base);
  const note = page.locator('.bootfail[role="alert"]');
  await note.waitFor({ timeout: 15000 });
  assert.match(await note.textContent(), /could not finish loading/);
  assert.match(await note.textContent(), /Your saved music has not been changed/);
  assert.equal(await page.locator('.boot').count(), 1, 'the loading line stays; the message is added above it');
  await page.unroute('**/js/main.js');
  await page.click('[data-boot="reload"]');
  await page.waitForSelector('html[data-ready="true"]', { timeout: 15000 });
  assert.equal(await page.locator('.bootfail').count(), 0);
  await ctx.close();
});

test('a start that hangs → after 15 s "Still loading"; it goes away if the game starts', async () => {
  const ctx = await browser.newContext({ serviceWorkers: 'block' });
  const page = await ctx.newPage();
  await page.clock.install();
  let release;
  const held = new Promise((r) => { release = r; });
  await page.route('**/js/main.js', async (r) => { await held; await r.continue(); });
  await page.goto(srv.base, { waitUntil: 'commit' });
  await page.locator('.boot').waitFor();
  await page.clock.runFor(14000);
  assert.equal(await page.locator('.bootfail').count(), 0, 'not before 15 s');
  await page.clock.runFor(2000);
  const note = page.locator('.bootfail[role="alert"]');
  await note.waitFor();
  assert.match(await note.textContent(), /Still loading\. Your saved music has not been changed\./);
  release();
  await page.waitForSelector('html[data-ready="true"]', { timeout: 15000 });
  await note.waitFor({ state: 'detached' });
  await ctx.close();
});

test('stale offline copy missing a file → message, no reload loop; one Reload online recovers; save and offline copy untouched', async () => {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await open(page, `${srv.base}?test=1`);
  await page.click('.cell[data-track="clap"][data-step="13"]');
  await page.locator('#save-status', { hasText: 'Saved on this device' }).waitFor();
  const saved = await page.evaluate((k) => localStorage.getItem(k), SAVE);
  assert.ok(saved);
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  // wait until the worker has kept this page's files, then lose one of them from the copy
  for (const end = Date.now() + 15000; ; await page.waitForTimeout(100)) {
    if (await page.evaluate(async () => !!(await caches.match(new URL('js/main.js', location.href).href)))) break;
    if (Date.now() > end) throw new Error('offline copy never kept js/main.js');
  }
  await page.evaluate(async () => {
    for (const k of await caches.keys()) {
      const c = await caches.open(k);
      await c.delete(new URL('js/main.js', location.href).href);
      await c.put(new URL('marker-old-copy', location.href).href, new Response('old'));
    }
  });
  await ctx.setOffline(true);
  let loads = 0;
  page.on('load', () => { loads++; });
  await page.reload();
  const note = page.locator('.bootfail[role="alert"]');
  await note.waitFor({ timeout: 15000 });
  assert.match(await note.textContent(), /could not finish loading\. Your saved music has not been changed\./);
  assert.match(await note.textContent(), /Offline\?/);
  await page.waitForTimeout(3000);
  assert.equal(loads, 1, 'it never reloads by itself');
  await ctx.setOffline(false);
  await page.click('[data-boot="reload"]');
  await page.waitForSelector('html[data-ready="true"]', { timeout: 15000 });
  assert.equal(await page.locator('.bootfail').count(), 0);
  assert.equal(await page.evaluate((k) => localStorage.getItem(k), SAVE), saved, 'the save is untouched');
  assert.equal(await page.locator('.cell[data-track="clap"][data-step="13"][aria-pressed="true"]').count(), 1);
  assert.ok(await page.evaluate(async () => !!(await caches.match(new URL('marker-old-copy', location.href).href))), 'recovery deleted nothing from the offline copy');
  await ctx.close();
});

test('a stalled second tab and its Reload leave the open tab and its unsaved edit alone', async () => {
  const ctx = await browser.newContext({ serviceWorkers: 'block' });
  const a = await ctx.newPage();
  await open(a, `${srv.base}?test=1`);
  await a.click('.cell[data-track="clap"][data-step="13"]');
  await a.locator('#save-status', { hasText: 'Saved on this device' }).waitFor();
  await a.click('.cell[data-track="clap"][data-step="15"]'); // a fresh edit in the first tab
  const b = await ctx.newPage();
  await b.route('**/js/main.js', (r) => r.fulfill({ status: 404, body: 'gone' }));
  await b.goto(srv.base);
  await b.locator('.bootfail[role="alert"]').waitFor({ timeout: 15000 });
  await b.unroute('**/js/main.js');
  await b.click('[data-boot="reload"]');
  await b.waitForSelector('html[data-ready="true"]', { timeout: 15000 });
  await a.locator('#save-status', { hasText: 'Saved on this device' }).waitFor();
  assert.equal(await a.locator('.cell[data-track="clap"][aria-pressed="true"]').count(), 2, 'both edits are still in the first tab');
  assert.equal(await a.locator('.bootfail').count(), 0);
  await ctx.close();
});
