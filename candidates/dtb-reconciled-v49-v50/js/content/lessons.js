// Lesson content: every one of the 39 steps plus the Chicago house stop.
// Pure data and pure builder functions, so tests can import it under Node.
//
// Text kinds: 'fact' (documented, linked to js/content/sources.js), 'disputed' (accounts
// differ), 'fiction' (game story / fictional mentors), 'tip' and plain teaching text.
import { buildCreation } from '../core/build.js';
import { CLAVE } from '../core/scoring.js';
import { SIXTEENTH, EIGHTH } from '../core/constants.js';
import { BASS_PENTATONIC, BASS_CHOICES, CHORDS } from '../core/music.js';

const ex = (seed, spec) => buildCreation(spec, { seed: `ex/${seed}` });
const userStart = (spec, ref) => (ctx) => buildCreation(spec, { random: ctx.random, existingNames: ctx.names, origin: { kind: 'lesson', step: ref } });

const Q = [1, 5, 9, 13];
const E8 = [1, 3, 5, 7, 9, 11, 13, 15];
const S16 = Array.from({ length: 16 }, (_, i) => i + 1);
const OFF = [3, 7, 11, 15];
const span = (steps, bars, per = 16) => Array.from({ length: bars }, (_, b) => steps.map((s) => s + b * per)).flat();

export const MENTORS = Object.freeze({
  penny: { name: 'DJ Penny', role: 'Beat machine and Block Party host', glyph: '◎', color: 'kick' },
  mae: { name: 'Melody Mae', role: 'Rooftop singer', glyph: '♪', color: 'melody' },
  dee: { name: 'Dee Spin-Cycle', role: 'Laundromat bass player', glyph: '◉', color: 'bass' },
  ruth: { name: 'Conductor Ruth', role: 'Rhythm Junction guide', glyph: '◆', color: 'perc' },
  lina: { name: 'Maestra Lina', role: 'Havana stop guide', glyph: '✦', color: 'perc' },
  knobs: { name: 'Knobs', role: 'Studio robot', glyph: '⚙', color: 'hatC' },
  juno: { name: 'DJ Juno', role: 'Chicago stop guide', glyph: '◈', color: 'clap' },
  pip: { name: 'Stage Manager Pip', role: 'Festival crew', glyph: '★', color: 'harmony' },
});

// ---- shared example material (all original patterns, synthesized by the game) ----------

export const BRONX_TARGET = [
  { track: 'kick', steps: [1, 4, 9, 11], label: 'Kick' },
  { track: 'snare', steps: [5, 13], label: 'Snare (backbeat)' },
  { track: 'hatC', steps: E8, label: 'Closed hats' },
];
const bronxLanes = Object.fromEntries(BRONX_TARGET.map((l) => [l.track, l.steps]));
export const BREAK_LOOP = ex('break', { tempo: 96, lanes: bronxLanes });

export const HAVANA_TARGET = [
  { track: 'perc', steps: CLAVE.son32, label: 'Son clave 3-2 (clave sound)' },
  { track: 'kick', steps: Q, label: 'Practice pulse (kick on every beat)' },
  { track: 'hatC', steps: OFF, label: 'Practice offbeats (closed hat)' },
];
export const CHICAGO_TARGET = [
  { track: 'kick', steps: Q, label: 'Four-on-the-floor kick' },
  { track: 'hatO', steps: OFF, label: 'Offbeat open hats' },
  { track: 'clap', steps: [5, 13], label: 'Clap on 2 and 4' },
];

export const DECK = Object.freeze({
  tempo: 96,
  breakSpec: { tempo: 96, bars: 2, lanes: { kick: [1, 4, 9, 11, 17, 20, 25, 27, 28], snare: [5, 13, 21, 29], hatC: span(E8, 2) } },
  songSpec: { tempo: 96, bars: 2, lanes: { hatC: span(Q, 2), clap: [5, 13, 21, 29] }, bass: [[1, 43, 4], [9, 41, 4], [17, 43, 4], [25, 40, 4]], chords: ['G', 'F'] },
});

function twoNotes(seed, a, b) {
  return ex(`two/${seed}`, { tempo: 90, melody: [[1, a, 2], [4, b, 3]] });
}

function progression(seed, chords, { tempo = 92, drums = true } = {}) {
  const bars = chords.length;
  return ex(`prog/${seed}`, {
    tempo,
    bars,
    lanes: drums ? { kick: span([1, 9], bars), hatC: span(E8, bars) } : {},
    levels: { hatC: 0.35 },
    chords,
    bass: chords.map((ch, b) => [b * 16 + 1, CHORDS[ch].bass, 8]),
  });
}

const flatHats = ex('dyn/flat', { tempo: 96, lanes: { kick: [1, 9], snare: [5, 13], hatC: S16 } });
const accentHats = ex('dyn/accent', { tempo: 96, lanes: { kick: [1, 9], snare: [5, 13], hatC: S16 }, vel: { hatC: Object.fromEntries(S16.map((s) => [s, s % 4 === 1 ? 120 : s % 2 === 1 ? 85 : 40])) } });
const timbreMelody = [[1, 64, 1], [2, 67, 1], [3, 69, 2], [5, 67, 1], [6, 64, 1], [7, 62, 2]];

function waltzExample(seed, chord = 'C', tempo = 132) {
  return ex(`waltz/${seed}`, { tempo, meter: [3, 4], grid: EIGHTH, bass: [[1, CHORDS[chord].bass, 1]], stabs: [[3, chord], [5, chord]], stabGrid: EIGHTH });
}

