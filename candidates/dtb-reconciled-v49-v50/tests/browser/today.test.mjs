// Today's Beat: a prompt from the local date, made by editing, recorded once, new prompt tomorrow.
import test from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, watch, open } from './helpers.mjs';
import { promptFor, dayKey } from '../../js/core/today.js';

let srv;
let browser;
test.before(async () => { srv = await startServer(); browser = await launch(); });
test.after(async () => { await browser.close(); await srv.close(); });

// A made-up day whose prompt is "Clap back" (claps on 5 and 13, no snare): reachable from the starter groove.
const day = (() => { for (let i = 0; i < 14; i++) { const d = new Date(2026, 10, 21 + i, 12); if (promptFor(dayKey(d)).id === 'clapback') return d; } })();
const cell = (page, t, s) => page.click(`.cell[data-track="${t}"][data-step="${s}"]`);

test('Today’s Beat: the date picks the prompt, an edit makes it, it is recorded once, and tomorrow brings another', async () => {
  const ctx = await browser.newContext({ viewport: { width: 1200, height: 900 } });
  await ctx.clock.setFixedTime(day);
  const page = await ctx.newPage();
  page.setDefaultTimeout(15000);
  const w = watch(page);
  await open(page, `${srv.base}?test=1`);
  assert.equal(await page.locator('[data-today-id]').getAttribute('data-today-id'), 'clapback');
  assert.equal(await page.locator('[data-today-made]').getAttribute('data-today-made'), 'no');

  await cell(page, 'clap', 5); await cell(page, 'clap', 13); await cell(page, 'snare', 5);
  assert.equal(await page.locator('[data-today-made]').getAttribute('data-today-made'), 'no', 'not until it is met');
  await cell(page, 'snare', 13);
  await page.locator('.toast', { hasText: 'Today’s Beat: Clap back' }).waitFor();
  await page.locator('#announcer', { hasText: 'Today’s Beat made' }).waitFor();
  assert.equal(await page.locator('[data-today-made]').getAttribute('data-today-made'), 'yes');
  assert.deepEqual(await page.evaluate(() => window.__dtb.app.ws.ext.today), { last: dayKey(day), total: 1 });

  // breaking and re-making it the same day counts nothing extra
  await cell(page, 'snare', 5); await cell(page, 'snare', 5);
  await page.locator('#save-status', { hasText: 'Saved on this device' }).waitFor();
  await page.reload();
  await page.waitForSelector('html[data-ready="true"]');
  assert.equal(await page.locator('[data-today-made]').getAttribute('data-today-made'), 'yes', 'kept after reload');
  assert.match(await page.locator('[data-today-total]').textContent(), /made Today’s Beat: 1\./);

  // the next day: a different prompt, not yet made, and the total is kept (no streak to lose)
  await ctx.clock.setFixedTime(new Date(day.getTime() + 864e5));
  await page.reload();
  await page.waitForSelector('html[data-ready="true"]');
  assert.notEqual(await page.locator('[data-today-id]').getAttribute('data-today-id'), 'clapback');
  assert.equal(await page.locator('[data-today-made]').getAttribute('data-today-made'), 'no');
  assert.match(await page.locator('[data-today-total]').textContent(), /made Today’s Beat: 1\./);
  assert.deepEqual(w.errors, []);
  await ctx.close();
});
