import test from 'node:test';
import assert from 'node:assert/strict';
import { encodeCode, decodeCode, crc32 } from '../../js/core/codes.js';
import { Store, parseStored } from '../../js/storage/store.js';
import { memoryAdapter } from '../../js/storage/adapter.js';
import { newWorkspace, putCreation, putStepRecord } from '../../js/core/workspace.js';
import { buildCreation } from '../../js/core/build.js';
import { STORAGE_KEYS, SAVE } from '../../js/core/constants.js';
import * as M from '../../js/core/model.js';

let seq = 1;
const rnd = (n) => { const b = new Uint8Array(n); for (let i = 0; i < n; i++) b[i] = (seq++ * 197 + i * 31) & 255; return b; };

function richCreation() {
  const c = buildCreation({
    tempo: 110,
    patterns: {
      W: { meter: [3, 4], grid: 48, bass: [[1, 36, 1]], stabs: [[3, 'C'], [5, 'C']], stabGrid: 48 },
      A: { bars: 4, lanes: { kick: [1, 5, 9, 13, 17, 33, 49], hatC: [1, 3, 5, 7] }, melody: [[1, 60], [3, 64], [9, 67]], chords: ['C', 'F', 'G', 'Am'], bass: [[1, 36, 4], [17, 41, 4]] },
    },
    main: 'A',
    sections: [['W', 2, 'intro'], ['A', 4, 'verse'], ['A', 2, 'chorus'], ['W', 1, 'outro']],
  }, { random: rnd });
  c.ext = { futureEditor: { automation: [[0, 0.5], [96, 0.7]], notes: 'kept' } };
  c.patterns[0].ext = { grooveTemplate: { offsets: [0, 3, -2] } };
  return c;
}

test('codes: workspace and creation round-trip with mixed meters, long arrangements, melody/harmony and ext', () => {
  const c = richCreation();
  let ws = putCreation(newWorkspace(rnd), c);
  ws = putStepRecord(ws, { ref: 'block/start', done: true, assisted: false });
  const w = decodeCode(encodeCode('W', ws));
  assert.equal(w.ok, true, w.message);
  assert.deepEqual(JSON.parse(JSON.stringify(w.data)), ws);
  const cc = decodeCode(encodeCode('C', c), { accept: ['C'] });
  assert.equal(cc.ok, true);
  assert.deepEqual(JSON.parse(JSON.stringify(cc.data)), c);
  // ext survives a known-schema edit
  const edited = M.toggleStep(cc.data, cc.data.main, 'snare', 4, 24);
  assert.deepEqual(JSON.parse(JSON.stringify(edited.ext)), c.ext);
  assert.deepEqual(JSON.parse(JSON.stringify(edited.patterns[0].ext)), c.patterns[0].ext);
});

test('codes: damage, wrong type, oversize, future schema and Riff City codes are refused safely', () => {
  const code = encodeCode('C', richCreation());
  const damaged = code.slice(0, 40) + (code[40] === 'A' ? 'B' : 'A') + code.slice(41);
  assert.equal(decodeCode(damaged).code, 'checksum');
  assert.equal(decodeCode(code, { accept: ['W'] }).code, 'wrong-type');
  assert.equal(decodeCode('RIFFCITY1:abc').code, 'legacy-unsupported');
  assert.equal(decodeCode('hello').code, 'bad-prefix');
  assert.equal(decodeCode('DTB1:C.' + 'A'.repeat(700000) + '.00000000').code, 'too-large');
  // future schema inside a validly checksummed code
  const json = JSON.stringify({ format: 'drop-the-beat.code', schemaVersion: 2, type: 'C', data: {} });
  const b64 = Buffer.from(json).toString('base64url');
  const crc = crc32(new TextEncoder().encode(b64)).toString(16).padStart(8, '0');
  assert.equal(decodeCode(`DTB1:C.${b64}.${crc}`).code, 'future-schema');
  // duplicate keys inside a valid checksum
  const dup = '{"format":"drop-the-beat.code","schemaVersion":1,"type":"C","type":"C","data":{}}';
  const b2 = Buffer.from(dup).toString('base64url');
  const crc2 = crc32(new TextEncoder().encode(b2)).toString(16).padStart(8, '0');
  assert.equal(decodeCode(`DTB1:C.${b2}.${crc2}`).code, 'parse');
});

