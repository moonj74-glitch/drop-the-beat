// Audio interface, latency compensation and monitoring (section L part 4): pure logic only.
// This module never touches the DOM, audio devices or storage. Every hardware-dependent
// path lives in js/ui/audiosetup.js and fails closed there. NO audio hardware was available
// on the machine this was built on, so all hardware behavior is UNVERIFIED — the in-game
// notes say so too (see STRINGS in js/ui/audiosetup.js).

// Manual latency offset range, milliseconds. Beyond this the compensation would be
// meaningless for this app's visuals, so it is clamped rather than trusted.
export const LATENCY_OFFSET_LIMIT_MS = 500;

export function clampLatencyOffsetMs(ms) {
  const n = Number(ms);
  if (!Number.isFinite(n)) return 0;
  return Math.min(LATENCY_OFFSET_LIMIT_MS, Math.max(-LATENCY_OFFSET_LIMIT_MS, Math.round(n)));
}

// Sign convention: a POSITIVE offset means the listener hears sound LATER than the audio
// clock reports (output latency), so the visual position is shown that much EARLIER.
// This shifts displays only; it never changes when notes are scheduled.
export function applyLatencyOffsetSec(sec, offsetMs) {
  const s = Number(sec);
  if (!Number.isFinite(s)) return 0;
  return s - clampLatencyOffsetMs(offsetMs) / 1000;
}

// The latency the browser reports for the output, mirroring engine.position():
// outputLatency when present and positive, else baseLatency, else 0. Fail-closed on
// missing, non-finite or negative values.
export function reportedLatencySec(ctx) {
  if (!ctx) return 0;
  const out = Number(ctx.outputLatency);
  if (Number.isFinite(out) && out > 0) return out;
  const base = Number(ctx.baseLatency);
  return Number.isFinite(base) && base > 0 ? base : 0;
}

// Reported latency plus the manual offset: the total compensation visuals should apply.
export function effectiveLatencySec(ctx, offsetMs) {
  return reportedLatencySec(ctx) + clampLatencyOffsetMs(offsetMs) / 1000;
}

// Keep only audio output devices, with a usable label. Fail-closed: anything that is not
// an array, or entries without a string deviceId, never reach the caller as selectable.
export function outputDevices(devices) {
  if (!Array.isArray(devices)) return [];
  return devices
    .filter((d) => d && d.kind === 'audiooutput')
    .map((d, i) => ({
      id: typeof d.deviceId === 'string' ? d.deviceId : '',
      label: typeof d.label === 'string' && d.label.trim() ? d.label.trim() : `Audio output ${i + 1}`,
    }));
}

// What the environment supports for interface listing. Selection support is separate
// (canSelectSink) because it depends on the live AudioContext, not on navigator.
export function interfaceSupport(nav) {
  const md = nav && nav.mediaDevices;
  return { canList: !!(md && typeof md.enumerateDevices === 'function') };
}

// Fail-closed: only a real function on a live context counts as selectable.
export function canSelectSink(ctx) {
  return !!(ctx && typeof ctx.setSinkId === 'function');
}

// Monitoring. This build has exactly one output path — the engine's listening gain — so
// the monitor scales that path; no separate monitor output exists or is claimed.
export function clampMonitorPercent(p) {
  const n = Number(p);
  if (!Number.isFinite(n)) return 100;
  return Math.min(100, Math.max(0, Math.round(n)));
}

// Effective monitor gain: 0 when off, percent/100 (clamped) when on. Only the literal
// true counts as on, so truthy junk can never silently enable monitoring.
export function monitorGain(on, percent) {
  return on === true ? clampMonitorPercent(percent) / 100 : 0;
}

// The listening gain to apply: the saved volume setting scaled by the monitor when
// monitoring is on, and the plain setting when it is off (turning monitoring off always
// restores the player's own volume). Base is clamped to 0..1, defaulting to 0.8 (the
// app's default volume) when the setting is missing or not finite.
export function monitoredVolume(volumeSetting, on, percent) {
  const v = Number(volumeSetting);
  const base = Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0.8;
  return on === true ? base * monitorGain(on, percent) : base;
}
