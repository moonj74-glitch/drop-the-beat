// Creative editors: the beginner 16-step beat view and the full song editor.
import { h, button, announce } from './dom.js';
import { crowdPanel } from './crowd.js';
import { stepGrid } from './grid.js';
import { melodyGrid, chordBars, arrangementEditor, mixer, tempoSwing, patternLetter } from './widgets.js';
import { transport } from './player.js';
import { DRUM_TRACKS, SIXTEENTH, EIGHTH, TRACK_IDS } from '../core/constants.js';
import { getPattern, setTempo, setSwing, addPattern, duplicatePattern, removePattern, setPatternBars, setMain, beginnerViewStatus } from '../core/model.js';
import { BASS_PENTATONIC, BASS_CHOICES } from '../core/music.js';
import { LIMITS, SUPPORTED } from '../core/limits.js';

/**
 * Beginner view: one 4/4 bar, 16 sixteenth steps, six drum lanes plus bass.
 * Creations it cannot represent fully are shown read-only (see beatReadOnly in views).
 */
export function beatEditor({ doc, extraTools, onHeard, crowd = false }) {
  let solo = null;
  const root = h('div', { class: 'editor beat-editor' });
  const tr = transport({
    label: 'Beat playback',
    getCreation: doc.get,
    getPatternId: () => doc.get().main,
    getSolo: () => solo,
    editStamp: doc.stamp,
    onHeard: onHeard ? () => onHeard('pattern') : undefined,
  });
  const lanes = [...DRUM_TRACKS.map((t) => ({ track: t, kind: 'drum' })), { track: 'bass', kind: 'bass' }];
  const grid = stepGrid({ getCreation: doc.get, apply: doc.apply, getPatternId: () => doc.get().main, lanes, stepTicks: SIXTEENTH, bassPitches: BASS_PENTATONIC, transportId: tr._id });
  const ts = tempoSwing({ getCreation: doc.get, apply: doc.apply, setTempo, setSwing });
  const mx = mixer({ getCreation: doc.get, apply: doc.apply, tracks: [...DRUM_TRACKS, 'bass'], solo: () => solo, setSolo: (s) => { solo = s; }, showSound: true });
  const undoBtn = button('Undo', () => doc.undo(), { class: 'btn', key: 'undo', 'data-action': 'undo' });
  const refreshUndo = () => { undoBtn.disabled = !doc.canUndo(); };
  const crowdBox = crowd ? crowdPanel({ getCreation: doc.get, apply: doc.apply, keyPrefix: 'fc' }) : null;
  root.append(
    h('div', { class: 'toolbar' }, tr, undoBtn, ...(extraTools || [])),
    ts,
    grid,
    crowdBox || '',
    h('details', { class: 'mixer-wrap' }, h('summary', null, 'Mixer: level, pan, mute, solo, sounds'), mx));
  doc.onChange(() => { grid.refresh(); ts.refresh(); mx.refresh(); refreshUndo(); if (crowdBox) crowdBox.refresh(); });
  refreshUndo();
  return root;
}

/**
 * Full editor: patterns (4/4 or 3/4, 1–4 bars), drums, bass, melody, harmony,
 * arrangement, mixer. opts.features can hide parts for lessons.
 */
