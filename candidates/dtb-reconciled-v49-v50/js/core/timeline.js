// THE event-timeline generator. Pure. Live playback and WAV export both consume its output;
// nothing else computes note onsets, swing, mutes or retrigger cuts.
import { PPQ, SIXTEENTH, MONO_TRACKS, TRACK_IDS } from './constants.js';
import { resolveParams, voiceLength, releaseOf, ENV } from './sounds.js';
import { barTicks, patternTicks } from './music.js';
import { hpfOf } from './hpf.js';

const TRACK_ORDER = Object.fromEntries(TRACK_IDS.map((t, i) => [t, i]));

export function secPerTick(tempo) {
  return 60 / (tempo * PPQ);
}

// Swing delays one-based even sixteenth steps (2, 4, 6 … = zero-based odd, i.e. on % 48 === 24)
// by (2 × swing − 1) step durations, swing given as a fraction 0.50–0.75.
export function swingDelaySec(tempo, swingPercent) {
  return (2 * (swingPercent / 100) - 1) * SIXTEENTH * secPerTick(tempo);
}
export const isSwungTick = (on) => on % (2 * SIXTEENTH) === SIXTEENTH;

function sequenceFor(c, scope, patternId, loops) {
  const byId = new Map(c.patterns.map((p) => [p.id, p]));
  const seq = [];
  if (scope === 'arrangement' && c.sections.length) {
    c.sections.forEach((s, si) => {
      for (let r = 0; r < s.repeats; r++) seq.push({ pattern: byId.get(s.pattern), section: si, repeat: r });
    });
  } else {
    const p = byId.get(patternId || c.main);
    for (let r = 0; r < loops; r++) seq.push({ pattern: p, section: -1, repeat: r });
  }
  return seq;
}

/**
 * @param c creation
 * @param opts.scope 'pattern' | 'arrangement'
 * @param opts.patternId pattern for 'pattern' scope (defaults to main)
 * @param opts.loops repetitions for 'pattern' scope (1, 2, 4, 8 for export)
 * @param opts.solo track id: live listening aid only (export never passes it)
 * @param opts.bypass true: leave out the Studio low cuts (live A/B listening aid; export never passes it)
 * @param opts.continueLoop live looping: the pattern repeats after this cycle, so a
 *        monophonic note at the end is cut by the next cycle's first note exactly as an
 *        exported multi-loop render does at its internal boundaries.
 */
export function buildTimeline(c, opts = {}) {
  const { scope = 'pattern', patternId, loops = 1, solo = null, continueLoop = false, bypass = false } = opts;
  const spt = secPerTick(c.tempo);
  const swing = swingDelaySec(c.tempo, c.swing);
  const tracks = Object.fromEntries(c.tracks.map((t) => [t.id, t]));
  const lowCut = Object.fromEntries(c.tracks.map((t) => [t.id, bypass ? 0 : hpfOf(c, t.id)]));
  const seq = sequenceFor(c, scope, patternId, loops);
  const events = [];
  const bars = [];
  let tick = 0;
  for (const item of seq) {
    const p = item.pattern;
    const bt = barTicks(p.meter);
    for (let b = 0; b < p.bars; b++) {
      bars.push({ t: (tick + b * bt) * spt, index: bars.length, patternId: p.id, section: item.section, meter: p.meter, ticks: bt, barInPattern: b });
    }
    for (const e of p.events) {
      const tr = tracks[e.track];
      if (solo ? e.track !== solo : tr.mute) continue;
      if (tr.level <= 0) continue;
      let t = (tick + e.on) * spt;
      if (isSwungTick(e.on)) t += swing;
      const ev = {
        t,
        dur: e.gate * spt,
        sound: tr.sound,
        params: resolveParams(tr.sound, tr.params),
        vel: e.vel / 127,
        track: e.track,
        gain: tr.level,
        pan: tr.pan,
      };
      if (e.midi !== undefined) ev.midi = e.midi;
      if (lowCut[e.track]) ev.hpf = lowCut[e.track];
      events.push(ev);
    }
    tick += patternTicks(p);
  }
  const musicEnd = tick * spt;
  events.sort((a, b) => a.t - b.t || TRACK_ORDER[a.track] - TRACK_ORDER[b.track] || (a.midi ?? 0) - (b.midi ?? 0));

  // Monophonic retrigger: if the next note on the same track starts before this one has
  // finished releasing, this one is cut at the next onset with a short documented fade.
  for (const track of MONO_TRACKS) {
    const list = events.filter((e) => e.track === track);
    for (let i = 0; i < list.length; i++) {
      const ev = list[i];
      let nextT = i + 1 < list.length ? list[i + 1].t : null;
      if (nextT === null && continueLoop && list.length) nextT = list[0].t + musicEnd;
      if (nextT !== null && nextT < ev.t + ev.dur + releaseOf(ev.sound)) ev.cutAt = nextT;
    }
  }

  let end = musicEnd;
  for (const ev of events) {
    const stop = ev.cutAt !== undefined ? ev.cutAt + ENV.retriggerFade + ENV.stopPad : ev.t + voiceLength(ev.sound, ev.params, ev.dur);
    ev.end = stop;
    if (stop > end) end = stop;
  }
  return { events, musicEnd, end, tail: end - musicEnd, bars, secPerTick: spt, swingSec: swing, ticks: tick };
}

// The tick a player hears at `sec`, for playheads: a swung in-between step starts only when its
// delayed notes do, so until then the step before it is still the one playing.
export function heardTick(timeline, sec) {
  const tick = sec / timeline.secPerTick;
  const step = Math.floor(tick / SIXTEENTH) * SIXTEENTH;
  return isSwungTick(step) && (tick - step) * timeline.secPerTick < (timeline.swingSec || 0) ? step - 1e-6 : tick;
}

export function barAt(timeline, sec) {
  let lo = 0;
  for (let i = 0; i < timeline.bars.length; i++) if (timeline.bars[i].t <= sec + 1e-9) lo = i;
  return timeline.bars[lo] || null;
}
