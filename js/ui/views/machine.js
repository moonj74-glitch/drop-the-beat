// The beat machine: Drop the Beat's first screen. Live drum pads, a 16-step loop grid and
// the essential controls, hosted by DJ Penny (a fictional DJ). Uses the existing model,
// timeline, engine and save system; nothing here records performances or the microphone.
import { h, button, announce, toast } from '../dom.js';
import { app, update, onChange } from '../app.js';
import { saveStatusText } from '../shell.js';
import { stepGrid } from '../grid.js';
import { createDoc } from '../widgets.js';
import { onPlayhead, newSourceId } from '../player.js';
import { track, viewSignal } from '../scope.js';
import { cancelSpeech } from '../speech.js';
import { engine } from '../../audio/engine.js';
import { buildTimeline } from '../../core/timeline.js';
import { buildCreation } from '../../core/build.js';
import { getCreation, putCreation, allNames } from '../../core/workspace.js';
import { getTrack, setTempo, withPattern, beginnerViewStatus } from '../../core/model.js';
import { renderName } from '../../core/names.js';
import { resolveParams, SOUNDS } from '../../core/sounds.js';
import { DRUM_TRACKS, TRACK_LABELS, SIXTEENTH } from '../../core/constants.js';
import { BASS_PENTATONIC } from '../../core/music.js';
import { defaultRandom } from '../../core/ids.js';
import { MENTORS } from '../../content/lessons.js';
import { pennyArt } from '../art.js';
import { stage as courtyardStage } from '../stage.js';
import { openExportDialog, openShareDialog } from '../exporter.js';
import { LEVELS, checkChallenge, cleanMet, levelUnlocked, UNLOCK_NEED } from '../../core/challenges.js';
import { setSwing, setTrack } from '../../core/model.js';
import { CLAVE } from '../../core/scoring.js';

export const STARTER = Object.freeze({ tempo: 96, lanes: { kick: [1, 9, 11], snare: [5, 13], hatC: [1, 3, 5, 7, 9, 11, 13, 15] } });
const E8 = [1, 3, 5, 7, 9, 11, 13, 15];
// Ready-made grooves (original patterns). Loading one replaces only this beat's steps,
// tempo and percussion sound, as a single undoable edit.
export const GROOVES = Object.freeze([
  { id: 'starter', label: 'Starter groove', spec: STARTER },
  { id: 'boombap', label: 'Boom bap', spec: { tempo: 90, lanes: { kick: [1, 8, 11], snare: [5, 13], hatC: E8 } } },
  { id: 'house', label: 'Four on the floor', spec: { tempo: 122, lanes: { kick: [1, 5, 9, 13], clap: [5, 13], hatO: [3, 7, 11, 15] } } },
  { id: 'halftime', label: 'Half-time', spec: { tempo: 140, lanes: { kick: [1, 12], snare: [9], hatC: E8 } } },
  { id: 'clave', label: 'Clave groove', spec: { tempo: 100, lanes: { perc: CLAVE.son32, kick: [1, 9], hatC: [3, 7, 11, 15] }, perc: 'dtb.clave.v1' } },
  { id: 'empty', label: 'Empty grid', spec: { tempo: 96, lanes: {} } },
]);

export const PAD_KEYS = Object.freeze({ kick: '1', snare: '2', clap: '3', hatC: '4', hatO: '5', perc: '6' });

// A starter shown to a new player lives only in memory until their first edit, so visits
// never pile up duplicate starter beats. The first edit adds it to the library and records
// it as the beat machine's beat (workspace ext.machine.creation).
let pendingStarter = null;

const machinePointer = (ws) => (ws.ext && ws.ext.machine && typeof ws.ext.machine.creation === 'string' ? ws.ext.machine.creation : null);

function machineExt(ws) {
  return (ws.ext && ws.ext.machine && typeof ws.ext.machine === 'object') ? ws.ext.machine : {};
}
function withMachine(ws, patch) {
  return { ...ws, ext: { ...(ws.ext || {}), machine: { ...machineExt(ws), ...patch } } };
}
function withPointer(ws, id) {
  return withMachine(ws, { creation: id });
}
let tipDismissed = false;

function freshStarter() {
  return buildCreation(STARTER, { random: defaultRandom, existingNames: allNames(app.ws), origin: { kind: 'free' } });
}

