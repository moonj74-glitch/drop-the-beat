// Sound definitions: stable versioned ids, parameter bounds and documented finite lengths.
// The audio voices (js/audio/voices.js) read their envelope constants from here so the
// timeline's tail/retrigger decisions and the actual voices cannot drift apart.
// A changed voice must get a new id; existing ids stay playable.

// Shared envelope tuning (seconds). Documented in docs/AUDIO.md.
export const ENV = Object.freeze({
  attack: 0.004, // pitched-voice attack ramp (click-free start)
  drumAttack: 0.002,
  retriggerFade: 0.006, // previous monophonic voice fades over this when the next note starts
  floor: 0.0001, // −80 dB: exponential ramps end here, then the gain is set to 0
  stopPad: 0.005, // oscillator stop after the gain reaches 0
});

export const SOUNDS = Object.freeze({
  'dtb.kick.v1': {
    label: 'Synth kick', kind: 'drum',
    params: { decay: { min: 0.08, max: 1.5, def: 0.35, label: 'Length (seconds)' }, pitch: { min: 38, max: 80, def: 50, label: 'Low pitch (Hz)' } },
    length: (p) => p.decay,
  },
  'dtb.snare.v1': { label: 'Synth snare', kind: 'drum', params: {}, length: () => 0.2 },
  'dtb.clap.v1': { label: 'Synth clap', kind: 'drum', params: {}, length: () => 0.22 },
  'dtb.hatc.v1': { label: 'Closed hat', kind: 'drum', params: {}, length: () => 0.06 },
  'dtb.hato.v1': { label: 'Open hat', kind: 'drum', params: {}, length: () => 0.38 },
  'dtb.clave.v1': { label: 'Clave', kind: 'drum', params: {}, length: () => 0.07 },
  'dtb.cowbell.v1': { label: 'Cowbell', kind: 'drum', params: {}, length: () => 0.3 },
  'dtb.shaker.v1': { label: 'Shaker', kind: 'drum', params: {}, length: () => 0.1 },
  'dtb.bass.v1': { label: 'Saw bass', kind: 'pitched', params: {}, release: 0.08 },
  'dtb.sub.v1': { label: 'Sub bass', kind: 'pitched', params: {}, release: 0.08 },
  'dtb.lead.v1': { label: 'Soft lead', kind: 'pitched', params: {}, release: 0.15 },
  'dtb.square.v1': { label: 'Square lead', kind: 'pitched', params: {}, release: 0.12 },
  'dtb.pluck.v1': { label: 'Pluck', kind: 'pitched', params: {}, release: 0.1 },
  'dtb.keys.v1': { label: 'Keys', kind: 'pitched', params: {}, release: 0.25 },
  'dtb.pad.v1': { label: 'Pad', kind: 'pitched', params: {}, release: 0.4 },
});

export const TRACK_SOUNDS = Object.freeze({
  kick: ['dtb.kick.v1'],
  snare: ['dtb.snare.v1'],
  clap: ['dtb.clap.v1'],
  hatC: ['dtb.hatc.v1'],
  hatO: ['dtb.hato.v1'],
  perc: ['dtb.clave.v1', 'dtb.cowbell.v1', 'dtb.shaker.v1'],
  bass: ['dtb.bass.v1', 'dtb.sub.v1'],
  melody: ['dtb.lead.v1', 'dtb.square.v1', 'dtb.pluck.v1'],
  harmony: ['dtb.keys.v1', 'dtb.pad.v1'],
});

export const DEFAULT_TRACK_SOUND = Object.freeze({
  kick: 'dtb.kick.v1', snare: 'dtb.snare.v1', clap: 'dtb.clap.v1', hatC: 'dtb.hatc.v1', hatO: 'dtb.hato.v1',
  perc: 'dtb.clave.v1', bass: 'dtb.bass.v1', melody: 'dtb.lead.v1', harmony: 'dtb.keys.v1',
});

export function resolveParams(soundId, params) {
  const def = SOUNDS[soundId];
  const out = {};
  for (const [k, spec] of Object.entries(def.params)) {
    const v = params && Object.prototype.hasOwnProperty.call(params, k) ? params[k] : spec.def;
    out[k] = v;
  }
  return out;
}

// Seconds from onset until the voice is fully silent and stopped (before any retrigger cut).
export function voiceLength(soundId, params, gateSec) {
  const def = SOUNDS[soundId];
  if (def.kind === 'drum') return def.length(resolveParams(soundId, params)) + ENV.stopPad;
  return Math.max(gateSec, ENV.attack) + def.release + ENV.stopPad;
}

export function releaseOf(soundId) {
  const def = SOUNDS[soundId];
  return def.kind === 'drum' ? 0 : def.release;
}
