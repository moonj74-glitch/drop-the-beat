// Storage, multi-tab writers, recovery, imports, share links and replay — real browser.
import test from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, watch, open, go, block } from './helpers.mjs';

let srv;
let browser;
test.before(async () => { srv = await startServer(); browser = await launch(); });
test.after(async () => { await browser.close(); await srv.close(); });

const KEYS = { primary: 'drop-the-beat.save.v1', backup: 'drop-the-beat.backup.v1', quarantine: 'drop-the-beat.quarantine.v1' };

async function newBeat(page) {
  await go(page, '#/create');
  await page.click('[data-action="new-beat"]');
  await page.locator('.beat-editor').waitFor();
}

test('second tab is read-only; when the first closes it becomes the writer without losing its unsaved work', async () => {
  const ctx = await browser.newContext();
  const a = await ctx.newPage();
  await open(a, `${srv.base}?test=1`);
  await newBeat(a);
  await a.locator('#save-status', { hasText: 'Saved on this device' }).waitFor();
  const b = await ctx.newPage();
  await open(b, `${srv.base}?test=1`);
  assert.equal(await b.evaluate(() => window.__dtb.app.mode), 'read-only');
  assert.match(await b.locator('#save-status').textContent(), /Read-only/);
  // edit in the read-only tab (memory only)
  await newBeat(b);
  const bCount = await b.evaluate(() => window.__dtb.app.ws.creations.length);
  assert.equal(bCount, 2);
  const stored = await a.evaluate((k) => localStorage.getItem(k), KEYS.primary);
  assert.equal(JSON.parse(stored).creations.length, 1, 'read-only tab did not write');
  await a.close();
  await b.waitForFunction(() => window.__dtb.app.mode === 'writer', null, { timeout: 10000 });
  await b.locator('#save-status', { hasText: 'Saved on this device' }).waitFor({ timeout: 10000 });
  const after = await b.evaluate((k) => JSON.parse(localStorage.getItem(k)).creations.length, KEYS.primary);
  assert.equal(after, 2, 'unsaved work from the read-only tab was kept and then saved');
  await ctx.close();
});

test('stored data changed by another writer → conflict, nothing overwritten until the person chooses', async () => {
  const ctx = await browser.newContext();
  const a = await ctx.newPage();
  await open(a, `${srv.base}?test=1`);
  await newBeat(a);
  await a.locator('#save-status', { hasText: 'Saved on this device' }).waitFor();
  // simulate a foreign writer replacing the primary save with a different valid workspace
  const foreign = await a.evaluate(() => {
    const { workspace } = window.__dtb;
    const ws = workspace.newWorkspace();
    return JSON.stringify({ ...ws, commit: { seq: 99, id: 'zzzzzzzzzz' } });
  });
  await a.evaluate(([k, v]) => localStorage.setItem(k, v), [KEYS.primary, foreign]);
  await a.locator('.cell[data-track="kick"][data-step="1"]').click();
  await a.locator('#save-status', { hasText: 'needs a decision' }).waitFor({ timeout: 5000 });
  assert.equal(await a.evaluate((k) => localStorage.getItem(k), KEYS.primary), foreign, 'foreign data untouched');
  await a.locator('dialog .btn.primary', { hasText: 'Open Save codes' }).click();
  await a.locator('button', { hasText: 'Keep my version' }).click();
  await a.locator('dialog [data-confirm="yes"]').click();
  await a.locator('#save-status', { hasText: 'Saved on this device' }).waitFor();
  assert.equal(await a.evaluate((k) => localStorage.getItem(k), KEYS.backup), foreign, 'the other version was kept as the backup');
  await ctx.close();
});

