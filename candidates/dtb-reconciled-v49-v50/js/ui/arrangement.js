// Arrangement progression (section L part 3): a player-visible stage panel for the
// performance view. NEW FILE — like js/ui/livestage.js it adds capability without editing
// the host view (performBlock in js/ui/special.js): a MutationObserver on the app root
// watches for `div.block.perform`, and the panel mirrors that view's own setlist
// (`ol.setlist`, whose items carry `live`/`done` classes as the show advances) as an
// explicit stage progression: "Stage k of n — Role", with one chip per stage.
// Every injected CSS rule is scoped under `.block.perform`, and teardown on view close
// removes the panel and the stylesheet. Wiring: one import in js/main.js (self-registers).
//
// CSP note: same as livestage.js — index.html serves `style-src 'self'`, so the stylesheet
// goes in through a constructed CSSStyleSheet (document.adoptedStyleSheets), with a
// <style> element as fallback.
//
// All player-facing strings are DRAFT wording awaiting Jason's review (see STRINGS).

import { h, announce } from './dom.js';
import { chipState, stageProgress } from '../core/arrangement.js';

export const PANEL_ATTR = 'data-arrangement';
export const PANEL_CLASS = 'dtb-arrangement';

// Player-facing strings. Every one is DRAFT wording awaiting Jason's review.
export const STRINGS = Object.freeze({
  title: 'Arrangement progression', // DRAFT WORDING — awaiting Jason's review
  ready: 'Ready when you are.', // DRAFT WORDING — awaiting Jason's review
  showComplete: 'Show complete — every stage played.', // DRAFT WORDING — awaiting Jason's review
  stageWord: 'Stage', // DRAFT WORDING — awaiting Jason's review
  ofWord: 'of', // DRAFT WORDING — awaiting Jason's review
  chipDone: 'played', // DRAFT WORDING — awaiting Jason's review
  chipLive: 'now playing', // DRAFT WORDING — awaiting Jason's review
  chipTodo: 'upcoming', // DRAFT WORDING — awaiting Jason's review
  liveAnnounce: 'Now playing stage', // DRAFT WORDING — awaiting Jason's review
});

// Status line for a current stage index (-1 = nothing live yet / show over).
export function statusText(stages, current) {
  const total = Array.isArray(stages) ? stages.length : 0;
  if (!total) return '';
  if (!Number.isInteger(current) || current < 0) return STRINGS.ready;
  if (current >= total) return STRINGS.showComplete;
  const label = stages[current] && stages[current].roleLabel ? stages[current].roleLabel : `stage ${current + 1}`;
  return `${STRINGS.stageWord} ${current + 1} ${STRINGS.ofWord} ${total} — ${label}.`;
}

// The host setlist reads "Role — pattern ×N"; the role label is the part before the dash.
// Pure and unit-tested; the DOM adapter below only feeds it li.textContent.
export function roleLabelFromText(text) {
  const t = typeof text === 'string' ? text : '';
  const dash = t.indexOf('—');
  return (dash >= 0 ? t.slice(0, dash) : t).trim();
}

// Pure reader: turn setlist item descriptors ({text, roleLabel, live, done}) into stage
// chips plus the current index. The DOM adapter only maps <li> elements to this shape.
export function readStages(items) {
  if (!Array.isArray(items)) return { stages: [], current: -1 };
  const live = items.findIndex((x) => x && x.live === true);
  const current = live < 0 && items.length && items.every((x) => x && x.done === true)
    ? items.length : live;
  const stages = items.map((it, i) => ({
    index: i,
    label: typeof it.text === 'string' ? it.text : '',
    roleLabel: typeof it.roleLabel === 'string' ? it.roleLabel : roleLabelFromText(it.text),
    state: chipState(i, current),
  }));
  return { stages, current };
}

// Injected stylesheet. INVARIANT (unit-tested): every selector is scoped under
// `.block.perform`, so no other view is ever restyled.
export const ARRANGEMENT_CSS = `
.block.perform .dtb-arrangement { margin: .6rem 0; }
.block.perform .dtb-arrangement .dtb-arrangement-title { font-weight: 700; margin: 0 0 .3rem; }
.block.perform .dtb-arrangement .dtb-arrangement-status { margin: 0 0 .4rem; }
.block.perform .dtb-arrangement ol { display: flex; flex-wrap: wrap; gap: .4rem; list-style: none; margin: 0; padding: 0; }
.block.perform .dtb-arrangement li { border: 1px solid currentColor; border-radius: .4rem; padding: .15rem .5rem; font-size: .9rem; }
.block.perform .dtb-arrangement li[data-state="done"] { opacity: .55; }
.block.perform .dtb-arrangement li[data-state="live"] { font-weight: 700; outline: 2px solid currentColor; }
.block.perform .dtb-arrangement li .dtb-chip-state { font-size: .75rem; opacity: .8; margin-left: .35rem; }
`.trim();

