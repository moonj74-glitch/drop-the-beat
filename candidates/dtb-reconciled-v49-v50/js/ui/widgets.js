// Editor widgets: undoable document, melody grid, chord-per-bar picker, arrangement list, mixer.
import { h, button, announce } from './dom.js';
import { getPattern, setMelodyCell, barChord, setBarChord, laneMap, getTrack, setTrack, addSection, updateSection, moveSection, removeSection, arrangementBars, ModelError } from '../core/model.js';
import { barTicks, MELODY_ROWS, midiName, PENTATONIC_PCS, CHORD_NAMES } from '../core/music.js';
import { TRACK_IDS, TRACK_LABELS, SECTION_ROLES, ROLE_LABELS, EIGHTH } from '../core/constants.js';
import { TRACK_SOUNDS, SOUNDS } from '../core/sounds.js';
import { onPlayheadWhile } from './player.js';
import { track } from './scope.js';
import { LIMITS } from '../core/limits.js';
import { isSwungTick, heardTick } from '../core/timeline.js';
import { confirmDialog } from './dialogs.js';

// ---- undoable document -------------------------------------------------------------

/**
 * doc wraps a creation that lives somewhere else (library, lesson work, replay copy).
 * apply(fn) runs a pure transform; ModelErrors are announced instead of thrown.
 * Every persisted edit (including mute) is undoable. Solo is not part of the document.
 */
export function createDoc({ get, set, onError }) {
  const undo = [];
  let stamp = 0;
  const listeners = new Set();
  const doc = {
    get,
    stamp: () => stamp,
    canUndo: () => undo.length > 0,
    onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    apply(fn) {
      const before = get();
      let after;
      try {
        after = fn(before);
      } catch (e) {
        if (e instanceof ModelError) {
          announce(e.message);
          if (onError) onError(e.message);
          return false;
        }
        throw e;
      }
      if (!after || after === before) return false;
      undo.push(before);
      if (undo.length > 100) undo.shift();
      stamp++;
      set(after);
      for (const l of listeners) l();
      return true;
    },
    undo() {
      if (!undo.length) return false;
      const prev = undo.pop();
      const cur = get();
      // keep the revision moving forward so stale exports are detected
      set({ ...prev, revision: Math.min(1e9, cur.revision + 1) });
      stamp++;
      for (const l of listeners) l();
      announce('Undone.');
      return true;
    },
  };
  return doc;
}

export const patternLetter = (c, pid) => String.fromCharCode(65 + c.patterns.findIndex((p) => p.id === pid));

// ---- melody grid ------------------------------------------------------------------