test('damaged primary: evidence quarantined, good backup loaded and never overwritten by the damaged data; legacy keys untouched', async () => {
  const ctx = await browser.newContext();
  const p = await ctx.newPage();
  await open(p, `${srv.base}?test=1`);
  const backup = await p.evaluate(() => JSON.stringify({ ...window.__dtb.workspace.newWorkspace(), commit: { seq: 3, id: 'abcdefghij' } }));
  await p.evaluate(([k, b]) => {
    localStorage.setItem(k.primary, '{"broken": tru');
    localStorage.setItem(k.backup, b);
    localStorage.setItem('riffcity.save.v1', 'LEGACY-SAVE');
    localStorage.setItem('riffcity.backup.v1', 'LEGACY-BACKUP');
    localStorage.setItem('riffcity.corrupt.v1', 'LEGACY-CORRUPT');
  }, [KEYS, backup]);
  await p.reload();
  await p.waitForSelector('html[data-ready="true"]');
  const st = await p.evaluate(() => ({ note: window.__dtb.app.recoveredNote, q: !!window.__dtb.app.damaged.quarantined }));
  assert.match(st.note, /previous save/);
  assert.equal(st.q, true);
  await go(p, '#/map');
  assert.match(await p.locator('.hero').textContent(), /Riff City data was found/);
  await newBeat(p);
  await p.locator('#save-status', { hasText: 'Saved on this device' }).waitFor();
  const storage = await p.evaluate((k) => ({ q: localStorage.getItem(k.quarantine), b: localStorage.getItem(k.backup), l: [localStorage.getItem('riffcity.save.v1'), localStorage.getItem('riffcity.backup.v1'), localStorage.getItem('riffcity.corrupt.v1')] }), KEYS);
  assert.equal(storage.q, '{"broken": tru');
  assert.equal(storage.b, backup, 'damaged primary was not rotated over the good backup');
  assert.deepEqual(storage.l, ['LEGACY-SAVE', 'LEGACY-BACKUP', 'LEGACY-CORRUPT']);
  await ctx.close();
});

test('future-schema data is never edited or overwritten; the tab runs memory-only and offers a download', async () => {
  const ctx = await browser.newContext();
  const p = await ctx.newPage();
  await open(p, `${srv.base}?test=1`);
  const future = JSON.stringify({ format: 'drop-the-beat.workspace', schemaVersion: 7, creations: [{ any: 'thing' }] });
  await p.evaluate(([k, v]) => localStorage.setItem(k, v), [KEYS.primary, future]);
  await p.reload();
  await p.waitForSelector('html[data-ready="true"]');
  assert.equal(await p.evaluate(() => window.__dtb.app.mode), 'memory');
  assert.match(await p.locator('#save-status').textContent(), /Not saving/);
  await newBeat(p);
  await p.waitForTimeout(1000);
  assert.equal(await p.evaluate((k) => localStorage.getItem(k), KEYS.primary), future);
  await go(p, '#/data');
  assert.ok(await p.locator('button', { hasText: 'Download that data' }).isVisible());
  await ctx.close();
});

test('imports preview first; invalid, oversized, future and Riff City codes leave work intact; add and replace work as described', async () => {
  const ctx = await browser.newContext();
  const p = await ctx.newPage();
  await open(p, `${srv.base}?test=1`);
  await newBeat(p);
  await p.locator('#save-status', { hasText: 'Saved on this device' }).waitFor();
  const before = await p.evaluate(() => JSON.stringify(window.__dtb.app.ws));
  await go(p, '#/data');
  for (const [code, expect] of [['RIFFCITY1:abcdef', 'legacy-unsupported'], ['DTB1:C.AAAA.00000000', 'checksum'], ['DTB1:W.' + 'A'.repeat(5600000) + '.00000000', 'too-large'], ['nonsense', 'bad-prefix']]) {
    await p.locator('[data-import-code]').fill(code);
    await p.click('[data-action="preview-import"]');
    await p.locator(`[data-import-error="${expect}"]`).waitFor();
    assert.equal(await p.locator('[data-import-code]').inputValue(), code, 'pasted text preserved');
  }
  assert.equal(await p.evaluate(() => JSON.stringify(window.__dtb.app.ws)), before, 'active work intact');
  // export then add: ids collide → re-keyed copies
  await p.click('[data-action="show-code"]');
  const code = await p.locator('[data-export-code]').inputValue();
  assert.match(code, /^DTB1:W\./);
  await p.locator('[data-import-code]').fill(code);
  await p.click('[data-action="preview-import"]');
  await p.click('[data-action="import-add"]');
  await p.locator('.note.ok', { hasText: 'given new identities' }).waitFor();
  const ids = await p.evaluate(() => window.__dtb.app.ws.creations.map((c) => c.id));
  assert.equal(ids.length, 2);
  assert.notEqual(ids[0], ids[1]);
  // replace: preview lists exact changes and needs confirmation
  await p.locator('[data-import-code]').fill(code);
  await p.click('[data-action="preview-import"]');
  const pv = await p.locator('[data-replace-preview]').textContent();
  assert.match(pv, /Creations removed: /);
  await p.click('[data-action="import-replace"]');
  await p.locator('dialog button', { hasText: 'Cancel' }).click();
  assert.equal(await p.evaluate(() => window.__dtb.app.ws.creations.length), 2, 'cancel changes nothing');
  await p.click('[data-action="import-replace"]');
  await p.locator('dialog [data-confirm="yes"]').click();
  await p.locator('.note.ok', { hasText: 'Workspace replaced' }).waitFor();
  assert.equal(await p.evaluate(() => window.__dtb.app.ws.creations.length), 1);
  await ctx.close();
});

