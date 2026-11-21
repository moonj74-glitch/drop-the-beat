import test from 'node:test';
import assert from 'node:assert/strict';
import { STEPS, STOP_PAGES, stepDef } from '../../js/content/lessons.js';
import { STEP_REFS, LESSONS, TOTAL_STEPS } from '../../js/content/curriculum.js';
import { evaluateStep, newWork, blockStatus } from '../../js/core/gates.js';
import { applyCompletion } from '../../js/core/completion.js';
import { canEnterStep, lessonLock, stopStatus, campaignComplete, chicagoUnlocked, totalDone, nextStepRef } from '../../js/core/progress.js';
import { newWorkspace, getDraft, putCreation, getStepRecord } from '../../js/core/workspace.js';
import { validateEnvelope } from '../../js/core/schema.js';
import { runCheck } from '../../js/core/checks.js';
import * as M from '../../js/core/model.js';
import { solveStep, solveBlock, rnd, validSong } from '../fixtures/solutions.mjs';

function initWork(ws, step) {
  let creation = null;
  if (step.work) {
    const ctx = { random: rnd, names: [] };
    if (step.work.from === 'draft') {
      const d = getDraft(ws, step.lesson);
      creation = d ? M.clone(d) : step.work.start ? step.work.start(ctx) : null;
    } else creation = step.work.start(ctx);
  }
  return newWork(creation);
}

test('curriculum: six lessons and 39 steps in the required order, each with a definition', () => {
  assert.equal(LESSONS.length, 6);
  assert.equal(TOTAL_STEPS, 39);
  assert.deepEqual(LESSONS.map((l) => l.id), ['block', 'rooftop', 'laundromat', 'junction', 'studio', 'festival']);
  assert.deepEqual(LESSONS[0].steps, ['start', 'pulse', 'subdivide', 'backbeat', 'variation', 'arrange', 'history1', 'decks', 'history2', 'soundtrack']);
  assert.deepEqual(LESSONS[3].steps, ['meter', 'waltzhistory', 'waltz', 'sync', 'beyond', 'soundtrack']);
  for (const ref of STEP_REFS) assert.ok(STEPS[ref], ref);
});

test('gates: every step refuses its starting state (except the final bow) and accepts a solved state', () => {
  const ws = newWorkspace(rnd);
  for (const ref of [...STEP_REFS, 'stop/chicago']) {
    const step = stepDef(ref);
    const fresh = initWork(ws, step);
    const r0 = evaluateStep(step, fresh);
    if (ref === 'festival/bow') assert.equal(r0.ok, true);
    else if (ref === 'festival/show') assert.equal(r0.ok, false, ref);
    else assert.equal(r0.ok, false, `${ref} should not pass untouched`);
    const solved = solveStep(step, initWork(ws, step));
    if (ref === 'festival/show') { solved.creation = validSong(); }
    const r1 = evaluateStep(step, solved);
    assert.equal(r1.ok, true, `${ref}: ${r1.message}`);
  }
});

test('gates: listening is required after the last edit, and wrong answers keep the gate shut', () => {
  const step = STEPS['block/pulse'];
  const w = solveStep(step, initWork(newWorkspace(rnd), step));
  w.stamp++; // an edit after listening
  assert.match(evaluateStep(step, w).message, /listen/i);
  const q = STEPS['block/subdivide'].blocks.find((b) => b.type === 'quiz');
  const w2 = newWork(null);
  w2.b[q.id] = { choice: 'a', correct: false };
  assert.equal(blockStatus(q, w2).ok, false);
  // an extra kick fails the exact-cells check (extra hits count against)
  const g = initWork(newWorkspace(rnd), step);
  solveStep(step, g);
  g.creation = M.toggleStep(g.creation, g.creation.main, 'kick', 2, 24);
  assert.equal(runCheck(step.blocks.find((b) => b.type === 'grid').check, g.creation).ok, false);
});

