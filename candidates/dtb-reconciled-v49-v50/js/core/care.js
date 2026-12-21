// Hearing safety from the game pitch: a one-time headphones-and-volume tip, and after a long
// listening session a gentle break note. Pure. Only ext.care = { tip: true } is saved.

export const BREAK_AFTER_MS = 45 * 60 * 1000; // 45 minutes of sound actually playing

export const tipSeen = (ws) => !!(ws && ws.ext && ws.ext.care && typeof ws.ext.care === 'object' && ws.ext.care.tip === true);
export const withTipSeen = (ws) => (tipSeen(ws) ? ws : { ...ws, ext: { ...(ws.ext || {}), care: { tip: true } } });

/** Counts only the time sound is playing; pauses and silence never count. */
export function listenClock(now = () => Date.now()) {
  let total = 0;
  let since = null;
  return {
    set(playing) {
      const t = now();
      if (playing && since === null) since = t;
      else if (!playing && since !== null) { total += t - since; since = null; }
    },
    ms: () => total + (since === null ? 0 : now() - since),
  };
}
