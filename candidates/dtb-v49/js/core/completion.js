// Applying a completed step to the workspace. Pure.
// Completion is recorded here; persistence is reported separately by the save status.
import { keepSource } from './gates.js';
import { putStepRecord, getStepRecord, getStopRecord, mergeStop, putDraft, putCreation, getCreation, allNames } from './workspace.js';
import { asNewCreation, clone } from './model.js';

function saveKept(ws, src, existingId, origin, random) {
  const existing = existingId ? getCreation(ws, existingId) : null;
  if (existing) {
    const updated = { ...clone(src), id: existing.id, name: existing.name, origin: existing.origin, revision: Math.min(1e9, existing.revision + 1) };
    return { ws: putCreation(ws, updated), id: existing.id };
  }
  const fresh = asNewCreation(src, { random, existingNames: allNames(ws), origin });
  return { ws: putCreation(ws, fresh), id: fresh.id };
}

export function applyCompletion(ws, step, work, { random } = {}) {
  let next = ws;
  const isStop = step.ref.startsWith('stop/');
  const prevRecord = isStop ? null : getStepRecord(next, step.ref);
  let stepCreation = prevRecord ? prevRecord.creation : undefined;
  let stars = prevRecord && prevRecord.stars ? { ...prevRecord.stars } : null;
  const stopPatches = {};
  const patchStop = (id, p) => {
    stopPatches[id] = stopPatches[id] || { phases: {}, stars: {} };
    Object.assign(stopPatches[id].phases, p.phases || {});
    Object.assign(stopPatches[id].stars, p.stars || {});
    if (p.creation) stopPatches[id].creation = p.creation;
  };

  for (const block of step.blocks) {
    const st = (work.b && work.b[block.id]) || {};
    if (block.stopPhase && block.type !== 'keep') {
      const [sid, phase] = block.stopPhase.split(':');
      patchStop(sid, { phases: { [phase]: true } });
    }
    if (block.type === 'groove') {
      const gStars = { part: !!st.partStar, full: !!st.full, variation: !!(st.varied && st.variationHeard) };
      if (block.stop === 'bronx') {
        stars = { part: !!((stars && stars.part) || gStars.part), full: !!((stars && stars.full) || gStars.full), variation: !!((stars && stars.variation) || gStars.variation) };
      } else if (block.stop) {
        patchStop(block.stop, { stars: gStars });
      }
      if (block.variationPhase && gStars.variation) {
        const [sid, phase] = block.variationPhase.split(':');
        patchStop(sid, { phases: { [phase]: true } });
      }
      if (block.toDraft && st.creation) next = putDraft(next, step.lesson, st.creation);
    }
    if (block.type === 'keep' && st.keep) {
      const src = keepSource(block, work);
      if (block.stopPhase) {
        const [sid, phase] = block.stopPhase.split(':');
        const prev = getStopRecord(next, sid);
        const r = saveKept(next, src, prev && prev.creation, { kind: 'lesson', step: `stop/${sid}` }, random);
        next = r.ws;
        patchStop(sid, { phases: { [phase]: true }, creation: r.id });
      } else {
        const r = saveKept(next, src, stepCreation, { kind: 'lesson', step: step.ref }, random);
        next = r.ws;
        stepCreation = r.id;
      }
    }
    if (block.type === 'soundcheck' && st.creation) {
      let song = st.creation;
      if (st.sourceId) {
        const lib = getCreation(next, st.sourceId);
        if (lib && JSON.stringify(lib) !== JSON.stringify(song)) {
          song = { ...clone(song), id: lib.id, name: lib.name, origin: lib.origin, revision: Math.min(1e9, lib.revision + 1) };
          next = putCreation(next, song);
        }
      }
      next = putDraft(next, step.lesson, song);
    }
  }

  if (step.work && step.work.toDraft && work.creation) next = putDraft(next, step.lesson, work.creation);

  for (const [sid, p] of Object.entries(stopPatches)) next = mergeStop(next, sid, p);

  if (!isStop) {
    const record = { ref: step.ref, done: true, assisted: !!work.help };
    if (work.help) record.help = work.help;
    if (stepCreation && getCreation(next, stepCreation)) record.creation = stepCreation;
    if (stars) record.stars = stars;
    next = putStepRecord(next, record);
  }
  return next;
}
