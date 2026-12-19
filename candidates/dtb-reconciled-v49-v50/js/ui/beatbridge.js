// Beat bridge (section L part 5): connects the beat machine to the arrangement and
// live-stage flow. NEW FILE — same additive pattern as js/ui/livestage.js: a
// MutationObserver on the app root watches for the beat machine (`article.machine`) and
// injects one "Beat bridge" button into its existing "More" nav (`nav.machine-links`)
// without editing js/ui/views/machine.js. Wiring: one import in js/main.js.
//
// What the bridge does (project terms, see js/core/beatbridge.js): it makes a NEW copy of
// the machine's beat — the original is never changed — wrapping the beat's main pattern as
// one section (Verse, played 2 times), so the copy has an arrangement and can flow into
// the full editor (`#/studio/<id>`), the whole-arrangement export and the festival live
// stage. This mirrors the docs' own "Bring in a beat" rule (a copy; the beat stays as it
// is). Every refusal is fail-closed with an honest reason; nothing is claimed as saved
// unless the save system confirms it.
//
// All player-facing strings are DRAFT wording awaiting Jason's review (see STRINGS).

import { h, button, announce } from './dom.js';
import { app, update } from './app.js';
import { openDialog } from './dialogs.js';
import { pageLink } from './leave.js';
import { getCreation, putCreation, allNames } from '../core/workspace.js';
import { bridgeBeat, bridgePreview } from '../core/beatbridge.js';
import { defaultRandom } from '../core/ids.js';
import { renderName } from '../core/names.js';

export const BRIDGE_ATTR = 'data-beatbridge';

// Player-facing strings. Every one is DRAFT wording awaiting Jason's review.
export const STRINGS = Object.freeze({
  button: 'Beat bridge: send this beat to a song', // DRAFT WORDING — awaiting Jason's review
  dialogTitle: 'Beat bridge', // DRAFT WORDING — awaiting Jason's review
  intro: 'The bridge makes a NEW song copy from the beat machine’s beat. Your beat stays exactly as it is.', // DRAFT WORDING — awaiting Jason's review
  becomes: 'The copy wraps your beat as one section, so it has an arrangement: it can open in the full editor, export as the whole arrangement, and play on the festival live stage.', // DRAFT WORDING — awaiting Jason's review
  previewLine: 'Your beat becomes: ', // DRAFT WORDING — awaiting Jason's review
  noBeat: 'The beat machine’s beat is not in your library yet. Make an edit on the machine first — your first change saves it there.', // DRAFT WORDING — awaiting Jason's review
  reasonNoBeat: 'There is no beat to bridge yet.', // DRAFT WORDING — awaiting Jason's review
  reasonNoPattern: 'That beat’s main pattern could not be read, so nothing was bridged.', // DRAFT WORDING — awaiting Jason's review
  reasonEmptyBeat: 'The beat is empty. Add some steps on the machine first.', // DRAFT WORDING — awaiting Jason's review
  reasonTooManySections: 'That beat already has the most sections supported, so nothing was bridged.', // DRAFT WORDING — awaiting Jason's review
  reasonTooLong: 'Bridging would make the arrangement longer than supported, so nothing was bridged.', // DRAFT WORDING — awaiting Jason's review
  reasonModelError: 'The bridge could not be made. Nothing was changed.', // DRAFT WORDING — awaiting Jason's review
  bridgeAction: 'Bridge this beat', // DRAFT WORDING — awaiting Jason's review
  studioLink: 'Open the Studio’s “Bring in a beat” instead', // DRAFT WORDING — awaiting Jason's review
  bridgedAnnounce: 'Bridged as a new song copy. Your original beat is unchanged.', // DRAFT WORDING — awaiting Jason's review
  cancel: 'Cancel', // DRAFT WORDING — awaiting Jason's review
});

