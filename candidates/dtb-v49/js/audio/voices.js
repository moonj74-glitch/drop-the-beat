// Synthesized voices (no samples). Every voice ends at a finite, documented time taken
// from js/core/sounds.js, so the timeline's tail and retrigger decisions match the audio.
import { ENV, SOUNDS } from '../core/sounds.js';
import { midiToHz } from '../core/music.js';
import { mulberry32 } from '../core/ids.js';

const noiseCache = new WeakMap();

// Seeded white noise: identical samples for a given sound id and sample rate.
export function noiseBuffer(ctx, seedName) {
  let byName = noiseCache.get(ctx);
  if (!byName) { byName = new Map(); noiseCache.set(ctx, byName); }
  if (byName.has(seedName)) return byName.get(seedName);
  let seed = 0;
  for (let i = 0; i < seedName.length; i++) seed = (Math.imul(seed, 31) + seedName.charCodeAt(i)) >>> 0;
  const rnd = mulberry32(seed);
  const len = Math.ceil(ctx.sampleRate * 0.5);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = rnd() * 2 - 1;
  byName.set(seedName, buf);
  return buf;
}

function drumEnv(g, when, peak, decay) {
  g.gain.setValueAtTime(0, when);
  g.gain.linearRampToValueAtTime(peak, when + ENV.drumAttack);
  g.gain.exponentialRampToValueAtTime(ENV.floor, when + decay);
  g.gain.setValueAtTime(0, when + decay);
  return when + decay + ENV.stopPad;
}

// Pitched envelope with optional monophonic retrigger cut (documented in docs/AUDIO.md):
// attack ENV.attack linear; sustain at peak until the gate ends; exponential release to
// −80 dB over the sound's release time; a cut fades linearly to 0 over ENV.retriggerFade
// starting exactly at the next note's onset (a 6 ms crossfade with that note's attack).
function pitchedEnv(g, when, peak, gateSec, release, cutAt) {
  const attackEnd = when + ENV.attack;
  const gateEnd = Math.max(when + gateSec, attackEnd);
  g.gain.setValueAtTime(0, when);
  if (cutAt !== undefined && cutAt < attackEnd) {
    const v = peak * Math.max(0, (cutAt - when) / ENV.attack);
    g.gain.linearRampToValueAtTime(v, cutAt);
    g.gain.linearRampToValueAtTime(0, cutAt + ENV.retriggerFade);
    return cutAt + ENV.retriggerFade + ENV.stopPad;
  }
  g.gain.linearRampToValueAtTime(peak, attackEnd);
  if (cutAt !== undefined && cutAt < gateEnd) {
    g.gain.setValueAtTime(peak, cutAt);
    g.gain.linearRampToValueAtTime(0, cutAt + ENV.retriggerFade);
    return cutAt + ENV.retriggerFade + ENV.stopPad;
  }
  g.gain.setValueAtTime(peak, gateEnd);
  const relEnd = gateEnd + release;
  if (cutAt !== undefined && cutAt < relEnd) {
    const v = peak * Math.pow(ENV.floor / peak, (cutAt - gateEnd) / release);
    g.gain.exponentialRampToValueAtTime(Math.max(v, ENV.floor), cutAt);
    g.gain.linearRampToValueAtTime(0, cutAt + ENV.retriggerFade);
    return cutAt + ENV.retriggerFade + ENV.stopPad;
  }
  g.gain.exponentialRampToValueAtTime(ENV.floor, relEnd);
  g.gain.setValueAtTime(0, relEnd);
  return relEnd + ENV.stopPad;
}

function osc(ctx, type, freq, when) {
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(freq, when);
  return o;
}

function noiseSource(ctx, name) {
  const s = ctx.createBufferSource();
  s.buffer = noiseBuffer(ctx, name);
  return s;
}

function filter(ctx, type, freq, q) {
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  return f;
}

function finish(sources, when, stopAt) {
  for (const s of sources) {
    s.start(when);
    s.stop(stopAt);
  }
  return { sources, stopAt };
}

