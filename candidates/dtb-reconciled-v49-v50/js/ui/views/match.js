// Groove Match by ear: a list of rounds (#/match) and one round (#/match/<id>).
// The player's attempt lives only in memory; only the best stars are saved (ext.match.best).
import { h, button, announce, toast, fill } from '../dom.js';
import { app, update } from '../app.js';
import { exampleButton, transport, audioProblemNote } from '../player.js';
import { stepGrid } from '../grid.js';
import { createDoc } from '../widgets.js';
import { stage } from '../stage.js';
import { buildCreation } from '../../core/build.js';
import { getPattern, withPattern } from '../../core/model.js';
import { SIXTEENTH, TRACK_LABELS } from '../../core/constants.js';
import { MATCH_LEVELS, MATCH_ROUNDS, roundById, roundLanes, compareRound, starsFor, cleanBest, roundOpen, totalStars } from '../../core/match.js';

const matchExt = (ws) => (ws.ext && ws.ext.match && typeof ws.ext.match === 'object' ? ws.ext.match : {});
const bestOf = (ws) => cleanBest(matchExt(ws).best);
const starText = (n) => '★'.repeat(n) + '☆'.repeat(3 - n);
const starWords = (n) => `${n} of 3 stars`;
// stars as one picture with a spoken name, so screen readers don't read each glyph
const starsImg = (n) => h('span', { role: 'img', 'aria-label': starWords(n) }, starText(n));
const hintedByRound = new Map(); // round id → lanes shown, kept across visits so leaving can't erase a hint

export function matchListView(main) {
  const best = bestOf(app.ws);
  main.append(h('article', { class: 'match' },
    h('header', null,
      h('h1', { tabindex: '-1' }, 'Groove Match'),
      h('p', { class: 'lede' }, 'Listen to a groove, then rebuild it on the grid by ear. An exact match earns 3 stars. Every round can be tried again as often as you like.'),
      h('p', { 'data-match-total': '' }, `Stars: ${totalStars(best)} of ${MATCH_ROUNDS.length * 3}`)),
    ...MATCH_LEVELS.map((l) => h('section', { class: 'match-level', 'aria-label': l.title },
      h('h2', null, l.title),
      h('ol', { class: 'match-rounds' }, l.rounds.map((r) => {
        const open = roundOpen(r.id, best);
        const n = best[r.id] || 0;
        return h('li', null, open
          ? h('a', { class: 'btn', href: `#/match/${r.id}`, 'data-round': r.id }, `${r.title} · `, starsImg(n))
          : h('span', { class: 'btn locked', 'data-round': r.id, 'data-locked': '' }, `${r.title} · Locked `, h('span', { 'aria-hidden': 'true' }, '🔒')));
      })))),
    h('p', { class: 'small muted' }, 'Earn at least one star in a round to open the next. Groove Match never changes your saved beats or your lessons.'),
    h('nav', { class: 'machine-links', 'aria-label': 'More' }, h('a', { class: 'btn', href: '#/' }, 'Back to the beat machine'))));
}