export function fullEditor({ doc, random, extraTools, features = {}, initialPart = 'drums', bassPitches = BASS_CHOICES, onHeard }) {
  const f = { patterns: true, arrangement: true, mixer: true, parts: ['drums', 'bass', 'melody', 'harmony'], ...features };
  const state = { pid: doc.get().main, part: f.parts.includes(initialPart) ? initialPart : f.parts[0], scope: doc.get().sections.length ? 'arrangement' : 'pattern', solo: null, newMeter: '4/4', newBars: 1 };
  const root = h('div', { class: 'editor full-editor' });
  const tr = transport({
    label: 'Song playback',
    getCreation: doc.get,
    getPatternId: () => state.pid,
    scope: () => state.scope,
    getSolo: () => state.solo,
    editStamp: doc.stamp,
    onHeard: onHeard ? (played) => onHeard(played) : undefined,
  });
  const undoBtn = button('Undo', () => doc.undo(), { class: 'btn', key: 'undo', 'data-action': 'undo' });
  const ts = tempoSwing({ getCreation: doc.get, apply: doc.apply, setTempo, setSwing });
  const scopeSel = h('div', { class: 'seg', role: 'radiogroup', 'aria-label': 'What Play plays' });
  const patternBar = h('div', { class: 'pattern-bar' });
  const partPicker = h('div', { class: 'part-picker top', role: 'radiogroup', 'aria-label': 'Part' });
  const partArea = h('div', { class: 'part-area' });
  const arrWrap = h('section', { class: 'arr-wrap', 'aria-label': 'Arrangement' });
  const mx = f.mixer ? mixer({ getCreation: doc.get, apply: doc.apply, solo: () => state.solo, setSolo: (s) => { state.solo = s; } }) : null;
  let partWidget = null;
  let arr = null;

  function ensurePid() {
    const c = doc.get();
    if (!getPattern(c, state.pid)) state.pid = c.main;
  }

  function renderScope() {
    const c = doc.get();
    scopeSel.replaceChildren(...[['pattern', `Loop pattern ${patternLetter(c, state.pid)}`], ['arrangement', 'Play the song']].map(([v, label]) => h('button', {
      type: 'button', role: 'radio', class: 'chip', key: `scope-${v}`, 'aria-checked': state.scope === v ? 'true' : 'false',
      disabled: v === 'arrangement' && !c.sections.length,
      on: { click: () => { state.scope = v; renderScope(); } },
    }, label)));
    if (!c.sections.length && state.scope === 'arrangement') state.scope = 'pattern';
  }

  function renderPatterns() {
    if (!f.patterns) { patternBar.replaceChildren(); return; }
    const c = doc.get();
    ensurePid();
    const p = getPattern(c, state.pid);
    patternBar.replaceChildren(
      h('div', { class: 'seg wrap', role: 'radiogroup', 'aria-label': 'Pattern to edit' },
        c.patterns.map((pp) => h('button', {
          type: 'button', role: 'radio', class: 'chip', key: `pat-${pp.id}`, 'aria-checked': pp.id === state.pid ? 'true' : 'false', 'data-pattern': patternLetter(c, pp.id),
          on: { click: () => { state.pid = pp.id; renderAll(); } },
        }, `Pattern ${patternLetter(c, pp.id)} · ${pp.meter.num}/${pp.meter.den} · ${pp.bars} bar${pp.bars === 1 ? '' : 's'}${pp.id === c.main ? ' · main loop' : ''}`))),
      h('div', { class: 'row small-gap' },
        h('span', { class: 'repeats', role: 'group', 'aria-label': 'Pattern length' },
          button('−', () => doc.apply((x) => setPatternBars(x, state.pid, p.bars - 1)), { class: 'btn tiny', key: 'bars-minus', 'aria-label': 'Shorter pattern', disabled: p.bars <= 1 }),
          h('span', { class: 'rep' }, `${p.bars} bar${p.bars === 1 ? '' : 's'}`),
          button('+', () => doc.apply((x) => setPatternBars(x, state.pid, p.bars + 1)), { class: 'btn tiny', key: 'bars-plus', 'aria-label': 'Longer pattern', disabled: p.bars >= SUPPORTED.maxPatternBars })),
        button('Duplicate pattern', () => { let id; doc.apply((x) => { const r = duplicatePattern(x, state.pid, random); id = r.patternId; return r.creation; }); if (id) { state.pid = id; renderAll(); announce('Pattern duplicated.'); } }, { class: 'btn small', key: 'dup-pat', disabled: c.patterns.length >= LIMITS.maxPatterns, 'data-action': 'duplicate-pattern' }),
        h('label', { class: 'inline' }, 'New ',
          h('select', { key: 'new-meter', on: { change: (e) => { state.newMeter = e.target.value; } } },
            ['4/4', '3/4'].map((m) => h('option', { value: m, selected: state.newMeter === m }, m)))),
        button('Add pattern', () => {
          const [num, den] = state.newMeter.split('/').map(Number);
          let id;
          doc.apply((x) => { const r = addPattern(x, { meter: { num, den }, bars: 1, random }); id = r.patternId; return r.creation; });
          if (id) { state.pid = id; renderAll(); announce('Pattern added.'); }
        }, { class: 'btn small', key: 'add-pat', disabled: c.patterns.length >= LIMITS.maxPatterns, 'data-action': 'add-pattern' }),
        p.id !== c.main ? button('Make main loop', () => doc.apply((x) => setMain(x, state.pid)), { class: 'btn small', key: 'set-main' }) : null,
        c.patterns.length > 1 ? button('Delete pattern', () => { if (doc.apply((x) => removePattern(x, state.pid))) { state.pid = doc.get().main; renderAll(); } }, { class: 'btn small danger', key: 'del-pat' }) : null));
  }

  function renderPartPicker() {
    partPicker.replaceChildren(...f.parts.map((part) => h('button', {
      type: 'button', role: 'radio', class: ['chip', `lane-${part === 'drums' ? 'kick' : part}`], key: `part-${part}`, 'aria-checked': state.part === part ? 'true' : 'false', 'data-part': part,
      on: { click: () => { state.part = part; renderPart(); renderPartPicker(); } },
    }, { drums: 'Drums', bass: 'Bass', melody: 'Melody', harmony: 'Harmony' }[part])));
  }

  function renderPart() {
    ensurePid();
    const common = { getCreation: doc.get, apply: doc.apply, getPatternId: () => state.pid, transportId: tr._id };
    if (state.part === 'drums') partWidget = stepGrid({ ...common, lanes: DRUM_TRACKS.map((t) => ({ track: t, kind: 'drum' })), stepTicks: SIXTEENTH });
    else if (state.part === 'bass') partWidget = stepGrid({ ...common, lanes: [{ track: 'bass', kind: 'bass' }], stepTicks: SIXTEENTH, bassPitches });
    else if (state.part === 'melody') partWidget = melodyGrid({ ...common, stepTicks: EIGHTH });
    else partWidget = chordBars(common);
    partArea.replaceChildren(partWidget);
  }

  function renderArr() {
    if (!f.arrangement) return;
    arr = arrangementEditor({ getCreation: doc.get, apply: doc.apply, random, onPick: (pid) => { state.pid = pid; renderAll(); } });
    arrWrap.replaceChildren(h('h3', null, 'Arrangement'), arr);
  }

  function renderAll() {
    renderScope();
    renderPatterns();
    renderPartPicker();
    renderPart();
    renderArr();
    undoBtn.disabled = !doc.canUndo();
  }

  root.append(
    h('div', { class: 'toolbar' }, tr, scopeSel, undoBtn, ...(extraTools || [])),
    ts,
    patternBar,
    partPicker,
    partArea,
    arrWrap,
    mx ? h('details', { class: 'mixer-wrap' }, h('summary', null, 'Mixer: level, pan, mute, solo, sounds'), mx) : null);

  doc.onChange(() => {
    ensurePid();
    renderScope();
    renderPatterns();
    if (partWidget && partWidget.refresh) partWidget.refresh();
    if (arr) arr.refresh();
    if (mx) mx.refresh();
    ts.refresh();
    undoBtn.disabled = !doc.canUndo();
  });
  renderAll();
  root.selectPattern = (pid) => { state.pid = pid; renderAll(); };
  root.selectPart = (part) => { state.part = part; renderPart(); renderPartPicker(); };
  return root;
}

export { beginnerViewStatus, TRACK_IDS };
