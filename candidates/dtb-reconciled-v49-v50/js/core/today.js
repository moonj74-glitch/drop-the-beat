// Today's Beat: one small prompt a day, picked from the player's local date. Pure.
// No server and no streaks: missing a day costs nothing. Only the last day made and a
// running total are kept (ext.today = { last: 'YYYY-MM-DD', total }). Prompt ids are stable.
import { getPattern, getTrack } from './model.js';
import { laneCells } from './scoring.js';
import { SIXTEENTH, DRUM_TRACKS } from './constants.js';
import { isSwungTick } from './timeline.js';

const evs = (c) => getPattern(c, c.main).events;
const cells = (c, track) => laneCells(getPattern(c, c.main), track, SIXTEENTH);
const drums = (c) => evs(c).filter((e) => DRUM_TRACKS.includes(e.track));
const bass = (c) => evs(c).filter((e) => e.track === 'bass');
const used = (c) => new Set(evs(c).filter((e) => e.track === 'bass' || DRUM_TRACKS.includes(e.track)).map((e) => e.track));
const backbeat = (c) => cells(c, 'snare').size + cells(c, 'clap').size > 0;
const percIs = (c, sound) => getTrack(c, 'perc').sound === sound;

export const TODAY_PROMPTS = Object.freeze([
  { id: 'three', title: 'Only three sounds', text: 'Use exactly three sounds (drums or bass), nothing else.', check: (c) => used(c).size === 3 },
  { id: 'swing90', title: '90 BPM with swing', text: 'Tempo 88 to 92 BPM, swing 58% or more, and at least one hit on an in-between step.',
    check: (c) => c.tempo >= 88 && c.tempo <= 92 && c.swing >= 58 && evs(c).some((e) => isSwungTick(e.on)) },
  { id: 'nokick', title: 'No kick', text: 'A groove with no kick at all: six or more drum hits, with a snare or clap.', check: (c) => cells(c, 'kick').size === 0 && drums(c).length >= 6 && backbeat(c) },
  { id: 'bassleads', title: 'Bass leads', text: 'Six or more bass notes and no more than six drum hits.', check: (c) => bass(c).length >= 6 && drums(c).length <= 6 },
  { id: 'fastlight', title: 'Fast and light', text: 'Tempo 130 BPM or faster, with 10 drum hits or fewer (at least one).', check: (c) => c.tempo >= 130 && drums(c).length >= 1 && drums(c).length <= 10 },
  { id: 'slowjam', title: 'Slow jam', text: 'Tempo 75 BPM or slower, with a kick and a snare or clap.', check: (c) => c.tempo <= 75 && cells(c, 'kick').size > 0 && backbeat(c) },
  { id: 'hats16', title: 'Sixteen hats', text: 'Closed hats on all 16 steps, at 100 BPM or slower.', check: (c) => cells(c, 'hatC').size === 16 && c.tempo <= 100 },
  { id: 'claveday', title: 'Clave day', text: 'Set percussion to Clave, play three or more clave hits, and keep a kick.', check: (c) => percIs(c, 'dtb.clave.v1') && cells(c, 'perc').size >= 3 && cells(c, 'kick').size > 0 },
  { id: 'cowbass', title: 'Cowbell and bass', text: 'Set percussion to Cowbell with two or more hits, plus two or more bass notes.', check: (c) => percIs(c, 'dtb.cowbell.v1') && cells(c, 'perc').size >= 2 && bass(c).length >= 2 },
  { id: 'fronthalf', title: 'Front-loaded', text: 'Five or more drum hits, all in the first half of the bar (steps 1 to 8).', check: (c) => drums(c).length >= 5 && drums(c).every((e) => e.on < 8 * SIXTEENTH) },
  { id: 'between', title: 'In-betweens', text: 'Four or more drum hits on in-between steps (2, 4, 6 … 16).', check: (c) => drums(c).filter((e) => isSwungTick(e.on)).length >= 4 },
  { id: 'clapback', title: 'Clap back', text: 'Claps on steps 5 and 13, and no snare.', check: (c) => cells(c, 'clap').has('5') && cells(c, 'clap').has('13') && cells(c, 'snare').size === 0 },
  { id: 'seven', title: 'Lucky seven', text: 'Exactly seven drum hits, plus at least one bass note.', check: (c) => drums(c).length === 7 && bass(c).length >= 1 },
  { id: 'openup', title: 'Open up', text: 'Open hats on three or more steps, and no closed hats.', check: (c) => cells(c, 'hatO').size >= 3 && cells(c, 'hatC').size === 0 },
]);

const DAY_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const pad = (n) => String(n).padStart(2, '0');

/** The player's local calendar day, 'YYYY-MM-DD'. */
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

const dayNumber = (key) => { const m = DAY_RE.exec(key); return m ? Math.floor(Date.UTC(+m[1], +m[2] - 1, +m[3]) / 864e5) : null; };

/** Same day, same prompt for everyone; the next day always brings a different one. */
export function promptFor(key) {
  const n = dayNumber(key) ?? 0;
  const len = TODAY_PROMPTS.length;
  return TODAY_PROMPTS[(((n * 5) % len) + len) % len]; // 5 is coprime with 14, so all prompts come round before any repeats
}

/** Stored data is never trusted: a bad entry reads as "never made". */
export function todayExt(ws) {
  const t = ws && ws.ext && ws.ext.today;
  const ok = t && typeof t === 'object' && !Array.isArray(t);
  const last = ok && typeof t.last === 'string' && dayNumber(t.last) !== null ? t.last : null;
  const total = ok && Number.isInteger(t.total) && t.total >= 0 && t.total <= 100000 ? t.total : 0;
  return { last, total: last ? Math.max(total, 1) : total };
}

export const madeToday = (ws, key) => todayExt(ws).last === key;

/** Record today's beat as made. Making it again the same day changes nothing. */
export function withTodayMade(ws, key) {
  const cur = todayExt(ws);
  if (cur.last === key) return ws;
  return { ...ws, ext: { ...(ws.ext || {}), today: { last: key, total: cur.total + 1 } } };
}
