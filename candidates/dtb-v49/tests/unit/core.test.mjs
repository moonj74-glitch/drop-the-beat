import test from 'node:test';
import assert from 'node:assert/strict';
import { parseStrict } from '../../js/core/strict-json.js';
import { validateCreation, validateEnvelope, schemaStatus, ValidationError } from '../../js/core/schema.js';
import * as M from '../../js/core/model.js';
import { buildTimeline, swingDelaySec } from '../../js/core/timeline.js';
import { iou, compareCells, stepsToCells, laneCells, hintFor, CLAVE } from '../../js/core/scoring.js';
import { buildCreation } from '../../js/core/build.js';
import { LIMITS, MAX_PARSE_DEPTH, nodeLimitForBytes } from '../../js/core/limits.js';
import { newWorkspace, putCreation, deleteCreation, putStepRecord, addCreationsFrom, replacementPreview } from '../../js/core/workspace.js';
import { utf8Length } from '../../js/core/strict-json.js';
import { maxSupportedCreation } from '../fixtures/make-fixtures.mjs';
import { chunkText } from '../../js/ui/speech.js';
import { ENV } from '../../js/core/sounds.js';

let seq = 0;
const rnd = (n) => { const b = new Uint8Array(n); for (let i = 0; i < n; i++) b[i] = (seq++ * 131 + i * 17) & 255; return b; };
const lim = { maxChars: 1e6, maxDepth: 20, maxNodes: 1e5, maxStringLength: 4096 };

test('strict JSON: rejects duplicate keys, unsafe keys, non-finite numbers, lone surrogates', () => {
  assert.throws(() => parseStrict('{"a":1,"a":2}', lim), /repeats a key/);
  assert.throws(() => parseStrict('{"__proto__":{"x":1}}', lim), /not allowed/);
  assert.throws(() => parseStrict('{"a":{"constructor":1}}', lim), /not allowed/);
  assert.throws(() => parseStrict('[1e400]', lim), /too large/);
  assert.throws(() => parseStrict('"\\ud800"', lim), /Malformed/);
  assert.throws(() => parseStrict('[1,]', lim));
  const v = parseStrict('{"a":[1,2,{"b":null}]}', lim);
  assert.equal(Object.getPrototypeOf(v), null);
  assert.deepEqual(JSON.parse(JSON.stringify(v)), { a: [1, 2, { b: null }] });
});

test('strict JSON: depth, node and size limits enforced while parsing', () => {
  assert.throws(() => parseStrict('[[[[1]]]]', { ...lim, maxDepth: 3 }), /nested too deeply/);
  assert.throws(() => parseStrict('[1,2,3,4,5]', { ...lim, maxNodes: 4 }), /too many parts/);
  assert.throws(() => parseStrict('[1,2,3]', { ...lim, maxChars: 4 }), /larger than/);
  assert.ok(nodeLimitForBytes(100) >= 51);
});

const simple = () => buildCreation({ tempo: 100, lanes: { kick: [1, 5, 9, 13], snare: [5, 13] }, bass: [[1, 36]] }, { seed: 't/simple' });

test('schema: valid creation passes; references, timing, duplicates and unknown keys are rejected', () => {
  validateCreation(simple());
  const bad = (fn) => { const c = M.clone(simple()); fn(c); return () => validateCreation(c); };
  assert.throws(bad((c) => { c.main = 'p_aaaaaaaaaaaa'; }), ValidationError);
  assert.throws(bad((c) => { c.patterns[0].events[0].on = 384; }), /between/);
  assert.throws(bad((c) => { c.patterns[0].events[0].on = 1.5; }), /whole number/);
  assert.throws(bad((c) => { c.patterns[0].events.push({ ...c.patterns[0].events[0] }); }), /duplicate event/);
  assert.throws(bad((c) => { c.patterns[0].events[0].midi = 40; }), /drum events/);
  assert.throws(bad((c) => { c.surprise = 1; }), /unknown key/);
  assert.throws(bad((c) => { c.patterns[0].meter = { num: 3, den: 5 }; }), /unsupported value/);
  assert.throws(bad((c) => { c.tempo = Infinity; }), /whole number/);
  assert.throws(bad((c) => { c.tracks[0].level = 2; }), /between/);
  assert.throws(bad((c) => { c.sections = [{ id: 's_aaaaaaaa', pattern: 'p_missingxxxxx', repeats: 1, role: 'verse' }]; }), /missing pattern/);
  assert.throws(bad((c) => { c.ext = JSON.parse('{"a":' + '{"a":'.repeat(9) + '1' + '}'.repeat(10)); }), /nested too deeply/);
});

