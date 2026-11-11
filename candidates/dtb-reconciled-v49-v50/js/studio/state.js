// Studio data kept in the shared workspace: ws.ext.studio = { met: [session ids] }.
// Songs themselves are ordinary creations tagged creation.ext.studio. Pure.
import { cleanSessionMet, songSeconds } from './sessions.js';
import { isStudioSong } from './songgen.js';

export function studioExt(ws) {
  return ws && ws.ext && ws.ext.studio && typeof ws.ext.studio === 'object' ? ws.ext.studio : {};
}

// Merges, so other ext data (for example the beat machine's) is always preserved.
export function withStudio(ws, patch) {
  return { ...ws, ext: { ...(ws.ext || {}), studio: { ...studioExt(ws), ...patch } } };
}

export const metSessions = (ws) => cleanSessionMet(studioExt(ws).met);
export const studioSongs = (ws) => ws.creations.filter(isStudioSong);
export const otherCreations = (ws) => ws.creations.filter((c) => !isStudioSong(c));

export function formatTime(sec) {
  const s = Math.round(sec);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function songLength(c) {
  return formatTime(songSeconds(c));
}

// Seeded byte source for demo and preview songs (never saved).
export function seededBytes(seed) {
  let x = seed >>> 0 || 1;
  return (n) => {
    const b = new Uint8Array(n);
    for (let i = 0; i < n; i++) { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; b[i] = x & 255; }
    return b;
  };
}
