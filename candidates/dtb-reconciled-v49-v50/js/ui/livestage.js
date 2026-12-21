// Live-stage mode (section L part 2): fullscreen + projection (large print) for the
// performance view. NEW FILE — it adds capability to the existing performance view
// (performBlock in js/ui/special.js, root `div.block.perform`, toolbar `div.toolbar`)
// without editing it: a MutationObserver on the app root watches for the view and
// injects two toggles into its toolbar. Every injected CSS rule is scoped under
// `.block.perform`, so no other view is ever affected, and teardown on view close
// removes the controls, the projection class and any fullscreen we entered.
//
// Wiring: importing this module is enough — it self-registers once per page (see the
// bottom of this file). The parent adds one line to js/main.js:
//   import './ui/livestage.js';
//
// CSP note: index.html serves `style-src 'self'`, which blocks injected <style>
// elements (verified in Chromium: the style is refused and a console error is logged).
// The stylesheet therefore goes in through a constructed CSSStyleSheet
// (document.adoptedStyleSheets), which CSP does not block, with a <style> element as
// the fallback for browsers without constructed stylesheets.
//
// All player-facing strings are DRAFT wording awaiting Jason's review (see STRINGS).

import { h, button, announce } from './dom.js';

// ---- pure helpers (no DOM; unit-tested in tests/unit/livestage.test.mjs) ----------------

export const PROJECTION_CLASS = 'dtb-projection';
export const CONTROLS_ATTR = 'data-livestage';

// Player-facing strings. Every one is DRAFT wording awaiting Jason's review.
export const STRINGS = Object.freeze({
  fullscreen: 'Fullscreen', // DRAFT WORDING — awaiting Jason's review
  exitFullscreen: 'Exit fullscreen', // DRAFT WORDING — awaiting Jason's review
  fullscreenUnavailable: 'Fullscreen unavailable', // DRAFT WORDING — awaiting Jason's review
  fullscreenUnsupportedNote: 'Fullscreen is not supported in this browser.', // DRAFT WORDING — awaiting Jason's review
  fullscreenBlockedNote: 'The browser blocked fullscreen. Try again with a click or key press.', // DRAFT WORDING — awaiting Jason's review
  projectionOff: 'Projection: off', // DRAFT WORDING — awaiting Jason's review
  projectionOn: 'Projection: on', // DRAFT WORDING — awaiting Jason's review
  projectionOnAnnounce: 'Projection on. Large print for the stage.', // DRAFT WORDING — awaiting Jason's review
  projectionOffAnnounce: 'Projection off.', // DRAFT WORDING — awaiting Jason's review
});

export function projectionClassFor(mode) {
  return mode === 'on' ? PROJECTION_CLASS : '';
}

export function nextProjectionMode(current) {
  return current === 'on' ? 'off' : 'on';
}

export function fullscreenSupported(doc) {
  const el = doc && doc.documentElement;
  return !!(el && typeof el.requestFullscreen === 'function' && typeof doc.exitFullscreen === 'function');
}

export function fullscreenLabel(active, supported) {
  if (!supported) return STRINGS.fullscreenUnavailable;
  return active ? STRINGS.exitFullscreen : STRINGS.fullscreen;
}

export function projectionLabel(on) {
  return on ? STRINGS.projectionOn : STRINGS.projectionOff;
}

// Injected stylesheet. INVARIANT (unit-tested): every selector is scoped under
// `.block.perform`, and every projection rule under `.block.perform.dtb-projection`,
// so normal play and other views are never restyled.
export const PROJECTION_CSS = `
.block.perform .livestage-controls { display: inline-flex; flex-wrap: wrap; align-items: center; gap: .6rem; }
.block.perform .livestage-status { flex-basis: 100%; }
.block.perform.dtb-projection { font-size: 1.2rem; }
.block.perform.dtb-projection .stage { width: calc(100% + 2rem); margin-left: -1rem; }
.block.perform.dtb-projection .now-playing { font-size: 1.6rem; font-weight: 700; color: #ffffff; }
.block.perform.dtb-projection .setlist { font-size: 1.35rem; }
.block.perform.dtb-projection .feedback { font-size: 1.3rem; font-weight: 700; color: #ffffff; }
.block.perform.dtb-projection .toolbar .btn { font-size: 1.1rem; padding: .55rem .9rem; }
.block.perform.dtb-projection .muted { color: var(--text); }
.block.perform.dtb-projection > p.small.muted { display: none; }
`.trim();

