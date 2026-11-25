// THE voice/graph factory, shared by live playback and offline (WAV) rendering.
//
//   event voice → event gain (track level) → [Studio low cut] → StereoPanner (track pan) → master
//   live:   master → WaveShaper ceiling (−1 dBFS sample peak) → listening gain (≤ 1) → destination
//   export: master → destination   (peak is measured and reported instead; see wav.js)
//
// Everything up to and including `master` is identical for live and export, so the two can
// be compared before output protection.
import { CEILING } from '../core/constants.js';
import { startVoice } from './voices.js';
import { HPF_CHOICES, HPF_Q } from '../core/hpf.js';

export const MASTER_GAIN = 0.6;

// Identity below the ceiling, clamped above. With oversample 'none' the output can never
// exceed the curve's extreme values (inputs beyond ±1 map to the end points).
export function ceilingCurve(points = 65537) {
  const curve = new Float32Array(points);
  for (let i = 0; i < points; i++) {
    const x = -1 + (2 * i) / (points - 1);
    curve[i] = Math.max(-CEILING, Math.min(CEILING, x));
  }
  return curve;
}

export function createGraph(ctx, { protect = false, trim = 1, listeningGain = 1, log = null } = {}) {
  const master = ctx.createGain();
  master.gain.value = MASTER_GAIN * trim;
  let shaper = null;
  let listen = null;
  if (protect) {
    shaper = ctx.createWaveShaper();
    shaper.curve = ceilingCurve();
    shaper.oversample = 'none';
    listen = ctx.createGain();
    listen.gain.value = Math.min(1, Math.max(0, listeningGain));
    master.connect(shaper);
    shaper.connect(listen);
    listen.connect(ctx.destination);
  } else {
    master.connect(ctx.destination);
  }

  const active = new Set();

  function playEvent(ev, when) {
    const g = ctx.createGain();
    g.gain.value = ev.gain;
    const pan = ctx.createStereoPanner();
    pan.pan.value = ev.pan;
    // Per note, so the same filter applies live and offline; a linear filter on each note sums
    // to the same as one on the whole track. Only a listed cutoff ever reaches the node.
    let hp = null;
    if (HPF_CHOICES.includes(ev.hpf)) {
      hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = ev.hpf;
      hp.Q.value = HPF_Q;
      g.connect(hp);
      hp.connect(pan);
    } else g.connect(pan);
    pan.connect(master);
    const voice = startVoice(ctx, g, ev, when);
    const rec = { voice, g, hp, pan, when };
    active.add(rec);
    const last = voice.sources[voice.sources.length - 1];
    last.onended = () => {
      active.delete(rec);
      try { g.disconnect(); if (hp) hp.disconnect(); pan.disconnect(); } catch { /* already disconnected */ }
    };
    if (log) log.push({ t: when, sound: ev.sound, midi: ev.midi, vel: ev.vel, gain: ev.gain, pan: ev.pan, dur: ev.dur, cutAt: ev.cutAt, params: ev.params, hpf: ev.hpf });
    return rec;
  }

  // Fade every scheduled/active voice to silence at `at` and stop its sources.
  function stopAll(at = ctx.currentTime) {
    for (const rec of active) {
      try {
        rec.g.gain.cancelScheduledValues(at);
        rec.g.gain.setValueAtTime(rec.g.gain.value, at);
        rec.g.gain.linearRampToValueAtTime(0, at + 0.01);
        for (const s of rec.voice.sources) s.stop(at + 0.015);
      } catch { /* source already finished */ }
    }
  }

  function setListeningGain(v) {
    if (listen) listen.gain.setTargetAtTime(Math.min(1, Math.max(0, v)), ctx.currentTime, 0.02);
  }

  function dispose() {
    stopAll();
    setTimeout(() => {
      for (const rec of active) { try { rec.g.disconnect(); if (rec.hp) rec.hp.disconnect(); rec.pan.disconnect(); } catch { /* ignore */ } }
      active.clear();
    }, 50);
  }

  return { ctx, master, shaper, playEvent, stopAll, setListeningGain, dispose, activeCount: () => active.size };
}
