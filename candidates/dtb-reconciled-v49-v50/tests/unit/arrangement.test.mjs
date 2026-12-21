// Arrangement progression (L part 3): stage computation from arrangement data, cross-checked
// against the one true timeline generator, plus the panel's pure helpers.
import test from 'node:test';
import assert from 'node:assert/strict';
import { arrangementStages, stageIndexAtSec, stageProgress, chipState, arrangementBarCount } from '../../js/core/arrangement.js';
import { buildTimeline } from '../../js/core/timeline.js';
import { buildCreation } from '../../js/core/build.js';
import { STRINGS, statusText, readStages, roleLabelFromText, ARRANGEMENT_CSS } from '../../js/ui/arrangement.js';

// 120 BPM, 4/4: one bar = 384 ticks = 2 s. Patterns: A 1 bar, B 2 bars.
const SONG = () => buildCreation({
  tempo: 120,
  patterns: {
    A: { lanes: { kick: [1, 9] } },
    B: { bars: 2, lanes: { snare: [5, 13] } },
  },
  main: 'A',
  sections: [['A', 2, 'intro'], ['B', 1, 'chorus'], ['A', 1, 'outro']],
}, { seed: 'arrangement-test' });

test('arrangementStages: one stage per section, in play order, with bar and time boundaries', () => {
  const stages = arrangementStages(SONG());
  assert.equal(stages.length, 3);
  assert.deepEqual(stages.map((s) => s.roleLabel), ['Intro', 'Chorus', 'Outro']);
  assert.deepEqual(stages.map((s) => s.repeats), [2, 1, 1]);
  assert.deepEqual(stages.map((s) => s.bars), [2, 2, 1]);
  assert.deepEqual(stages.map((s) => [s.startBar, s.endBar]), [[0, 2], [2, 4], [4, 5]]);
  // 120 BPM: 1 bar = 2 s exactly.
  assert.deepEqual(stages.map((s) => [s.startSec, s.endSec]), [[0, 4], [4, 8], [8, 10]]);
  assert.ok(stages.every((s) => s.missing === false));
});

test('arrangementStages: boundaries line up with buildTimeline bars (the one true timeline)', () => {
  const c = SONG();
  const stages = arrangementStages(c);
  const tl = buildTimeline(c, { scope: 'arrangement' });
  assert.equal(tl.bars.length, 5);
  // Every timeline bar falls inside exactly the stage its section index names.
  for (const bar of tl.bars) {
    const st = stages[bar.section];
    assert.ok(st, `bar ${bar.index} has a stage`);
    assert.ok(bar.t >= st.startSec - 1e-9 && bar.t < st.endSec + 1e-9, `bar ${bar.index} inside stage ${bar.section}`);
  }
  // The last stage ends where the music ends.
  assert.ok(Math.abs(stages[stages.length - 1].endSec - tl.musicEnd) < 1e-9);
  assert.equal(arrangementBarCount(c), 5);
});

test('arrangementStages: no sections means no stages; a missing pattern fails closed', () => {
  const plain = buildCreation({ tempo: 96, lanes: { kick: [1] } }, { seed: 'arr-plain' });
  assert.deepEqual(arrangementStages(plain), []);
  assert.deepEqual(arrangementStages(null), []);
  assert.deepEqual(arrangementStages({}), []);

  const c = SONG();
  c.sections.push({ id: 's_bogus1', pattern: 'p_doesnotexist', repeats: 1, role: 'verse' });
  const stages = arrangementStages(c);
  assert.equal(stages.length, 4);
  const bad = stages[3];
  assert.equal(bad.missing, true);
  assert.equal(bad.bars, 0);
  assert.equal(bad.startSec, bad.endSec, 'zero-length stage does not shift later boundaries');
  assert.equal(bad.roleLabel, 'Verse');
  // Unknown role falls back to the raw role string, never a throw.
  c.sections[0].role = 'weird';
  assert.equal(arrangementStages(c)[0].roleLabel, 'weird');
});