// ---- store ------------------------------------------------------------------------------

function freshStore(initial = {}, wrap) {
  const base = memoryAdapter(initial);
  const adapter = wrap ? wrap(base) : base;
  const store = new Store({ adapter, random: rnd });
  return { store, base, adapter };
}
const K = STORAGE_KEYS;

test('store: SAVED path writes primary, rotates a valid previous primary into backup', async () => {
  const { store, base } = freshStore();
  assert.equal(store.load().kind, 'empty');
  store.writable = true;
  const ws = newWorkspace(rnd);
  const r1 = await store.commit(ws, 1);
  assert.equal(r1.status, SAVE.SAVED);
  assert.equal(r1.backup, 'SKIPPED');
  const first = base.get(K.primary);
  const r2 = await store.commit(putCreation(ws, M.newCreation({ random: rnd })), 2);
  assert.equal(r2.status, SAVE.SAVED);
  assert.equal(r2.backup, 'OK');
  assert.equal(base.get(K.backup), first);
  assert.equal(parseStored(base.get(K.primary)).ws.creations.length, 1);
});

test('store: quota failure is NOT_WRITTEN; backup failure is reported separately', async () => {
  let failPrimary = false;
  let failBackup = false;
  const { store, base } = freshStore({}, (a) => ({ ...a, set: (k, v) => {
    if (k === K.primary && failPrimary) { const e = new Error('full'); e.name = 'QuotaExceededError'; throw e; }
    if (k === K.backup && failBackup) { const e = new Error('full'); e.name = 'QuotaExceededError'; throw e; }
    a.set(k, v);
  } }));
  store.load();
  store.writable = true;
  const ws = newWorkspace(rnd);
  assert.equal((await store.commit(ws, 1)).status, SAVE.SAVED);
  const saved = base.get(K.primary);
  failBackup = true;
  const r = await store.commit(ws, 2);
  assert.equal(r.status, SAVE.SAVED);
  assert.equal(r.backup, 'FAILED');
  failPrimary = true;
  const before = base.get(K.primary);
  const r3 = await store.commit(ws, 3);
  assert.equal(r3.status, SAVE.NOT_WRITTEN);
  assert.equal(r3.reason, 'quota');
  assert.equal(base.get(K.primary), before);
  assert.notEqual(saved, null);
});

test('store: when only the backup copy fills storage, the main save still lands and the backup is reported', async () => {
  let limit = Infinity;
  const used = (m) => [...m].reduce((n, [k, v]) => n + k.length + v.length, 0);
  const { store, base } = freshStore({}, (a) => ({ ...a, set: (k, v) => {
    const old = base.map.has(k) ? k.length + base.map.get(k).length : 0;
    if (used(base.map) - old + k.length + String(v).length > limit) { const e = new Error('full'); e.name = 'QuotaExceededError'; throw e; }
    a.set(k, v);
  } }));
  store.load();
  store.writable = true;
  const ws = { ...newWorkspace(rnd), ext: { pad: ['y'.repeat(4000), 'y'.repeat(4000)] } }; // strings stay under maxStringLength
  assert.equal((await store.commit(ws, 1)).status, SAVE.SAVED);
  assert.equal((await store.commit(ws, 2)).status, SAVE.SAVED);
  limit = used(base.map) + 500; // the bigger save fits alone, not next to a backup copy
  const bigger = { ...ws, ext: { pad: ['y'.repeat(4000), 'y'.repeat(4000), 'y'.repeat(1000)] } };
  for (const g of [3, 4]) {
    const r = await store.commit(bigger, g);
    assert.equal(r.status, SAVE.SAVED, `save ${g} lands`);
    assert.equal(r.backup, 'FAILED');
    assert.equal(parseStored(base.get(K.primary)).ws.ext.pad.length, 3);
  }
});

