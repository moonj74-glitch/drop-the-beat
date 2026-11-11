// The double-click build (dist/drop-the-beat, made by `npm run build`) opened from a plain
// folder over file://, the way a player opens it. Skipped when the build has not been made.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, watch } from './helpers.mjs';

const DIST = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../dist/drop-the-beat');
const built = fs.existsSync(path.join(DIST, 'app.js')) && fs.existsSync(path.join(DIST, 'studio.js'));

test('double-click build: plays, saves, reloads and reaches the Studio from file://', { skip: !built && 'run npm run build first' }, async () => {
  const browser = await launch();
  try {
    const ctx = await browser.newContext({ viewport: { width: 1200, height: 900 } });
    const page = await ctx.newPage();
    const w = watch(page);
    await page.goto(`file://${DIST}/index.html`);
    await page.waitForSelector('html[data-ready="true"]', { timeout: 15000 });
    assert.equal(await page.locator('main h1').textContent(), 'Beat machine');
    await page.click('.cell[data-track="clap"][data-step="13"]');
    await page.waitForFunction(() => document.querySelector('#save-status').dataset.save === 'saved', null, { timeout: 8000 });
    await page.reload();
    await page.waitForSelector('html[data-ready="true"]');
    assert.equal(await page.locator('.cell[data-track="clap"][data-step="13"][aria-pressed="true"]').count(), 1, 'the edit survived reopening');
    await page.click('[data-cross="studio"]');
    await page.waitForSelector('html[data-ready="true"]');
    assert.equal(await page.locator('main h1').textContent(), 'The Studio');
    assert.ok(fs.existsSync(path.join(DIST, 'START HERE.txt')));
    assert.deepEqual(w.errors, []);
    await ctx.close();
  } finally {
    await browser.close();
  }
});
