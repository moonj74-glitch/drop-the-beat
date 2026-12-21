// Kingston dub, a bonus stop (#/dub). Hear an original riddim, then dub it: drop parts in and
// out bar by bar and throw echoes. It counts once the goals are met and the dub is heard to
// the end. The plan lives in memory; only ext.dub = { done: true } is saved.
import { h, button, announce, toast, fill } from '../dom.js';
import { app, update } from '../app.js';
import { exampleButton, audioProblemNote } from '../player.js';
import { stage } from '../stage.js';
import { claimSources } from '../blocks.js';
import { CLAIMS } from '../../content/sources.js';
import { BARS, PARTS, ECHO, fullPlan, dubCreation, dubGoals, dubReady, dubDone, withDubDone } from '../../core/dub.js';

const riddim = dubCreation(fullPlan(), 'dub/riddim');

export function claim(id) {
  const c = CLAIMS[id];
  return h('div', { class: ['block', 'text', `kind-${c.kind}`], 'data-claim': id },
    h('span', { class: 'badge' }, 'Documented'), h('p', { class: 'readable' }, c.text),
    c.note ? h('p', { class: 'small muted readable' }, c.note) : null, claimSources([id]));
}

export function dubView(main) {
  let plan = fullPlan();
  const rows = [...PARTS, ECHO];
  const board = h('table', { class: 'dub-board', 'data-dub-board': '' });
  const goals = h('ul', { class: 'mix-results', 'aria-live': 'polite', 'data-dub-goals': '' });
  const status = h('p', { class: 'stars', 'aria-live': 'polite', 'data-dub-status': dubDone(app.ws) ? 'done' : 'open' });

  function toggle(row, b) {
    plan = { ...plan, [row]: plan[row].map((v, i) => (i === b ? !v : v)) };
    render();
    const el = board.querySelector(`[data-cell="${row}-${b}"]`);
    if (el) el.focus(); // keyboard users keep their place
  }
  function render() {
    fill(board,
      h('caption', { class: 'small muted' }, 'Each column is one bar. Lit = playing.'),
      h('thead', null, h('tr', null, h('th', { scope: 'col' }, 'Part'), ...Array.from({ length: BARS }, (_, b) => h('th', { scope: 'col' }, `Bar ${b + 1}`)))),
      h('tbody', null, rows.map((r) => h('tr', null, h('th', { scope: 'row' }, r.label),
        ...plan[r.id].map((on, b) => h('td', null, h('button', { type: 'button', class: ['chip', on ? 'active' : ''], 'aria-pressed': on ? 'true' : 'false',
          'aria-label': `${r.label}, bar ${b + 1}`, 'data-cell': `${r.id}-${b}`, on: { click: () => toggle(r.id, b) } }, on ? (r.id === 'echo' ? 'Echo' : 'In') : (r.id === 'echo' ? '—' : 'Out'))))))));
    fill(goals, ...dubGoals(plan).map((g) => h('li', { class: g.ok ? 'ok' : 'warn', 'data-goal': g.id, 'data-ok': g.ok ? 'yes' : 'no' }, `${g.ok ? '✓' : '○'} ${g.text}`)));
    if (!dubDone(app.ws)) status.textContent = dubReady(plan) ? 'All three done. Play your dub to the end to finish the stop.' : 'Meet the three goals, then play your dub to the end.';
  }

  let played = null; // the plan as it was when Play was pressed
  const playMine = exampleButton({
    label: 'Play my dub', scope: 'arrangement', loops: 1, key: 'dub-mine',
    getCreation: () => { played = plan; return dubCreation(plan, 'dub/mine'); },
    onHeard: () => {
      if (!played || !dubReady(played) || dubDone(app.ws)) return;
      update(withDubDone);
      status.dataset.dubStatus = 'done';
      status.textContent = '★ Kingston stop complete! You dubbed a riddim: taking parts away and adding echo.';
      toast('★ Kingston dub stop complete');
      announce(status.textContent);
    },
  });

  const wrap = h('article', { class: 'dub-stop' });
  wrap.addEventListener('audiofail', () => { if (!wrap.querySelector('[data-nosound]')) status.before(h('div', { 'data-nosound': '' }, audioProblemNote(null), h('p', { class: 'small' }, 'This stop needs sound, so it finishes once your dub plays.'))); });
  wrap.append(
    h('header', null,
      h('nav', { class: 'crumbs', 'aria-label': 'Breadcrumb' }, h('a', { href: '#/map' }, 'Learn'), ' › Kingston dub'),
      h('h1', { tabindex: '-1' }, 'Kingston, 1970s: dub'),
      h('p', { class: 'lede' }, 'Bonus stop. The idea: arrange by taking things away, then fill the space with echo.'),
      dubDone(app.ws) ? h('p', { class: 'note ok' }, '★ You finished this stop. Dub it again any time.') : null),
    stage(),
    h('section', { 'aria-labelledby': 'dub-story-h' }, h('h2', { id: 'dub-story-h' }, 'What happened in Kingston'), claim('K1'), claim('K2'), claim('K3')),
    h('section', { 'aria-labelledby': 'dub-hear-h' }, h('h2', { id: 'dub-hear-h' }, '1. Hear the riddim'),
      h('p', null, `A riddim is the backing track a song is built on. This one is original: a one-drop beat (kick and snare together on beat 3) at ${riddim.tempo} BPM, with bass, offbeat chords called the skank, and a melody.`),
      exampleButton({ label: 'Hear the full riddim', getCreation: () => riddim, scope: 'arrangement', loops: 1, key: 'dub-riddim' })),
    h('section', { 'aria-labelledby': 'dub-mix-h' }, h('h2', { id: 'dub-mix-h' }, '2. Dub it'),
      h('p', null, 'You are at the mixing desk. Switch parts in and out for each bar, and throw an echo on the snare.'),
      board, goals,
      h('div', { class: 'toolbar' }, playMine, button('Back to the full riddim', () => { plan = fullPlan(); render(); }, { class: 'btn', 'data-action': 'dub-reset' })),
      status),
    h('p', { class: 'small muted' }, 'This bonus stop never changes your lessons, stops or saved beats.'),
    h('nav', { class: 'machine-links', 'aria-label': 'More' }, h('a', { class: 'btn', href: '#/map' }, 'Back to Learn'), h('a', { class: 'btn', href: '#/create' }, 'Free Create')));
  main.append(wrap);
  render();
  if (dubDone(app.ws)) status.textContent = '★ Kingston stop complete.';
}
