// Client missions: a fictional artist brings a rough mix with a note; the player fixes it on
// the mixing desk. Pure. Only technical criteria are scored, each with the numbers that
// decided it, so taste stays free: two different good mixes can both pass. Mission ids are
// stable; finished missions are kept in ws.ext.mix.done.
import { buildCreation } from '../core/build.js';
import { getPattern, getTrack } from '../core/model.js';
import { resolveParams } from '../core/sounds.js';
import { TRACK_LABELS } from '../core/constants.js';

const E8 = [1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23, 25, 27, 29, 31];
const BASE = {
  tempo: 100, bars: 2, chords: ['Am', 'F'],
  lanes: { kick: [1, 11, 17, 27], snare: [5, 13, 21, 29], hatC: E8, hatO: [15, 31] },
  bass: [[1, 45, 2], [7, 45, 1], [11, 48, 2], [17, 41, 2], [23, 41, 1], [27, 43, 2]],
  melody: [[1, 69, 2], [3, 72, 1], [4, 71, 1], [5, 69, 2], [9, 65, 2], [11, 67, 1], [13, 69, 3]],
};

export const db = (a, b) => (a > 0 && b > 0 ? 20 * Math.log10(a / b) : a > 0 ? Infinity : -Infinity);
const fmt = (x) => `${x >= 0 ? '+' : '−'}${Math.abs(x).toFixed(1)} dB`;
const lvl = (c, id) => getTrack(c, id).level;
const panTxt = (p) => (Math.abs(p) < 0.005 ? 'center' : `${Math.round(Math.abs(p) * 100)}% ${p < 0 ? 'left' : 'right'}`);

export const MISSIONS = Object.freeze([
  {
    id: 'bass', artist: 'Rosa Vega', role: 'singer-songwriter', note: 'I can’t hear my bass line at all. It’s the hook!',
    tip: 'Bring the bass up until it sits no more than 6 dB under the kick.',
    rough: { levels: { bass: 0.12 } },
    criteria: [(c) => { const d = db(lvl(c, 'bass'), lvl(c, 'kick')); return { ok: d >= -6, text: `Bass vs kick: ${fmt(d)} (aim: −6.0 dB or closer).` }; }],
    react: 'There it is! That bass line finally walks.',
  },
  {
    id: 'hats', artist: 'Theo Marsh', role: 'beat maker', note: 'The hats are cutting my ears. Everything else sounds small.',
    tip: 'Pull both hats down until each sits at least 3 dB under the snare.',
    rough: { levels: { hatC: 1, hatO: 1, snare: 0.6 } },
    criteria: ['hatC', 'hatO'].map((t) => (c) => { const d = db(lvl(c, t), lvl(c, 'snare')); return { ok: d <= -3, text: `${TRACK_LABELS[t]} vs snare: ${fmt(d)} (aim: −3.0 dB or lower).` }; }),
    react: 'Ahh. My ears say thank you. The snare snaps now.',
  },
  {
    id: 'wide', artist: 'Mina Cho', role: 'producer', note: 'It all sounds stuck in the middle. And the bass is leaning left?',
    tip: 'Spread a higher part 30% or more each way, and keep kick and bass in the center.',
    rough: { pans: { bass: -0.6 } },
    criteria: [
      (c) => { const l = c.tracks.filter((t) => t.pan <= -0.3 && !t.mute).map((t) => TRACK_LABELS[t.id]); const r = c.tracks.filter((t) => t.pan >= 0.3 && !t.mute).map((t) => TRACK_LABELS[t.id]);
        return { ok: l.length > 0 && r.length > 0, text: `Left 30%+: ${l.join(', ') || 'nothing'}. Right 30%+: ${r.join(', ') || 'nothing'}.` }; },
      ...['kick', 'bass'].map((t) => (c) => { const p = getTrack(c, t).pan; return { ok: Math.abs(p) <= 0.1, text: `${TRACK_LABELS[t]} pan: ${panTxt(p)} (aim: within 10% of center; low end stays in the middle).` }; }),
    ],
    react: 'Now it sounds like a room, not a tube. Low end feels solid.',
  },
  {
    id: 'fight', artist: 'DJ Ozzie', role: 'club DJ', note: 'The kick and bass are fighting. It’s all one big boom.',
    tip: 'Shorten the kick so its boom ends before the bass note takes over.',
    rough: { params: { kick: { decay: 1.2 } } },
    criteria: [(c) => { const k = resolveParams(getTrack(c, 'kick').sound, getTrack(c, 'kick').params).decay; return { ok: k <= 0.4, text: `Kick length: ${k.toFixed(2)} s (aim: 0.40 s or shorter).` }; }],
    react: 'Punch, then bass. Two things, not one mush. The floor will love it.',
  },
  {
    id: 'lead', artist: 'Kiara Bell', role: 'rapper and singer', note: 'My melody is lost behind the chords.',
    tip: 'The melody should sit at least 3 dB above the chords.',
    rough: { levels: { melody: 0.25, harmony: 0.9 } },
    criteria: [(c) => { const d = db(lvl(c, 'melody'), lvl(c, 'harmony')); return { ok: d >= 3, text: `Melody vs chords: ${fmt(d)} (aim: +3.0 dB or more).` }; }],
    react: 'Yes! The tune leads and the chords hold it up.',
  },
]);

export const missionById = (id) => MISSIONS.find((m) => m.id === id) || null;

/** The rough mix the artist brings (never saved). */
export function roughMix(m) {
  const spec = { ...BASE, ...m.rough };
  return buildCreation(spec, { seed: `mission/${m.id}` });
}

// Parts that play in the mission; every one must stay audible, so muting is never the fix.
const playing = (c) => [...new Set(getPattern(c, c.main).events.map((e) => e.track))];

/** { pass, results: [{ ok, text }] }, with the numbers that decided each line. */
export function judgeMix(m, c) {
  const silent = playing(c).filter((t) => getTrack(c, t).mute || getTrack(c, t).level < 0.1).map((t) => TRACK_LABELS[t]);
  const results = [
    ...m.criteria.map((f) => f(c)),
    { ok: silent.length === 0, text: silent.length ? `Switched off or nearly silent: ${silent.join(', ')}. The artist wants every part heard.` : 'Every part still plays.' },
  ];
  return { pass: results.every((r) => r.ok), results };
}

export function cleanDone(list) {
  return Array.isArray(list) ? [...new Set(list.filter((id) => typeof id === 'string' && missionById(id)))] : [];
}