const alternating = ex('alt34', {
  tempo: 120,
  patterns: {
    W: { meter: [3, 4], grid: EIGHTH, bass: [[1, 36, 1]], stabs: [[3, 'C'], [5, 'C']], stabGrid: EIGHTH, lanes: { kick: [1] } },
    F: { meter: [4, 4], lanes: { kick: [1, 9], snare: [5, 13], hatC: E8 }, bass: [[1, 43, 2], [9, 43, 2]] },
  },
  main: 'W',
  sections: [['W', 2, 'verse'], ['F', 2, 'chorus'], ['W', 2, 'verse'], ['F', 2, 'chorus']],
});

// ---- steps ------------------------------------------------------------------------

export const STEPS = {};
const def = (ref, step) => { STEPS[ref] = { ref, lesson: ref.split('/')[0], ...step }; };

// ============================== BLOCK PARTY ==============================

def('block/start', {
  title: 'Welcome to the block party',
  stop: { id: 'bronx', phase: 'hear' },
  blocks: [
    { id: 'mentor', type: 'mentor', mentor: 'penny', text: 'Welcome to the block party! I’m DJ Penny, a made-up DJ for this game. In this lesson you’ll build a beat the way party DJs did: find the part everyone dances to, then make it last.' },
    { id: 'b1', type: 'text', claim: 'B1' },
    { id: 'b2', type: 'text', kind: 'plain', text: 'The dancers waited for the break: the short part of a funk or soul record where the drums play almost alone.' },
    { id: 'card', type: 'card', title: 'Sound Card: the break', claims: ['B1', 'B2'], text: 'A break is a drum-heavy moment. Loop it, and you have the backbone of a beat. This demo is an original pattern played by the game’s own synthesizer — no records are sampled anywhere in Drop the Beat.', demo: BREAK_LOOP, loops: 2, label: 'Play the break demo', required: true },
  ],
});

def('block/pulse', {
  title: 'Find the pulse',
  blocks: [
    { id: 't1', type: 'text', text: 'The pulse (the beat) is the steady count you could clap or walk to. Party music usually counts 1-2-3-4 over and over. Each group of four beats is called a bar.' },
    { id: 'q1', type: 'quiz', prompt: 'Which example has a steady pulse?', options: [
      { id: 'a', label: 'Example A', demo: ex('pulse/steady', { tempo: 96, lanes: { kick: Q } }) },
      { id: 'b', label: 'Example B', demo: ex('pulse/random', { tempo: 96, lanes: { kick: [1, 2, 7, 12, 14] } }) },
    ], answer: 'a', explain: 'Example A hits evenly on every beat. Example B lurches around.' },
    { id: 't2', type: 'text', text: 'Now build it. This grid is one bar of 16 small steps — four for each beat. Beat 1 is step 1, beat 2 is step 5, beat 3 is step 9 and beat 4 is step 13. Put a kick on every beat, then press Play and listen to a full loop.' },
    { id: 'grid', type: 'grid', lanes: [{ track: 'kick', kind: 'drum' }], stepTicks: SIXTEENTH, check: { kind: 'cells', lanes: [{ track: 'kick', steps: Q, label: 'Kick' }] }, listen: true },
  ],
  work: { from: 'fresh', start: userStart({ tempo: 96 }, 'block/pulse') },
});

def('block/subdivide', {
  title: 'Split the beat',
  blocks: [
    { id: 't1', type: 'text', text: 'Tempo is counted in BPM — beats per minute. This loop runs at 96 BPM, so 96 beats go by every minute. Split each beat in two and you get eighth notes; split it in four and you get sixteenth notes.' },
    { id: 'q1', type: 'quiz', prompt: 'Which example has hi-hats on every sixteenth step (four per beat)?', options: [
      { id: 'a', label: 'Example A', demo: ex('sub/eighths', { tempo: 96, lanes: { kick: Q, hatC: E8 } }) },
      { id: 'b', label: 'Example B', demo: ex('sub/sixteenths', { tempo: 96, lanes: { kick: Q, hatC: S16 } }) },
    ], answer: 'b', explain: 'Example B ticks four times per beat. Example A ticks twice.' },
    { id: 'q2', type: 'quiz', prompt: 'At 96 BPM, how many beats go by in one minute?', options: [{ id: '48', label: '48' }, { id: '96', label: '96' }, { id: '192', label: '192' }], answer: '96' },
    { id: 't2', type: 'text', text: 'A loop is a short pattern that repeats, and producers count loops in bars. Your kick is already on the beats. Add closed hi-hats on every eighth note — steps 1, 3, 5, 7, 9, 11, 13 and 15.' },
    { id: 'grid', type: 'grid', lanes: [{ track: 'kick', kind: 'drum', editable: false }, { track: 'hatC', kind: 'drum' }], stepTicks: SIXTEENTH, check: { kind: 'cells', lanes: [{ track: 'hatC', steps: E8, label: 'Closed hats' }] }, listen: true },
  ],
  work: { from: 'fresh', start: userStart({ tempo: 96, lanes: { kick: Q } }, 'block/subdivide') },
});

def('block/backbeat', {
  title: 'Backbeat (Bronx Groove Match)',
  stop: { id: 'bronx', phase: 'build' },
  blocks: [
    { id: 't1', type: 'text', text: 'The backbeat is a snare (or clap) on beats 2 and 4 — steps 5 and 13. It’s the snap that makes heads nod. Rebuild this break-style groove one layer at a time. Hints and replays are free, always.' },
    { id: 'groove', type: 'groove', stop: 'bronx', tempo: 96, layers: BRONX_TARGET, toDraft: true },
  ],
});

