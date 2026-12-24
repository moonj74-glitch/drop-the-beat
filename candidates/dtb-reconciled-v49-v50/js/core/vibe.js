// How the courtyard crowd hears a beat: named musical features of the main 16-step drum
// pattern, a 0–100 "crowd energy", and a plain-words note on what an edit changed. Pure.
// Energy is a game response to the pattern, not a judgement of good or bad music: an empty
// or very sparse beat simply gives the crowd less to move to.
import { getPattern, toggleStep, setSwing as setSwingOp } from './model.js';
import { laneCells } from './scoring.js';
import { SIXTEENTH } from './constants.js';
import { isSwungTick } from './timeline.js';

const set = (c, track) => {
  const p = getPattern(c, c.main);
  return p ? laneCells(p, track, SIXTEENTH) : new Set();
};
const steps = (s) => [...s].map(Number);
const hasAll = (s, list) => list.every((n) => s.has(String(n)));

export const FEATURES = Object.freeze([
  { id: 'pulse', name: 'a steady kick', why: 'the kick gives everyone a beat to step to' },
  { id: 'four', name: 'four on the floor', why: 'a kick on every beat makes people move on every count' },
  { id: 'backbeat', name: 'a backbeat', why: 'a snare or clap on beats 2 and 4 is where people clap along' },
  { id: 'drive', name: 'driving hats', why: 'hats on every eighth keep the loop moving forward' },
  { id: 'offhats', name: 'off-beat hats', why: 'open hats between the beats give that lift-up, dance-floor feel' },
  { id: 'synco', name: 'syncopation', why: 'hits between the beats surprise the ear and make people bounce' },
  { id: 'bassLock', name: 'a locked-in bass', why: 'bass notes landing with the kick make the low end hit together' },
  { id: 'swing', name: 'swing', why: 'delaying every second sixteenth makes the groove bounce instead of march' },
  { id: 'perc', name: 'percussion colour', why: 'a clave, cowbell or shaker adds a pattern people latch onto' },
]);
const NAME = Object.fromEntries(FEATURES.map((f) => [f.id, f]));
// Points per idea, shown in the "How the crowd scores" panel. The scoring itself is unchanged.
export const CROWD_POINTS = Object.freeze({ pulse: 18, four: 10, backbeat: 18, drive: 10, offhats: 8, synco: 10, bassLock: 10, swing: 6, perc: 6 });
export const CROWD_BUSY_FROM = 60;
export const CROWD_BUSY_MAX = 25;
export const CROWD_TOP = Object.values(CROWD_POINTS).reduce((a, b) => a + b, 0);

export function readGroove(c) {
  const kick = set(c, 'kick');
  const snare = set(c, 'snare');
  const clap = set(c, 'clap');
  const hatC = set(c, 'hatC');
  const hatO = set(c, 'hatO');
  const perc = set(c, 'perc');
  const p = getPattern(c, c.main);
  const bass = p ? p.events.filter((e) => e.track === 'bass') : [];
  const kickOn = new Set(p ? p.events.filter((e) => e.track === 'kick').map((e) => e.on) : []);
  const back = new Set([...snare, ...clap]);
  const hats = new Set([...hatC, ...hatO]);
  // Swing moves only notes on the in-between sixteenths (steps 2, 4, 6 …); with nothing there it changes nothing you can hear.
  const swungHit = p ? p.events.some((e) => isSwungTick(e.on)) : false;
  const total = kick.size + snare.size + clap.size + hatC.size + hatO.size + perc.size;
  const f = {
    pulse: kick.size >= 2,
    four: hasAll(kick, [1, 5, 9, 13]),
    backbeat: hasAll(back, [5, 13]),
    drive: hasAll(hats, [1, 3, 5, 7, 9, 11, 13, 15]),
    offhats: hasAll(hatO, [3, 7, 11, 15]),
    synco: steps(kick).some((n) => (n - 1) % 4 !== 0) || steps(back).some((n) => n % 2 === 0),
    bassLock: bass.filter((e) => kickOn.has(e.on)).length >= 2,
    swing: c.swing >= 58 && hats.size >= 4 && swungHit,
    perc: perc.size >= 3,
  };
  const weights = CROWD_POINTS;
  let energy = 0;
  for (const [k, on] of Object.entries(f)) if (on) energy += weights[k];
  // A wall of every step on every lane is noise, not more energy.
  if (total > CROWD_BUSY_FROM) energy -= Math.min(CROWD_BUSY_MAX, total - CROWD_BUSY_FROM);
  if (total === 0) energy = 0;
  energy = Math.max(0, Math.min(100, energy));
  const mood = energy >= 75 ? 'The whole courtyard is dancing' : energy >= 50 ? 'Heads are nodding, feet are moving'
    : energy >= 25 ? 'A few people are tapping along' : total ? 'The crowd is listening, waiting for a groove' : 'Silence. The crowd is waiting';
  return { features: f, energy, mood, total, list: FEATURES.filter((x) => f[x.id]).map((x) => x.id) };
}

