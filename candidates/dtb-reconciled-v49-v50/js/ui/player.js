// Playback controls shared by lessons and editors. Visuals follow the audio clock.
import { engine } from '../audio/engine.js';
import { buildTimeline } from '../core/timeline.js';
import { h, button, icon, announce } from './dom.js';
import { cancelSpeech } from './speech.js';
import { track } from './scope.js';

let sourceCounter = 0;
export const newSourceId = (prefix = 'src') => `${prefix}-${++sourceCounter}`;

// ---- audio-clock playhead loop -------------------------------------------------
const playheadSubs = new Set();
let rafId = null;
function frame() {
  rafId = null;
  const pos = engine.position();
  for (const fn of playheadSubs) {
    try { fn(pos, engine.source ? engine.source.id : null); } catch (e) { console.error(e); }
  }
  if (engine.state === 'playing' || engine.state === 'starting') rafId = requestAnimationFrame(frame);
}
export function onPlayhead(fn) {
  playheadSubs.add(fn);
  return () => playheadSubs.delete(fn);
}
// For a widget's playhead: stops by itself once `el` was on the page and has been replaced,
// so rebuilding a grid inside one view never leaves the old one listening.
export function onPlayheadWhile(el, fn) {
  let shown = false;
  const off = onPlayhead((pos, sid) => {
    if (el.isConnected) shown = true;
    else if (shown) { off(); return; }
    fn(pos, sid);
  });
  return off;
}
engine.on(() => {
  if ((engine.state === 'playing' || engine.state === 'starting') && rafId === null) rafId = requestAnimationFrame(frame);
  if (engine.state !== 'playing') for (const fn of playheadSubs) { try { fn(null, null); } catch { /* ignore */ } }
});

// Visual-only help when audio cannot play (or the person prefers to read/see).
export function audioProblemNote(onVisual) {
  return h('div', { class: 'note warn', role: 'status' },
    h('p', { text: 'Sound could not start in this browser. You can keep going with the visual guide; the step will be marked “completed with visual help”.' }),
    onVisual ? button('Continue without sound', onVisual, { class: 'btn small' }) : null);
}

/**
 * A finite example player (lesson examples, quiz options, Sound Card demos).
 * onHeard fires when the example has played to the end of its music.
 */
export function exampleButton({ label = 'Play example', getCreation, scope = 'pattern', loops = 2, onHeard, compact = false, key }) {
  const id = newSourceId('ex');
  const btn = h('button', { type: 'button', class: ['btn', 'play', compact ? 'small' : ''], 'aria-pressed': 'false', key: key || id },
    icon('play'), h('span', { class: 'lbl' }, label));
  const setState = () => {
    const on = engine.isPlaying(id);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.classList.toggle('playing', on);
    btn.querySelector('.icon').textContent = on ? '■' : '▶';
    btn.querySelector('.lbl').textContent = on ? 'Stop' : label;
  };
  const off = track(engine.on((eng, ev) => {
    if (!btn.isConnected && btn._mounted) { off(); return; }
    if (ev && ev.id === id && (ev.musicEnded || ev.ended)) { if (onHeard) onHeard(); }
    setState();
  }));
  requestAnimationFrame(() => { btn._mounted = btn.isConnected; });
  btn.addEventListener('click', async () => {
    if (engine.isPlaying(id)) { engine.stop(); return; }
    cancelSpeech();
    const c = getCreation();
    try {
      await engine.play({ id, loop: false, build: () => buildTimeline(c, { scope, loops }) });
    } catch (e) {
      announce('Sound could not start.');
      btn.dispatchEvent(new CustomEvent('audiofail', { bubbles: true }));
    }
  });
  btn._dispose = off;
  setState();
  return btn;
}

/**
 * Transport for a working creation that the person edits while it loops.
 * opts.getCreation, opts.getPatternId, opts.scope() → 'pattern' | 'arrangement',
 * opts.getSolo, opts.getBypass (Studio low cuts off, listening aid), opts.editStamp() (increments on every edit), opts.onHeard(),
 * opts.onCycle(). "Heard" means one full loop (or the whole arrangement) played with no
 * edit since it began.
 */