const DRUMS = {
  'dtb.kick.v1'(ctx, out, ev, when) {
    const p = ev.params;
    const o = osc(ctx, 'sine', p.pitch * 3.2, when);
    o.frequency.exponentialRampToValueAtTime(p.pitch, when + Math.min(0.07, p.decay * 0.6));
    const g = ctx.createGain();
    o.connect(g); g.connect(out);
    return finish([o], when, drumEnv(g, when, 0.95 * ev.vel, p.decay));
  },
  'dtb.snare.v1'(ctx, out, ev, when) {
    const n = noiseSource(ctx, 'dtb.snare.v1');
    const f = filter(ctx, 'bandpass', 1800, 0.7);
    const g = ctx.createGain();
    n.connect(f); f.connect(g); g.connect(out);
    const t = osc(ctx, 'triangle', 190, when);
    const g2 = ctx.createGain();
    t.connect(g2); g2.connect(out);
    const end = drumEnv(g, when, 0.7 * ev.vel, 0.2);
    drumEnv(g2, when, 0.35 * ev.vel, 0.1);
    return finish([n, t], when, end);
  },
  'dtb.clap.v1'(ctx, out, ev, when) {
    const n = noiseSource(ctx, 'dtb.clap.v1');
    const f = filter(ctx, 'bandpass', 1200, 1);
    const g = ctx.createGain();
    n.connect(f); f.connect(g); g.connect(out);
    const pk = 0.8 * ev.vel;
    g.gain.setValueAtTime(0, when);
    g.gain.linearRampToValueAtTime(pk, when + 0.001);
    g.gain.exponentialRampToValueAtTime(pk * 0.15, when + 0.01);
    g.gain.linearRampToValueAtTime(pk, when + 0.012);
    g.gain.exponentialRampToValueAtTime(pk * 0.15, when + 0.021);
    g.gain.linearRampToValueAtTime(pk, when + 0.023);
    g.gain.exponentialRampToValueAtTime(ENV.floor, when + 0.22);
    g.gain.setValueAtTime(0, when + 0.22);
    return finish([n], when, when + 0.22 + ENV.stopPad);
  },
  'dtb.hatc.v1'(ctx, out, ev, when) {
    const n = noiseSource(ctx, 'dtb.hatc.v1');
    const f = filter(ctx, 'highpass', 7000, 0.7);
    const g = ctx.createGain();
    n.connect(f); f.connect(g); g.connect(out);
    return finish([n], when, drumEnv(g, when, 0.45 * ev.vel, 0.06));
  },
  'dtb.hato.v1'(ctx, out, ev, when) {
    const n = noiseSource(ctx, 'dtb.hato.v1');
    const f = filter(ctx, 'highpass', 6500, 0.7);
    const g = ctx.createGain();
    n.connect(f); f.connect(g); g.connect(out);
    return finish([n], when, drumEnv(g, when, 0.35 * ev.vel, 0.38));
  },
  'dtb.clave.v1'(ctx, out, ev, when) {
    const o = osc(ctx, 'triangle', 2500, when);
    const g = ctx.createGain();
    o.connect(g); g.connect(out);
    return finish([o], when, drumEnv(g, when, 0.5 * ev.vel, 0.07));
  },
  'dtb.cowbell.v1'(ctx, out, ev, when) {
    const o1 = osc(ctx, 'square', 540, when);
    const o2 = osc(ctx, 'square', 800, when);
    const f = filter(ctx, 'bandpass', 1000, 1.2);
    const g = ctx.createGain();
    o1.connect(f); o2.connect(f); f.connect(g); g.connect(out);
    return finish([o1, o2], when, drumEnv(g, when, 0.3 * ev.vel, 0.3));
  },
  'dtb.shaker.v1'(ctx, out, ev, when) {
    const n = noiseSource(ctx, 'dtb.shaker.v1');
    const f = filter(ctx, 'bandpass', 6500, 0.8);
    const g = ctx.createGain();
    n.connect(f); f.connect(g); g.connect(out);
    const pk = 0.5 * ev.vel;
    g.gain.setValueAtTime(0, when);
    g.gain.linearRampToValueAtTime(pk, when + 0.015);
    g.gain.exponentialRampToValueAtTime(ENV.floor, when + 0.1);
    g.gain.setValueAtTime(0, when + 0.1);
    return finish([n], when, when + 0.1 + ENV.stopPad);
  },
};

