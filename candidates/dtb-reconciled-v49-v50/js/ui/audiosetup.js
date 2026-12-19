// Audio interface / latency / monitoring panel (section L part 4) for the performance
// view. NEW FILE — same additive pattern as js/ui/livestage.js: a MutationObserver on the
// app root watches for `div.block.perform` and injects an "Audio setup" panel into its
// toolbar. Wiring: one import in js/main.js (self-registers).
//
// HONESTY CONTRACT (read before touching anything here):
// - No audio hardware was available on the machine this was built on. Every
//   hardware-dependent behavior (device listing, output routing, real latency, monitoring)
//   is UNVERIFIED, and the in-game notes say so (see STRINGS).
// - Every hardware path FAILS CLOSED: enumerateDevices and setSinkId are wrapped in
//   try/catch, unsupported APIs disable the control with an honest note, a refused
//   selection reverts to the previous output, and nothing ever claims hardware works.
// - Only the pure logic (js/core/audiosetup.js) is unit-tested; hardware paths are not.
// - Settings last for this visit only; nothing is written to the save.
//
// All player-facing strings are DRAFT wording awaiting Jason's review (see STRINGS).

import { h, announce, toast } from './dom.js';
import { app } from './app.js';
import { engine } from '../audio/engine.js';
import {
  LATENCY_OFFSET_LIMIT_MS, clampLatencyOffsetMs, applyLatencyOffsetSec, outputDevices,
  interfaceSupport, canSelectSink, clampMonitorPercent, monitoredVolume,
} from '../core/audiosetup.js';

export const PANEL_ATTR = 'data-audiosetup';
export const PANEL_CLASS = 'dtb-audiosetup';

// Player-facing strings. Every one is DRAFT wording awaiting Jason's review.
export const STRINGS = Object.freeze({
  summary: 'Audio setup', // DRAFT WORDING — awaiting Jason's review
  interfaceLabel: 'Audio output', // DRAFT WORDING — awaiting Jason's review
  interfaceDefault: 'System default', // DRAFT WORDING — awaiting Jason's review
  interfaceUnavailable: 'No audio output list is available in this browser, so no interface can be selected here.', // DRAFT WORDING — awaiting Jason's review
  interfaceEmpty: 'No audio outputs were reported by this browser.', // DRAFT WORDING — awaiting Jason's review
  sinkNeedsAudio: 'Start a sound first, then choose an output.', // DRAFT WORDING — awaiting Jason's review
  sinkUnsupported: 'This browser cannot route audio to a chosen output, so the selection was not applied.', // DRAFT WORDING — awaiting Jason's review
  sinkSelected: 'Output selected. Hardware behavior is unverified on this device.', // DRAFT WORDING — awaiting Jason's review
  sinkFailed: 'The browser refused that output. The previous output is still in use.', // DRAFT WORDING — awaiting Jason's review
  sinkRestoreFailed: 'The browser could not restore the previous audio output. Check Audio setup before listening again.', // DRAFT WORDING — awaiting Jason's review
  latencyLabel: 'Playhead latency offset', // DRAFT WORDING — awaiting Jason's review
  latencyNote: 'The browser’s reported output latency is compensated automatically. This offset moves the playhead display only; it never changes audio timing. Hardware latency is unverified on this device.', // DRAFT WORDING — awaiting Jason's review
  positionStopped: 'Playhead: stopped.', // DRAFT WORDING — awaiting Jason's review
  monitorLabel: 'Monitoring', // DRAFT WORDING — awaiting Jason's review
  monitorOn: 'Monitor on', // DRAFT WORDING — awaiting Jason's review
  monitorOff: 'Monitor off', // DRAFT WORDING — awaiting Jason's review
  monitorLevelLabel: 'Monitor level', // DRAFT WORDING — awaiting Jason's review
  monitorNote: 'Monitoring here scales the game’s own listening volume — this build has no separate monitor output. No audio hardware was available on this device, so monitoring behavior is unverified.', // DRAFT WORDING — awaiting Jason's review
  visitNote: 'These settings last for this visit only and are not saved.', // DRAFT WORDING — awaiting Jason's review
});

// ---- pure helpers (unit-tested in tests/unit/audiosetup.test.mjs) ------------------------

export function formatOffsetMs(ms) {
  const v = clampLatencyOffsetMs(ms);
  if (v === 0) return '0 ms';
  return `${v > 0 ? '+' : ''}${v} ms`;
}

export function monitorLabel(on, percent) {
  return on === true ? `${STRINGS.monitorOn} · ${clampMonitorPercent(percent)}%` : STRINGS.monitorOff;
}