def('block/variation', {
  title: 'Make it yours',
  stop: { id: 'bronx', phase: 'change' },
  blocks: [
    { id: 't1', type: 'text', text: 'Now change it on purpose. Move a kick, add an open hat, drop a clap on step 16 — change at least two steps from the groove you built, then listen to a full loop. Your ears are the judge here.' },
    { id: 'grid', type: 'grid', lanes: ['kick', 'snare', 'clap', 'hatC', 'hatO', 'perc'].map((t) => ({ track: t, kind: 'drum' })), stepTicks: SIXTEENTH, check: { kind: 'variation', min: 2 }, listen: true },
  ],
  work: { from: 'draft', start: userStart({ tempo: 96, lanes: bronxLanes }, 'block/variation'), toDraft: true },
});

def('block/arrange', {
  title: 'A and B',
  blocks: [
    { id: 't1', type: 'text', text: 'Songs need change. Duplicate your pattern to make a B pattern, change something in B, then arrange sections — A A B A works well. Play the whole arrangement when you’re done.' },
    { id: 'tip', type: 'text', kind: 'tip', text: 'Tip: “Duplicate pattern” copies the pattern you’re editing. Pick it in the pattern list to edit it, then use “Add section” to place it in the song.' },
    { id: 'arr', type: 'arrange', parts: ['drums'], check: { kind: 'ab' }, listen: true, listenScope: 'arrangement' },
    { id: 'note', type: 'note', text: 'Finishing this step opens the Chicago house stop on the map.' },
  ],
  work: { from: 'draft', start: userStart({ tempo: 96, lanes: bronxLanes }, 'block/arrange'), toDraft: true },
});

def('block/history1', {
  title: 'The extended break',
  blocks: [
    { id: 'b2', type: 'text', claim: 'B2' },
    { id: 'b3', type: 'text', claim: 'B3' },
    { id: 'ex', type: 'example', label: 'Hear a break extended twice', demo: ex('extended', { tempo: 96, bars: 2, lanes: { kick: [1, 4, 9, 11, 17, 20, 25, 27], snare: [5, 13, 21, 29], hatC: span(E8, 2) } }), loops: 3, required: false },
    { id: 'q1', type: 'quiz', prompt: 'Why use two copies of the same record?', options: [{ id: 'a', label: 'To keep the break going longer' }, { id: 'b', label: 'To make the song louder' }, { id: 'c', label: 'Because one copy was scratched' }], answer: 'a' },
    { id: 'q2', type: 'quiz', prompt: 'What were the dancers who danced during the breaks called?', options: [{ id: 'a', label: 'DJs' }, { id: 'b', label: 'b-boys and b-girls' }, { id: 'c', label: 'MCs' }], answer: 'b' },
  ],
});

def('block/decks', {
  title: 'Two decks',
  blocks: [
    { id: 't1', type: 'text', text: 'Your turn on the decks. Deck A plays a two-bar break. Cue Deck B before the break runs out, and the break starts again instead of the song moving on. Keep it going twice.' },
    { id: 'deck', type: 'deck', extensions: 2 },
  ],
});

def('block/history2', {
  title: 'Many hands',
  blocks: [
    { id: 'b4', type: 'text', claim: 'B4' },
    { id: 'b5', type: 'text', claim: 'B5' },
    { id: 'b6', type: 'text', claim: 'B6' },
    { id: 'q1', type: 'quiz', prompt: 'Which statement is fairest?', options: [{ id: 'a', label: 'One DJ invented all of hip hop in one night.' }, { id: 'b', label: 'Hip hop grew out of many people and communities.' }, { id: 'c', label: 'Hip hop started in a big recording studio.' }], answer: 'b' },
  ],
});

def('block/soundtrack', {
  title: 'Keep your Block Party beat',
  stop: { id: 'bronx', phase: 'keep' },
  blocks: [
    { id: 't1', type: 'text', text: 'Give your Block Party beat a last listen. Tweak anything you like, then keep it in your library.' },
    { id: 'ed', type: 'editor', parts: ['drums'], check: null },
    { id: 'keep', type: 'keep', label: 'Keep my Block Party beat', check: { kind: 'hasTracks', tracks: ['drums'] } },
  ],
  work: { from: 'draft', start: userStart({ tempo: 96, lanes: bronxLanes }, 'block/soundtrack') },
});

// ============================== ROOFTOP REPLY ==============================

const UPDOWN = [[60, 67, 'up'], [72, 64, 'down'], [65, 65, 'same'], [62, 69, 'up'], [67, 60, 'down'], [64, 64, 'same']];
def('rooftop/updown', {
  title: 'Up, down or same?',
  blocks: [
    { id: 'mentor', type: 'mentor', mentor: 'mae', text: 'Hi, I’m Melody Mae — a made-up rooftop singer. Up here we answer each other with tunes. First, train your ears.' },
    { id: 't1', type: 'text', text: 'Pitch is how high or low a note sounds. Listen to two notes: does the second one go up, go down, or stay the same?' },
    ...UPDOWN.map(([a, b, ans], i) => ({
      id: `q${i + 1}`, type: 'quiz', prompt: `Pair ${i + 1}: up, down or same?`, play: twoNotes(`ud${i}`, a, b),
      options: [{ id: 'up', label: 'Up' }, { id: 'down', label: 'Down' }, { id: 'same', label: 'Same' }], answer: ans,
    })),
  ],
});

def('rooftop/names', {
  title: 'Note names',
  blocks: [
    { id: 't1', type: 'text', text: 'Musicians name notes with seven letters: C D E F G A B, and then it starts again at C. On a keyboard, C sits just to the left of each group of two black keys.' },
    { id: 'keys', type: 'keys', prompts: ['C', 'E', 'G', 'D', 'A', 'F', 'B'] },
  ],
});

