// Immutable creation / pattern / event operations. Pure: every function returns new data.
// Extension data (ext) is copied through untouched by every operation.
import { TRACK_IDS, DRUM_TRACKS, MONO_TRACKS, SIXTEENTH, PPQ } from './constants.js';
import { DEFAULT_TRACK_SOUND, SOUNDS } from './sounds.js';
import { newCreationId, newPatternId, newSectionId, defaultRandom } from './ids.js';
import { generateName } from './names.js';
import { barTicks, patternTicks, CHORDS, recognizeChord } from './music.js';
import { LIMITS } from './limits.js';

export class ModelError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'ModelError';
    this.code = code;
  }
}

export const DEFAULT_LEVELS = Object.freeze({
  kick: 0.9, snare: 0.75, clap: 0.7, hatC: 0.55, hatO: 0.5, perc: 0.65, bass: 0.75, melody: 0.65, harmony: 0.5,
});

export const clone = (x) => (x === undefined ? undefined : JSON.parse(JSON.stringify(x)));

export function defaultTracks() {
  return TRACK_IDS.map((id) => ({ id, sound: DEFAULT_TRACK_SOUND[id], level: DEFAULT_LEVELS[id], pan: 0, mute: false }));
}

export function emptyPattern(random = defaultRandom, meter = { num: 4, den: 4 }, bars = 1) {
  return { id: newPatternId(random), meter: { ...meter }, bars, events: [] };
}

export function newCreation({ random = defaultRandom, existingNames = [], origin = { kind: 'free' }, tempo = 96, swing = 50, meter, bars } = {}) {
  const p = emptyPattern(random, meter || { num: 4, den: 4 }, bars || 1);
  return {
    id: newCreationId(random),
    revision: 1,
    name: generateName(existingNames, random),
    origin: { ...origin },
    tempo,
    swing,
    tracks: defaultTracks(),
    patterns: [p],
    main: p.id,
    sections: [],
  };
}

export const getPattern = (c, pid) => c.patterns.find((p) => p.id === pid) || null;
export const getTrack = (c, tid) => c.tracks.find((t) => t.id === tid);

function bump(c) {
  return { ...c, revision: Math.min(c.revision + 1, 1e9) };
}

export function withPattern(c, pid, fn) {
  const idx = c.patterns.findIndex((p) => p.id === pid);
  if (idx < 0) throw new ModelError('missing-pattern', 'That pattern does not exist.');
  const next = fn(c.patterns[idx]);
  if (next === c.patterns[idx]) return c;
  const patterns = c.patterns.slice();
  patterns[idx] = next;
  return bump({ ...c, patterns });
}

function withEvents(pattern, events) {
  return { ...pattern, events };
}

// ---- grid views -------------------------------------------------------------

export function eventsAt(pattern, track, on) {
  return pattern.events.filter((e) => e.track === track && e.on === on);
}

// Step index → events, for events exactly on this grid.
export function laneMap(pattern, track, stepTicks) {
  const m = new Map();
  for (const e of pattern.events) {
    if (e.track !== track || e.on % stepTicks !== 0) continue;
    const s = e.on / stepTicks;
    if (!m.has(s)) m.set(s, []);
    m.get(s).push(e);
  }
  return m;
}

export function laneSteps(pattern, track, stepTicks) {
  return [...laneMap(pattern, track, stepTicks).keys()].sort((a, b) => a - b);
}

export function stepCount(pattern, stepTicks) {
  return Math.floor(patternTicks(pattern) / stepTicks);
}

// Toggle a step on/off. Pitched mono tracks use opts.midi for new notes.
export function toggleStep(c, pid, track, step, stepTicks, opts = {}) {
  return withPattern(c, pid, (p) => {
    const on = step * stepTicks;
    if (on >= patternTicks(p)) throw new ModelError('out-of-range', 'That step is outside the pattern.');
    const existing = eventsAt(p, track, on);
    if (existing.length) return withEvents(p, p.events.filter((e) => !(e.track === track && e.on === on)));
    if (p.events.length >= LIMITS.maxEventsPerPattern) throw new ModelError('too-many-events', 'This pattern is full.');
    const ev = { track, on, gate: opts.gate || stepTicks, vel: opts.vel || 100 };
    if (!DRUM_TRACKS.includes(track)) {
      if (!Number.isInteger(opts.midi)) throw new ModelError('needs-pitch', 'Choose a pitch first.');
      ev.midi = opts.midi;
    }
    return withEvents(p, [...p.events, ev]);
  });
}