export function melodyGrid({ getCreation, apply, getPatternId, stepTicks = EIGHTH, rows = MELODY_ROWS, transportId, hint, label = 'Melody' }) {
  const root = h('div', { class: 'melody-editor' });
  const state = { bar: 0 };
  let playStep = -1;
  const pattern = () => getPattern(getCreation(), getPatternId());

  function render() {
    const active = document.activeElement;
    const key = active && root.contains(active) ? active.dataset.key : null;
    const p = pattern();
    if (state.bar >= p.bars) state.bar = 0;
    const n = Math.floor(barTicks(p.meter) / stepTicks);
    const offset = state.bar * n;
    const map = laneMap(p, 'melody', stepTicks);
    const kids = [];
    if (p.bars > 1) {
      kids.push(h('div', { class: 'bar-tabs', role: 'radiogroup', 'aria-label': 'Bar' },
        Array.from({ length: p.bars }, (_, b) => h('button', {
          type: 'button', role: 'radio', class: 'chip', key: `mbar-${b}`, 'aria-checked': state.bar === b ? 'true' : 'false',
          on: { click: () => { state.bar = b; render(); } },
        }, `Bar ${b + 1}`))));
    }
    const table = h('div', { class: 'melody-grid', role: 'grid', 'aria-label': `${label}: pitch rows, high at the top`, style: { '--steps': String(n) } });
    const sorted = [...rows].sort((a, b) => b - a);
    sorted.forEach((midi, r) => {
      const penta = PENTATONIC_PCS.includes(midi % 12);
      const row = h('div', { class: ['mrow', penta ? 'penta' : ''], role: 'row' },
        h('span', { class: 'mlabel', role: 'rowheader' }, midiName(midi), penta ? h('span', { class: 'penta-dot', 'aria-label': ' (pentatonic)' }, '•') : null));
      for (let i = 0; i < n; i++) {
        const step = offset + i;
        const evs = map.get(step) || [];
        const on = evs.some((e) => e.midi === midi);
        const isHint = hint && hint() && hint().step === step + 1 && hint().midi === midi;
        row.append(h('button', {
          type: 'button', role: 'gridcell', class: ['mcell', on ? 'on' : '', i % 2 === 0 ? 'beat-start' : '', isHint ? 'hint' : '', playStep === step ? 'now' : ''],
          key: `m-${step}-${midi}`, 'data-step': step + 1, 'data-midi': midi,
          tabindex: r === 0 && i === 0 ? '0' : '-1',
          'aria-pressed': on ? 'true' : 'false',
          'aria-label': `${midiName(midi)}, step ${i + 1} of ${n}${p.bars > 1 ? ` in bar ${state.bar + 1}` : ''}, ${on ? 'on' : 'off'}${isHint ? ', hint' : ''}`,
          on: {
            click: () => apply((c) => setMelodyCell(c, getPatternId(), step, stepTicks, midi)),
            keydown: (e) => moveFocus(e, r, i, sorted.length, n),
          },
        }, h('span', { class: 'mark', 'aria-hidden': 'true' }, on ? '●' : '')));
      }
      table.append(row);
    });
    kids.push(table);
    root.replaceChildren(...kids);
    if (key) {
      const el = root.querySelector(`[data-key="${CSS.escape(key)}"]`);
      if (el) el.focus({ preventScroll: true });
    }
  }

  function moveFocus(e, r, i, rowsN, n) {
    const dr = { ArrowUp: -1, ArrowDown: 1 }[e.key] || 0;
    const dc = { ArrowLeft: -1, ArrowRight: 1 }[e.key] || 0;
    if (!dr && !dc) return;
    e.preventDefault();
    const rowsEl = root.querySelectorAll('.mrow');
    const nr = Math.max(0, Math.min(rowsN - 1, r + dr));
    const nc = Math.max(0, Math.min(n - 1, i + dc));
    const target = rowsEl[nr].querySelectorAll('.mcell')[nc];
    root.querySelectorAll('.mcell').forEach((c) => { c.tabIndex = -1; });
    target.tabIndex = 0;
    target.focus();
  }

  track(onPlayheadWhile(root, (pos, sid) => {
    let s = -1;
    if (pos && sid === transportId && pos.timeline) s = Math.floor(heardTick(pos.timeline, pos.t) / stepTicks) % (Math.floor(barTicks(pattern().meter) / stepTicks) * pattern().bars);
    if (s !== playStep) {
      playStep = s;
      root.querySelectorAll('.mcell.now').forEach((c) => c.classList.remove('now'));
      if (s >= 0) root.querySelectorAll(`.mcell[data-step="${s + 1}"]`).forEach((c) => c.classList.add('now'));
    }
  }));

  root.refresh = render;
  render();
  return root;
}

// ---- chords per bar ------------------------------------------------------------------

