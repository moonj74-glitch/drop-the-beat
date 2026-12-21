import test from 'node:test';
import assert from 'node:assert/strict';
import { BARS, PARTS, fullPlan, cleanPlan, dubCreation, dubGoals, dubReady, dubDone, withDubDone } from '../../js/core/dub.js';
import { CLAIMS } from '../../js/content/sources.js';
import { LESSONS, STOPS, TOTAL_STEPS } from '../../js/content/curriculum.js';
import { newWorkspace } from '../../js/core/workspace.js';
import { validateEnvelope } from '../../js/core/schema.js';

const set = (plan, row, bar, on) => ({ ...plan, [row]: plan[row].map((v, i) => (i === bar ? on : v)) });
const notes = (c, sec, track) => c.patterns.find((p) => p.id === c.sections[sec].pattern).events.filter((e) => e.track === track);

test('the full riddim meets no goal; a real dub meets all three', () => {
  assert.equal(dubReady(fullPlan()), false);
  assert.ok(dubGoals(fullPlan()).every((g) => !g.ok), 'arrival never counts');
  let p = fullPlan();
  p = set(set(p, 'skank', 1, false), 'melody', 1, false); // bar 2: drums and bass only
  p = set(p, 'echo', 3, true); // bar 4: echo throw
  assert.deepEqual(dubGoals(p).map((g) => g.ok), [true, true, true], 'skank drops in bar 2 and is back in bar 3');
  assert.equal(dubReady(p), true);
  // dropping a part at the very end only, with nothing coming back, is not a return
  const end = set(set(set(fullPlan(), 'skank', 3, false), 'melody', 3, false), 'echo', 0, true);
  assert.deepEqual(dubGoals(end).map((g) => g.ok), [true, false, true]);
});

test('the dub is a valid 4-bar song: dropped parts are silent, an echo throw repeats the snare quieter', () => {
  let p = set(set(fullPlan(), 'drums', 2, false), 'echo', 2, true);
  p = set(p, 'bass', 0, false);
  const c = dubCreation(p);
  assert.equal(c.sections.length, BARS);
  assert.doesNotThrow(() => validateEnvelope({ ...newWorkspace(), creations: [c] }));
  assert.equal(notes(c, 0, 'bass').length, 0, 'bass out in bar 1');
  assert.ok(notes(c, 1, 'bass').length > 0, 'bass back in bar 2');
  assert.equal(notes(c, 2, 'kick').length, 0, 'drums out in bar 3');
  const throwHits = notes(c, 2, 'snare').sort((a, b) => a.on - b.on);
  assert.equal(throwHits.length, 3);
  assert.ok(throwHits[0].vel > throwHits[1].vel && throwHits[1].vel > throwHits[2].vel, 'each repeat quieter');
  for (const part of PARTS) assert.ok(c.patterns.some((pt) => pt.events.length), part.id);
  assert.deepEqual(cleanPlan({ drums: 'x', bass: [1, 0, 1] }), fullPlan(), 'a bad plan reads as the full riddim');
});

test('the Kingston text is sourced; the 6 lessons, 39 steps and 3 stops are unchanged; saving is one flag', () => {
  for (const id of ['K1', 'K2', 'K3']) {
    const c = CLAIMS[id];
    assert.ok(c && c.sources.length >= 1 && c.status === 'page-verified', id);
    assert.ok(c.text.length < 330, `${id} stays player length`);
    assert.doesNotMatch(c.text, /invent|first ever|the first/i, `${id} makes no single-inventor or first claim`);
  }
  assert.equal(LESSONS.length, 6);
  assert.equal(TOTAL_STEPS, 39);
  assert.deepEqual(STOPS.map((s) => s.id), ['bronx', 'havana', 'chicago']);
  const ws = withDubDone(newWorkspace());
  assert.equal(dubDone(ws), true);
  assert.equal(dubDone(newWorkspace()), false);
  assert.equal(dubDone({ ...ws, ext: { dub: { done: 'yes' } } }), false);
  assert.doesNotThrow(() => validateEnvelope(ws));
});
