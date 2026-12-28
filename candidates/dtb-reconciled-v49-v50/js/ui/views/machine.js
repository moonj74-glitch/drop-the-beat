// The beat machine: Drop the Beat's first screen. Live drum pads, a 16-step loop grid and
// the essential controls, hosted by DJ Penny (a fictional DJ). Uses the existing model,
// timeline, engine and save system; nothing here records performances or the microphone.
import { h, button, announce, toast, add, fill } from '../dom.js';
import { app, update, onChange, inRecovery } from '../app.js';
import { totalDone } from '../../core/progress.js';
import { saveStatusText } from '../shell.js';
import { stepGrid } from '../grid.js';
import { createDoc } from '../widgets.js';
import { onPlayhead, newSourceId, exampleButton } from '../player.js';
import { track, viewSignal } from '../scope.js';
import { SKINS, ownedSkins, currentSkin, withLook } from '../../core/look.js';
import { cancelSpeech } from '../speech.js';
import { engine } from '../../audio/engine.js';
import { buildTimeline, isSwungTick, heardTick } from '../../core/timeline.js';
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
import { dayKey, promptFor, todayExt, madeToday, withTodayMade } from '../../core/today.js';
import { setSwing, setTrack } from '../../core/model.js';
import { CLAVE } from '../../core/scoring.js';
import { FEATURES, CROWD_POINTS, CROWD_BUSY_FROM, CROWD_BUSY_MAX, CROWD_TOP, readGroove, describeChange, nextIdea, showReaction, applyIdea, ideaId } from '../../core/vibe.js';