// Position readout text. `pos` is engine.position() output ({t} | null).
export function positionText(pos, offsetMs) {
  if (!pos || !Number.isFinite(pos.t)) return STRINGS.positionStopped;
  const shown = applyLatencyOffsetSec(pos.t, offsetMs);
  return `Playhead: ${shown.toFixed(1)} s (offset ${formatOffsetMs(offsetMs)}).`; // DRAFT WORDING — awaiting Jason's review
}

// Injected stylesheet. INVARIANT (unit-tested): every selector is scoped under
// `.block.perform`, so no other view is ever restyled.
export const AUDIOSETUP_CSS = `
.block.perform .dtb-audiosetup { flex-basis: 100%; margin-top: .4rem; }
.block.perform .dtb-audiosetup summary { cursor: pointer; font-weight: 700; }
.block.perform .dtb-audiosetup .dtb-audiosetup-body { display: grid; gap: .5rem; margin-top: .4rem; }
.block.perform .dtb-audiosetup label { display: flex; flex-wrap: wrap; align-items: center; gap: .5rem; }
.block.perform .dtb-audiosetup .dtb-audiosetup-note { margin: 0; }
`.trim();

// ---- DOM wiring (browser only) -----------------------------------------------------------

let activeCleanup = null;
// Serialize device selection and restoration across performance visits.
let sinkQueue = Promise.resolve();

