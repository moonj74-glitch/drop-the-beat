import test from 'node:test';
import assert from 'node:assert/strict';
import { buildCreation } from '../../js/core/build.js';
import { buildTimeline, heardTick } from '../../js/core/timeline.js';
import { SIXTEENTH } from '../../js/core/constants.js';

const shuffle = (swing) => buildTimeline(buildCreation({ tempo: 96, swing, lanes: { hatC: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16] } }, { seed: 'ph' }));
const stepAt = (tl, sec) => Math.floor(heardTick(tl, sec) / SIXTEENTH) % 16;

test('playhead: with swing every step lights exactly when its hat sounds, never before', () => {
  const tl = shuffle(66);
  const hats = tl.events.filter((e) => e.track === 'hatC');
  assert.equal(hats.length, 16);
  hats.forEach((e, i) => {
    assert.equal(stepAt(tl, e.t + 1e-6), i, `step ${i + 1} is lit as its hat sounds`);
    if (i > 0) assert.equal(stepAt(tl, e.t - 1e-4), i - 1, `step ${i + 1} is not lit before its hat`);
  });
  const lastEnd = tl.musicEnd - 1e-4;
  assert.equal(stepAt(tl, lastEnd), 15, 'the loop ends on step 16');
});

test('playhead: with no swing the heard tick is the clock tick', () => {
  const tl = shuffle(50);
  for (const sec of [0, 0.07, 0.16, 0.5, 1.234]) assert.equal(heardTick(tl, sec), sec / tl.secPerTick);
});