test('share link: Listen writes nothing; Remix creates a new creation; Riff City fragments are refused unchanged', async () => {
  const ctx = await browser.newContext();
  const p = await ctx.newPage();
  await open(p, `${srv.base}?test=1`);
  await newBeat(p);
  await p.locator('.cell[data-track="kick"][data-step="1"]').click();
  await p.click('[data-action="share-link"]');
  const link = await p.locator('[data-share-link]').inputValue();
  assert.match(link, /#share=DTB1:C\./);
  const p2ctx = await browser.newContext();
  const p2 = await p2ctx.newPage();
  await open(p2, link.replace('/#', '/?test=1#'));
  await p2.locator('main h1', { hasText: 'Shared:' }).waitFor();
  await p2.waitForTimeout(800);
  assert.equal(await p2.evaluate((k) => localStorage.getItem(k), KEYS.primary), null, 'listening wrote nothing');
  await p2.click('[data-action="remix-shared"]');
  await p2.locator('.beat-editor').waitFor();
  const shared = await p.evaluate(() => window.__dtb.app.ws.creations[0].id);
  const mine = await p2.evaluate(() => window.__dtb.app.ws.creations.map((c) => [c.id, c.origin]));
  assert.equal(mine.length, 1);
  assert.notEqual(mine[0][0], shared);
  assert.equal(mine[0][1].kind, 'remix');
  await go(p2, '#share=RIFFCITY1:xyz');
  assert.match(await p2.locator('[role="alert"]').textContent(), /Riff City codes are not supported/);
  await p2ctx.close();
  await ctx.close();
});

test('replay: Keep Earlier leaves progress byte-identical (Keep New is covered by the unit campaign test)', async () => {
  const ctx = await browser.newContext();
  const p = await ctx.newPage();
  await open(p, `${srv.base}?test=1`);
  await go(p, '#/lesson/block/start');
  await block(p, 'card').locator('.btn.play').click();
  await block(p, 'card').locator('.heard-flag', { hasText: '✓' }).waitFor({ timeout: 20000 });
  await p.click('[data-action="continue"]');
  await p.locator('main h1', { hasText: 'Find the pulse' }).waitFor();
  // pulse: complete it
  await p.waitForTimeout(350);
  await block(p, 'q1').locator('[data-answer="a"]').click();
  for (const s of [1, 5, 9, 13]) await block(p, 'grid').locator(`.cell[data-track="kick"][data-step="${s}"]`).click();
  await block(p, 'grid').locator('.transport .btn.play').click();
  await block(p, 'grid').locator('.heard-flag', { hasText: '✓' }).waitFor({ timeout: 20000 });
  await p.click('[data-action="continue"]');
  await p.locator('main h1', { hasText: 'Split the beat' }).waitFor();
  await p.locator('#save-status', { hasText: 'Saved on this device' }).waitFor();
  const before = await p.evaluate(() => JSON.stringify(window.__dtb.app.ws.progress));
  // replay pulse and choose Keep Earlier
  await go(p, '#/lesson/block/pulse');
  assert.match(await p.locator('.step-head .note').textContent(), /Replay mode/);
  await block(p, 'q1').locator('[data-answer="a"]').click();
  for (const s of [1, 5, 9, 13]) await block(p, 'grid').locator(`.cell[data-track="kick"][data-step="${s}"]`).click();
  await block(p, 'grid').locator('.transport .btn.play').click();
  await block(p, 'grid').locator('.heard-flag', { hasText: '✓' }).waitFor({ timeout: 20000 });
  await p.click('[data-action="continue"]');
  await p.locator('dialog [data-choice="earlier"]').click();
  await p.waitForTimeout(300);
  assert.equal(await p.evaluate(() => JSON.stringify(window.__dtb.app.ws.progress)), before);
  await ctx.close();
});

test('no arbitrary creation cap: 15 creations are kept in the library', async () => {
  const ctx = await browser.newContext();
  const p = await ctx.newPage();
  await open(p, `${srv.base}?test=1`);
  for (let i = 0; i < 15; i++) {
    await go(p, '#/create');
    await p.click('[data-action="new-beat"]');
    await p.locator('.beat-editor').waitFor();
  }
  await p.locator('#save-status', { hasText: 'Saved on this device' }).waitFor();
  await go(p, '#/library');
  assert.equal(await p.locator('.lib-item').count(), 15);
  assert.equal(await p.evaluate((k) => JSON.parse(localStorage.getItem(k)).creations.length, KEYS.primary), 15);
  await ctx.close();
});

// ---- DTB-01/02 regressions: recovery after an UNKNOWN save, through the real UI ----------

async function setupUnknown(p) {
  await open(p, `${srv.base}?test=1`);
  await newBeat(p);
  await p.locator('#save-status', { hasText: 'Saved on this device' }).waitFor();
  // the next primary write silently does nothing → readback mismatch → UNKNOWN
  await p.evaluate((k) => {
    const orig = Storage.prototype.setItem;
    window.__failMode = 'noop-once';
    Storage.prototype.setItem = function patched(key, value) {
      if (key === k && window.__failMode === 'noop-once') { window.__failMode = null; return undefined; }
      if (key === k && window.__failMode === 'quota') throw Object.assign(new Error('full'), { name: 'QuotaExceededError' });
      return orig.call(this, key, value);
    };
  }, KEYS.primary);
  const before = await p.evaluate((k) => localStorage.getItem(k), KEYS.primary);
  await p.locator('.cell[data-track="kick"][data-step="1"]').click();
  await p.locator('#save-status', { hasText: 'Save status unknown' }).waitFor({ timeout: 5000 });
  return before;
}

test('UNKNOWN + old stored value stays unresolved; choices and downloads persist; edits stay unsaved until "Keep my version"', async () => {
  const ctx = await browser.newContext({ acceptDownloads: true });
  const p = await ctx.newPage();
  const w = watch(p);
  const stored = await setupUnknown(p);
  await p.waitForTimeout(2000); // the automatic re-check runs and must not resolve it
  assert.match(await p.locator('#save-status').textContent(), /unknown/);
  await go(p, '#/data');
  const panel = p.locator('[data-recovery="unknown"]');
  await panel.waitFor();
  for (const a of ['recovery-download-current', 'recovery-download-candidate', 'recovery-download-stored', 'recovery-check', 'recovery-use-stored', 'recovery-keep-mine']) {
    assert.equal(await p.locator(`[data-action="${a}"]`).count(), 1, a);
  }
  const dl = p.waitForEvent('download');
  await p.click('[data-action="recovery-download-candidate"]');
  assert.match((await dl).suggestedFilename(), /unconfirmed save/);
  await p.click('[data-action="recovery-check"]');
  await p.locator('[data-recovery="unknown"]').waitFor();
  // edit while unresolved: autosave stays paused, nothing is written
  const id = await p.evaluate(() => window.__dtb.app.ws.creations.at(-1).id);
  await go(p, `#/beat/${id}`);
  await p.locator('.cell[data-track="snare"][data-step="5"]').click();
  await p.waitForTimeout(1200);
  assert.equal(await p.evaluate((k) => localStorage.getItem(k), KEYS.primary), stored);
  await go(p, '#/data');
  await p.locator('[data-recovery="unknown"]').waitFor();
  await p.click('[data-action="recovery-keep-mine"]');
  await p.click('dialog [data-confirm="yes"]');
  await p.locator('#save-status', { hasText: 'Saved on this device' }).waitFor();
  assert.equal(await p.locator('[data-recovery]').count(), 0);
  const saved = await p.evaluate((k) => JSON.parse(localStorage.getItem(k)).creations.at(-1).patterns[0].events.map((e) => e.track).sort(), KEYS.primary);
  assert.deepEqual(saved, ['kick', 'snare'], 'current work, including the edit made during recovery, was saved');
  assert.deepEqual(w.errors, []);
  await ctx.close();
});

test('UNKNOWN + a conflicting commit → "Use the stored version" (confirmed) adopts it; a failed "Keep my version" keeps recovery and can be retried', async () => {
  const ctx = await browser.newContext();
  const p = await ctx.newPage();
  await setupUnknown(p);
  const foreign = await p.evaluate(() => JSON.stringify({ ...window.__dtb.workspace.newWorkspace(), commit: { seq: 77, id: 'zzzzzzzzzz' } }));
  await p.evaluate(([k, v]) => { window.__failMode = null; localStorage.setItem(k, v); }, [KEYS.primary, foreign]);
  await go(p, '#/data');
  await p.click('[data-action="recovery-check"]');
  // entering a conflict opens the decision dialog; it leads back to this page
  await p.locator('dialog a', { hasText: 'Open Save codes' }).click();
  await p.locator('[data-recovery="conflict"]').waitFor();
  // failed recovery: storage full
  await p.evaluate(() => { window.__failMode = 'quota'; });
  await p.click('[data-action="recovery-keep-mine"]');
  await p.click('dialog [data-confirm="yes"]');
  await p.locator('[data-recovery-error="quota"]').waitFor();
  assert.equal(await p.locator('[data-action="recovery-download-current"]').count(), 1, 'exports still available');
  assert.equal(await p.evaluate((k) => localStorage.getItem(k), KEYS.primary), foreign);
  await p.evaluate(() => { window.__failMode = null; });
  // the stored version changes while deciding → revalidation, nothing written
  const foreign2 = foreign.replace('"seq":77', '"seq":78');
  await p.evaluate(([k, v]) => localStorage.setItem(k, v), [KEYS.primary, foreign2]);
  await p.click('[data-action="recovery-use-stored"]');
  await p.click('dialog [data-confirm="yes"]');
  await p.locator('[data-recovery-error="stored-changed"]').waitFor();
  assert.ok(await p.evaluate(() => window.__dtb.app.ws.creations.length) === 1, 'unsaved work not replaced');
  // now confirm against the version actually shown
  await p.click('[data-action="recovery-use-stored"]');
  await p.click('dialog [data-confirm="yes"]');
  await p.locator('#save-status', { hasText: 'Saved on this device' }).waitFor();
  assert.equal(await p.evaluate(() => window.__dtb.app.ws.creations.length), 0, 'stored version adopted');
  assert.equal(await p.evaluate((k) => localStorage.getItem(k), KEYS.primary), foreign2, 'adopting wrote nothing');
  // ordinary saving resumes
  await newBeat(p);
  await p.locator('#save-status', { hasText: 'Saved on this device' }).waitFor();
  await ctx.close();
});

// DTBv59: the corrected Shuffle preset survives save, reopen, backup export and fresh-profile
// import; a bad import changes nothing; a Shuffle saved before the correction keeps its own
// 13 notes (the preset change never migrates saved songs).
import { readFileSync } from 'node:fs';
const PRE_REPAIR = JSON.parse(readFileSync(new URL('../fixtures/pre-repair-shuffle-v58.json', import.meta.url), 'utf8'));
const shuffleState = (p) => p.evaluate(() => window.__dtb.app.ws.creations.filter((c) => c.tempo === 92 && c.swing === 66)
  .map((c) => ({ tempo: c.tempo, swing: c.swing, events: c.patterns[0].events.map((e) => `${e.track}@${e.on / 24 + 1}:${e.gate}:${e.vel}`).sort() })));

test('corrected Shuffle: save, close and reopen, backup export, fresh-profile import, bad import, and an older Shuffle save left as it was', async () => {
  const ctx = await browser.newContext();
  let p = await ctx.newPage();
  await open(p, `${srv.base}?test=1`);
  await p.selectOption('[data-action="machine-groove"]', 'shuffle');
  await p.locator('#save-status', { hasText: 'Saved on this device' }).waitFor();
  const saved = await shuffleState(p);
  assert.equal(saved.length, 1);
  assert.equal(saved[0].events.length, 21);
  assert.equal(saved[0].events.filter((e) => e.startsWith('hatC@')).length, 16);
  await p.close();
  p = await ctx.newPage();
  await open(p, `${srv.base}?test=1`);
  assert.deepEqual(await shuffleState(p), saved, 'closed and reopened: same notes, tempo and swing');
  await go(p, '#/data');
  await p.click('[data-action="show-code"]');
  const code = await p.locator('[data-export-code]').inputValue();
  await ctx.close();

  const fresh2 = await browser.newContext();
  const q = await fresh2.newPage();
  await open(q, `${srv.base}?test=1`);
  await go(q, '#/data');
  await q.locator('[data-import-code]').fill(code);
  await q.click('[data-action="preview-import"]');
  await q.click('[data-action="import-add"]');
  await q.locator('.note.ok').first().waitFor();
  assert.deepEqual(await shuffleState(q), saved, 'fresh profile: imported Shuffle matches');
  await q.waitForFunction(() => window.__dtb.app.save.status === 'saved');
  await q.reload();
  await q.waitForSelector('html[data-ready="true"]');
  assert.deepEqual(await shuffleState(q), saved, 'fresh profile after reload');
  const before = await q.evaluate(() => JSON.stringify(window.__dtb.app.ws));
  await go(q, '#/data');
  await q.locator('[data-import-code]').fill('DTB1:W.AAAA.00000000');
  await q.click('[data-action="preview-import"]');
  await q.locator('[data-import-error]').waitFor();
  assert.equal(await q.evaluate(() => JSON.stringify(window.__dtb.app.ws)), before, 'invalid import left everything intact');
  await fresh2.close();

  const oldCtx = await browser.newContext();
  const o = await oldCtx.newPage();
  await open(o, `${srv.base}?test=1`);
  await o.evaluate((s) => localStorage.setItem('drop-the-beat.save.v1', s), PRE_REPAIR.storage);
  await o.reload();
  await o.waitForSelector('html[data-ready="true"]');
  const old = await shuffleState(o);
  assert.equal(old.length, 1);
  assert.equal(old[0].events.length, 13, 'older Shuffle keeps its 13 notes after loading');
  assert.deepEqual(old[0].events.filter((e) => e.startsWith('hatC@')).map((e) => e.split(':')[0]).sort(), PRE_REPAIR.creation.events.filter((e) => e.startsWith('hatC@')).sort());
  await o.waitForTimeout(800);
  assert.equal(await o.evaluate(() => localStorage.getItem('drop-the-beat.save.v1')), PRE_REPAIR.storage, 'stored older save not rewritten by loading');
  await oldCtx.close();

  const impCtx = await browser.newContext();
  const m = await impCtx.newPage();
  await open(m, `${srv.base}?test=1`);
  await go(m, '#/data');
  await m.locator('[data-import-code]').fill(PRE_REPAIR.code);
  await m.click('[data-action="preview-import"]');
  await m.click('[data-action="import-add"]');
  await m.locator('.note.ok').first().waitFor();
  await m.waitForFunction(() => window.__dtb.app.save.status === 'saved');
  await m.reload();
  await m.waitForSelector('html[data-ready="true"]');
  const imp = await shuffleState(m);
  assert.equal(imp.length, 1);
  assert.equal(imp[0].events.length, 13, 'older Shuffle code imports with its own 13 notes');
  await impCtx.close();
});
