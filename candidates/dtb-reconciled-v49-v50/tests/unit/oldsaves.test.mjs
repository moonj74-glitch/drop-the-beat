// Older saves in the current line: saves, backups and codes written by earlier versions'
// own code (tests/fixtures/old-saves.json, made by tests/fixtures/make-old-saves.mjs from
// DTBv38, DTBv59 and DTBv87 sources) load, save on, restore and round-trip without losing
// the player's work. Synthetic data only.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Store, parseStored } from '../../js/storage/store.js';
import { memoryAdapter } from '../../js/storage/adapter.js';
import { decodeCode } from '../../js/core/codes.js';
import { STORAGE_KEYS as K, SAVE, APP_VERSION } from '../../js/core/constants.js';
import { putCreation, getCreation, addCreationsFrom } from '../../js/core/workspace.js';
import { newCreation, remix } from '../../js/core/model.js';
import { allNames } from '../../js/core/workspace.js';
import { cleanMet } from '../../js/core/challenges.js';
import { cleanBest } from '../../js/core/match.js';
import { currentSkin, newSkins } from '../../js/core/look.js';
import { todayExt } from '../../js/core/today.js';
import { lagosExt } from '../../js/core/lagos.js';
import { dubDone } from '../../js/core/dub.js';
import { tipSeen } from '../../js/core/care.js';
import { goldExt, withGoldRolls } from '../../js/core/gold.js';
import { hpfOf } from '../../js/core/hpf.js';
import { bridgeBeat } from '../../js/core/beatbridge.js';
import { metSessions, studioSongs } from '../../js/studio/state.js';
import { cleanDone } from '../../js/studio/missions.js';
import { cleanEars } from '../../js/studio/ears.js';

const FIX = JSON.parse(fs.readFileSync(new URL('../fixtures/old-saves.json', import.meta.url), 'utf8'));
const SHUFFLE_V58 = JSON.parse(fs.readFileSync(new URL('../fixtures/pre-repair-shuffle-v58.json', import.meta.url), 'utf8'));

let seed = 0x5eed;
const rnd = (n) => { const b = new Uint8Array(n); for (let i = 0; i < n; i++) { seed = (seed * 1664525 + 1013904223) >>> 0; b[i] = seed >>> 24; } return b; };
// Codes are parsed into null-prototype objects (strict JSON); compare plain data.
const plain = (x) => JSON.parse(JSON.stringify(x));
let fresh = 0;
const appModule = async () => import(`../../js/ui/app.js?oldsave-${++fresh}`);
const writer = async () => ({ mode: 'writer' });
const withoutCommit = ({ commit, app, ...rest }) => rest;

// What the player sees of the old work, read through the current game's own readers.
function playerView(ws) {
  const machine = (ws.ext && ws.ext.machine) || {};
  return {
    creations: ws.creations,
    progress: ws.progress,
    settings: ws.settings,
    machineBeat: machine.creation && getCreation(ws, machine.creation) ? machine.creation : null,
    challenges: cleanMet(machine.met),
    bestShow: machine.bestShow ?? null,
    sessions: metSessions(ws),
    studioSongs: studioSongs(ws).map((c) => c.id),
    match: cleanBest(ws.ext && ws.ext.match && ws.ext.match.best),
    skin: currentSkin(ws),
    today: todayExt(ws),
    lagos: lagosExt(ws),
    dub: dubDone(ws),
    tip: tipSeen(ws),
    gold: goldExt(ws),
    missions: cleanDone(ws.ext && ws.ext.mix && ws.ext.mix.done),
    ears: cleanEars(ws.ext && ws.ext.mix && ws.ext.mix.ears),
  };
}

test('old saves: the fixture was really written by each older version (app stamp, ext slots of its time)', () => {
  assert.deepEqual(FIX.eras.map((e) => e.era), ['v38', 'v59', 'v87']);
  const [v38, v59, v87] = FIX.eras.map((e) => JSON.parse(e.primary));
  assert.equal(v38.app, '0.1.0-test');
  assert.equal(v59.app, '0.2.0-test');
  assert.deepEqual(Object.keys(v38.ext).sort(), ['machine', 'studio']);
  assert.deepEqual(Object.keys(v87.ext).sort(), ['care', 'dub', 'gold', 'lagos', 'look', 'machine', 'match', 'mix', 'studio', 'today']);
  for (const e of FIX.eras) {
    assert.equal(JSON.parse(e.primary).commit.seq, 2);
    assert.equal(JSON.parse(e.backup).commit.seq, 1);
  }
});

