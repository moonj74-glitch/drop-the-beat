// sw.js answers: the server first, the saved copy when the server cannot answer or answers with an
// error of its own. Claude, Opus 5.6 (claude-opus-5-6), 2026-12-23, for Codex's Round 6 finding.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const code = fs.readFileSync(new URL('../../sw.js', import.meta.url), 'utf8');
const at = (u) => new URL(u, 'https://made.up/game/').href;
function worker(net, kept) {
  const on = {}, store = new Map(Object.entries(kept).map(([u, b]) => [at(u), new Response(b)]));
  const cache = {
    async match(r, o = {}) { const u = new URL(typeof r === 'string' ? at(r) : r.url); if (o.ignoreSearch) u.search = ''; return store.get(u.href)?.clone(); },
    async put(r, res) { store.set(r.url, res); },
  };
  vm.runInNewContext(code, { self: { addEventListener: (t, f) => { on[t] = f; }, location: new URL(at('sw.js')), clients: {} }, caches: { open: async () => cache }, fetch: net, URL, console, clearTimeout, setTimeout: (go, ms, v) => setTimeout(go, ms / 100, v) }); // 3 s becomes 30 ms
  return (u, mode = 'navigate') => new Promise((ok, no) => on.fetch({ request: { url: at(u), method: 'GET', mode }, waitUntil() {}, respondWith: (p) => p.then(async (r) => ok([r.status, await r.text()]), no) }));
}
const answer = (status) => async () => new Response('from the server', { status });
const KEPT = { 'index.html': 'saved game', 'studio.html': 'saved studio', 'app.js': 'saved code' };

for (const status of [500, 502, 503, 504]) test(`a ${status} opens the saved copy`, async () => {
  const ask = worker(answer(status), KEPT);
  assert.deepEqual(await ask('index.html'), [200, 'saved game']);
  assert.deepEqual(await ask('./'), [200, 'saved game']);
  assert.deepEqual(await ask('studio.html?from=game'), [200, 'saved studio']);
  assert.deepEqual(await ask('app.js', 'no-cors'), [200, 'saved code']);
  assert.deepEqual(await ask('new.js', 'no-cors'), [status, 'from the server'], 'nothing saved: the real answer, never a page in place of code');
});
test('the server still comes first, and a page it does not have is still said to be missing', async () => {
  assert.deepEqual(await worker(answer(200), KEPT)('index.html'), [200, 'from the server']);
  assert.deepEqual(await worker(answer(404), KEPT)('gone.html'), [404, 'from the server']);
  const missing = worker(answer(404), KEPT);
  assert.deepEqual(await missing('index.html'), [200, 'saved game']);
  assert.deepEqual(await missing('./'), [200, 'saved game']);
  assert.deepEqual(await missing('studio.html?from=game'), [200, 'saved studio']);
  assert.deepEqual(await missing('app.js', 'no-cors'), [404, 'from the server']);
  assert.deepEqual(await worker(answer(404), {})('index.html'), [404, 'from the server']);
});
test('no connection opens the saved copy, and fails only when there is none', async () => {
  const off = async () => { throw new TypeError('no connection'); };
  assert.deepEqual(await worker(off, KEPT)('studio.html'), [200, 'saved studio']);
  await assert.rejects(worker(off, KEPT)('new.js', 'no-cors'));
});
test('a stalled connection opens the saved copy after 3 seconds, and waits when there is none (December 14, V9)', async () => {
  let answered = false;
  const slow = () => new Promise((r) => { setTimeout(() => { answered = true; r(new Response('from the server')); }, 200); });
  assert.deepEqual(await worker(slow, KEPT)('index.html'), [200, 'saved game']);
  assert.equal(answered, false, 'it did not wait for the server');
  assert.deepEqual(await worker(slow, KEPT)('new.js', 'no-cors'), [200, 'from the server']);
});