test('store: readback mismatch is UNKNOWN; reconcile only reads and never rewrites the candidate', async () => {
  let lie = false;
  let writes = 0;
  const { store, base } = freshStore({}, (a) => ({
    ...a,
    set: (k, v) => { writes++; if (k === K.primary && lie) { a.set(k, v); a.map.set(k, 'garbled'); return; } a.set(k, v); },
  }));
  store.load();
  store.writable = true;
  const ws = newWorkspace(rnd);
  await store.commit(ws, 1);
  const good = base.get(K.primary);
  lie = true;
  const r = await store.commit(ws, 2);
  assert.equal(r.status, SAVE.UNKNOWN);
  // further commits are blocked until reconciled
  assert.equal((await store.commit(ws, 3)).reason, 'unknown-unresolved');
  // storage holds unexpected data → stays unresolved (possible newer data is not overwritten)
  const w0 = writes;
  const rc = store.reconcile();
  assert.equal(rc.resolved, false);
  assert.equal(rc.reason, 'conflict');
  assert.ok(rc.candidateText);
  assert.equal(writes, w0, 'reconcile must not write');
  assert.equal(base.get(K.primary), 'garbled');
  // seeing the previous stored value does NOT resolve UNKNOWN (DTB-01 repair)
  base.map.set(K.primary, good);
  const backupBefore = base.get(K.backup);
  const rc2 = store.reconcile();
  assert.deepEqual([rc2.resolved, rc2.reason], [false, 'unconfirmed']);
  assert.ok(store.candidateText(), 'candidate retained');
  lie = false;
  assert.equal((await store.commit(ws, 4)).reason, 'unknown-unresolved', 'no automatic new commit');
  assert.equal(writes, w0, 'no write and no backup rotation while unresolved');
  assert.equal(base.get(K.backup), backupBefore);
  assert.equal(base.get(K.primary), good);
});

test('recovery: UNKNOWN then a conflicting commit → "Keep my version" saves current work after revalidating; the other version goes to backup', async () => {
  const shared = memoryAdapter();
  let noop = false;
  const adapter = { ...shared, set: (k, v) => { if (noop && k === K.primary) { noop = false; return; } shared.set(k, v); } };
  const a = new Store({ adapter, random: rnd }); a.load(); a.writable = true;
  await a.commit(newWorkspace(rnd), 1);
  noop = true;
  const mine = putCreation(newWorkspace(rnd), M.newCreation({ random: rnd }));
  assert.equal((await a.commit(mine, 2)).status, SAVE.UNKNOWN);
  const cand = a.candidateText();
  const b = new Store({ adapter: shared, random: rnd }); b.load(); b.writable = true; b.expected = a.expected;
  b.expected = { kind: 'commit', id: parseStored(shared.get(K.primary)).ws.commit.id };
  assert.equal((await b.commit(newWorkspace(rnd), 1)).status, SAVE.SAVED);
  const other = shared.get(K.primary);
  const rc = a.reconcile();
  assert.deepEqual([rc.resolved, rc.reason], [false, 'conflict']);
  // ordinary writes are still refused
  assert.equal((await a.commit(mine, 3)).reason, 'unknown-unresolved');
  // stored state changes while deciding → revalidation refuses, nothing written
  const stale = await a.recoverKeepMine(mine, 3, { seenStoredText: 'something the person saw earlier' });
  assert.deepEqual([stale.status, stale.reason, stale.storedText], [SAVE.NOT_WRITTEN, 'stored-changed', other]);
  assert.equal(shared.get(K.primary), other);
  assert.equal(a.candidateText(), cand, 'candidate still retained');
  const ok = await a.recoverKeepMine(mine, 3, { seenStoredText: other });
  assert.equal(ok.status, SAVE.SAVED);
  assert.equal(ok.generation, 3);
  assert.equal(shared.get(K.backup), other, 'the other version is preserved as backup');
  assert.equal(parseStored(shared.get(K.primary)).ws.creations.length, 1);
  assert.equal(a.unknown, null);
  assert.equal((await a.commit(mine, 4)).status, SAVE.SAVED, 'ordinary saving resumes');
});

