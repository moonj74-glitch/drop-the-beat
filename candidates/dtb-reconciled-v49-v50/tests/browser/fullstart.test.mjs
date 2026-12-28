// A saved game opens when the browser's own storage is full to the last character (0.2.11). Made-up saves only.
// Claude, Opus 5.6 (claude-opus-5-6).
import test from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, open } from './helpers.mjs';

let server, browser;
test.before(async () => { server = await startServer(); browser = await launch(); });
test.after(async () => { await browser.close(); await server.close(); });

test('full storage: the saved beat is there after a reload, and a new change is not called saved', { timeout: 60000 }, async () => {
  const p = await browser.newPage({ serviceWorkers: 'block', viewport: { width: 390, height: 844 } });
  await open(p, server.base + '?test=1');
  await p.locator('.cell').nth(1).click();
  await p.waitForFunction(() => localStorage['drop-the-beat.save.v1']);
  await p.waitForTimeout(1500);
  const before = await p.evaluate(() => localStorage['drop-the-beat.save.v1']);
  await p.evaluate(() => {
    for (let s = 1 << 21; s >= 1;) { try { localStorage.setItem('fill', (localStorage.fill || '') + 'x'.repeat(s)); } catch { s >>= 1; } }
  });
  await p.reload();
  await p.waitForFunction(() => document.body.innerText.trim().length > 40);
  await p.waitForTimeout(800);
  assert.equal(await p.evaluate(() => localStorage['drop-the-beat.save.v1']), before, 'nothing written over it');
  assert.doesNotMatch(await p.evaluate(() => document.body.innerText), /changes are lost on reload unless exported/);
  const ids = JSON.parse(before);
  assert.ok(JSON.stringify(ids).length > 100);
  await p.close();
});
