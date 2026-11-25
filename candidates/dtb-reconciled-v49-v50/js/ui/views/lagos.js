// Lagos: call and response, a bonus activity (#/lagos). Hear the bell's call, practise the claps'
// answer (unscored), rebuild both layers by ear (Groove Match stars and hints), then make a free
// variation that is never judged. Attempts live in memory; only ext.lagos = { best, done } is saved.
import { h, button, announce, toast, fill } from '../dom.js';
import { app, update } from '../app.js';
import { exampleButton, transport, audioProblemNote } from '../player.js';
import { stepGrid } from '../grid.js';
import { createDoc } from '../widgets.js';
import { stage } from '../stage.js';
import { getPattern, withPattern } from '../../core/model.js';
import { SIXTEENTH } from '../../core/constants.js';
import { claim } from './dub.js';
import { ROUND, LAGOS_TEMPO, callCreation, answerCreation, fullCreation, blankCreation, practiceCheck, roundCheck, isVariation, lagosExt, withLagos } from '../../core/lagos.js';

const LABEL = { perc: 'Bell (the call)', clap: 'Claps (the answer)' };
const starText = (n) => '★'.repeat(n) + '☆'.repeat(3 - n);
const starWords = (n) => `${n} of 3 stars`;
// shortcut: a passed practice and shown hints are remembered until the page reloads, not saved; persist them if reload-washing matters.
const visit = { practised: false, hinted: new Set() };

// One editable loop: a doc, a grid of the given lanes and a transport.
function workbench(start, lanes, label, onHeard) {
  let mine = start;
  let stamp = 0;
  const doc = createDoc({ get: () => mine, set: (c) => { mine = c; stamp++; } });
  const tr = transport({ label, getCreation: () => mine, getPatternId: () => mine.main, editStamp: () => stamp, onHeard });
  const grid = stepGrid({
    getCreation: () => mine, apply: doc.apply, getPatternId: () => mine.main,
    lanes: lanes.map((t) => ({ track: t, kind: 'drum' })), stepTicks: SIXTEENTH, transportId: tr._id, percSelect: false,
  });
  doc.onChange(() => grid.refresh());
  const fillLane = (t, steps) => doc.apply((c) => withPattern(c, c.main, (p) => ({
    ...p, events: [...p.events.filter((e) => e.track !== t), ...steps.map((s) => ({ track: t, on: (s - 1) * SIXTEENTH, gate: SIXTEENTH, vel: 100 }))],
  })));
  return { doc, tr, grid, fillLane, reset: (c) => doc.apply(() => c), pattern: () => getPattern(mine, mine.main) };
}

const laneLine = (l) => h('p', { 'data-lane-feedback': l.track }, !l.missing && !l.extra ? `✓ ${LABEL[l.track]}: all ${l.of} in place.`
  : `${LABEL[l.track]}: ${l.inPlace} of ${l.of} in place${l.missing ? `, ${l.missing} missing` : ''}${l.extra ? `, ${l.extra} extra` : ''}.`);

