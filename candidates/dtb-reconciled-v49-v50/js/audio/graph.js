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
  // Review C2: one pan (and, when used, one low-cut filter) per track, built the first
  // time the track plays and reused, instead of new nodes for every note. Each note keeps its
  // own gain node (level, and the fade used by stopAll). Both stages are linear, so the mix is
  // the same as before. Review C9: browsers without createStereoPanner (Safari before
  // 14.1) get a plain gain stage instead, so sound still plays, centred.
  const chains = new Map();
  function setParam(ch, name, param, value, when) {
    if (ch[name] === value) return;
    ch[name] = value;
    try {
      param.setValueAtTime(value, Math.max(0, when));
    } catch {
      param.value = value;
    }
  }
  function trackChain(ev, when) {
    const key = ev.track || `sound:${ev.sound}`;
    let ch = chains.get(key);
    if (!ch) {
      let pan;
      if (typeof ctx.createStereoPanner === "function") {
        pan = ctx.createStereoPanner();
        pan.pan.value = ev.pan;
      } else pan = ctx.createGain();
      pan.connect(master);
      ch = { pan, hp: null, panV: ev.pan, hpV: null };
      chains.set(key, ch);
    } else if (ch.pan.pan) setParam(ch, "panV", ch.pan.pan, ev.pan, when);
    if (!HPF_CHOICES.includes(ev.hpf)) return ch.pan;
    if (!ch.hp) {
      ch.hp = ctx.createBiquadFilter();
      ch.hp.type = "highpass";
      ch.hp.frequency.value = ev.hpf;
      ch.hp.Q.value = HPF_Q;
      ch.hp.connect(ch.pan);
      ch.hpV = ev.hpf;
    } else setParam(ch, "hpV", ch.hp.frequency, ev.hpf, when);
    return ch.hp;
  }
  // Disconnect the note's gain at once (it is silent). The track's filter and pan stay for its next note.
  function release(rec) {
    try { rec.g.disconnect(); } catch { /* already disconnected */ }
  }

  function playEvent(ev, when) {
    const g = ctx.createGain();
    g.gain.value = ev.gain;
    g.connect(trackChain(ev, when));
    const voice = startVoice(ctx, g, ev, when);
    const rec = { voice, g, when };
    active.add(rec);
    const last = voice.sources[voice.sources.length - 1];
    last.onended = () => {
      active.delete(rec);
      release(rec);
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
      for (const rec of active) release(rec);
      active.clear();
      for (const ch of chains.values()) { try { if (ch.hp) ch.hp.disconnect(); ch.pan.disconnect(); } catch { /* already disconnected */ } }
      chains.clear();
    }, 50);
  }

  return { ctx, master, shaper, playEvent, stopAll, setListeningGain, dispose, activeCount: () => active.size, trackCount: () => chains.size };
}