// Change the pitch of an existing mono note. Never adds or removes notes.
export function setStepPitch(c, pid, track, step, stepTicks, midi) {
  if (!MONO_TRACKS.includes(track)) throw new ModelError('not-mono', 'Only bass and melody notes have a single pitch.');
  return withPattern(c, pid, (p) => {
    const on = step * stepTicks;
    let changed = false;
    const events = p.events.map((e) => {
      if (e.track === track && e.on === on && e.midi !== midi) {
        changed = true;
        return { ...e, midi };
      }
      return e;
    });
    return changed ? withEvents(p, events) : p;
  });
}

// Melody grid cell: tapping the active pitch removes it; another pitch replaces it.
export function setMelodyCell(c, pid, step, stepTicks, midi, opts = {}) {
  return withPattern(c, pid, (p) => {
    const on = step * stepTicks;
    const existing = eventsAt(p, 'melody', on);
    const rest = p.events.filter((e) => !(e.track === 'melody' && e.on === on));
    if (existing.length === 1 && existing[0].midi === midi) return withEvents(p, rest);
    if (rest.length >= LIMITS.maxEventsPerPattern) throw new ModelError('too-many-events', 'This pattern is full.');
    const keep = existing[0];
    return withEvents(p, [...rest, { track: 'melody', on, gate: keep ? keep.gate : (opts.gate || stepTicks), vel: keep ? keep.vel : (opts.vel || 100), midi }]);
  });
}

export function setVelocity(c, pid, track, step, stepTicks, vel) {
  return withPattern(c, pid, (p) => {
    const on = step * stepTicks;
    let changed = false;
    const events = p.events.map((e) => {
      if (e.track === track && e.on === on && e.vel !== vel) { changed = true; return { ...e, vel }; }
      return e;
    });
    return changed ? withEvents(p, events) : p;
  });
}

// ---- harmony: individual pitches, recognised as chords -----------------------

export function harmonyAt(pattern, on) {
  return pattern.events.filter((e) => e.track === 'harmony' && e.on === on).map((e) => e.midi);
}

export function chordAt(pattern, on) {
  return recognizeChord(harmonyAt(pattern, on));
}

// Chord stab at one onset: replaces whatever harmony starts there with the chord's three pitches.
export function setChordAt(c, pid, on, gate, chordName) {
  return withPattern(c, pid, (p) => {
    const rest = p.events.filter((e) => !(e.track === 'harmony' && e.on === on));
    if (!chordName) return rest.length === p.events.length ? p : withEvents(p, rest);
    const ch = CHORDS[chordName];
    if (!ch) throw new ModelError('unknown-chord', 'Unknown chord.');
    const add = ch.voicing.map((midi) => ({ track: 'harmony', on, gate, vel: 90, midi }));
    if (rest.length + add.length > LIMITS.maxEventsPerPattern) throw new ModelError('too-many-events', 'This pattern is full.');
    return withEvents(p, [...rest, ...add]);
  });
}

export function toggleChordStep(c, pid, step, stepTicks, chordName) {
  const p = getPattern(c, pid);
  const on = step * stepTicks;
  if (harmonyAt(p, on).length) return setChordAt(c, pid, on, stepTicks, null);
  return setChordAt(c, pid, on, stepTicks, chordName);
}

// Whole-bar chord: replaces harmony that starts inside the bar.
export function setBarChord(c, pid, bar, chordName) {
  return withPattern(c, pid, (p) => {
    const bt = barTicks(p.meter);
    const start = bar * bt;
    const end = start + bt;
    const rest = p.events.filter((e) => !(e.track === 'harmony' && e.on >= start && e.on < end));
    if (!chordName) return rest.length === p.events.length ? p : withEvents(p, rest);
    const add = CHORDS[chordName].voicing.map((midi) => ({ track: 'harmony', on: start, gate: bt, vel: 90, midi }));
    return withEvents(p, [...rest, ...add]);
  });
}