export function lagosView(main) {
  const saved = () => lagosExt(app.ws);
  const wrap = h('article', { class: 'lagos-stop' });
  const scoredSec = h('section', { 'aria-labelledby': 'lagos-both-h', 'data-lagos-step': 'both' });
  const varSec = h('section', { 'aria-labelledby': 'lagos-var-h', 'data-lagos-step': 'variation' });

  // 2. Practice: the answer alone, never scored. Trying waits for hearing the answer.
  let answerHeard = false;
  const p = workbench(blankCreation('practice'), ['clap'], 'Play my answer');
  const pFb = h('div', { class: 'feedback', 'data-lagos-practice': '' }); // read out by announce(), once
  const pCheck = button('Try my answer', () => {
    if (!answerHeard) return;
    const cmp = practiceCheck(p.pattern());
    fill(pFb, laneLine(cmp.lanes[0]));
    if (cmp.exact && !visit.practised) { visit.practised = true; renderScored(); announce('That is the answer. Now put both layers together in step 3.'); } else announce(pFb.textContent);
  }, { class: 'btn primary', 'data-action': 'lagos-practice-check', disabled: true });
  const pHeard = h('p', { class: 'small muted', 'data-lagos-answer-heard': 'no' }, 'Hear the answer to the end first, then try yours.');
  const hearAnswer = exampleButton({
    label: 'Hear the answer', getCreation: answerCreation, loops: 2, key: 'lagos-answer',
    onHeard: () => { if (answerHeard) return; answerHeard = true; pCheck.disabled = false; pHeard.dataset.lagosAnswerHeard = 'yes'; pHeard.textContent = 'Now put the claps on the grid and try your answer.'; },
  });

  // 3. Both layers, scored like Groove Match: hear them to the end first; each layer shown costs a star.
  let bothHeard = false;
  const s = workbench(blankCreation('mine'), ['perc', 'clap'], 'Play my groove');
  s.doc.onChange(() => { result.textContent = ''; });
  const sFb = h('div', { class: 'feedback', 'aria-live': 'polite', 'data-lagos-feedback': '' });
  const result = h('p', { class: 'stars', 'data-lagos-stars': '' }); // read out by announce(), once
  const sCheck = button('Check both layers', check, { class: 'btn primary', 'data-action': 'lagos-check', disabled: true });
  const sHeard = h('p', { class: 'small muted', 'data-lagos-heard': 'no' }, 'Hear both layers to the end first, then check.');
  const hearBoth = exampleButton({
    label: 'Hear both layers', getCreation: fullCreation, loops: 2, key: 'lagos-both',
    onHeard: () => { if (bothHeard) return; bothHeard = true; sCheck.disabled = false; sHeard.dataset.lagosHeard = 'yes'; sHeard.textContent = 'Now rebuild it, then check.'; },
  });
  const hintRow = h('div', { class: 'row small-gap', role: 'group', 'aria-label': 'Hints: each shows one layer' });
  function renderHints() {
    fill(hintRow, h('span', { class: 'small' }, 'Stuck? Show one layer (costs a star):'),
      // A layer already paid for can be shown again for free.
      ...['perc', 'clap'].map((t) => button(visit.hinted.has(t) ? `Show ${LABEL[t]} again` : `Show ${LABEL[t]}`, () => {
        visit.hinted.add(t);
        s.fillLane(t, ROUND.lanes[t]);
        renderHints();
        hintRow.querySelector(`[data-hint="${t}"]`)?.focus();
        announce(`${LABEL[t]} shown.`);
      }, { class: 'btn tiny', 'data-hint': t, 'data-hinted': visit.hinted.has(t) ? 'yes' : 'no' })));
  }
  function check() {
    if (!bothHeard) return;
    const cmp = roundCheck(s.pattern(), visit.hinted.size);
    fill(sFb, ...cmp.lanes.map(laneLine));
    result.textContent = cmp.exact ? `Call and answer together! ${starText(cmp.stars)}`
      : cmp.stars ? `Close! ${starText(cmp.stars)} (${Math.round(cmp.accuracy * 100)}% match). Fix the layers above for more stars.`
        : `${Math.round(cmp.accuracy * 100)}% match. Listen again and try.`;
    const wasOpen = saved().best > 0;
    if (cmp.stars > saved().best) { update((ws) => withLagos(ws, { best: cmp.stars })); toast(`★ Lagos: ${cmp.stars} star${cmp.stars === 1 ? '' : 's'}`); }
    announce(result.textContent.replace(starText(cmp.stars), starWords(cmp.stars)));
    if (!wasOpen && saved().best > 0) renderVariation();
  }
  function renderScored() {
    const open = visit.practised || saved().best > 0;
    scoredSec.dataset.open = open ? 'yes' : 'no';
    fill(scoredSec, h('h2', { id: 'lagos-both-h' }, '3. Call and answer together'),
      ...(open ? [h('p', null, 'Now rebuild both layers by ear: the bell’s call and the claps’ answer. An exact match earns 3 stars.'),
        h('div', { class: 'toolbar' }, hearBoth, h('span', { class: 'small' }, 'Yours:'), s.tr),
        sHeard, s.grid, hintRow,
        h('div', { class: 'toolbar' }, sCheck, button('↶ Undo', () => s.doc.undo(), { class: 'btn' }),
          button('Start over', () => { s.reset(blankCreation('mine')); fill(sFb); result.textContent = ''; }, { class: 'btn', 'data-action': 'lagos-reset' })),
        sFb, result]
        : [h('p', { class: 'note', 'data-lagos-locked': 'both' }, 'Opens when your practice answer in step 2 matches.')]));
    renderHints();
  }

  // 4. Variation: start from the full pattern and change anything. Never judged; it counts once heard to the end.
  const vStatus = h('p', { class: 'stars', 'data-lagos-status': saved().done ? 'done' : 'open' }); // news goes through announce(), once
  const v = workbench(fullCreation(), ['perc', 'clap'], 'Play my variation', () => {
    if (saved().done) return;
    if (!isVariation(v.pattern())) {
      const same = 'That is still the original. Change at least one hit, then play it again.';
      if (vStatus.textContent !== same) { vStatus.textContent = same; announce(same); }
      return;
    }
    update((ws) => withLagos(ws, { done: true }));
    vStatus.dataset.lagosStatus = 'done';
    vStatus.textContent = '★ Lagos bonus complete! You made your own call and response.';
    toast('★ Lagos bonus complete');
    announce(vStatus.textContent);
  });
  function renderVariation() {
    const open = saved().best > 0;
    varSec.dataset.open = open ? 'yes' : 'no';
    vStatus.textContent = saved().done ? '★ Lagos bonus complete.' : 'Move, add or take away any hits, then play your variation to the end. There is no wrong answer.';
    fill(varSec, h('h2', { id: 'lagos-var-h' }, '4. Make it yours'),
      ...(open ? [h('p', null, 'Make your own version: a different call, a different answer, or both. It is not scored.'),
        h('div', { class: 'toolbar' }, v.tr, button('Back to the original', () => v.reset(fullCreation()), { class: 'btn', 'data-action': 'lagos-var-reset' })),
        v.grid, vStatus]
        : [h('p', { class: 'note', 'data-lagos-locked': 'variation' }, 'Opens when you earn a star in step 3.')]));
  }

  // Without sound nothing counts as heard: the hearing gates simply never open.
  wrap.addEventListener('audiofail', () => {
    if (!wrap.querySelector('[data-nosound]')) wrap.querySelector('[data-lagos-step="call"]').after(h('div', { 'data-nosound': '' }, audioProblemNote(null),
      h('p', { class: 'small' }, 'This activity needs sound, so nothing counts as heard until it plays.')));
  });
  const best = saved().best;
  wrap.append(
    h('header', null,
      h('nav', { class: 'crumbs', 'aria-label': 'Breadcrumb' }, h('a', { href: '#/map' }, 'Learn'), ' › Lagos call and response'),
      h('h1', { tabindex: '-1' }, 'Lagos: call and response'),
      h('p', { class: 'lede' }, 'Bonus activity. One part asks, and another answers in the space it leaves.'),
      saved().done ? h('p', { class: 'note ok' }, '★ You finished this bonus. Play with it again any time.')
        : best ? h('p', { class: 'small muted' }, 'Your best: ', h('span', { role: 'img', 'aria-label': starWords(best) }, starText(best))) : null),
    stage(),
    h('section', { 'aria-labelledby': 'lagos-story-h' }, h('h2', { id: 'lagos-story-h' }, 'Where Afrobeat comes from'), claim('L1'), claim('L2')),
    h('section', { 'aria-labelledby': 'lagos-call-h', 'data-lagos-step': 'call' }, h('h2', { id: 'lagos-call-h' }, '1. Hear the call'),
      h('p', null, `In call and response, one voice or instrument plays a phrase and another answers it, like a question and a reply. Here a bell (the Percussion lane) plays the call in the first half of the bar, and claps answer in the second half, at ${LAGOS_TEMPO} BPM.`),
      h('p', { class: 'small muted' }, 'This pattern is the game’s own, made to show the idea. It is one idea, not all of Afrobeat.'),
      exampleButton({ label: 'Hear the call', getCreation: callCreation, loops: 2, key: 'lagos-call' })),
    h('section', { 'aria-labelledby': 'lagos-practice-h', 'data-lagos-step': 'practice' }, h('h2', { id: 'lagos-practice-h' }, '2. Practise the answer'),
      h('p', null, 'Listen to the claps’ answer on its own, then put it on the grid. Practice has no stars.'),
      h('div', { class: 'toolbar' }, hearAnswer, h('span', { class: 'small' }, 'Yours:'), p.tr),
      pHeard, p.grid,
      h('div', { class: 'toolbar' }, pCheck, button('Show me the answer', () => { p.fillLane('clap', ROUND.lanes.clap); announce('Answer shown. Now try it.'); }, { class: 'btn', 'data-action': 'lagos-show-answer' })),
      pFb),
    scoredSec, varSec,
    h('p', { class: 'small muted' }, 'This bonus never changes your lessons, stops or saved beats.'),
    h('nav', { class: 'machine-links', 'aria-label': 'More' }, h('a', { class: 'btn', href: '#/map' }, 'Back to Learn'), h('a', { class: 'btn', href: '#/create' }, 'Free Create')));
  main.append(wrap);
  renderScored();
  renderVariation();
}