test('recovery: UNKNOWN then conflict → "Use the stored version" adopts it without writing; refuses if it changed', async () => {
  const shared = memoryAdapter();
  let noop = false;
  let writes = 0;
  const adapter = { ...shared, set: (k, v) => { writes++; if (noop && k === K.primary) { noop = false; return; } shared.set(k, v); } };
  const a = new Store({ adapter, random: rnd }); a.load(); a.writable = true;
  await a.commit(newWorkspace(rnd), 1);
  noop = true;
  await a.commit(newWorkspace(rnd), 2);
  const theirs = putCreation(newWorkspace(rnd), M.newCreation({ random: rnd }));
  const text = JSON.stringify({ ...theirs, commit: { seq: 40, id: 'otherwrite' } });
  shared.set(K.primary, text);
  const w0 = writes;
  assert.equal(a.recoverUseStored({ seenStoredText: 'old view' }).reason, 'stored-changed');
  assert.ok(a.unknown, 'still unresolved after a refused choice');
  const r = a.recoverUseStored({ seenStoredText: text });
  assert.equal(r.ok, true);
  assert.equal(r.ws.creations.length, 1);
  assert.equal(writes, w0, 'adopting writes nothing');
  assert.equal(a.unknown, null);
  assert.equal((await a.commit(r.ws, 3)).status, SAVE.SAVED);
});

test('recovery: failed recovery keeps the unresolved state and candidate; Retry after the cause is fixed succeeds; future data is never replaced', async () => {
  const shared = memoryAdapter();
  let noop = false;
  let quota = false;
  const adapter = { ...shared, set: (k, v) => {
    if (k === K.primary && quota) { const e = new Error('full'); e.name = 'QuotaExceededError'; throw e; }
    if (noop && k === K.primary) { noop = false; return; }
    shared.set(k, v);
  } };
  const a = new Store({ adapter, random: rnd }); a.load(); a.writable = true;
  await a.commit(newWorkspace(rnd), 1);
  noop = true;
  await a.commit(newWorkspace(rnd), 2);
  const cand = a.candidateText();
  const seen = shared.get(K.primary);
  quota = true;
  const f = await a.recoverKeepMine(newWorkspace(rnd), 3, { seenStoredText: seen });
  assert.deepEqual([f.status, f.reason], [SAVE.NOT_WRITTEN, 'quota']);
  assert.equal(a.candidateText(), cand);
  assert.equal(shared.get(K.primary), seen);
  quota = false;
  const ok = await a.recoverKeepMine(newWorkspace(rnd), 4, { seenStoredText: seen });
  assert.deepEqual([ok.status, ok.generation], [SAVE.SAVED, 4]);
  // future-schema stored data: recovery refuses both ways and never writes over it
  const future = JSON.stringify({ format: 'drop-the-beat.workspace', schemaVersion: 9 });
  shared.set(K.primary, future);
  noop = true; a.expected = { kind: 'invalid', text: future };
  const u = await a.commit(newWorkspace(rnd), 5);
  assert.equal(u.status, SAVE.UNKNOWN);
  assert.equal((await a.recoverKeepMine(newWorkspace(rnd), 6, { seenStoredText: future })).reason, 'future');
  assert.equal(a.recoverUseStored({ seenStoredText: future }).reason, 'future');
  assert.equal(shared.get(K.primary), future);
});

test('recovery: an ordinary conflict (no UNKNOWN) uses the same revalidated choice', async () => {
  const shared = memoryAdapter();
  const a = new Store({ adapter: shared, random: rnd }); a.load(); a.writable = true;
  await a.commit(newWorkspace(rnd), 1);
  const foreign = JSON.stringify({ ...newWorkspace(rnd), commit: { seq: 9, id: 'foreignabc' } });
  shared.set(K.primary, foreign);
  const c = await a.commit(newWorkspace(rnd), 2);
  assert.deepEqual([c.status, c.reason, c.storedText], [SAVE.NOT_WRITTEN, 'conflict', foreign]);
  const k = await a.recoverKeepMine(newWorkspace(rnd), 2, { seenStoredText: foreign });
  assert.equal(k.status, SAVE.SAVED);
  assert.equal(shared.get(K.backup), foreign);
});