// Map a readiness code to its honest wording. Unknown codes fail closed to model-error.
export function reasonText(code) {
  switch (code) {
    case 'no-beat': return STRINGS.reasonNoBeat;
    case 'no-pattern': return STRINGS.reasonNoPattern;
    case 'empty-beat': return STRINGS.reasonEmptyBeat;
    case 'too-many-sections': return STRINGS.reasonTooManySections;
    case 'too-long': return STRINGS.reasonTooLong;
    default: return STRINGS.reasonModelError;
  }
}

// The machine's beat, resolved the same way js/ui/views/machine.js resolves it
// (workspace ext.machine.creation pointer). Null when the beat is not in the library yet.
export function machineBeat(ws) {
  const ext = ws && ws.ext && ws.ext.machine;
  const id = ext && typeof ext.creation === 'string' ? ext.creation : null;
  return id && ws ? getCreation(ws, id) : null;
}

// Preview wording for a readiness-checked beat. Pure; unit-tested.
export function previewText(preview) {
  if (!preview || preview.ok !== true) return '';
  return `${STRINGS.previewLine}${preview.roleLabel}, played ${preview.repeats} times (${preview.bars} bars).`; // DRAFT WORDING — awaiting Jason's review
}

// ---- DOM wiring (browser only) -----------------------------------------------------------

let activeCleanup = null;

export function initBeatBridge(root) {
  if (typeof document === 'undefined') return () => {};
  if (activeCleanup) return activeCleanup;
  const host = root || document.getElementById('app') || document.body;
  if (!host) return () => {};
  let current = null;

  const observer = new MutationObserver(() => scan());
  observer.observe(host, { childList: true, subtree: true });

  function scan() {
    const view = host.querySelector('article.machine');
    if (current && current.view === view) return;
    teardown();
    if (view) current = attach(view);
  }

  function attach(view) {
    const nav = view.querySelector('nav.machine-links');
    if (!nav || nav.querySelector(`[${BRIDGE_ATTR}]`)) return null;
    const btn = button(STRINGS.button, () => openBridgeDialog(), { class: 'btn', [BRIDGE_ATTR]: 'button' });
    nav.appendChild(btn);
    return { view, btn };
  }

  function teardown() {
    if (!current) return;
    current.btn.remove();
    current = null;
  }

  scan();
  activeCleanup = () => {
    observer.disconnect();
    teardown();
    activeCleanup = null;
  };
  return activeCleanup;
}

function openBridgeDialog() {
  const beat = machineBeat(app.ws);
  const body = [
    h('p', null, STRINGS.intro),
    h('p', { class: 'small muted' }, STRINGS.becomes),
  ];
  let confirmAction = null;
  if (!beat) {
    body.push(h('p', { class: 'note warn', role: 'status' }, STRINGS.noBeat));
  } else {
    const preview = bridgePreview(beat);
    if (!preview.ok) {
      body.push(h('p', { class: 'note warn', role: 'status' }, reasonText(preview.code)));
    } else {
      body.push(h('p', { class: 'note ok', role: 'status' }, previewText(preview)));
      body.push(h('p', { class: 'small muted' },
        pageLink('studio.html#/songs', STRINGS.studioLink, { class: 'btn small' })));
      confirmAction = (close) => button(STRINGS.bridgeAction, () => {
        const r = bridgeBeat(beat, { random: defaultRandom, existingNames: allNames(app.ws) });
        if (!r.ok) { announce(reasonText(r.code)); close(); return; }
        update((ws) => putCreation(ws, r.creation));
        announce(`${STRINGS.bridgedAnnounce} ${renderName(r.creation.name)}.`);
        close();
        location.hash = `#/studio/${r.creation.id}`;
      }, { class: 'btn primary', [BRIDGE_ATTR]: 'confirm' });
    }
  }
  openDialog({
    title: STRINGS.dialogTitle,
    body,
    actions: (close) => [
      confirmAction ? confirmAction(close) : null,
      button(STRINGS.cancel, () => close(), { class: 'btn' }),
    ].filter(Boolean),
  });
}

// Self-register on load, so the parent wiring is a single import in js/main.js.
// Guarded so importing this module in Node (unit tests) does nothing.
if (typeof document !== 'undefined' && typeof window !== 'undefined') {
  const start = () => { initBeatBridge(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
}
