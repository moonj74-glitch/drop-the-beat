import test from 'node:test';
import assert from 'node:assert/strict';
import { hpfOf, withHpf, HPF_CHOICES } from '../../js/core/hpf.js';
import { buildCreation } from '../../js/core/build.js';
import { validateCreation } from '../../js/core/schema.js';
import { buildTimeline } from '../../js/core/timeline.js';

const song = () => ({ ...buildCreation({ tempo: 100, lanes: { kick: [1, 9] } }, { seed: 'hpf' }), ext: { studio: { v: 1, mood: 'chill', form: 'short' }, other: { keep: true } } });

test('low cut: set, change and clear one track, keeping song tags and unknown ext data', () => {
  const c = song();
  assert.equal(hpfOf(c, 'bass'), 0, 'off by default');
  const a = withHpf(c, 'bass', 80);
  assert.equal(hpfOf(a, 'bass'), 80);
  assert.equal(hpfOf(a, 'kick'), 0, 'only that track');
  assert.deepEqual(a.ext.studio, { v: 1, mood: 'chill', form: 'short', hpf: { bass: 80 } });
  assert.deepEqual(a.ext.other, { keep: true });
  assert.doesNotThrow(() => validateCreation(a), 'still schema v1');
  const b = withHpf(withHpf(a, 'kick', 40), 'bass', 0);
  assert.deepEqual(b.ext.studio.hpf, { kick: 40 });
  assert.deepEqual(withHpf(b, 'kick', 0).ext.studio, { v: 1, mood: 'chill', form: 'short' }, 'clearing the last one leaves no trace');
  assert.equal(withHpf(c, 'bass', 0), c, 'no change, same object');
  assert.deepEqual(HPF_CHOICES, [40, 80, 120]);
});

test('low cut: anything that is not a listed choice on a known track never reaches audio', () => {
  for (const bad of [60, 0, -80, 1e9, NaN, Infinity, '80', null, [80], { hz: 80 }]) {
    assert.equal(hpfOf({ ext: { studio: { hpf: { bass: bad } } } }, 'bass'), 0, String(bad));
    assert.equal(hpfOf(withHpf(song(), 'bass', bad), 'bass'), 0, `set ${String(bad)}`);
  }
  for (const ext of [undefined, null, 5, [], { studio: [] }, { studio: { hpf: [80] } }, { studio: { hpf: 'x' } }]) assert.equal(hpfOf({ ext }, 'bass'), 0);
  assert.equal(hpfOf({ ext: { studio: { hpf: { nope: 80 } } } }, 'nope'), 0, 'unknown track');
  assert.equal(hpfOf({ ext: { studio: { hpf: Object.create({ bass: 80 }) } } }, 'bass'), 0, 'inherited keys ignored');
  assert.equal(withHpf(song(), 'nope', 80).ext.studio.hpf, undefined);
});

test('the timeline carries the cut on that track only; none without settings or with Compare (bypass)', () => {
  const c = { ...buildCreation({ tempo: 100, lanes: { kick: [1, 9], hatC: [3, 7] }, bass: [[1, 36]] }, { seed: 'hpf/tl' }), ext: { studio: { v: 1 } } };
  const before = buildTimeline(c, { loops: 1 });
  assert.equal(before.events.some((e) => 'hpf' in e), false);
  const cut = buildTimeline(withHpf(c, 'bass', 120), { loops: 1 });
  assert.deepEqual(cut.events.filter((e) => e.hpf).map((e) => [e.track, e.hpf]), [['bass', 120]]);
  assert.deepEqual(cut.events.map(({ hpf, ...e }) => e), before.events, 'nothing else changes');
  assert.deepEqual(buildTimeline(withHpf(c, 'bass', 120), { loops: 1, bypass: true }), before);
  assert.deepEqual(buildTimeline({ ...c, ext: { studio: { hpf: { bass: 60, kick: NaN } } } }, { loops: 1 }), before, 'invalid settings are ignored');
});
