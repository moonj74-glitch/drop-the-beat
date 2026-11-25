import test from 'node:test';
import assert from 'node:assert/strict';
import { fullCreation, callCreation, answerCreation, blankCreation, practiceCheck, roundCheck, isVariation, lagosExt, withLagos, CALL, ANSWER } from '../../js/core/lagos.js';
import { finishes } from '../../js/core/gold.js';
import { CLAIMS } from '../../js/content/sources.js';
import { LESSONS, STOPS, TOTAL_STEPS } from '../../js/content/curriculum.js';
import { getPattern } from '../../js/core/model.js';
import { validateCreation, validateEnvelope } from '../../js/core/schema.js';
import { newWorkspace } from '../../js/core/workspace.js';

const main = (c) => getPattern(c, c.main);

test('the target is achievable: rebuilding both layers exactly earns 3 stars; each layer shown costs one', () => {
  for (const c of [fullCreation(), callCreation(), blankCreation('mine')]) assert.doesNotThrow(() => validateCreation(c));
  assert.deepEqual([roundCheck(main(fullCreation()), 0).stars, roundCheck(main(fullCreation()), 1).stars, roundCheck(main(fullCreation()), 2).stars], [3, 2, 1]);
  assert.equal(roundCheck(main(blankCreation('mine')), 0).stars, 0);
  const callOnly = roundCheck(main(callCreation()), 0);
  assert.deepEqual(callOnly.lanes.map((l) => [l.track, l.inPlace, l.missing]), [['perc', CALL.length, 0], ['clap', 0, ANSWER.length]]);
});

test('practice looks only at the answer and never scores', () => {
  const p = practiceCheck(main(fullCreation()));
  assert.equal(p.exact, true, 'the call lane is ignored in practice');
  assert.equal('stars' in p, false);
  assert.equal(practiceCheck(main(callCreation())).exact, false);
});

test('only best stars and done are saved; bad data is ignored', () => {
  const ws = newWorkspace();
  const a = withLagos(ws, { best: 2 });
  assert.deepEqual(lagosExt(a), { best: 2, done: false });
  assert.equal(withLagos(a, { best: 1 }), a, 'a lower score changes nothing');
  const b = withLagos(a, { done: true });
  assert.deepEqual(b.ext.lagos, { best: 2, done: true });
  assert.doesNotThrow(() => validateEnvelope(b));
  for (const bad of [null, [], { best: 9, done: 'yes' }]) assert.deepEqual(lagosExt({ ext: { lagos: bad } }), { best: 0, done: false });
});

test('any variation with a hit counts and is never judged; the original and an empty grid are not variations', () => {
  const full = main(fullCreation());
  assert.equal(isVariation(full), false, 'unchanged');
  assert.equal(isVariation(main(blankCreation('v'))), false, 'nothing to hear');
  assert.equal(isVariation({ ...full, events: full.events.slice(1) }), true, 'one hit taken away');
  assert.equal(isVariation({ ...full, events: [...full.events, { track: 'clap', on: 0, gate: 6, vel: 100 }] }), true, 'one hit added');
  assert.equal(isVariation(main(answerCreation())), true, 'even the answer alone');
});

test('Lagos is sourced, a bonus outside the curriculum, and a golden-record finish', () => {
  for (const id of ['L1', 'L2']) {
    const c = CLAIMS[id];
    assert.ok(c && c.sources.length >= 1 && c.status === 'page-verified', id);
    assert.ok(c.text.length < 330, `${id} stays player length`);
    assert.doesNotMatch(c.text, /first ever|the first|call and response/i, `${id} claims only what its page says`);
  }
  assert.equal(LESSONS.length, 6);
  assert.equal(TOTAL_STEPS, 39);
  assert.deepEqual(STOPS.map((s) => s.id), ['bronx', 'havana', 'chicago']);
  assert.equal(finishes(newWorkspace()).has('lagos'), false);
  assert.equal(finishes({ ...newWorkspace(), ext: { lagos: { best: 3 } } }).has('lagos'), false, 'stars alone are not the finish');
  assert.equal(finishes({ ...newWorkspace(), ext: { lagos: { best: 1, done: true } } }).has('lagos'), true);
});
