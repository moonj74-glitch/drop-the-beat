// The song desk: a song timeline (sections left to right, with a live playhead), a section
// editor (drums, bass, chords, melody) with Knobs' helpers, channel strips with meters, and
// the Studio sessions checklist. Every change goes through one undoable document and the
// shared save system.
import { h, button, announce, toast, fill } from '../../ui/dom.js';
import { app, update } from '../../ui/app.js';
import { createDoc, melodyGrid, chordBars, tempoSwing, patternLetter } from '../../ui/widgets.js';
import { stepGrid } from '../../ui/grid.js';
import { transport, onPlayhead } from '../../ui/player.js';
import { openExportDialog, openShareDialog } from '../../ui/exporter.js';
import { pageLink } from '../../ui/leave.js';
import { track } from '../../ui/scope.js';
import { engine } from '../../audio/engine.js';
import { getCreation, putCreation } from '../../core/workspace.js';
import { renderName } from '../../core/names.js';
import { defaultRandom } from '../../core/ids.js';
import {
  getPattern, getTrack, setTrack, setTempo, setSwing, addSection, updateSection, moveSection, removeSection,
  duplicatePattern, addPattern, setPatternBars, describeCreation,
} from '../../core/model.js';
import { DRUM_TRACKS, SIXTEENTH, EIGHTH, TRACK_IDS, TRACK_LABELS, SECTION_ROLES, ROLE_LABELS } from '../../core/constants.js';
import { BASS_CHOICES } from '../../core/music.js';
import { SOUNDS, TRACK_SOUNDS } from '../../core/sounds.js';
import { LIMITS } from '../../core/limits.js';
import { HPF_CHOICES, hpfOf, withHpf } from '../../core/hpf.js';
import { MOODS, PROGRESSIONS, fillProgression, writeBassFromChords, suggestMelody } from '../songgen.js';
import { SESSIONS, checkAll, newlyMet, cleanSessionMet } from '../sessions.js';
import { controlRoom } from '../room.js';
import { withStudio, metSessions, songLength } from '../state.js';
import { knobsSays } from './home.js';
import { crowdPanel } from '../../ui/crowd.js';

const TIPS = [
  'BEEP. The strip below is your song, left to right. Tap a block to work on that section.',
  'Sections can share a pattern. Change a shared pattern and every section that uses it changes too. Want one to be different? Give it its own copy.',
  'Stuck on a tune? Ask me for a melody, then change the notes you do not like.',
  'Solo a part to hear it alone. Solo is only for listening. It is not saved.',
  'The sessions at the bottom are small jobs that make a big difference. Try one.',
];
const PARTS = [['drums', 'Drums', 'kick'], ['bass', 'Bass', 'bass'], ['harmony', 'Chords', 'harmony'], ['melody', 'Melody', 'melody']];

function notFound(main) {
  main.append(h('article', null, h('h1', { tabindex: '-1' }, 'Song not found'), h('p', null, 'That song is not in your library.'), h('a', { class: 'btn', href: '#/songs' }, 'Go to songs')));
}

