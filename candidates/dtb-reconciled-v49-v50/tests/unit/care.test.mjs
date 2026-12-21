import test from 'node:test';
import assert from 'node:assert/strict';
import { tipSeen, withTipSeen, listenClock, BREAK_AFTER_MS } from '../../js/core/care.js';
import { validateEnvelope } from '../../js/core/schema.js';
import { newWorkspace } from '../../js/core/workspace.js';

test('the headphones tip is remembered once, keeps other ext data and is a valid save', () => {
  const ws = { ...newWorkspace(), ext: { dub: { done: true } } };
  assert.equal(tipSeen(ws), false);
  const seen = withTipSeen(ws);
  assert.equal(tipSeen(seen), true);
  assert.deepEqual(seen.ext.dub, { done: true });
  assert.equal(withTipSeen(seen), seen, 'no change, no save');
  assert.doesNotThrow(() => validateEnvelope(seen));
  for (const bad of [null, 'x', { tip: 'yes' }, []]) assert.equal(tipSeen({ ext: { care: bad } }), false);
});

test('the listening clock counts only playing time', () => {
  let t = 0;
  const c = listenClock(() => t);
  c.set(true); t = 1000;
  c.set(true); t = 2000; // a repeat "playing" never restarts the count
  c.set(false); t = 9000; // paused time is not counted
  assert.equal(c.ms(), 2000);
  c.set(true); t = 9000 + BREAK_AFTER_MS;
  assert.equal(c.ms(), 2000 + BREAK_AFTER_MS);
});
