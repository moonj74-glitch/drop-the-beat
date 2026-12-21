// Audio interface / latency / monitoring (L part 4): pure logic only. No audio hardware
// was available when this was built, so hardware paths are deliberately untested here —
// they fail closed in js/ui/audiosetup.js and are stated as unverified in-game.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  LATENCY_OFFSET_LIMIT_MS, clampLatencyOffsetMs, applyLatencyOffsetSec, reportedLatencySec,
  effectiveLatencySec, outputDevices, interfaceSupport, canSelectSink,
  clampMonitorPercent, monitorGain, monitoredVolume,
} from '../../js/core/audiosetup.js';
import { STRINGS, formatOffsetMs, monitorLabel, positionText, AUDIOSETUP_CSS } from '../../js/ui/audiosetup.js';

test('clampLatencyOffsetMs: clamped to ±500, rounded, non-finite fails closed to 0', () => {
  assert.equal(LATENCY_OFFSET_LIMIT_MS, 500);
  assert.equal(clampLatencyOffsetMs(0), 0);
  assert.equal(clampLatencyOffsetMs(40), 40);
  assert.equal(clampLatencyOffsetMs(-40), -40);
  assert.equal(clampLatencyOffsetMs(12.7), 13);
  assert.equal(clampLatencyOffsetMs(9999), 500);
  assert.equal(clampLatencyOffsetMs(-9999), -500);
  assert.equal(clampLatencyOffsetMs(NaN), 0);
  assert.equal(clampLatencyOffsetMs(Infinity), 0);
  assert.equal(clampLatencyOffsetMs('abc'), 0);
  assert.equal(clampLatencyOffsetMs(undefined), 0);
  assert.equal(clampLatencyOffsetMs(null), 0);
});

test('applyLatencyOffsetSec: positive offset shows the position earlier (display only)', () => {
  assert.equal(applyLatencyOffsetSec(10, 0), 10);
  assert.equal(applyLatencyOffsetSec(10, 500), 9.5);
  assert.equal(applyLatencyOffsetSec(10, -500), 10.5);
  assert.equal(applyLatencyOffsetSec(10, 9999), 9.5, 'clamped before applying');
  assert.equal(applyLatencyOffsetSec(NaN, 100), 0);
  assert.equal(applyLatencyOffsetSec(undefined, 100), 0);
});

test('reportedLatencySec: outputLatency wins, else baseLatency, else 0 — fail-closed', () => {
  assert.equal(reportedLatencySec(null), 0);
  assert.equal(reportedLatencySec({}), 0);
  assert.equal(reportedLatencySec({ outputLatency: 0.02 }), 0.02);
  assert.equal(reportedLatencySec({ outputLatency: 0, baseLatency: 0.01 }), 0.01);
  assert.equal(reportedLatencySec({ outputLatency: NaN, baseLatency: 0.005 }), 0.005);
  assert.equal(reportedLatencySec({ outputLatency: -1, baseLatency: 0.005 }), 0.005, 'negative is not trusted');
  assert.equal(reportedLatencySec({ outputLatency: 'x', baseLatency: 'y' }), 0);
});

test('effectiveLatencySec: reported plus the clamped manual offset', () => {
  assert.ok(Math.abs(effectiveLatencySec({ outputLatency: 0.02 }, 100) - 0.12) < 1e-12);
  assert.ok(Math.abs(effectiveLatencySec({ outputLatency: 0.02 }, -100) - -0.08) < 1e-12);
  assert.equal(effectiveLatencySec(null, 250), 0.25);
  assert.ok(Math.abs(effectiveLatencySec({ outputLatency: 0.02 }, 99999) - 0.52) < 1e-12, 'offset clamped to 500 ms');
});

test('outputDevices: only audio outputs, usable labels, fail-closed on junk', () => {
  assert.deepEqual(outputDevices(null), []);
  assert.deepEqual(outputDevices('nope'), []);
  assert.deepEqual(outputDevices([]), []);
  const devices = outputDevices([
    { kind: 'audioinput', deviceId: 'mic1', label: 'Mic' },
    { kind: 'audiooutput', deviceId: 'spk1', label: 'Speakers' },
    { kind: 'audiooutput', deviceId: 'spk2', label: '   ' },
    { kind: 'audiooutput', deviceId: 42, label: 'No id' },
    { kind: 'videoinput', deviceId: 'cam', label: 'Cam' },
    null,
  ]);
  assert.equal(devices.length, 3);
  assert.deepEqual(devices[0], { id: 'spk1', label: 'Speakers' });
  assert.equal(devices[1].label, 'Audio output 2', 'blank label gets a fallback');
  assert.equal(devices[2].id, '', 'non-string deviceId never becomes selectable');
});

