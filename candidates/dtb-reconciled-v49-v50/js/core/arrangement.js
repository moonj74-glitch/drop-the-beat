// Arrangement progression (section L part 3): player-visible arrangement stages computed
// from the creation's own arrangement data (sections, patterns, tempo). Pure: no DOM,
// audio or storage access. The stages line up with buildTimeline's bars (each bar carries
// its section index), so what the player sees as "stages" is exactly what plays.
import { PPQ, ROLE_LABELS } from './constants.js';
import { getPattern } from './model.js';
import { barTicks, patternTicks } from './music.js';

// Seconds per tick, same formula as timeline.js secPerTick (kept local so this module
// stays a leaf: timeline.js must never import back from here).
function secPerTickOf(tempo) {
  return 60 / (tempo * PPQ);
}

/**
 * One stage per section, in play order, with its bar and time boundaries.
 * A section whose pattern is missing (damaged data) yields a zero-length stage marked
 * `missing`, never a throw: progression display fails closed instead of breaking the view.
 * @returns {Array<{index:number, sectionId:string, role:string, roleLabel:string,
 *   patternId:string, repeats:number, bars:number, startBar:number, endBar:number,
 *   startSec:number, endSec:number, missing:boolean}>}
 */
export function arrangementStages(c) {
  if (!c || !Array.isArray(c.sections) || !c.sections.length) return [];
  const spt = secPerTickOf(c.tempo);
  const stages = [];
  let bar = 0;
  let tick = 0;
  c.sections.forEach((s, i) => {
    const p = getPattern(c, s.pattern);
    const ticks = p ? patternTicks(p) * s.repeats : 0;
    const bars = p ? p.bars * s.repeats : 0;
    stages.push({
      index: i,
      sectionId: s.id,
      role: s.role,
      roleLabel: ROLE_LABELS[s.role] || s.role || 'Section',
      patternId: s.pattern,
      repeats: s.repeats,
      bars,
      startBar: bar,
      endBar: bar + bars,
      startSec: tick * spt,
      endSec: (tick + ticks) * spt,
      missing: !p,
    });
    bar += bars;
    tick += ticks;
  });
  return stages;
}

// The stage sounding at `sec`, or -1 before the first stage, after the last one, or when
// there are no stages. A stage owns [startSec, endSec): a boundary belongs to the next stage.
export function stageIndexAtSec(stages, sec) {
  if (!Array.isArray(stages) || !stages.length) return -1;
  const s = Number(sec);
  if (!Number.isFinite(s) || s < 0) return -1;
  for (const st of stages) {
    if (st.missing || st.endSec <= st.startSec) continue;
    if (s >= st.startSec && s < st.endSec) return st.index;
  }
  return -1;
}

// Progress summary for a current stage index (-1 = not started / show over).
export function stageProgress(stages, current) {
  const total = Array.isArray(stages) ? stages.length : 0;
  const cur = Number.isInteger(current) ? current : -1;
  const live = cur >= 0 && cur < total ? 1 : 0;
  const done = cur < 0 ? 0 : Math.min(cur, total);
  return { current: cur, total, done, live, remaining: Math.max(0, total - done - live) };
}

// Chip state for stage `index` when `current` is the live stage (-1 = none live).
export function chipState(index, current) {
  if (!Number.isInteger(current) || current < 0) return 'todo';
  if (index < current) return 'done';
  if (index === current) return 'live';
  return 'todo';
}

// Total notated bars of an arrangement (0 when there are no sections).
export function arrangementBarCount(c) {
  return arrangementStages(c).reduce((n, st) => n + st.bars, 0);
}

// Bar ticks of a meter, re-exported for tests that cross-check stage boundaries.
export { barTicks };
