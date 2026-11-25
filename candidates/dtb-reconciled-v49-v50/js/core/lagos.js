// Lagos: call and response, a bonus activity (#/lagos) outside the curriculum. Pure.
// Hear a drum call, practise the answering phrase, rebuild both layers by ear (1–3 stars,
// one-layer hints), then make a free variation that is never judged. The game's own pattern
// in the spirit of Afrobeat's interlocking parts; it is one idea, not all of Afrobeat.
// Only ext.lagos = { best, done } is saved.
import { buildCreation } from './build.js';
import { compareRound, starsFor } from './match.js';

export const LAGOS_TEMPO = 104;
export const CALL = Object.freeze([1, 3, 4, 7]); // percussion asks…
export const ANSWER = Object.freeze([10, 11, 13, 15]); // …the claps answer in the space after it
export const SOUNDS = Object.freeze({ perc: 'dtb.cowbell.v1' }); // a bell carries the call
export const ROUND = Object.freeze({ id: 'lagos', title: 'Call and response', tempo: LAGOS_TEMPO, sounds: SOUNDS, lanes: { perc: CALL, clap: ANSWER } });
export const PRACTICE = Object.freeze({ ...ROUND, lanes: { clap: ANSWER } });

export const callCreation = () => buildCreation({ tempo: LAGOS_TEMPO, sounds: SOUNDS, lanes: { perc: CALL } }, { seed: 'lagos/call' });
export const answerCreation = () => buildCreation({ tempo: LAGOS_TEMPO, sounds: SOUNDS, lanes: { clap: ANSWER } }, { seed: 'lagos/answer' });
export const fullCreation = () => buildCreation({ tempo: LAGOS_TEMPO, sounds: SOUNDS, lanes: { perc: CALL, clap: ANSWER } }, { seed: 'lagos/full' });
export const blankCreation = (seed) => buildCreation({ tempo: LAGOS_TEMPO, sounds: SOUNDS }, { seed: `lagos/${seed}` });

/** Practice compares the answer lane only and never scores. */
export const practiceCheck = (pattern) => compareRound(PRACTICE, pattern);
/** The scored round: both layers, Groove Match stars (each layer shown costs one). */
export function roundCheck(pattern, hints) {
  const cmp = compareRound(ROUND, pattern);
  return { ...cmp, stars: starsFor(cmp, hints) };
}

export function lagosExt(ws) {
  const x = ws && ws.ext && ws.ext.lagos;
  const ok = x && typeof x === 'object' && !Array.isArray(x);
  return { best: ok && Number.isInteger(x.best) && x.best >= 0 && x.best <= 3 ? x.best : 0, done: !!(ok && x.done === true) };
}
export const lagosDone = (ws) => lagosExt(ws).done;
export function withLagos(ws, patch) {
  const cur = lagosExt(ws);
  const next = { best: Math.max(cur.best, patch.best || 0), done: cur.done || patch.done === true };
  if (next.best === cur.best && next.done === cur.done) return ws;
  return { ...ws, ext: { ...(ws.ext || {}), lagos: next.done ? next : { best: next.best } } };
}
/** A variation only has to differ from the target and have something to hear; it is never judged. */
export const isVariation = (pattern) => pattern.events.some((e) => e.track === 'perc' || e.track === 'clap') && !compareRound(ROUND, pattern).exact;