const INTERVALS = [[60, 62, 'step'], [60, 64, 'skip'], [60, 67, 'leap'], [67, 65, 'step'], [72, 60, 'leap'], [64, 67, 'skip']];
def('rooftop/steps', {
  title: 'Steps, skips and leaps',
  blocks: [
    { id: 't1', type: 'text', text: 'The distance between two notes is an interval. Neighbours like C to D are a step. Skipping one letter, like C to E, is a skip. Anything bigger is a leap.' },
    ...INTERVALS.map(([a, b, ans], i) => ({
      id: `q${i + 1}`, type: 'quiz', prompt: `Pair ${i + 1}: step, skip or leap?`, play: twoNotes(`iv${i}`, a, b),
      options: [{ id: 'step', label: 'Step' }, { id: 'skip', label: 'Skip' }, { id: 'leap', label: 'Leap' }], answer: ans,
    })),
  ],
});

export const ECHO1 = [[1, 60], [3, 62], [5, 64], [7, 67]];
export const ECHO2 = [[1, 67], [3, 64], [4, 62], [5, 60], [7, 62]];
def('rooftop/echo', {
  title: 'Echo',
  blocks: [
    { id: 't1', type: 'text', text: 'Echo game: listen to a short phrase, then rebuild it on the grid. Each row is a note (high at the top) and each column is an eighth-note step. Hints and replays are free.' },
    { id: 'echo1', type: 'echo', label: 'Phrase 1', target: ECHO1, tempo: 90 },
    { id: 'echo2', type: 'echo', label: 'Phrase 2', target: ECHO2, tempo: 90 },
  ],
});

export const CALL = [[1, 64], [2, 64], [3, 67], [5, 69], [6, 67], [7, 64]];
def('rooftop/answer', {
  title: 'Your answer',
  blocks: [
    { id: 't1', type: 'text', text: 'Now you answer. Listen to the call, then write your own reply — at least three notes — and play it. There’s no single right answer. One idea: ending on C often sounds like coming home.' },
    { id: 'call', type: 'example', label: 'Hear the call', demo: ex('call', { tempo: 90, melody: CALL, lanes: { hatC: Q }, levels: { hatC: 0.3 } }), loops: 2, required: true },
    { id: 'mel', type: 'melody', check: { kind: 'melodyMin', min: 3 }, listen: true },
  ],
  work: { from: 'fresh', start: userStart({ tempo: 90, lanes: { kick: [1, 9], hatC: Q }, levels: { hatC: 0.3, kick: 0.6 } }, 'rooftop/answer'), toDraft: true },
});

def('rooftop/soundtrack', {
  title: 'Keep your rooftop tune',
  blocks: [
    { id: 't1', type: 'text', text: 'Put your melody over a beat. Change the drums or the melody however you like, then keep it.' },
    { id: 'ed', type: 'editor', parts: ['drums', 'melody'], check: null },
    { id: 'keep', type: 'keep', label: 'Keep my rooftop tune', check: { kind: 'hasTracks', tracks: ['drums', 'melody'], minMelody: 3 } },
  ],
  work: { from: 'draft', start: userStart({ tempo: 90, lanes: { kick: [1, 9], hatC: Q }, melody: CALL }, 'rooftop/soundtrack') },
});

// ============================== BASS AND HARMONY ==============================

const groove = { kick: [1, 4, 9, 11], snare: [5, 13], hatC: E8 };
def('laundromat/role', {
  title: 'What the bass does',
  blocks: [
    { id: 'mentor', type: 'mentor', mentor: 'dee', text: 'I’m Dee Spin-Cycle — fictional laundromat owner, real bass fan. The washers go round and round, and so does a good bass line.' },
    { id: 't1', type: 'text', text: 'The bass is the low part that ties the drums to the harmony. It often lands with the kick drum and plays the chord’s main note.' },
    { id: 'q1', type: 'quiz', prompt: 'Which example has a bass line?', options: [
      { id: 'a', label: 'Example A', demo: ex('role/nobass', { tempo: 96, lanes: groove }) },
      { id: 'b', label: 'Example B', demo: ex('role/bass', { tempo: 96, lanes: groove, bass: [[1, 36, 2], [4, 36, 1], [9, 43, 2], [11, 45, 2]] }) },
    ], answer: 'b' },
    { id: 'q2', type: 'quiz', prompt: 'What does a bass line usually do?', options: [{ id: 'a', label: 'Plays the highest notes in the song' }, { id: 'b', label: 'Plays low notes that lock with the drums and outline the chords' }, { id: 'c', label: 'Only plays at the very end' }], answer: 'b' },
  ],
});

def('laundromat/lock', {
  title: 'Lock with the kick',
  blocks: [
    { id: 't1', type: 'text', text: 'The kick plays on steps 1, 4, 9 and 11. Place bass notes on at least two of those steps. Use “Set pitch” to change a note’s pitch — it never deletes notes.' },
    { id: 'grid', type: 'grid', lanes: [{ track: 'kick', kind: 'drum', editable: false }, { track: 'bass', kind: 'bass' }], stepTicks: SIXTEENTH, bassPitches: BASS_PENTATONIC, check: { kind: 'coincide', a: 'kick', b: 'bass', min: 2 }, listen: true },
  ],
  work: { from: 'fresh', start: userStart({ tempo: 96, lanes: { kick: [1, 4, 9, 11], hatC: E8 }, levels: { hatC: 0.35 } }, 'laundromat/lock') },
});

