import test from 'node:test';
import assert from 'node:assert/strict';
import { encodeMidi, exportMidi, DRUM_NOTES } from '../../js/core/midi.js';
import { buildTimeline, isSwungTick } from '../../js/core/timeline.js';
import { buildCreation } from '../../js/core/build.js';
import { setTrack } from '../../js/core/model.js';
import { validateCreation } from '../../js/core/schema.js';
import { renderName } from '../../js/core/names.js';
import { PPQ, SIXTEENTH, TRACK_IDS, TRACK_LABELS } from '../../js/core/constants.js';

// --- minimal Standard MIDI File parser (test-only): reads our own output back ---
function parseMidi(bytes) {
  const b = bytes;
  let p = 0;
  const u32 = () => { const v = b[p] * 16777216 + b[p + 1] * 65536 + b[p + 2] * 256 + b[p + 3]; p += 4; return v; };
  const u16 = () => { const v = b[p] * 256 + b[p + 1]; p += 2; return v; };
  const str = (n) => { let s = ''; for (let i = 0; i < n; i++) s += String.fromCharCode(b[p++]); return s; };
  const varint = () => {
    let v = 0; let len = 0;
    for (;;) { const x = b[p++]; len++; v = v * 128 + (x & 0x7f); if ((x & 0x80) === 0) return { v, len }; }
  };
  assert.equal(str(4), 'MThd', 'header chunk magic');
  const hlen = u32();
  const format = u16();
  const ntrks = u16();
  const division = u16();
  p += hlen - 6;
  const tracks = [];
  for (let t = 0; t < ntrks; t++) {
    assert.equal(str(4), 'MTrk', `track ${t} chunk magic`);
    const len = u32();
    const end = p + len;
    const events = [];
    let tick = 0;
    let status = 0;
    let maxVarintLen = 1;
    while (p < end) {
      const d = varint();
      maxVarintLen = Math.max(maxVarintLen, d.len);
      tick += d.v;
      if (b[p] >= 0x80) status = b[p++]; // else: running status, reuse previous
      if (status === 0xff) {
        const type = b[p++];
        const l = varint();
        const data = Array.from(b.slice(p, p + l.v));
        p += l.v;
        events.push({ tick, kind: 'meta', type, data });
        if (type === 0x2f) break; // end of track
      } else if (status === 0xf0 || status === 0xf7) {
        p += varint().v;
        events.push({ tick, kind: 'sysex' });
      } else {
        const hi = status & 0xf0;
        const n = hi === 0xc0 || hi === 0xd0 ? 1 : 2;
        const d1 = b[p++];
        const d2 = n === 2 ? b[p++] : undefined;
        const kind = hi === 0x90 ? 'on' : hi === 0x80 ? 'off' : hi === 0xc0 ? 'program' : 'other';
        events.push({ tick, kind, chan: status & 0x0f, d1, d2 });
      }
    }
    p = end;
    tracks.push({ events, maxVarintLen });
  }
  return { format, ntrks, division, tracks };
}

const textOf = (ev) => ev.data.map((x) => String.fromCharCode(x)).join('');
const trackIndex = (id) => 1 + TRACK_IDS.indexOf(id);

// Pair note-ons with note-offs (FIFO per pitch) and verify nothing is left open.
function notesOf(track) {
  const open = new Map();
  const notes = [];
  for (const e of track.events) {
    if (e.kind === 'on') {
      if (!open.has(e.d1)) open.set(e.d1, []);
      open.get(e.d1).push({ on: e.tick, vel: e.d2, chan: e.chan });
    } else if (e.kind === 'off') {
      const queue = open.get(e.d1);
      assert.ok(queue && queue.length, `note-off without note-on for pitch ${e.d1}`);
      const n = queue.shift();
      notes.push({ pitch: e.d1, on: n.on, off: e.tick, gate: e.tick - n.on, vel: n.vel, chan: n.chan });
    }
  }
  for (const [pitch, queue] of open) assert.equal(queue.length, 0, `pitch ${pitch} left hanging`);
  return notes;
}

function findSeq(bytes, seq) {
  outer: for (let i = 0; i <= bytes.length - seq.length; i++) {
    for (let j = 0; j < seq.length; j++) if (bytes[i + j] !== seq[j]) continue outer;
    return i;
  }
  return -1;
}

const simple = () => buildCreation({ tempo: 120, lanes: { kick: [1, 5, 9, 13], snare: [5, 13] }, bass: [[1, 36], [3, 43]] }, { seed: 't/midi-simple' });