export function chordBars({ getCreation, apply, getPatternId, palette = CHORD_NAMES, label = 'Chords' }) {
  const root = h('div', { class: 'chord-bars', role: 'group', 'aria-label': label });
  function render() {
    const active = document.activeElement;
    const key = active && root.contains(active) ? active.dataset.key : null;
    const p = getPattern(getCreation(), getPatternId());
    const rows = [];
    for (let b = 0; b < p.bars; b++) {
      const cur = barChord(p, b);
      rows.push(h('div', { class: 'chord-bar' },
        h('span', { class: 'bar-label' }, `Bar ${b + 1}`),
        h('div', { class: 'seg', role: 'radiogroup', 'aria-label': `Chord for bar ${b + 1}` },
          [null, ...palette].map((name) => h('button', {
            type: 'button', role: 'radio', class: 'chip', key: `chord-${b}-${name || 'none'}`, 'data-bar': b + 1, 'data-chord': name || 'none',
            'aria-checked': (!cur.custom && cur.name === name) ? 'true' : 'false',
            on: {
              click: async () => {
                if (cur.custom && !(await confirmDialog({ title: 'Replace custom notes?', body: 'This bar has harmony notes that are not one of these chords. Replace them with this chord?', confirmLabel: 'Replace' }))) return;
                apply((c) => setBarChord(c, getPatternId(), b, name));
              },
            },
          }, name || 'None'))),
        cur.custom ? h('span', { class: 'small muted' }, 'Custom notes (kept unless you choose a chord)') : null));
    }
    root.replaceChildren(...rows);
    if (key) {
      const el = root.querySelector(`[data-key="${CSS.escape(key)}"]`);
      if (el) el.focus({ preventScroll: true });
    }
  }
  root.refresh = render;
  render();
  return root;
}

// ---- arrangement ------------------------------------------------------------------

export function arrangementEditor({ getCreation, apply, random, onPick }) {
  const root = h('div', { class: 'arrangement' });
  function render() {
    const active = document.activeElement;
    const key = active && root.contains(active) ? active.dataset.key : null;
    const c = getCreation();
    const list = h('ol', { class: 'sections' });
    c.sections.forEach((s, i) => {
      const p = getPattern(c, s.pattern);
      list.append(h('li', { class: ['section', `role-${s.role}`] },
        h('span', { class: 'sec-num' }, `${i + 1}.`),
        h('label', { class: 'inline' }, h('span', { class: 'visually-hidden' }, `Section ${i + 1} role`),
          h('select', { key: `role-${s.id}`, on: { change: (e) => apply((x) => updateSection(x, s.id, { role: e.target.value })) } },
            SECTION_ROLES.map((r) => h('option', { value: r, selected: r === s.role }, ROLE_LABELS[r])))),
        h('label', { class: 'inline' }, h('span', { class: 'visually-hidden' }, `Section ${i + 1} pattern`),
          h('select', { key: `pat-${s.id}`, on: { change: (e) => apply((x) => updateSection(x, s.id, { pattern: e.target.value })) } },
            c.patterns.map((pp) => h('option', { value: pp.id, selected: pp.id === s.pattern }, `Pattern ${patternLetter(c, pp.id)} (${pp.meter.num}/${pp.meter.den}, ${pp.bars} bar${pp.bars === 1 ? '' : 's'})`)))),
        h('span', { class: 'repeats', role: 'group', 'aria-label': `Section ${i + 1} repeats` },
          button('−', () => s.repeats > 1 && apply((x) => updateSection(x, s.id, { repeats: s.repeats - 1 })), { class: 'btn tiny', key: `rm-${s.id}`, 'aria-label': `Fewer repeats for section ${i + 1}` }),
          h('span', { class: 'rep' }, `×${s.repeats}`),
          button('+', () => s.repeats < LIMITS.maxRepeats && apply((x) => updateSection(x, s.id, { repeats: s.repeats + 1 })), { class: 'btn tiny', key: `rp-${s.id}`, 'aria-label': `More repeats for section ${i + 1}` })),
        h('span', { class: 'small muted' }, `${p.bars * s.repeats} bar${p.bars * s.repeats === 1 ? '' : 's'}`),
        button('↑', () => apply((x) => moveSection(x, s.id, -1)), { class: 'btn tiny', key: `up-${s.id}`, 'aria-label': `Move section ${i + 1} earlier`, disabled: i === 0 }),
        button('↓', () => apply((x) => moveSection(x, s.id, 1)), { class: 'btn tiny', key: `dn-${s.id}`, 'aria-label': `Move section ${i + 1} later`, disabled: i === c.sections.length - 1 }),
        onPick ? button('Edit pattern', () => onPick(s.pattern), { class: 'btn tiny', key: `ed-${s.id}` }) : null,
        button('Remove', () => apply((x) => removeSection(x, s.id)), { class: 'btn tiny danger', key: `del-${s.id}`, 'aria-label': `Remove section ${i + 1}` })));
    });
    const total = arrangementBars(c);
    root.replaceChildren(
      c.sections.length ? list : h('p', { class: 'muted' }, 'No sections yet. Add one to build a song.'),
      h('div', { class: 'row' },
        h('label', { class: 'inline' }, 'Add a ',
          h('select', { key: 'add-role', id: 'add-role' }, SECTION_ROLES.map((r) => h('option', { value: r }, ROLE_LABELS[r])))),
        h('label', { class: 'inline' }, ' using ',
          h('select', { key: 'add-pat', id: 'add-pat' }, c.patterns.map((pp) => h('option', { value: pp.id }, `Pattern ${patternLetter(c, pp.id)}`)))),
        button('Add section', () => {
          const role = root.querySelector('#add-role').value;
          const pattern = root.querySelector('#add-pat').value;
          apply((x) => addSection(x, { role, pattern, random }).creation);
        }, { class: 'btn small', key: 'add-sec' })),
      h('p', { class: 'small' }, `Total: ${total} bar${total === 1 ? '' : 's'} in ${c.sections.length} section${c.sections.length === 1 ? '' : 's'}.`));
    if (key) {
      const el = root.querySelector(`[data-key="${CSS.escape(key)}"]`);
      if (el) el.focus({ preventScroll: true });
    }
  }
  root.refresh = render;
  render();
  return root;
}

