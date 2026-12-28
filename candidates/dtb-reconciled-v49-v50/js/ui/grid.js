// Step-grid editor: drum lanes, bass (separate Place Notes / Set Pitch modes) and chord stabs.
// Phones show one selected part at a time; wider screens show every lane.
import { h } from './dom.js';
import { TRACK_LABELS, DRUM_TRACKS } from '../core/constants.js';
import { getPattern, laneMap, toggleStep, setStepPitch, setVelocity, toggleChordStep, setChordAt, harmonyAt, getTrack, setTrack } from '../core/model.js';
import { barTicks } from '../core/music.js';
import { midiName, BASS_PENTATONIC, CHORD_NAMES, recognizeChord } from '../core/music.js';
import { TRACK_SOUNDS, SOUNDS } from '../core/sounds.js';
import { onPlayheadWhile } from './player.js';
import { heardTick } from '../core/timeline.js';
import { track } from './scope.js';

const VEL_LEVELS = [{ v: 120, label: 'loud' }, { v: 85, label: 'medium' }, { v: 45, label: 'soft' }];
export const velLabel = (v) => (v >= 103 ? 'loud' : v >= 65 ? 'medium' : 'soft');

/**
 * opts: {
 *   getCreation, apply(fn) → applies a creation transform (undoable edit),
 *   getPatternId, lanes: [{ track, kind: 'drum'|'bass'|'chord', editable?: true }],
 *   stepTicks, bassPitches, chordPalette, velocity: false, percSelect: true,
 *   transportId (for the playhead), label, hint: { track, cell } (highlight), barSelect: true
 * }
 */
