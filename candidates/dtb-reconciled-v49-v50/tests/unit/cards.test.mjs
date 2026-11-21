import test from 'node:test';
import assert from 'node:assert/strict';
import { CARDS, ownedCards } from '../../js/core/cards.js';
import { CLAIMS } from '../../js/content/sources.js';
import { stepDef } from '../../js/content/lessons.js';
import { newWorkspace } from '../../js/core/workspace.js';
import { withDubDone } from '../../js/core/dub.js';
import { validateEnvelope } from '../../js/core/schema.js';

const sentences = (t) => t.split(/(?<=[.!?])\s+/).filter(Boolean).length;
const doneSteps = (ws, refs) => ({ ...ws, progress: { ...ws.progress, steps: [...ws.progress.steps, ...refs.map((ref) => ({ ref, done: true }))] } });

test('five cards, each sourced, short, with a playable demo; lesson cards are the very ones the lessons show', () => {
  assert.equal(new Set(CARDS.map((c) => c.id)).size, 5);
  for (const c of CARDS) {
    assert.equal(c.block.type, 'card', c.id);
    assert.ok(c.block.claims.length && c.block.claims.every((id) => CLAIMS[id]), `${c.id} cites known sources`);
    assert.ok(c.block.demo && c.block.demo.patterns.some((p) => p.events.length), `${c.id} has a demo`);
    assert.doesNotThrow(() => validateEnvelope({ ...newWorkspace(), creations: [c.block.demo] }), `${c.id} demo is a valid creation`);
  }
  assert.equal(CARDS[0].block, stepDef('block/start').blocks.find((b) => b.type === 'card'), 'no copy of lesson text');
  const dub = CARDS.find((c) => c.id === 'dub').block;
  assert.ok(sentences(dub.text) >= 2 && sentences(dub.text) <= 4, 'the new card is 2–4 sentences');
  assert.match(dub.text, /King Tubby/);
  assert.match(dub.text, /among many/, 'no single-inventor claim');
  assert.match(CLAIMS.K2.text + CLAIMS.K3.text, /King Tubby/, 'the person named is in its sources');
});

test('cards are earned from progress only, so they come back with a Save Code', () => {
  let ws = newWorkspace();
  assert.deepEqual(ownedCards(ws), []);
  ws = doneSteps(ws, ['block/start', 'block/backbeat', 'block/variation']);
  assert.deepEqual(ownedCards(ws), [], 'the Bronx stop is not finished yet');
  ws = doneSteps(ws, ['block/soundtrack', 'studio/tr808']);
  assert.deepEqual(ownedCards(ws), ['break', 'machines']);
  ws = withDubDone(ws);
  assert.deepEqual(ownedCards(JSON.parse(JSON.stringify(ws))), ['break', 'machines', 'dub']);
  assert.deepEqual(Object.keys(ws.ext), ['dub'], 'collecting stores nothing new');
});

test('save isolation: each new ext key is read on its own, so one damaged key never breaks the others or the save', async () => {
  const { todayExt } = await import('../../js/core/today.js');
  const { currentSkin } = await import('../../js/core/look.js');
  const { cleanDone } = await import('../../js/studio/missions.js');
  const { cleanEars } = await import('../../js/studio/ears.js');
  const { dubDone } = await import('../../js/core/dub.js');
  const good = { today: { last: '2026-11-21', total: 3 }, mix: { done: ['hats'], ears: { pan: { best: 4, step: 1 } } }, dub: { done: true } };
  const bads = ['x', null, 7, [], { last: 5 }];
  for (const key of Object.keys(good)) {
    for (const bad of bads) {
      const ws = { ...newWorkspace(), ext: { ...good, [key]: bad } };
      assert.doesNotThrow(() => validateEnvelope(ws), `${key}=${JSON.stringify(bad)} is still a loadable v1 save`);
      const mix = ws.ext.mix && typeof ws.ext.mix === 'object' ? ws.ext.mix : {};
      if (key !== 'today') assert.deepEqual(todayExt(ws), good.today);
      if (key !== 'mix') { assert.deepEqual(cleanDone(mix.done), ['hats']); assert.deepEqual(cleanEars(mix.ears), good.mix.ears); }
      if (key !== 'dub') assert.equal(dubDone(ws), true);
      assert.doesNotThrow(() => { todayExt(ws); cleanDone(mix.done); cleanEars(mix.ears); dubDone(ws); ownedCards(ws); currentSkin(ws); });
    }
  }
});