test('gates: rhythm junction waltz needs bass AND chords (not a kick-only exercise)', () => {
  const step = STEPS['junction/waltz'];
  const w = initWork(newWorkspace(rnd), step);
  let c = w.creation;
  c = M.toggleStep(c, c.main, 'bass', 0, 48, { midi: 36 });
  w.creation = c;
  assert.match(evaluateStep(step, w).message, /chord/);
  assert.deepEqual(step.blocks.find((b) => b.type === 'grid').lanes.map((l) => l.kind), ['bass', 'chord']);
});

test('gates: festival soundcheck requires drums, bass, melody and harmony audible somewhere', () => {
  const r = runCheck({ kind: 'soundcheck' }, validSong({ allLayers: false }));
  assert.equal(r.ok, false);
  assert.match(r.message, /Melody|Harmony/);
  let muted = validSong();
  muted = M.setTrack(muted, 'melody', { mute: true });
  assert.equal(runCheck({ kind: 'soundcheck' }, muted).ok, false);
  assert.equal(runCheck({ kind: 'soundcheck' }, validSong()).ok, true);
  // verse/chorus contrast
  const same = validSong();
  const verse = same.sections.find((s) => s.role === 'verse').pattern;
  same.sections = same.sections.map((s) => (s.role === 'chorus' ? { ...s, pattern: verse } : s));
  assert.match(runCheck({ kind: 'song' }, same).message, /different/);
});

test('campaign: completing every step in order unlocks everything, writes valid workspaces, and never duplicates records', () => {
  let ws = newWorkspace(rnd);
  assert.equal(lessonLock(ws, 'rooftop').unlocked, false);
  assert.equal(canEnterStep(ws, 'block/pulse').ok, false, 'URL navigation cannot skip ahead');
  for (const l of LESSONS) {
    for (const sid of l.steps) {
      const ref = `${l.id}/${sid}`;
      if (ref === 'festival/soundcheck') {
        assert.equal(lessonLock(ws, 'festival').unlocked, false, 'festival waits for Chicago');
        assert.equal(chicagoUnlocked(ws), true);
        const ch = STOP_PAGES['stop/chicago'];
        ws = applyCompletion(ws, ch, solveStep(ch, initWork(ws, ch)), { random: rnd });
        validateEnvelope(ws);
      }
      assert.equal(canEnterStep(ws, ref).ok, true, ref);
      const step = STEPS[ref];
      const w = solveStep(step, initWork(ws, step));
      assert.equal(evaluateStep(step, w).ok, true, ref);
      ws = applyCompletion(ws, step, w, { random: rnd });
      validateEnvelope(ws);
      if (nextStepRef(ref)) assert.equal(canEnterStep(ws, nextStepRef(ref)).ok, true);
    }
  }
  assert.equal(totalDone(ws), 39);
  assert.equal(campaignComplete(ws), true);
  // Bronx has no separate record; Havana and Chicago have exactly one record each
  assert.deepEqual(ws.progress.stops.map((s) => s.id).sort(), ['chicago', 'havana']);
  const bronx = stopStatus(ws, 'bronx');
  assert.deepEqual(bronx.phases, { hear: true, build: true, change: true, keep: true });
  assert.deepEqual(stopStatus(ws, 'havana').phases, { hear: true, build: true, change: true, keep: true });
  assert.deepEqual(stopStatus(ws, 'chicago').stars, { part: true, full: true, variation: true });
  // kept creations exist and are referenced
  for (const ref of ['block/soundtrack', 'rooftop/soundtrack', 'laundromat/soundtrack', 'junction/soundtrack', 'studio/soundtrack']) {
    const rec = getStepRecord(ws, ref);
    assert.ok(ws.creations.some((c) => c.id === rec.creation), ref);
  }
  const counts = [ws.progress.steps.length, ws.progress.stops.length, ws.creations.length];

  // Map revisit / replay with Keep New: same records, kept creations updated in place
  for (const ref of ['junction/sync', 'junction/beyond', 'block/backbeat', 'block/soundtrack']) {
    const step = STEPS[ref];
    ws = applyCompletion(ws, step, solveStep(step, initWork(ws, step)), { random: rnd });
  }
  const ch = STOP_PAGES['stop/chicago'];
  ws = applyCompletion(ws, ch, solveStep(ch, initWork(ws, ch)), { random: rnd });
  validateEnvelope(ws);
  assert.deepEqual([ws.progress.steps.length, ws.progress.stops.length, ws.creations.length], counts);
});

