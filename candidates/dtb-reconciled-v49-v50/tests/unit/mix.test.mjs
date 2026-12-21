import test from 'node:test';
import assert from 'node:assert/strict';
import { MISSIONS, missionById, roughMix, judgeMix, cleanDone, db } from '../../js/studio/missions.js';
import { EAR_KINDS, makeQuestion, cleanEars, afterRun } from '../../js/studio/ears.js';
import { setTrack } from '../../js/core/model.js';
import { validateEnvelope } from '../../js/core/schema.js';
import { newWorkspace } from '../../js/core/workspace.js';

// A prepared good mix for each mission: the smallest set of fader moves that fixes the note.
const FIX = {
  bass: (c) => setTrack(c, 'bass', { level: 0.6 }),
  hats: (c) => setTrack(setTrack(c, 'hatC', { level: 0.35 }), 'hatO', { level: 0.4 }),
  wide: (c) => setTrack(setTrack(setTrack(c, 'bass', { pan: 0 }), 'hatC', { pan: -0.4 }), 'hatO', { pan: 0.4 }),
  fight: (c) => setTrack(c, 'kick', { params: { decay: 0.3 } }),
  lead: (c) => setTrack(setTrack(c, 'melody', { level: 0.9 }), 'harmony', { level: 0.6 }),
};
// Another good mix, done differently, for taste-stays-free.
const OTHER = {
  bass: (c) => setTrack(c, 'kick', { level: 0.2 }),
  lead: (c) => setTrack(c, 'harmony', { level: 0.15 }),
};

test('every rough mix fails, a prepared good mix passes, and each line shows its numbers', () => {
  assert.equal(new Set(MISSIONS.map((m) => m.id)).size, MISSIONS.length);
  assert.deepEqual(Object.keys(FIX).sort(), MISSIONS.map((m) => m.id).sort());
  for (const m of MISSIONS) {
    const rough = roughMix(m);
    assert.equal(judgeMix(m, rough).pass, false, `${m.id}: the rough mix arrives broken`);
    const good = judgeMix(m, FIX[m.id](rough));
    assert.equal(good.pass, true, `${m.id}: ${JSON.stringify(good.results)}`);
    assert.ok(good.results.every((r) => typeof r.text === 'string' && r.text.length > 8));
    assert.doesNotThrow(() => validateEnvelope({ ...newWorkspace(), creations: [FIX[m.id](rough)] }), `${m.id}: the mix is a valid creation`);
  }
  for (const [id, f] of Object.entries(OTHER)) assert.equal(judgeMix(missionById(id), f(roughMix(missionById(id)))).pass, true, `${id}: a different good mix also passes`);
});

test('muting or silencing a part is never the fix', () => {
  const hats = missionById('hats');
  const cheat = setTrack(setTrack(roughMix(hats), 'hatC', { mute: true }), 'hatO', { level: 0 });
  const j = judgeMix(hats, cheat);
  assert.equal(j.pass, false);
  assert.match(j.results.at(-1).text, /Closed hat, Open hat/);
  const lead = missionById('lead');
  assert.equal(judgeMix(lead, setTrack(roughMix(lead), 'harmony', { mute: true })).pass, false);
});

test('numbers are honest: dB maths and the bass line reads its real value', () => {
  assert.equal(Math.round(db(0.5, 1) * 10) / 10, -6);
  assert.equal(db(0, 1), -Infinity);
  const j = judgeMix(missionById('bass'), roughMix(missionById('bass')));
  assert.match(j.results[0].text, /Bass vs kick: −17\.5 dB/);
  assert.deepEqual(cleanDone(['bass', 'bass', 'nope', 3]), ['bass']);
  assert.deepEqual(cleanDone('x'), []);
});

test('Golden Ears: questions are well formed, the answer is really in the clips, and difficulty adapts', () => {
  const seq = (vals) => { let i = 0; return () => vals[i++ % vals.length]; };
  for (const k of EAR_KINDS) {
    for (let step = 0; step < k.steps.length; step++) {
      for (const r of [0, 0.5, 0.99]) {
        const q = makeQuestion(k.id, step, seq([r]));
        assert.ok(q.choices.some(([id]) => id === q.answer), `${k.id}: answer is a choice`);
        assert.equal(q.amt, k.steps[step]);
        for (const [, c] of q.clips) assert.doesNotThrow(() => validateEnvelope({ ...newWorkspace(), creations: [c] }));
      }
    }
  }
  const lv = (c, t) => c.tracks.find((x) => x.id === t).level;
  const q = makeQuestion('louder', 0, seq([0.9]));
  assert.equal(q.answer, 'B');
  assert.equal(Math.round(db(lv(q.clips[1][1], 'kick'), lv(q.clips[0][1], 'kick'))), 3, 'B is 3 dB up');
  const p = makeQuestion('part', 2, seq([0]));
  assert.equal(p.answer, 'kick');
  assert.equal(Math.round(db(lv(p.clips[1][1], 'kick'), lv(p.clips[0][1], 'kick')) * 10) / 10, 2.5);
  assert.equal(lv(p.clips[1][1], 'snare'), lv(p.clips[0][1], 'snare'), 'only the answer part changes');
  const pan = makeQuestion('pan', 1, seq([0]));
  assert.equal(pan.answer, 'left');
  assert.equal(pan.clips[0][1].tracks.find((t) => t.id === 'hatC').pan, -0.5);

  let ears = afterRun({}, 'pan', 5);
  assert.deepEqual(ears.pan, { best: 5, step: 1 }, 'a great run makes it harder');
  ears = afterRun(ears, 'pan', 1);
  assert.deepEqual(ears.pan, { best: 5, step: 0 }, 'best is kept; a hard run eases off');
  ears = afterRun(afterRun(afterRun(ears, 'pan', 4), 'pan', 4), 'pan', 4);
  assert.equal(ears.pan.step, 2, 'never past the hardest step');
  assert.deepEqual(cleanEars({ pan: { best: 9, step: -1 }, nope: { best: 1 }, louder: 'x' }), { pan: { best: 0, step: 0 } });
});