export function transport(opts) {
  const id = opts.id || newSourceId('tr');
  const stamps = new Map();
  const scopes = new Map();
  const wrap = h('div', { class: 'transport', role: 'group', 'aria-label': opts.label || 'Playback' });
  const playBtn = h('button', { type: 'button', class: 'btn play primary', key: `${id}-play`, 'aria-pressed': 'false' }, icon('play'), h('span', { class: 'lbl' }, 'Play'));
  const status = h('p', { class: 'transport-status', 'aria-live': 'polite' });
  const restartBtn = button('Start from the beginning', () => start(0), { class: 'btn small', hidden: true });
  wrap.append(playBtn, restartBtn, status);

  const scope = () => (opts.scope ? opts.scope() : 'pattern');
  function source() {
    const loop = scope() === 'pattern';
    return {
      id,
      loop,
      build: (cycle) => {
        stamps.set(cycle, opts.editStamp ? opts.editStamp() : 0);
        const playing = scope(); // what this cycle plays, whatever is chosen while it sounds
        scopes.set(cycle, playing);
        return buildTimeline(opts.getCreation(), {
          scope: playing,
          patternId: opts.getPatternId ? opts.getPatternId() : undefined,
          loops: 1,
          solo: opts.getSolo ? opts.getSolo() : null,
          bypass: opts.getBypass ? opts.getBypass() : false,
          continueLoop: loop,
        });
      },
    };
  }
  async function start(fromBar) {
    cancelSpeech();
    try {
      const ok = await engine.play(source(), { fromBar });
      if (!ok) status.textContent = 'Sound could not start. Tap Play again.';
    } catch {
      status.textContent = 'Sound is not available in this browser.';
      wrap.dispatchEvent(new CustomEvent('audiofail', { bubbles: true }));
    }
  }
  function render() {
    const mine = engine.source && engine.source.id === id;
    const playing = mine && (engine.state === 'playing' || engine.state === 'starting');
    const paused = engine.state === 'paused' && mine;
    playBtn.setAttribute('aria-pressed', playing ? 'true' : 'false');
    playBtn.classList.toggle('playing', playing);
    playBtn.querySelector('.icon').textContent = playing ? '■' : '▶';
    playBtn.querySelector('.lbl').textContent = playing ? 'Stop' : paused ? 'Resume' : 'Play';
    restartBtn.hidden = !paused;
    if (paused) {
      const why = engine.pauseInfo.reason === 'background' ? 'Paused because the page went into the background.'
        : engine.pauseInfo.reason === 'interrupted' ? 'Paused because sound was interrupted.' : 'Paused.';
      status.textContent = `${why} Resume starts from bar ${engine.pauseInfo.bar + 1}.`;
    } else if (playing) status.textContent = scope() === 'pattern' ? 'Looping. Edits play on the next loop.' : 'Playing the arrangement.';
    else if (!status.textContent.startsWith('Sound')) status.textContent = '';
  }
  const off = track(engine.on((eng, ev) => {
    if (!wrap.isConnected && wrap._mounted) { off(); return; }
    if (ev && ev.id === id) {
      if (ev.cycle !== undefined) {
        const finished = ev.cycle - 1;
        if (stamps.get(finished) === (opts.editStamp ? opts.editStamp() : 0) && opts.onHeard) opts.onHeard(scopes.get(finished));
        if (opts.onCycle) opts.onCycle(ev.cycle);
      }
      if (ev.musicEnded && stamps.get(0) === (opts.editStamp ? opts.editStamp() : 0) && opts.onHeard) opts.onHeard(scopes.get(0));
    }
    render();
  }));
  requestAnimationFrame(() => { wrap._mounted = wrap.isConnected; });
  playBtn.addEventListener('click', () => {
    const mine = engine.source && engine.source.id === id;
    if (mine && (engine.state === 'playing' || engine.state === 'starting')) { engine.stop(); return; }
    if (mine && engine.state === 'paused') { start(engine.pauseInfo.bar); return; }
    start(0);
  });
  wrap._dispose = off;
  wrap._id = id;
  render();
  return wrap;
}