export const STARTER = Object.freeze({ tempo: 96, lanes: { kick: [1, 9, 11], snare: [5, 13], hatC: [1, 3, 5, 7, 9, 11, 13, 15] } });
const E8 = [1, 3, 5, 7, 9, 11, 13, 15];
const E16 = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16];
// Ready-made grooves (original patterns). Loading one replaces only this beat's steps,
// tempo and percussion sound, as a single undoable edit.
export const GROOVES = Object.freeze([
  { id: 'starter', label: 'Starter groove', spec: STARTER },
  { id: 'boombap', label: 'Boom bap', spec: { tempo: 90, lanes: { kick: [1, 8, 11], snare: [5, 13], hatC: E8 } } },
  { id: 'house', label: 'Four on the floor', spec: { tempo: 122, lanes: { kick: [1, 5, 9, 13], clap: [5, 13], hatO: [3, 7, 11, 15] } } },
  { id: 'halftime', label: 'Half-time', spec: { tempo: 140, lanes: { kick: [1, 12], snare: [9], hatC: E8 } } },
  { id: 'clave', label: 'Clave groove', spec: { tempo: 100, lanes: { perc: CLAVE.son32, kick: [1, 9], hatC: [3, 7, 11, 15] }, perc: 'dtb.clave.v1' } },
  { id: 'funk', label: 'Funk', spec: { tempo: 100, lanes: { kick: [1, 3, 8, 11], snare: [5, 10, 13], hatC: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16] } } },
  { id: 'trap', label: 'Trap (half-time)', spec: { tempo: 140, lanes: { kick: [1, 8, 11, 15], snare: [9], hatC: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16], hatO: [7] } } },
  { id: 'dembow', label: 'Dembow', spec: { tempo: 96, lanes: { kick: [1, 5, 9, 13], snare: [4, 7, 12, 15], hatC: E8 } } },
  { id: 'shuffle', label: 'Shuffle (swung hats)', spec: { tempo: 92, swing: 66, lanes: { kick: [1, 9, 11], snare: [5, 13], hatC: E16 } } }, // hats on every step, so swing has even steps to delay
  { id: 'onedrop', label: 'One drop', spec: { tempo: 76, lanes: { kick: [9], snare: [9], hatC: E8 } } },
  { id: 'techno', label: 'Techno', spec: { tempo: 130, lanes: { kick: [1, 5, 9, 13], hatC: E16, hatO: [3, 7, 11, 15] } } },
  { id: 'disco', label: 'Disco', spec: { tempo: 116, lanes: { kick: [1, 5, 9, 13], snare: [5, 13], hatC: E8, hatO: [3, 7, 11, 15] } } },
  { id: 'afrobeat', label: 'Afrobeat', spec: { tempo: 102, lanes: { kick: [1, 6, 9, 14], snare: [5, 13], hatC: E16 } } },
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
// review C8: "Got it" on DJ Penny's quick start is remembered in this save (additive:
// ws.ext.tips.quickStart), so the tip does not come back after a reload. Old saves have no
// mark and still see the tip once.
const quickStartSeen = (ws) => {
  const t = ws && ws.ext && ws.ext.tips;
  return !!(t && typeof t === "object" && !Array.isArray(t) && t.quickStart === true);
};
const withQuickStartSeen = (ws) => {
  if (quickStartSeen(ws)) return ws;
  const prev = ws.ext && ws.ext.tips && typeof ws.ext.tips === "object" && !Array.isArray(ws.ext.tips) ? ws.ext.tips : {};
  return { ...ws, ext: { ...ws.ext || {}, tips: { ...prev, quickStart: true } } };
};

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
  const tip = !saved && !tipDismissed && !quickStartSeen(app.ws) ? h('div', { class: 'note tip', 'data-tip': '', role: 'note' },
    h('p', null, h('strong', null, 'DJ Penny’s quick start: '), '1) Tap a pad. 2) Tap squares to build a loop. 3) Press Play. Your first change adds the beat to your library.'),
    // a brand-new player (no lesson steps done) gets one clear first lesson
    totalDone(app.ws) === 0 ? h('p', { class: 'small' }, h('a', { class: 'btn small', href: '#/lesson/block/start', 'data-action': 'tip-block-party' }, 'New here? Start Block Party')) : null,
    button('Got it', () => {
      tipDismissed = true;
      if (app.mode === 'writer' && !app.hold && !inRecovery()) update(withQuickStartSeen, { reward: false });
      main.querySelector('h1')?.focus(); tip.remove();
    }, { class: 'btn small', 'data-action': 'tip-dismiss' })) : null;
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
  // Hardware-style LCD: a visual duplicate of the tempo and position (the real text stays in
  // the labelled controls and in the position line inside the display).
  const lcdBpm = h('span', { class: 'lcd-bpm' }, `BPM ${String(current().tempo).padStart(3, '0')}`);
  const lcdStep = h('span', { class: 'lcd-step' }, 'STOP');
  const lcdDots = h('span', { class: 'lcd-dots' }, ...Array.from({ length: 16 }, (_, i) => h('i', { class: i % 4 === 0 ? 'beat' : '' })));
  const lcd = h('div', { class: 'hw-lcd', 'data-lcd': '' }, h('div', { class: 'lcd-row', 'aria-hidden': 'true' }, lcdBpm, lcdDots, lcdStep), position);
  const unit = h('div', { class: 'hw-unit', 'data-hw': '' });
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
    unit.classList.toggle('playing', mine);
    if (!mine) { lcdStep.textContent = engine.state === 'paused' ? 'PAUSE' : 'STOP'; for (const d of lcdDots.children) d.classList.remove('on'); }
    if (!mine) position.textContent = engine.state === 'paused' && engine.source && engine.source.id === id ? 'Paused. Press Play to start again.' : 'Stopped.';
  }
  track(engine.on(() => renderTransport()));
  track(onPlayhead((pos, sid) => {
    if (!pos || sid !== id || !pos.timeline) return;
    const step = Math.floor(heardTick(pos.timeline, pos.t) / SIXTEENTH) % 16;
    position.textContent = `Playing — beat ${Math.floor(step / 4) + 1}, step ${step + 1} of 16`;
    lcdStep.textContent = `STEP ${String(step + 1).padStart(2, '0')}`;
    [...lcdDots.children].forEach((d, i) => d.classList.toggle('on', i === step));
  }));

  const tempoLabel = h('span', null, `Tempo ${current().tempo} BPM`);
  const tempo = h('input', { type: 'range', min: String(Math.min(60, current().tempo)), max: String(Math.max(180, current().tempo)), step: '1', value: String(current().tempo), 'data-action': 'machine-tempo', 'aria-label': 'Tempo in beats per minute',
    'aria-valuetext': `${current().tempo} beats per minute`,
    on: { change: (e) => doc.apply((c) => setTempo(c, Number(e.target.value))) } });
  const swingLabel = h('span', null, `Swing ${current().swing}%`);
  // Swing only moves notes on the in-between steps; say so when it is up but has nothing to move.
  const swingHint = h('p', { class: 'small muted swing-hint', 'data-swing-hint': '', hidden: true },
    'Swing moves only the in-between steps (2, 4, 6 …). Put a hit on one of them to hear the bounce.');
  const swing = h('input', { type: 'range', min: '50', max: '75', step: '1', value: String(current().swing), 'data-action': 'machine-swing', 'aria-label': 'Swing percent',
    'aria-valuetext': `${current().swing} percent`,
    on: { change: (e) => doc.apply((c) => setSwing(c, Number(e.target.value))) } });
  const grooveSel = h('select', { 'data-action': 'machine-groove', 'aria-label': 'Load a groove' },
    h('option', { value: '' }, 'Load a groove…'), h('option', { value: 'surprise' }, '🎲 Surprise me'),
    ...GROOVES.map((g) => h('option', { value: g.id }, g.label)));
  grooveSel.addEventListener('change', () => {
    let id = grooveSel.value;
    grooveSel.value = '';
    if (id === 'surprise') { // a random groove, never the empty grid
      const pool = GROOVES.filter((x) => x.id !== 'empty');
      id = pool[defaultRandom(4)[0] % pool.length].id;
    }
    const g = GROOVES.find((x) => x.id === id);
    if (!g) return;
    const events = buildCreation({ lanes: g.spec.lanes }, { seed: `groove/${g.id}` }).patterns[0].events;
    const ok = doc.apply((c) => {
      let n = withPattern(c, c.main, (p) => ({ ...p, events: events.map((e) => ({ ...e })) }));
      n = setTempo(n, g.spec.tempo);
      n = setSwing(n, g.spec.swing || 50); // every groove sets its own swing, so Shuffle's 66% never leaks into the next one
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
    lcdBpm.textContent = `BPM ${String(c.tempo).padStart(3, '0')}`;
    tempo.min = String(Math.min(60, c.tempo)); // the range stretches to fit a tempo outside 60-180 (review C6)
    tempo.max = String(Math.max(180, c.tempo));
    tempo.value = String(c.tempo);
    tempo.setAttribute('aria-valuetext', `${c.tempo} beats per minute`);
    swingLabel.textContent = `Swing ${c.swing}%`;
    swing.value = String(c.swing);
    swing.setAttribute('aria-valuetext', `${c.swing} percent`);
    const main = c.patterns.find((p) => p.id === c.main);
    swingHint.hidden = !(c.swing > 50 && main && !main.events.some((e) => isSwungTick(e.on)));
    renderChallenge();
    renderToday();
    const percPad = pads.querySelector('[data-pad="perc"] .pad-label');
    if (percPad) percPad.textContent = `Percussion (${SOUNDS[getTrack(c, 'perc').sound].label})`;
    nameLine.textContent = adoptedId ? `Your beat: ${renderName(c.name)}, in your library.` : 'Starter groove — change anything. Your first edit adds it to your library.';
    renderSave();
    renderCrowd();
  };
  doc.onChange(refresh);

  // ---- the crowd: reacts to what the beat actually contains ----------------------------
  let lastReading = null;
  const crowdBar = h('span', { class: 'crowd-fill' });
  const crowdMeter = h('div', { class: 'crowd-meter', role: 'meter', 'aria-label': 'Crowd energy', 'aria-valuemin': '0', 'aria-valuemax': '100' }, crowdBar);
  const crowdMood = h('p', { class: 'crowd-mood', 'data-crowd-mood': '' });
  const crowdSay = h('p', { class: 'crowd-say', 'aria-live': 'polite', 'data-crowd-say': '' });
  const crowdHas = h('ul', { class: 'crowd-has', 'aria-label': 'What the crowd hears' });
  const crowdIdeaText = h('span', { 'data-crowd-idea': '' });
  const showMe = button('Show me', () => {
    if (doc.apply((c) => applyIdea(c))) announce('Added. Undo takes it back.');
  }, { class: 'btn tiny', 'data-action': 'show-me', title: 'Adds this idea to your beat. Undo takes it back.' });
  const crowdIdea = h('p', { class: 'small muted crowd-idea' }, crowdIdeaText, ' ', showMe);
  // "How the crowd scores" (review Top-10 #3, Z.ai): presentation only. Lists the nine ideas
  // with their points, ticks the ones in the beat, and states the too-busy rule.
  const CROWD_LABEL = { pulse: "Steady kick", four: "Four on the floor", backbeat: "Backbeat", drive: "Driving hats", offhats: "Off-beat hats", synco: "Syncopation", bassLock: "Bass locked to kick", swing: "Swing", perc: "Percussion" };
  const crowdMathsList = h("ul", { class: "crowd-maths-list" });
  const crowdMathsBusy = h("p", { class: "small muted" });
  const crowdMaths = h(
    "details",
    { class: "crowd-maths", "data-crowd-maths": "" },
    h("summary", null, "How the crowd scores"),
    crowdMathsList,
    crowdMathsBusy
  );
  function renderCrowdMaths(r) {
    fill(crowdMathsList, ...FEATURES.map((x) => h(
      "li",
      { "data-on": r.features[x.id] ? "yes" : "no" },
      r.features[x.id] ? "✓ " : "○ ",
      `${CROWD_LABEL[x.id]}: ${CROWD_POINTS[x.id]} points`,
      h("span", { class: "visually-hidden" }, r.features[x.id] ? " (in your beat)" : " (not yet)")
    )));
    const over = Math.max(0, r.total - CROWD_BUSY_FROM);
    // review V7 (Vibe): say plainly that all nine ideas add up to 96 (points unchanged)
    crowdMathsBusy.textContent = `All nine together add up to ${CROWD_TOP}. Too busy: above ${CROWD_BUSY_FROM} drum hits, each extra hit takes away 1 point (at most ${CROWD_BUSY_MAX}). Your beat has ${r.total} drum hits${over ? `, so it loses ${Math.min(CROWD_BUSY_MAX, over)}` : ""}.`;
  }
  // Compare: hear the beat as it was before the last edit, then as it is now.
  let lastCreation = null;
  let prevCreation = null;
  const compare = h('div', { class: 'row small-gap crowd-compare', 'data-compare': '', hidden: true },
    h('span', { class: 'small' }, 'Your last change:'),
    exampleButton({ label: 'Hear before', getCreation: () => prevCreation || current(), loops: 2, compact: true, key: 'ab-before' }),
    exampleButton({ label: 'Hear now', getCreation: current, loops: 2, compact: true, key: 'ab-now' }));
  // Perform: play the loop twice for the crowd; at the end they respond to what was played.
  const showResult = h('div', { class: 'show-result', 'aria-live': 'polite', 'data-show-result': '' });
  const bestOf = () => { const b = machineExt(app.ws).bestShow; return Number.isInteger(b) && b >= 0 && b <= 100 ? b : null; };
  let showDone = false;
  const showBtn = exampleButton({
    label: 'Perform it for the crowd (2 loops)', getCreation: () => { showDone = false; return current(); }, loops: 2, key: 'perform',
    onHeard: () => {
      if (showDone) return;
      showDone = true;
      const r = readGroove(current());
      const re = showReaction(r);
      const best = bestOf();
      const isBest = r.total > 0 && (best === null || r.energy > best);
      if (isBest) update((ws) => withMachine(ws, { bestShow: r.energy }));
      fill(showResult,
        h('p', { class: ['show-cheer', `tier-${re.tier}`] }, `${re.cheer} · energy ${r.energy}/100`),
        h('p', null, re.line),
        h('p', { class: 'small muted' }, isBest ? (best === null ? 'Your first show. Change something and perform again to beat it.' : `New best show! (Your old best was ${best}.)`)
          : `Your best show so far: ${best}/100. Change something and perform again.`));
      if (re.tier >= 3 && stageEl && stageEl.celebrate) stageEl.celebrate();
      announce(`${re.cheer}. Energy ${r.energy} out of 100.`);
    },
  });
  const crowdBox = h('section', { class: 'crowd', 'aria-labelledby': 'crowd-h', 'data-crowd': '' },
    h('h2', { id: 'crowd-h', class: 'hw-label' }, 'Crowd'), crowdMeter,
    h('p', { class: 'small muted crowd-style', 'data-crowd-style': '' }, 'This crowd likes party dance grooves — other styles have other goals.'),
    crowdMood, crowdSay, crowdHas, compare, crowdIdea, crowdMaths,
    h('div', { class: 'row small-gap show-row' }, showBtn, bestOf() !== null ? h('span', { class: 'small muted', 'data-best-show': '' }, `Best show: ${bestOf()}/100`) : null),
    showResult);
  function renderCrowd() {
    const c = current();
    if (lastCreation && lastCreation !== c) { prevCreation = lastCreation; compare.hidden = false; }
    lastCreation = c;
    const r = readGroove(c);
    crowdBar.style.width = `${r.energy}%`;
    crowdMeter.setAttribute('aria-valuenow', String(r.energy));
    crowdMeter.setAttribute('aria-valuetext', `${r.energy} out of 100: ${r.mood}`);
    crowdMeter.dataset.energy = String(r.energy);
    crowdMood.textContent = `${r.mood} (energy ${r.energy}/100)`;
    if (lastReading) {
      const said = describeChange(lastReading, r);
      if (said) crowdSay.textContent = `DJ Penny: ${said}`;
    } else crowdSay.textContent = 'DJ Penny: Change a step and watch the crowd. They react to what you actually put in the beat.';
    fill(crowdHas, ...r.list.map((id) => h('li', null, '✓ ', { pulse: 'Steady kick', four: 'Four on the floor', backbeat: 'Backbeat', drive: 'Driving hats', offhats: 'Off-beat hats', synco: 'Syncopation', bassLock: 'Bass locked to kick', swing: 'Swing', perc: 'Percussion' }[id])));
    crowdIdeaText.textContent = nextIdea(r);
    renderCrowdMaths(r);
    showMe.hidden = !ideaId(r);
    if (stageEl) stageEl.style.setProperty('--energy', String(r.energy / 100));
    if (stageEl) stageEl.dataset.energy = r.energy >= 75 ? 'high' : r.energy >= 40 ? 'mid' : 'low';
    lastReading = r;
  }

  // Save state comes only from the verified save status; this screen never claims more.
  const saveLine = h('p', { class: 'small', 'data-machine-save': '', 'aria-live': 'polite' });
  function renderSave() {
    if (!adoptedId) { saveLine.replaceChildren(); return; }
    const st = saveStatusText();
    const text = /[.…!?]$/.test(st.text) ? st.text : `${st.text}.`;
    const kids = [`Save status: ${text}`];
    if (st.cls === 'warn') kids.push(h('span', null, ' ', h('a', { href: '#/data' }, 'Export or fix on Save codes')));
    saveLine.replaceChildren(...kids);
    saveLine.dataset.state = st.cls || 'plain'; // phones show the ordinary status in the header; here only a warning (review C7)
  }
  track(onChange(() => renderSave()));

  // ---- Today's Beat: one prompt a day from the local date; no streaks, missing a day costs nothing
  let todayLast = null; // as with challenges, the beat on arrival never counts
  const todayBox = h('section', { class: 'challenge today', 'aria-labelledby': 'today-h', 'data-today': '' });
  function renderToday() {
    const key = dayKey();
    const p = promptFor(key);
    const ok = p.check(current());
    if (todayLast === null || todayLast.key !== key) todayLast = { key, ok };
    if (ok && !todayLast.ok && !madeToday(app.ws, key)) {
      update((ws) => withTodayMade(ws, key));
      announce(`Today’s Beat made: ${p.title}!`);
      toast(`★ Today’s Beat: ${p.title}`);
      if (stageEl && stageEl.celebrate) stageEl.celebrate();
    }
    todayLast.ok = ok;
    const made = madeToday(app.ws, key);
    const { total } = todayExt(app.ws);
    todayBox.replaceChildren(
      h('h2', { id: 'today-h' }, `Today’s Beat: ${p.title}`),
      h('p', { 'data-today-id': p.id }, p.text),
      h('p', { class: ['ch-status', ok ? 'ok' : ''], 'data-today-made': made ? 'yes' : 'no' },
        ok ? '★ You made Today’s Beat! Give it a play.' : made ? '★ Made today. Your beat has changed since; that’s fine.' : '☆ Not yet. Edit your beat to make it.'),
      h('p', { class: 'small muted', 'data-today-total': '' },
        `${total ? `Days you’ve made Today’s Beat: ${total}. ` : ''}A new prompt comes each day. Skipping a day costs nothing.`));
  }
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

  // ---- machine skins: earned through play, equipped at once (ext.look.skin) -------------
  unit.dataset.skin = currentSkin(app.ws);
  const skinBox = h('section', { class: 'skins', 'aria-labelledby': 'skin-h', 'data-skins': '' });
  function renderSkins() {
    const owned = ownedSkins(app.ws);
    const cur = currentSkin(app.ws);
    unit.dataset.skin = cur;
    skinBox.replaceChildren(
      h('h2', { id: 'skin-h' }, 'Machine skin'),
      h('div', { class: 'skin-list', role: 'group', 'aria-label': 'Machine skin' }, SKINS.map((s) => {
        const has = owned.includes(s.id);
        return h('button', { type: 'button', class: ['chip', 'skin-chip', has ? '' : 'locked', s.id === cur ? 'active' : ''], 'data-skin-id': s.id, 'aria-pressed': s.id === cur ? 'true' : 'false', disabled: !has,
          title: has ? s.title : `Locked: ${s.how}`, on: { click: () => { update((ws) => withLook(ws, { skin: s.id })); if (unit.dataset.skin !== s.id) renderSkins(); skinBox.querySelector(`[data-skin-id="${s.id}"]`)?.focus(); announce(`${s.title} skin on.`); } } },
        h('span', { class: 'skin-swatch', 'data-swatch': s.id, 'aria-hidden': 'true' }), has ? s.title : `${s.title} 🔒`);
      })),
      h('ul', { class: 'small muted skin-how' }, SKINS.filter((s) => !owned.includes(s.id)).map((s) => h('li', null, `${s.title}: ${s.how}`))),
      h('p', { class: 'small muted' }, `${owned.length} of ${SKINS.length} skins earned. Skins only change how the machine looks.`));
  }
  track(onChange(() => { if (currentSkin(app.ws) !== unit.dataset.skin || ownedSkins(app.ws).length !== skinBox.querySelectorAll('.skin-chip:not(.locked)').length) renderSkins(); }));
  renderSkins();

  // The machine itself: one hardware-style unit holding the display, transport, pads and
  // the step sequencer. Purely visual grouping; every control keeps its label and behaviour.
  add(unit,
    h('div', { class: 'hw-plate', 'aria-hidden': 'true' },
      h('span', { class: 'hw-brand' }, 'DROP-16'), h('span', { class: 'hw-model' }, 'Beat machine · step sequencer'),
      h('span', { class: 'hw-screws' }), h('span', { class: 'hw-power', title: 'Lit while playing' })),
    lcd,
    h('section', { class: 'machine-pads', 'aria-labelledby': 'pads-h' }, h('h2', { id: 'pads-h', class: 'hw-label' }, 'Pads'), pads, lastPlayed),
    h('section', { class: 'machine-controls', 'aria-label': 'Loop controls' },
      h('div', { class: 'toolbar hw-transport' }, playBtn, stopBtn, undoBtn, clearBtn,
        h('label', { class: 'slider hw-fader' }, tempoLabel, tempo),
        h('label', { class: 'slider hw-fader' }, swingLabel, swing)),
      swingHint,
      h('div', { class: 'toolbar' }, grooveSel,
        button('Export WAV', () => openExportDialog(current), { class: 'btn small', 'data-action': 'machine-export' }),
        button('Share link', () => openShareDialog(current()), { class: 'btn small', 'data-action': 'machine-share' }))),
    h('section', { class: 'machine-grid', 'aria-labelledby': 'grid-h' },
      h('h2', { id: 'grid-h', class: 'hw-label' }, 'Loop: 16 steps, 4 beats'),
      nameLine,
      saveLine,
      grid));
  // The page order is the order on screen, so Tab and a screen reader follow the eye (0.2.9).
  main.append(h('article', { class: 'machine' },
    head,
    tip,
    unit,
    crowdBox,
    stageEl,
    todayBox,
    challengeBox,
    skinBox,
    links(() => adoptedId)));
  if (tip) {
    // On a phone held sideways the machine fills the short screen, so there the hint follows it, in the page as well.
    const short = matchMedia('(max-height: 480px) and (orientation: landscape)');
    const placeTip = () => {
      if (!tip.isConnected) return;
      const held = tip.contains(document.activeElement) ? document.activeElement : null; // moving an element drops the focus
      if (short.matches) unit.after(tip); else unit.before(tip);
      if (held) held.focus({ preventScroll: true });
    };
    placeTip();
    short.addEventListener('change', placeTip);
    track(() => short.removeEventListener('change', placeTip));
  }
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
    h('a', { class: 'btn', href: '#/match', 'data-link': 'match' }, 'Groove Match: rebuild beats by ear'),
    h('a', { class: 'btn', href: '#/library', 'data-link': 'library' }, 'My library'),
    h('a', { class: 'btn', href: '#/data', 'data-link': 'data' }, 'Save codes and export'),
    getId ? h('a', { class: 'btn', href: '#/create', 'data-link': 'editor', on: { click: toEditor } }, 'Full editor (swing, mixer, bass, songs)') : null,
    h('a', { class: 'btn', href: '#/create', 'data-link': 'create' }, 'Free Create'));
}