def('laundromat/triads', {
  title: 'Build triads',
  blocks: [
    { id: 't1', type: 'text', text: 'A chord is three or more notes played together. A triad stacks three notes by skipping a letter each time: C-E-G is C major, F-A-C is F major, G-B-D is G major and A-C-E is A minor.' },
    { id: 'triads', type: 'triads', chords: ['C', 'F', 'G', 'Am'] },
  ],
});

def('laundromat/changes', {
  title: 'Hear the changes',
  blocks: [
    { id: 't1', type: 'text', text: 'Chords change to move the music along. Listen and count the bars: 1, 2, 3, 4.' },
    { id: 'q1', type: 'quiz', prompt: 'On which bar does the chord change?', play: progression('cf', ['C', 'C', 'F', 'F']), options: [{ id: '2', label: 'Bar 2' }, { id: '3', label: 'Bar 3' }, { id: '4', label: 'Bar 4' }], answer: '3' },
    { id: 'q2', type: 'quiz', prompt: 'How many different chords do you hear?', play: progression('cgaf', ['C', 'G', 'Am', 'F']), options: [{ id: '2', label: '2' }, { id: '3', label: '3' }, { id: '4', label: '4' }], answer: '4' },
  ],
});

def('laundromat/home', {
  title: 'Harmonic home',
  blocks: [
    { id: 't1', type: 'text', text: 'Some chords feel restful, like home; others feel like they want to go somewhere. In the key of C, the C chord is home.' },
    { id: 'q1', type: 'quiz', prompt: 'Which ending sounds finished — like coming home?', options: [
      { id: 'a', label: 'Ending A', demo: progression('home-a', ['F', 'G', 'C'], { drums: false }) },
      { id: 'b', label: 'Ending B', demo: progression('home-b', ['F', 'C', 'G'], { drums: false }) },
    ], answer: 'a', explain: 'Ending A lands on C, the home chord. Ending B stops on G and feels like it is still waiting.' },
  ],
});

def('laundromat/progression', {
  title: 'Your progression',
  blocks: [
    { id: 't1', type: 'text', text: 'Build a four-bar chord progression from C, F, G and Am — one chord per bar. Any order works. Try starting or ending on C, then listen.' },
    { id: 'chords', type: 'chords', check: { kind: 'chordsFilled', bars: 4 }, listen: true },
  ],
  work: { from: 'fresh', start: userStart({ tempo: 92, bars: 4, lanes: { kick: span([1, 9], 4), hatC: span(E8, 4) }, levels: { hatC: 0.35 } }, 'laundromat/progression'), toDraft: true },
});

def('laundromat/bass', {
  title: 'Root bass',
  blocks: [
    { id: 't1', type: 'text', text: 'Root bass: under each chord, the bass plays the chord’s letter name. Under C play C, under F play F, under G play G, under Am play A. Put a bass note on the first step of each bar — use the bar buttons to move between bars.' },
    { id: 'grid', type: 'grid', lanes: [{ track: 'bass', kind: 'bass' }], stepTicks: SIXTEENTH, bassPitches: BASS_CHOICES, showChords: true, check: { kind: 'rootBass', bars: 4 }, listen: true },
  ],
  work: { from: 'draft', start: userStart({ tempo: 92, bars: 4, chords: ['C', 'F', 'G', 'C'], lanes: { kick: span([1, 9], 4), hatC: span(E8, 4) } }, 'laundromat/bass'), toDraft: true },
});

def('laundromat/soundtrack', {
  title: 'Keep your laundromat groove',
  blocks: [
    { id: 't1', type: 'text', text: 'Drums, bass and chords together. Adjust anything, then keep it.' },
    { id: 'ed', type: 'editor', parts: ['drums', 'bass', 'harmony'], check: null },
    { id: 'keep', type: 'keep', label: 'Keep my laundromat groove', check: { kind: 'hasTracks', tracks: ['drums', 'bass', 'harmony'] } },
  ],
  work: { from: 'draft', start: userStart({ tempo: 92, bars: 4, chords: ['C', 'F', 'G', 'C'], bass: [[1, 36], [17, 41], [33, 43], [49, 36]], lanes: { kick: span([1, 9], 4), hatC: span(E8, 4) } }, 'laundromat/soundtrack') },
});

// ============================== RHYTHM JUNCTION ==============================

def('junction/meter', {
  title: 'Count in 3 or 4',
  blocks: [
    { id: 'mentor', type: 'mentor', mentor: 'ruth', text: 'All aboard! I’m Conductor Ruth, a fictional guide. At Rhythm Junction, beats switch tracks — let’s learn to count them.' },
    { id: 't1', type: 'text', text: 'Meter is how beats group into bars. In 4/4 you count 1-2-3-4. In 3/4 you count 1-2-3. Listen for the strong first beat and count until it comes round again.' },
    { id: 'q1', type: 'quiz', prompt: 'Example 1: groups of 3 or 4?', play: waltzExample('m1', 'C'), options: [{ id: '3', label: '3' }, { id: '4', label: '4' }], answer: '3' },
    { id: 'q2', type: 'quiz', prompt: 'Example 2: groups of 3 or 4?', play: ex('meter/4', { tempo: 100, lanes: { kick: [1, 9], snare: [5, 13], hatC: E8 }, vel: { kick: { 1: 127 } } }), options: [{ id: '3', label: '3' }, { id: '4', label: '4' }], answer: '4' },
    { id: 'q3', type: 'quiz', prompt: 'Example 3: groups of 3 or 4?', play: ex('meter/3b', { tempo: 110, meter: [3, 4], lanes: { kick: [1], hatC: [1, 5, 9], snare: [9] }, vel: { kick: { 1: 127 } } }), options: [{ id: '3', label: '3' }, { id: '4', label: '4' }], answer: '3' },
  ],
});