test('schema: workspace references and future schema status', () => {
  const ws = newWorkspace(rnd);
  validateEnvelope(ws);
  const broken = putStepRecord(ws, { ref: 'block/start', done: true, assisted: false, creation: 'c_aaaaaaaaaaaaaaaa' });
  assert.throws(() => validateEnvelope(broken), /missing creation/);
  assert.equal(schemaStatus({ ...ws, schemaVersion: 2 }), 'future');
  assert.equal(schemaStatus({ format: 'other' }), 'invalid');
});

test('limits: the max-supported fixture validates within byte limits; parse depth is derived, not circular', () => {
  const c = maxSupportedCreation();
  validateCreation(c);
  const bytes = utf8Length(JSON.stringify(c));
  assert.ok(bytes * 2 <= LIMITS.maxCreationBytes, `${bytes} × 2 <= ${LIMITS.maxCreationBytes}`);
  assert.ok(LIMITS.maxCreationBytes < bytes * 2 + 16384);
  assert.equal(MAX_PARSE_DEPTH, 8 + LIMITS.extMaxDepth + 2);
  // one pattern over the count limit is rejected (never truncated)
  const over = M.clone(c);
  over.patterns.push({ ...M.clone(c.patterns[1]), id: 'p_zzzzzzzzzzzz' });
  assert.throws(() => validateCreation(over), /1–8 patterns/);
  const longArr = M.clone(c);
  longArr.sections.push({ id: 's_zzzzzzzz', pattern: c.patterns[0].id, repeats: 1, role: 'outro' });
  assert.throws(() => validateCreation(longArr), /longer than supported/);
});

test('model: bass pitch selection never deletes; toggle places/removes; ext preserved', () => {
  let c = simple();
  c = { ...c, ext: { future: { keep: [1, 2] } } };
  const pid = c.main;
  c = M.toggleStep(c, pid, 'bass', 4, 24, { midi: 40 });
  const before = c.patterns[0].events.filter((e) => e.track === 'bass').length;
  c = M.setStepPitch(c, pid, 'bass', 4, 24, 43);
  c = M.setStepPitch(c, pid, 'bass', 4, 24, 43); // same pitch again: no change, no deletion
  const after = c.patterns[0].events.filter((e) => e.track === 'bass');
  assert.equal(after.length, before);
  assert.equal(after.find((e) => e.on === 96).midi, 43);
  // pitch on an empty step adds nothing
  assert.equal(M.setStepPitch(c, pid, 'bass', 7, 24, 45), c);
  c = M.toggleStep(c, pid, 'bass', 4, 24, { midi: 36 });
  assert.equal(c.patterns[0].events.filter((e) => e.track === 'bass').length, before - 1);
  assert.deepEqual(c.ext, { future: { keep: [1, 2] } });
  validateCreation(c);
});

test('model: harmony stays individual pitches; replacing a chord never multiplies notes', () => {
  let c = buildCreation({ bars: 2 }, { seed: 't/harm' });
  c = M.setBarChord(c, c.main, 0, 'C');
  c = M.setBarChord(c, c.main, 0, 'F');
  c = M.setBarChord(c, c.main, 0, 'F');
  const h = c.patterns[0].events.filter((e) => e.track === 'harmony');
  assert.equal(h.length, 3);
  assert.equal(M.barChord(c.patterns[0], 0).name, 'F');
  c = M.toggleChordStep(c, c.main, 2, 48, 'G');
  c = M.setChordAt(c, c.main, 96, 48, 'Am');
  assert.equal(c.patterns[0].events.filter((e) => e.track === 'harmony' && e.on === 96).length, 3);
  validateCreation(c);
});

