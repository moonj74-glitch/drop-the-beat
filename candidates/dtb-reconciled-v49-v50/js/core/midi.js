// MIDI export (Standard MIDI File, format 1). Pure: no DOM, audio or storage access.
// Consumes buildTimeline output exactly like the WAV render does, so onsets, swing,
// mutes and loop/arrangement sequencing can never drift between the two exports.
import { PPQ, TRACK_IDS, DRUM_TRACKS, TRACK_LABELS } from './constants.js';
import { buildTimeline } from './timeline.js';
import { renderName } from './names.js';

// One MIDI channel per pitched track; all drums share channel 10 (index 9), the
// General MIDI percussion channel, so a DAW shows the same layout as the mixer.
const CHANNEL = Object.freeze({ kick: 9, snare: 9, clap: 9, hatC: 9, hatO: 9, perc: 9, bass: 0, melody: 1, harmony: 2 });

// General MIDI percussion note numbers, keyed by sound id (drum events carry no pitch).
export const DRUM_NOTES = Object.freeze({
  'dtb.kick.v1': 36, 'dtb.snare.v1': 38, 'dtb.clap.v1': 39, 'dtb.hatc.v1': 42, 'dtb.hato.v1': 46,
  'dtb.clave.v1': 75, 'dtb.cowbell.v1': 56, 'dtb.shaker.v1': 70,
});

// General MIDI program numbers (byte value = program − 1) for the pitched sounds.
export const GM_PROGRAM = Object.freeze({
  'dtb.bass.v1': 38, 'dtb.sub.v1': 38, 'dtb.lead.v1': 80, 'dtb.square.v1': 80,
  'dtb.pluck.v1': 45, 'dtb.keys.v1': 4, 'dtb.pad.v1': 88,
});

const ascii = (s) => Array.from(s, (ch) => ch.charCodeAt(0) & 0x7f);
const u16 = (n) => [(n >>> 8) & 255, n & 255];
const u32 = (n) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];

// MIDI variable-length quantity (delta times and meta-event lengths).
function varint(n) {
  const out = [n & 0x7f];
  n = Math.floor(n / 128);
  while (n > 0) { out.unshift((n & 0x7f) | 0x80); n = Math.floor(n / 128); }
  return out;
}

const meta = (type, data) => [0xff, type, ...varint(data.length), ...data];

// Microseconds per quarter note, as the 3-byte big-endian tempo meta payload.
function tempoBytes(tempo) {
  const us = Math.round(60000000 / tempo);
  return [(us >>> 16) & 255, (us >>> 8) & 255, us & 255];
}

// Serialise tick-sorted {tick, bytes} entries as delta-timed events plus end-of-track.
function serializeTrack(events) {
  const out = [];
  let last = 0;
  for (const e of events) {
    out.push(...varint(e.tick - last), ...e.bytes);
    last = e.tick;
  }
  out.push(0x00, 0xff, 0x2f, 0x00);
  return out;
}

function chunk(id, body) {
  return [...ascii(id), ...u32(body.length), ...body];
}

/**
 * Encode a creation as a Standard MIDI File (format 1, division 96 PPQ).
 * @param creation the creation (supplies tempo, name and track list)
 * @param timeline buildTimeline(creation, opts) output — the same input the WAV render gets
 * @returns Uint8Array holding the complete .mid file
 *
 * Event contract (verified against js/core/timeline.js and js/core/schema.js):
 * - timeline events carry onsets/durations in SECONDS (t, dur) with swing already
 *   baked into t (timeline.js:67) and velocity normalised to 0..1 (timeline.js:73);
 *   they are converted to ticks with Math.round(sec / timeline.secPerTick). A swung
 *   sixteenth therefore lands on its delayed tick, rounded to the nearest whole tick
 *   because MIDI ticks are integers (exact at swing 50 and 75: +0 and +12 ticks).
 * - Note length is the notated gate; the audio engine's monophonic retrigger cuts
 *   (cutAt) are a playback artifact and are not exported.
 * - Muted and zero-level tracks are already absent from the timeline, so they export
 *   as empty named tracks; all nine game tracks always appear in TRACK_IDS order,
 *   keeping DAW track indices aligned with the mixer.
 * - Format 1 with a conductor track (name, tempo, time-signature changes) plus one
 *   track per game track: one global BPM means a single tempo event at tick 0, and
 *   per-track chunks let a DAW keep the game's nine-track layout.
 */
