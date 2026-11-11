// Named content checks used by lesson gates. Pure: (check, creation, context) → { ok, message }.
import { SIXTEENTH, EIGHTH, DRUM_TRACKS, ROLE_LABELS } from './constants.js';
import { getPattern, laneMap, barChord, audibleTracks, arrangementBars, getTrack } from './model.js';
import { laneCells, stepsToCells, compareCells, cellDifference, feedbackText } from './scoring.js';
import { barTicks, CHORDS, recognizeChord, midiName } from './music.js';

const OK = Object.freeze({ ok: true, message: '' });
const no = (message, extra = {}) => ({ ok: false, message, ...extra });

export function mainPattern(c) {
  return getPattern(c, c.main);
}

function velBucket(v) {
  return v >= 103 ? 'loud' : v >= 65 ? 'medium' : 'soft';
}

// Audible difference between two patterns of one creation (initial definition, tune by listening):
// event sets differ by ≥ 4 events, or the sets of active tracks differ.
export function audiblyDifferent(c, pidA, pidB) {
  if (pidA === pidB) return false;
  const a = getPattern(c, pidA);
  const b = getPattern(c, pidB);
  const audible = (e) => { const t = getTrack(c, e.track); return !t.mute && t.level > 0; };
  const keyset = (p) => new Set(p.events.filter(audible).map((e) => `${e.track}|${e.on}|${e.midi ?? ''}|${velBucket(e.vel)}`));
  const ka = keyset(a);
  const kb = keyset(b);
  const ta = new Set(a.events.filter(audible).map((e) => e.track));
  const tb = new Set(b.events.filter(audible).map((e) => e.track));
  const tracksDiffer = ta.size !== tb.size || [...ta].some((t) => !tb.has(t));
  return tracksDiffer || cellDifference(ka, kb) >= 4 || (a.meter.num !== b.meter.num || a.meter.den !== b.meter.den);
}

export function songShape(c, { minBars = 8, maxBars = 32 } = {}) {
  const problems = [];
  const s = c.sections;
  if (!s.length) return { ok: false, problems: ['Add sections to make an arrangement.'], items: [] };
  const bars = arrangementBars(c);
  const items = [
    { id: 'intro', ok: s[0].role === 'intro', text: 'Starts with an intro' },
    { id: 'outro', ok: s[s.length - 1].role === 'outro', text: 'Ends with an outro' },
    { id: 'verse', ok: s.some((x) => x.role === 'verse'), text: 'Has at least one verse' },
    { id: 'chorus', ok: s.some((x) => x.role === 'chorus'), text: 'Has at least one chorus' },
    { id: 'length', ok: bars >= minBars && bars <= maxBars, text: `Between ${minBars} and ${maxBars} bars long (now ${bars})` },
  ];
  const verses = [...new Set(s.filter((x) => x.role === 'verse').map((x) => x.pattern))];
  const choruses = [...new Set(s.filter((x) => x.role === 'chorus').map((x) => x.pattern))];
  const contrast = verses.length > 0 && choruses.length > 0 && choruses.every((cp) => verses.every((vp) => audiblyDifferent(c, vp, cp)));
  items.push({ id: 'contrast', ok: contrast, text: 'The chorus sounds clearly different from the verse' });
  for (const it of items) if (!it.ok) problems.push(it.text);
  return { ok: problems.length === 0, problems, items, bars };
}

export function layerCheck(c, tracks) {
  const aud = audibleTracks(c);
  const items = tracks.map((t) => {
    if (t === 'drums') return { id: 'drums', ok: DRUM_TRACKS.some((d) => aud.has(d)), text: 'Drums you can hear' };
    return { id: t, ok: aud.has(t), text: `${t[0].toUpperCase() + t.slice(1)} you can hear` };
  });
  return items;
}

