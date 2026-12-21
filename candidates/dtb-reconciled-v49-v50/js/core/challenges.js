// DJ Penny's beat-machine challenge levels. Pure checks on the current beat.
// They are optional: they never gate the lessons or change any rule. A challenge counts
// as met when an edit makes the beat satisfy it; met challenges are remembered in the
// workspace (ext.machine.met) so the ladder of levels can unlock.
import { getPattern, getTrack } from './model.js';
import { laneCells } from './scoring.js';
import { SIXTEENTH, DRUM_TRACKS } from './constants.js';
import { CLAVE } from './scoring.js';
import { isSwungTick } from './timeline.js';

const cells = (c, track) => laneCells(getPattern(c, c.main), track, SIXTEENTH);
const has = (c, track, steps) => { const set = cells(c, track); return steps.every((st) => set.has(String(st))); };
const drumEvents = (c) => getPattern(c, c.main).events.filter((e) => DRUM_TRACKS.includes(e.track));
const hits = (c) => drumEvents(c).length;
const bassNotes = (c) => getPattern(c, c.main).events.filter((e) => e.track === 'bass').sort((a, b) => a.on - b.on);
const backbeatish = (c) => cells(c, 'snare').size + cells(c, 'clap').size > 0;
const percIs = (c, sound) => getTrack(c, 'perc').sound === sound;

export const UNLOCK_NEED = 6; // challenges to meet in a level before the next one opens