export function encodeMidi(creation, timeline) {
  const spt = timeline.secPerTick;
  const toTick = (sec) => Math.round(sec / spt);

  // Track 0: conductor — name, tempo, time-signature changes, no notes.
  const conductor = [
    { tick: 0, bytes: meta(0x03, ascii(renderName(creation.name))) },
    { tick: 0, bytes: meta(0x51, tempoBytes(creation.tempo)) },
  ];
  let meterKey = null;
  for (const bar of timeline.bars) {
    const key = `${bar.meter.num}/${bar.meter.den}`;
    if (key === meterKey) continue;
    meterKey = key;
    conductor.push({ tick: toTick(bar.t), bytes: meta(0x58, [bar.meter.num, Math.round(Math.log2(bar.meter.den)), 24, 8]) });
  }
  conductor.sort((a, b) => a.tick - b.tick);

  // Tracks 1..9: one per game track, in TRACK_IDS order.
  const bodies = TRACK_IDS.map((id) => {
    const chan = CHANNEL[id];
    const events = [];
    const mine = timeline.events.filter((e) => e.track === id);
    if (mine.length && !DRUM_TRACKS.includes(id) && GM_PROGRAM[mine[0].sound] !== undefined) {
      events.push({ tick: 0, ord: -1, bytes: [0xc0 | chan, GM_PROGRAM[mine[0].sound]] });
    }
    for (const ev of mine) {
      const on = toTick(ev.t);
      const off = on + Math.max(1, Math.round(ev.dur / spt));
      const vel = Math.min(127, Math.max(1, Math.round(ev.vel * 127)));
      const pitch = ev.midi !== undefined ? ev.midi : (DRUM_NOTES[ev.sound] ?? 60);
      events.push({ tick: on, ord: 1, bytes: [0x90 | chan, pitch, vel] });
      events.push({ tick: off, ord: 0, bytes: [0x80 | chan, pitch, 64] });
    }
    // Note-offs sort before note-ons at the same tick so repeated pitches never stick.
    events.sort((a, b) => a.tick - b.tick || a.ord - b.ord);
    return serializeTrack([{ tick: 0, bytes: meta(0x03, ascii(TRACK_LABELS[id])) }, ...events]);
  });

  const tracks = [serializeTrack(conductor), ...bodies];
  const all = [...ascii('MThd'), ...u32(6), ...u16(1), ...u16(tracks.length), ...u16(PPQ)];
  for (const body of tracks) all.push(...chunk('MTrk', body));
  return Uint8Array.from(all);
}

/**
 * Export a creation to MIDI, mirroring exportWav's result shape (without the Blob:
 * the UI wraps `bytes` itself, keeping this module free of browser APIs).
 * opts.scope 'pattern' (with loops 1/2/4/8) or 'arrangement'; opts.patternId; opts.loops.
 */
export function exportMidi(creation, { scope = 'pattern', patternId, loops = 1 } = {}) {
  const timeline = buildTimeline(creation, { scope, patternId, loops });
  if (!timeline.events.length) {
    // DRAFT WORDING — awaiting Jason's review
    return { state: 'FAILED', reason: 'empty', message: 'There are no notes to export.' };
  }
  const bytes = encodeMidi(creation, timeline);
  return { state: 'READY', bytes, revision: creation.revision, eventCount: timeline.events.length, musicEnd: timeline.musicEnd };
}