export function stepGrid(opts) {
  const root = h('div', { class: 'grid-editor' });
  const state = {
    part: opts.lanes[0].track,
    bar: 0,
    bassMode: 'place',
    bassBrush: (opts.bassPitches || BASS_PENTATONIC)[0],
    bassSelected: null,
    chordBrush: (opts.chordPalette || CHORD_NAMES)[0],
    chordMode: 'place',
    chordSelected: null,
    velMode: 'place',
  };
  let playStep = -1;
  let playBar = -1;

  const pattern = () => getPattern(opts.getCreation(), opts.getPatternId());
  const stepsPerBar = () => Math.floor(barTicks(pattern().meter) / opts.stepTicks);
  const beatEvery = () => Math.max(1, Math.round(96 / opts.stepTicks) * (pattern().meter.den === 8 ? 0.5 : 1)) || 1;

  function render() {
    const active = document.activeElement;
    const key = active && root.contains(active) ? active.dataset.key : null;
    root.replaceChildren(build());
    if (key) {
      const el = root.querySelector(`[data-key="${CSS.escape(key)}"]`);
      if (el) el.focus({ preventScroll: true });
    }
  }

  // CSS keeps the focused row alive until the compact layout adopts it.
  if (opts.lanes.length > 1) {
    const compact = matchMedia('(max-width: 760px)');
    const onCompact = () => {
      const cell = root.querySelector('.lane:not(.selected) .cell:focus');
      if (!compact.matches || !cell) return;
      state.part = cell.dataset.track;
      render();
      const target = root.querySelector('.cell:focus');
      if (!target) return;
      for (const c of target.closest('.lane').querySelectorAll('.cell'))
        c.tabIndex = c === target ? 0 : -1;
      target.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    };
    compact.addEventListener('change', onCompact);
    track(() => compact.removeEventListener('change', onCompact));
  }

  function build() {
    const p = pattern();
    const frag = document.createDocumentFragment();
    const picker = h('div', { class: 'part-picker', role: 'radiogroup', 'aria-label': 'Part to edit' },
      opts.lanes.map((ln) => h('button', {
        type: 'button', role: 'radio', class: ['chip', `lane-${ln.track}`], key: `pick-${ln.track}`,
        'aria-checked': state.part === ln.track ? 'true' : 'false',
        on: { click: () => { state.part = ln.track; render(); } },
      }, opts.chordLabel && ln.kind === 'chord' ? opts.chordLabel : TRACK_LABELS[ln.track])));
    frag.append(picker);
    // on a narrow phone only the picked sound's row shows (app.css): say so, or the other rows look missing
    if (opts.lanes.length > 1) frag.append(h('p', { class: 'small muted part-hint', 'data-part-hint': '' }, 'You see one sound at a time. Pick another sound above to see its row.'));
    if (p.bars > 1 && opts.barSelect !== false) {
      frag.append(h('div', { class: 'bar-tabs', role: 'radiogroup', 'aria-label': 'Bar' },
        Array.from({ length: p.bars }, (_, b) => h('button', {
          type: 'button', role: 'radio', class: 'chip', key: `bar-${b}`, 'aria-checked': state.bar === b ? 'true' : 'false',
          on: { click: () => { state.bar = b; render(); } },
        }, `Bar ${b + 1}`))));
    }
    if (state.bar >= p.bars) state.bar = 0;
    const lanesWrap = h('div', { class: 'lanes', 'data-compact': opts.lanes.length > 1 ? 'yes' : 'no' });
    for (const ln of opts.lanes) lanesWrap.append(laneRow(ln, p));
    frag.append(lanesWrap);
    return frag;
  }

  function laneControls(ln) {
    if (ln.kind === 'bass' && ln.editable !== false) {
      const pitches = opts.bassPitches || BASS_PENTATONIC;
      return h('div', { class: 'lane-tools' },
        h('div', { class: 'seg', role: 'radiogroup', 'aria-label': 'Bass mode' },
          ['place', 'pitch'].map((m) => h('button', {
            type: 'button', role: 'radio', class: 'chip', key: `bassmode-${m}`, 'aria-checked': state.bassMode === m ? 'true' : 'false',
            on: { click: () => { state.bassMode = m; render(); } },
          }, m === 'place' ? 'Place notes' : 'Set pitch'))),
        h('p', { class: 'small muted' }, state.bassMode === 'place'
          ? 'Tap a step to add or remove a bass note. New notes use the pitch chosen below.'
          : state.bassSelected === null ? 'Tap a bass note to select it, then choose its pitch. Notes are never removed in this mode.'
            : `Step ${state.bassSelected + 1} selected — choose its pitch.`),
        h('div', { class: 'pitch-row', role: 'radiogroup', 'aria-label': 'Bass pitch' },
          pitches.map((m) => h('button', {
            type: 'button', role: 'radio', class: 'chip pitch', key: `bp-${m}`, 'data-pitch': m,
            'aria-checked': selectedBassPitch() === m ? 'true' : 'false',
            on: { click: () => chooseBassPitch(m) },
          }, midiName(m)))),
        h('p', { class: 'tiny muted' }, 'These notes come from the C major pentatonic scale, which often sits well together — but trust your ears.'));
    }
    if (ln.kind === 'chord' && ln.editable !== false) {
      const pal = opts.chordPalette || CHORD_NAMES;
      return h('div', { class: 'lane-tools' },
        h('div', { class: 'seg', role: 'radiogroup', 'aria-label': 'Chord mode' },
          ['place', 'set'].map((m) => h('button', {
            type: 'button', role: 'radio', class: 'chip', key: `chordmode-${m}`, 'aria-checked': state.chordMode === m ? 'true' : 'false',
            on: { click: () => { state.chordMode = m; render(); } },
          }, m === 'place' ? 'Place chords' : 'Change chord'))),
        h('div', { class: 'pitch-row', role: 'radiogroup', 'aria-label': 'Chord' },
          pal.map((name) => h('button', {
            type: 'button', role: 'radio', class: 'chip pitch', key: `cb-${name}`,
            'aria-checked': state.chordBrush === name ? 'true' : 'false',
            on: { click: () => chooseChord(name) },
          }, name))));
    }
    if (ln.kind === 'drum' && ln.track === 'perc' && opts.percSelect !== false && ln.editable !== false) {
      const t = getTrack(opts.getCreation(), 'perc');
      return h('div', { class: 'lane-tools' },
        h('label', { class: 'inline' }, 'Percussion sound ',
          h('select', {
            key: 'perc-sound',
            on: { change: (e) => opts.apply((c) => setTrack(c, 'perc', { sound: e.target.value })) },
          }, TRACK_SOUNDS.perc.map((sid) => h('option', { value: sid, selected: t.sound === sid }, SOUNDS[sid].label)))));
    }
    if (opts.velocity && ln.kind === 'drum' && ln.editable !== false) {
      return h('div', { class: 'lane-tools' },
        h('div', { class: 'seg', role: 'radiogroup', 'aria-label': 'Tap mode' },
          [['place', 'Add / remove hits'], ['vel', 'Change loudness']].map(([m, label]) => h('button', {
            type: 'button', role: 'radio', class: 'chip', key: `velmode-${m}`, 'aria-checked': state.velMode === m ? 'true' : 'false',
            on: { click: () => { state.velMode = m; render(); } },
          }, label))),
        h('p', { class: 'small muted' }, state.velMode === 'vel' ? 'Tap a hit to cycle loud → medium → soft.' : 'Tap to add or remove hits.'));
    }
    return null;
  }

  function selectedBassPitch() {
    if (state.bassMode === 'pitch' && state.bassSelected !== null) {
      const evs = laneMap(pattern(), 'bass', opts.stepTicks).get(state.bassSelected + state.bar * stepsPerBar());
      if (evs && evs.length) return evs[0].midi;
    }
    return state.bassBrush;
  }

  function chooseBassPitch(m) {
    state.bassBrush = m;
    if (state.bassMode === 'pitch' && state.bassSelected !== null) {
      const step = state.bassSelected + state.bar * stepsPerBar();
      opts.apply((c) => setStepPitch(c, opts.getPatternId(), 'bass', step, opts.stepTicks, m));
    }
    render();
  }

  function chooseChord(name) {
    state.chordBrush = name;
    if (state.chordMode === 'set' && state.chordSelected !== null) {
      const on = (state.chordSelected + state.bar * stepsPerBar()) * opts.stepTicks;
      if (harmonyAt(pattern(), on).length) opts.apply((c) => setChordAt(c, opts.getPatternId(), on, opts.stepTicks, name));
    }
    render();
  }

  function laneRow(ln, p) {
    const n = stepsPerBar();
    const offset = state.bar * n;
    const map = laneMap(p, ln.kind === 'chord' ? 'harmony' : ln.track, opts.stepTicks);
    const editable = ln.editable !== false;
    const label = ln.kind === 'chord' ? (opts.chordLabel || 'Chords') : TRACK_LABELS[ln.track];
    const tr = getTrack(opts.getCreation(), ln.track === 'chord' ? 'harmony' : ln.track);
    const cells = [];
    const beat = beatEvery();
    for (let i = 0; i < n; i++) {
      const step = offset + i;
      const evs = map.get(step) || [];
      const on = evs.length > 0;
      let text = '';
      let desc = on ? 'on' : 'off';
      if (ln.kind === 'bass' && on) { text = midiName(evs[0].midi); desc = midiName(evs[0].midi); }
      if (ln.kind === 'chord' && on) { const nm = recognizeChord(evs.map((e) => e.midi)); text = nm || '♪'; desc = nm ? `${nm} chord` : 'custom chord'; }
      if (opts.velocity && on && ln.kind === 'drum') { text = velLabel(evs[0].vel)[0].toUpperCase(); desc = `on, ${velLabel(evs[0].vel)}`; }
      const selected = (ln.kind === 'bass' && state.bassMode === 'pitch' && state.bassSelected === i) || (ln.kind === 'chord' && state.chordMode === 'set' && state.chordSelected === i);
      const isHint = opts.hint && opts.hint.track === ln.track && opts.hint.step === step + 1;
      const beatNo = Math.floor(i / beat) + 1;
      const cls = ['cell', on ? 'on' : '', i % beat === 0 ? 'beat-start' : '', selected ? 'selected' : '', isHint ? 'hint' : '',
        playBar === state.bar && playStep === i ? 'now' : '', opts.velocity && on ? `vel-${velLabel(evs[0].vel)}` : ''];
      cells.push(h('button', {
        type: 'button',
        class: cls,
        key: `cell-${ln.track}-${step}`,
        'data-track': ln.track, 'data-step': step + 1,
        tabindex: i === 0 ? '0' : '-1',
        'aria-pressed': on ? 'true' : 'false',
        'aria-label': `${label}, step ${i + 1} of ${n}${p.bars > 1 ? ` in bar ${state.bar + 1}` : ''} (beat ${beatNo}), ${desc}${selected ? ', selected' : ''}${isHint ? ', hint' : ''}`,
        'aria-disabled': editable ? null : 'true',
        on: {
          click: () => editable && cellClick(ln, step, i, on),
          keydown: (e) => cellKey(e, ln, i, n),
        },
      }, h('span', { class: 'mark', 'aria-hidden': 'true' }, on ? (text || '●') : ''), isHint ? h('span', { class: 'hint-flag', 'aria-hidden': 'true' }, '?') : null));
    }
    return h('div', { class: ['lane', `lane-${ln.track}`, state.part === ln.track ? 'selected' : '', editable ? '' : 'locked'], 'data-lane': ln.track },
      h('div', { class: 'lane-head' },
        h('span', { class: 'lane-name' }, label, editable ? '' : ' (listen only)', tr && tr.mute ? ' — muted' : ''),
        state.part === ln.track ? laneControls(ln) : null),
      h('div', { class: 'cells', role: 'group', 'aria-label': `${label} steps`, style: { '--steps': String(n), '--cols-mid': String(n > 8 ? n / 2 : n), '--cols-narrow': String(n % 4 === 0 && n > 8 ? 4 : n > 8 ? n / 2 : n) } }, cells));
  }

  function cellClick(ln, step, i, on) {
    state.part = ln.track;
    const pid = opts.getPatternId();
    if (ln.kind === 'bass') {
      if (state.bassMode === 'pitch') {
        if (on) state.bassSelected = i;
        render();
        return;
      }
      opts.apply((c) => toggleStep(c, pid, 'bass', step, opts.stepTicks, { midi: state.bassBrush }));
      return;
    }
    if (ln.kind === 'chord') {
      if (state.chordMode === 'set') {
        if (on) state.chordSelected = i;
        render();
        return;
      }
      opts.apply((c) => toggleChordStep(c, pid, step, opts.stepTicks, state.chordBrush));
      return;
    }
    if (opts.velocity && state.velMode === 'vel') {
      if (!on) return;
      const cur = laneMap(pattern(), ln.track, opts.stepTicks).get(step)[0].vel;
      const idx = VEL_LEVELS.findIndex((l) => l.label === velLabel(cur));
      const next = VEL_LEVELS[(idx + 1) % VEL_LEVELS.length].v;
      opts.apply((c) => setVelocity(c, pid, ln.track, step, opts.stepTicks, next));
      return;
    }
    opts.apply((c) => toggleStep(c, pid, ln.track, step, opts.stepTicks, { vel: opts.velocity ? 120 : 100 }));
  }

  function cellKey(e, ln, i, n) {
    const lanes = [...root.querySelectorAll('.lane')].filter((l) => getComputedStyle(l).display !== 'none');
    const laneEl = e.currentTarget.closest('.lane');
    const cellsOf = (l) => [...l.querySelectorAll('.cell')];
    let target = null;
    if (e.key === 'ArrowRight') target = cellsOf(laneEl)[Math.min(n - 1, i + 1)];
    else if (e.key === 'ArrowLeft') target = cellsOf(laneEl)[Math.max(0, i - 1)];
    else if (e.key === 'Home') target = cellsOf(laneEl)[0];
    else if (e.key === 'End') target = cellsOf(laneEl)[n - 1];
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      const li = lanes.indexOf(laneEl);
      const nl = lanes[li + (e.key === 'ArrowDown' ? 1 : -1)];
      if (nl) target = cellsOf(nl)[i];
    }
    if (target) {
      e.preventDefault();
      for (const c of cellsOf(target.closest('.lane'))) c.tabIndex = -1;
      target.tabIndex = 0;
      target.focus();
    }
  }

  // Audio-clock playhead (only for this grid's own loop).
  track(onPlayheadWhile(root, (pos, sourceId) => {
    let s = -1;
    let b = -1;
    if (pos && sourceId === opts.transportId && pos.timeline) {
      const tick = heardTick(pos.timeline, pos.t);
      const p = pattern();
      const bt = barTicks(p.meter);
      b = Math.floor(tick / bt) % p.bars;
      s = Math.floor((tick % bt) / opts.stepTicks);
    }
    if (s !== playStep || b !== playBar) {
      playStep = s;
      playBar = b;
      root.querySelectorAll('.cell.now').forEach((c) => c.classList.remove('now'));
      if (s >= 0 && b === state.bar) root.querySelectorAll('.lane').forEach((l) => { const c = l.querySelectorAll('.cell')[s]; if (c) c.classList.add('now'); });
    }
  }));

  root.refresh = render;
  root.state = state;
  render();
  return root;
}

export { DRUM_TRACKS };
