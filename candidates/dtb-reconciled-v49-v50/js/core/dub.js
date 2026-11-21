// Kingston dub, a bonus stop: dub a 4-bar riddim by dropping parts in and out and throwing
// echoes. Pure. The riddim is original. It sits outside the lesson curriculum (the 6 lessons,
// 39 steps and 3 stops stay as they are); finishing it saves only ext.dub = { done: true }.
import { buildCreation } from './build.js';
import { EIGHTH } from './constants.js';

export const BARS = 4;
export const DUB_TEMPO = 80;
export const PARTS = Object.freeze([
  { id: 'drums', label: 'Drums' },
  { id: 'bass', label: 'Bass' },
  { id: 'skank', label: 'Skank (offbeat chords)' },
  { id: 'melody', label: 'Melody' },
]);
export const ECHO = { id: 'echo', label: 'Echo throw' };

// One bar of an original one-drop riddim in A minor: kick and snare together on beat 3.
const DRUMS = { kick: [9], snare: [9], hatC: [1, 3, 5, 7, 9, 11, 13, 15] };
const BASS = [[1, 45, 2], [4, 45, 1], [7, 48, 2], [11, 52, 1], [13, 50, 2]];
const SKANK = [3, 7, 11, 15].map((s) => [s, 'Am']);
const MELODY = [[1, 69, 2], [3, 72, 1], [4, 71, 1], [5, 69, 2], [7, 67, 2]];
// An echo throw: the snare on beat 3 repeats every dotted eighth, each repeat quieter.
const THROW = { steps: [9, 12, 15], vel: { 9: 110, 12: 70, 15: 42 } };

export const fullPlan = () => Object.fromEntries([...PARTS.map((p) => [p.id, Array(BARS).fill(true)]), [ECHO.id, Array(BARS).fill(false)]]);

/** Only a well-formed plan is used; anything else reads as the full riddim. */
export function cleanPlan(raw) {
  const full = fullPlan();
  if (!raw || typeof raw !== 'object') return full;
  for (const k of Object.keys(full)) if (Array.isArray(raw[k]) && raw[k].length === BARS) full[k] = raw[k].map(Boolean);
  return full;
}

function barSpec(plan, b) {
  const lanes = {};
  const vel = {};
  if (plan.drums[b]) Object.assign(lanes, { kick: DRUMS.kick, hatC: DRUMS.hatC, snare: DRUMS.snare });
  if (plan.echo[b]) { lanes.snare = THROW.steps; vel.snare = THROW.vel; }
  return { lanes, vel, bass: plan.bass[b] ? BASS : [], stabs: plan.skank[b] ? SKANK : [], melody: plan.melody[b] ? MELODY : [], melodyGrid: EIGHTH };
}

/** The dub as a 4-section song, one bar per section (never saved). */
export function dubCreation(rawPlan, seed = 'dub') {
  const plan = cleanPlan(rawPlan);
  const patterns = {};
  for (let b = 0; b < BARS; b++) patterns[`B${b + 1}`] = barSpec(plan, b);
  return buildCreation({ tempo: DUB_TEMPO, patterns, main: 'B1', sections: Object.keys(patterns).map((k) => [k, 1, 'verse']) }, { seed });
}

const anyBar = (f) => Array.from({ length: BARS }, (_, b) => b).some(f);
// on, then off, then on again later: the part drops out and comes back
const dropsAndReturns = (row) => anyBar((i) => row[i] && anyBar((j) => j > i && !row[j] && anyBar((k) => k > j && row[k])));

export function dubGoals(rawPlan) {
  const p = cleanPlan(rawPlan);
  return [
    { id: 'drumbass', text: 'Strip one bar down to just drums and bass.', ok: anyBar((b) => p.drums[b] && p.bass[b] && !p.skank[b] && !p.melody[b]) },
    { id: 'return', text: 'Drop a part out, then bring it back in a later bar.', ok: PARTS.some((part) => dropsAndReturns(p[part.id])) },
    { id: 'echo', text: 'Throw an echo on the snare in at least one bar.', ok: p.echo.some(Boolean) },
  ];
}

export const dubReady = (plan) => dubGoals(plan).every((g) => g.ok);
export const dubDone = (ws) => !!(ws && ws.ext && ws.ext.dub && typeof ws.ext.dub === 'object' && ws.ext.dub.done === true);
export const withDubDone = (ws) => ({ ...ws, ext: { ...(ws.ext || {}), dub: { done: true } } });
