// The Studio's song writer: turns a mood and a song form into a full song (drums, bass,
// chords and melody in sections). Pure: no DOM, audio or storage. All material stays inside
// what the shared editors can show and change (C-major melody rows, the bass choices, the
// four chords C, F, G and Am, 1–4 bar patterns), so every generated note is editable.
import { buildCreation } from '../core/build.js';
import { CHORDS, MELODY_ROWS, BASS_CHOICES } from '../core/music.js';
import { mulberry32, defaultRandom } from '../core/ids.js';
import { getPattern, withPattern } from '../core/model.js';
import { barTicks } from '../core/music.js';
import { SIXTEENTH, EIGHTH } from '../core/constants.js';
import { LIMITS } from '../core/limits.js';

const BARS = 4;

// Drum feels, one bar each (steps 1–16). Kept deliberately simple so the Studio sessions
// (fills, breaks, swing) are left for the person to do.
const FEELS = Object.freeze({
  laidback: {
    verse: { kick: [1, 8, 11], snare: [5, 13], hatC: [1, 3, 5, 7, 9, 11, 13, 15] },
    chorus: { kick: [1, 4, 8, 11], snare: [5, 13], clap: [13], hatC: [1, 3, 5, 7, 9, 11, 13, 15], hatO: [15], perc: [3, 7, 11, 15] },
  },
  four: {
    verse: { kick: [1, 5, 9, 13], snare: [5, 13], hatO: [3, 7, 11, 15] },
    chorus: { kick: [1, 5, 9, 13], snare: [5, 13], clap: [5, 13], hatC: [1, 2, 4, 5, 6, 8, 9, 10, 12, 13, 14, 16], hatO: [3, 7, 11, 15], perc: [3, 11] },
  },
  pop: {
    verse: { kick: [1, 9, 11], snare: [5, 13], hatC: [1, 3, 5, 7, 9, 11, 13, 15] },
    chorus: { kick: [1, 7, 9, 11], snare: [5, 13], clap: [5, 13], hatC: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], hatO: [16] },
  },
  halftime: {
    verse: { kick: [1, 4], snare: [9], hatC: [1, 3, 5, 7, 9, 11, 13, 15] },
    chorus: { kick: [1, 4, 11], snare: [9], clap: [9], hatC: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16], hatO: [7, 15] },
  },
});

export const MOODS = Object.freeze({
  chill: {
    label: 'Chill', blurb: 'Laid-back drums, a soft pad and a plucky tune.', tempo: 84, swing: 56,
    prog: ['Am', 'F', 'C', 'G'], bridge: ['F', 'G', 'C', 'C'], home: 'C', feel: 'laidback',
    sounds: { bass: 'dtb.sub.v1', melody: 'dtb.pluck.v1', harmony: 'dtb.pad.v1', perc: 'dtb.shaker.v1' },
    bass: 'laidback', register: { verse: [60, 72], chorus: [67, 79] },
  },
  bouncy: {
    label: 'Bouncy', blurb: 'Four-on-the-floor kick, offbeat hats and a bright square lead.', tempo: 112, swing: 50,
    prog: ['C', 'G', 'Am', 'F'], bridge: ['Am', 'F', 'G', 'G'], home: 'C', feel: 'four',
    sounds: { bass: 'dtb.bass.v1', melody: 'dtb.square.v1', harmony: 'dtb.keys.v1', perc: 'dtb.cowbell.v1' },
    bass: 'offbeat', register: { verse: [64, 76], chorus: [67, 81] },
  },
  sunny: {
    label: 'Sunny', blurb: 'A classic pop groove with keys and a soft lead.', tempo: 100, swing: 52,
    prog: ['C', 'Am', 'F', 'G'], bridge: ['F', 'G', 'Am', 'G'], home: 'C', feel: 'pop',
    sounds: { bass: 'dtb.bass.v1', melody: 'dtb.lead.v1', harmony: 'dtb.keys.v1', perc: 'dtb.clave.v1' },
    bass: 'pop', register: { verse: [62, 74], chorus: [67, 79] },
  },
  dreamy: {
    label: 'Dreamy', blurb: 'Slow half-time drums under a wide, floating pad.', tempo: 76, swing: 50,
    prog: ['Am', 'G', 'F', 'G'], bridge: ['F', 'C', 'G', 'G'], home: 'Am', feel: 'halftime',
    sounds: { bass: 'dtb.sub.v1', melody: 'dtb.lead.v1', harmony: 'dtb.pad.v1', perc: 'dtb.shaker.v1' },
    bass: 'long', register: { verse: [60, 72], chorus: [64, 76] },
  },
});
export const MOOD_IDS = Object.freeze(Object.keys(MOODS));

