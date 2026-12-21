// Musical helpers. Pure.
import { PPQ } from './constants.js';

export function barTicks(meter) {
  return meter.num * (4 / meter.den) * PPQ;
}

export function patternTicks(pattern) {
  return barTicks(pattern.meter) * pattern.bars;
}

const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
export function midiName(midi) {
  return NAMES[midi % 12] + (Math.floor(midi / 12) - 1);
}
export function pitchClassName(midi) {
  return NAMES[((midi % 12) + 12) % 12];
}
export function midiToHz(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// Beginner bass choices: C major pentatonic, C2–C3.
export const BASS_PENTATONIC = Object.freeze([36, 38, 40, 43, 45, 48]);
// Bass choices used by harmony lessons (roots of C, F, G, Am plus pentatonic).
export const BASS_CHOICES = Object.freeze([36, 38, 40, 41, 43, 45, 47, 48]);
// Melody rows: C major, C4–C6.
export const MELODY_ROWS = Object.freeze([60, 62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79, 81, 83, 84]);
export const PENTATONIC_PCS = Object.freeze([0, 2, 4, 7, 9]);
export const WHITE_KEYS_C4 = Object.freeze([60, 62, 64, 65, 67, 69, 71]);

export const CHORDS = Object.freeze({
  C: { root: 0, pcs: [0, 4, 7], voicing: [60, 64, 67], bass: 36, label: 'C major' },
  F: { root: 5, pcs: [5, 9, 0], voicing: [60, 65, 69], bass: 41, label: 'F major' },
  G: { root: 7, pcs: [7, 11, 2], voicing: [59, 62, 67], bass: 43, label: 'G major' },
  Am: { root: 9, pcs: [9, 0, 4], voicing: [57, 60, 64], bass: 45, label: 'A minor' },
});
export const CHORD_NAMES = Object.freeze(['C', 'F', 'G', 'Am']);

// Recognize C/F/G/Am from a set of individual pitches (any octave or inversion).
export function recognizeChord(midis) {
  if (!midis || midis.length < 3) return null;
  const pcs = [...new Set(midis.map((m) => ((m % 12) + 12) % 12))].sort((a, b) => a - b);
  if (pcs.length !== 3) return null;
  for (const name of CHORD_NAMES) {
    const want = [...CHORDS[name].pcs].sort((a, b) => a - b);
    if (want.every((pc, i) => pc === pcs[i])) return name;
  }
  return null;
}

export function intervalKind(a, b) {
  const d = Math.abs(b - a);
  if (d === 0) return 'same';
  if (d <= 2) return 'step';
  if (d <= 4) return 'skip';
  return 'leap';
}