test('model: mute is persisted state; remix gets a new identity; 16-step copy lists omissions and leaves original unchanged', () => {
  let c = simple();
  c = M.setTrack(c, 'kick', { mute: true });
  assert.equal(M.getTrack(c, 'kick').mute, true);
  const r = M.remix(c, { random: rnd });
  assert.notEqual(r.id, c.id);
  assert.equal(r.origin.from, c.id);
  let song = buildCreation({ tempo: 90, patterns: { A: { bars: 2, lanes: { kick: [1, 20] }, melody: [[1, 60]] }, B: { meter: [3, 4] } }, main: 'A', sections: [['A', 1, 'verse'], ['B', 1, 'chorus']] }, { seed: 't/song' });
  const snapshot = JSON.stringify(song);
  assert.equal(M.beginnerViewStatus(song).ok, false);
  const { copy, omitted } = M.make16StepCopy(song, { random: rnd });
  assert.equal(JSON.stringify(song), snapshot);
  assert.notEqual(copy.id, song.id);
  assert.ok(omitted.some((o) => /melody/.test(o)));
  assert.ok(omitted.some((o) => /arrangement/.test(o)));
  assert.ok(M.beginnerViewStatus(copy).ok);
  validateCreation(copy);
  assert.throws(() => M.setPatternBars(song, song.main, 1), /bars you would remove/);
});

test('timeline: swing delays one-based even sixteenths by (2s−1) steps; mute/solo; loop counts', () => {
  let c = buildCreation({ tempo: 120, swing: 75, lanes: { hatC: [1, 2, 3, 4] } }, { seed: 't/swing' });
  const tl = buildTimeline(c);
  const step = 60 / 120 / 4;
  assert.ok(Math.abs(tl.events[0].t - 0) < 1e-9);
  assert.ok(Math.abs(tl.events[1].t - (step + 0.5 * step)) < 1e-9);
  assert.ok(Math.abs(tl.events[2].t - 2 * step) < 1e-9);
  assert.ok(Math.abs(swingDelaySec(120, 50)) < 1e-12);
  c = M.setTrack(c, 'hatC', { mute: true });
  assert.equal(buildTimeline(c).events.length, 0);
  assert.equal(buildTimeline(c, { solo: 'hatC' }).events.length, 4);
  for (const n of [1, 2, 4, 8]) assert.ok(Math.abs(buildTimeline(simple(), { loops: n }).musicEnd - n * 2.4) < 1e-9);
});

test('timeline: mixed-meter arrangement length and monophonic retrigger cuts', () => {
  const c = buildCreation({ tempo: 120, patterns: { W: { meter: [3, 4], bass: [[1, 36], [2, 38]] }, F: { bars: 2 } }, main: 'W', sections: [['W', 2, 'verse'], ['F', 1, 'chorus']] }, { seed: 't/mixed' });
  const tl = buildTimeline(c, { scope: 'arrangement' });
  assert.ok(Math.abs(tl.musicEnd - (2 * 1.5 + 2 * 2)) < 1e-9);
  const bass = tl.events.filter((e) => e.track === 'bass');
  assert.equal(bass.length, 4);
  assert.ok(Math.abs(bass[0].cutAt - bass[1].t) < 1e-12); // adjacent notes: first is cut at the next onset
  const tailed = buildTimeline(buildCreation({ tempo: 120, bass: [[16, 36]] }, { seed: 't/tail' }));
  assert.ok(tailed.end > tailed.musicEnd); // the final release is kept as a tail, never cut
  assert.ok(Math.abs(bass[0].end - (bass[1].t + ENV.retriggerFade + ENV.stopPad)) < 1e-12);
  // live looping cuts the last note at the next cycle exactly like a 2-loop export
  const w = buildCreation({ tempo: 120, meter: [3, 4], bass: [[1, 36], [12, 43]] }, { seed: 't/wrap' });
  const one = buildTimeline(w, { continueLoop: true });
  const two = buildTimeline(w, { loops: 2 });
  assert.ok(Math.abs(one.events.at(-1).cutAt - two.events[2].t) < 1e-12);
  assert.ok(Math.abs(one.events.at(-1).cutAt - two.events[1].cutAt) < 1e-12);
  assert.equal(two.events.at(-1).cutAt, undefined); // the export's final note rings out
});

