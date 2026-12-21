// The crowd's reading of a beat: features, energy and change notes (pure).
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildCreation } from '../../js/core/build.js';
import { readGroove, describeChange, nextIdea, applyIdea } from '../../js/core/vibe.js';

const beat = (lanes, extra = {}) => buildCreation({ lanes, ...extra }, { seed: 'vibe-test' });

test('an empty beat has no energy and a waiting crowd', () => {
  const r = readGroove(beat({}));
  assert.equal(r.energy, 0);
  assert.match(r.mood, /waiting/);
  assert.deepEqual(r.list, []);
});

test('the starter groove reads as pulse, backbeat, driving hats and syncopation', () => {
  const r = readGroove(beat({ kick: [1, 9, 11], snare: [5, 13], hatC: [1, 3, 5, 7, 9, 11, 13, 15] }));
  for (const id of ['pulse', 'backbeat', 'drive', 'synco']) assert.ok(r.features[id], id);
  assert.ok(!r.features.four);
  assert.ok(r.energy >= 50 && r.energy <= 75, String(r.energy));
});

test('adding a backbeat is named, with the reason; taking it away is noticed', () => {
  const before = readGroove(beat({ kick: [1, 9] }));
  const after = readGroove(beat({ kick: [1, 9], clap: [5, 13] }));
  assert.ok(after.energy > before.energy);
  assert.match(describeChange(before, after), /backbeat.*clap along/i);
  assert.match(describeChange(after, before), /took away a backbeat/);
});

test('every lane on every step is noise, not maximum energy', () => {
  const all = Array.from({ length: 16 }, (_, i) => i + 1);
  const r = readGroove(beat({ kick: all, snare: all, clap: all, hatC: all, hatO: all, perc: all }));
  assert.ok(r.energy < 75, String(r.energy));
});

test('swing counts only with hats to swing, and next ideas follow what is missing', () => {
  const swung = readGroove(beat({ kick: [1, 9], hatC: [1, 2, 3, 5, 7] }, { swing: 62 }));
  assert.ok(swung.features.swing);
  // changed in DTBv64: swing moves only in-between steps, so odd-step hats alone give it nothing to swing
  assert.ok(!readGroove(beat({ kick: [1, 9], hatC: [1, 3, 5, 7] }, { swing: 62 })).features.swing);
  assert.ok(!readGroove(beat({ kick: [1, 9] }, { swing: 62 })).features.swing);
  assert.match(nextIdea(readGroove(beat({}))), /kick on step 1/);
  assert.match(nextIdea(readGroove(beat({ kick: [1, 9] }))), /steps 5 and 13/);
});

test('an edit that changes nothing the crowd hears says so only by count', () => {
  const a = readGroove(beat({ kick: [1, 9], snare: [5, 13] }));
  assert.equal(describeChange(a, a), null);
  const more = readGroove(beat({ kick: [1, 9], snare: [5, 13, 16] }));
  assert.ok(typeof describeChange(a, more) === 'string');
});

test('show reactions rise with energy and never praise an empty beat', async () => {
  const { showReaction } = await import('../../js/core/vibe.js');
  assert.equal(showReaction(readGroove(beat({}))).tier, 0);
  const tiers = [beat({ hatC: [1] }), beat({ kick: [1, 9], snare: [5, 13] }), beat({ kick: [1, 9, 11], snare: [5, 13], hatC: [1, 3, 5, 7, 9, 11, 13, 15] })]
    .map((c) => showReaction(readGroove(c)).tier);
  assert.ok(tiers[0] <= tiers[1] && tiers[1] <= tiers[2], tiers.join(','));
  assert.ok(tiers[0] >= 1);
});

test('"Show me" adds exactly the next idea, as missing hits only', async () => {
  const { applyIdea, ideaId } = await import('../../js/core/vibe.js');
  let c = beat({});
  const seen = [];
  for (let i = 0; i < 12; i++) {
    const r = readGroove(c);
    const id = ideaId(r);
    if (!id) break;
    seen.push(id);
    const next = applyIdea(c, id);
    assert.notEqual(next, c, `${id} changed something`);
    assert.ok(readGroove(next).features[id], `${id} now heard`);
    c = next;
  }
  assert.deepEqual(seen, ['pulse', 'backbeat', 'drive', 'synco', 'bassLock', 'four', 'offhats', 'swing', 'perc']);
  assert.equal(ideaId(readGroove(c)), null);
  assert.equal(applyIdea(c), c, 'nothing left to add');
});

test('Show me for swing adds in-between hats only when there are none, then sets 62%', () => {
  const c = beat({ kick: [1, 9, 11], snare: [5, 13], hatC: [1, 3, 5, 7, 9, 11, 13, 15] });
  const out = applyIdea(c, 'swing');
  const hats = out.patterns[0].events.filter((e) => e.track === 'hatC').map((e) => e.on / 24 + 1).sort((a, b) => a - b);
  assert.deepEqual(hats, Array.from({ length: 16 }, (_, i) => i + 1));
  assert.equal(out.swing, 62);
  assert.ok(readGroove(out).features.swing);
  const already = beat({ kick: [1, 9], hatC: [1, 2, 3] });
  const kept = applyIdea(already, 'swing');
  assert.equal(kept.patterns[0].events.length, already.patterns[0].events.length, 'nothing added when a hit is already on an in-between step');
  assert.equal(kept.swing, 62);
});
