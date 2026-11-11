// The Studio module: song writer, helpers, sessions and Studio workspace data (pure parts).
import test from 'node:test';
import assert from 'node:assert/strict';
import { generateSong, MOOD_IDS, FORM_IDS, FORMS, MOODS, PROGRESSIONS, fillProgression, writeBassFromChords, suggestMelody, chordsOf, isStudioSong } from '../../js/studio/songgen.js';
import { SESSIONS, checkAll, checkSession, cleanSessionMet, newlyMet, songSeconds } from '../../js/studio/sessions.js';
import { withStudio, studioExt, metSessions, seededBytes, formatTime } from '../../js/studio/state.js';
import { validateCreation, validateEnvelope } from '../../js/core/schema.js';
import { newWorkspace, putCreation } from '../../js/core/workspace.js';
import { MELODY_ROWS, BASS_CHOICES, CHORD_NAMES } from '../../js/core/music.js';
import { EIGHTH } from '../../js/core/constants.js';
import * as M from '../../js/core/model.js';
import { PORTRAIT_IDS, knobsArt } from '../../js/ui/art.js';
import { MENTORS } from '../../js/content/lessons.js';

const rnd = (seed = 1) => seededBytes(seed);

test('every mood and form writes a valid, editable song tagged for the Studio', () => {
  for (const mood of MOOD_IDS) {
    for (const form of FORM_IDS) {
      const c = generateSong({ mood, form, random: rnd(mood.length * 31 + form.length) });
      validateCreation(c);
      assert.ok(isStudioSong(c));
      assert.deepEqual(c.ext.studio, { v: 1, mood, form });
      assert.equal(c.origin.kind, 'free');
      assert.equal(c.tempo, MOODS[mood].tempo);
      assert.deepEqual(c.sections.map((s) => s.role), FORMS[form].order, `${mood}/${form} sections`);
      assert.ok(c.patterns.length <= 8);
      for (const p of c.patterns) {
        assert.equal(p.bars, 4);
        for (const e of p.events) {
          if (e.track === 'melody') { assert.ok(MELODY_ROWS.includes(e.midi), 'melody on the editor rows'); assert.equal(e.on % EIGHTH, 0, 'melody on the eighth grid'); }
          if (e.track === 'bass') assert.ok(BASS_CHOICES.includes(e.midi), 'bass on the bass choices');
        }
        for (const ch of chordsOf(p)) assert.ok(ch === null || CHORD_NAMES.includes(ch), 'chords are C, F, G or Am');
      }
      // mono parts never overlap (each note ends by the next onset)
      for (const p of c.patterns) for (const tr of ['melody']) {
        const ev = p.events.filter((e) => e.track === tr).sort((a, b) => a.on - b.on);
        for (let i = 1; i < ev.length; i++) assert.ok(ev[i - 1].on + ev[i - 1].gate <= ev[i].on, `${tr} overlap in ${mood}`);
      }
    }
  }
});

test('the same random bytes write the same song; different bytes usually write a different tune', () => {
  const a = generateSong({ mood: 'chill', form: 'full', random: rnd(5) });
  const b = generateSong({ mood: 'chill', form: 'full', random: rnd(5) });
  assert.deepEqual(a, b);
  const tunes = new Set([1, 2, 3, 4, 5, 6].map((s) => JSON.stringify(generateSong({ mood: 'sunny', form: 'short', random: rnd(s * 101) }).patterns[1].events.filter((e) => e.track === 'melody'))));
  assert.ok(tunes.size > 1);
});

test('songs the Studio writes never meet a session by themselves', () => {
  for (const mood of MOOD_IDS) for (const form of FORM_IDS) {
    for (const seed of [1, 2, 3]) {
      const c = generateSong({ mood, form, random: rnd(seed * 7 + mood.length) });
      const met = Object.entries(checkAll(c)).filter(([, v]) => v).map(([k]) => k);
      assert.deepEqual(met, [], `${mood}/${form}/${seed}`);
      assert.ok(songSeconds(c) < 120);
    }
  }
});

