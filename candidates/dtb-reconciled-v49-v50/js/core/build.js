// Build creations from compact specs (lesson examples, targets and starting material). Pure.
import { SIXTEENTH, EIGHTH, DRUM_TRACKS } from './constants.js';
import { defaultTracks } from './model.js';
import { seededId, newCreationId, newPatternId, newSectionId, defaultRandom } from './ids.js';
import { generateName, ADJECTIVES, NOUNS } from './names.js';
import { barTicks, CHORDS } from './music.js';

function patternFromSpec(spec, id) {
  const meter = spec.meter ? { num: spec.meter[0], den: spec.meter[1] } : { num: 4, den: 4 };
  const bars = spec.bars || 1;
  const grid = spec.grid || SIXTEENTH;
  const bt = barTicks(meter);
  const events = [];
  const vel = spec.vel || {};
  for (const [track, steps] of Object.entries(spec.lanes || {})) {
    if (!DRUM_TRACKS.includes(track)) throw new Error(`lane ${track} is not a drum lane`);
    for (const s of steps) {
      const v = vel[track] && vel[track][s] ? vel[track][s] : 100;
      events.push({ track, on: (s - 1) * grid, gate: grid, vel: v });
    }
  }
  const bassGrid = spec.bassGrid || grid;
  for (const [s, midi, len] of spec.bass || []) events.push({ track: 'bass', on: (s - 1) * bassGrid, gate: (len || 1) * bassGrid, vel: 100, midi });
  const melGrid = spec.melodyGrid || EIGHTH;
  for (const [s, midi, len] of spec.melody || []) events.push({ track: 'melody', on: (s - 1) * melGrid, gate: (len || 1) * melGrid, vel: 100, midi });
  (spec.chords || []).forEach((name, bar) => {
    if (!name) return;
    for (const midi of CHORDS[name].voicing) events.push({ track: 'harmony', on: bar * bt, gate: bt, vel: 90, midi });
  });
  const stabGrid = spec.stabGrid || grid;
  for (const [s, name] of spec.stabs || []) {
    for (const midi of CHORDS[name].voicing) events.push({ track: 'harmony', on: (s - 1) * stabGrid, gate: stabGrid, vel: 85, midi });
  }
  return { id, meter, bars, events };
}

function applyTrackSpec(tracks, spec) {
  return tracks.map((t) => {
    const out = { ...t };
    if (spec.sounds && spec.sounds[t.id]) out.sound = spec.sounds[t.id];
    if (spec.params && spec.params[t.id]) out.params = { ...spec.params[t.id] };
    if (spec.levels && spec.levels[t.id] !== undefined) out.level = spec.levels[t.id];
    if (spec.pans && spec.pans[t.id] !== undefined) out.pan = spec.pans[t.id];
    if (spec.mute && spec.mute.includes(t.id)) out.mute = true;
    return out;
  });
}

/**
 * spec: { tempo, swing, sounds, params, levels, pans, mute,
 *         // single pattern:
 *         meter: [4,4], bars, grid, lanes: {kick:[1,5,9,13]}, vel, bass: [[step, midi]], melody: [[step, midi]], chords: ['C', …], stabs: [[step,'C']],
 *         // or several:
 *         patterns: { A: {…pattern spec}, B: {…} }, main: 'A', sections: [['A', repeats, 'verse'], …] }
 * options: { seed } for deterministic example ids, or { random, existingNames, origin } for user material.
 */
export function buildCreation(spec, options = {}) {
  const { seed, random = defaultRandom, existingNames = [], origin } = options;
  const pid = (key) => (seed ? seededId('p_', 12, `${seed}/${key}`) : newPatternId(random));
  const sid = (k) => (seed ? seededId('s_', 8, `${seed}/s${k}`) : newSectionId(random));
  let patterns;
  let keyToId = {};
  if (spec.patterns) {
    patterns = Object.entries(spec.patterns).map(([key, ps]) => {
      keyToId[key] = pid(key);
      return patternFromSpec(ps, keyToId[key]);
    });
  } else {
    keyToId.main = pid('main');
    patterns = [patternFromSpec(spec, keyToId.main)];
  }
  const sections = (spec.sections || []).map(([key, repeats, role], k) => ({ id: sid(k), pattern: keyToId[key], repeats, role }));
  const name = seed
    ? { list: 1, a: parseInt(seededId('', 2, seed + '/a'), 36) % ADJECTIVES.length, n: parseInt(seededId('', 2, seed + '/n'), 36) % NOUNS.length, num: 1 }
    : generateName(existingNames, random);
  return {
    id: seed ? seededId('c_', 16, seed) : newCreationId(random),
    revision: 1,
    name,
    origin: origin ? { ...origin } : { kind: seed ? 'example' : 'lesson' },
    tempo: spec.tempo || 96,
    swing: spec.swing || 50,
    tracks: applyTrackSpec(defaultTracks(), spec),
    patterns,
    main: spec.main ? keyToId[spec.main] : patterns[0].id,
    sections,
  };
}
