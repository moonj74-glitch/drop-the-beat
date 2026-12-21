// Workspace (envelope) operations. Pure.
import { FORMAT_WORKSPACE, SCHEMA_VERSION, APP_VERSION } from './constants.js';
import { newCommitId, newCreationId, defaultRandom } from './ids.js';
import { defaultSettings, emptyProgress } from './schema.js';
import { renderName } from './names.js';
import { clone } from './model.js';

export function newWorkspace(random = defaultRandom) {
  return {
    format: FORMAT_WORKSPACE,
    schemaVersion: SCHEMA_VERSION,
    app: APP_VERSION,
    commit: { seq: 0, id: newCommitId(random) },
    creations: [],
    progress: emptyProgress(),
    settings: defaultSettings(),
  };
}

export const getCreation = (ws, id) => ws.creations.find((c) => c.id === id) || null;
export const allNames = (ws) => ws.creations.map((c) => c.name);

export function putCreation(ws, creation) {
  const idx = ws.creations.findIndex((c) => c.id === creation.id);
  const creations = ws.creations.slice();
  if (idx < 0) creations.push(creation);
  else creations[idx] = creation;
  return { ...ws, creations };
}

// Deleting a creation also clears any progress reference to it (the step stays done),
// so progress never points to a missing creation.
export function deleteCreation(ws, id) {
  const creations = ws.creations.filter((c) => c.id !== id);
  const steps = ws.progress.steps.map((r) => {
    if (r.creation !== id) return r;
    const { creation, ...rest } = r;
    return rest;
  });
  const stops = ws.progress.stops.map((r) => {
    if (r.creation !== id) return r;
    const { creation, ...rest } = r;
    return rest;
  });
  return { ...ws, creations, progress: { ...ws.progress, steps, stops } };
}

export const getStepRecord = (ws, ref) => ws.progress.steps.find((r) => r.ref === ref) || null;
export const isStepDone = (ws, ref) => !!(getStepRecord(ws, ref) || {}).done;

export function putStepRecord(ws, record) {
  const steps = ws.progress.steps.filter((r) => r.ref !== record.ref);
  steps.push(record);
  return { ...ws, progress: { ...ws.progress, steps } };
}

export function emptyStopRecord(id) {
  return { id, phases: { hear: false, build: false, change: false, keep: false }, stars: { part: false, full: false, variation: false } };
}
export const getStopRecord = (ws, id) => ws.progress.stops.find((r) => r.id === id) || null;

export function putStopRecord(ws, record) {
  const stops = ws.progress.stops.filter((r) => r.id !== record.id);
  stops.push(record);
  return { ...ws, progress: { ...ws.progress, stops } };
}

// Merge a stop record update without losing earlier phases/stars (OR-combine).
export function mergeStop(ws, id, patch) {
  const cur = getStopRecord(ws, id) || emptyStopRecord(id);
  const next = {
    ...cur,
    phases: { ...cur.phases },
    stars: { ...cur.stars },
  };
  for (const [k, v] of Object.entries(patch.phases || {})) if (v) next.phases[k] = true;
  for (const [k, v] of Object.entries(patch.stars || {})) if (v) next.stars[k] = true;
  if (patch.creation) next.creation = patch.creation;
  return putStopRecord(ws, next);
}

export const getDraft = (ws, key) => (ws.progress.drafts.find((d) => d.lesson === key) || {}).creation || null;

export function putDraft(ws, key, creation) {
  const drafts = ws.progress.drafts.filter((d) => d.lesson !== key);
  if (creation) drafts.push({ lesson: key, creation });
  return { ...ws, progress: { ...ws.progress, drafts } };
}

// "Add creations": incoming creations whose ids collide get new ids, and every
// reference to a re-keyed id inside the incoming set is rewritten consistently.
export function addCreationsFrom(ws, incoming, random = defaultRandom) {
  const existing = new Set(ws.creations.map((c) => c.id));
  const remap = new Map();
  const taken = new Set(existing);
  for (const c of incoming) {
    if (taken.has(c.id)) {
      let id;
      do { id = newCreationId(random); } while (taken.has(id));
      remap.set(c.id, id);
      taken.add(id);
    } else taken.add(c.id);
  }
  const added = incoming.map((c) => {
    const copy = clone(c);
    if (remap.has(c.id)) copy.id = remap.get(c.id);
    if (copy.origin.from && remap.has(copy.origin.from)) copy.origin.from = remap.get(copy.origin.from);
    return copy;
  });
  return { workspace: { ...ws, creations: [...ws.creations, ...added] }, remapped: remap.size, added: added.map((c) => c.id) };
}

const SETTING_LABELS = {
  reducedMotion: 'Reduced motion', leftHanded: 'Left-handed layout', textSize: 'Text size', volume: 'Listening volume', readRate: 'Read-aloud speed', deckAssist: 'Deck timing help',
};

// Exactly what a workspace replacement would change.
export function replacementPreview(current, incoming) {
  const curIds = new Map(current.creations.map((c) => [c.id, c]));
  const inIds = new Map(incoming.creations.map((c) => [c.id, c]));
  const removed = current.creations.filter((c) => !inIds.has(c.id)).map((c) => renderName(c.name));
  const added = incoming.creations.filter((c) => !curIds.has(c.id)).map((c) => renderName(c.name));
  const replaced = incoming.creations
    .filter((c) => curIds.has(c.id) && JSON.stringify(c) !== JSON.stringify(curIds.get(c.id)))
    .map((c) => renderName(c.name));
  const doneBefore = current.progress.steps.filter((r) => r.done).length;
  const doneAfter = incoming.progress.steps.filter((r) => r.done).length;
  const stopsBefore = current.progress.stops.map((s) => s.id).sort();
  const stopsAfter = incoming.progress.stops.map((s) => s.id).sort();
  const settings = Object.keys(SETTING_LABELS)
    .filter((k) => current.settings[k] !== incoming.settings[k])
    .map((k) => ({ key: k, label: SETTING_LABELS[k], from: current.settings[k], to: incoming.settings[k] }));
  return { removed, added, replaced, progress: { doneBefore, doneAfter, stopsBefore, stopsAfter, draftsReplaced: true }, settings };
}

export function withNewCommit(ws, random = defaultRandom) {
  return { ...ws, commit: { seq: ws.commit.seq + 1, id: newCommitId(random) } };
}
