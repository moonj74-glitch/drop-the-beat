// Studio sessions: eight optional jobs Knobs leaves for you on a song. Pure checks on a
// creation. A session counts only when an edit makes it pass (the state a song arrives in
// never counts), and the songs the Studio writes never meet any of them by themselves.
import { getPattern, arrangementTicks, getTrack } from '../core/model.js';
import { barTicks } from '../core/music.js';
import { secPerTick, isSwungTick } from '../core/timeline.js';

const used = (c) => (c.sections.length ? [...new Set(c.sections.map((s) => s.pattern))] : [c.main]).map((id) => getPattern(c, id)).filter(Boolean);

export function songSeconds(c) {
  if (!c.sections.length) return 0;
  return arrangementTicks(c) * secPerTick(c.tempo);
}

export const SESSIONS = Object.freeze([
  {
    id: 'wide', title: 'Wide mix',
    ask: 'Pan one part at least 30% left and another at least 30% right.',
    knobs: 'You have two speakers. Give each one something to do.',
    check: (c) => c.tracks.some((t) => !t.mute && t.pan <= -0.3) && c.tracks.some((t) => !t.mute && t.pan >= 0.3),
  },
  {
    id: 'fill', title: 'Drum fill',
    ask: 'In the last bar of a pattern your song uses, put snare or clap hits on at least 4 different steps in the second half of the bar.',
    knobs: 'A fill is a drum signal: something new is coming.',
    check: (c) => used(c).some((p) => {
      const bt = barTicks(p.meter);
      const start = (p.bars - 1) * bt;
      const ons = new Set(p.events.filter((e) => (e.track === 'snare' || e.track === 'clap') && e.on >= start + bt / 2 && e.on < start + bt).map((e) => e.on));
      return ons.size >= 4;
    }),
  },
  {
    id: 'walk', title: 'Walking bass',
    ask: 'Give one bar of bass at least 3 different notes.',
    knobs: 'Bass can move, not just sit on the root. Take it for a walk.',
    check: (c) => used(c).some((p) => {
      const bt = barTicks(p.meter);
      for (let b = 0; b < p.bars; b++) {
        const pitches = new Set(p.events.filter((e) => e.track === 'bass' && e.on >= b * bt && e.on < (b + 1) * bt).map((e) => e.midi));
        if (pitches.size >= 3) return true;
      }
      return false;
    }),
  },
  {
    id: 'break', title: 'Drop it out',
    ask: 'Add a Break section whose pattern has no kick drum (but still plays something).',
    knobs: 'Take the kick away for a moment. When it comes back, it hits harder.',
    check: (c) => c.sections.some((s) => {
      if (s.role !== 'break') return false;
      const p = getPattern(c, s.pattern);
      return !!p && p.events.length > 0 && !p.events.some((e) => e.track === 'kick');
    }),
  },
  {
    id: 'finish', title: 'Big finish',
    ask: 'Make the last chorus play twice in a row.',
    knobs: 'Say the best part one more time before you leave.',
    check: (c) => {
      let i = -1;
      c.sections.forEach((s, k) => { if (s.role === 'chorus') i = k; });
      if (i < 0) return false;
      return c.sections[i].repeats >= 2 || (i > 0 && c.sections[i - 1].role === 'chorus');
    },
  },
  {
    id: 'lead', title: 'Lead up front',
    ask: 'Set the melody level at least 25 points above the harmony level, with the melody unmuted.',
    knobs: 'The tune is the part people sing back. Let it sit on top.',
    check: (c) => {
      const mel = getTrack(c, 'melody');
      const har = getTrack(c, 'harmony');
      const hasMelody = used(c).some((p) => p.events.some((e) => e.track === 'melody'));
      return hasMelody && !mel.mute && Math.round(mel.level * 100) - Math.round(har.level * 100) >= 25;
    },
  },
  {
    id: 'swing', title: 'Find the swing',
    ask: 'Set swing to 60% or more, with some notes on the in-between sixteenths for it to move.',
    knobs: 'Swing delays every second sixteenth a little. Same notes, looser feel.',
    check: (c) => c.swing >= 60 && used(c).some((p) => p.events.some((e) => isSwungTick(e.on))),
  },
  {
    id: 'radio', title: 'Radio length',
    ask: 'Make the whole song at least 2 minutes long (add sections or repeats, or slow it down).',
    knobs: 'Two minutes. Plenty of time to say something.',
    check: (c) => songSeconds(c) >= 120,
  },
]);

export const SESSION_IDS = Object.freeze(SESSIONS.map((s) => s.id));

export function checkSession(id, c) {
  const s = SESSIONS.find((x) => x.id === id);
  return !!(s && c && s.check(c));
}

export function checkAll(c) {
  return Object.fromEntries(SESSIONS.map((s) => [s.id, !!(c && s.check(c))]));
}

// Only known ids, each once, in session order.
export function cleanSessionMet(met) {
  const set = new Set(Array.isArray(met) ? met.filter((x) => typeof x === 'string') : []);
  return SESSION_IDS.filter((id) => set.has(id));
}

// Sessions that an edit has just made pass (before → after), excluding ones already met.
export function newlyMet(before, after, met = []) {
  const done = new Set(met);
  return SESSION_IDS.filter((id) => after[id] && !before[id] && !done.has(id));
}