// ---- mixer --------------------------------------------------------------------------

export function mixer({ getCreation, apply, tracks = TRACK_IDS, solo, setSolo, showSound = true }) {
  const root = h('div', { class: 'mixer' });
  function render() {
    const active = document.activeElement;
    const key = active && root.contains(active) ? active.dataset.key : null;
    const c = getCreation();
    const rows = tracks.map((tid) => {
      const t = getTrack(c, tid);
      const soundOpts = TRACK_SOUNDS[tid];
      return h('div', { class: ['mix-row', `lane-${tid}`] },
        h('span', { class: 'mix-name' }, TRACK_LABELS[tid]),
        h('label', { class: 'slider' }, h('span', { class: 'visually-hidden' }, `${TRACK_LABELS[tid]} level`),
          h('input', { type: 'range', min: '0', max: '100', step: '1', value: String(Math.round(t.level * 100)), key: `lvl-${tid}`,
            'aria-valuetext': `${Math.round(t.level * 100)} percent`,
            on: { change: (e) => apply((x) => setTrack(x, tid, { level: Number(e.target.value) / 100 })) } })),
        h('label', { class: 'slider pan' }, h('span', { class: 'visually-hidden' }, `${TRACK_LABELS[tid]} pan`),
          h('input', { type: 'range', min: '-100', max: '100', step: '5', value: String(Math.round(t.pan * 100)), key: `pan-${tid}`,
            'aria-valuetext': t.pan === 0 ? 'center' : `${Math.abs(Math.round(t.pan * 100))} percent ${t.pan < 0 ? 'left' : 'right'}`,
            on: { change: (e) => apply((x) => setTrack(x, tid, { pan: Number(e.target.value) / 100 })) } })),
        h('button', { type: 'button', class: ['chip', t.mute ? 'active' : ''], key: `mute-${tid}`, 'aria-pressed': t.mute ? 'true' : 'false',
          on: { click: () => apply((x) => setTrack(x, tid, { mute: !t.mute })) } }, t.mute ? 'Muted' : 'Mute'),
        setSolo ? h('button', { type: 'button', class: ['chip', solo() === tid ? 'active' : ''], key: `solo-${tid}`, 'aria-pressed': solo() === tid ? 'true' : 'false',
          title: 'Solo is a listening aid. It is not saved.',
          on: { click: () => { setSolo(solo() === tid ? null : tid); render(); } } }, solo() === tid ? 'Solo on' : 'Solo') : null,
        showSound && soundOpts.length > 1 ? h('label', { class: 'inline' }, h('span', { class: 'visually-hidden' }, `${TRACK_LABELS[tid]} sound`),
          h('select', { key: `snd-${tid}`, on: { change: (e) => apply((x) => setTrack(x, tid, { sound: e.target.value })) } },
            soundOpts.map((sid) => h('option', { value: sid, selected: t.sound === sid }, SOUNDS[sid].label)))) : null,
        tid === 'kick' ? h('label', { class: 'slider' }, h('span', { class: 'small' }, 'Kick length'),
          h('input', { type: 'range', min: '8', max: '150', step: '1', key: 'kick-decay',
            value: String(Math.round(((t.params && t.params.decay) || SOUNDS[t.sound].params.decay.def) * 100)),
            'aria-valuetext': `${(((t.params && t.params.decay) || SOUNDS[t.sound].params.decay.def)).toFixed(2)} seconds`,
            on: { change: (e) => apply((x) => setTrack(x, 'kick', { params: { decay: Number(e.target.value) / 100 } })) } })) : null);
    });
    root.replaceChildren(h('p', { class: 'small muted' }, 'Mute is saved with the creation. Solo is only a listening aid and is never saved.'), ...rows);
    if (key) {
      const el = root.querySelector(`[data-key="${CSS.escape(key)}"]`);
      if (el) el.focus({ preventScroll: true });
    }
  }
  root.refresh = render;
  render();
  return root;
}

