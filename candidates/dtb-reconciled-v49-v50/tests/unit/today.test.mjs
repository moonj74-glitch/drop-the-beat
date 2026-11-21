import test from 'node:test';
import assert from 'node:assert/strict';
import { TODAY_PROMPTS, dayKey, promptFor, todayExt, madeToday, withTodayMade } from '../../js/core/today.js';
import { buildCreation } from '../../js/core/build.js';
import { newWorkspace } from '../../js/core/workspace.js';
import { validateEnvelope } from '../../js/core/schema.js';

const beat = (spec) => buildCreation({ tempo: 100, ...spec }, { seed: 'today-test' });
const B = [[1, 36], [5, 38], [9, 41], [13, 43]];
// One made-up beat per prompt that meets it.
const MEETS = {
  three: beat({ lanes: { kick: [1, 9], snare: [5, 13] }, bass: [[1, 36]] }),
  swing90: beat({ tempo: 90, swing: 60, lanes: { kick: [1], hatC: [2] } }),
  nokick: beat({ lanes: { snare: [5, 13], hatC: [1, 3, 5, 7] } }),
  bassleads: beat({ lanes: { kick: [1, 9] }, bass: [...B, [3, 36], [11, 38]] }),
  fastlight: beat({ tempo: 140, lanes: { kick: [1, 9], snare: [5, 13] } }),
  slowjam: beat({ tempo: 70, lanes: { kick: [1], clap: [5] } }),
  hats16: beat({ lanes: { hatC: Array.from({ length: 16 }, (_, i) => i + 1) } }),
  claveday: beat({ sounds: { perc: 'dtb.clave.v1' }, lanes: { kick: [1], perc: [1, 4, 7] } }),
  cowbass: beat({ sounds: { perc: 'dtb.cowbell.v1' }, lanes: { perc: [1, 5] }, bass: [[1, 36], [9, 38]] }),
  fronthalf: beat({ lanes: { kick: [1, 4], snare: [5], hatC: [2, 8] } }),
  between: beat({ lanes: { hatC: [2, 4, 6, 8] } }),
  clapback: beat({ lanes: { kick: [1], clap: [5, 13] } }),
  seven: beat({ lanes: { kick: [1, 9], snare: [5, 13], hatC: [3, 7, 11] }, bass: [[1, 36]] }),
  openup: beat({ lanes: { kick: [1], hatO: [3, 7, 11] } }),
};

test('every prompt can be met on the machine, and an empty beat meets none', () => {
  assert.equal(new Set(TODAY_PROMPTS.map((p) => p.id)).size, TODAY_PROMPTS.length);
  assert.deepEqual(Object.keys(MEETS).sort(), TODAY_PROMPTS.map((p) => p.id).sort());
  const empty = beat({});
  for (const p of TODAY_PROMPTS) {
    assert.equal(p.check(MEETS[p.id]), true, `${p.id} can be met`);
    assert.equal(p.check(empty), false, `${p.id} is not met by an empty beat`);
  }
});

test('the prompt comes from the local date: same day same prompt, every prompt before any repeat', () => {
  assert.equal(dayKey(new Date(2026, 10, 21, 23, 59)), '2026-11-21');
  assert.equal(dayKey(new Date(2027, 0, 1, 0, 1)), '2027-01-01');
  assert.equal(promptFor('2026-11-21'), promptFor('2026-11-21'));
  const run = [];
  for (let i = 0; i < TODAY_PROMPTS.length; i++) run.push(promptFor(dayKey(new Date(2026, 10, 21 + i))).id);
  assert.equal(new Set(run).size, TODAY_PROMPTS.length, 'two weeks, no repeats');
  assert.ok(TODAY_PROMPTS.includes(promptFor('rubbish')), 'a bad key still gives a prompt');
});

test('making it is recorded once a day; there is no streak to lose; bad data reads as never made', () => {
  let ws = newWorkspace();
  assert.deepEqual(todayExt(ws), { last: null, total: 0 });
  ws = withTodayMade(ws, '2026-11-21');
  assert.equal(withTodayMade(ws, '2026-11-21'), ws, 'twice in one day changes nothing');
  assert.equal(madeToday(ws, '2026-11-21'), true);
  assert.equal(madeToday(ws, '2026-11-22'), false);
  ws = withTodayMade(ws, '2026-12-25'); // a month skipped costs nothing
  assert.deepEqual(todayExt(ws), { last: '2026-12-25', total: 2 });
  assert.doesNotThrow(() => validateEnvelope(ws), 'still a valid v1 save');
  for (const bad of ['x', [], { last: 5, total: -1 }, { last: '2026-13-99x', total: 1.5 }]) {
    assert.deepEqual(todayExt({ ...ws, ext: { today: bad } }), { last: null, total: 0 });
  }
});