test('midi: header is a valid format-1 file at 96 PPQ, conductor plus nine named track chunks, each ended', () => {
  const c = simple();
  validateCreation(c);
  const bytes = encodeMidi(c, buildTimeline(c));
  assert.ok(bytes instanceof Uint8Array);
  assert.deepEqual(Array.from(bytes.slice(0, 4)), [0x4d, 0x54, 0x68, 0x64], 'MThd');
  assert.deepEqual(Array.from(bytes.slice(14, 18)), [0x4d, 0x54, 0x72, 0x6b], 'MTrk');
  const m = parseMidi(bytes);
  assert.equal(m.format, 1);
  assert.equal(m.division, PPQ);
  assert.equal(m.ntrks, 1 + TRACK_IDS.length);
  assert.equal(textOf(m.tracks[0].events.find((e) => e.kind === 'meta' && e.type === 0x03)), renderName(c.name));
  TRACK_IDS.forEach((id, k) => {
    assert.equal(textOf(m.tracks[1 + k].events.find((e) => e.kind === 'meta' && e.type === 0x03)), TRACK_LABELS[id]);
  });
  for (const t of m.tracks) {
    const last = t.events.at(-1);
    assert.ok(last.kind === 'meta' && last.type === 0x2f, 'every track ends with end-of-track');
  }
});

test('midi: delta times use multi-byte varints and land on the exact ticks', () => {
  // step 9 of a 16-step bar sits at tick 192, so the gap after the first note-off is 168 (> 127)
  const c = buildCreation({ tempo: 120, lanes: { kick: [1, 9] } }, { seed: 't/midi-varint' });
  const bytes = encodeMidi(c, buildTimeline(c));
  const m = parseMidi(bytes);
  const kick = m.tracks[trackIndex('kick')];
  assert.ok(kick.maxVarintLen >= 2, 'a delta time needed more than one byte');
  const notes = notesOf(kick);
  assert.deepEqual(notes.map((n) => n.on), [0, 192]);
  assert.deepEqual(notes.map((n) => n.gate), [SIXTEENTH, SIXTEENTH]);
  // raw bytes: delta 168 = 0x81 0x28, then note-on ch 10 (0x99), GM kick 36, velocity 100
  assert.ok(findSeq(bytes, [0x81, 0x28, 0x99, 36, 100]) >= 0, 'multi-byte delta 168 before the second note-on');
});

test('midi: note on/offs pair up, offs precede ons at the same tick, drums share channel 10', () => {
  const c = buildCreation({ tempo: 120, lanes: { kick: [1, 2] }, bass: [[1, 36], [2, 36]] }, { seed: 't/midi-pair' });
  const m = parseMidi(encodeMidi(c, buildTimeline(c)));
  const bassTrack = m.tracks[trackIndex('bass')];
  const at24 = bassTrack.events.filter((e) => e.tick === 24 && (e.kind === 'on' || e.kind === 'off')).map((e) => e.kind);
  assert.deepEqual(at24, ['off', 'on'], 'the old note ends before the repeated pitch restarts');
  const bass = notesOf(bassTrack);
  assert.deepEqual(bass.map((n) => [n.on, n.off, n.pitch, n.vel, n.chan]), [[0, 24, 36, 100, 0], [24, 48, 36, 100, 0]]);
  const prog = bassTrack.events.find((e) => e.kind === 'program');
  assert.deepEqual([prog.tick, prog.chan, prog.d1], [0, 0, 38], 'bass gets a GM program change at tick 0');
  const kick = notesOf(m.tracks[trackIndex('kick')]);
  assert.ok(kick.length === 2 && kick.every((n) => n.chan === 9), 'drums on GM channel 10 (index 9)');
  assert.ok(kick.every((n) => n.pitch === DRUM_NOTES['dtb.kick.v1']), 'kick maps to its GM percussion note');
});

test('midi: tempo meta event matches the creation BPM, including the 40 and 240 extremes', () => {
  for (const [tempo, us] of [[40, 1500000], [120, 500000], [240, 250000]]) {
    const c = buildCreation({ tempo, lanes: { kick: [1] } }, { seed: `t/midi-tempo-${tempo}` });
    const m = parseMidi(encodeMidi(c, buildTimeline(c)));
    const ev = m.tracks[0].events.find((e) => e.kind === 'meta' && e.type === 0x51);
    assert.ok(ev, `tempo ${tempo}: meta 0x51 present`);
    assert.equal(ev.tick, 0);
    assert.deepEqual(ev.data, [(us >>> 16) & 255, (us >>> 8) & 255, us & 255], `tempo ${tempo} = ${us} µs/quarter`);
  }
});

