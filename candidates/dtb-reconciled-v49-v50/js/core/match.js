// Groove Match by ear: hear a target groove, rebuild it on the grid, earn 1–3 stars. Pure.
// Best stars per round are kept in the workspace (ext.match.best); round ids are stable.
import { SIXTEENTH } from './constants.js';
import { CLAVE } from './scoring.js';

const E8 = [1, 3, 5, 7, 9, 11, 13, 15];
const FOUR = [1, 5, 9, 13];

// Original patterns in common styles; named by style only, no history claimed.
export const MATCH_LEVELS = Object.freeze([
  { id: 'warmup', title: 'Warm-up ears', rounds: [
    { id: 'pulse', title: 'The pulse', tempo: 100, lanes: { kick: FOUR } },
    { id: 'backbeat', title: 'Kick and snare', tempo: 96, lanes: { kick: [1, 9], snare: [5, 13] } },
    { id: 'hats', title: 'Add the hats', tempo: 96, lanes: { kick: [1, 9], snare: [5, 13], hatC: E8 } },
    { id: 'pickup', title: 'The pickup kick', tempo: 90, lanes: { kick: [1, 8, 11], snare: [5, 13] } },
  ] },
  { id: 'detective', title: 'Groove detective', rounds: [
    { id: 'house', title: 'Four on the floor', tempo: 122, lanes: { kick: FOUR, clap: [5, 13], hatO: [3, 7, 11, 15] } },
    { id: 'halftime', title: 'Half-time', tempo: 140, lanes: { kick: [1, 12], snare: [9], hatC: E8 } },
    { id: 'clave', title: 'Clave and kick', tempo: 100, lanes: { perc: CLAVE.son32, kick: [1, 9] }, sounds: { perc: 'dtb.clave.v1' } },
    { id: 'dembow', title: 'Dembow', tempo: 96, lanes: { kick: FOUR, snare: [4, 7, 12, 15] } },
  ] },
  { id: 'master', title: 'Master ears', rounds: [
    { id: 'funk', title: 'Funk', tempo: 100, lanes: { kick: [1, 3, 8, 11], snare: [5, 10, 13], hatC: E8 } },
    { id: 'trap', title: 'Trap hats', tempo: 140, lanes: { kick: [1, 8, 11], snare: [9], hatC: [1, 3, 5, 7, 9, 11, 13, 14, 15, 16] } },
    { id: 'afro', title: 'Afro groove', tempo: 102, lanes: { kick: [1, 6, 9, 14], snare: [5, 13], perc: [3, 7, 11, 15] } },
    { id: 'rumba', title: '2-3 clave', tempo: 100, lanes: { perc: CLAVE.rumba23, kick: [1, 9], hatC: [3, 7, 11, 15] }, sounds: { perc: 'dtb.clave.v1' } },
  ] },
]);

export const MATCH_ROUNDS = Object.freeze(MATCH_LEVELS.flatMap((l) => l.rounds.map((r) => ({ ...r, level: l.id }))));
export const roundById = (id) => MATCH_ROUNDS.find((r) => r.id === id) || null;
export const roundLanes = (round) => Object.keys(round.lanes);

// Cells keyed "track:step"; off-grid hits count as extra so they never help.
function targetCells(round) {
  const out = new Set();
  for (const [t, steps] of Object.entries(round.lanes)) for (const s of steps) out.add(`${t}:${s}`);
  return out;
}
function playerCells(pattern, tracks) {
  const out = new Set();
  for (const e of pattern.events) {
    if (!tracks.includes(e.track)) continue;
    out.add(e.on % SIXTEENTH ? `${e.track}:off${e.on}` : `${e.track}:${e.on / SIXTEENTH + 1}`);
  }
  return out;
}

/** Compare a player's pattern with a round's target, lane by lane. */
export function compareRound(round, pattern) {
  const tracks = roundLanes(round);
  const target = targetCells(round);
  const player = playerCells(pattern, tracks);
  let inter = 0;
  for (const c of player) if (target.has(c)) inter++;
  const union = target.size + player.size - inter;
  const lanes = tracks.map((t) => {
    const tc = [...target].filter((c) => c.startsWith(`${t}:`));
    const pc = [...player].filter((c) => c.startsWith(`${t}:`));
    const inPlace = pc.filter((c) => target.has(c)).length;
    return { track: t, inPlace, missing: tc.length - inPlace, extra: pc.length - inPlace, of: tc.length };
  });
  return { accuracy: union ? inter / union : 0, exact: lanes.every((l) => !l.missing && !l.extra), lanes };
}

/** Stars: an exact match earns 3, minus one per lane revealed (never below 1). Close tries earn less. */
export function starsFor(cmp, hints) {
  if (cmp.exact) return Math.max(1, 3 - hints);
  const base = cmp.accuracy >= 0.75 ? 2 : cmp.accuracy >= 0.5 ? 1 : 0;
  return Math.max(0, base - hints);
}

// Stored best stars, cleaned: unknown ids and bad values are dropped.
export function cleanBest(raw) {
  const out = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  for (const r of MATCH_ROUNDS) {
    const v = raw[r.id];
    if (Number.isInteger(v) && v >= 1 && v <= 3) out[r.id] = v;
  }
  return out;
}

/** A round opens once the round before it has at least one star. */
export function roundOpen(id, best) {
  const i = MATCH_ROUNDS.findIndex((r) => r.id === id);
  return i === 0 || (i > 0 && (best[MATCH_ROUNDS[i - 1].id] || 0) >= 1);
}

export const totalStars = (best) => Object.values(best).reduce((a, b) => a + b, 0);