export const FORMS = Object.freeze({
  short: { label: 'Short song', blurb: 'Intro, verse, chorus, outro (16 bars).', order: ['intro', 'verse', 'chorus', 'outro'] },
  full: { label: 'Full song', blurb: 'Intro, verse, chorus, verse, chorus, bridge, chorus, outro (32 bars).', order: ['intro', 'verse', 'chorus', 'verse', 'chorus', 'bridge', 'chorus', 'outro'] },
});
export const FORM_IDS = Object.freeze(Object.keys(FORMS));

// Common four-chord progressions in C, offered by the Studio's chord helper.
export const PROGRESSIONS = Object.freeze([
  { id: 'pop', label: 'C – G – Am – F', chords: ['C', 'G', 'Am', 'F'] },
  { id: 'fifties', label: 'C – Am – F – G', chords: ['C', 'Am', 'F', 'G'] },
  { id: 'minor', label: 'Am – F – C – G', chords: ['Am', 'F', 'C', 'G'] },
  { id: 'lift', label: 'F – G – C – Am', chords: ['F', 'G', 'C', 'Am'] },
  { id: 'float', label: 'Am – G – F – G', chords: ['Am', 'G', 'F', 'G'] },
  { id: 'home', label: 'C – F – C – G', chords: ['C', 'F', 'C', 'G'] },
]);

const pc = (m) => ((m % 12) + 12) % 12;
const FIFTH = { C: 43, F: 48, G: 38, Am: 40 };

function rngFrom(random) {
  const b = random(4);
  return mulberry32(((b[0] << 24) | (b[1] << 16) | (b[2] << 8) | b[3]) >>> 0);
}

function drumsFor(feel, role, bars) {
  const f = FEELS[feel];
  const lanes = {};
  const put = (track, steps, bar) => {
    lanes[track] = lanes[track] || [];
    for (const s of steps) lanes[track].push(bar * 16 + s);
  };
  for (let b = 0; b < bars; b++) {
    if (role === 'intro') {
      if (b >= 2) put('hatC', [1, 5, 9, 13], b);
      if (b === 3) put('kick', [1], b);
    } else if (role === 'outro') {
      if (b < 3) { put('kick', [1], b); put('hatC', [1, 5, 9, 13], b); }
    } else if (role === 'bridge') {
      put('kick', [1], b);
      put('snare', f.verse.snare, b);
      put('hatC', [1, 3, 5, 7, 9, 11, 13, 15], b);
    } else {
      const bank = role === 'chorus' ? f.chorus : f.verse;
      for (const [track, steps] of Object.entries(bank)) put(track, steps, b);
    }
  }
  return lanes;
}

// Bass rhythms per bar: [step, 'root' | 'fifth', length in sixteenths]. Never more than two
// pitches in a bar, which leaves the walking-bass session to the person.
const BASS_RHYTHMS = Object.freeze({
  laidback: { verse: [[1, 'root', 6], [11, 'root', 4]], chorus: [[1, 'root', 6], [8, 'root', 2], [11, 'fifth', 4]] },
  offbeat: { verse: [[3, 'root', 2], [7, 'root', 2], [11, 'root', 2], [15, 'root', 2]], chorus: [[1, 'root', 2], [3, 'root', 2], [7, 'root', 2], [11, 'fifth', 2], [15, 'root', 2]] },
  pop: { verse: [[1, 'root', 4], [9, 'root', 4]], chorus: [[1, 'root', 3], [4, 'root', 3], [9, 'fifth', 3], [12, 'root', 3]] },
  long: { verse: [[1, 'root', 16]], chorus: [[1, 'root', 8], [9, 'fifth', 8]] },
});