test('stageIndexAtSec: boundaries belong to the next stage; outside the show is -1', () => {
  const stages = arrangementStages(SONG());
  assert.equal(stageIndexAtSec(stages, 0), 0);
  assert.equal(stageIndexAtSec(stages, 3.999), 0);
  assert.equal(stageIndexAtSec(stages, 4), 1, 'exact boundary starts the next stage');
  assert.equal(stageIndexAtSec(stages, 7.999), 1);
  assert.equal(stageIndexAtSec(stages, 8), 2);
  assert.equal(stageIndexAtSec(stages, 9.999), 2);
  assert.equal(stageIndexAtSec(stages, 10), -1, 'show over');
  assert.equal(stageIndexAtSec(stages, -0.5), -1);
  assert.equal(stageIndexAtSec(stages, NaN), -1);
  assert.equal(stageIndexAtSec([], 1), -1);
  assert.equal(stageIndexAtSec(null, 1), -1);
  // Zero-length (missing-pattern) stages are skipped, never matched.
  const c = SONG();
  c.sections.push({ id: 's_bogus2', pattern: 'p_nope', repeats: 1, role: 'verse' });
  const withGap = arrangementStages(c);
  assert.equal(stageIndexAtSec(withGap, 9.5), 2);
  assert.equal(stageIndexAtSec(withGap, 10), -1);
});

test('stageProgress and chipState: done / live / remaining counts and chip states', () => {
  const stages = arrangementStages(SONG());
  assert.deepEqual(stageProgress(stages, -1), { current: -1, total: 3, done: 0, live: 0, remaining: 3 });
  assert.deepEqual(stageProgress(stages, 0), { current: 0, total: 3, done: 0, live: 1, remaining: 2 });
  assert.deepEqual(stageProgress(stages, 1), { current: 1, total: 3, done: 1, live: 1, remaining: 1 });
  assert.deepEqual(stageProgress(stages, 3), { current: 3, total: 3, done: 3, live: 0, remaining: 0 });
  assert.deepEqual(stageProgress(null, 1), { current: 1, total: 0, done: 0, live: 0, remaining: 0 });
  assert.equal(chipState(0, 1), 'done');
  assert.equal(chipState(1, 1), 'live');
  assert.equal(chipState(2, 1), 'todo');
  assert.equal(chipState(0, -1), 'todo');
  assert.equal(chipState(0, undefined), 'todo');
});

test('statusText: ready, stage k of n, show complete, and empty', () => {
  const stages = arrangementStages(SONG());
  assert.equal(statusText(stages, -1), STRINGS.ready);
  assert.equal(statusText(stages, 1), `Stage 2 of 3 — Chorus.`);
  assert.equal(statusText(stages, 3), STRINGS.showComplete);
  assert.equal(statusText([], 0), '');
  assert.equal(statusText(null, 0), '');
});

test('readStages: mirrors setlist item descriptors, current = the live item', () => {
  const items = [
    { text: 'Intro — pattern ×2', live: false, done: true },
    { text: 'Chorus — pattern ×1', live: true, done: false },
    { text: 'Outro — pattern ×1', live: false, done: false },
  ];
  const { stages, current } = readStages(items);
  assert.equal(current, 1);
  assert.deepEqual(stages.map((s) => s.state), ['done', 'live', 'todo']);
  assert.deepEqual(stages.map((s) => s.roleLabel), ['Intro', 'Chorus', 'Outro']);
  assert.equal(readStages(null).current, -1);
  assert.deepEqual(readStages([]), { stages: [], current: -1 });
  // No live item: nothing is current, every chip is upcoming.
  const none = readStages(items.map((it) => ({ ...it, live: false, done: false })));
  assert.equal(none.current, -1);
  assert.ok(none.stages.every((s) => s.state === 'todo'));
  const completed = readStages(items.map((it) => ({ ...it, live: false, done: true })));
  assert.equal(completed.current, items.length);
  assert.ok(completed.stages.every((s) => s.state === 'done'));
  assert.equal(statusText(completed.stages, completed.current), STRINGS.showComplete);
});

test('roleLabelFromText: the role is the part before the dash', () => {
  assert.equal(roleLabelFromText('Chorus — pattern ×2'), 'Chorus');
  assert.equal(roleLabelFromText('Verse'), 'Verse');
  assert.equal(roleLabelFromText(''), '');
  assert.equal(roleLabelFromText(null), '');
  assert.equal(roleLabelFromText(42), '');
});

test('every player-facing string is present and non-empty', () => {
  for (const [k, v] of Object.entries(STRINGS)) {
    assert.equal(typeof v, 'string', k);
    assert.ok(v.length > 0, k);
  }
});

test('INVARIANT: every injected CSS selector is scoped under .block.perform', () => {
  const selectors = ARRANGEMENT_CSS.split('\n')
    .map((l) => l.trim())
    .filter((l) => l.includes('{'))
    .map((l) => l.slice(0, l.indexOf('{')).trim());
  assert.ok(selectors.length >= 5, 'expected several rules');
  for (const sel of selectors) {
    assert.ok(sel.startsWith('.block.perform'), `unscoped selector: ${sel}`);
  }
});
