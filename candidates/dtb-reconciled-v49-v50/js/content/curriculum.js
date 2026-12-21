// The campaign's stable identifiers. Pure data (imported by the schema validator).

export const LESSONS = Object.freeze([
  { id: 'block', title: 'Block Party', steps: ['start', 'pulse', 'subdivide', 'backbeat', 'variation', 'arrange', 'history1', 'decks', 'history2', 'soundtrack'] },
  { id: 'rooftop', title: 'Rooftop Reply', steps: ['updown', 'names', 'steps', 'echo', 'answer', 'soundtrack'] },
  { id: 'laundromat', title: 'Bass and Harmony', steps: ['role', 'lock', 'triads', 'changes', 'home', 'progression', 'bass', 'soundtrack'] },
  { id: 'junction', title: 'Rhythm Junction', steps: ['meter', 'waltzhistory', 'waltz', 'sync', 'beyond', 'soundtrack'] },
  { id: 'studio', title: 'Studio Time', steps: ['timbre', 'tr808', 'kicklab', 'dynamics', 'song', 'soundtrack'] },
  { id: 'festival', title: 'Rooftop Festival', steps: ['soundcheck', 'show', 'bow'] },
]);

export const LESSON_IDS = Object.freeze(LESSONS.map((l) => l.id));
export const STEP_REFS = Object.freeze(LESSONS.flatMap((l) => l.steps.map((s) => `${l.id}/${s}`)));
export const TOTAL_STEPS = STEP_REFS.length; // 39

// Stops. Bronx has no record of its own (Block Party supplies it).
// Havana's record is written by Rhythm Junction's sync/beyond steps; Chicago is a linked practice activity.
export const STOP_IDS = Object.freeze(['havana', 'chicago']);
export const STOPS = Object.freeze([
  { id: 'bronx', title: 'Bronx, 1973', record: false, host: 'block' },
  { id: 'havana', title: 'Havana: clave', record: true, host: 'junction' },
  { id: 'chicago', title: 'Chicago house', record: true, host: 'block' },
]);
export const STOP_PHASES = Object.freeze(['hear', 'build', 'change', 'keep']);

export function lessonOf(id) {
  return LESSONS.find((l) => l.id === id) || null;
}
