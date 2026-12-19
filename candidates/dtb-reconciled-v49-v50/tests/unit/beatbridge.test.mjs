// Beat bridge (L part 5): fail-closed readiness, the bridged copy (original untouched,
// save-compatible), and the dialog's pure helpers.
import test from 'node:test';
import assert from 'node:assert/strict';
import { bridgeReadiness, bridgePreview, bridgeBeat, BRIDGE_ROLE, BRIDGE_REPEATS, BRIDGE_EXT_VERSION } from '../../js/core/beatbridge.js';
import { buildCreation } from '../../js/core/build.js';
import { validateCreation } from '../../js/core/schema.js';
import { LIMITS } from '../../js/core/limits.js';
import { STRINGS, reasonText, machineBeat, previewText } from '../../js/ui/beatbridge.js';

const BEAT = () => buildCreation({ tempo: 96, lanes: { kick: [1, 9], snare: [5, 13] } }, { seed: 'bridge-beat' });
const EMPTY = () => buildCreation({ tempo: 96, lanes: {} }, { seed: 'bridge-empty' });

test('bridgeReadiness: fail-closed codes for every refusal', () => {
  assert.deepEqual(bridgeReadiness(null), { ok: false, code: 'no-beat' });
  assert.deepEqual(bridgeReadiness(undefined), { ok: false, code: 'no-beat' });
  assert.deepEqual(bridgeReadiness(42), { ok: false, code: 'no-beat' });
  assert.deepEqual(bridgeReadiness(EMPTY()), { ok: false, code: 'empty-beat' });
  const noMain = BEAT();
  noMain.main = 'p_missing';
  assert.deepEqual(bridgeReadiness(noMain), { ok: false, code: 'no-pattern' });
  assert.deepEqual(bridgeReadiness(BEAT()), { ok: true, code: null });
});

test('bridgeReadiness: section count and arrangement length limits are respected', () => {
  const many = BEAT();
  many.sections = Array.from({ length: LIMITS.maxSections }, (_, i) => ({ id: `s_fill${i}`, pattern: many.main, repeats: 1, role: 'verse' }));
  assert.deepEqual(bridgeReadiness(many), { ok: false, code: 'too-many-sections' });

  // 4-bar main pattern (1536 ticks); 32 plays already fill the 49152-tick arrangement.
  const long = buildCreation({ tempo: 96, bars: 4, lanes: { kick: [1] } }, { seed: 'bridge-long' });
  long.sections = [
    { id: 's_long1', pattern: long.main, repeats: 16, role: 'verse' },
    { id: 's_long2', pattern: long.main, repeats: 16, role: 'chorus' },
  ];
  assert.deepEqual(bridgeReadiness(long), { ok: false, code: 'too-long' });
});

test('bridgePreview: describes the one-section wrap without creating anything', () => {
  const p = bridgePreview(BEAT());
  assert.equal(p.ok, true);
  assert.equal(p.role, BRIDGE_ROLE);
  assert.equal(p.roleLabel, 'Verse');
  assert.equal(p.repeats, BRIDGE_REPEATS);
  assert.equal(p.patternBars, 1);
  assert.equal(p.bars, 2);
  assert.deepEqual(bridgePreview(EMPTY()), { ok: false, code: 'empty-beat' });
  assert.deepEqual(bridgePreview(null), { ok: false, code: 'no-beat' });
});

test('bridgeBeat: makes a NEW save-compatible copy; the original beat is untouched', () => {
  const beat = BEAT();
  const before = JSON.stringify(beat);
  const r = bridgeBeat(beat, { existingNames: [] });
  assert.equal(r.ok, true);
  assert.equal(JSON.stringify(beat), before, 'original creation is never mutated');

  const copy = r.creation;
  assert.notEqual(copy.id, beat.id);
  assert.equal(copy.origin.kind, 'remix');
  assert.equal(copy.origin.from, beat.id);
  assert.equal(copy.sections.length, beat.sections.length + 1);
  const sec = copy.sections[copy.sections.length - 1];
  assert.equal(sec.id, r.sectionId);
  assert.equal(sec.role, 'verse');
  assert.equal(sec.repeats, 2);
  assert.equal(sec.pattern, copy.main, 'the section wraps the beat’s main pattern');
  assert.deepEqual(copy.ext.bridge, { v: BRIDGE_EXT_VERSION, from: 'machine', source: beat.id });
  // The beat itself (patterns, tracks, tempo) is carried over unchanged.
  assert.deepEqual(copy.patterns, beat.patterns);
  assert.deepEqual(copy.tracks, beat.tracks);
  assert.equal(copy.tempo, beat.tempo);

  // Save/export compatibility: the copy passes the same schema validation as any creation.
  validateCreation(copy);

  // The progression preview matches the copy's real arrangement stages.
  assert.equal(r.stages.length, 1);
  assert.equal(r.stages[0].roleLabel, 'Verse');
  assert.equal(r.stages[0].bars, 2);
  assert.equal(r.stages[0].repeats, 2);
});

test('bridgeBeat: fails closed and produces nothing when the beat cannot be bridged', () => {
  for (const [c, code] of [[null, 'no-beat'], [EMPTY(), 'empty-beat']]) {
    const r = bridgeBeat(c, { existingNames: [] });
    assert.equal(r.ok, false);
    assert.equal(r.code, code);
    assert.equal(r.creation, undefined);
  }
  const many = BEAT();
  many.sections = Array.from({ length: LIMITS.maxSections }, (_, i) => ({ id: `s_fill${i}`, pattern: many.main, repeats: 1, role: 'verse' }));
  assert.deepEqual(bridgeBeat(many, { existingNames: [] }), { ok: false, code: 'too-many-sections' });
});

test('reasonText: every readiness code has honest wording; unknown codes fail closed', () => {
  assert.equal(reasonText('no-beat'), STRINGS.reasonNoBeat);
  assert.equal(reasonText('no-pattern'), STRINGS.reasonNoPattern);
  assert.equal(reasonText('empty-beat'), STRINGS.reasonEmptyBeat);
  assert.equal(reasonText('too-many-sections'), STRINGS.reasonTooManySections);
  assert.equal(reasonText('too-long'), STRINGS.reasonTooLong);
  assert.equal(reasonText('model-error'), STRINGS.reasonModelError);
  assert.equal(reasonText('something-else'), STRINGS.reasonModelError);
  assert.equal(reasonText(undefined), STRINGS.reasonModelError);
});

test('machineBeat: resolves the machine pointer the same way the machine view does', () => {
  const beat = BEAT();
  const ws = { creations: [beat], ext: { machine: { creation: beat.id } } };
  assert.equal(machineBeat(ws).id, beat.id);
  assert.equal(machineBeat({ creations: [beat], ext: { machine: { creation: 'c_gone' } } }), null);
  assert.equal(machineBeat({ creations: [beat], ext: { machine: {} } }), null);
  assert.equal(machineBeat({ creations: [beat] }), null);
  assert.equal(machineBeat(null), null);
  assert.equal(machineBeat({ creations: [beat], ext: { machine: { creation: 42 } } }), null);
});

test('previewText: wording for the dialog preview, empty on refusal', () => {
  const p = bridgePreview(BEAT());
  assert.equal(previewText(p), `${STRINGS.previewLine}Verse, played 2 times (2 bars).`);
  assert.equal(previewText({ ok: false, code: 'empty-beat' }), '');
  assert.equal(previewText(null), '');
});

test('every player-facing string is present and non-empty', () => {
  for (const [k, v] of Object.entries(STRINGS)) {
    assert.equal(typeof v, 'string', k);
    assert.ok(v.length > 0, k);
  }
});
