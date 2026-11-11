// Simplified two-deck cueing: extend a break by starting it again on the other deck.
// Timing help (on by default, labelled) lets a cue anywhere in the break land exactly on
// the next bar. Without help, the cue must come during the break's last beat.
import { h, button, announce } from './dom.js';
import { engine, SCHED } from '../audio/engine.js';
import { buildTimeline } from '../core/timeline.js';
import { buildCreation } from '../core/build.js';
import { DECK } from '../content/lessons.js';
import { onPlayhead, newSourceId } from './player.js';
import { track } from './scope.js';
import { cancelSpeech } from './speech.js';

export function evaluateCue({ t, cycleLength, beat, assist, waiting }) {
  if (waiting) return { ok: false, reason: 'late' };
  if (assist) return { ok: true };
  if (t >= cycleLength - beat && t < cycleLength - SCHED.lookahead) return { ok: true };
  if (t < cycleLength - beat) return { ok: false, reason: 'early' };
  return { ok: false, reason: 'late' };
}

export function deckBlock(block, ctx, s) {
  s.extensions = s.extensions || 0;
  const breakC = buildCreation(DECK.breakSpec, { seed: 'deck/break' });
  const songC = buildCreation(DECK.songSpec, { seed: 'deck/song' });
  const breakTL = buildTimeline(breakC, { loops: 1 });
  const songTL = buildTimeline(songC, { loops: 1 });
  const beat = 60 / DECK.tempo;
  let assist = ctx.settings().deckAssist;
  let plan = [];
  let cueFor = -1;
  let assistedCue = false;
  const id = newSourceId('deck');

  const wrap = h('div', { class: 'block deck' });
  const decks = h('div', { class: 'decks' });
  const bar = h('div', { class: 'deck-progress', role: 'progressbar', 'aria-label': 'Break progress', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': '0' }, h('div', { class: 'fill' }), h('div', { class: 'window' }));
  const fb = h('p', { class: 'feedback', 'aria-live': 'polite' });
  const counter = h('p', { class: 'counter' });

  const source = {
    id,
    loop: true,
    build(cycle) {
      if (cycle === 0) { plan = [{ kind: 'break', deck: 'A' }]; return breakTL; }
      const prev = plan[cycle - 1];
      if (prev.kind === 'break' && cueFor === cycle) {
        plan[cycle] = { kind: 'break', deck: prev.deck === 'A' ? 'B' : 'A', extension: true, assisted: assistedCue };
        return breakTL;
      }
      plan[cycle] = { kind: 'song', deck: prev.deck };
      return songTL;
    },
  };

  const playBtn = button('Start Deck A', async () => {
    cancelSpeech();
    if (engine.isPlaying(id)) { engine.stop(); render(); return; }
    cueFor = -1;
    try { await engine.play(source); } catch { fb.textContent = 'Sound could not start in this browser.'; }
    render();
  }, { class: 'btn primary', key: 'deck-play', 'data-action': 'deck-start' });

  const cueBtn = button('Cue the other deck', () => {
    if (!engine.isPlaying(id)) { fb.textContent = 'Start Deck A first.'; return; }
    const pos = engine.position();
    const cur = engine.cycle;
    if (!pos || pos.waiting || !plan[cur] || plan[cur].kind !== 'break') {
      fb.textContent = pos && pos.waiting ? 'Just missed it — cue a little earlier.' : 'Wait for the break, then cue.';
      return;
    }
    if (cueFor === cur + 1) { fb.textContent = 'Already cued.'; return; }
    const r = evaluateCue({ t: pos.t, cycleLength: breakTL.musicEnd, beat, assist, waiting: pos.waiting });
    if (!r.ok) { fb.textContent = r.reason === 'early' ? 'A little early — wait for the last beat (it lights up), then cue.' : 'Just missed it — cue a little earlier.'; return; }
    cueFor = cur + 1;
    assistedCue = assist;
    fb.textContent = assist ? 'Cued! With timing help, it starts exactly on the next bar.' : 'Nice timing — cued!';
  }, { class: 'btn', key: 'deck-cue', 'data-action': 'deck-cue' });

  const helpToggle = h('label', { class: 'inline' },
    h('input', { type: 'checkbox', checked: assist, key: 'deck-assist', 'data-action': 'deck-assist', on: { change: (e) => { assist = e.target.checked; render(); } } }),
    ' Timing help');

  function render() {
    const playing = engine.isPlaying(id);
    const cur = playing ? engine.cycle : -1;
    const p = plan[cur];
    playBtn.textContent = playing ? 'Stop' : 'Start Deck A';
    decks.replaceChildren(...['A', 'B'].map((d) => h('div', { class: ['deck-unit', p && p.deck === d ? 'live' : ''] },
      h('div', { class: ['platter', p && p.deck === d && playing ? 'spinning' : ''], 'aria-hidden': 'true' }),
      h('p', null, `Deck ${d}: `, p && p.deck === d ? (p.kind === 'break' ? 'playing the break' : 'the song moved on') : 'ready'))));
    counter.textContent = `Break extended ${Math.min(s.extensions, block.extensions)} of ${block.extensions} times${s.extensions >= block.extensions ? ' ✓' : ''}.`;
    bar.classList.toggle('assist', assist);
  }
  const helpNote = h('p', { class: 'small muted' });
  const renderHelp = () => {
    helpNote.textContent = assist
      ? 'Timing help is on: cue any time during the break and it lands exactly on the next bar. Using it is fine; the step is marked “completed with timing help”.'
      : 'Timing help is off: cue during the last beat of the break (highlighted on the bar).';
  };

  track(engine.on((eng, ev) => {
    if (!wrap.isConnected && wrap._mounted) return;
    if (ev && ev.id === id && ev.cycle !== undefined) {
      const p = plan[ev.cycle];
      if (p && p.extension) {
        s.extensions++;
        if (p.assisted) ctx.work.help = ctx.work.help || 'timing';
        announce(`Break extended ${s.extensions} time${s.extensions === 1 ? '' : 's'}.`);
        ctx.changed();
      }
      if (p && p.kind === 'song') fb.textContent = s.extensions >= block.extensions ? 'Great — you kept the break going! You can try again or continue.' : 'The song moved on. Start again and cue during the break.';
      const prev = plan[ev.cycle - 1];
      if (prev && prev.kind === 'song') { engine.stop(); }
    }
    render();
  }));
  requestAnimationFrame(() => { wrap._mounted = wrap.isConnected; });

  track(onPlayhead((pos, sid) => {
    const fill = bar.querySelector('.fill');
    const win = bar.querySelector('.window');
    if (!pos || sid !== id) { fill.style.width = '0%'; return; }
    const len = pos.timeline.musicEnd;
    const pct = Math.max(0, Math.min(100, (pos.t / len) * 100));
    fill.style.width = `${pct}%`;
    bar.setAttribute('aria-valuenow', String(Math.round(pct)));
    win.style.left = `${((len - beat) / len) * 100}%`;
    win.style.width = `${((beat - SCHED.lookahead) / len) * 100}%`;
    win.hidden = assist;
  }));

  wrap.append(h('div', { class: 'toolbar' }, playBtn, cueBtn, helpToggle), helpNote, decks, bar, counter, fb);
  helpToggle.querySelector('input').addEventListener('change', renderHelp);
  renderHelp();
  render();
  return wrap;
}