export function matchRoundView(id, main) {
  const round = roundById(id); // the router has already checked it exists and is open
  const tracks = roundLanes(round);
  const target = buildCreation({ tempo: round.tempo, sounds: round.sounds || {}, lanes: round.lanes }, { seed: `match/${round.id}` });
  let mine = buildCreation({ tempo: round.tempo, sounds: round.sounds || {} }, { seed: `match/${round.id}/mine` });
  let stamp = 0;
  let heard = false;
  // shortcut: shown lanes are remembered per round until the page reloads, not saved; persist them if reload-washing matters.
  if (!hintedByRound.has(round.id)) hintedByRound.set(round.id, new Set());
  const hinted = hintedByRound.get(round.id);
  const doc = createDoc({ get: () => mine, set: (c) => { mine = c; stamp++; } });

  const fb = h('div', { class: 'feedback', 'aria-live': 'polite', 'data-match-feedback': '' });
  const result = h('p', { class: 'stars', 'data-match-stars': '' }); // read out by announce(), once
  const checkBtn = button('Check my groove', check, { class: 'btn primary', 'data-action': 'match-check', disabled: true });
  const heardNote = h('p', { class: 'small muted', 'data-match-heard': 'no' }, 'Hear the target to the end first, then check.');
  const targetBtn = exampleButton({
    label: 'Hear the target', getCreation: () => target, loops: 2, key: `match-${id}`,
    onHeard: () => {
      if (heard) return;
      heard = true;
      checkBtn.disabled = false;
      heardNote.dataset.matchHeard = 'yes';
      heardNote.textContent = 'Now rebuild it. Play yours to compare, then check.';
    },
  });
  const tr = transport({ label: 'Play my groove', getCreation: () => mine, getPatternId: () => mine.main, editStamp: () => stamp });
  const wrap = h('article', { class: 'match' });
  // Without sound there is nothing to match by ear; nothing counts as heard.
  wrap.addEventListener('audiofail', () => {
    if (!wrap.querySelector('[data-match-nosound]')) heardNote.after(h('div', { 'data-match-nosound': '' }, audioProblemNote(null), h('p', { class: 'small' }, 'Groove Match needs sound, so stars can only be earned once the target plays.')));
  });

  // Built once and refreshed, so focus, the phone's selected lane and listeners survive each edit.
  const grid = stepGrid({
    getCreation: () => mine, apply: doc.apply, getPatternId: () => mine.main,
    lanes: tracks.map((t) => ({ track: t, kind: 'drum' })), stepTicks: SIXTEENTH, transportId: tr._id, percSelect: false,
  });
  doc.onChange(() => { grid.refresh(); result.textContent = ''; });

  const hintRow = h('div', { class: 'row small-gap', role: 'group', 'aria-label': 'Hints: each shows one lane' });
  function renderHints() {
    fill(hintRow, h('span', { class: 'small' }, 'Stuck? Show one lane (costs a star):'),
      // A lane already paid for can be shown again for free (after Start over, Undo or a revisit).
      ...tracks.map((t) => button(hinted.has(t) ? `Show ${TRACK_LABELS[t]} again` : `Show ${TRACK_LABELS[t]}`, () => reveal(t), { class: 'btn tiny', 'data-hint': t, 'data-hinted': hinted.has(t) ? 'yes' : 'no' })));
  }
  function reveal(t) {
    hinted.add(t);
    const steps = round.lanes[t];
    doc.apply((c) => withPattern(c, c.main, (p) => ({
      ...p, events: [...p.events.filter((e) => e.track !== t), ...steps.map((s) => ({ track: t, on: (s - 1) * SIXTEENTH, gate: SIXTEENTH, vel: 100 }))],
    })));
    renderHints();
    hintRow.querySelector(`[data-hint="${t}"]`)?.focus();
    announce(`${TRACK_LABELS[t]} lane shown.`);
  }

  function check() {
    if (!heard) return;
    const cmp = compareRound(round, getPattern(mine, mine.main));
    const stars = starsFor(cmp, hinted.size);
    fill(fb, ...cmp.lanes.map((l) => h('p', { 'data-lane-feedback': l.track },
      !l.missing && !l.extra ? `✓ ${TRACK_LABELS[l.track]}: all ${l.of} in place.`
        : `${TRACK_LABELS[l.track]}: ${l.inPlace} of ${l.of} in place${l.missing ? `, ${l.missing} missing` : ''}${l.extra ? `, ${l.extra} extra` : ''}.`)));
    result.textContent = cmp.exact ? `Exact match! ${starText(stars)}` : stars ? `Close! ${starText(stars)} (${Math.round(cmp.accuracy * 100)}% match). Fix the lanes above for more stars.` : `${Math.round(cmp.accuracy * 100)}% match. Listen again and try.`;
    const before = bestOf(app.ws)[round.id] || 0;
    if (stars > before) {
      update((ws) => ({ ...ws, ext: { ...(ws.ext || {}), match: { ...matchExt(ws), best: { ...bestOf(ws), [round.id]: stars } } } }));
      toast(`★ ${round.title}: ${stars} star${stars === 1 ? '' : 's'}`);
    }
    announce(result.textContent.replace(starText(stars), starWords(stars)));
    renderNext();
  }

  const nextWrap = h('p');
  function renderNext() {
    const i = MATCH_ROUNDS.findIndex((r) => r.id === id);
    const next = MATCH_ROUNDS[i + 1];
    fill(nextWrap, next && roundOpen(next.id, bestOf(app.ws)) ? h('a', { class: 'btn', href: `#/match/${next.id}`, 'data-action': 'match-next' }, `Next round: ${next.title}`) : null);
  }

  const best = bestOf(app.ws)[round.id] || 0;
  wrap.append(
    h('header', null,
      h('nav', { class: 'crumbs', 'aria-label': 'Breadcrumb' }, h('a', { href: '#/match' }, 'Groove Match'), ` › ${round.title}`),
      h('h1', { tabindex: '-1' }, `Groove Match: ${round.title}`),
      h('p', { class: 'lede' }, `${round.tempo} BPM. Lanes in this groove: ${tracks.map((t) => TRACK_LABELS[t]).join(', ')}.`),
      h('p', { class: 'small muted' }, best ? ['Your best: ', starsImg(best)] : 'Not tried yet.')),
    stage(),
    h('div', { class: 'toolbar' }, targetBtn, h('span', { class: 'small' }, 'Yours:'), tr),
    heardNote,
    grid,
    hintRow,
    h('div', { class: 'toolbar' }, checkBtn, button('↶ Undo', () => doc.undo(), { class: 'btn' }),
      // Lanes already shown stay counted for this visit, so Start over and Undo can't erase a hint.
      button('Start over', () => { if (doc.apply((c) => (getPattern(c, c.main).events.length ? withPattern(c, c.main, (p) => ({ ...p, events: [] })) : c))) fill(fb); }, { class: 'btn', 'data-action': 'match-reset' })),
    fb, result, nextWrap);
  main.append(wrap);
  renderHints();
  renderNext();
}