test('each session check passes after the edit it asks for', () => {
  let c = generateSong({ mood: 'sunny', form: 'full', random: rnd(9) });
  const verse = c.sections[1].pattern;
  const chorusIdx = c.sections.map((s) => s.role).lastIndexOf('chorus');
  // wide
  c = M.setTrack(M.setTrack(c, 'hatC', { pan: -0.4 }), 'perc', { pan: 0.5 });
  assert.ok(checkSession('wide', c));
  // fill: snare on steps 9, 11, 14 and 16 of the verse's last bar
  for (const step of [56, 58, 61, 63]) c = M.toggleStep(c, verse, 'snare', step, 24);
  assert.ok(checkSession('fill', c));
  // walk: three different bass notes in bar 1
  c = M.toggleStep(c, verse, 'bass', 4, 24, { midi: 40 });
  c = M.toggleStep(c, verse, 'bass', 6, 24, { midi: 38 });
  assert.ok(checkSession('walk', c));
  // break: a break section with no kick
  let r = M.addPattern(c, { bars: 1 });
  c = M.toggleStep(r.creation, r.patternId, 'hatC', 0, 24);
  c = M.addSection(c, { pattern: r.patternId, role: 'break', index: 3 }).creation;
  assert.ok(checkSession('break', c));
  // finish
  const sections = c.sections.slice();
  const last = sections.map((s) => s.role).lastIndexOf('chorus');
  c = M.updateSection(c, sections[last].id, { repeats: 2 });
  assert.ok(checkSession('finish', c));
  assert.ok(chorusIdx >= 0);
  // lead
  c = M.setTrack(c, 'melody', { level: 0.8 });
  assert.ok(checkSession('lead', c));
  assert.ok(!checkSession('lead', M.setTrack(c, 'melody', { mute: true })), 'muted melody does not count');
  // swing
  c = M.setSwing(c, 60);
  assert.ok(checkSession('swing', c));
  // radio
  c = M.setTempo(c, 60);
  assert.ok(songSeconds(c) >= 120);
  assert.ok(checkSession('radio', c));
  validateCreation(c);
});

test('session bookkeeping: only edits that newly pass count, once each, known ids only', () => {
  assert.deepEqual(newlyMet({ swing: false, wide: true }, { swing: true, wide: true }, []), ['swing']);
  assert.deepEqual(newlyMet({ swing: false }, { swing: true }, ['swing']), []);
  assert.deepEqual(cleanSessionMet(['radio', 'nope', 'wide', 'wide', 3]), ['wide', 'radio']);
  assert.deepEqual(cleanSessionMet('x'), []);
  assert.equal(SESSIONS.length, 8);
});

test('Studio workspace data merges into ext and keeps the beat machine data; envelope stays valid', () => {
  let ws = newWorkspace(rnd(3));
  ws = { ...ws, ext: { machine: { creation: null, met: ['four'] } } };
  ws = withStudio(ws, { met: ['swing'] });
  ws = withStudio(ws, { met: [...metSessions(ws), 'wide'] });
  assert.deepEqual(ws.ext.machine, { creation: null, met: ['four'] });
  assert.deepEqual(studioExt(ws).met, ['swing', 'wide']);
  assert.deepEqual(metSessions(ws), ['wide', 'swing']);
  ws = putCreation(ws, generateSong({ mood: 'dreamy', form: 'full', random: rnd(4) }));
  validateEnvelope(ws);
});

test('desk helpers: chord progression, bass from chords and melody suggestions stay editable and valid', () => {
  let c = M.newCreation({ random: rnd(8) });
  const r = M.addPattern(c, { bars: 4, random: rnd(9) });
  c = r.creation;
  const pid = r.patternId;
  assert.equal(writeBassFromChords(c, pid), c, 'no chords yet: nothing to write from');
  c = fillProgression(c, pid, PROGRESSIONS[0].chords);
  assert.deepEqual(chordsOf(M.getPattern(c, pid)), ['C', 'G', 'Am', 'F']);
  c = writeBassFromChords(c, pid, 'pop');
  const bass = M.getPattern(c, pid).events.filter((e) => e.track === 'bass');
  assert.equal(bass.filter((e) => e.on === 0)[0].midi, 36, 'bar 1 starts on the C root');
  c = suggestMelody(c, pid, { role: 'chorus', random: rnd(10) });
  const mel = M.getPattern(c, pid).events.filter((e) => e.track === 'melody');
  assert.ok(mel.length >= 8 && mel.every((e) => MELODY_ROWS.includes(e.midi)));
  validateCreation(c);
  // 3/4 patterns are left alone by the 4/4 helpers
  const w = M.addPattern(c, { meter: { num: 3, den: 4 }, bars: 2, random: rnd(11) });
  let c3 = fillProgression(w.creation, w.patternId, ['C', 'F']);
  assert.equal(suggestMelody(c3, w.patternId, { random: rnd(12) }), c3);
});

test('formatTime and seeded bytes', () => {
  assert.equal(formatTime(0), '0:00');
  assert.equal(formatTime(125.4), '2:05');
  assert.deepEqual([...seededBytes(42)(4)], [...seededBytes(42)(4)]);
});

test('every mentor has an original portrait; Knobs has its own art', () => {
  for (const id of Object.keys(MENTORS)) assert.ok(PORTRAIT_IDS.includes(id), id);
  assert.equal(typeof knobsArt, 'function');
});