// ---- DOM wiring (browser only) -----------------------------------------------------------

let activeCleanup = null;

export function initArrangementProgression(root) {
  if (typeof document === 'undefined') return () => {};
  if (activeCleanup) return activeCleanup;
  const host = root || document.getElementById('app') || document.body;
  if (!host) return () => {};
  const removeStyles = injectStyles(document);
  let current = null;

  const observer = new MutationObserver(() => scan());
  observer.observe(host, { childList: true, subtree: true });

  function scan() {
    const view = host.querySelector('.block.perform');
    if (current && current.view === view) return;
    teardown();
    if (view) current = attach(view);
  }

  function attach(view) {
    const setlist = view.querySelector('ol.setlist');
    if (!setlist) return null;
    const status = h('p', { class: 'dtb-arrangement-status small', role: 'status', 'aria-live': 'polite' });
    const chips = h('ol', { 'aria-label': STRINGS.title });
    const panel = h('div', { class: PANEL_CLASS, [PANEL_ATTR]: 'panel' },
      h('p', { class: 'dtb-arrangement-title small' }, STRINGS.title), status, chips);
    setlist.insertAdjacentElement('afterend', panel);

    // Mirror the host view's own setlist state; the host remains the single source of
    // truth for what is playing (we never compute playback position ourselves).
    const listObserver = new MutationObserver(() => refresh());
    listObserver.observe(setlist, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });

    function items() {
      return Array.from(setlist.querySelectorAll('li')).map((li) => ({
        text: li.textContent,
        roleLabel: roleLabelFromText(li.textContent),
        live: li.classList.contains('live'),
        done: li.classList.contains('done'),
      }));
    }

    let lastCurrent = -2;
    function refresh() {
      const { stages, current: cur } = readStages(items());
      status.textContent = statusText(stages, cur);
      chips.replaceChildren(...stages.map((s) => h('li', { 'data-state': s.state },
        s.label, h('span', { class: 'dtb-chip-state' }, stateWord(s.state)))));
      if (cur !== lastCurrent && cur >= 0 && cur < stages.length) {
        lastCurrent = cur;
        announce(`${STRINGS.liveAnnounce} ${cur + 1} ${STRINGS.ofWord} ${stages.length}: ${stages[cur].roleLabel}.`);
      }
      if (cur < 0) lastCurrent = -2;
    }

    function stateWord(state) {
      return state === 'done' ? STRINGS.chipDone : state === 'live' ? STRINGS.chipLive : STRINGS.chipTodo;
    }

    refresh();
    return { view, panel, listObserver };
  }

  function teardown() {
    if (!current) return;
    const { panel, listObserver } = current;
    current = null;
    listObserver.disconnect();
    panel.remove();
  }

  scan();
  activeCleanup = () => {
    observer.disconnect();
    teardown();
    removeStyles();
    activeCleanup = null;
  };
  return activeCleanup;
}

function injectStyles(doc) {
  try {
    if (typeof doc.adoptedStyleSheets !== 'undefined' && typeof CSSStyleSheet === 'function') {
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(ARRANGEMENT_CSS);
      doc.adoptedStyleSheets = [...doc.adoptedStyleSheets, sheet];
      return () => { doc.adoptedStyleSheets = doc.adoptedStyleSheets.filter((s) => s !== sheet); };
    }
  } catch { /* fall through to the <style> element */ }
  const el = doc.createElement('style');
  el.setAttribute(PANEL_ATTR, 'styles');
  el.textContent = ARRANGEMENT_CSS;
  doc.head.appendChild(el);
  return () => el.remove();
}

// Self-register on load, so the parent wiring is a single import in js/main.js.
// Guarded so importing this module in Node (unit tests) does nothing.
if (typeof document !== 'undefined' && typeof window !== 'undefined') {
  const start = () => { initArrangementProgression(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
}

// Re-exported for the unit tests (pure logic lives in js/core/arrangement.js).
export { chipState, stageProgress };
