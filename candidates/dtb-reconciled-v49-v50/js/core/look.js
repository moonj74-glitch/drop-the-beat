// Machine skins earned through play. Pure.
// Ownership is never stored: it is worked out from saved progress, so it survives export,
// restore and new devices. Only the chosen skin (ext.look.skin) and the skins already
// announced (ext.look.seen) are kept. Skin ids are stable.
import { lessonProgress } from './progress.js';
import { cleanMet, CHALLENGES } from './challenges.js';
import { cleanBest, MATCH_LEVELS, totalStars } from './match.js';

const ext = (ws, key) => (ws && ws.ext && ws.ext[key] && typeof ws.ext[key] === 'object' && !Array.isArray(ws.ext[key]) ? ws.ext[key] : {});
const metCount = (ws) => cleanMet(ext(ws, 'machine').met).length;
const bestShow = (ws) => { const b = ext(ws, 'machine').bestShow; return Number.isInteger(b) && b >= 0 && b <= 100 ? b : 0; };
const matchBest = (ws) => cleanBest(ext(ws, 'match').best);
const warmup = MATCH_LEVELS[0].rounds.map((r) => r.id);

export const SKINS = Object.freeze([
  { id: 'classic', title: 'Classic', how: 'Yours from the start.', earned: () => true },
  { id: 'sunset', title: 'Sunset', how: 'Finish the Block Party lesson.', earned: (ws) => lessonProgress(ws, 'block').complete },
  { id: 'neon', title: 'Neon night', how: 'Meet 6 of DJ Penny’s challenges.', earned: (ws) => metCount(ws) >= 6 },
  { id: 'ocean', title: 'Deep blue', how: 'Get an encore (energy 75 or more) when you perform for the crowd.', earned: (ws) => bestShow(ws) >= 75 },
  { id: 'gold', title: 'Gold record', how: 'Earn 3 stars on every Warm-up ears round in Groove Match.', earned: (ws) => warmup.every((id) => matchBest(ws)[id] === 3) },
  { id: 'tape', title: 'Cassette', how: 'Earn 18 stars in Groove Match.', earned: (ws) => totalStars(matchBest(ws)) >= 18 },
  { id: 'chrome', title: 'Studio chrome', how: `Meet all ${CHALLENGES.length} of DJ Penny’s challenges.`, earned: (ws) => metCount(ws) >= CHALLENGES.length },
]);
const IDS = SKINS.map((s) => s.id);

export const ownedSkins = (ws) => SKINS.filter((s) => s.earned(ws)).map((s) => s.id);

/** The skin to show: the chosen one if it is still owned, otherwise Classic. */
export function currentSkin(ws) {
  const id = ext(ws, 'look').skin;
  return IDS.includes(id) && ownedSkins(ws).includes(id) ? id : 'classic';
}

const cleanSeen = (raw) => (Array.isArray(raw) ? [...new Set(raw.filter((id) => IDS.includes(id)))] : []);

/** Skins earned but not yet announced. Classic is never announced. */
export const newSkins = (ws) => { const seen = cleanSeen(ext(ws, 'look').seen); return ownedSkins(ws).filter((id) => id !== 'classic' && !seen.includes(id)); };

export function withLook(ws, patch) {
  const cur = ext(ws, 'look');
  const next = { ...cur, ...patch };
  if (patch.seen) next.seen = cleanSeen([...cleanSeen(cur.seen), ...patch.seen]);
  return { ...ws, ext: { ...(ws.ext || {}), look: next } };
}
