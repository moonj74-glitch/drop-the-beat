// Generates tests/fixtures/old-saves.json: synthetic saves WRITTEN BY OLDER VERSIONS' OWN CODE.
// Test fixture only; no player data.
//
// Each era imports that version's pure modules and its own Store from an exported source
// tree, builds a synthetic workspace the way that version's game code does, and saves it
// twice through that version's Store, so the main save and the backup slot hold exactly the
// text that version put in browser storage. It also records that version's workspace code
// (DTB1:W) and one creation code (DTB1:C).
//
// Export the trees first (from the drop-the-beat repository root), then run:
//   git archive 5209e60 js | tar -x -C <dir>/v38
//   git archive 78e2cf6 candidates/dtb-reconciled-v49-v50/js | tar -x -C <dir>/v59 --strip-components=2
//   git archive 3766702 candidates/dtb-reconciled-v49-v50/js | tar -x -C <dir>/v87 --strip-components=2
//   node tests/fixtures/make-old-saves.mjs <dir>
//
// Ext slots written only by UI views (which need a DOM) are written in the exact shape that
// era's view writes them, with the era's own pure helpers wherever one exists:
//   ext.machine = { creation, met, bestShow }   js/ui/views/machine.js withMachine (v38+)
//   ext.match   = { best: { round: stars } }     js/ui/views/match.js (v70+)
//   ext.mix     = { done, ears }                 js/studio/views/mix.js withMix (v70+)
//   creation.ext.studio = { v: 1, from: 'beat' } js/studio/views/home.js startFromBeat (v38+)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));

const ERAS = [
  { era: 'v38', source: 'main 5209e60 (DTBv38 root runtime, app 0.1.0-test)', extras: false },
  { era: 'v59', source: 'local/dtb-shuffle-swing 78e2cf6 (DTBv49 + v50 grooves + v59 Shuffle)', extras: false },
  { era: 'v87', source: 'candidate 3766702 (DTBv87 low cut; same save shapes as the public v89 playtest)', extras: true },
];

function seeded(seed) {
  let s = seed >>> 0;
  return (n) => {
    const b = new Uint8Array(n);
    for (let i = 0; i < n; i++) { s = (s * 1664525 + 1013904223) >>> 0; b[i] = s >>> 24; }
    return b;
  };
}