test('campaign: assisted help is recorded with the step, without reducing rewards', () => {
  let ws = newWorkspace(rnd);
  for (const sid of LESSONS[0].steps.slice(0, 7)) {
    const step = STEPS[`block/${sid}`];
    ws = applyCompletion(ws, step, solveStep(step, initWork(ws, step)), { random: rnd });
  }
  const step = STEPS['block/decks'];
  const w = solveStep(step, initWork(ws, step));
  w.help = 'timing';
  ws = applyCompletion(ws, step, w, { random: rnd });
  const rec = getStepRecord(ws, 'block/decks');
  assert.deepEqual([rec.done, rec.assisted, rec.help], [true, true, 'timing']);
  // stars from the backbeat Groove Match are kept on that step's own record
  assert.deepEqual(getStepRecord(ws, 'block/backbeat').stars, { part: true, full: true, variation: false });
  validateEnvelope(ws);
});

test('campaign: deleting a kept creation never leaves progress pointing to it', async () => {
  const { deleteCreation } = await import('../../js/core/workspace.js');
  let ws = newWorkspace(rnd);
  for (const sid of LESSONS[0].steps) {
    const step = STEPS[`block/${sid}`];
    ws = applyCompletion(ws, step, solveStep(step, initWork(ws, step)), { random: rnd });
  }
  const id = getStepRecord(ws, 'block/soundtrack').creation;
  ws = deleteCreation(ws, id);
  validateEnvelope(ws);
  // replaying the keep step creates a fresh creation rather than referencing the deleted one
  const step = STEPS['block/soundtrack'];
  ws = applyCompletion(ws, step, solveStep(step, initWork(ws, step)), { random: rnd });
  validateEnvelope(ws);
  assert.notEqual(getStepRecord(ws, 'block/soundtrack').creation, id);
  void putCreation; void solveBlock;
});