def('junction/waltzhistory', {
  title: 'The waltz',
  blocks: [
    { id: 'w1', type: 'text', claim: 'W1' },
    { id: 'w2', type: 'text', claim: 'W2' },
    { id: 'w3', type: 'text', claim: 'W3' },
    { id: 'ex', type: 'example', label: 'Hear an oom-pah-pah', demo: waltzExample('hist', 'F'), loops: 4, required: false },
    { id: 'q1', type: 'quiz', prompt: 'What meter is a waltz in?', options: [{ id: '34', label: '3/4' }, { id: '44', label: '4/4' }, { id: '54', label: '5/4' }], answer: '34' },
  ],
});

def('junction/waltz', {
  title: 'Oom-pah-pah',
  blocks: [
    { id: 't1', type: 'text', text: 'Build a waltz pattern with bass and chords: a bass note on beat 1 (“oom”), then chords on beats 2 and 3 (“pah-pah”). This 3/4 bar has six eighth-note steps: beat 1 is step 1, beat 2 is step 3, beat 3 is step 5.' },
    { id: 'grid', type: 'grid', lanes: [{ track: 'bass', kind: 'bass' }, { track: 'chord', kind: 'chord' }], stepTicks: EIGHTH, bassPitches: [36, 41, 43, 45], check: { kind: 'waltz' }, listen: true },
  ],
  work: { from: 'fresh', start: userStart({ tempo: 132, meter: [3, 4] }, 'junction/waltz'), toDraft: true },
});

def('junction/sync', {
  title: 'Syncopation and clave',
  stop: { id: 'havana', phase: 'build' },
  blocks: [
    { id: 't1', type: 'text', text: 'Syncopation puts accents where you do not expect them: between the main beats, or on the weak ones. It creates a pull that makes you want to move.' },
    { id: 'q1', type: 'quiz', prompt: 'Which clap pattern is syncopated?', options: [
      { id: 'a', label: 'Example A', demo: ex('sync/on', { tempo: 100, lanes: { kick: Q, clap: Q } }) },
      { id: 'b', label: 'Example B', demo: ex('sync/off', { tempo: 100, lanes: { kick: Q, clap: [4, 7, 11, 14] } }) },
    ], answer: 'b' },
    { id: 'mentor', type: 'mentor', mentor: 'lina', text: 'Bienvenidos to the Havana stop. I’m Maestra Lina, a fictional guide. Clave is a short pattern that the rest of the music lines up with. Let’s hear it, then build it.' },
    { id: 'h1', type: 'text', claim: 'H1' },
    { id: 'card', type: 'card', title: 'Sound Card: clave', claims: ['H1', 'H2', 'H3'], stopPhase: 'havana:hear',
      text: 'Musicians often write clave across two bars of eighth notes. Here it is compressed into one bar of 16 sixteenth steps: the spacing between strokes stays the same, but at the same quarter-note tempo it lasts half as long as the two-bar version. This demo is son clave, 3-2, on the game’s synthesized clave sound.',
      demo: ex('clave/son32', { tempo: 100, lanes: { perc: CLAVE.son32 } }), loops: 3, label: 'Play son clave 3-2', required: true },
    { id: 'groove', type: 'groove', stop: 'havana', stopPhase: 'havana:build', tempo: 100, sounds: { perc: 'dtb.clave.v1' }, layers: HAVANA_TARGET,
      note: 'The kick and hat layers are practice layers so you can feel clave against a steady beat — they are not a traditional son arrangement.' },
  ],
});

def('junction/beyond', {
  title: 'Other groupings',
  stop: { id: 'havana', phase: 'change' },
  blocks: [
    { id: 't1', type: 'text', text: 'Beats can group in other ways. Eight eighth notes can be counted 2+2+2+2, or 3+3+2: ONE-two-three FOUR-five-six SEVEN-eight.' },
    { id: 'q1', type: 'quiz', prompt: 'How is this pattern grouped?', play: ex('group/332', { tempo: 100, lanes: { kick: [1, 7, 13], hatC: E8 }, vel: { hatC: { 1: 120, 7: 120, 13: 120, 3: 50, 5: 50, 9: 50, 11: 50, 15: 50 } } }), options: [{ id: '2222', label: '2+2+2+2' }, { id: '332', label: '3+3+2' }, { id: '44', label: '4+4' }], answer: '332' },
    { id: 'h2', type: 'text', claim: 'H2' },
    { id: 'q2', type: 'quiz', prompt: 'Which one is rumba clave?', options: [
      { id: 'a', label: 'Example A', demo: ex('clave/son32b', { tempo: 100, lanes: { perc: CLAVE.son32 } }) },
      { id: 'b', label: 'Example B', demo: ex('clave/rumba32', { tempo: 100, lanes: { perc: CLAVE.rumba32 } }) },
    ], answer: 'b', explain: 'In rumba clave the third stroke arrives one step later (step 8 instead of step 7).' },
    { id: 'q3', type: 'quiz', prompt: 'This clave starts on its two-stroke side. Is it 3-2 or 2-3?', play: ex('clave/son23', { tempo: 100, lanes: { perc: CLAVE.son23, kick: [1] }, levels: { kick: 0.5 } }), options: [{ id: '32', label: '3-2' }, { id: '23', label: '2-3' }], answer: '23' },
    { id: 'groove', type: 'groove', stop: 'havana', stopPhase: 'havana:change', tempo: 100, sounds: { perc: 'dtb.clave.v1' }, variation: true,
      layers: [{ track: 'perc', steps: CLAVE.son23, label: 'Son clave 2-3' }],
      note: 'After it matches, change something of your own — add a shaker feel with the hats, move the kick — and listen.' },
    { id: 'keep', type: 'keep', label: 'Keep my clave groove', source: 'block:groove', stopPhase: 'havana:keep', check: { kind: 'notEmpty' } },
    { id: 'alt', type: 'example', label: 'Hear 3/4 and 4/4 take turns', demo: alternating, scope: 'arrangement', loops: 1, required: true },
    { id: 'q4', type: 'quiz', prompt: 'In that demo, which section came first?', options: [{ id: '3', label: 'A section counted in 3' }, { id: '4', label: 'A section counted in 4' }], answer: '3' },
  ],
});