export function deskView(id, main) {
  if (!getCreation(app.ws, id)) return notFound(main);
  const doc = createDoc({ get: () => getCreation(app.ws, id), set: (c) => update((ws) => putCreation(ws, c)) });
  const cur = () => doc.get();
  const state = { sel: 0, part: 'drums', scope: cur().sections.length ? 'arrangement' : 'pattern', solo: null, bypass: false, tip: 0, addRole: 'chorus', addFrom: 'copy', prog: PROGRESSIONS[0].id };
  const selSection = () => cur().sections[state.sel] || null;
  const selPid = () => { const s = selSection(); return s ? s.pattern : cur().main; };
  const mood = () => { const st = cur().ext && cur().ext.studio; return st && MOODS[st.mood] ? st.mood : null; };

  const room = controlRoom();
  const tr = transport({
    label: 'Song playback', getCreation: cur, getPatternId: selPid, scope: () => state.scope, getSolo: () => state.solo, getBypass: () => state.bypass, editStamp: doc.stamp,
  });
  const undoBtn = button('Undo', () => doc.undo(), { class: 'btn', key: 'undo', 'data-action': 'undo' });
  const scopeSel = h('div', { class: 'seg', role: 'radiogroup', 'aria-label': 'What Play plays' });
  const ts = tempoSwing({ getCreation: cur, apply: doc.apply, setTempo, setSwing });
  const meta = h('p', { class: 'small muted song-meta', 'data-song-meta': '' });
  const tipBox = h('div');
  const timeline = h('div', { class: 'timeline', role: 'group', 'aria-label': 'Song timeline', 'data-timeline': '' });
  const playhead = h('div', { class: 'playhead', 'aria-hidden': 'true', hidden: true });
  const timelineWrap = h('div', { class: 'timeline-wrap' }, timeline, playhead);
  const sectionTools = h('div', { class: 'section-tools', 'data-section-tools': '' });
  const addRow = h('div', { class: 'row add-section', 'data-add-section': '' });
  const editorHead = h('div', { class: 'editor-head' });
  const partPicker = h('div', { class: 'part-picker top', role: 'radiogroup', 'aria-label': 'Part' });
  const helpers = h('div', { class: 'row helpers', 'data-helpers': '' });
  const partArea = h('div', { class: 'part-area' });
  const strips = h('div', { class: 'strips', 'data-strips': '' });
  // Compare: hear the song with every low cut off (from the next loop). A listening aid, never saved.
  const bypassBtn = button('Compare: low cuts off', () => {
    state.bypass = !state.bypass;
    bypassBtn.setAttribute('aria-pressed', String(state.bypass));
    bypassBtn.classList.toggle('active', state.bypass);
  }, { class: 'chip', 'aria-pressed': 'false', 'data-action': 'hpf-bypass' });
  const sessionsBox = h('ol', { class: 'session-list', 'data-desk-sessions': '' });
  let partWidget = null;
  let partPid = null;
  let partKind = null;

  // ---- header and tips -----------------------------------------------------------
  function renderMeta() {
    const c = cur();
    const d = describeCreation(c);
    meta.textContent = [mood() ? MOODS[mood()].label : null, `${c.sections.length} section${c.sections.length === 1 ? '' : 's'}`, `${d.bars} bars`, c.sections.length ? songLength(c) : null, `${c.tempo} BPM`].filter(Boolean).join(' · ');
  }
  function renderTip() {
    tipBox.replaceChildren(knobsSays(TIPS[state.tip], { size: 48 }),
      button('Next tip', () => { state.tip = (state.tip + 1) % TIPS.length; renderTip(); }, { class: 'btn tiny', key: 'next-tip', 'data-action': 'next-tip' }));
  }

  // ---- transport scope -----------------------------------------------------------------
  function renderScope() {
    const c = cur();
    if (!c.sections.length) state.scope = 'pattern';
    scopeSel.replaceChildren(...[['arrangement', 'Play the song'], ['pattern', 'Loop this section']].map(([v, label]) => h('button', {
      type: 'button', role: 'radio', class: 'chip', key: `scope-${v}`, 'aria-checked': state.scope === v ? 'true' : 'false', 'data-scope': v,
      disabled: v === 'arrangement' && !c.sections.length,
      on: { click: () => { state.scope = v; renderScope(); } },
    }, label)));
    undoBtn.disabled = !doc.canUndo();
  }

  // ---- timeline --------------------------------------------------------------------------
  function renderTimeline() {
    const c = cur();
    if (state.sel >= c.sections.length) state.sel = Math.max(0, c.sections.length - 1);
    const shared = new Map();
    for (const s of c.sections) shared.set(s.pattern, (shared.get(s.pattern) || 0) + 1);
    if (!c.sections.length) {
      timeline.replaceChildren(h('p', { class: 'small muted empty' }, 'No sections yet. Add one below. Until then, the desk edits the main pattern.'));
    } else {
      timeline.replaceChildren(...c.sections.map((s, i) => {
        const p = getPattern(c, s.pattern);
        const bars = p.bars * s.repeats;
        return h('button', {
          type: 'button', class: ['tl-block', `role-${s.role}`, i === state.sel ? 'sel' : ''], key: `tl-${s.id}`,
          'aria-pressed': i === state.sel ? 'true' : 'false', 'data-section': String(i), 'data-role': s.role,
          style: { 'flex-grow': String(bars) },
          'aria-label': `Section ${i + 1}: ${ROLE_LABELS[s.role]}, pattern ${patternLetter(c, s.pattern)}${s.repeats > 1 ? `, plays ${s.repeats} times` : ''}, ${bars} bars${i === state.sel ? ', selected' : ''}`,
          on: { click: () => { state.sel = i; renderAll(); } },
        }, h('span', { class: 'tl-role' }, ROLE_LABELS[s.role]), h('span', { class: 'tl-sub' }, `${patternLetter(c, s.pattern)}${s.repeats > 1 ? ` ×${s.repeats}` : ''}${shared.get(s.pattern) > 1 ? ' · shared' : ''}`));
      }));
    }
    renderSectionTools(shared);
    renderAddRow();
  }

  function renderSectionTools(shared) {
    const c = cur();
    const s = selSection();
    if (!s) { sectionTools.replaceChildren(); return; }
    const i = state.sel;
    const p = getPattern(c, s.pattern);
    const n = shared.get(s.pattern) || 1;
    fill(sectionTools,
      h('h3', null, `Section ${i + 1}: ${ROLE_LABELS[s.role]}`),
      h('div', { class: 'row small-gap' },
        h('label', { class: 'inline' }, 'Type ',
          h('select', { key: 'sec-role', 'data-sec-role': '', on: { change: (e) => doc.apply((x) => updateSection(x, s.id, { role: e.target.value })) } },
            SECTION_ROLES.map((r) => h('option', { value: r, selected: r === s.role }, ROLE_LABELS[r])))),
        h('span', { class: 'repeats', role: 'group', 'aria-label': 'Repeats' },
          button('−', () => doc.apply((x) => updateSection(x, s.id, { repeats: s.repeats - 1 })), { class: 'btn tiny', key: 'rep-minus', 'aria-label': 'Play fewer times', disabled: s.repeats <= 1, 'data-action': 'rep-minus' }),
          h('span', { class: 'rep' }, `plays ×${s.repeats}`),
          button('+', () => doc.apply((x) => updateSection(x, s.id, { repeats: s.repeats + 1 })), { class: 'btn tiny', key: 'rep-plus', 'aria-label': 'Play more times', disabled: s.repeats >= LIMITS.maxRepeats, 'data-action': 'rep-plus' })),
        button('← Move', () => { if (doc.apply((x) => moveSection(x, s.id, -1))) { state.sel = i - 1; renderAll(); } }, { class: 'btn small', key: 'move-left', disabled: i === 0, 'data-action': 'move-left' }),
        button('Move →', () => { if (doc.apply((x) => moveSection(x, s.id, 1))) { state.sel = i + 1; renderAll(); } }, { class: 'btn small', key: 'move-right', disabled: i >= c.sections.length - 1, 'data-action': 'move-right' }),
        button('Remove section', () => { if (doc.apply((x) => removeSection(x, s.id))) { state.sel = Math.max(0, i - 1); renderAll(); announce('Section removed. Its pattern is kept.'); } }, { class: 'btn small danger', key: 'sec-remove', 'data-action': 'remove-section' })),
      n > 1 ? h('p', { class: 'small note', 'data-shared': String(n) },
        `This pattern (${patternLetter(c, s.pattern)}) is used by ${n} sections, so edits change all of them. `,
        button('Give this section its own copy', () => {
          let pid;
          if (doc.apply((x) => { const r = duplicatePattern(x, s.pattern, defaultRandom); pid = r.patternId; return updateSection(r.creation, s.id, { pattern: pid }); })) {
            announce('This section now has its own pattern.');
          }
        }, { class: 'btn tiny', key: 'own-copy', disabled: c.patterns.length >= LIMITS.maxPatterns, 'data-action': 'own-copy' })) : null,
      h('p', { class: 'small muted' }, `Pattern ${patternLetter(c, s.pattern)} is ${p.bars} bar${p.bars === 1 ? '' : 's'} long. `,
        button('Shorter', () => doc.apply((x) => setPatternBars(x, s.pattern, p.bars - 1)), { class: 'btn tiny', key: 'bars-minus', disabled: p.bars <= 1 }), ' ',
        button('Longer', () => doc.apply((x) => setPatternBars(x, s.pattern, p.bars + 1)), { class: 'btn tiny', key: 'bars-plus', disabled: p.bars >= 4 })));
  }

  function renderAddRow() {
    const c = cur();
    const full = c.patterns.length >= LIMITS.maxPatterns;
    if (full && state.addFrom !== 'same') state.addFrom = 'same';
    fill(addRow,
      h('label', { class: 'inline' }, 'Add a ',
        h('select', { key: 'add-role', 'data-add-role': '', on: { change: (e) => { state.addRole = e.target.value; } } },
          SECTION_ROLES.map((r) => h('option', { value: r, selected: r === state.addRole }, ROLE_LABELS[r])))),
      h('label', { class: 'inline' }, ' using ',
        h('select', { key: 'add-from', 'data-add-from': '', on: { change: (e) => { state.addFrom = e.target.value; } } },
          [['copy', 'a copy of the selected section', full], ['same', 'the same pattern', false], ['empty', 'an empty pattern', full]]
            .map(([v, label, dis]) => h('option', { value: v, selected: v === state.addFrom, disabled: dis }, label)))),
      button('Add section', () => {
        const at = c.sections.length ? state.sel + 1 : 0;
        let ok = false;
        ok = doc.apply((x) => {
          let pid = selPid();
          let y = x;
          if (state.addFrom === 'copy') { const r = duplicatePattern(y, pid, defaultRandom); y = r.creation; pid = r.patternId; }
          if (state.addFrom === 'empty') { const r = addPattern(y, { bars: 4, random: defaultRandom }); y = r.creation; pid = r.patternId; }
          return addSection(y, { pattern: pid, role: state.addRole, repeats: 1, random: defaultRandom, index: at }).creation;
        });
        if (ok) { state.sel = at; state.scope = 'arrangement'; renderAll(); announce(`${ROLE_LABELS[state.addRole]} added.`); }
      }, { class: 'btn small primary', key: 'add-section', 'data-action': 'add-section' }),
      full ? h('span', { class: 'small muted' }, `This song has the most patterns a song can hold (${LIMITS.maxPatterns}). New sections can reuse a pattern.`) : null);
  }

  // ---- section editor --------------------------------------------------------------------
  function renderEditorHead() {
    const c = cur();
    const s = selSection();
    editorHead.replaceChildren(h('h2', null, s ? `Edit: ${ROLE_LABELS[s.role]} (pattern ${patternLetter(c, s.pattern)})` : `Edit: pattern ${patternLetter(c, c.main)}`));
    partPicker.replaceChildren(...PARTS.map(([part, label, lane]) => h('button', {
      type: 'button', role: 'radio', class: ['chip', `lane-${lane}`], key: `part-${part}`, 'aria-checked': state.part === part ? 'true' : 'false', 'data-part': part,
      on: { click: () => { state.part = part; renderPart(true); renderEditorHead(); } },
    }, label)));
    renderHelpers();
  }

  function renderHelpers() {
    const role = selSection() ? selSection().role : 'verse';
    if (state.part === 'harmony') {
      helpers.replaceChildren(
        h('label', { class: 'inline' }, 'Knobs’ chord helper: ',
          h('select', { key: 'prog', 'data-prog': '', on: { change: (e) => { state.prog = e.target.value; } } },
            PROGRESSIONS.map((p) => h('option', { value: p.id, selected: p.id === state.prog }, p.label)))),
        button('Use these chords', () => {
          const p = PROGRESSIONS.find((x) => x.id === state.prog);
          if (doc.apply((x) => fillProgression(x, selPid(), p.chords))) announce(`Chords set to ${p.label}.`);
        }, { class: 'btn small', key: 'use-prog', 'data-action': 'use-prog' }));
    } else if (state.part === 'bass') {
      helpers.replaceChildren(button('Write a bass line from the chords', () => {
        const style = mood() ? MOODS[mood()].bass : 'pop';
        if (doc.apply((x) => writeBassFromChords(x, selPid(), style))) announce('Bass written from the chords.');
        else announce('Add chords to this section first (4/4 patterns only).');
      }, { class: 'btn small', key: 'bass-helper', 'data-action': 'bass-helper' }), h('span', { class: 'small muted' }, 'Replaces this section’s bass. Undo brings it back.'));
    } else if (state.part === 'melody') {
      helpers.replaceChildren(button('Suggest a melody', () => {
        if (doc.apply((x) => suggestMelody(x, selPid(), { role, random: defaultRandom }))) announce('New melody written. Change any note you like.');
        else announce('Add chords to this section first (4/4 patterns only).');
      }, { class: 'btn small', key: 'mel-helper', 'data-action': 'melody-helper' }), h('span', { class: 'small muted' }, 'Uses notes from this section’s chords. Each press writes a different one.'));
    } else helpers.replaceChildren(h('span', { class: 'small muted' }, 'Tap steps to add or remove hits. Rows are kick, snare, clap, closed hat, open hat and percussion.'));
  }

  function renderPart(force = false) {
    const pid = selPid();
    if (!force && partWidget && partPid === pid && partKind === state.part) { if (partWidget.refresh) partWidget.refresh(); return; }
    partPid = pid;
    partKind = state.part;
    const common = { getCreation: cur, apply: doc.apply, getPatternId: selPid, transportId: tr._id };
    if (state.part === 'drums') {
      partWidget = stepGrid({ ...common, lanes: DRUM_TRACKS.map((t) => ({ track: t, kind: 'drum' })), stepTicks: SIXTEENTH });
      // The crowd hears the section being edited (its pattern as the loop), first bar's feel.
      let memo = null;
      const sectionLoop = () => {
        const c = cur();
        const pid = selPid();
        if (!memo || memo.c !== c || memo.pid !== pid) memo = { c, pid, v: { ...c, main: pid, sections: [] } };
        return memo.v;
      };
      const crowd = crowdPanel({ getCreation: sectionLoop, keyPrefix: 'desk', host: 'Knobs' });
      const grid = partWidget;
      partWidget = h('div', { class: 'drums-with-crowd' }, grid, crowd);
      partWidget.refresh = () => { grid.refresh(); crowd.refresh(); };
    }
    else if (state.part === 'bass') partWidget = stepGrid({ ...common, lanes: [{ track: 'bass', kind: 'bass' }], stepTicks: SIXTEENTH, bassPitches: BASS_CHOICES });
    else if (state.part === 'melody') partWidget = melodyGrid({ ...common, stepTicks: EIGHTH });
    else partWidget = chordBars(common);
    partArea.replaceChildren(partWidget);
  }

  // ---- channel strips --------------------------------------------------------------------
  const meterEls = {};
  function renderStrips() {
    const active = document.activeElement;
    const key = active && strips.contains(active) ? active.dataset.key : null;
    const c = cur();
    strips.replaceChildren(...TRACK_IDS.map((tid) => {
      const t = getTrack(c, tid);
      const opts = TRACK_SOUNDS[tid];
      const m = h('span', { class: 'meter', 'aria-hidden': 'true' }, h('span', { class: 'fill' }));
      meterEls[tid] = m;
      return h('div', { class: ['strip', `lane-${tid}`, t.mute ? 'muted' : ''], 'data-strip': tid },
        h('span', { class: 'strip-name' }, TRACK_LABELS[tid]),
        m,
        h('label', { class: 'slider' }, h('span', { class: 'small' }, `Level ${Math.round(t.level * 100)}`),
          h('input', { type: 'range', min: '0', max: '100', step: '1', value: String(Math.round(t.level * 100)), key: `lvl-${tid}`, 'data-level': tid,
            'aria-label': `${TRACK_LABELS[tid]} level`, 'aria-valuetext': `${Math.round(t.level * 100)} percent`,
            on: { change: (e) => doc.apply((x) => setTrack(x, tid, { level: Number(e.target.value) / 100 })) } })),
        h('label', { class: 'slider pan' }, h('span', { class: 'small' }, t.pan === 0 ? 'Pan center' : `Pan ${Math.abs(Math.round(t.pan * 100))}% ${t.pan < 0 ? 'L' : 'R'}`),
          h('input', { type: 'range', min: '-100', max: '100', step: '5', value: String(Math.round(t.pan * 100)), key: `pan-${tid}`, 'data-pan': tid,
            'aria-label': `${TRACK_LABELS[tid]} pan`, 'aria-valuetext': t.pan === 0 ? 'center' : `${Math.abs(Math.round(t.pan * 100))} percent ${t.pan < 0 ? 'left' : 'right'}`,
            on: { change: (e) => doc.apply((x) => setTrack(x, tid, { pan: Number(e.target.value) / 100 })) } })),
        h('div', { class: 'row small-gap' },
          h('button', { type: 'button', class: ['chip', t.mute ? 'active' : ''], key: `mute-${tid}`, 'aria-pressed': t.mute ? 'true' : 'false', 'data-mute': tid,
            'aria-label': `Mute ${TRACK_LABELS[tid]}`, on: { click: () => doc.apply((x) => setTrack(x, tid, { mute: !t.mute })) } }, t.mute ? 'Muted' : 'Mute'),
          h('button', { type: 'button', class: ['chip', state.solo === tid ? 'active' : ''], key: `solo-${tid}`, 'aria-pressed': state.solo === tid ? 'true' : 'false', 'data-solo': tid,
            'aria-label': `Solo ${TRACK_LABELS[tid]}`, title: 'Solo is a listening aid. It is not saved.',
            on: { click: () => { state.solo = state.solo === tid ? null : tid; renderStrips(); } } }, state.solo === tid ? 'Solo on' : 'Solo')),
        opts.length > 1 ? h('label', { class: 'inline small' }, h('span', { class: 'visually-hidden' }, `${TRACK_LABELS[tid]} sound`),
          h('select', { key: `snd-${tid}`, 'data-sound': tid, on: { change: (e) => doc.apply((x) => setTrack(x, tid, { sound: e.target.value })) } },
            opts.map((sid) => h('option', { value: sid, selected: t.sound === sid }, SOUNDS[sid].label)))) : null,
        h('label', { class: 'inline small' }, h('span', null, 'Low cut '),
          h('select', { key: `hpf-${tid}`, 'data-hpf': tid, 'aria-label': `${TRACK_LABELS[tid]} low cut`,
            on: { change: (e) => doc.apply((x) => withHpf(x, tid, Number(e.target.value))) } },
            [0, ...HPF_CHOICES].map((hz) => h('option', { value: String(hz), selected: hpfOf(c, tid) === hz }, hz ? `${hz} Hz` : 'Off')))));
    }));
    if (key) { const el = strips.querySelector(`[data-key="${CSS.escape(key)}"]`); if (el) el.focus({ preventScroll: true }); }
  }
  // meters follow notes at the moment they sound (audio clock), like the control room
  let mq = [];
  let mraf = null;
  const mtimers = new Set();
  function mloop() {
    mraf = null;
    const ctx = engine.ctx;
    if (!ctx) { mq = []; return; }
    const now = ctx.currentTime - ((ctx.outputLatency || 0) || (ctx.baseLatency || 0));
    const due = mq.filter((q) => q.when <= now);
    mq = mq.filter((q) => q.when > now);
    for (const q of due) {
      const m = meterEls[q.track];
      if (!m || !m.isConnected) continue;
      m.style.setProperty('--lvl', String(Math.min(1, q.amt)));
      m.classList.add('hit');
      m.dataset.hits = String((Number(m.dataset.hits) || 0) + 1);
      const t = setTimeout(() => { m.classList.remove('hit'); m.style.setProperty('--lvl', '0'); mtimers.delete(t); }, 160);
      mtimers.add(t);
    }
    if (mq.length) mraf = requestAnimationFrame(mloop);
  }
  track(engine.onNote((ev, when) => {
    if (!engine.source || engine.source.id !== tr._id) return;
    const t = getTrack(cur(), ev.track);
    if (!t) return;
    mq.push({ when, track: ev.track, amt: (ev.vel || 100) / 127 * (t.level || 0) * 1.25 });
    if (mraf === null) mraf = requestAnimationFrame(mloop);
  }));
  track(engine.on((eng, ev) => { if (ev && (ev.stopped || ev.paused || ev.ended)) mq = []; }));
  track(() => { if (mraf) cancelAnimationFrame(mraf); for (const t of mtimers) clearTimeout(t); mq = []; });

  // ---- sessions --------------------------------------------------------------------------
  let before = checkAll(cur()); // the state on arrival never counts
  function renderSessions() {
    const now = checkAll(cur());
    const met = new Set(metSessions(app.ws));
    sessionsBox.replaceChildren(...SESSIONS.map((ss) => h('li', { class: ['desk-session', met.has(ss.id) ? 'done' : '', now[ss.id] ? 'passing' : ''], 'data-desk-session': ss.id },
      h('strong', null, met.has(ss.id) ? '✓ ' : '○ ', ss.title), ': ', ss.ask,
      now[ss.id] && !met.has(ss.id) ? h('span', { class: 'small muted' }, ' (already true for this song; it counts when one of your edits makes it happen)') : null)));
  }
  function checkSessions() {
    const after = checkAll(cur());
    const met = metSessions(app.ws);
    const fresh = newlyMet(before, after, met);
    before = after;
    if (fresh.length) {
      update((ws) => withStudio(ws, { met: cleanSessionMet([...metSessions(ws), ...fresh]) }));
      for (const id of fresh) {
        const ss = SESSIONS.find((x) => x.id === id);
        announce(`Session done: ${ss.title}!`);
        toast(`✓ Session: ${ss.title}`);
      }
      room.celebrate();
    }
    renderSessions();
  }

  // ---- playhead ----------------------------------------------------------------------------
  track(onPlayhead((pos, sid) => {
    const c = cur();
    const blocks = timeline.querySelectorAll('.tl-block');
    for (const b of blocks) b.classList.remove('playing');
    if (!pos || sid !== tr._id || !pos.bar || pos.waiting) { playhead.hidden = true; return; }
    const b = pos.bar;
    let si = b.section;
    if (si < 0) { // looping one section: show it over the selected block
      si = state.sel;
    }
    const block = blocks[si];
    if (!block) { playhead.hidden = true; return; }
    block.classList.add('playing');
    let startBar = 0;
    let secBars = 1;
    if (b.section >= 0) {
      for (let k = 0; k < b.section; k++) { const s = c.sections[k]; const p = getPattern(c, s.pattern); startBar += p.bars * s.repeats; }
      const s = c.sections[b.section];
      secBars = getPattern(c, s.pattern).bars * s.repeats;
    } else {
      secBars = getPattern(c, selPid()).bars;
      startBar = b.index - (b.barInPattern || 0);
    }
    const spt = pos.timeline.secPerTick || (60 / (c.tempo * 96));
    const within = Math.max(0, Math.min(1, (pos.t - b.t) / (b.ticks * spt)));
    const frac = Math.max(0, Math.min(1, (b.index - startBar + within) / secBars));
    playhead.hidden = false;
    playhead.style.left = `${block.offsetLeft + frac * block.offsetWidth}px`;
    playhead.style.top = `${block.offsetTop}px`;
    playhead.style.height = `${block.offsetHeight}px`;
  }));

  function renderAll() {
    renderMeta();
    renderScope();
    renderTimeline();
    renderEditorHead();
    renderPart();
    renderStrips();
    renderSessions();
    ts.refresh();
  }

  doc.onChange(() => {
    renderAll();
    checkSessions();
  });

  const c0 = cur();
  main.append(h('article', { class: 'desk', 'data-desk': id },
    h('nav', { class: 'crumbs', 'aria-label': 'Breadcrumb' }, h('a', { href: '#/songs' }, 'Songs'), ' › Desk'),
    h('header', { class: 'desk-head' },
      h('h1', { tabindex: '-1' }, renderName(c0.name)),
      meta,
      h('div', { class: 'row' },
        button('Export WAV', () => openExportDialog(cur), { class: 'btn small', 'data-action': 'export' }),
        button('Share link', () => openShareDialog(cur()), { class: 'btn small', 'data-action': 'share-link' }),
        pageLink(`index.html#/studio/${id}`, 'Open in Drop the Beat’s full editor', { class: 'btn small' }))),
    tipBox,
    room,
    h('div', { class: 'toolbar desk-transport' }, tr, scopeSel, undoBtn),
    ts,
    h('section', { class: 'panel timeline-panel', 'aria-labelledby': 'tl-h' }, h('h2', { id: 'tl-h' }, 'Song'), timelineWrap, sectionTools, addRow),
    h('section', { class: 'panel editor-panel' }, editorHead, partPicker, helpers, partArea),
    h('section', { class: 'panel mixer-panel', 'aria-labelledby': 'mx-h' }, h('h2', { id: 'mx-h' }, 'Mixing desk'),
      h('p', { class: 'small muted' }, 'Level, pan, mute and low cut are saved with the song. Solo and Compare are only listening aids and are never saved.'),
      h('p', { class: 'small muted' }, 'Low cut takes away rumble below the frequency you pick (Hz) on that track only. Compare plays the song with every low cut off, from the next loop or the next time you press Play, so you can hear the difference.'),
      bypassBtn, strips),
    h('section', { class: 'panel sessions-panel', 'aria-labelledby': 'ss-h' }, h('h2', { id: 'ss-h' }, 'Studio sessions'), sessionsBox,
      h('p', { class: 'small' }, h('a', { href: '#/sessions' }, 'All sessions')))));
  renderTip();
  renderAll();
}