export function bassFor(chords, style, role) {
  const out = [];
  chords.forEach((name, b) => {
    if (!name) return;
    const root = CHORDS[name].bass;
    if (role === 'intro') return;
    if (role === 'bridge' || role === 'outro') {
      if (role === 'outro' && b === chords.length - 1) out.push([b * 16 + 1, root, 16]);
      else out.push([b * 16 + 1, root, 16]);
      return;
    }
    const rhythm = (BASS_RHYTHMS[style] || BASS_RHYTHMS.pop)[role === 'chorus' ? 'chorus' : 'verse'];
    for (const [step, kind, len] of rhythm) out.push([b * 16 + step, kind === 'fifth' ? FIFTH[name] : root, len]);
  });
  return out;
}

// Melody from chord tones and C-major scale steps, on the eighth-note grid the melody editor
// uses. A short rhythm motif repeats bar to bar (the chorus repeats it exactly: a hook).
export function melodyFor(chords, { role = 'verse', register = [60, 72], rng = Math.random } = {}) {
  const rows = MELODY_ROWS.filter((m) => m >= register[0] && m <= register[1]);
  const tonesOf = (name) => rows.filter((m) => CHORDS[name].pcs.includes(pc(m)));
  const pick = (arr) => arr[Math.floor(rng() * arr.length) % arr.length];
  const nearest = (arr, target) => arr.reduce((best, m) => (Math.abs(m - target) < Math.abs(best - target) ? m : best), arr[0]);
  const motifs = role === 'chorus'
    ? [[0, 1, 2, 4, 6], [0, 2, 3, 4, 6], [0, 1, 3, 4, 5], [0, 2, 4, 5, 6]]
    : role === 'bridge' ? [[0, 4]] : [[0, 2, 3], [0, 3, 4], [1, 2, 4], [0, 2, 5]];
  const motif = pick(motifs);
  const moves = motif.map(() => pick([-2, -1, 1, 1, 2, 0]));
  const notes = [];
  let prev = rows[Math.floor(rows.length / 2)];
  chords.forEach((name, b) => {
    if (!name) return;
    const tones = tonesOf(name);
    if (!tones.length) return;
    const last = b === chords.length - 1;
    const steps = last && role !== 'bridge' ? motif.slice(0, Math.max(1, motif.length - 2)) : motif;
    steps.forEach((step, i) => {
      const scaleIdx = rows.indexOf(nearest(rows, prev));
      const target = rows[Math.max(0, Math.min(rows.length - 1, scaleIdx + moves[i]))];
      const strong = step === 0 || step === 4 || i === steps.length - 1;
      const midi = strong ? nearest(tones, target) : target;
      const next = steps[i + 1] === undefined ? 8 : steps[i + 1];
      const room = next - step;
      const len = role === 'bridge' ? 4 : Math.max(1, Math.min(i === steps.length - 1 ? 2 : 1, room));
      notes.push([b * 8 + step + 1, midi, len]);
      prev = midi;
    });
  });
  return notes;
}

function sectionPatternSpec(mood, role, rng) {
  const m = MOODS[mood];
  let chords = role === 'bridge' ? m.bridge.slice() : m.prog.slice();
  if (role === 'outro') chords = [m.prog[0], m.prog[1], m.prog[2], m.home];
  const spec = { bars: BARS, lanes: drumsFor(m.feel, role, BARS), chords, bassGrid: SIXTEENTH, melodyGrid: EIGHTH };
  spec.bass = bassFor(chords, m.bass, role);
  if (role === 'verse') spec.melody = melodyFor(chords, { role, register: m.register.verse, rng });
  else if (role === 'chorus') spec.melody = melodyFor(chords, { role, register: m.register.chorus, rng });
  else if (role === 'bridge') spec.melody = melodyFor(chords, { role, register: m.register.verse, rng });
  return spec;
}

