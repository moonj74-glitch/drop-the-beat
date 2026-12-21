// Studio low cut: one optional high-pass filter per track, saved with the song in
// creation.ext.studio.hpf = { [trackId]: 40 | 80 | 120 } (Hz). Off = no entry. Pure.
// Fixed configuration: 12 dB/octave Butterworth (BiquadFilter 'highpass', Q = 1/√2), so the
// passband is flat with no resonant bump; there is no boost, make-up gain or other control.
// Anything that is not one of the choices on a known track is ignored, never sent to audio.
import { TRACK_IDS } from './constants.js';

export const HPF_CHOICES = Object.freeze([40, 80, 120]);
export const HPF_Q = Math.SQRT1_2;

const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const rawMap = (c) => (c && isObj(c.ext) && isObj(c.ext.studio) && isObj(c.ext.studio.hpf) ? c.ext.studio.hpf : {});

/** The track's low-cut frequency in Hz, or 0 when off or invalid. */
export function hpfOf(c, track) {
  const v = Object.hasOwn(rawMap(c), track) ? rawMap(c)[track] : undefined;
  return TRACK_IDS.includes(track) && HPF_CHOICES.includes(v) ? v : 0;
}

/** A new creation with the track's low cut set (0 = off). Other ext data is kept as it is. */
export function withHpf(c, track, hz) {
  if (!TRACK_IDS.includes(track)) return c;
  const want = HPF_CHOICES.includes(hz) ? hz : 0;
  if (hpfOf(c, track) === want && (want || !Object.hasOwn(rawMap(c), track))) return c;
  const studio = isObj(c.ext) && isObj(c.ext.studio) ? c.ext.studio : {};
  const map = { ...rawMap(c) };
  if (want) map[track] = want; else delete map[track];
  const { hpf: _old, ...rest } = studio;
  return { ...c, ext: { ...(isObj(c.ext) ? c.ext : {}), studio: Object.keys(map).length ? { ...rest, hpf: map } : rest } };
}