test('wording: DJ Penny hosts Block Party; the unconfirmed-save message never claims success', async () => {
  const fs = await import('node:fs');
  const { MENTORS } = await import('../../js/content/lessons.js');
  assert.equal(MENTORS.penny.name, 'DJ Penny');
  assert.equal(STEPS['block/start'].blocks[0].mentor, 'penny');
  const src = fs.readFileSync(new URL('../../js/ui/views/data.js', import.meta.url), 'utf8');
  assert.ok(src.includes('The save attempt could not be confirmed. Download your work to keep a copy, then check again or choose a recovery option.'));
  assert.ok(!src.includes('Your choice was saved'));
  const all = ['../../js/content/lessons.js', '../../js/ui/views/home.js', '../../js/ui/views/machine.js'].map((f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8')).join('\n');
  assert.ok(!all.includes('Spinwheel'));
});

test('beat machine challenge levels: 24 challenges, each recognised by a matching beat; unlocking needs six per level', async () => {
  const { LEVELS, CHALLENGES, checkChallenge, levelUnlocked, cleanMet } = await import('../../js/core/challenges.js');
  const { buildCreation } = await import('../../js/core/build.js');
  const S16 = Array.from({ length: 16 }, (_, i) => i + 1);
  const solutions = {
    four: { lanes: { kick: [1, 5, 9, 13] } },
    offbeat: { lanes: { hatO: [3, 7, 11, 15] } },
    swing: { swing: 62, lanes: { hatC: [1, 2] } },
    clave: { lanes: { perc: [1, 4, 7, 11, 13] }, sounds: { perc: 'dtb.clave.v1' } },
    lock: { lanes: { kick: [1, 9] }, bass: [[1, 36], [9, 43]] },
    less: { lanes: { kick: [1, 9], snare: [5, 13] } },
    warmuptempo: { tempo: 88, lanes: { kick: [1] } },
    backbeat: { lanes: { clap: [5, 13] } },
    syncopate: { lanes: { snare: [6] } },
    fill: { lanes: { snare: [13, 14, 15] } },
    bassline: { bass: [[1, 36], [5, 38], [9, 40], [13, 36]] },
    rootdown: { bass: [[1, 36]] },
    halftime: { lanes: { kick: [1], snare: [9] } },
    cowbell: { lanes: { perc: [1, 5, 9, 13] }, sounds: { perc: 'dtb.cowbell.v1' } },
    uptempo: { tempo: 124, lanes: { kick: [1] } },
    stack: { lanes: { snare: [5, 13], clap: [5, 13] } },
    clave23: { lanes: { perc: [3, 5, 9, 12, 15] }, sounds: { perc: 'dtb.clave.v1' } },
    rumba: { lanes: { perc: [1, 4, 8, 11, 13] }, sounds: { perc: 'dtb.clave.v1' } },
    tresillo: { lanes: { kick: [1, 4, 7] } },
    fullkit: { lanes: { kick: [1], snare: [5], clap: [6], hatC: [3], hatO: [7], perc: [8] } },
    busy: { lanes: { hatC: S16, kick: [1, 5, 9, 13], snare: [5, 13, 16], clap: [9] } },
    shuffle: { swing: 64, lanes: { hatC: S16 } },
    walkup: { bass: [[1, 36], [5, 38], [9, 40], [13, 43]] },
    five: { lanes: { kick: [1, 9], snare: [5, 13], hatC: [3] } },
  };
  assert.deepEqual(LEVELS.map((l) => l.challenges.length), [8, 8, 8]);
  assert.equal(new Set(CHALLENGES.map((c) => c.id)).size, 24);
  for (const ch of CHALLENGES) {
    assert.equal(checkChallenge(ch.id, buildCreation(solutions[ch.id], { seed: `ch/${ch.id}` })), true, ch.id);
  }
  const starter = buildCreation({ tempo: 96, lanes: { kick: [1, 9, 11], snare: [5, 13], hatC: [1, 3, 5, 7, 9, 11, 13, 15] } }, { seed: 'ch/starter' });
  assert.equal(checkChallenge('four', starter), false);
  assert.equal(checkChallenge('clave', buildCreation({ lanes: { perc: [1, 4, 7, 11, 13] }, sounds: { perc: 'dtb.cowbell.v1' } }, { seed: 'ch/cow' })), false, 'clave needs the clave sound');
  assert.equal(checkChallenge('halftime', buildCreation({ lanes: { kick: [1], snare: [9, 13] } }, { seed: 'ch/ht' })), false);
  assert.equal(checkChallenge('walkup', buildCreation({ bass: [[1, 36], [5, 40], [9, 38], [13, 43]] }, { seed: 'ch/wu' })), false);
  const l1 = LEVELS[0].challenges.map((c) => c.id);
  assert.equal(levelUnlocked(1, l1.slice(0, 5)), false);
  assert.equal(levelUnlocked(1, l1.slice(0, 6)), true);
  assert.equal(levelUnlocked(2, l1.slice(0, 6)), false);
  assert.deepEqual(cleanMet(['four', 'four', 'nope', 3, null]), ['four']);
  assert.deepEqual(cleanMet('junk'), []);
});

test('"Swing it" and the Studio\'s "Find the swing" need a note that swing can move (DTBv64)', async () => {
  const { checkChallenge } = await import('../../js/core/challenges.js');
  const { checkSession } = await import('../../js/studio/sessions.js');
  const { buildCreation } = await import('../../js/core/build.js');
  const odd = buildCreation({ swing: 62, lanes: { kick: [1, 9], hatC: [1, 3, 5, 7, 9, 11, 13, 15] } }, { seed: 'sw/odd' });
  const even = buildCreation({ swing: 62, lanes: { kick: [1, 9], hatC: [1, 2, 3, 5] } }, { seed: 'sw/even' });
  assert.equal(checkChallenge('swing', odd), false, 'swing on odd steps only moves nothing');
  assert.equal(checkChallenge('swing', even), true);
  assert.equal(checkSession('swing', odd), false);
  assert.equal(checkSession('swing', even), true);
});