export function initAudioSetup(root) {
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

    // Visit-only state. Nothing here is written to the workspace or the save.
    const state = { offsetMs: 0, monitorOn: false, monitorPercent: 100, sinkId: '' };
    let disposed = false;
    let sinkContext = null;
    let priorSink = '';
    let sinkChanged = false;

    const position = h('p', { class: 'dtb-audiosetup-note small muted', 'data-audiosetup-position': '' }, STRINGS.positionStopped);

    // -- interface selection (fail-closed) -------------------------------------------------
    const sinkSelect = h('select', { 'data-audiosetup-sink': '', 'aria-label': STRINGS.interfaceLabel },
      h('option', { value: '' }, STRINGS.interfaceDefault));
    const sinkStatus = h('p', { class: 'dtb-audiosetup-note small muted', role: 'status', 'aria-live': 'polite' });

    async function refreshDevices() {
      if (!interfaceSupport(navigator).canList) {
        sinkSelect.disabled = true;
        sinkStatus.textContent = STRINGS.interfaceUnavailable;
        return;
      }
      let devices = [];
      try {
        devices = outputDevices(await navigator.mediaDevices.enumerateDevices());
      } catch {
        sinkSelect.disabled = true;
        sinkStatus.textContent = STRINGS.interfaceUnavailable;
        return;
      }
      const list = devices.filter((d) => d.id);
      if (!list.length) {
        sinkSelect.disabled = true;
        sinkStatus.textContent = STRINGS.interfaceEmpty;
        return;
      }
      sinkSelect.replaceChildren(
        h('option', { value: '' }, STRINGS.interfaceDefault),
        ...list.map((d) => h('option', { value: d.id }, d.label)));
      sinkSelect.disabled = false;
      sinkStatus.textContent = '';
    }

    // Fail-closed selection: unsupported API, missing context or a refused request all
    // leave the previous output in use and say so honestly.
    async function chooseSink(id) {
      const ctx = engine.ctx;
      if (!ctx) { sinkStatus.textContent = STRINGS.sinkNeedsAudio; sinkSelect.value = state.sinkId; return; }
      if (!canSelectSink(ctx)) { sinkStatus.textContent = STRINGS.sinkUnsupported; sinkSelect.value = state.sinkId; return; }
      sinkSelect.disabled = true;
      sinkQueue = sinkQueue.then(async () => {
        if (disposed || engine.ctx !== ctx) {
          if (!disposed) sinkSelect.disabled = false;
          return;
        }
        if (sinkContext !== ctx) {
          sinkContext = ctx;
          priorSink = ctx.sinkId ?? '';
          state.sinkId = typeof priorSink === 'string' ? priorSink : '';
        }
        try {
          await ctx.setSinkId(id);
          sinkChanged = true;
          state.sinkId = id;
          if (!disposed) {
            sinkStatus.textContent = STRINGS.sinkSelected;
            announce(STRINGS.sinkSelected);
          }
        } catch {
          if (!disposed) {
            sinkSelect.value = state.sinkId;
            sinkStatus.textContent = STRINGS.sinkFailed;
            announce(STRINGS.sinkFailed);
          }
        } finally {
          if (!disposed) sinkSelect.disabled = false;
        }
      });
      await sinkQueue;
    }
    sinkSelect.addEventListener('change', () => { void chooseSink(sinkSelect.value); });
    void refreshDevices();

    // -- latency compensation (display only) ------------------------------------------------
    const offsetValue = h('span', { class: 'value' }, formatOffsetMs(0));
    const offsetSlider = h('input', {
      type: 'range', min: String(-LATENCY_OFFSET_LIMIT_MS), max: String(LATENCY_OFFSET_LIMIT_MS), step: '10', value: '0',
      'data-audiosetup-offset': '', 'aria-label': STRINGS.latencyLabel,
      on: { input: (e) => {
        state.offsetMs = clampLatencyOffsetMs(e.target.value);
        offsetValue.textContent = formatOffsetMs(state.offsetMs);
        updatePosition();
      } },
    });

    // -- monitoring (scales the game's own listening gain; visit-only) ----------------------
    const monitorValue = h('span', { class: 'value' }, monitorLabel(state.monitorOn, state.monitorPercent));
    const monitorBox = h('input', { type: 'checkbox', 'data-audiosetup-monitor': '',
      on: { change: (e) => { state.monitorOn = e.target.checked === true; applyMonitor(); } } });
    const monitorSlider = h('input', { type: 'range', min: '0', max: '100', step: '5', value: '100',
      'data-audiosetup-monitor-level': '', 'aria-label': STRINGS.monitorLevelLabel,
      on: { input: (e) => { state.monitorPercent = clampMonitorPercent(e.target.value); applyMonitor(); } } });

    function baseVolume() {
      const s = app.ws && app.ws.settings;
      return s && Number.isFinite(Number(s.volume)) ? Number(s.volume) : 0.8;
    }
    function applyMonitor() {
      // Fail-closed: only ever scale the existing listening-gain path; when monitoring is
      // off this restores the player's own volume exactly.
      engine.setListeningGain(monitoredVolume(baseVolume(), state.monitorOn, state.monitorPercent));
      monitorValue.textContent = monitorLabel(state.monitorOn, state.monitorPercent);
    }

    // -- live position readout (display only) ------------------------------------------------
    function updatePosition() {
      position.textContent = positionText(engine.position(), state.offsetMs);
    }
    const timer = setInterval(updatePosition, 250);

    const panel = h('details', { class: PANEL_CLASS, [PANEL_ATTR]: 'panel' },
      h('summary', null, STRINGS.summary),
      h('div', { class: 'dtb-audiosetup-body' },
        h('label', null, h('span', null, STRINGS.interfaceLabel), sinkSelect),
        sinkStatus,
        h('label', null, h('span', null, `${STRINGS.latencyLabel} `), offsetSlider, offsetValue),
        h('p', { class: 'dtb-audiosetup-note small muted' }, STRINGS.latencyNote),
        position,
        h('label', null, monitorBox, h('span', null, STRINGS.monitorLabel), monitorSlider, monitorValue),
        h('p', { class: 'dtb-audiosetup-note small muted' }, STRINGS.monitorNote),
        h('p', { class: 'dtb-audiosetup-note small muted' }, STRINGS.visitNote)));
    toolbar.appendChild(panel);

    function restoreVisitSettings() {
      disposed = true;
      if (state.monitorOn) engine.setListeningGain(baseVolume());
      // A selection may still be pending when the view closes. Restore after it
      // settles, before a later visit can apply its own selection.
      sinkQueue = sinkQueue.then(async () => {
        if (!sinkChanged || engine.ctx !== sinkContext) return;
        try { await sinkContext.setSinkId(priorSink); }
        catch { toast(STRINGS.sinkRestoreFailed); announce(STRINGS.sinkRestoreFailed); }
      });
    }
    return { view, panel, timer, restoreVisitSettings };
  }

  function teardown() {
    if (!current) return;
    const { panel, timer, restoreVisitSettings } = current;
    current = null;
    clearInterval(timer);
    restoreVisitSettings();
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
      sheet.replaceSync(AUDIOSETUP_CSS);
      doc.adoptedStyleSheets = [...doc.adoptedStyleSheets, sheet];
      return () => { doc.adoptedStyleSheets = doc.adoptedStyleSheets.filter((s) => s !== sheet); };
    }
  } catch { /* fall through to the <style> element */ }
  const el = doc.createElement('style');
  el.setAttribute(PANEL_ATTR, 'styles');
  el.textContent = AUDIOSETUP_CSS;
  doc.head.appendChild(el);
  return () => el.remove();
}

// Self-register on load, so the parent wiring is a single import in js/main.js.
// Guarded so importing this module in Node (unit tests) does nothing.
if (typeof document !== 'undefined' && typeof window !== 'undefined') {
  const start = () => { initAudioSetup(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
}
