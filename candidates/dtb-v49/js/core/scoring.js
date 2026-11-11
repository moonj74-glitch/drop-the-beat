// Groove Match scoring: occupied-cell intersection-over-union. Pure.
// A drum cell is a step; a pitched cell is (step, pitch). Off-grid events count as extra
// cells, so they can never inflate the score. Rests are not cells, so they cannot either.

export function stepsToCells(steps, pitches) {
  // steps: one-based step numbers; pitches: optional parallel array of MIDI pitches
  const out = new Set();
  steps.forEach((s, i) => out.add(pitches ? `${s}:${pitches[i]}` : `${s}`));
  return out;
}

export function laneCells(pattern, track, stepTicks, { pitched = false } = {}) {
  const out = new Set();
  for (const e of pattern.events) {
    if (e.track !== track) continue;
    if (e.on % stepTicks !== 0) { out.add(`off:${e.on}${pitched ? ':' + e.midi : ''}`); continue; }
    const step = e.on / stepTicks + 1;
    out.add(pitched ? `${step}:${e.midi}` : `${step}`);
  }
  return out;
}

export function iou(target, player) {
  let inter = 0;
  for (const c of player) if (target.has(c)) inter++;
  const union = target.size + player.size - inter;
  if (union === 0) return 0; // empty targets are never offered
  return inter / union;
}

export function compareCells(target, player) {
  let inPlace = 0;
  for (const c of player) if (target.has(c)) inPlace++;
  const extra = player.size - inPlace;
  const missing = target.size - inPlace;
  const score = iou(target, player);
  return { score, inPlace, extra, missing, exact: target.size > 0 && extra === 0 && missing === 0 };
}

const cellStep = (c) => (c.startsWith('off:') ? Number.MAX_SAFE_INTEGER : parseInt(c, 10));

// One free hint: the earliest missing cell, otherwise the earliest extra cell.
export function hintFor(target, player) {
  const missing = [...target].filter((c) => !player.has(c)).sort((a, b) => cellStep(a) - cellStep(b));
  if (missing.length) return { kind: 'missing', cell: missing[0] };
  const extra = [...player].filter((c) => !target.has(c)).sort((a, b) => cellStep(a) - cellStep(b));
  if (extra.length) return { kind: 'extra', cell: extra[0] };
  return null;
}

export function feedbackText(cmp, { pitched = false } = {}) {
  if (cmp.exact) return 'Exact match! That layer is locked in.';
  const parts = [`${cmp.inPlace} of ${cmp.inPlace + cmp.missing} in place`];
  if (cmp.extra) parts.push(`${cmp.extra} extra ${pitched ? 'note' : 'hit'}${cmp.extra === 1 ? '' : 's'}`);
  const pct = Math.round(cmp.score * 100);
  return `${parts.join(' · ')} — ${pct}% match. ${cmp.inPlace ? 'Getting there.' : 'Listen again and try a step.'}`;
}

// Net differences between two cell sets (used for "deliberate variation").
export function cellDifference(a, b) {
  let d = 0;
  for (const c of a) if (!b.has(c)) d++;
  for (const c of b) if (!a.has(c)) d++;
  return d;
}

export const CLAVE = Object.freeze({
  son32: [1, 4, 7, 11, 13],
  rumba32: [1, 4, 8, 11, 13],
  son23: [3, 5, 9, 12, 15],
  rumba23: [3, 5, 9, 12, 16],
});