// What changed between two readings, in Penny's words (null when nothing the crowd hears changed).
export function describeChange(before, after) {
  const gained = FEATURES.filter((x) => after.features[x.id] && !before.features[x.id]);
  const lost = FEATURES.filter((x) => !after.features[x.id] && before.features[x.id]);
  if (!gained.length && !lost.length) {
    if (after.total > before.total) return after.features.synco ? 'More hits, same feel: the crowd hears the same groove, just busier.' : 'More hits, same feel. Try moving one onto an in-between step.';
    if (after.total < before.total) return 'A little more space. Space is part of a groove too.';
    return null;
  }
  const parts = [];
  if (gained.length) parts.push(`That's ${gained[0].name}! ${cap(gained[0].why)}.`);
  if (lost.length) parts.push(`${gained.length ? 'But you' : 'You'} took away ${lost[0].name}, and the crowd felt it.`);
  return parts.join(' ');
}

export function nextIdea(reading) {
  const order = ['pulse', 'backbeat', 'drive', 'synco', 'bassLock', 'four', 'offhats', 'swing', 'perc'];
  const miss = order.find((id) => !reading.features[id]);
  if (!miss) return 'Every idea on this courtyard’s dance checklist is in there. Now make it yours: take one thing away and see if they still move.';
  const tips = {
    pulse: 'Try a kick on step 1 and step 9.',
    backbeat: 'Try a snare or clap on steps 5 and 13 (beats 2 and 4).',
    drive: 'Try closed hats on every odd step: 1, 3, 5 … 15.',
    synco: 'Try one kick on an in-between step, like 11 or 15.',
    bassLock: 'Put bass notes on two of your kick steps.',
    four: 'Try a kick on every beat: 1, 5, 9 and 13.',
    offhats: 'Try open hats on 3, 7, 11 and 15.',
    swing: 'Turn swing up past 58% and put hats on in-between steps (2, 4, 6 …). Swing only moves those, so that is where you hear the bounce.',
    perc: 'Add three or more percussion hits.',
  };
  return `Next idea: ${tips[miss]}`;
}

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
export { NAME as FEATURE_BY_ID };

// The crowd's response at the end of a two-loop performance (a reaction, not a grade).
export function showReaction(reading) {
  const e = reading.energy;
  if (!reading.total) return { tier: 0, cheer: 'Silence', line: 'Nothing played. Put some hits in the grid first.' };
  if (e >= 75) return { tier: 4, cheer: 'Encore!', line: 'The courtyard wants it again. They were dancing the whole time.' };
  if (e >= 50) return { tier: 3, cheer: 'Big cheer', line: 'Hands up, feet moving. One more idea could tip it into an encore.' };
  if (e >= 25) return { tier: 2, cheer: 'Applause', line: 'People liked it. Give them something to clap along to and they will move.' };
  return { tier: 1, cheer: 'A few claps', line: 'They are listening. A steady kick and a backbeat give them a reason to dance.' };
}

// "Show me": add the next idea to the beat (only the missing hits). Returns a new creation,
// or the same one when there is nothing to add. Callers apply it as one undoable edit.

const IDEA_STEPS = {
  pulse: [['kick', [1, 9]]],
  backbeat: [['snare', [5, 13]]],
  drive: [['hatC', [1, 3, 5, 7, 9, 11, 13, 15]]],
  four: [['kick', [1, 5, 9, 13]]],
  offhats: [['hatO', [3, 7, 11, 15]]],
  perc: [['perc', [1, 4, 7]]],
};

export function ideaId(reading) {
  const order = ['pulse', 'backbeat', 'drive', 'synco', 'bassLock', 'four', 'offhats', 'swing', 'perc'];
  return order.find((id) => !reading.features[id]) || null;
}

export function applyIdea(c, id = ideaId(readGroove(c))) {
  if (!id) return c;
  const pid = c.main;
  let out = c;
  const add = (track, step1, opts) => {
    if (!set(out, track).has(String(step1))) out = toggleStep(out, pid, track, step1 - 1, SIXTEENTH, opts);
  };
  if (IDEA_STEPS[id]) for (const [track, list] of IDEA_STEPS[id]) for (const s of list) add(track, s);
  if (id === 'synco') {
    if (!set(out, 'kick').has('11')) add('kick', 11); else add('kick', 15);
  }
  if (id === 'bassLock') {
    const kicks = steps(set(out, 'kick')).sort((a, b) => a - b);
    const targets = (kicks.length ? kicks : [1, 9]).slice(0, 2);
    if (!kicks.length) for (const s of targets) add('kick', s);
    const p = getPattern(out, pid);
    for (const s of targets) {
      const on = (s - 1) * SIXTEENTH;
      if (!p.events.some((e) => e.track === 'bass' && e.on === on)) out = toggleStep(out, pid, 'bass', s - 1, SIXTEENTH, { midi: 36 });
    }
  }
  if (id === 'swing') {
    // Swing needs notes on the in-between steps to be heard: add closed hats there if none are.
    if (!getPattern(out, pid).events.some((e) => isSwungTick(e.on))) for (const s of [2, 4, 6, 8, 10, 12, 14, 16]) add('hatC', s);
    out = setSwingOp(out, 62);
  }
  return out;
}
