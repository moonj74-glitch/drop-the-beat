// Lesson gates. Pure: evaluated again every time Continue is activated.
import { runCheck } from './checks.js';
import { getPattern } from './model.js';
import { laneCells } from './scoring.js';
import { SIXTEENTH, DRUM_TRACKS } from './constants.js';

const OK = Object.freeze({ ok: true, message: '' });
const no = (message) => ({ ok: false, message });

export const bs = (work, block) => (work.b && work.b[block.id]) || {};
export const workHeard = (work) => work.heardStamp === work.stamp;

export function blockStatus(block, work) {
  const st = bs(work, block);
  switch (block.type) {
    case 'text':
    case 'mentor':
    case 'bow':
    case 'note':
      return OK;
    case 'example':
    case 'card':
      return !block.required || st.heard ? OK : no(`Play “${block.label || block.title}” first.`);
    case 'quiz':
      if (st.correct) return OK;
      return no(st.choice ? `Not quite yet: “${block.prompt}” Listen again and try another answer.` : `Answer: “${block.prompt}”`);
    case 'keys':
      return st.done ? OK : no(`Find all ${block.prompts.length} notes on the keyboard (${st.index || 0} done).`);
    case 'triads':
      return block.chords.every((ch) => st.built && st.built[ch]) ? OK : no(`Build every chord: ${block.chords.filter((ch) => !(st.built && st.built[ch])).join(', ')} still to go.`);
    case 'grid':
    case 'melody':
    case 'chords':
    case 'arrange':
    case 'editor':
    case 'song': {
      const r = runCheck(block.check, work.creation, { baseCells: work.baseCells });
      if (!r.ok) return r;
      if (block.listen && !(workHeard(work) && (!block.listenScope || work.heardScope === block.listenScope))) return no(block.listenScope === 'arrangement'
        ? 'Play the whole arrangement once after your last change.'
        : 'Play it and listen to one full loop after your last change.');
      return OK;
    }
    case 'echo': {
      if (!st.creation) return no('Rebuild the phrase.');
      const r = runCheck({ kind: 'melodyExact', target: block.target }, st.creation);
      return r.ok ? OK : no(`Echo: ${r.message}`);
    }
    case 'groove':
      if (!st.full) return no(`Finish the Groove Match (${(st.layer || 0)} of ${block.layers.length} layers locked in).`);
      if (block.variation && !(st.varied && st.variationHeard)) return no('Make a change of your own, then listen to a full loop of it.');
      return OK;
    case 'deck':
      return (st.extensions || 0) >= block.extensions ? OK : no(`Extend the break ${block.extensions} times (${st.extensions || 0} so far).`);
    case 'kicklab': {
      const s = st.short || {};
      const l = st.long || {};
      if (!(s.heard && s.decay <= 0.2)) return no('Make a short kick (0.20 seconds or less) and listen to it.');
      if (!(l.heard && l.decay >= 0.6)) return no('Make a long kick (0.60 seconds or more) and listen to it.');
      return OK;
    }
    case 'keep': {
      const src = keepSource(block, work);
      const r = runCheck(block.check, src);
      if (!r.ok) return r;
      return st.keep ? OK : no(`Tap “${block.label}” to keep it in your library.`);
    }
    case 'soundcheck': {
      if (!st.creation) return no('Choose the song you will perform.');
      return runCheck({ kind: 'soundcheck' }, st.creation);
    }
    case 'perform':
      return st.done ? OK : no('Perform the song (live, assisted, or as a visual run-through).');
    default:
      throw new Error(`Unknown block type ${block.type}`);
  }
}

export function keepSource(block, work) {
  if (block.source && block.source.startsWith('block:')) {
    const id = block.source.slice(6);
    return (work.b[id] || {}).creation || null;
  }
  return work.creation;
}

export function evaluateStep(step, work) {
  for (const block of step.blocks) {
    const r = blockStatus(block, work);
    if (!r.ok) return { ok: false, blockId: block.id, message: r.message };
  }
  return { ok: true };
}

// Drum cells of the main pattern, used as the base for "deliberate variation" checks.
export function drumCells(c, tracks = DRUM_TRACKS) {
  const p = getPattern(c, c.main);
  const out = [];
  for (const t of tracks) for (const cell of laneCells(p, t, SIXTEENTH)) out.push(`${t}:${cell}`);
  return out;
}

export function newWork(creation = null) {
  return { creation, stamp: 0, heardStamp: -1, b: {}, help: null, baseCells: creation ? drumCells(creation) : null };
}
