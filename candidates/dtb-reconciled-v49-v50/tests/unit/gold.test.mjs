import test from 'node:test';
import assert from 'node:assert/strict';
import { finishes, withGoldRolls, goldExt, GOLD_BY } from '../../js/core/gold.js';
import { newWorkspace } from '../../js/core/workspace.js';
import { validateEnvelope } from '../../js/core/schema.js';
import { CHALLENGES } from '../../js/core/challenges.js';
import { MATCH_ROUNDS } from '../../js/core/match.js';
const R = MATCH_ROUNDS[0].id;

const never = () => 0.99;
const always = () => 0;
const withMet = (ws, n) => ({ ...ws, ext: { ...(ws.ext || {}), machine: { met: CHALLENGES.slice(0, n).map((c) => c.id) } } });

test('a lucky finish brings the golden record; it is a valid save and counts once', () => {
  const ws = newWorkspace();
  const won = withGoldRolls(ws, withMet(ws, 1), always);
  assert.deepEqual(goldExt(won), { n: 1, found: true });
  assert.doesNotThrow(() => validateEnvelope(won));
  const more = withMet(won, 2);
  assert.equal(withGoldRolls(won, more, always), more, 'found once, never again');
});

test('the tenth finish always brings it; repeats, reloads and unchanged work never count', () => {
  let ws = newWorkspace();
  for (let i = 1; i < GOLD_BY; i++) {
    const next = withGoldRolls(ws, withMet(ws, i), never);
    assert.deepEqual(goldExt(next), { n: i, found: false });
    assert.equal(withGoldRolls(next, { ...next }, always).ext.gold.n, i, 'nothing new finished: no roll');
    ws = next;
  }
  assert.deepEqual(goldExt(withGoldRolls(ws, withMet(ws, GOLD_BY), never)), { n: GOLD_BY, found: true });
});

test('every kind of finish has its own identity; a new Today’s Beat day is new', () => {
  const ws = { ...newWorkspace(), ext: { today: { last: '2026-11-24', total: 2 }, studio: { met: ['wide'] }, mix: { done: ['m1'] }, dub: { done: true }, match: { best: { [R]: 2 } } } };
  assert.deepEqual([...finishes(ws)].sort(), ['dub', `match:${R}`, 'mission:m1', 'session:wide', 'today:2'].sort());
  const nextDay = { ...ws, ext: { ...ws.ext, today: { last: '2026-11-25', total: 3 } } };
  assert.equal(goldExt(withGoldRolls(ws, nextDay, never)).n, 1);
  for (const bad of [{ n: -1 }, { n: 1.5, found: 'yes' }, [], null]) assert.deepEqual(goldExt({ ext: { gold: bad } }), { n: 0, found: false });
});