export function tempoSwing({ getCreation, apply, setTempo, setSwing }) {
  const root = h('div', { class: 'tempo-swing row' });
  function render() {
    const c = getCreation();
    const active = document.activeElement;
    const key = active && root.contains(active) ? active.dataset.key : null;
    root.replaceChildren(
      h('label', { class: 'slider' }, h('span', null, `Tempo ${c.tempo} BPM`),
        // the usual 60-180 range stretches to fit a saved or imported tempo outside it (the save format allows
        // 40-240), so the slider never snaps it (review C6)
        h('input', { type: 'range', min: String(Math.min(60, c.tempo)), max: String(Math.max(180, c.tempo)), step: '1', value: String(c.tempo), key: 'tempo',
          'aria-valuetext': `${c.tempo} beats per minute`, on: { change: (e) => apply((x) => setTempo(x, Number(e.target.value))) } })),
      h('label', { class: 'slider' }, h('span', null, `Swing ${c.swing}%`),
        h('input', { type: 'range', min: '50', max: '75', step: '1', value: String(c.swing), key: 'swing',
          'aria-valuetext': `${c.swing} percent`, on: { change: (e) => apply((x) => setSwing(x, Number(e.target.value))) } })));
    // Swing only moves notes on the in-between sixteenths; say so when it is up but has nothing to move.
    if (c.swing > 50 && !c.patterns.some((p) => p.events.some((e) => isSwungTick(e.on)))) {
      root.append(h('p', { class: 'small muted swing-hint', 'data-swing-hint': '' }, 'Swing moves only the in-between sixteenths (steps 2, 4, 6 …). Put a note on one of them to hear the bounce.'));
    }
    if (key) {
      const el = root.querySelector(`[data-key="${CSS.escape(key)}"]`);
      if (el) el.focus({ preventScroll: true });
    }
  }
  root.refresh = render;
  render();
  return root;
}