export function barChord(pattern, bar) {
  const bt = barTicks(pattern.meter);
  const start = bar * bt;
  const inBar = pattern.events.filter((e) => e.track === 'harmony' && e.on >= start && e.on < start + bt);
  if (!inBar.length) return { name: null, custom: false };
  const onsets = new Set(inBar.map((e) => e.on));
  if (onsets.size === 1 && onsets.has(start)) {
    const name = recognizeChord(inBar.map((e) => e.midi));
    if (name) return { name, custom: false };
  }
  return { name: null, custom: true };
}

// ---- tracks, tempo, swing ----------------------------------------------------

export function setTrack(c, tid, patch) {
  const idx = c.tracks.findIndex((t) => t.id === tid);
  const t = { ...c.tracks[idx], ...patch };
  if (patch.params) t.params = { ...(c.tracks[idx].params || {}), ...patch.params };
  if (patch.sound && patch.sound !== c.tracks[idx].sound) {
    // drop params the new sound does not support
    const allowed = Object.keys(SOUNDS[patch.sound].params);
    if (t.params) {
      const kept = Object.fromEntries(Object.entries(t.params).filter(([k]) => allowed.includes(k)));
      if (Object.keys(kept).length) t.params = kept;
      else delete t.params;
    }
  }
  const tracks = c.tracks.slice();
  tracks[idx] = t;
  return bump({ ...c, tracks });
}

export const setTempo = (c, tempo) => (c.tempo === tempo ? c : bump({ ...c, tempo }));
export const setSwing = (c, swing) => (c.swing === swing ? c : bump({ ...c, swing }));

// ---- patterns and sections ----------------------------------------------------

export function addPattern(c, { meter = { num: 4, den: 4 }, bars = 1, random = defaultRandom } = {}) {
  if (c.patterns.length >= LIMITS.maxPatterns) throw new ModelError('too-many-patterns', `A creation can have up to ${LIMITS.maxPatterns} patterns.`);
  const p = emptyPattern(random, meter, bars);
  return { creation: bump({ ...c, patterns: [...c.patterns, p] }), patternId: p.id };
}

export function duplicatePattern(c, pid, random = defaultRandom) {
  if (c.patterns.length >= LIMITS.maxPatterns) throw new ModelError('too-many-patterns', `A creation can have up to ${LIMITS.maxPatterns} patterns.`);
  const src = getPattern(c, pid);
  const copy = { ...clone(src), id: newPatternId(random) };
  const idx = c.patterns.findIndex((p) => p.id === pid);
  const patterns = [...c.patterns.slice(0, idx + 1), copy, ...c.patterns.slice(idx + 1)];
  return { creation: bump({ ...c, patterns }), patternId: copy.id };
}

export function removePattern(c, pid) {
  if (c.patterns.length <= 1) throw new ModelError('last-pattern', 'A creation needs at least one pattern.');
  if (c.sections.some((s) => s.pattern === pid)) throw new ModelError('pattern-in-use', 'Remove the sections that use this pattern first.');
  const patterns = c.patterns.filter((p) => p.id !== pid);
  const main = c.main === pid ? patterns[0].id : c.main;
  return bump({ ...c, patterns, main });
}

export function setPatternBars(c, pid, bars) {
  const next = withPattern(c, pid, (p) => {
    if (bars === p.bars) return p;
    const len = barTicks(p.meter) * bars;
    if (len > LIMITS.maxPatternTicks || bars < 1) throw new ModelError('bars-range', 'That length is not supported.');
    if (p.events.some((e) => e.on + e.gate > len)) {
      throw new ModelError('events-beyond', 'Some notes are in the bars you would remove. Clear them first, or duplicate the pattern.');
    }
    return { ...p, bars };
  });
  checkArrangement(next, next.sections); // a longer pattern makes every section that plays it longer
  return next;
}