test('store: UNKNOWN that actually landed reconciles to SAVED without a rewrite', async () => {
  let throwReadback = false;
  const { store, adapter } = freshStore({}, (a) => ({ ...a, get: (k) => { if (throwReadback && k === K.primary) { throwReadback = false; throw new Error('io'); } return a.get(k); } }));
  store.load();
  store.writable = true;
  const ws = newWorkspace(rnd);
  await store.commit(ws, 1);
  // make the readback fail exactly once: first get (conflict check) succeeds, readback throws
  let calls = 0;
  const origGet = adapter.get;
  adapter.get = (k) => { if (k === K.primary) { calls++; if (calls === 2) throw new Error('io'); } return origGet(k); };
  const r = await store.commit(ws, 2);
  assert.equal(r.status, SAVE.UNKNOWN);
  adapter.get = origGet;
  const rc = store.reconcile();
  assert.deepEqual([rc.resolved, rc.status, rc.generation], [true, SAVE.SAVED, 2]);
});

test('store: a competing writer is detected and its data is never overwritten automatically', async () => {
  const shared = memoryAdapter();
  const a = new Store({ adapter: shared, random: rnd });
  a.load(); a.writable = true;
  await a.commit(newWorkspace(rnd), 1);
  const b = new Store({ adapter: shared, random: rnd });
  b.load(); b.writable = true;
  const bws = putCreation(newWorkspace(rnd), M.newCreation({ random: rnd }));
  assert.equal((await b.commit(bws, 1)).status, SAVE.SAVED);
  const stored = shared.get(K.primary);
  const r = await a.commit(newWorkspace(rnd), 2);
  assert.equal(r.status, SAVE.NOT_WRITTEN);
  assert.equal(r.reason, 'conflict');
  assert.equal(shared.get(K.primary), stored);
  // explicit "keep my version" overwrites only on request and keeps the other copy as backup
  const r2 = await a.commit(newWorkspace(rnd), 3, { overwriteConflict: true });
  assert.equal(r2.status, SAVE.SAVED);
  assert.equal(shared.get(K.backup), stored);
});

test('store: damaged primary is quarantined and never rotated over a good backup; future data is never written', async () => {
  const ws = newWorkspace(rnd);
  const goodBackup = JSON.stringify({ ...ws, commit: { seq: 5, id: 'abcdefghij' } });
  const { store, base } = freshStore({ [K.primary]: '{"format":"drop-the-beat.workspace",broken', [K.backup]: goodBackup });
  const l = store.load();
  assert.equal(l.kind, 'recovered');
  assert.equal(l.damaged.quarantined, true);
  assert.equal(base.get(K.quarantine), '{"format":"drop-the-beat.workspace",broken');
  store.writable = true;
  const r = await store.commit(l.ws, 1);
  assert.equal(r.status, SAVE.SAVED);
  assert.equal(r.backup, 'SKIPPED');
  assert.equal(base.get(K.backup), goodBackup);

  const future = JSON.stringify({ format: 'drop-the-beat.workspace', schemaVersion: 9, anything: true });
  const f = freshStore({ [K.primary]: future });
  const lf = f.store.load();
  assert.equal(lf.kind, 'future');
  assert.equal(lf.text, future);
  assert.equal(f.base.get(K.primary), future);
});

test('store: legacy riffcity keys can never be written through the adapter', () => {
  const a = memoryAdapter({ 'riffcity.save.v1': 'legacy' });
  assert.throws(() => a.set('riffcity.save.v1', 'x'), /legacy/);
  assert.throws(() => a.set('riffcity.backup.v1', 'x'), /legacy/);
  assert.equal(a.get('riffcity.save.v1'), 'legacy');
});

test('store: oversized workspaces are NOT_WRITTEN, never truncated', async () => {
  const { store } = freshStore();
  store.load(); store.writable = true;
  let ws = newWorkspace(rnd);
  const big = (await import('../fixtures/make-fixtures.mjs')).maxSupportedCreation();
  for (let i = 0; i < 24; i++) ws = putCreation(ws, { ...M.clone(big), id: M.newCreation({ random: rnd }).id });
  const r = await store.commit(ws, 1);
  assert.equal(r.status, SAVE.NOT_WRITTEN);
  assert.equal(r.reason, 'too-large');
});

