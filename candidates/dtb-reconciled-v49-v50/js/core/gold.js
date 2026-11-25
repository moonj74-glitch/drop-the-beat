// The golden record: a free, rare collectible surprise (the pitch's "golden record that
// sometimes drops"). Pure. Each newly finished activity has a 5% chance to bring it, and the
// tenth finish always does, so luck only ever makes it sooner. Nothing that teaches is behind
// it. Only ext.gold = { n, found } is saved: finishes counted so far, and whether it was found.
import { cleanMet } from './challenges.js';
import { cleanBest } from './match.js';
import { todayExt } from './today.js';
import { dubDone } from './dub.js';
import { lagosDone } from './lagos.js';

export const GOLD_CHANCE = 0.05;
export const GOLD_BY = 10;

const ext = (ws, key) => (ws && ws.ext && ws.ext[key] && typeof ws.ext[key] === 'object' && !Array.isArray(ws.ext[key]) ? ws.ext[key] : {});
const strings = (raw) => (Array.isArray(raw) ? raw.filter((s) => typeof s === 'string') : []);

/** Every finished activity, each with a stable identity, worked out from saved progress. */
export function finishes(ws) {
  const ids = new Set();
  for (const r of (ws && ws.progress && ws.progress.steps) || []) if (r && r.done) ids.add(`step:${r.ref}`);
  for (const id of cleanMet(ext(ws, 'machine').met)) ids.add(`challenge:${id}`);
  for (const [id, stars] of Object.entries(cleanBest(ext(ws, 'match').best))) if (stars > 0) ids.add(`match:${id}`);
  if (todayExt(ws).total) ids.add(`today:${todayExt(ws).total}`); // each new day made is a new identity
  for (const id of strings(ext(ws, 'studio').met)) ids.add(`session:${id}`);
  for (const id of strings(ext(ws, 'mix').done)) ids.add(`mission:${id}`);
  if (dubDone(ws)) ids.add('dub');
  if (lagosDone(ws)) ids.add('lagos');
  return ids;
}

export function goldExt(ws) {
  const g = ext(ws, 'gold');
  return { n: Number.isInteger(g.n) && g.n >= 0 && g.n <= 100000 ? g.n : 0, found: g.found === true };
}
export const goldFound = (ws) => goldExt(ws).found;

/**
 * After an edit (prev → next): roll once for each activity finished by this edit. Opening,
 * reloading, repeating a finished activity or importing a save never rolls (the caller skips
 * imports). Returns `next` unchanged when nothing new was finished or it is already found.
 */
export function withGoldRolls(prev, next, random = Math.random) {
  const g = goldExt(next);
  if (g.found) return next;
  const before = finishes(prev);
  let n = g.n;
  let found = false;
  for (const id of finishes(next)) {
    if (before.has(id)) continue;
    n++;
    if (n >= GOLD_BY || random() < GOLD_CHANCE) { found = true; break; }
  }
  if (n === g.n) return next;
  return { ...next, ext: { ...(next.ext || {}), gold: found ? { n, found: true } : { n } } };
}