export function setPatternMeter(c, pid, meter) {
  return withPattern(c, pid, (p) => {
    if (p.meter.num === meter.num && p.meter.den === meter.den) return p;
    if (p.events.length) throw new ModelError('meter-with-events', 'Change the meter of an empty pattern, or add a new pattern in that meter.');
    if (barTicks(meter) * p.bars > LIMITS.maxPatternTicks) throw new ModelError('bars-range', 'That length is not supported.');
    return { ...p, meter: { ...meter } };
  });
}

export function setMain(c, pid) {
  if (!getPattern(c, pid)) throw new ModelError('missing-pattern', 'That pattern does not exist.');
  return c.main === pid ? c : bump({ ...c, main: pid });
}

export function arrangementTicks(c, sections = c.sections) {
  let t = 0;
  for (const s of sections) t += patternTicks(getPattern(c, s.pattern)) * s.repeats;
  return t;
}

export function arrangementBars(c) {
  let bars = 0;
  for (const s of c.sections) bars += getPattern(c, s.pattern).bars * s.repeats;
  return bars;
}

function checkArrangement(c, sections) {
  if (sections.length > LIMITS.maxSections) throw new ModelError('too-many-sections', `Up to ${LIMITS.maxSections} sections.`);
  if (arrangementTicks(c, sections) > LIMITS.maxArrangementTicks) throw new ModelError('too-long', 'That arrangement is longer than supported.');
}

export function addSection(c, { pattern, role = 'verse', repeats = 1, random = defaultRandom, index } = {}) {
  const s = { id: newSectionId(random), pattern: pattern || c.main, repeats, role };
  const sections = c.sections.slice();
  sections.splice(index === undefined ? sections.length : index, 0, s);
  checkArrangement(c, sections);
  return { creation: bump({ ...c, sections }), sectionId: s.id };
}

export function updateSection(c, sid, patch) {
  const sections = c.sections.map((s) => (s.id === sid ? { ...s, ...patch } : s));
  checkArrangement(c, sections);
  return bump({ ...c, sections });
}

export function moveSection(c, sid, delta) {
  const i = c.sections.findIndex((s) => s.id === sid);
  const j = i + delta;
  if (i < 0 || j < 0 || j >= c.sections.length) return c;
  const sections = c.sections.slice();
  [sections[i], sections[j]] = [sections[j], sections[i]];
  return bump({ ...c, sections });
}

export function removeSection(c, sid) {
  return bump({ ...c, sections: c.sections.filter((s) => s.id !== sid) });
}

// ---- copies -------------------------------------------------------------------

export function remix(c, { random = defaultRandom, existingNames = [] } = {}) {
  const copy = clone(c);
  copy.id = newCreationId(random);
  copy.revision = 1;
  copy.name = generateName(existingNames, random);
  copy.origin = { kind: 'remix', from: c.id };
  return copy;
}

export function asNewCreation(c, { random = defaultRandom, existingNames = [], origin }) {
  const copy = clone(c);
  copy.id = newCreationId(random);
  copy.revision = 1;
  copy.name = generateName(existingNames, random);
  copy.origin = origin ? { ...origin } : { kind: 'free' };
  return copy;
}

// Can the beginner 16-step view edit this creation without hiding anything?
export function beginnerViewStatus(c) {
  const reasons = [];
  const p = getPattern(c, c.main);
  if (c.patterns.length > 1) reasons.push(`it has ${c.patterns.length} patterns`);
  if (c.sections.length) reasons.push('it has an arrangement of sections');
  if (p.meter.num !== 4 || p.meter.den !== 4) reasons.push(`its main pattern is in ${p.meter.num}/${p.meter.den}`);
  if (p.bars !== 1) reasons.push(`its main pattern is ${p.bars} bars long`);
  const mel = p.events.filter((e) => e.track === 'melody').length;
  const har = p.events.filter((e) => e.track === 'harmony').length;
  if (mel) reasons.push(`it has ${mel} melody note${mel === 1 ? '' : 's'}`);
  if (har) reasons.push(`it has ${har} harmony note${har === 1 ? '' : 's'}`);
  const off = p.events.filter((e) => e.on % SIXTEENTH !== 0).length;
  if (off) reasons.push(`${off} note${off === 1 ? ' is' : 's are'} between the 16 steps`);
  const longBass = p.events.filter((e) => e.track === 'bass' && e.gate !== SIXTEENTH).length;
  if (longBass) reasons.push(`${longBass} bass note${longBass === 1 ? ' has' : 's have'} a custom length`);
  return { ok: reasons.length === 0, reasons };
}