test('app: an older SAVED acknowledgement leaves newer edits dirty (generation bookkeeping)', async () => {
  const appMod = await import('../../js/ui/app.js');
  const { app, boot, update, saveNow, isDirty } = appMod;
  // slow adapter so an edit can happen while a save is in flight
  const base = memoryAdapter();
  let release;
  const gate = new Promise((r) => { release = r; });
  await boot({ adapterOverride: base, lockOverride: async () => ({ mode: 'writer' }) });
  assert.equal(app.mode, 'writer');
  const realCommit = app.store.commit.bind(app.store);
  app.store.commit = async (ws, gen, o) => { await gate; return realCommit(ws, gen, o); };
  update((ws) => putCreation(ws, M.newCreation({ random: rnd })), { save: false });
  const p = saveNow();
  update((ws) => putCreation(ws, M.newCreation({ random: rnd })), { save: false });
  release();
  const r = await p;
  assert.equal(r.status, SAVE.SAVED);
  assert.equal(r.generation, 1);
  assert.equal(app.savedGeneration, 1);
  assert.equal(isDirty(), true, 'the newer edit is still dirty');
  app.store.commit = realCommit;
  const r2 = await saveNow();
  assert.equal(r2.status, SAVE.SAVED);
  assert.equal(isDirty(), false);
  assert.equal(parseStored(base.get(K.primary)).ws.creations.length, 2);
});

test('app: Retry during UNKNOWN keeps the recovery state; edits during recovery stay dirty after "Keep my version"', async () => {
  const appMod = await import('../../js/ui/app.js?recovery');
  const { app, boot, update, saveNow, isDirty, retrySave, reconcile, keepMyVersion } = appMod;
  const base = memoryAdapter();
  let noop = false;
  const adapter = { ...base, set: (k, v) => { if (noop && k === K.primary) { noop = false; return; } base.set(k, v); } };
  await boot({ adapterOverride: adapter, lockOverride: async () => ({ mode: 'writer' }) });
  update((ws) => putCreation(ws, M.newCreation({ random: rnd })), { save: false });
  assert.equal((await saveNow()).status, SAVE.SAVED);
  noop = true;
  update((ws) => putCreation(ws, M.newCreation({ random: rnd })), { save: false });
  assert.equal((await saveNow()).status, SAVE.UNKNOWN);
  assert.equal(app.save.status, 'unknown');
  const rc = reconcile();
  assert.equal(rc.reason, 'unconfirmed');
  assert.equal(app.save.status, 'unknown', 'old value does not resolve it');
  retrySave();
  assert.equal(app.save.status, 'unknown', 'Retry leads back to the recovery choices, not a dead end');
  assert.ok(app.store.candidateText());
  const before = app.generation;
  // keep my version: capture happens now; an edit arrives while the save is in flight
  const p = keepMyVersion();
  update((ws) => putCreation(ws, M.newCreation({ random: rnd })), { save: false });
  const r = await p;
  assert.equal(r.status, SAVE.SAVED);
  assert.equal(r.generation, before);
  assert.equal(app.savedGeneration, before);
  assert.equal(isDirty(), true, 'the edit made during recovery is still dirty');
  assert.equal(parseStored(base.get(K.primary)).ws.creations.length, 2);
  assert.equal(app.store.unknown, null);
  await saveNow();
  assert.equal(isDirty(), false);
  assert.equal(parseStored(base.get(K.primary)).ws.creations.length, 3);
});

test('adapter: full storage is not blocked storage; the save in it still opens (0.2.11)', async () => {
  const { openBrowserStorage } = await import('../../js/storage/adapter.js');
  const m = new Map();
  const was = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const full = { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem() { throw Object.assign(new Error('full'), { name: 'QuotaExceededError' }); }, removeItem: (k) => m.delete(k) };
  Object.defineProperty(globalThis, 'localStorage', { value: full, configurable: true });
  try {
    assert.throws(openBrowserStorage, /full/, 'with nothing stored, the game says it cannot save');
    m.set(K.primary, 'a save');
    const a = openBrowserStorage();
    assert.equal(a.get(K.primary), 'a save');
    assert.throws(() => a.set(K.primary, 'more'), /full/, 'a new save still fails openly');
    m.clear(); m.set(K.backup, 'only the backup');
    assert.equal(openBrowserStorage().get(K.backup), 'only the backup');
  } finally { if (was) Object.defineProperty(globalThis, 'localStorage', was); else delete globalThis.localStorage; }
});