test('scoring: IoU with extra hits, empty attempts, rests and pitched cells', () => {
  const t = stepsToCells([1, 5, 9, 13]);
  assert.equal(iou(t, new Set()), 0);
  assert.equal(iou(t, stepsToCells([1, 5, 9, 13])), 1);
  assert.equal(iou(t, stepsToCells([1, 5, 9, 13, 3])), 4 / 5);
  assert.equal(compareCells(t, stepsToCells([1, 5])).missing, 2);
  const tp = stepsToCells([1, 3], [60, 62]);
  const pp = stepsToCells([1, 3], [60, 64]);
  assert.equal(iou(tp, pp), 1 / 3);
  assert.deepEqual(hintFor(t, stepsToCells([1, 2])), { kind: 'missing', cell: '5' });
  assert.deepEqual(hintFor(stepsToCells([1]), stepsToCells([1, 2])), { kind: 'extra', cell: '2' });
  // off-grid events count against the score
  const c = buildCreation({ lanes: { kick: [1] } }, { seed: 't/off' });
  c.patterns[0].events.push({ track: 'kick', on: 10, gate: 24, vel: 100 });
  assert.equal(iou(stepsToCells([1]), laneCells(c.patterns[0], 'kick', 24)), 0.5);
});

test('scoring: accepted clave targets; 2-3 is 3-2 rotated by half a cycle; rumba differs by one stroke', () => {
  assert.deepEqual(CLAVE.son32, [1, 4, 7, 11, 13]);
  assert.deepEqual(CLAVE.rumba32, [1, 4, 8, 11, 13]);
  assert.deepEqual(CLAVE.son23, [3, 5, 9, 12, 15]);
  assert.deepEqual(CLAVE.rumba23, [3, 5, 9, 12, 16]);
  const rot = (a) => a.map((s) => ((s - 1 + 8) % 16) + 1).sort((x, y) => x - y);
  assert.deepEqual(rot(CLAVE.son32), CLAVE.son23);
  assert.deepEqual(rot(CLAVE.rumba32), CLAVE.rumba23);
  assert.equal(CLAVE.son32.filter((s) => !CLAVE.rumba32.includes(s)).length, 1);
  // compressed 16-step bar lasts half as long as the two-bar eighth-note version at the same BPM
  const compressed = buildTimeline(buildCreation({ tempo: 100, lanes: { perc: CLAVE.son32 } }, { seed: 't/clave1' })).musicEnd;
  const twoBar = buildTimeline(buildCreation({ tempo: 100, bars: 2, grid: 48, lanes: { perc: CLAVE.son32 } }, { seed: 't/clave2' })).musicEnd;
  assert.ok(Math.abs(twoBar - 2 * compressed) < 1e-9);
});

test('workspace: deleting a creation clears references; add-creations rewrites colliding ids consistently; replacement preview is exact', () => {
  let ws = newWorkspace(rnd);
  const a = M.newCreation({ random: rnd });
  const b = { ...M.remix(a, { random: rnd }) };
  ws = putCreation(putCreation(ws, a), b);
  ws = putStepRecord(ws, { ref: 'block/soundtrack', done: true, assisted: false, creation: a.id });
  const del = deleteCreation(ws, a.id);
  validateEnvelope(del);
  assert.equal(del.progress.steps[0].done, true);
  assert.equal(del.progress.steps[0].creation, undefined);
  const res = addCreationsFrom(ws, [a, b], rnd);
  assert.equal(res.remapped, 2);
  const added = res.workspace.creations.slice(2);
  assert.equal(added[1].origin.from, added[0].id);
  validateEnvelope(res.workspace);
  const incoming = putCreation(newWorkspace(rnd), M.newCreation({ random: rnd }));
  incoming.settings = { ...incoming.settings, textSize: 150 };
  const pv = replacementPreview(ws, incoming);
  assert.equal(pv.removed.length, 2);
  assert.equal(pv.added.length, 1);
  assert.equal(pv.settings[0].key, 'textSize');
});

test('read-aloud chunks stay at or under 160 characters', () => {
  const long = 'This is a fairly long sentence that keeps going and going so that it must be split. '.repeat(8) + 'Supercalifragilistic'.repeat(12);
  const chunks = chunkText(long);
  assert.ok(chunks.length > 3);
  for (const c of chunks) assert.ok(c.length <= 160, c.length);
  assert.equal(chunks.join(' ').replace(/\s+/g, ''), long.replace(/\s+/g, ''));
});