const PITCHED = {
  'dtb.bass.v1'(ctx, out, ev, when, freq, rel) {
    const o = osc(ctx, 'sawtooth', freq, when);
    const f = filter(ctx, 'lowpass', 800, 3);
    const g = ctx.createGain();
    o.connect(f); f.connect(g); g.connect(out);
    return finish([o], when, pitchedEnv(g, when, 0.42 * ev.vel, ev.dur, rel, ev.cutAt));
  },
  'dtb.sub.v1'(ctx, out, ev, when, freq, rel) {
    const o = osc(ctx, 'sine', freq, when);
    const g = ctx.createGain();
    o.connect(g); g.connect(out);
    return finish([o], when, pitchedEnv(g, when, 0.6 * ev.vel, ev.dur, rel, ev.cutAt));
  },
  'dtb.lead.v1'(ctx, out, ev, when, freq, rel) {
    const o = osc(ctx, 'triangle', freq, when);
    const g = ctx.createGain();
    o.connect(g); g.connect(out);
    return finish([o], when, pitchedEnv(g, when, 0.38 * ev.vel, ev.dur, rel, ev.cutAt));
  },
  'dtb.square.v1'(ctx, out, ev, when, freq, rel) {
    const o = osc(ctx, 'square', freq, when);
    const f = filter(ctx, 'lowpass', 2400, 0.7);
    const g = ctx.createGain();
    o.connect(f); f.connect(g); g.connect(out);
    return finish([o], when, pitchedEnv(g, when, 0.2 * ev.vel, ev.dur, rel, ev.cutAt));
  },
  'dtb.pluck.v1'(ctx, out, ev, when, freq, rel) {
    const o = osc(ctx, 'sawtooth', freq, when);
    const f = filter(ctx, 'lowpass', 3200, 1);
    f.frequency.setValueAtTime(3200, when);
    f.frequency.exponentialRampToValueAtTime(500, when + 0.25);
    const g = ctx.createGain();
    o.connect(f); f.connect(g); g.connect(out);
    return finish([o], when, pitchedEnv(g, when, 0.3 * ev.vel, ev.dur, rel, ev.cutAt));
  },
  'dtb.keys.v1'(ctx, out, ev, when, freq, rel) {
    const o1 = osc(ctx, 'triangle', freq, when);
    const o2 = osc(ctx, 'sine', freq * 2, when);
    const g2 = ctx.createGain();
    g2.gain.value = 0.3;
    const g = ctx.createGain();
    o1.connect(g); o2.connect(g2); g2.connect(g); g.connect(out);
    return finish([o1, o2], when, pitchedEnv(g, when, 0.16 * ev.vel, ev.dur, rel, ev.cutAt));
  },
  'dtb.pad.v1'(ctx, out, ev, when, freq, rel) {
    const o1 = osc(ctx, 'sawtooth', freq * Math.pow(2, 6 / 1200), when);
    const o2 = osc(ctx, 'sawtooth', freq * Math.pow(2, -6 / 1200), when);
    const f = filter(ctx, 'lowpass', 1400, 0.7);
    const g = ctx.createGain();
    o1.connect(f); o2.connect(f); f.connect(g); g.connect(out);
    return finish([o1, o2], when, pitchedEnv(g, when, 0.08 * ev.vel, ev.dur, rel, ev.cutAt));
  },
};

// Start one timeline event at `when` (context time) into `out`.
export function startVoice(ctx, out, ev, when) {
  const def = SOUNDS[ev.sound];
  if (!def) throw new Error(`Unknown sound ${ev.sound}`);
  const cut = ev.cutAt !== undefined ? { ...ev, cutAt: when + (ev.cutAt - ev.t) } : ev;
  if (def.kind === 'drum') return DRUMS[ev.sound](ctx, out, cut, when);
  return PITCHED[ev.sound](ctx, out, cut, when, midiToHz(ev.midi), def.release);
}
