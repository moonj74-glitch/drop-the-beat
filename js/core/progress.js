// Unlock and completion rules, always derived from progress records (never stored). Pure.
import { LESSONS, lessonOf, TOTAL_STEPS } from '../content/curriculum.js';
import { isStepDone, getStepRecord, getStopRecord } from './workspace.js';

export function lessonProgress(ws, lessonId) {
  const l = lessonOf(lessonId);
  const done = l.steps.filter((s) => isStepDone(ws, `${lessonId}/${s}`)).length;
  return { done, total: l.steps.length, complete: done === l.steps.length };
}

export function chicagoUnlocked(ws) {
  return isStepDone(ws, 'block/arrange');
}
export function chicagoComplete(ws) {
  const r = getStopRecord(ws, 'chicago');
  return !!(r && r.phases.hear && r.phases.build && r.phases.change && r.phases.keep);
}

// Lessons open in order. The festival also needs the Chicago house stop, so all three
// stops are part of finishing the game.
export function lessonLock(ws, lessonId) {
  const idx = LESSONS.findIndex((l) => l.id === lessonId);
  if (idx < 0) return { unlocked: false, reason: 'Unknown lesson.' };
  if (idx === 0) return { unlocked: true };
  const prev = LESSONS[idx - 1];
  if (!lessonProgress(ws, prev.id).complete) return { unlocked: false, reason: `Finish ${prev.title} first.` };
  if (lessonId === 'festival' && !chicagoComplete(ws)) return { unlocked: false, reason: 'Finish the Chicago house stop first (it opens after Block Party’s Arrange step).' };
  return { unlocked: true };
}

export const isLessonUnlocked = (ws, id) => lessonLock(ws, id).unlocked;

export function canEnterStep(ws, ref) {
  const [lessonId, stepId] = ref.split('/');
  const l = lessonOf(lessonId);
  if (!l || !l.steps.includes(stepId)) return { ok: false, reason: 'That step does not exist.' };
  const lock = lessonLock(ws, lessonId);
  if (!lock.unlocked) return { ok: false, reason: lock.reason };
  if (isStepDone(ws, ref)) return { ok: true, replay: true };
  const idx = l.steps.indexOf(stepId);
  for (let i = 0; i < idx; i++) {
    if (!isStepDone(ws, `${lessonId}/${l.steps[i]}`)) return { ok: false, reason: 'Finish the earlier steps in this lesson first.' };
  }
  return { ok: true, replay: false };
}

export function furthestStep(ws, lessonId) {
  const l = lessonOf(lessonId);
  for (const s of l.steps) if (!isStepDone(ws, `${lessonId}/${s}`)) return `${lessonId}/${s}`;
  return `${lessonId}/${l.steps[l.steps.length - 1]}`;
}

export function nextStepRef(ref) {
  const [lessonId, stepId] = ref.split('/');
  const l = lessonOf(lessonId);
  const i = l.steps.indexOf(stepId);
  return i + 1 < l.steps.length ? `${lessonId}/${l.steps[i + 1]}` : null;
}

export function stepIndex(ref) {
  const [lessonId, stepId] = ref.split('/');
  return lessonOf(lessonId).steps.indexOf(stepId);
}

// Bronx 1973 has no record of its own: Block Party's step records supply every phase.
export function stopStatus(ws, stopId) {
  if (stopId === 'bronx') {
    const bb = getStepRecord(ws, 'block/backbeat');
    return {
      phases: {
        hear: isStepDone(ws, 'block/start'),
        build: isStepDone(ws, 'block/backbeat'),
        change: isStepDone(ws, 'block/variation'),
        keep: isStepDone(ws, 'block/soundtrack'),
      },
      stars: {
        part: !!(bb && bb.stars && bb.stars.part),
        full: !!(bb && bb.stars && bb.stars.full),
        variation: isStepDone(ws, 'block/variation'),
      },
      unlocked: true,
    };
  }
  const r = getStopRecord(ws, stopId);
  const phases = r ? { ...r.phases } : { hear: false, build: false, change: false, keep: false };
  const stars = r ? { ...r.stars } : { part: false, full: false, variation: false };
  const unlocked = stopId === 'chicago' ? chicagoUnlocked(ws) : isLessonUnlocked(ws, 'junction');
  return { phases, stars, unlocked };
}

export function totalDone(ws) {
  return ws.progress.steps.filter((r) => r.done).length;
}

export function campaignComplete(ws) {
  return totalDone(ws) === TOTAL_STEPS && chicagoComplete(ws) && stopStatus(ws, 'havana').phases.keep;
}
