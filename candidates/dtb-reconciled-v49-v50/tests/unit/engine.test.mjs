// The engine starts once per Play: a second Play, a Stop or a Pause that comes while the
// audio device is still waking up wins, and no scheduler timer is left running.
import test from 'node:test';
import assert from 'node:assert/strict';

const wake = [];
const node = () => ({ connect() {}, disconnect() {}, gain: { value: 1, setTargetAtTime() {}, setValueAtTime() {}, linearRampToValueAtTime() {}, cancelScheduledValues() {} }, pan: { value: 0 } });
class FakeCtx {
  constructor() { this.state = 'suspended'; this.currentTime = 1; this.sampleRate = 44100; this.destination = {}; }
  resume() { return new Promise((r) => wake.push(() => { this.state = 'running'; r(); })); }
  createGain() { return node(); } createWaveShaper() { return node(); } createStereoPanner() { return node(); } createDynamicsCompressor() { return node(); }
  createBuffer() { return {}; } createBufferSource() { return { connect() {}, start() {} }; }
}
globalThis.window = { AudioContext: FakeCtx };
const { AudioEngine } = await import('../../js/audio/engine.js');
const source = { id: 'x', loop: true, build: () => ({ events: [], musicEnd: 2, end: 2, bars: [{ t: 0, index: 0 }] }) };
const wakeAll = () => { while (wake.length) wake.shift()(); };

test('two quick Plays start one scheduler; Stop clears it', async () => {
  const e = new AudioEngine();
  const p1 = e.play(source);
  const p2 = e.play(source);
  wakeAll();
  assert.deepEqual([await p1, await p2], [false, true]);
  assert.equal(e.state, 'playing');
  const timer = e.timer;
  e.stop();
  assert.equal(e.timer, null);
  clearInterval(timer);
});

test('Stop or Pause while the audio wakes up is kept', async () => {
  const e = new AudioEngine();
  const p = e.play(source);
  e.pause('background');
  wakeAll();
  assert.equal(await p, false);
  assert.equal(e.state, 'paused');
  const e2 = new AudioEngine(); // a fresh, still-asleep audio device
  const q = e2.play(source);
  e2.stop();
  wakeAll();
  assert.equal(await q, false);
  assert.equal(e2.state, 'idle');
  assert.equal(e2.timer, null);
});

test('a replaced grid stops following the playhead; one not yet on the page keeps it', async () => {
  const { engine } = await import('../../js/audio/engine.js');
  const { onPlayheadWhile } = await import('../../js/ui/player.js');
  const later = { isConnected: false };
  const el = { isConnected: true };
  let laterCalls = 0;
  let calls = 0;
  onPlayheadWhile(later, () => { laterCalls++; });
  const off = onPlayheadWhile(el, () => { calls++; });
  engine._emit(); // while stopped, every playhead hears "no position"
  el.isConnected = false;
  engine._emit();
  el.isConnected = true;
  engine._emit();
  assert.equal(calls, 1, 'gone after it left the page');
  assert.equal(laterCalls, 3, 'not yet shown is not the same as replaced');
  off();
});

test('at a loop boundary the playhead stays on the loop still sounding, not the next one', async () => {
  const e = new AudioEngine();
  const p = e.play(source);
  wakeAll();
  await p;
  clearInterval(e.timer); // drive the scheduler by hand
  const start = e.cycleStart;
  e.ctx.currentTime = start + 2 - 0.1; // inside the lookahead: the next loop gets scheduled
  e._tick();
  assert.equal(e.cycle, 1, 'next loop scheduled ahead');
  const pos = e.position();
  assert.ok(Math.abs(pos.t - 1.9) < 1e-9, `still 1.9 s into the first loop, got ${pos.t}`);
  assert.equal(pos.timeline.musicEnd, 2);
  assert.deepEqual([pos.waiting, pos.cycle, pos.bar.index], [true, 1, 0], 'waiting, cycle and bar unchanged for pause and the deck cue');
  e.ctx.currentTime = start + 2 + 0.05;
  assert.ok(Math.abs(e.position().t - 0.05) < 1e-9, 'then the new loop');
  e.stop();
});