export const LEVELS = Object.freeze([
  {
    id: 'warmup', title: 'Level 1: Warm-up',
    challenges: [
      { id: 'four', title: 'Four on the floor', text: 'Kick on every beat: steps 1, 5, 9 and 13.', check: (c) => has(c, 'kick', [1, 5, 9, 13]) },
      { id: 'offbeat', title: 'Off-beat hats', text: 'Open hats between the beats: steps 3, 7, 11 and 15.', check: (c) => has(c, 'hatO', [3, 7, 11, 15]) },
      { id: 'swing', title: 'Swing it', text: 'Turn swing up to 60% or more and put at least one hit on an in-between step (2, 4, 6 …), then listen to it bounce.',
        check: (c) => c.swing >= 60 && getPattern(c, c.main).events.some((e) => isSwungTick(e.on)) },
      { id: 'clave', title: 'Clave time', text: 'Set percussion to Clave and play son clave 3-2: steps 1, 4, 7, 11 and 13.', check: (c) => percIs(c, 'dtb.clave.v1') && has(c, 'perc', CLAVE.son32) },
      { id: 'lock', title: 'Lock the bass', text: 'Put bass notes on at least two of your kick steps.',
        check: (c) => { const k = new Set(getPattern(c, c.main).events.filter((e) => e.track === 'kick').map((e) => e.on)); return bassNotes(c).filter((e) => k.has(e.on)).length >= 2; } },
      { id: 'less', title: 'Less is more', text: 'A groove with 8 drum hits or fewer — keep at least one kick and one snare or clap.',
        check: (c) => { const n = hits(c); return n > 0 && n <= 8 && cells(c, 'kick').size > 0 && backbeatish(c); } },
      { id: 'warmuptempo', title: 'Warm-up tempo', text: 'Set the tempo between 84 and 92 BPM.', check: (c) => c.tempo >= 84 && c.tempo <= 92 },
      { id: 'backbeat', title: 'Backbeat', text: 'A snare or a clap on beats 2 and 4 (steps 5 and 13).', check: (c) => ['snare', 'clap'].some((t) => has(c, t, [5, 13])) },
    ],
  },
  {
    id: 'groove', title: 'Level 2: Groove builder',
    challenges: [
      { id: 'syncopate', title: 'Syncopated snap', text: 'Put a snare or clap on an in-between step (an even-numbered step: 2, 4, 6 … 16).',
        check: (c) => ['snare', 'clap'].some((t) => [...cells(c, t)].some((x) => Number(x) % 2 === 0)) },
      { id: 'fill', title: 'Drum fill', text: 'Three or more drum hits in the last beat (steps 13–16).',
        check: (c) => drumEvents(c).filter((e) => e.on >= 12 * SIXTEENTH && e.on < 16 * SIXTEENTH).length >= 3 },
      { id: 'bassline', title: 'Bass line', text: 'At least four bass notes using three or more different pitches.',
        check: (c) => { const b = bassNotes(c); return b.length >= 4 && new Set(b.map((e) => e.midi)).size >= 3; } },
      { id: 'rootdown', title: 'Root down', text: 'Start the bar with a bass note on step 1.', check: (c) => cells(c, 'bass').size > 0 && bassNotes(c).some((e) => e.on === 0) },
      { id: 'halftime', title: 'Half-time', text: 'Kick on step 1 and a snare only on step 9 — nowhere else.',
        check: (c) => has(c, 'kick', [1]) && cells(c, 'snare').size === 1 && has(c, 'snare', [9]) },
      { id: 'cowbell', title: 'More cowbell', text: 'Switch percussion to Cowbell and play at least four cowbell hits.', check: (c) => percIs(c, 'dtb.cowbell.v1') && cells(c, 'perc').size >= 4 },
      { id: 'uptempo', title: 'Up-tempo', text: 'Push the tempo to 120 BPM or faster.', check: (c) => c.tempo >= 120 },
      { id: 'stack', title: 'Clap stack', text: 'Snare and clap together on both step 5 and step 13.', check: (c) => has(c, 'snare', [5, 13]) && has(c, 'clap', [5, 13]) },
    ],
  },
  {
    id: 'producer', title: 'Level 3: Producer',
    challenges: [
      { id: 'clave23', title: 'Son clave 2-3', text: 'Clave sound, starting on the two-stroke side: steps 3, 5, 9, 12 and 15.', check: (c) => percIs(c, 'dtb.clave.v1') && has(c, 'perc', CLAVE.son23) },
      { id: 'rumba', title: 'Rumba clave', text: 'Clave sound, rumba clave 3-2: steps 1, 4, 8, 11 and 13.', check: (c) => percIs(c, 'dtb.clave.v1') && has(c, 'perc', CLAVE.rumba32) },
      { id: 'tresillo', title: 'Three-three-two', text: 'Kick on steps 1, 4 and 7 — a 3+3+2 feel in the first half of the bar.', check: (c) => has(c, 'kick', [1, 4, 7]) },
      { id: 'fullkit', title: 'Full kit', text: 'Use all six drum sounds at least once.', check: (c) => DRUM_TRACKS.every((t) => cells(c, t).size > 0) },
      { id: 'busy', title: 'Busy bar', text: 'Fill the bar with 24 or more drum hits — then decide if it still grooves.', check: (c) => hits(c) >= 24 },
      { id: 'shuffle', title: 'Shuffle', text: 'Closed hats on all 16 steps with swing at 62% or more.',
        check: (c) => c.swing >= 62 && cells(c, 'hatC').size === 16 },
      { id: 'walkup', title: 'Walk-up bass', text: 'Four or more bass notes that keep rising in pitch from left to right.',
        check: (c) => { const b = bassNotes(c); return b.length >= 4 && b.every((e, i) => i === 0 || e.midi > b[i - 1].midi); } },
      { id: 'five', title: 'Exactly five', text: 'Exactly five drum hits, including a kick and a snare or clap.', check: (c) => hits(c) === 5 && cells(c, 'kick').size > 0 && backbeatish(c) },
    ],
  },
]);

export const CHALLENGES = Object.freeze(LEVELS.flatMap((l) => l.challenges));

export function checkChallenge(id, creation) {
  const ch = CHALLENGES.find((x) => x.id === id);
  return !!(ch && creation && ch.check(creation));
}

export function levelOf(id) {
  return LEVELS.findIndex((l) => l.challenges.some((c) => c.id === id));
}

// Only known ids count (stored data is never trusted to be well-formed).
export function cleanMet(list) {
  const known = new Set(CHALLENGES.map((c) => c.id));
  return Array.isArray(list) ? [...new Set(list.filter((x) => typeof x === 'string' && known.has(x)))] : [];
}

export function levelUnlocked(index, met) {
  if (index <= 0) return true;
  const prev = LEVELS[index - 1];
  const set = new Set(met);
  return prev.challenges.filter((c) => set.has(c.id)).length >= UNLOCK_NEED && levelUnlocked(index - 1, met);
}