/**
 * Write a new song. Returns a creation tagged ext.studio = { v: 1, mood, form }.
 * random(n) returns n random bytes (the app's injected random source).
 */
export function generateSong({ mood = 'sunny', form = 'short', random = defaultRandom, existingNames = [] } = {}) {
  if (!MOODS[mood]) throw new Error(`unknown mood ${mood}`);
  if (!FORMS[form]) throw new Error(`unknown form ${form}`);
  const rng = rngFrom(random);
  const m = MOODS[mood];
  const roles = [...new Set(FORMS[form].order)];
  const patterns = Object.fromEntries(roles.map((role) => [role, sectionPatternSpec(mood, role, rng)]));
  const spec = {
    tempo: m.tempo, swing: m.swing, sounds: m.sounds,
    patterns, main: 'chorus',
    sections: FORMS[form].order.map((role) => [role, 1, role]),
  };
  const c = buildCreation(spec, { random, existingNames, origin: { kind: 'free' } });
  return { ...c, ext: { studio: { v: 1, mood, form } } };
}

// ---- helpers the song desk offers (each returns a new creation; the desk applies them
// through the undoable document) -------------------------------------------------------

function bars4(p) {
  return p.meter.num === 4 && p.meter.den === 4;
}

export function chordsOf(p) {
  const bt = barTicks(p.meter);
  const out = [];
  for (let b = 0; b < p.bars; b++) {
    const inBar = p.events.filter((e) => e.track === 'harmony' && e.on === b * bt).map((e) => e.midi);
    const pcs = [...new Set(inBar.map(pc))].sort((a, z) => a - z);
    const name = Object.keys(CHORDS).find((n) => [...CHORDS[n].pcs].sort((a, z) => a - z).join() === pcs.join()) || null;
    out.push(name);
  }
  return out;
}

export function fillProgression(c, pid, chords) {
  return withPattern(c, pid, (p) => {
    const bt = barTicks(p.meter);
    const rest = p.events.filter((e) => e.track !== 'harmony');
    const add = [];
    for (let b = 0; b < p.bars; b++) {
      const name = chords[b % chords.length];
      for (const midi of CHORDS[name].voicing) add.push({ track: 'harmony', on: b * bt, gate: bt, vel: 90, midi });
    }
    if (rest.length + add.length > LIMITS.maxEventsPerPattern) return p;
    return { ...p, events: [...rest, ...add] };
  });
}

export function writeBassFromChords(c, pid, style = 'pop') {
  return withPattern(c, pid, (p) => {
    if (!bars4(p)) return p;
    const chords = chordsOf(p);
    if (!chords.some(Boolean)) return p;
    const rest = p.events.filter((e) => e.track !== 'bass');
    const add = bassFor(chords, style, 'verse').map(([s, midi, len]) => ({ track: 'bass', on: (s - 1) * SIXTEENTH, gate: len * SIXTEENTH, vel: 100, midi }))
      .filter((e) => BASS_CHOICES.includes(e.midi));
    return { ...p, events: [...rest, ...add] };
  });
}

export function suggestMelody(c, pid, { role = 'verse', random = defaultRandom } = {}) {
  return withPattern(c, pid, (p) => {
    if (!bars4(p)) return p;
    const chords = chordsOf(p);
    if (!chords.some(Boolean)) return p;
    const register = role === 'chorus' ? [67, 79] : [60, 72];
    const notes = melodyFor(chords, { role: role === 'chorus' ? 'chorus' : role === 'bridge' ? 'bridge' : 'verse', register, rng: rngFrom(random) });
    const rest = p.events.filter((e) => e.track !== 'melody');
    const add = notes.map(([s, midi, len]) => ({ track: 'melody', on: (s - 1) * EIGHTH, gate: len * EIGHTH, vel: 100, midi }));
    return { ...p, events: [...rest, ...add] };
  });
}

export const isStudioSong = (c) => !!(c && c.ext && c.ext.studio && typeof c.ext.studio === 'object');
export const songPatternIds = (c) => (c.sections.length ? [...new Set(c.sections.map((s) => s.pattern))] : [c.main]);
export { getPattern };