def('junction/soundtrack', {
  title: 'Keep your junction track',
  blocks: [
    { id: 't1', type: 'text', text: 'Make a track that uses 3/4. Your oom-pah-pah is here. Add a 4/4 pattern and let them take turns if you like, then keep it.' },
    { id: 'ed', type: 'editor', parts: ['drums', 'bass', 'harmony'], check: { kind: 'meterUsed', num: 3, den: 4 } },
    { id: 'keep', type: 'keep', label: 'Keep my junction track', check: { kind: 'meterUsed', num: 3, den: 4 } },
  ],
  work: { from: 'draft', start: userStart({ tempo: 132, meter: [3, 4], grid: EIGHTH, bass: [[1, 36, 1]], stabs: [[3, 'C'], [5, 'C']], stabGrid: EIGHTH }, 'junction/soundtrack') },
});

// ============================== STUDIO TIME ==============================

def('studio/timbre', {
  title: 'Timbre',
  blocks: [
    { id: 'mentor', type: 'mentor', mentor: 'knobs', text: 'BEEP. I am Knobs, a fictional studio robot. Today: the color of sound.' },
    { id: 't1', type: 'text', text: 'Timbre (say “TAM-ber”) is the colour of a sound — why two instruments sound different playing the same note. Same melody, three sounds:' },
    { id: 'q1', type: 'quiz', prompt: 'Which one is the roundest, least bright sound?', options: [
      { id: 'a', label: 'Sound A', demo: ex('timbre/lead', { tempo: 100, melody: timbreMelody, sounds: { melody: 'dtb.lead.v1' } }) },
      { id: 'b', label: 'Sound B', demo: ex('timbre/square', { tempo: 100, melody: timbreMelody, sounds: { melody: 'dtb.square.v1' } }) },
      { id: 'c', label: 'Sound C', demo: ex('timbre/pluck', { tempo: 100, melody: timbreMelody, sounds: { melody: 'dtb.pluck.v1' } }) },
    ], answer: 'a', explain: 'Sound A is a triangle wave: few bright overtones, so it sounds round. B is a buzzier square wave; C starts bright and quickly darkens, like a pluck.' },
    { id: 'q2', type: 'quiz', prompt: 'Which one starts bright and quickly turns darker, like a plucked string?', options: [{ id: 'a', label: 'Sound A' }, { id: 'b', label: 'Sound B' }, { id: 'c', label: 'Sound C' }], answer: 'c' },
  ],
});

def('studio/tr808', {
  title: 'Drum machines',
  blocks: [
    { id: 't1', type: 'text', claim: 'T1' },
    { id: 't2', type: 'text', claim: 'T2' },
    { id: 'card', type: 'card', title: 'Sound Card: drum-machine sounds', claims: ['T1', 'T2'],
      text: 'These are Drop the Beat’s own synthesized sounds, inspired by classic drum machines — they are not recordings of a TR-808. Listen for the long, booming kick, the clap and the cowbell.',
      demo: ex('808ish', { tempo: 96, lanes: { kick: [1, 11], clap: [5, 13], hatC: E8, perc: [4, 7, 15] }, sounds: { perc: 'dtb.cowbell.v1' }, params: { kick: { decay: 1.0, pitch: 45 } } }), loops: 2, label: 'Play the demo', required: true },
    { id: 'q1', type: 'quiz', prompt: 'How did the TR-808 make its sounds?', options: [{ id: 'a', label: 'By playing recordings of real drums' }, { id: 'b', label: 'With electronic circuits (analog synthesis)' }, { id: 'c', label: 'With a microphone' }], answer: 'b' },
  ],
});

def('studio/kicklab', {
  title: 'Kick lab',
  blocks: [
    { id: 't1', type: 'text', text: 'A kick’s length changes everything. A short kick punches; a long kick booms. Make one of each and listen. Then choose which one goes into your studio song.' },
    { id: 'lab', type: 'kicklab' },
  ],
  work: {
    from: 'fresh',
    start: userStart({ tempo: 96, patterns: { A: { lanes: { kick: [1, 11], snare: [5, 13], hatC: E8 }, bass: [[1, 36, 2], [11, 43, 2]] } }, main: 'A', sections: [['A', 4, 'verse']], params: { kick: { decay: 0.8 } } }, 'studio/kicklab'),
    toDraft: true,
  },
});