// A NEW one-bar 4/4 creation from the main pattern's first bar. The original is untouched.
export function make16StepCopy(c, { random = defaultRandom, existingNames = [] } = {}) {
  const p = getPattern(c, c.main);
  const omitted = [];
  const otherPatterns = c.patterns.length - 1;
  if (otherPatterns) omitted.push(`${otherPatterns} other pattern${otherPatterns === 1 ? '' : 's'}`);
  if (c.sections.length) omitted.push(`the arrangement (${c.sections.length} section${c.sections.length === 1 ? '' : 's'})`);
  const bar = barTicks(p.meter);
  const window = Math.min(bar, 4 * PPQ);
  if (p.bars > 1) omitted.push(`bars 2–${p.bars} of the main pattern`);
  if (p.meter.num !== 4 || p.meter.den !== 4) omitted.push(`its ${p.meter.num}/${p.meter.den} meter (the copy is in 4/4)`);
  let mel = 0, har = 0, off = 0, late = 0, lengthened = 0;
  const events = [];
  for (const e of p.events) {
    if (e.track === 'melody') { mel++; continue; }
    if (e.track === 'harmony') { har++; continue; }
    if (e.on >= window) { if (e.on < bar) late++; continue; }
    if (e.on % SIXTEENTH !== 0) { off++; continue; }
    const ne = { ...e };
    if (ne.track === 'bass' && ne.gate !== SIXTEENTH) { ne.gate = SIXTEENTH; lengthened++; }
    if (ne.on + ne.gate > 4 * PPQ) ne.gate = 4 * PPQ - ne.on;
    events.push(ne);
  }
  if (mel) omitted.push(`${mel} melody note${mel === 1 ? '' : 's'}`);
  if (har) omitted.push(`${har} harmony note${har === 1 ? '' : 's'}`);
  if (off) omitted.push(`${off} note${off === 1 ? '' : 's'} between the 16 steps`);
  if (late) omitted.push(`${late} note${late === 1 ? '' : 's'} after beat 4`);
  if (lengthened) omitted.push(`custom lengths of ${lengthened} bass note${lengthened === 1 ? '' : 's'} (they become one step long)`);
  const np = { id: newPatternId(random), meter: { num: 4, den: 4 }, bars: 1, events };
  const copy = {
    id: newCreationId(random),
    revision: 1,
    name: generateName(existingNames, random),
    origin: { kind: 'copy16', from: c.id },
    tempo: c.tempo,
    swing: c.swing,
    tracks: clone(c.tracks),
    patterns: [np],
    main: np.id,
    sections: [],
  };
  return { copy, omitted };
}

export function describeCreation(c) {
  const bars = c.sections.length ? arrangementBars(c) : getPattern(c, c.main).bars;
  const used = new Set();
  for (const p of c.patterns) for (const e of p.events) used.add(e.track);
  return { patterns: c.patterns.length, sections: c.sections.length, bars, tracks: TRACK_IDS.filter((t) => used.has(t)) };
}

// Audible content per track across the patterns an arrangement actually plays.
export function audibleTracks(c) {
  const pids = c.sections.length ? new Set(c.sections.map((s) => s.pattern)) : new Set([c.main]);
  const out = new Set();
  for (const p of c.patterns) {
    if (!pids.has(p.id)) continue;
    for (const e of p.events) {
      const t = getTrack(c, e.track);
      if (!t.mute && t.level > 0) out.add(e.track);
    }
  }
  return out;
}