for (const e of FIX.eras) {
  const old = JSON.parse(e.primary);

  test(`old saves ${e.era}: main save and backup load in the current line with nothing dropped`, () => {
    assert.equal(parseStored(e.primary).status, 'ok');
    assert.equal(parseStored(e.backup).status, 'ok');
    const store = new Store({ adapter: memoryAdapter({ [K.primary]: e.primary, [K.backup]: e.backup }) });
    const r = store.load();
    assert.equal(r.kind, 'loaded');
    assert.deepEqual(r.ws, old, 'loaded workspace is the stored one, key for key');
    const v = playerView(r.ws);
    assert.equal(v.creations.length, 6);
    assert.equal(v.machineBeat, e.ids.beat);
    assert.deepEqual(v.challenges, ['four', 'offbeat', 'swing', 'backbeat']);
    assert.equal(v.bestShow, e.era === 'v87' ? 80 : 72);
    assert.deepEqual(v.sessions, ['wide', 'fill']);
    assert.deepEqual(v.studioSongs.sort(), [e.ids.fromBeat, e.ids.studioSong].sort());
    assert.equal(v.progress.steps.filter((s) => s.done).length, 2);
    assert.equal(v.progress.drafts[0].lesson, 'rooftop');
    assert.equal(v.settings.textSize, 150);
    if (e.era === 'v87') {
      assert.deepEqual(v.match, { pulse: 3, backbeat: 2, hats: 1 });
      assert.equal(v.skin, 'ocean');
      assert.deepEqual(newSkins(r.ws), [], 'earned skins were already announced');
      assert.deepEqual(v.today, { last: '2026-11-30', total: 1 });
      assert.deepEqual(v.lagos, { best: 2, done: true });
      assert.equal(v.dub, true);
      assert.equal(v.tip, true);
      assert.deepEqual(v.gold, { n: 6, found: false });
      assert.deepEqual(v.missions, ['bass', 'hats']);
      assert.deepEqual(Object.keys(v.ears).sort(), ['louder', 'pan']);
      const song = getCreation(r.ws, e.ids.studioSong);
      assert.equal(hpfOf(song, 'bass'), 80);
      assert.equal(hpfOf(song, 'kick'), 40);
    } else {
      // Newer features start empty for an older save, without touching older data.
      assert.deepEqual(v.match, {});
      assert.equal(v.skin, 'classic');
      assert.deepEqual(v.gold, { n: 0, found: false });
    }
  });

  test(`old saves ${e.era}: opening and the first edit keep every older field; the old main save becomes the backup`, async () => {
    const { app, boot, update, saveNow, isDirty } = await appModule();
    const adapter = memoryAdapter({ [K.primary]: e.primary, [K.backup]: e.backup });
    await boot({ adapterOverride: adapter, lockOverride: writer });
    assert.equal(app.mode, 'writer');
    assert.equal(app.hold, null);
    assert.deepEqual(app.ws, old);
    // Opening an older save finishes nothing new, so it never rolls the golden record.
    assert.deepEqual(withGoldRolls(app.ws, app.ws, () => 0), app.ws);
    const before = playerView(app.ws);
    update((ws) => putCreation(ws, newCreation({ random: rnd, existingNames: allNames(ws) })), { save: false });
    const r = await saveNow();
    assert.equal(r.status, SAVE.SAVED);
    assert.equal(isDirty(), false);
    const saved = parseStored(adapter.get(K.primary));
    assert.equal(saved.status, 'ok');
    assert.equal(saved.ws.app, APP_VERSION);
    assert.equal(saved.ws.commit.seq, old.commit.seq + 1, 'the sequence carries on from the old save');
    assert.deepEqual(saved.ws.ext, old.ext, 'every ext slot of the old save is written back unchanged');
    for (const c of old.creations) assert.deepEqual(getCreation(saved.ws, c.id), c);
    assert.deepEqual(saved.ws.progress, old.progress);
    assert.deepEqual(saved.ws.settings, old.settings);
    const after = playerView(saved.ws);
    assert.deepEqual({ ...after, creations: null }, { ...before, creations: null });
    assert.equal(adapter.get(K.backup), e.primary, 'the old main save, byte for byte, is the new backup');

    // A second start (reload) reads the upgraded save the same way.
    const again = await appModule();
    await again.boot({ adapterOverride: adapter, lockOverride: writer });
    assert.deepEqual(again.app.ws, saved.ws);
  });

  test(`old saves ${e.era}: a missing or damaged main save falls back to the old backup and keeps the evidence`, async () => {
    const backupWs = JSON.parse(e.backup);
    const missing = new Store({ adapter: memoryAdapter({ [K.backup]: e.backup }) }).load();
    assert.equal(missing.kind, 'recovered');
    assert.deepEqual(missing.ws, backupWs);

    const damagedText = e.primary.slice(0, Math.floor(e.primary.length / 2));
    const adapter = memoryAdapter({ [K.primary]: damagedText, [K.backup]: e.backup });
    const { app, boot, update, saveNow } = await appModule();
    await boot({ adapterOverride: adapter, lockOverride: writer });
    assert.deepEqual(app.ws, backupWs);
    assert.equal(app.damaged.quarantined, true);
    assert.equal(adapter.get(K.quarantine), damagedText);
    update((ws) => putCreation(ws, newCreation({ random: rnd, existingNames: allNames(ws) })), { save: false });
    assert.equal((await saveNow()).status, SAVE.SAVED);
    assert.equal(adapter.get(K.backup), e.backup, 'a damaged main save is never rotated over the good backup');
    assert.equal(adapter.get(K.quarantine), damagedText);
    assert.deepEqual(parseStored(adapter.get(K.primary)).ws.ext, backupWs.ext);
  });

  test(`old saves ${e.era}: the old workspace code restores on a fresh profile (Replace) and survives a reload`, async () => {
    const d = decodeCode(e.workspaceCode);
    assert.equal(d.ok, true, d.message);
    assert.equal(d.type, 'W');
    assert.deepEqual(plain(d.data), old);
    const adapter = memoryAdapter();
    const { app, boot, update, saveNow } = await appModule();
    await boot({ adapterOverride: adapter, lockOverride: writer });
    // Exactly what Save codes → "Replace this workspace" does (js/ui/views/data.js).
    update(() => ({ ...d.data, commit: app.ws.commit }), { reward: false, save: false });
    assert.equal((await saveNow()).status, SAVE.SAVED);
    const again = await appModule();
    await again.boot({ adapterOverride: adapter, lockOverride: writer });
    assert.deepEqual(withoutCommit(again.app.ws), withoutCommit(old));
    assert.deepEqual(playerView(again.app.ws), playerView(old));
  });

  test(`old saves ${e.era}: "Add creations" from the old code into a library that already has them keeps both copies and their links`, () => {
    const d = decodeCode(e.workspaceCode);
    const res = addCreationsFrom(old, d.data.creations, rnd);
    assert.equal(res.added.length, 6);
    assert.equal(res.remapped, 6, 'every colliding id gets a new identity');
    const ws = res.workspace;
    assert.equal(ws.creations.length, 12);
    for (const c of old.creations) assert.deepEqual(getCreation(ws, c.id), c, 'the library copy is untouched');
    const byName = new Map(res.added.map((id) => [id, getCreation(ws, id)]));
    const remixCopy = [...byName.values()].find((c) => c.origin.kind === 'remix');
    assert.ok(remixCopy.origin.from !== e.ids.song && byName.has(remixCopy.origin.from), 'the remix points at the added copy of its source');
    assert.equal(parseStored(JSON.stringify(ws)).status, 'ok');
  });

  test(`old saves ${e.era}: the old creation code (share link / single creation) still opens and adds a copy`, () => {
    const d = decodeCode(e.creationCode, { accept: ['C'] });
    assert.equal(d.ok, true, d.message);
    assert.equal(d.data.id, e.ids.studioSong);
    const copy = remix(d.data, { random: rnd, existingNames: allNames(old) });
    copy.origin = { kind: 'import' };
    const ws = { ...old, creations: [...old.creations, copy] };
    assert.equal(parseStored(JSON.stringify(ws)).status, 'ok');
    const notes = (c) => c.patterns.map((p) => ({ meter: p.meter, bars: p.bars, events: p.events }));
    assert.deepEqual(plain(notes(copy)), plain(notes(d.data)), 'every note comes across');
    assert.deepEqual(plain(copy.ext), plain(d.data.ext), 'Studio tag and low-cut settings travel with the copy');
    assert.deepEqual(plain(copy.tracks), plain(d.data.tracks));
  });
}

