// Layered Groove Match: rebuild a target one part at a time (occupied-cell IoU scoring),
// with free hints and replays, then an optional deliberate variation followed by listening.
import { h, button, announce, add } from './dom.js';
import { exampleButton, transport, audioProblemNote } from './player.js';
import { stepGrid } from './grid.js';
import { createDoc } from './widgets.js';
import { buildCreation } from '../core/build.js';
import { getPattern } from '../core/model.js';
import { laneCells, stepsToCells, compareCells, feedbackText, hintFor, cellDifference } from '../core/scoring.js';
import { drumCells } from '../core/gates.js';
import { stage } from './stage.js';
import { SIXTEENTH, DRUM_TRACKS, TRACK_LABELS } from '../core/constants.js';

export function grooveBlock(block, ctx, s) {
  const n = block.layers.length;
  if (!s.creation) s.creation = buildCreation({ tempo: block.tempo, sounds: block.sounds || {} }, { random: ctx.random, existingNames: [] });
  if (s.layer === undefined) s.layer = 0;
  s.stamp = s.stamp || 0;
  let hint = null;

  const doc = createDoc({ get: () => s.creation, set: (c) => { s.creation = c; s.stamp++; hint = null; } });
  const targetFor = (upto) => buildCreation({
    tempo: block.tempo, sounds: block.sounds || {},
    lanes: Object.fromEntries(block.layers.slice(0, upto).map((l) => [l.track, l.steps])),
  }, { seed: `groove/${ctx.step.ref}/${block.id}/${upto}` });

  const wrap = h('div', { class: 'block groove', 'data-groove': block.id });
  const layerList = h('ol', { class: 'layers' });
  const stars = h('p', { class: 'stars', 'aria-live': 'polite' });
  const fb = h('p', { class: 'feedback', 'aria-live': 'polite' });
  const targetBtnWrap = h('span');
  const tr = transport({
    label: 'Play my groove',
    getCreation: () => s.creation,
    getPatternId: () => s.creation.main,
    editStamp: () => s.stamp,
    onHeard: () => {
      if (s.full && s.varied && !s.variationHeard) {
        s.variationHeard = true;
        announce('Variation heard. Star earned!');
        render();
        ctx.changed();
      }
    },
  });
  wrap.addEventListener('audiofail', () => {
    if (!wrap.querySelector('.note.warn')) wrap.append(audioProblemNote(() => { ctx.work.help = ctx.work.help || 'visual'; if (s.full && s.varied) s.variationHeard = true; render(); ctx.changed(); }));
  });
  const gridWrap = h('div');
  let grid = null;

  function lanes() {
    if (s.full && block.variation) {
      const tracks = [...new Set([...block.layers.map((l) => l.track), ...DRUM_TRACKS])];
      return tracks.map((t) => ({ track: t, kind: 'drum' }));
    }
    const shown = block.layers.slice(0, Math.min(s.layer + 1, n));
    return shown.map((l, i) => ({ track: l.track, kind: 'drum', editable: !s.full && i === s.layer }));
  }

  function buildGrid() {
    grid = stepGrid({
      getCreation: () => s.creation, apply: doc.apply, getPatternId: () => s.creation.main, lanes: lanes(),
      stepTicks: SIXTEENTH, transportId: tr._id, percSelect: false, get hint() { return hint; }, // read at each drawing, so it goes once the step is fixed
    });
    if (!s.full) { grid.state.part = block.layers[s.layer].track; grid.refresh(); }
    gridWrap.replaceChildren(grid);
  }

  function evaluate() {
    const p = getPattern(s.creation, s.creation.main);
    // Undo can take a hit out of a layer that is already locked: go back to that layer, so it can be put in again.
    if (!s.full || !block.variation) {
      const broken = block.layers.slice(0, s.full ? n : s.layer).findIndex((l) => !compareCells(stepsToCells(l.steps), laneCells(p, l.track, SIXTEENTH)).exact);
      if (broken >= 0) { s.layer = broken; s.full = false; buildGrid(); }
    }
    if (!s.full) {
      const L = block.layers[s.layer];
      const cmp = compareCells(stepsToCells(L.steps), laneCells(p, L.track, SIXTEENTH));
      if (cmp.exact) {
        if (s.layer === 0) s.partStar = true;
        s.layer++;
        if (s.layer >= n) {
          s.full = true;
          s.baseCells = drumCells(s.creation);
          fb.textContent = block.variation ? 'Full groove matched! Now change something of your own and listen to it.' : 'Full groove matched!';
          announce('Full groove matched!');
        } else {
          fb.textContent = `${L.label} locked in! Next: ${block.layers[s.layer].label}.`;
          announce(`${L.label} locked in.`);
        }
        buildGrid();
      } else {
        fb.textContent = `${L.label}: ${feedbackText(cmp)}`;
        grid.refresh();
      }
    } else if (block.variation) {
      const d = cellDifference(new Set(s.baseCells || []), new Set(drumCells(s.creation)));
      const was = s.varied;
      s.varied = d >= 1;
      if (s.varied) s.variationHeard = false; // must listen after the latest change
      fb.textContent = s.varied ? `You changed ${d} step${d === 1 ? '' : 's'}. Play a full loop to hear your version.` : 'This matches the original groove. Change at least one step.';
      if (was !== s.varied) buildGrid(); else grid.refresh();
    } else grid.refresh();
    render();
    ctx.changed();
  }
  doc.onChange(evaluate);

  function render() {
    layerList.replaceChildren(...block.layers.map((l, i) => h('li', { class: i < s.layer || s.full ? 'done' : i === s.layer ? 'current' : 'locked' },
      `${l.label}`, i < s.layer || s.full ? ' ✓' : i === s.layer ? ' ← now' : ' (later)')));
    const upto = s.full ? n : s.layer + 1;
    targetBtnWrap.replaceChildren(exampleButton({ label: s.full ? 'Hear the full target' : `Hear the target (${upto} layer${upto === 1 ? '' : 's'})`, getCreation: () => targetFor(upto), loops: 2, key: `tgt-${block.id}-${upto}` }));
    const st = (on, label) => h('span', { class: ['star', on ? 'on' : ''], role: 'img', 'aria-label': `${label}: ${on ? 'earned' : 'not yet'}` }, on ? '★' : '☆', ' ', label);
    const starItems = [st(!!s.partStar, 'First layer'), st(!!s.full, 'Full groove')];
    if (block.variation) starItems.push(st(!!(s.varied && s.variationHeard), 'Your variation'));
    stars.replaceChildren(...starItems);
  }

  const hintBtn = button('Hint (free)', () => {
    if (s.full) { fb.textContent = block.variation ? 'Any change counts — add, move or remove a hit, then listen.' : 'All layers matched.'; return; }
    const L = block.layers[s.layer];
    const hn = hintFor(stepsToCells(L.steps), laneCells(getPattern(s.creation, s.creation.main), L.track, SIXTEENTH));
    if (!hn) return;
    hint = { track: L.track, step: parseInt(hn.cell, 10) };
    fb.textContent = hn.kind === 'missing' ? `Hint: ${TRACK_LABELS[L.track]} needs a hit on step ${hint.step} (highlighted).` : `Hint: the hit on step ${hint.step} is extra (highlighted).`;
    buildGrid();
  }, { class: 'btn small', key: `ghint-${block.id}` });

  add(wrap,
    h('h3', null, block.stop === 'chicago' ? 'Groove Match: Chicago house' : block.stop === 'havana' ? 'Groove Match: clave' : 'Groove Match'),
    block.note ? h('p', { class: 'small muted readable' }, block.note) : null,
    stage(),
    layerList,
    h('div', { class: 'toolbar' }, targetBtnWrap, tr, hintBtn, button('Undo', () => doc.undo(), { class: 'btn small', key: `gundo-${block.id}` })),
    gridWrap, fb, stars);
  buildGrid();
  render();
  if (!fb.textContent) fb.textContent = s.full ? 'Groove matched.' : `Start with: ${block.layers[s.layer].label}. Listen to the target, then tap steps.`;
  return wrap;
}
