// Generates the supported-maximum fixtures used to set limits (js/core/limits.js).
//   node tests/fixtures/make-fixtures.mjs        → writes JSON fixtures and prints sizes
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defaultTracks } from '../../js/core/model.js';
import { SUPPORTED, LIMITS } from '../../js/core/limits.js';
import { utf8Length } from '../../js/core/strict-json.js';
import { CHORDS } from '../../js/core/music.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const B32 = 'abcdefghijklmnopqrstuvwxyz234567';
const id = (prefix, n, k) => prefix + Array.from({ length: n }, (_, i) => B32[(k * 7 + i * 13) % 32]).join('');

// Densest bar the v0.1 editors can produce: 6 drum lanes × 16, bass × 16, melody × 8, one held triad.
function densestPattern(k, bars = SUPPORTED.maxPatternBars) {
  const events = [];
  for (let b = 0; b < bars; b++) {
    const base = b * 384;
    for (const t of ['kick', 'snare', 'clap', 'hatC', 'hatO', 'perc']) for (let s = 0; s < 16; s++) events.push({ track: t, on: base + s * 24, gate: 24, vel: 127 });
    for (let s = 0; s < 16; s++) events.push({ track: 'bass', on: base + s * 24, gate: 24, vel: 127, midi: 36 + (s % 12) });
    for (let s = 0; s < 8; s++) events.push({ track: 'melody', on: base + s * 48, gate: 48, vel: 127, midi: 60 + (s % 24) });
    for (const m of CHORDS.Am.voicing) events.push({ track: 'harmony', on: base, gate: 384, vel: 127, midi: m });
  }
  return { id: id('p_', 12, k), meter: { num: 4, den: 4 }, bars, events };
}

function deepExt(depth) {
  let v = { leaf: 'x'.repeat(32) };
  for (let i = 1; i < depth; i++) v = { level: i, child: v };
  return v;
}

export function maxSupportedCreation() {
  const patterns = Array.from({ length: SUPPORTED.maxPatterns }, (_, k) => densestPattern(k));
  patterns[0].ext = deepExt(SUPPORTED.extMaxDepth);
  // 128 bars of 4/4: 8 sections of a 4-bar pattern × 4 repeats
  const sections = Array.from({ length: 8 }, (_, k) => ({ id: id('s_', 8, k), pattern: patterns[k % patterns.length].id, repeats: 4, role: 'verse' }));
  return {
    id: id('c_', 16, 1), revision: 1, name: { list: 1, a: 1, n: 1, num: 1 }, origin: { kind: 'free' },
    tempo: 40, swing: 75, tracks: defaultTracks(), patterns, main: patterns[0].id, sections, ext: deepExt(SUPPORTED.extMaxDepth),
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const c = maxSupportedCreation();
  const text = JSON.stringify(c);
  fs.writeFileSync(path.join(HERE, 'max-supported-creation.json'), text);
  const events = c.patterns.reduce((a, p) => a + p.events.length, 0);
  console.log(`max-supported-creation.json: ${utf8Length(text)} bytes, ${events} events, ${c.patterns.length} patterns`);
  console.log(`limits: maxCreationBytes=${LIMITS.maxCreationBytes} (2× measured, rounded to 16 KiB = ${Math.ceil((utf8Length(text) * 2) / 16384) * 16384})`);
}