// ---- DOM wiring (browser only) -----------------------------------------------------------

let activeCleanup = null;

// Idempotent: the first call wins, later calls return the same cleanup.
export function initLiveStage(root) {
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
    const toolbar = view.querySelector('.toolbar');
    if (!toolbar) return null;
    const supported = fullscreenSupported(document);
    const status = h('span', { class: 'livestage-status small', role: 'status', 'aria-live': 'polite' });
    const fsBtn = button(fullscreenLabel(false, supported), () => { void toggleFullscreen(status); }, {
      class: 'btn small', [CONTROLS_ATTR]: 'fullscreen', 'aria-pressed': 'false',
    });
    if (!supported) {
      fsBtn.disabled = true;
      status.textContent = STRINGS.fullscreenUnsupportedNote;
    }
    const projBtn = button(projectionLabel(false), () => toggleProjection(view, projBtn), {
      class: 'btn small', [CONTROLS_ATTR]: 'projection', 'aria-pressed': 'false',
    });
    const controls = h('span', { class: 'livestage-controls', [CONTROLS_ATTR]: 'controls' }, fsBtn, projBtn, status);
    toolbar.appendChild(controls);

    const onFsChange = () => {
      const on = !!document.fullscreenElement;
      fsBtn.textContent = fullscreenLabel(on, supported);
      fsBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return { view, controls, onFsChange, heldFullscreen: false };
  }

  async function toggleFullscreen(status) {
    if (!fullscreenSupported(document)) {
      status.textContent = STRINGS.fullscreenUnsupportedNote;
      return;
    }
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else {
        await document.documentElement.requestFullscreen();
        if (current) current.heldFullscreen = true;
      }
    } catch {
      status.textContent = STRINGS.fullscreenBlockedNote;
      announce(STRINGS.fullscreenBlockedNote);
    }
  }

  function toggleProjection(view, btn) {
    const on = !view.classList.contains(PROJECTION_CLASS);
    view.classList.toggle(PROJECTION_CLASS, on);
    btn.textContent = projectionLabel(on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    announce(on ? STRINGS.projectionOnAnnounce : STRINGS.projectionOffAnnounce);
  }

  function teardown() {
    if (!current) return;
    const { view, controls, onFsChange, heldFullscreen } = current;
    current = null;
    document.removeEventListener('fullscreenchange', onFsChange);
    controls.remove();
    view.classList.remove(PROJECTION_CLASS);
    if (heldFullscreen && document.fullscreenElement && typeof document.exitFullscreen === 'function') {
      document.exitFullscreen().catch(() => {});
    }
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
      sheet.replaceSync(PROJECTION_CSS);
      doc.adoptedStyleSheets = [...doc.adoptedStyleSheets, sheet];
      return () => { doc.adoptedStyleSheets = doc.adoptedStyleSheets.filter((s) => s !== sheet); };
    }
  } catch { /* fall through to the <style> element */ }
  const el = doc.createElement('style');
  el.setAttribute(CONTROLS_ATTR, 'styles');
  el.textContent = PROJECTION_CSS;
  doc.head.appendChild(el);
  return () => el.remove();
}

// Self-register on load, so the parent wiring is a single import in js/main.js.
// Guarded so importing this module in Node (unit tests) does nothing.
if (typeof document !== 'undefined' && typeof window !== 'undefined') {
  const start = () => { initLiveStage(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
}
