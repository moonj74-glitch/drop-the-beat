// Beat bridge (section L part 5): connects a beat-machine beat to the arrangement and
// live-stage flow. Pure: no DOM, audio or storage access.
//
// Project terms (README): bringing a beat into a song ALWAYS makes a new copy and never
// changes the original beat ("Bring in a beat … The beat itself stays as it is"), and the
// live-stage performance view (js/ui/special.js performBlock) needs a creation with at
// least one section. The bridge therefore wraps the beat's main pattern as ONE section
// (role 'verse', played 2 times — the same shape Free Create's "New song" uses in
// js/ui/views/create.js) on a NEW copy tagged ext.bridge, so the copy can flow into the
// full editor's arrangement, the whole-arrangement export and the festival live stage.
import { ROLE_LABELS } from './constants.js';
import { addSection, asNewCreation, arrangementTicks, getPattern } from './model.js';
import { patternTicks } from './music.js';
import { LIMITS } from './limits.js';
import { validateExt } from './schema.js';
import { arrangementStages } from './arrangement.js';

export const BRIDGE_EXT_VERSION = 1;
export const BRIDGE_ROLE = 'verse';
export const BRIDGE_REPEATS = 2;

// Fail-closed readiness: every reason a bridge cannot be made, as a stable code the UI
// maps to its own (DRAFT) wording. Never throws.
export function bridgeReadiness(c) {
  if (!c || typeof c !== 'object') return { ok: false, code: 'no-beat' };
  const main = getPattern(c, c.main);
  if (!main) return { ok: false, code: 'no-pattern' };
  if (!Array.isArray(main.events) || !main.events.length) return { ok: false, code: 'empty-beat' };
  if (!Array.isArray(c.sections)) return { ok: false, code: 'no-pattern' };
  if (c.sections.length >= LIMITS.maxSections) return { ok: false, code: 'too-many-sections' };
  if (arrangementTicks(c) + patternTicks(main) * BRIDGE_REPEATS > LIMITS.maxArrangementTicks) {
    return { ok: false, code: 'too-long' };
  }
  return { ok: true, code: null };
}

// What the bridge would make, without creating anything: used for the dialog preview.
export function bridgePreview(c) {
  const ready = bridgeReadiness(c);
  if (!ready.ok) return { ok: false, code: ready.code };
  const main = getPattern(c, c.main);
  return {
    ok: true,
    code: null,
    role: BRIDGE_ROLE,
    roleLabel: ROLE_LABELS[BRIDGE_ROLE] || BRIDGE_ROLE,
    repeats: BRIDGE_REPEATS,
    patternBars: main.bars,
    bars: main.bars * BRIDGE_REPEATS,
  };
}

/**
 * Make the bridged copy. The original creation is never mutated (asNewCreation clones).
 * @returns {{ok:true, creation:object, sectionId:string, stages:Array}
 *   | {ok:false, code:string}} fail-closed: on any model error nothing is produced.
 */
export function bridgeBeat(c, { random, existingNames = [] } = {}) {
  const ready = bridgeReadiness(c);
  if (!ready.ok) return { ok: false, code: ready.code };
  let copy;
  try {
    copy = asNewCreation(c, { random, existingNames, origin: { kind: 'remix', from: c.id } });
    copy.ext = { ...(copy.ext || {}), bridge: { v: BRIDGE_EXT_VERSION, from: 'machine', source: c.id } };
    // Save compatibility, fail-closed: if the tag would push ext past its allowance,
    // produce nothing rather than a copy the save system would refuse.
    validateExt(copy.ext);
    const r = addSection(copy, { pattern: copy.main, role: BRIDGE_ROLE, repeats: BRIDGE_REPEATS, random });
    copy = r.creation;
  } catch {
    return { ok: false, code: 'model-error' };
  }
  return {
    ok: true,
    creation: copy,
    sectionId: copy.sections[copy.sections.length - 1].id,
    stages: arrangementStages(copy),
  };
}
