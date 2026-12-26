// The code check of 2026-12-26: what could be tested without a page. Claude, Opus 5.6 (claude-opus-5-6), 0.2.7.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { buildCreation } from '../../js/core/build.js';
import * as M from '../../js/core/model.js';
import { LIMITS } from '../../js/core/limits.js';

test('a longer pattern can never make the song longer than a save accepts', () => {
  let c = buildCreation({ tempo: 100, lanes: { kick: [1, 5] } }, { seed: 'paid/1' }); const pid = c.main;
  c = M.setPatternBars(c, pid, 2); while (c.sections.length < 3) c = M.addSection(c, { pattern: pid, role: 'verse', repeats: 1 }).creation || M.addSection(c, { pattern: pid, role: 'verse', repeats: 1 });
  for (const s of c.sections) c = M.updateSection(c, s.id, { repeats: LIMITS.maxRepeats });
  assert.throws(() => M.setPatternBars(c, pid, 3), (e) => e.code === 'too-long'); assert.equal(M.setPatternBars(c, pid, 1).patterns[0].bars, 1);
});
const worker = (names, fails) => {
  const on = {}, stores = new Map(names.map((n) => [n, new Map([['old', 1]])])); let skipped = false;
  const cache = (m) => ({ add: async (u) => { if (fails.has(u)) throw new TypeError('no connection'); m.set(u, 1); }, addAll: async (us) => { for (const u of us) { if (fails.has(u)) throw new TypeError('no connection'); m.set(u, 1); } }, match: async () => ({ text: async () => '<script src="app.js" defer></script>' }), put: async () => {} });
  const caches = { open: async (n) => { if (!stores.has(n)) stores.set(n, new Map()); return cache(stores.get(n)); }, keys: async () => [...stores.keys()], delete: async (n) => stores.delete(n) };
  vm.runInNewContext(fs.readFileSync(new URL('../../sw.js', import.meta.url), 'utf8'), { self: { addEventListener: (t, f) => { on[t] = f; }, skipWaiting: async () => { skipped = true; }, clients: { claim: async () => {} }, location: { origin: 'https://x' } }, caches, URL, fetch: async () => {}, setTimeout, clearTimeout, Symbol });
  const run = (t) => new Promise((ok, no) => on[t]({ waitUntil: (p) => p.then(ok, no) })); return { run, stores, skipped: () => skipped };
};
test('an update on a weak connection never takes over with half a game', async () => {
  for (const f of ['app.js', 'studio.js', 'css/app.css', 'index.html']) { const w = worker(['drop-the-beat-files-v4'], new Set([f])); await assert.rejects(w.run('install'), f); assert.equal(w.skipped(), false); }
  const w = worker(['drop-the-beat-files-v4'], new Set(['assets/icon.svg'])); await w.run('install'); assert.equal(w.skipped(), true); await w.run('activate'); assert.equal([...w.stores.keys()].length, 1);
});