test('interfaceSupport and canSelectSink: only real functions count', () => {
  assert.deepEqual(interfaceSupport(undefined), { canList: false });
  assert.deepEqual(interfaceSupport({}), { canList: false });
  assert.deepEqual(interfaceSupport({ mediaDevices: {} }), { canList: false });
  assert.deepEqual(interfaceSupport({ mediaDevices: { enumerateDevices: 'yes' } }), { canList: false });
  assert.deepEqual(interfaceSupport({ mediaDevices: { enumerateDevices() {} } }), { canList: true });
  assert.equal(canSelectSink(null), false);
  assert.equal(canSelectSink({}), false);
  assert.equal(canSelectSink({ setSinkId: 'yes' }), false);
  assert.equal(canSelectSink({ setSinkId() {} }), true);
});

test('clampMonitorPercent and monitorGain: 0..100, only literal true is on', () => {
  assert.equal(clampMonitorPercent(50), 50);
  assert.equal(clampMonitorPercent(150), 100);
  assert.equal(clampMonitorPercent(-5), 0);
  assert.equal(clampMonitorPercent(33.6), 34);
  assert.equal(clampMonitorPercent(NaN), 100);
  assert.equal(clampMonitorPercent(undefined), 100);
  assert.equal(monitorGain(true, 50), 0.5);
  assert.equal(monitorGain(true, 200), 1);
  assert.equal(monitorGain(true, -20), 0);
  assert.equal(monitorGain(false, 50), 0);
  assert.equal(monitorGain('yes', 50), 0, 'truthy junk never enables monitoring');
  assert.equal(monitorGain(1, 50), 0);
  assert.equal(monitorGain(undefined, 50), 0);
});

test('monitoredVolume: monitoring scales the saved volume; off restores it exactly', () => {
  assert.equal(monitoredVolume(0.8, false, 50), 0.8);
  assert.equal(monitoredVolume(0.8, true, 50), 0.4);
  assert.equal(monitoredVolume(0.8, true, 0), 0);
  assert.equal(monitoredVolume(0.8, true, 100), 0.8);
  assert.equal(monitoredVolume(2, true, 100), 1, 'base clamped to 1');
  assert.equal(monitoredVolume(-1, false, 50), 0, 'base clamped to 0');
  assert.equal(monitoredVolume(NaN, false, 50), 0.8, 'missing setting falls back to the app default');
  assert.equal(monitoredVolume(undefined, true, 50), 0.4);
});

test('formatOffsetMs, monitorLabel, positionText: honest display wording', () => {
  assert.equal(formatOffsetMs(0), '0 ms');
  assert.equal(formatOffsetMs(40), '+40 ms');
  assert.equal(formatOffsetMs(-40), '-40 ms');
  assert.equal(formatOffsetMs(9999), '+500 ms');
  assert.equal(monitorLabel(false, 80), STRINGS.monitorOff);
  assert.equal(monitorLabel(true, 80), `${STRINGS.monitorOn} · 80%`);
  assert.equal(monitorLabel('yes', 80), STRINGS.monitorOff);
  assert.equal(positionText(null, 0), STRINGS.positionStopped);
  assert.equal(positionText({}, 0), STRINGS.positionStopped);
  assert.equal(positionText({ t: 12.34 }, 100), 'Playhead: 12.2 s (offset +100 ms).');
  assert.equal(positionText({ t: 12.34 }, 0), 'Playhead: 12.3 s (offset 0 ms).');
});

test('every player-facing string is present and non-empty', () => {
  for (const [k, v] of Object.entries(STRINGS)) {
    assert.equal(typeof v, 'string', k);
    assert.ok(v.length > 0, k);
  }
});

test('HONESTY: the hardware notes state that behavior is unverified on this device', () => {
  for (const key of ['sinkSelected', 'latencyNote', 'monitorNote']) {
    assert.match(STRINGS[key], /unverified/i, `${key} must say hardware behavior is unverified`);
  }
  assert.match(STRINGS.monitorNote, /no separate monitor output/i);
  assert.match(STRINGS.latencyNote, /never changes audio timing/i);
  assert.match(STRINGS.visitNote, /not saved/i);
});

test('INVARIANT: every injected CSS selector is scoped under .block.perform', () => {
  const selectors = AUDIOSETUP_CSS.split('\n')
    .map((l) => l.trim())
    .filter((l) => l.includes('{'))
    .map((l) => l.slice(0, l.indexOf('{')).trim());
  assert.ok(selectors.length >= 4, 'expected several rules');
  for (const sel of selectors) {
    assert.ok(sel.startsWith('.block.perform'), `unscoped selector: ${sel}`);
  }
});
