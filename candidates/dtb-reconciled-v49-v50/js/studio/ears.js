// Golden Ears: short ear-training runs of 5 questions, three kinds. Pure.
// Difficulty adapts: a run of 4+ right moves that kind up a step, 2 or fewer moves it down.
// Only the best score and the current step per kind are kept (ws.ext.mix.ears). No streaks.
import { buildCreation } from '../core/build.js';
import { DEFAULT_LEVELS } from '../core/model.js';

export const RUN_LENGTH = 5;
const E8 = [1, 3, 5, 7, 9, 11, 13, 15];
const PARTS = { kick: 'Kick', snare: 'Snare', hatC: 'Hats' };
const BASE_GAIN = 0.45; // leaves headroom so a 6 dB boost stays below full level
const gain = (dB) => Math.pow(10, dB / 20);

export const EAR_KINDS = Object.freeze([
  { id: 'louder', title: 'Which one is louder?', how: 'Hear A and B. One is a little louder overall.', steps: [3, 2, 1], unit: 'dB' },
  { id: 'pan', title: 'Where are the hats?', how: 'Hear the beat. Are the hats on the left, in the center, or on the right?', steps: [80, 50, 25], unit: '%' },
  { id: 'part', title: 'Which part got louder?', how: 'Hear A, then B. In B, one part is louder. Which one?', steps: [6, 4, 2.5], unit: 'dB' },
]);
export const kindById = (id) => EAR_KINDS.find((k) => k.id === id) || null;

function clip(seed, { boost = {}, all = 0, hatPan = 0 } = {}) {
  const lanes = { kick: [1, 9, 11], snare: [5, 13], hatC: E8 };
  const levels = {};
  for (const t of [...Object.keys(lanes), 'bass']) levels[t] = Math.min(1, DEFAULT_LEVELS[t] * BASE_GAIN * gain(all + (boost[t] || 0)));
  return buildCreation({ tempo: 100, lanes, bass: [[1, 45, 2], [9, 41, 2]], levels, pans: { hatC: hatPan } }, { seed });
}

/** One question: clips to hear (each must be heard to the end), choices, the answer and why. */
export function makeQuestion(kindId, step, rnd = Math.random, n = 0) {
  const k = kindById(kindId);
  const amt = k.steps[Math.max(0, Math.min(k.steps.length - 1, step | 0))];
  const seed = `ears/${kindId}/${n}`;
  const pick = (list) => list[Math.min(list.length - 1, Math.floor(rnd() * list.length))];
  if (kindId === 'louder') {
    const answer = pick(['A', 'B']);
    return { amt, answer, choices: [['A', 'A'], ['B', 'B']],
      clips: [['A', clip(`${seed}/a`, { all: answer === 'A' ? amt : 0 })], ['B', clip(`${seed}/b`, { all: answer === 'B' ? amt : 0 })]],
      why: `${answer} was ${amt} dB louder.` };
  }
  if (kindId === 'pan') {
    const answer = pick(['left', 'center', 'right']);
    const p = answer === 'left' ? -amt / 100 : answer === 'right' ? amt / 100 : 0;
    return { amt, answer, choices: [['left', 'Left'], ['center', 'Center'], ['right', 'Right']],
      clips: [['the beat', clip(`${seed}/p`, { hatPan: p })]],
      why: answer === 'center' ? 'The hats were in the center.' : `The hats were ${amt}% ${answer}.` };
  }
  const answer = pick(Object.keys(PARTS));
  return { amt, answer, choices: Object.entries(PARTS),
    clips: [['A', clip(`${seed}/a`)], ['B', clip(`${seed}/b`, { boost: { [answer]: amt } })]],
    why: `In B the ${PARTS[answer].toLowerCase()} ${answer === 'hatC' ? 'were' : 'was'} ${amt} dB louder.` };
}

export function cleanEars(raw) {
  const out = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  for (const k of EAR_KINDS) {
    const r = raw[k.id];
    if (!r || typeof r !== 'object') continue;
    const best = Number.isInteger(r.best) && r.best >= 0 && r.best <= RUN_LENGTH ? r.best : 0;
    const step = Number.isInteger(r.step) && r.step >= 0 && r.step < k.steps.length ? r.step : 0;
    out[k.id] = { best, step };
  }
  return out;
}

/** After a run: keep the best score and move the difficulty step. */
export function afterRun(ears, kindId, score) {
  const k = kindById(kindId);
  const cur = cleanEars(ears)[kindId] || { best: 0, step: 0 };
  const step = score >= 4 ? Math.min(k.steps.length - 1, cur.step + 1) : score <= 2 ? Math.max(0, cur.step - 1) : cur.step;
  return { ...cleanEars(ears), [kindId]: { best: Math.max(cur.best, score), step } };
}
