// Pure "solvers" that put a step's working state into a valid, completable state using the
// same model operations the UI uses. Used by unit tests for every gate.
import * as M from '../../js/core/model.js';
import { buildCreation } from '../../js/core/build.js';
import { CHORDS } from '../../js/core/music.js';
import { barTicks } from '../../js/core/music.js';
import { runCheck } from '../../js/core/checks.js';

let n = 7;
export const rnd = (k) => { const b = new Uint8Array(k); for (let i = 0; i < k; i++) b[i] = (n++ * 151 + i * 29) & 255; return b; };

function setLane(c, track, steps, stepTicks = 24) {
  const pid = c.main;
  const p = M.getPattern(c, pid);
  let out = M.withPattern(c, pid, (pp) => ({ ...pp, events: pp.events.filter((e) => e.track !== track) }));
  for (const s of steps) out = M.toggleStep(out, pid, track, s - 1, stepTicks);
  void p;
  return out;
}

export function validSong({ allLayers = true } = {}) {
  const spec = {
    tempo: 180,
    patterns: {
      I: { lanes: { kick: [1, 9], hatC: [1, 5, 9, 13] } },
      V: { lanes: { kick: [1, 9], snare: [5, 13] }, bass: [[1, 36, 2]] },
      C: { lanes: { kick: [1, 5, 9, 13], clap: [5, 13], hatO: [3, 7, 11, 15] }, bass: [[1, 41, 2]], chords: allLayers ? ['F'] : [], melody: allLayers ? [[1, 65], [3, 69], [5, 72]] : [] },
    },
    main: 'V',
    sections: [['I', 2, 'intro'], ['V', 2, 'verse'], ['C', 2, 'chorus'], ['I', 2, 'outro']],
  };
  return buildCreation(spec, { random: rnd, existingNames: [] });
}

export function solveBlock(block, work, step) {
  work.b[block.id] = work.b[block.id] || {};
  const s = work.b[block.id];
  const heard = (scope = 'pattern') => { work.heardStamp = work.stamp; work.heardScope = scope; };
  const setC = (c) => { work.creation = c; work.stamp++; };
  switch (block.type) {
    case 'example': case 'card': s.heard = true; break;
    case 'quiz': s.choice = block.answer; s.correct = true; break;
    case 'keys': s.index = block.prompts.length; s.done = true; break;
    case 'triads': s.built = Object.fromEntries(block.chords.map((c) => [c, true])); break;
    case 'grid': {
      const ck = block.check;
      let c = work.creation;
      if (ck.kind === 'cells') for (const l of ck.lanes) c = setLane(c, l.track, l.steps, ck.stepTicks || block.stepTicks);
      if (ck.kind === 'variation') { c = M.toggleStep(c, c.main, 'perc', 1, 24); c = M.toggleStep(c, c.main, 'clap', 15, 24); }
      if (ck.kind === 'coincide') { c = M.toggleStep(c, c.main, 'bass', 0, 24, { midi: 36 }); c = M.toggleStep(c, c.main, 'bass', 8, 24, { midi: 43 }); }
      if (ck.kind === 'waltz') { c = M.toggleStep(c, c.main, 'bass', 0, 48, { midi: 36 }); c = M.toggleChordStep(c, c.main, 2, 48, 'C'); c = M.toggleChordStep(c, c.main, 4, 48, 'C'); }
      if (ck.kind === 'velocityLevels') c = M.setVelocity(c, c.main, 'hatC', 2, 24, 45);
      if (ck.kind === 'rootBass') {
        const p = M.getPattern(c, c.main);
        const bt = barTicks(p.meter);
        for (let b = 0; b < ck.bars; b++) {
          const ch = M.barChord(p, b).name;
          const step = (b * bt) / 24;
          const existing = p.events.find((e) => e.track === 'bass' && e.on === b * bt);
          if (existing) c = M.setStepPitch(c, c.main, 'bass', step, 24, CHORDS[ch].bass);
          else c = M.toggleStep(c, c.main, 'bass', step, 24, { midi: CHORDS[ch].bass });
        }
      }
      setC(c); heard(); break;
    }
    case 'melody': {
      let c = work.creation;
      for (const [st, m] of [[0, 64], [2, 67], [6, 60]]) c = M.setMelodyCell(c, c.main, st, 48, m);
      setC(c); heard(); break;
    }
    case 'chords': {
      let c = work.creation;
      ['C', 'F', 'G', 'C'].forEach((ch, b) => { c = M.setBarChord(c, c.main, b, ch); });
      setC(c); heard(); break;
    }
    case 'arrange': {
      let c = work.creation;
      const r = M.duplicatePattern(c, c.main, rnd);
      c = M.toggleStep(r.creation, r.patternId, 'clap', 15, 24);
      c = M.addSection(c, { pattern: c.main, role: 'verse', repeats: 1, random: rnd }).creation;
      c = M.addSection(c, { pattern: r.patternId, role: 'chorus', repeats: 1, random: rnd }).creation;
      setC(c); heard('arrangement'); break;
    }
    case 'song': case 'editor': {
      if (block.check && block.check.kind === 'song') { const song = validSong(); setC({ ...song, id: work.creation.id }); heard('arrangement'); }
      else if (block.check && !step) heard();
      break;
    }
    case 'echo': {
      let c = buildCreation({ tempo: 90 }, { random: rnd });
      for (const [st, m] of block.target) c = M.setMelodyCell(c, c.main, st - 1, 48, m);
      s.creation = c; s.exact = true; break;
    }
    case 'groove': {
      const c = buildCreation({ tempo: block.tempo, sounds: block.sounds || {}, lanes: Object.fromEntries(block.layers.map((l) => [l.track, l.steps])) }, { random: rnd });
      s.creation = c; s.layer = block.layers.length; s.partStar = true; s.full = true;
      if (block.variation) { s.creation = M.toggleStep(c, c.main, 'shaker' === 'x' ? 'perc' : 'hatC', 1, 24); s.varied = true; s.variationHeard = true; }
      break;
    }
    case 'deck': s.extensions = block.extensions; break;
    case 'kicklab': s.short = { decay: 0.15, heard: true }; s.long = { decay: 0.9, heard: true }; break;
    case 'keep':
      s.keep = true;
      if (!block.source && block.check && runCheck(block.check, work.creation).ok === false && block.check.kind === 'song') setC({ ...validSong(), id: work.creation.id });
      break;
    case 'soundcheck': s.creation = validSong(); s.sourceId = undefined; break;
    case 'perform': s.done = true; s.mode = 'live'; break;
    default: break;
  }
}

export function solveStep(step, work) {
  for (const block of step.blocks) solveBlock(block, work, step);
  return work;
}
