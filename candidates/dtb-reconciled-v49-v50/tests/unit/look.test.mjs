import test from 'node:test';
import assert from 'node:assert/strict';
import { SKINS, ownedSkins, currentSkin, newSkins, withLook } from '../../js/core/look.js';
import { CHALLENGES } from '../../js/core/challenges.js';
import { LESSONS } from '../../js/content/curriculum.js';
import { newWorkspace } from '../../js/core/workspace.js';
import { validateEnvelope } from '../../js/core/schema.js';

const ws0 = () => newWorkspace();
const withExt = (ws, key, val) => ({ ...ws, ext: { ...(ws.ext || {}), [key]: val } });

test('a new player owns only Classic; ids are unique', () => {
  assert.equal(new Set(SKINS.map((s) => s.id)).size, SKINS.length);
  assert.deepEqual(ownedSkins(ws0()), ['classic']);
  assert.equal(currentSkin(ws0()), 'classic');
  assert.deepEqual(newSkins(ws0()), []);
});

test('each skin is earned from saved progress, so it survives export and restore', () => {
  let ws = ws0();
  ws = withExt(ws, 'machine', { met: CHALLENGES.slice(0, 6).map((c) => c.id), bestShow: 80 });
  ws = withExt(ws, 'match', { best: { pulse: 3, backbeat: 3, hats: 3, pickup: 3, house: 3, halftime: 3 } });
  assert.deepEqual(ownedSkins(ws), ['classic', 'neon', 'ocean', 'gold', 'tape']);
  const restored = JSON.parse(JSON.stringify(ws));
  assert.deepEqual(ownedSkins(restored), ownedSkins(ws));
  const all = withExt(ws, 'machine', { met: CHALLENGES.map((c) => c.id) });
  assert.ok(ownedSkins(all).includes('chrome'));
  const block = LESSONS.find((l) => l.id === 'block');
  const done = { ...ws, progress: { ...ws.progress, steps: block.steps.map((s) => ({ ref: `block/${s}`, done: true })) } };
  assert.ok(ownedSkins(done).includes('sunset'), 'finishing Block Party earns Sunset');
});

test('an equipped skin that is not (or no longer) owned falls back to Classic; bad data is ignored', () => {
  const ws = withExt(ws0(), 'machine', { bestShow: 90 });
  assert.equal(currentSkin(withLook(ws, { skin: 'ocean' })), 'ocean');
  assert.equal(currentSkin(withLook(ws, { skin: 'gold' })), 'classic');
  assert.equal(currentSkin(withLook(ws, { skin: 'nope' })), 'classic');
  assert.equal(currentSkin(withExt(ws, 'look', 'broken')), 'classic');
  assert.deepEqual(ownedSkins(withExt(ws0(), 'machine', { bestShow: '99' })), ['classic']);
  assert.deepEqual(ownedSkins(withExt(ws0(), 'machine', { bestShow: 150 })), ['classic'], 'out-of-range show scores never earn a skin');
});

test('each new skin is announced once: seen is kept, merged and cleaned', () => {
  let ws = withExt(ws0(), 'machine', { bestShow: 90 });
  assert.deepEqual(newSkins(ws), ['ocean']);
  ws = withLook(ws, { seen: ['ocean', 'bogus'] });
  assert.deepEqual(newSkins(ws), []);
  assert.deepEqual(ws.ext.look.seen, ['ocean']);
  ws = withLook(ws, { skin: 'ocean' });
  assert.deepEqual(ws.ext.look.seen, ['ocean'], 'choosing a skin keeps the seen list');
  assert.doesNotThrow(() => validateEnvelope(ws), 'still a valid v1 save');
});