test('old saves: the DTBv58 runtime save (pre-repair Shuffle) loads, saves on and keeps its 13 notes', async () => {
  const adapter = memoryAdapter({ [K.primary]: SHUFFLE_V58.storage });
  const { app, boot, update, saveNow } = await appModule();
  await boot({ adapterOverride: adapter, lockOverride: writer });
  const c = getCreation(app.ws, SHUFFLE_V58.creation.id);
  assert.ok(c);
  assert.equal(c.patterns[0].events.length, 13);
  update((ws) => putCreation(ws, newCreation({ random: rnd, existingNames: allNames(ws) })), { save: false });
  assert.equal((await saveNow()).status, SAVE.SAVED);
  assert.deepEqual(getCreation(parseStored(adapter.get(K.primary)).ws, c.id), c);
  assert.equal(adapter.get(K.backup), SHUFFLE_V58.storage);
});

test('backup round trip: a current workspace with every ext slot survives code export → fresh-profile Replace → reload', async () => {
  const e = FIX.eras.find((x) => x.era === 'v87');
  let ws = JSON.parse(e.primary);
  // Add what only the current line writes: a beat-bridge copy (creation.ext.bridge).
  const br = bridgeBeat(getCreation(ws, e.ids.beat), { random: rnd, existingNames: allNames(ws) });
  assert.equal(br.ok, true);
  ws = putCreation(ws, br.creation);
  assert.equal(parseStored(JSON.stringify(ws)).status, 'ok');

  const src = memoryAdapter({ [K.primary]: JSON.stringify(ws) });
  const a = await appModule();
  await a.boot({ adapterOverride: src, lockOverride: writer });
  const code = a.workspaceCode();
  const d = decodeCode(code);
  assert.equal(d.ok, true, d.message);
  assert.deepEqual(plain(d.data), a.app.ws, 'the code holds the workspace exactly');

  const dest = memoryAdapter();
  const b = await appModule();
  await b.boot({ adapterOverride: dest, lockOverride: writer });
  b.update(() => ({ ...d.data, commit: b.app.ws.commit }), { reward: false, save: false });
  assert.equal((await b.saveNow()).status, SAVE.SAVED);
  const c = await appModule();
  await c.boot({ adapterOverride: dest, lockOverride: writer });
  assert.deepEqual(withoutCommit(c.app.ws), withoutCommit(ws));
  assert.deepEqual(getCreation(c.app.ws, br.creation.id).ext.bridge, br.creation.ext.bridge);
  assert.deepEqual(newSkins(c.app.ws), newSkins(ws), 'skins already announced stay announced');
  // The restore brought in finished work but finished nothing new: no golden-record roll.
  assert.deepEqual(goldExt(c.app.ws), goldExt(ws));
});