export function machineView(main) {
  const pointed = machinePointer(app.ws);
  const saved = pointed ? getCreation(app.ws, pointed) : null;
  const penny = MENTORS.penny;
  const head = h('header', { class: 'machine-head' },
    h('div', { class: 'penny-portrait' }, pennyArt(64)),
    h('div', null,
      h('h1', { tabindex: '-1' }, 'Beat machine'),
      h('p', { class: 'mentor-name' }, penny.name, ' ', h('span', { class: 'badge fiction' }, 'Fictional DJ')),
      h('p', { class: 'lede', 'data-instructions': '' }, 'Tap pads to hear sounds. Tap the grid to build your beat.')));

  if (saved && !beginnerViewStatus(saved).ok) {
    // Never flatten a richer creation to fit this screen.
    main.append(h('article', { class: 'machine' }, head,
      h('div', { class: 'note warn', 'data-machine-complex': '' },
        h('p', null, `Your beat “${renderName(saved.name)}” now has more than this screen can show (${beginnerViewStatus(saved).reasons.join('; ')}). It stays exactly as it is.`),
        h('div', { class: 'row' },
          h('a', { class: 'btn primary', href: `#/studio/${saved.id}` }, 'Open it in the full editor'),
          button('Start a new beat here', () => {
            pendingStarter = freshStarter();
            update((ws) => withMachine(ws, { creation: null }), { save: false });
            location.hash = '#/?new=' + Date.now();
          }, { class: 'btn', 'data-action': 'machine-new' }))),
      links(null)));
    return;
  }

  if (!saved && (!pendingStarter || getCreation(app.ws, pendingStarter.id))) pendingStarter = freshStarter();
  const current = () => (saved ? getCreation(app.ws, saved.id) : (getCreation(app.ws, pendingStarter.id) || pendingStarter));
  let adoptedId = saved ? saved.id : null;
  const tip = !saved && !tipDismissed ? h('div', { class: 'note tip', 'data-tip': '', role: 'note' },
    h('p', null, h('strong', null, 'DJ Penny’s quick start: '), '1) Tap a pad to hear it. 2) Tap squares in the grid to build your loop. 3) Press Play (or the Space bar) to hear it repeat. Your first change adds the beat to your library.'),
    button('Got it', () => { tipDismissed = true; tip.remove(); }, { class: 'btn small', 'data-action': 'tip-dismiss' })) : null;
  const doc = createDoc({
    get: current,
    set: (c) => {
      if (!adoptedId) {
        adoptedId = c.id;
        if (tip) { tipDismissed = true; tip.remove(); }
        update((ws) => withPointer(putCreation(ws, c), c.id));
      } else update((ws) => putCreation(ws, c));
    },
  });

  // ---- pads ----------------------------------------------------------------------------
  const lastPlayed = h('p', { class: 'small pad-status', 'aria-live': 'polite', 'data-pad-status': '' }, '');
  function trigger(trackId, padEl) {
    cancelSpeech();
    const c = current();
    const t = getTrack(c, trackId);
    const ev = { t: 0, dur: SIXTEENTH * (60 / (c.tempo * 96)), sound: t.sound, params: resolveParams(t.sound, t.params), vel: 100 / 127, track: trackId, gain: t.level, pan: t.pan };
    const ok = engine.audition(ev);
    lastPlayed.textContent = ok ? `▶ ${TRACK_LABELS[trackId]}` : 'Sound is not available in this browser.';
    if (padEl) {
      padEl.classList.remove('hit');
      void padEl.offsetWidth;
      padEl.classList.add('hit');
      clearTimeout(padEl._t);
      padEl._t = setTimeout(() => padEl.classList.remove('hit'), 160);
    }
    if (grid && grid.state.part !== trackId) { grid.state.part = trackId; grid.refresh(); }
  }
  const pads = h('div', { class: 'pads', role: 'group', 'aria-label': 'Drum pads (live sounds; they do not add notes)' },
    DRUM_TRACKS.map((tid) => {
      const label = tid === 'perc' ? `Percussion (${SOUNDS[getTrack(current(), 'perc').sound].label})` : TRACK_LABELS[tid];
      const pad = h('button', { type: 'button', class: ['pad', `lane-${tid}`], 'data-pad': tid, 'aria-keyshortcuts': PAD_KEYS[tid], 'aria-label': `${label} pad. Shortcut key ${PAD_KEYS[tid]}.` },
        h('span', { class: 'pad-label' }, label), h('span', { class: 'pad-key', 'aria-hidden': 'true' }, PAD_KEYS[tid]));
      // Exactly one trigger per physical press:
      // - pointer: pointerdown plays at once; the click that ends that same press (however
      //   long it was held) is consumed, never played again;
      // - Enter/Space: the first keydown plays; auto-repeat keydowns and the native click
      //   they would cause are suppressed;
      // - a click with no preceding press (e.g. assistive technology) plays once.
      let pointerPressed = false;
      let keyHeld = false;
      pad.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        pointerPressed = true;
        trigger(tid, pad);
      });
      pad.addEventListener('pointercancel', () => { pointerPressed = false; });
      pad.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        if (e.repeat || keyHeld) return;
        keyHeld = true;
        trigger(tid, pad);
      });
      pad.addEventListener('keyup', (e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        keyHeld = false;
      });
      pad.addEventListener('blur', () => { keyHeld = false; pointerPressed = false; });
      pad.addEventListener('click', (e) => {
        if (pointerPressed) { pointerPressed = false; return; }
        if (keyHeld) return;
        trigger(tid, pad);
      });
      return pad;
    }));
  document.addEventListener('keydown', (e) => {
    if (e.repeat || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === ' ' && e.target instanceof Element && !e.target.closest('button, a, input, select, textarea, dialog, [role="radio"], [tabindex]:not([tabindex="-1"])')) {
      e.preventDefault();
      if (engine.source && engine.source.id === id && (engine.state === 'playing' || engine.state === 'starting')) stopBtn.click(); else playBtn.click();
      return;
    }
    if (e.target instanceof Element && e.target.closest('input, select, textarea, dialog')) return;
    const tid = Object.keys(PAD_KEYS).find((k) => PAD_KEYS[k] === e.key);
    if (!tid) return;
    e.preventDefault();
    trigger(tid, pads.querySelector(`[data-pad="${tid}"]`));
  }, { signal: viewSignal() });

  // ---- transport ---------------------------------------------------------------------
  const id = newSourceId('machine');
  const position = h('p', { class: 'machine-position', 'aria-live': 'off', 'data-position': '' }, 'Stopped.');
  const playBtn = button('▶ Play', async () => {
    cancelSpeech();
    try {
      await engine.play({ id, loop: true, build: () => buildTimeline(current(), { loops: 1, continueLoop: true }) });
    } catch { position.textContent = 'Sound is not available in this browser.'; }
    renderTransport();
  }, { class: 'btn primary big', 'data-action': 'machine-play' });
  const stopBtn = button('■ Stop', () => { engine.stop(); renderTransport(); }, { class: 'btn big', 'data-action': 'machine-stop' });
  function renderTransport() {
    const mine = engine.source && engine.source.id === id && (engine.state === 'playing' || engine.state === 'starting');
    playBtn.setAttribute('aria-pressed', mine ? 'true' : 'false');
    playBtn.classList.toggle('playing', mine);
    if (!mine) position.textContent = engine.state === 'paused' && engine.source && engine.source.id === id ? 'Paused. Press Play to start again.' : 'Stopped.';
  }
  track(engine.on(() => renderTransport()));
  track(onPlayhead((pos, sid) => {
    if (!pos || sid !== id || !pos.timeline) return;
    const step = Math.floor(pos.t / pos.timeline.secPerTick / SIXTEENTH) % 16;
    position.textContent = `Playing — beat ${Math.floor(step / 4) + 1}, step ${step + 1} of 16`;
  }));

  const tempoLabel = h('span', null, `Tempo ${current().tempo} BPM`);
  const tempo = h('input', { type: 'range', min: '60', max: '180', step: '1', value: String(Math.max(60, Math.min(180, current().tempo))), 'data-action': 'machine-tempo', 'aria-label': 'Tempo in beats per minute',
    'aria-valuetext': `${current().tempo} beats per minute`,
    on: { change: (e) => doc.apply((c) => setTempo(c, Number(e.target.value))) } });
  const swingLabel = h('span', null, `Swing ${current().swing}%`);
  const swing = h('input', { type: 'range', min: '50', max: '75', step: '1', value: String(current().swing), 'data-action': 'machine-swing', 'aria-label': 'Swing percent',
    'aria-valuetext': `${current().swing} percent`,
    on: { change: (e) => doc.apply((c) => setSwing(c, Number(e.target.value))) } });
  const grooveSel = h('select', { 'data-action': 'machine-groove', 'aria-label': 'Load a groove' },
    h('option', { value: '' }, 'Load a groove…'), ...GROOVES.map((g) => h('option', { value: g.id }, g.label)));
  grooveSel.addEventListener('change', () => {
    const g = GROOVES.find((x) => x.id === grooveSel.value);
    grooveSel.value = '';
    if (!g) return;
    const events = buildCreation({ lanes: g.spec.lanes }, { seed: `groove/${g.id}` }).patterns[0].events;
    const ok = doc.apply((c) => {
      let n = withPattern(c, c.main, (p) => ({ ...p, events: events.map((e) => ({ ...e })) }));
      n = setTempo(n, g.spec.tempo);
      if (g.spec.perc) n = setTrack(n, 'perc', { sound: g.spec.perc });
      return n;
    });
    if (ok) announce(`Loaded ${g.label}. Undo brings back your beat.`);
  });
  const undoBtn = button('↶ Undo', () => doc.undo(), { class: 'btn', 'data-action': 'machine-undo' });
  const clearBtn = button('Clear', () => {
    if (doc.apply((c) => withPattern(c, c.main, (p) => (p.events.length ? { ...p, events: [] } : p)))) announce('Beat cleared. Undo brings it back.');
  }, { class: 'btn', 'data-action': 'machine-clear' });

  // ---- grid ---------------------------------------------------------------------------
  const lanes = [...DRUM_TRACKS.map((t) => ({ track: t, kind: 'drum' })), { track: 'bass', kind: 'bass' }];
  const grid = stepGrid({ getCreation: current, apply: doc.apply, getPatternId: () => current().main, lanes, stepTicks: SIXTEENTH, bassPitches: BASS_PENTATONIC, transportId: id });
  const nameLine = h('p', { class: 'small muted', 'data-machine-name': '' });
  const refresh = () => {
    const c = current();
    grid.refresh();
    undoBtn.disabled = !doc.canUndo();
    clearBtn.disabled = !getCreationEvents(c);
    tempoLabel.textContent = `Tempo ${c.tempo} BPM`;
    tempo.value = String(Math.max(60, Math.min(180, c.tempo)));
    tempo.setAttribute('aria-valuetext', `${c.tempo} beats per minute`);
    swingLabel.textContent = `Swing ${c.swing}%`;
    swing.value = String(c.swing);
    swing.setAttribute('aria-valuetext', `${c.swing} percent`);
    renderChallenge();
    const percPad = pads.querySelector('[data-pad="perc"] .pad-label');
    if (percPad) percPad.textContent = `Percussion (${SOUNDS[getTrack(c, 'perc').sound].label})`;
    nameLine.textContent = adoptedId ? `Your beat: ${renderName(c.name)}, in your library.` : 'Starter groove — change anything. Your first edit adds it to your library.';
    renderSave();
  };
  doc.onChange(refresh);

  // Save state comes only from the verified save status; this screen never claims more.
  const saveLine = h('p', { class: 'small', 'data-machine-save': '', 'aria-live': 'polite' });
  function renderSave() {
    if (!adoptedId) { saveLine.replaceChildren(); return; }
    const st = saveStatusText();
    const text = /[.…!?]$/.test(st.text) ? st.text : `${st.text}.`;
    const kids = [`Save status: ${text}`];
    if (st.cls === 'warn') kids.push(h('span', null, ' ', h('a', { href: '#/data' }, 'Export or fix on Save codes')));
    saveLine.replaceChildren(...kids);
  }
  track(onChange(() => renderSave()));

  // ---- DJ Penny's challenge levels (optional; met challenges are remembered) --------
  const metSet = () => new Set(cleanMet(machineExt(app.ws).met));
  const firstOpenLevel = () => { let i = 0; while (i + 1 < LEVELS.length && levelUnlocked(i + 1, [...metSet()])) i++; return i; };
  let levelIdx = firstOpenLevel();
  let chId = (LEVELS[levelIdx].challenges.find((c) => !metSet().has(c.id)) || LEVELS[levelIdx].challenges[0]).id;
  let lastOk = null; // the state on arrival never counts as meeting a challenge
  const challengeBox = h('section', { class: 'challenge', 'aria-labelledby': 'ch-h', 'data-challenge': '' });
  function selectChallenge(id) { chId = id; lastOk = checkChallenge(id, current()); renderChallenge(); }
  function renderChallenge() {
    const level = LEVELS[levelIdx];
    const ch = level.challenges.find((c) => c.id === chId) || level.challenges[0];
    const ok = checkChallenge(ch.id, current());
    if (lastOk === null) lastOk = ok;
    if (ok && !lastOk) {
      const metNow = metSet();
      if (!metNow.has(ch.id)) {
        update((ws) => withMachine(ws, { met: [...cleanMet(machineExt(ws).met), ch.id] }));
        announce(`Challenge met: ${ch.title}!`);
        toast(`★ ${ch.title}`);
      }
      if (stageEl && stageEl.celebrate) stageEl.celebrate();
    }
    lastOk = ok;
    const met = metSet();
    const all = [...met];
    const levelMet = level.challenges.filter((c) => met.has(c.id)).length;
    const nextLocked = levelIdx + 1 < LEVELS.length && !levelUnlocked(levelIdx + 1, all);
    challengeBox.replaceChildren(
      h('div', { class: 'level-tabs', role: 'radiogroup', 'aria-label': 'Challenge level' },
        LEVELS.map((l, i) => {
          const open = levelUnlocked(i, all);
          const n = l.challenges.filter((c) => met.has(c.id)).length;
          return h('button', { type: 'button', role: 'radio', class: ['chip', open ? '' : 'locked'], 'aria-checked': i === levelIdx ? 'true' : 'false', 'data-level': l.id, disabled: !open,
            on: { click: () => { levelIdx = i; selectChallenge((l.challenges.find((c) => !met.has(c.id)) || l.challenges[0]).id); } } },
          open ? `${l.title} · ${n}/${l.challenges.length} ★` : `${l.title} 🔒`);
        })),
      h('h2', { id: 'ch-h' }, `DJ Penny’s challenge: ${ch.title}`),
      h('p', null, ch.text),
      h('p', { class: ['ch-status', ok ? 'ok' : ''], 'data-challenge-met': ok ? 'yes' : 'no' },
        ok ? '★ Challenge met! Play it and enjoy, or pick another.' : met.has(ch.id) ? '★ You met this one before — your beat has changed since. Try it again any time.' : '☆ Not yet — edit your beat to meet it.'),
      h('ol', { class: 'challenge-list' }, level.challenges.map((c) => h('li', null,
        h('button', { type: 'button', class: ['chip', c.id === ch.id ? 'active' : ''], 'aria-pressed': c.id === ch.id ? 'true' : 'false', 'data-challenge-id': c.id,
          on: { click: () => selectChallenge(c.id) } }, `${met.has(c.id) ? '★' : '☆'} ${c.title}`)))),
      h('p', { class: 'small muted' }, nextLocked
        ? `Meet ${UNLOCK_NEED} challenges in this level to open ${LEVELS[levelIdx + 1].title} (${levelMet}/${UNLOCK_NEED}). Challenges are optional and never affect your lessons.`
        : 'Challenges are optional and never affect your lessons.'));
  }

  const stageEl = courtyardStage();

  main.append(h('article', { class: 'machine' },
    head,
    tip,
    stageEl,
    h('section', { class: 'machine-pads', 'aria-labelledby': 'pads-h' }, h('h2', { id: 'pads-h', class: 'visually-hidden' }, 'Pads'), pads, lastPlayed),
    h('section', { class: 'machine-controls', 'aria-label': 'Loop controls' },
      h('div', { class: 'toolbar' }, playBtn, stopBtn, undoBtn, clearBtn,
        h('label', { class: 'slider' }, tempoLabel, tempo),
        h('label', { class: 'slider' }, swingLabel, swing)),
      h('div', { class: 'toolbar' }, grooveSel,
        button('Export WAV', () => openExportDialog(current), { class: 'btn small', 'data-action': 'machine-export' }),
        button('Share link', () => openShareDialog(current()), { class: 'btn small', 'data-action': 'machine-share' })),
      position),
    challengeBox,
    h('section', { class: 'machine-grid', 'aria-labelledby': 'grid-h' },
      h('h2', { id: 'grid-h' }, 'Loop: 16 steps, 4 beats'),
      nameLine,
      saveLine,
      grid),
    links(() => adoptedId)));
  refresh();
  renderTransport();
}

function getCreationEvents(c) {
  return c.patterns.find((p) => p.id === c.main).events.length;
}

function links(getId) {
  const toEditor = (e) => {
    const id = getId && getId();
    if (!id && pendingStarter) {
      // Opening the full editor keeps the starter: save it first so nothing is lost.
      const c = pendingStarter;
      update((ws) => withPointer(putCreation(ws, c), c.id));
      e.preventDefault();
      location.hash = `#/studio/${c.id}`;
    } else if (id) {
      e.preventDefault();
      location.hash = `#/studio/${id}`;
    }
  };
  return h('nav', { class: 'machine-links', 'aria-label': 'More' },
    h('a', { class: 'btn', href: '#/map', 'data-link': 'learn' }, 'Learn: lessons and map'),
    h('a', { class: 'btn', href: '#/library', 'data-link': 'library' }, 'My library'),
    h('a', { class: 'btn', href: '#/data', 'data-link': 'data' }, 'Save codes and export'),
    getId ? h('a', { class: 'btn', href: '#/create', 'data-link': 'editor', on: { click: toEditor } }, 'Full editor (swing, mixer, bass, songs)') : null,
    h('a', { class: 'btn', href: '#/create', 'data-link': 'create' }, 'Free Create'));
}