async function era(root, { era: name, source, extras }, seed) {
  const imp = (p) => import(pathToFileURL(path.join(root, name, 'js', p)).href);
  const W = await imp('core/workspace.js');
  const B = await imp('core/build.js');
  const M = await imp('core/model.js');
  const SG = await imp('studio/songgen.js');
  const ST = await imp('studio/state.js');
  const S = await imp('storage/store.js');
  const A = await imp('storage/adapter.js');
  const C = await imp('core/codes.js');
  const random = seeded(seed);
  const names = (ws) => W.allNames(ws);

  let ws = W.newWorkspace(random);
  // Lesson work: two finished steps (one with visual help), a started stop and a draft.
  const lessonBeat = B.buildCreation({ tempo: 96, patterns: { A: { lanes: { kick: [1, 5, 9, 13], snare: [5, 13], hatC: [1, 3, 5, 7, 9, 11, 13, 15] } } }, main: 'A', sections: [] },
    { random, existingNames: names(ws), origin: { kind: 'lesson', step: 'block/pulse' } });
  ws = W.putCreation(ws, lessonBeat);
  ws = W.putStepRecord(ws, { ref: 'block/start', done: true, assisted: false });
  ws = W.putStepRecord(ws, { ref: 'block/pulse', done: true, assisted: true, help: 'visual', creation: lessonBeat.id, stars: { part: true, full: true, variation: false } });
  ws = W.mergeStop(ws, 'havana', { phases: { hear: true, build: true }, stars: { part: true }, creation: lessonBeat.id });
  const draft = B.buildCreation({ tempo: 100, patterns: { A: { lanes: { kick: [1, 9], clap: [5, 13] }, bass: [[1, 36, 2], [9, 43, 2]] } }, main: 'A', sections: [] },
    { random, existingNames: names(ws), origin: { kind: 'lesson', step: 'rooftop/steps' } });
  ws = W.putDraft(ws, 'rooftop', draft);

  // Free Create: a song with melody, chords, bass, mixed meters, an arrangement, a muted
  // track, a changed sound setting, plus a remix of it.
  let song = B.buildCreation({
    tempo: 118,
    patterns: {
      W: { meter: [3, 4], grid: 48, bass: [[1, 36, 1]], stabs: [[3, 'C'], [5, 'C']], stabGrid: 48 },
      A: { bars: 2, lanes: { kick: [1, 5, 9, 13, 17, 21, 25, 29], hatC: [3, 7, 11, 15] }, melody: [[1, 60], [3, 64], [9, 67]], chords: ['C', 'F'], bass: [[1, 36, 4], [17, 41, 4]] },
    },
    main: 'A',
    sections: [['W', 1, 'intro'], ['A', 2, 'verse'], ['A', 2, 'chorus'], ['W', 1, 'outro']],
  }, { random, existingNames: names(ws), origin: { kind: 'free' } });
  song = M.setTrack(song, 'hatO', { mute: true });
  song = M.setTrack(song, 'snare', { level: 0.6, pan: -0.25 });
  song = M.setTrack(song, 'kick', { params: { decay: 0.3 } });
  song = M.setTrack(song, 'perc', { sound: 'dtb.cowbell.v1' });
  song = M.setSwing(song, 58);
  ws = W.putCreation(ws, song);
  const remixed = M.remix(song, { random, existingNames: names(ws) });
  ws = W.putCreation(ws, remixed);

  // Beat machine: the machine's own beat, met challenges and best show.
  const beat = B.buildCreation({ tempo: 92, swing: 66, patterns: { A: { lanes: { kick: [1, 9, 11], snare: [5, 13], hatC: [1, 3, 5, 7, 9, 11, 13, 15] } } }, main: 'A', sections: [] },
    { random, existingNames: names(ws), origin: { kind: 'free' } });
  ws = W.putCreation(ws, beat);
  ws = { ...ws, ext: { ...(ws.ext || {}), machine: { creation: beat.id, met: ['four', 'offbeat', 'swing', 'backbeat'], bestShow: 72 } } };

  // Studio: a written song, a beat brought into the Studio, sessions met.
  let studioSong = SG.generateSong({ mood: 'sunny', form: 'short', random, existingNames: names(ws) });
  let fromBeat = M.asNewCreation(beat, { random, existingNames: names(ws), origin: { kind: 'free' } });
  fromBeat = { ...fromBeat, ext: { ...(fromBeat.ext || {}), studio: { v: 1, from: 'beat' } } };
  fromBeat = M.addSection(fromBeat, { pattern: fromBeat.main, role: 'verse', repeats: 2, random }).creation;
  ws = W.putCreation(ws, fromBeat);
  ws = ST.withStudio(ws, { met: ['wide', 'fill'] });
  ws = { ...ws, settings: { reducedMotion: 'on', leftHanded: true, textSize: 150, volume: 0.5, readRate: 1.25, deckAssist: false } };

  if (extras) {
    const H = await imp('core/hpf.js');
    const L = await imp('core/look.js');
    const T = await imp('core/today.js');
    const D = await imp('core/dub.js');
    const CA = await imp('core/care.js');
    const LA = await imp('core/lagos.js');
    const E = await imp('studio/ears.js');
    studioSong = H.withHpf(H.withHpf(studioSong, 'bass', 80), 'kick', 40);
    ws = { ...ws, ext: { ...ws.ext, match: { best: { pulse: 3, backbeat: 2, hats: 1 } } } };
    // An encore (energy 75+) earns the Deep blue skin, which the player then picks.
    ws = { ...ws, ext: { ...ws.ext, machine: { ...ws.ext.machine, bestShow: 80 } } };
    ws = L.withLook(ws, { seen: L.newSkins(ws) });
    ws = L.withLook(ws, { skin: 'ocean' });
    ws = T.withTodayMade(ws, '2026-11-30');
    ws = { ...ws, ext: { ...ws.ext, mix: { done: ['bass', 'hats'], ears: E.afterRun(E.afterRun({}, 'louder', 4), 'pan', 3) } } };
    ws = CA.withTipSeen(ws);
    ws = D.withDubDone(ws);
    ws = LA.withLagos(ws, { best: 2, done: true });
    ws = { ...ws, ext: { ...ws.ext, gold: { n: 6 } } };
  }
  const earlier = ws; // the save before the last edit: lands in the backup slot
  ws = W.putCreation(ws, studioSong);

  const adapter = A.memoryAdapter();
  const store = new S.Store({ adapter, random });
  store.load();
  store.writable = true;
  for (const [w, g] of [[earlier, 1], [ws, 2]]) {
    const r = await store.commit(w, g);
    if (r.status !== 'SAVED') throw new Error(`${name}: old store did not save (${r.status} ${r.reason} ${r.detail || ""})`);
  }
  const K = { primary: 'drop-the-beat.save.v1', backup: 'drop-the-beat.backup.v1' };
  const primary = adapter.get(K.primary);
  const backup = adapter.get(K.backup);
  return {
    era: name,
    source,
    primary,
    backup,
    workspaceCode: C.encodeCode('W', JSON.parse(primary)),
    creationCode: C.encodeCode('C', studioSong),
    ids: { lessonBeat: lessonBeat.id, song: song.id, remix: remixed.id, beat: beat.id, studioSong: studioSong.id, fromBeat: fromBeat.id },
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const root = process.argv[2];
  if (!root) { console.error('usage: node tests/fixtures/make-old-saves.mjs <dir with v38/ v59/ v87/ trees>'); process.exit(2); }
  const out = { note: 'Synthetic saves written by older Drop the Beat versions\u2019 own code (tests/fixtures/make-old-saves.mjs). Test fixture only; no player data.', eras: [] };
  let seed = 38;
  for (const e of ERAS) out.eras.push(await era(root, e, seed++));
  const text = `${JSON.stringify(out, null, 1)}\n`;
  fs.writeFileSync(path.join(HERE, 'old-saves.json'), text);
  for (const e of out.eras) console.log(`${e.era}: primary ${e.primary.length} chars, backup ${e.backup.length}, W code ${e.workspaceCode.length}`);
}