def('studio/dynamics', {
  title: 'Dynamics',
  blocks: [
    { id: 't1', type: 'text', text: 'Dynamics are how loud or soft notes are. Loud accents and soft “ghost” notes give a groove life.' },
    { id: 'q1', type: 'quiz', prompt: 'Which hi-hat part has accents?', options: [{ id: 'a', label: 'Example A', demo: flatHats }, { id: 'b', label: 'Example B', demo: accentHats }], answer: 'b' },
    { id: 't2', type: 'text', text: 'Now shape the hats. Choose “Change loudness”, then tap hits to make some loud and some soft. Listen to a full loop.' },
    { id: 'grid', type: 'grid', velocity: true, lanes: [{ track: 'kick', kind: 'drum', editable: false }, { track: 'hatC', kind: 'drum' }], stepTicks: SIXTEENTH, check: { kind: 'velocityLevels', track: 'hatC', min: 2 }, listen: true },
  ],
  work: { from: 'fresh', start: userStart({ tempo: 96, lanes: { kick: [1, 9], hatC: E8 } }, 'studio/dynamics') },
});

def('studio/song', {
  title: 'Build a song',
  blocks: [
    { id: 't1', type: 'text', text: 'Build a song of 8 to 32 bars. Start with an intro, end with an outro, and include at least one verse and one chorus. Make the chorus clearly different from the verse — add a melody, bring in chords, change the drums.' },
    { id: 'tip', type: 'text', kind: 'tip', text: 'Tip: duplicate pattern A to make a chorus pattern, change it, then set each section’s role and pattern in the arrangement.' },
    { id: 'song', type: 'song', check: { kind: 'song', minBars: 8, maxBars: 32 }, listen: true, listenScope: 'arrangement' },
  ],
  work: { from: 'draft', start: userStart({ tempo: 96, patterns: { A: { lanes: { kick: [1, 11], snare: [5, 13], hatC: E8 }, bass: [[1, 36, 2], [11, 43, 2]] } }, main: 'A', sections: [['A', 4, 'verse']] }, 'studio/song'), toDraft: true },
});

def('studio/soundtrack', {
  title: 'Keep your song',
  blocks: [
    { id: 't1', type: 'text', text: 'Keep your song in the library. At the Rooftop Festival you’ll perform it.' },
    { id: 'ed', type: 'song', check: null },
    { id: 'keep', type: 'keep', label: 'Keep my studio song', check: { kind: 'song', minBars: 8, maxBars: 32 } },
  ],
  work: { from: 'draft', start: userStart({ tempo: 96, patterns: { A: { lanes: { kick: [1, 11], snare: [5, 13], hatC: E8 } } }, main: 'A', sections: [['A', 4, 'verse']] }, 'studio/soundtrack') },
});

// ============================== ROOFTOP FESTIVAL ==============================

def('festival/soundcheck', {
  title: 'Soundcheck',
  blocks: [
    { id: 'mentor', type: 'mentor', mentor: 'pip', text: 'Stage Manager Pip here — fictional, but very organised. Let’s check your song before the show.' },
    { id: 't1', type: 'text', text: 'Pick the song you’ll perform. It needs an intro and an outro, a verse and a chorus, 8 to 32 bars, and drums, bass, melody and harmony you can hear somewhere in it. You can fix anything right here.' },
    { id: 'sc', type: 'soundcheck' },
  ],
});

def('festival/show', {
  title: 'Showtime',
  blocks: [
    { id: 't1', type: 'text', text: 'Showtime! Launch each section when you’re ready — your cue lands when the current section ends, and a section keeps looping until you cue the next one. Prefer not to play live? The assisted performance and the visual run-through count too.' },
    { id: 'perf', type: 'perform' },
  ],
  work: { from: 'draft', start: null },
});

def('festival/bow', {
  title: 'Take a bow',
  blocks: [
    { id: 'bow', type: 'bow' },
  ],
});

// ============================== CHICAGO HOUSE STOP ==============================

export const STOP_PAGES = {
  'stop/chicago': {
    ref: 'stop/chicago',
    lesson: 'stop/chicago',
    title: 'Chicago house',
    stopId: 'chicago',
    blocks: [
      { id: 'mentor', type: 'mentor', mentor: 'juno', text: 'Hey, I’m DJ Juno — a fictional guide. Welcome to Chicago. Same drum lanes you used at the block party, very different feel.' },
      { id: 'h-head', type: 'text', kind: 'heading', text: 'Hear' },
      { id: 'c1', type: 'text', claim: 'C1' },
      { id: 'c3', type: 'text', claim: 'C3' },
      { id: 'card', type: 'card', title: 'Sound Card: four on the floor', claims: ['C1', 'C2'], stopPhase: 'chicago:hear',
        text: 'A kick on every beat, open hats between them, a clap on 2 and 4. This demo is an original pattern at 122 BPM, a tempo chosen for this game — house tempos vary.',
        demo: ex('chicago', { tempo: 122, lanes: { kick: Q, hatO: OFF, clap: [5, 13] } }), loops: 3, label: 'Play the house demo', required: true },
      { id: 'c2', type: 'text', claim: 'C2' },
      { id: 'b-head', type: 'text', kind: 'heading', text: 'Build, then Change' },
      { id: 'groove', type: 'groove', stop: 'chicago', stopPhase: 'chicago:build', variationPhase: 'chicago:change', tempo: 122, layers: CHICAGO_TARGET, variation: true,
        note: 'After the groove matches, change something on purpose — use the same tools as Block Party’s variation step — and listen to a full loop.' },
      { id: 'k-head', type: 'text', kind: 'heading', text: 'Keep' },
      { id: 'keep', type: 'keep', label: 'Keep my house groove', source: 'block:groove', stopPhase: 'chicago:keep', check: { kind: 'notEmpty' } },
    ],
  },
};

export function stepDef(ref) {
  return STEPS[ref] || STOP_PAGES[ref] || null;
}