test('restore refusals leave existing progress untouched: damaged, Riff City and newer-version codes', async () => {
  const e = FIX.eras.find((x) => x.era === 'v87');
  const adapter = memoryAdapter({ [K.primary]: e.primary, [K.backup]: e.backup });
  const { app, boot } = await appModule();
  await boot({ adapterOverride: adapter, lockOverride: writer });
  const damaged = e.workspaceCode.slice(0, -12) + (e.workspaceCode.slice(-12, -11) === 'A' ? 'B' : 'A') + e.workspaceCode.slice(-11);
  for (const bad of [damaged, 'RIFFCITY1:abc', 'DTB1:W.e30.00000000', e.workspaceCode.slice(0, 200)]) {
    const d = decodeCode(bad);
    assert.equal(d.ok, false, `refused: ${bad.slice(0, 20)}`);
  }
  assert.deepEqual(app.ws, JSON.parse(e.primary));
  assert.equal(adapter.get(K.primary), e.primary);
  assert.equal(adapter.get(K.backup), e.backup);
});

test('an old downloaded workspace file pastes back even after an editor or mail program wrapped it (line breaks, CRLF, BOM)', () => {
  const e = FIX.eras.find((x) => x.era === 'v38');
  const wrapped = `\uFEFF${e.workspaceCode.match(/.{1,76}/g).join('\r\n')}\r\n`;
  const d = decodeCode(wrapped);
  assert.equal(d.ok, true, d.message);
  assert.deepEqual(plain(d.data), JSON.parse(e.primary));
});