export const CHECKS = {
  // exact cells on one or more lanes of the main pattern
  cells(check, c) {
    const p = mainPattern(c);
    for (const lane of check.lanes) {
      const target = stepsToCells(lane.steps, lane.pitches);
      const player = laneCells(p, lane.track, check.stepTicks || SIXTEENTH, { pitched: !!lane.pitches });
      const cmp = compareCells(target, player);
      if (!cmp.exact) return no(`${lane.label || lane.track}: ${feedbackText(cmp)}`, { cmp, track: lane.track });
    }
    return OK;
  },
  contains(check, c) {
    const p = mainPattern(c);
    const steps = laneCells(p, check.track, check.stepTicks || SIXTEENTH);
    const missing = check.steps.filter((s) => !steps.has(String(s)));
    return missing.length ? no(`Add ${check.label || check.track} on step${missing.length > 1 ? 's' : ''} ${missing.join(', ')}.`) : OK;
  },
  // deliberate variation against the work's recorded base (check.baseCells provided by context)
  variation(check, c, ctx) {
    const p = mainPattern(c);
    const tracks = check.tracks || DRUM_TRACKS;
    const now = new Set();
    for (const t of tracks) for (const cell of laneCells(p, t, check.stepTicks || SIXTEENTH)) now.add(`${t}:${cell}`);
    const base = new Set(ctx.baseCells || []);
    const d = cellDifference(base, now);
    const need = check.min || 2;
    return d >= need ? OK : no(`Change at least ${need} steps from the starting beat (${d} so far).`, { changes: d });
  },
  ab(check, c) {
    const used = [...new Set(c.sections.map((s) => s.pattern))];
    if (c.sections.length < 2) return no('Arrange at least two sections (for example A then B).');
    if (used.length < 2) return no('Use two different patterns in the arrangement — make a B pattern first.');
    const differs = used.some((x, i) => used.slice(i + 1).some((y) => {
      const a = getPattern(c, x);
      const b = getPattern(c, y);
      const ka = new Set(a.events.map((e) => `${e.track}|${e.on}|${e.midi ?? ''}`));
      const kb = new Set(b.events.map((e) => `${e.track}|${e.on}|${e.midi ?? ''}`));
      return cellDifference(ka, kb) > 0;
    }));
    return differs ? OK : no('Your B pattern is identical to A. Change at least one step in B.');
  },
  coincide(check, c) {
    const p = mainPattern(c);
    const a = new Set(p.events.filter((e) => e.track === check.a).map((e) => e.on));
    const n = p.events.filter((e) => e.track === check.b && a.has(e.on)).length;
    return n >= check.min ? OK : no(`Place bass notes on at least ${check.min} kick steps (${n} so far).`, { count: n });
  },
  chordsFilled(check, c) {
    const p = mainPattern(c);
    const empty = [];
    for (let b = 0; b < check.bars; b++) if (!barChord(p, b).name) empty.push(b + 1);
    return empty.length ? no(`Choose a chord for bar${empty.length > 1 ? 's' : ''} ${empty.join(', ')}.`) : OK;
  },
  rootBass(check, c) {
    const p = mainPattern(c);
    const bt = barTicks(p.meter);
    const wrong = [];
    for (let b = 0; b < check.bars; b++) {
      const ch = barChord(p, b);
      if (!ch.name) return no(`Bar ${b + 1} has no chord yet.`);
      const notes = p.events.filter((e) => e.track === 'bass' && e.on === b * bt);
      if (!notes.length || notes[0].midi % 12 !== CHORDS[ch.name].root) wrong.push(`bar ${b + 1} (${ch.name} → play ${ch.name.replace('m', '')})`);
    }
    return wrong.length ? no(`Put the root on the first step of: ${wrong.join('; ')}.`) : OK;
  },
  melodyExact(check, c) {
    const p = mainPattern(c);
    const target = stepsToCells(check.target.map((x) => x[0]), check.target.map((x) => x[1]));
    const player = laneCells(p, 'melody', check.stepTicks || EIGHTH, { pitched: true });
    const cmp = compareCells(target, player);
    return cmp.exact ? OK : no(feedbackText(cmp, { pitched: true }), { cmp });
  },
  melodyMin(check, c) {
    const p = mainPattern(c);
    const n = p.events.filter((e) => e.track === 'melody').length;
    return n >= check.min ? OK : no(`Write at least ${check.min} notes (${n} so far).`);
  },
  waltz(check, c) {
    const p = mainPattern(c);
    if (p.meter.num !== 3 || p.meter.den !== 4) return no('This needs a 3/4 bar.');
    const bass = laneMap(p, 'bass', EIGHTH);
    const chord = laneMap(p, 'harmony', EIGHTH);
    const missing = [];
    if (!bass.has(0)) missing.push('a bass note on step 1 (beat 1, “oom”)');
    if (!chord.has(2)) missing.push('a chord on step 3 (beat 2, “pah”)');
    if (!chord.has(4)) missing.push('a chord on step 5 (beat 3, “pah”)');
    return missing.length ? no(`Add ${missing.join(' and ')}.`) : OK;
  },
  velocityLevels(check, c) {
    const p = mainPattern(c);
    const levels = new Set(p.events.filter((e) => e.track === check.track).map((e) => velBucket(e.vel)));
    return levels.size >= (check.min || 2) ? OK : no('Make some hits louder or softer than others (use “Change loudness”).');
  },
  song(check, c) {
    const s = songShape(c, check);
    return s.ok ? OK : no(`Song checklist: ${s.problems.join('; ')}.`, { items: s.items });
  },
  soundcheck(check, c) {
    const s = songShape(c, check);
    const layers = layerCheck(c, ['drums', 'bass', 'melody', 'harmony']);
    const problems = [...s.problems, ...layers.filter((l) => !l.ok).map((l) => l.text)];
    return problems.length ? no(`Soundcheck: ${problems.join('; ')}.`, { items: [...s.items, ...layers] }) : OK;
  },
  hasTracks(check, c) {
    const missing = layerCheck(c, check.tracks).filter((l) => !l.ok).map((l) => l.text.toLowerCase());
    if (missing.length) return no(`It still needs ${missing.join(', ')}.`);
    if (check.minMelody) {
      const n = c.patterns.reduce((a, p) => a + p.events.filter((e) => e.track === 'melody').length, 0);
      if (n < check.minMelody) return no(`Write at least ${check.minMelody} melody notes.`);
    }
    return OK;
  },
  meterUsed(check, c) {
    const pids = c.sections.length ? new Set(c.sections.map((s) => s.pattern)) : new Set([c.main]);
    const ok = c.patterns.some((p) => pids.has(p.id) && p.meter.num === check.num && p.meter.den === check.den && p.events.length > 0);
    return ok ? OK : no(`Use a ${check.num}/${check.den} pattern with notes in it.`);
  },
  notEmpty(check, c) {
    return c.patterns.some((p) => p.events.length) ? OK : no('Add some notes first.');
  },
};

export function runCheck(check, creation, ctx = {}) {
  if (!check) return OK;
  if (!creation) return no('Nothing to check yet.');
  const fn = CHECKS[check.kind];
  if (!fn) throw new Error(`Unknown check ${check.kind}`);
  return fn(check, creation, ctx);
}

export { ROLE_LABELS, midiName, recognizeChord };