test('midi: a full small creation round-trips through the parser back to the same notes', () => {
  const c = buildCreation({
    tempo: 100, swing: 75,
    lanes: { kick: [1, 5, 9, 13], snare: [5, 13], hatC: [2, 4, 6] },
    bass: [[2, 36], [4, 43]],
    melody: [[1, 60], [3, 64]],
    chords: ['C'],
  }, { seed: 't/midi-round' });
  validateCreation(c);
  const m = parseMidi(encodeMidi(c, buildTimeline(c)));
  const swingTicks = Math.round((2 * (c.swing / 100) - 1) * SIXTEENTH); // 12 at swing 75
  const expected = [];
  for (const e of c.patterns[0].events) {
    const tr = c.tracks.find((t) => t.id === e.track);
    expected.push({
      track: e.track,
      on: e.on + (isSwungTick(e.on) ? swingTicks : 0),
      gate: e.gate,
      vel: e.vel,
      pitch: e.midi !== undefined ? e.midi : DRUM_NOTES[tr.sound],
    });
  }
  const actual = [];
  TRACK_IDS.forEach((id, k) => {
    for (const n of notesOf(m.tracks[1 + k])) actual.push({ track: id, on: n.on, gate: n.gate, vel: n.vel, pitch: n.pitch });
  });
  const key = (n) => `${n.track}|${n.on}|${n.gate}|${n.vel}|${n.pitch}`;
  assert.deepEqual(actual.map(key).sort(), expected.map(key).sort());
  // the swung closed hats really did move: steps 2/4/6 sit at 24/72/120, +12 each
  const hats = notesOf(m.tracks[trackIndex('hatC')]);
  assert.deepEqual(hats.map((n) => n.on), [36, 84, 132]);
});

test('midi: edge cases — empty creation, swing 50/75, loops, muted tracks, mixed-meter arrangement', () => {
  // empty creation: exportMidi refuses like exportWav, but the raw encoder still emits a valid file
  const empty = buildCreation({ tempo: 96 }, { seed: 't/midi-empty' });
  const r = exportMidi(empty);
  assert.equal(r.state, 'FAILED');
  assert.equal(r.reason, 'empty');
  const m0 = parseMidi(encodeMidi(empty, buildTimeline(empty)));
  assert.equal(m0.ntrks, 1 + TRACK_IDS.length);
  assert.ok(m0.tracks.every((t) => !t.events.some((e) => e.kind === 'on')), 'no note events in an empty file');

  // swing 50 adds nothing; swing 75 delays the swung sixteenths by exactly 12 ticks
  for (const [swing, delay] of [[50, 0], [75, 12]]) {
    const c = buildCreation({ tempo: 120, swing, lanes: { hatC: [1, 2, 3] } }, { seed: `t/midi-swing-${swing}` });
    const notes = notesOf(parseMidi(encodeMidi(c, buildTimeline(c))).tracks[trackIndex('hatC')]);
    assert.deepEqual(notes.map((n) => n.on), [0, 24 + delay, 48], `swing ${swing}`);
  }

  // loops repeat the pattern at exact pattern-length offsets (one 4/4 bar = 384 ticks)
  const c = buildCreation({ tempo: 120, lanes: { kick: [1] } }, { seed: 't/midi-loops' });
  const two = notesOf(parseMidi(encodeMidi(c, buildTimeline(c, { loops: 2 }))).tracks[trackIndex('kick')]);
  assert.deepEqual(two.map((n) => n.on), [0, 384]);

  // muted tracks export as empty named tracks, exactly as the WAV render goes silent
  const muted = setTrack(c, 'kick', { mute: true });
  const mm = parseMidi(encodeMidi(muted, buildTimeline(muted)));
  assert.deepEqual(notesOf(mm.tracks[trackIndex('kick')]), []);
  assert.equal(textOf(mm.tracks[trackIndex('kick')].events.find((e) => e.kind === 'meta' && e.type === 0x03)), TRACK_LABELS.kick);

  // arrangement scope follows the sections; a meter change emits a new time signature
  const song = buildCreation({
    tempo: 120,
    patterns: { W: { meter: [3, 4], lanes: { kick: [1] } }, F: { lanes: { snare: [1] } } },
    main: 'W',
    sections: [['W', 1, 'verse'], ['F', 1, 'chorus']],
  }, { seed: 't/midi-arr' });
  validateCreation(song);
  const m = parseMidi(encodeMidi(song, buildTimeline(song, { scope: 'arrangement' })));
  const sigs = m.tracks[0].events.filter((e) => e.kind === 'meta' && e.type === 0x58);
  assert.deepEqual(sigs.map((e) => [e.tick, e.data[0], e.data[1]]), [[0, 3, 2], [288, 4, 2]], '3/4 then 4/4 at the section boundary');
  assert.deepEqual(notesOf(m.tracks[trackIndex('kick')]).map((n) => n.on), [0]);
  assert.deepEqual(notesOf(m.tracks[trackIndex('snare')]).map((n) => n.on), [288]);

  // exportMidi's READY shape mirrors exportWav (minus the Blob)
  const ok = exportMidi(simple());
  assert.equal(ok.state, 'READY');
  assert.ok(ok.bytes instanceof Uint8Array);
  assert.equal(ok.revision, 1);
  assert.equal(ok.eventCount, 8);
});
