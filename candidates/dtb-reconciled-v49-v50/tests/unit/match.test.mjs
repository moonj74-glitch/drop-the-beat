import test from 'node:test';
import assert from 'node:assert/strict';
import { MATCH_ROUNDS, roundById, compareRound, starsFor, cleanBest, roundOpen, totalStars } from '../../js/core/match.js';
import { buildCreation } from '../../js/core/build.js';
import { validateEnvelope } from '../../js/core/schema.js';
import { newWorkspace } from '../../js/core/workspace.js';

const patternOf = (lanes) => buildCreation({ lanes }, { seed: 'x' }).patterns[0];

test('every round is achievable: its own target is an exact match', () => {
  assert.equal(new Set(MATCH_ROUNDS.map((r) => r.id)).size, MATCH_ROUNDS.length, 'round ids are unique');
  for (const r of MATCH_ROUNDS) {
    const cmp = compareRound(r, patternOf(r.lanes));
    assert.ok(cmp.exact, r.id);
    assert.equal(cmp.accuracy, 1, r.id);
    assert.equal(starsFor(cmp, 0), 3, r.id);
  }
});

test('stars: exact with no hints is 3, each shown lane costs one, exact never drops below 1', () => {
  const exact = { exact: true, accuracy: 1 };
  assert.deepEqual([0, 1, 2, 3].map((n) => starsFor(exact, n)), [3, 2, 1, 1]);
  assert.equal(starsFor({ exact: false, accuracy: 0.8 }, 0), 2);
  assert.equal(starsFor({ exact: false, accuracy: 0.6 }, 0), 1);
  assert.equal(starsFor({ exact: false, accuracy: 0.6 }, 1), 0);
  assert.equal(starsFor({ exact: false, accuracy: 0.3 }, 0), 0);
});

test('wrong patterns get lane-specific feedback; other lanes and off-grid hits never help', () => {
  const r = roundById('backbeat'); // kick 1,9 · snare 5,13
  const cmp = compareRound(r, patternOf({ kick: [1, 9, 11], snare: [5], hatC: [1, 3, 5] }));
  assert.equal(cmp.exact, false);
  assert.deepEqual(cmp.lanes.find((l) => l.track === 'kick'), { track: 'kick', inPlace: 2, missing: 0, extra: 1, of: 2 });
  assert.deepEqual(cmp.lanes.find((l) => l.track === 'snare'), { track: 'snare', inPlace: 1, missing: 1, extra: 0, of: 2 });
  const p = patternOf(r.lanes);
  const off = { ...p, events: [...p.events, { track: 'kick', on: 7, gate: 6, vel: 100 }] };
  assert.equal(compareRound(r, off).exact, false);
});

test('saved best stars are cleaned and unlock rounds in order', () => {
  const best = cleanBest({ pulse: 3, backbeat: 0, hats: 4, nope: 2, pickup: 1.5 });
  assert.deepEqual(best, { pulse: 3 });
  assert.deepEqual(cleanBest(null), {});
  assert.deepEqual(cleanBest([3]), {});
  assert.equal(roundOpen('pulse', {}), true);
  assert.equal(roundOpen('backbeat', {}), false);
  assert.equal(roundOpen('backbeat', best), true);
  assert.equal(roundOpen('hats', best), false);
  assert.equal(roundOpen('nope', best), false);
  assert.equal(totalStars({ pulse: 3, backbeat: 2 }), 5);
});

test('a workspace holding Groove Match stars still passes the v1 save validator', () => {
  const ws = newWorkspace();
  const withMatch = { ...ws, ext: { ...(ws.ext || {}), match: { best: { pulse: 3, backbeat: 1 } } } };
  assert.doesNotThrow(() => validateEnvelope(withMatch));
});
