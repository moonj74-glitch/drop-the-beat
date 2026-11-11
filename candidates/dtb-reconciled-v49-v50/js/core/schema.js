// schemaVersion 1 validators. Pure.
import { FORMAT_WORKSPACE, SCHEMA_VERSION, TRACK_IDS, DRUM_TRACKS, PITCHED_TRACKS, SECTION_ROLES } from './constants.js';
import { ID_PATTERNS } from './ids.js';
import { ADJECTIVES, NOUNS, NAME_LIST_VERSION } from './names.js';
import { SOUNDS, TRACK_SOUNDS } from './sounds.js';
import { LIMITS } from './limits.js';
import { UNSAFE_KEYS, utf8Length } from './strict-json.js';
import { STEP_REFS, STOP_IDS, LESSON_IDS } from '../content/curriculum.js';

export class ValidationError extends Error {
  constructor(path, message) {
    super(`${path}: ${message}`);
    this.name = 'ValidationError';
    this.path = path;
    this.detail = message;
  }
}

function fail(path, msg) {
  throw new ValidationError(path, msg);
}
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

function checkKeys(o, path, required, optional = []) {
  if (!isObj(o)) fail(path, 'must be an object');
  for (const k of Object.keys(o)) {
    if (UNSAFE_KEYS.includes(k)) fail(path, `key "${k}" is not allowed`);
    if (!required.includes(k) && !optional.includes(k)) fail(path, `unknown key "${k}"`);
  }
  for (const k of required) if (!Object.prototype.hasOwnProperty.call(o, k)) fail(path, `missing "${k}"`);
}
function int(v, path, min, max) {
  if (!Number.isInteger(v)) fail(path, 'must be a whole number');
  if (v < min || v > max) fail(path, `must be between ${min} and ${max}`);
  return v;
}
function num(v, path, min, max) {
  if (typeof v !== 'number' || !Number.isFinite(v)) fail(path, 'must be a finite number');
  if (v < min || v > max) fail(path, `must be between ${min} and ${max}`);
  return v;
}
function bool(v, path) {
  if (typeof v !== 'boolean') fail(path, 'must be true or false');
}
function oneOf(v, path, list) {
  if (!list.includes(v)) fail(path, 'has an unsupported value');
}
function str(v, path, re, max = 64) {
  if (typeof v !== 'string' || v.length > max || (re && !re.test(v))) fail(path, 'has an invalid format');
}

// Extension data: any JSON value within bounds; kept as inert data.
export function validateExt(v, path = 'ext') {
  let nodes = 0;
  function walk(x, depth, p) {
    nodes++;
    if (nodes > LIMITS.extMaxNodes) fail(path, 'extension data has too many parts');
    if (x === null || typeof x === 'boolean') return;
    if (typeof x === 'number') { if (!Number.isFinite(x)) fail(p, 'non-finite number'); return; }
    if (typeof x === 'string') { if (x.length > LIMITS.maxStringLength) fail(p, 'text too long'); return; }
    if (depth >= LIMITS.extMaxDepth) fail(path, 'extension data is nested too deeply');
    if (Array.isArray(x)) { x.forEach((y, k) => walk(y, depth + 1, `${p}[${k}]`)); return; }
    if (isObj(x)) {
      for (const k of Object.keys(x)) {
        if (UNSAFE_KEYS.includes(k)) fail(p, `key "${k}" is not allowed`);
        if (k.length > 128) fail(p, 'key too long');
        walk(x[k], depth + 1, `${p}.${k}`);
      }
      return;
    }
    fail(p, 'unsupported value');
  }
  walk(v, 0, path);
  if (utf8Length(JSON.stringify(v)) > LIMITS.extMaxBytes) fail(path, 'extension data is too large');
}

const STEP_OR_STOP = new Set([...STEP_REFS, ...STOP_IDS.map((s) => `stop/${s}`)]);

export function validateCreation(c, path = 'creation', { checkSize = true } = {}) {
  checkKeys(c, path, ['id', 'revision', 'name', 'origin', 'tempo', 'swing', 'tracks', 'patterns', 'main', 'sections'], ['ext']);
  str(c.id, `${path}.id`, ID_PATTERNS.creation);
  int(c.revision, `${path}.revision`, 1, 1e9);
  checkKeys(c.name, `${path}.name`, ['list', 'a', 'n', 'num']);
  int(c.name.list, `${path}.name.list`, NAME_LIST_VERSION, NAME_LIST_VERSION);
  int(c.name.a, `${path}.name.a`, 0, ADJECTIVES.length - 1);
  int(c.name.n, `${path}.name.n`, 0, NOUNS.length - 1);
  int(c.name.num, `${path}.name.num`, 1, 99);
  checkKeys(c.origin, `${path}.origin`, ['kind'], ['from', 'step']);
  oneOf(c.origin.kind, `${path}.origin.kind`, ['lesson', 'free', 'remix', 'copy16', 'import', 'example']);
  if (c.origin.from !== undefined) str(c.origin.from, `${path}.origin.from`, ID_PATTERNS.creation);
  if (c.origin.step !== undefined && !STEP_OR_STOP.has(c.origin.step)) fail(`${path}.origin.step`, 'unknown step');
  int(c.tempo, `${path}.tempo`, 40, 240);
  int(c.swing, `${path}.swing`, 50, 75);

  if (!Array.isArray(c.tracks) || c.tracks.length !== TRACK_IDS.length) fail(`${path}.tracks`, `must list all ${TRACK_IDS.length} tracks`);
  const seenTracks = new Set();
  c.tracks.forEach((t, k) => {
    const tp = `${path}.tracks[${k}]`;
    checkKeys(t, tp, ['id', 'sound', 'level', 'pan', 'mute'], ['params']);
    oneOf(t.id, `${tp}.id`, TRACK_IDS);
    if (seenTracks.has(t.id)) fail(`${tp}.id`, 'duplicate track');
    seenTracks.add(t.id);
    oneOf(t.sound, `${tp}.sound`, TRACK_SOUNDS[t.id]);
    num(t.level, `${tp}.level`, 0, 1);
    num(t.pan, `${tp}.pan`, -1, 1);
    bool(t.mute, `${tp}.mute`);
    if (t.params !== undefined) {
      const spec = SOUNDS[t.sound].params;
      checkKeys(t.params, `${tp}.params`, [], Object.keys(spec));
      for (const [k, v] of Object.entries(t.params)) num(v, `${tp}.params.${k}`, spec[k].min, spec[k].max);
    }
  });

  if (!Array.isArray(c.patterns) || c.patterns.length < 1 || c.patterns.length > LIMITS.maxPatterns) {
    fail(`${path}.patterns`, `must have 1–${LIMITS.maxPatterns} patterns`);
  }
  const patternTicksById = new Map();
  let totalEvents = 0;
  c.patterns.forEach((p, k) => {
    const pp = `${path}.patterns[${k}]`;
    checkKeys(p, pp, ['id', 'meter', 'bars', 'events'], ['ext']);
    str(p.id, `${pp}.id`, ID_PATTERNS.pattern);
    if (patternTicksById.has(p.id)) fail(`${pp}.id`, 'duplicate pattern id');
    checkKeys(p.meter, `${pp}.meter`, ['num', 'den']);
    int(p.meter.num, `${pp}.meter.num`, 1, 16);
    oneOf(p.meter.den, `${pp}.meter.den`, [2, 4, 8, 16]);
    const bt = p.meter.num * (4 / p.meter.den) * 96;
    if (!Number.isInteger(bt)) fail(`${pp}.meter`, 'bar length is not a whole number of ticks');
    int(p.bars, `${pp}.bars`, 1, LIMITS.maxBarsPerPattern);
    const len = bt * p.bars;
    if (len > LIMITS.maxPatternTicks) fail(pp, 'pattern is longer than supported');
    patternTicksById.set(p.id, len);
    if (!Array.isArray(p.events) || p.events.length > LIMITS.maxEventsPerPattern) fail(`${pp}.events`, 'too many events');
    totalEvents += p.events.length;
    if (totalEvents > LIMITS.maxEventsPerCreation) fail(`${path}.patterns`, 'too many events in this creation');
    const seen = new Set();
    p.events.forEach((e, j) => {
      const ep = `${pp}.events[${j}]`;
      checkKeys(e, ep, ['track', 'on', 'gate', 'vel'], ['midi']);
      oneOf(e.track, `${ep}.track`, TRACK_IDS);
      int(e.on, `${ep}.on`, 0, len - 1);
      int(e.gate, `${ep}.gate`, 1, len - e.on);
      int(e.vel, `${ep}.vel`, 1, 127);
      if (PITCHED_TRACKS.includes(e.track)) {
        if (e.midi === undefined) fail(`${ep}.midi`, 'pitched events need a pitch');
        int(e.midi, `${ep}.midi`, 0, 127);
      } else if (e.midi !== undefined) fail(`${ep}.midi`, 'drum events cannot have a pitch');
      const key = DRUM_TRACKS.includes(e.track) ? `${e.track}|${e.on}` : `${e.track}|${e.on}|${e.midi}`;
      if (seen.has(key)) fail(ep, 'duplicate event');
      seen.add(key);
    });
    if (p.ext !== undefined) validateExt(p.ext, `${pp}.ext`);
  });
  if (!patternTicksById.has(c.main)) fail(`${path}.main`, 'refers to a missing pattern');

  if (!Array.isArray(c.sections) || c.sections.length > LIMITS.maxSections) fail(`${path}.sections`, `must have at most ${LIMITS.maxSections} sections`);
  const seenSections = new Set();
  let arrTicks = 0;
  c.sections.forEach((s, k) => {
    const sp = `${path}.sections[${k}]`;
    checkKeys(s, sp, ['id', 'pattern', 'repeats', 'role']);
    str(s.id, `${sp}.id`, ID_PATTERNS.section);
    if (seenSections.has(s.id)) fail(`${sp}.id`, 'duplicate section id');
    seenSections.add(s.id);
    if (!patternTicksById.has(s.pattern)) fail(`${sp}.pattern`, 'refers to a missing pattern');
    int(s.repeats, `${sp}.repeats`, 1, LIMITS.maxRepeats);
    oneOf(s.role, `${sp}.role`, SECTION_ROLES);
    arrTicks += patternTicksById.get(s.pattern) * s.repeats;
  });
  if (arrTicks > LIMITS.maxArrangementTicks) fail(`${path}.sections`, 'arrangement is longer than supported');
  if (c.ext !== undefined) validateExt(c.ext, `${path}.ext`);
  if (checkSize && utf8Length(JSON.stringify(c)) > LIMITS.maxCreationBytes) fail(path, 'creation is larger than supported');
  return c;
}

export function defaultSettings() {
  return { reducedMotion: 'system', leftHanded: false, textSize: 100, volume: 0.8, readRate: 1, deckAssist: true };
}
export function emptyProgress() {
  return { steps: [], stops: [], drafts: [] };
}

export function validateSettings(s, path = 'settings') {
  checkKeys(s, path, ['reducedMotion', 'leftHanded', 'textSize', 'volume', 'readRate', 'deckAssist']);
  oneOf(s.reducedMotion, `${path}.reducedMotion`, ['system', 'on', 'off']);
  bool(s.leftHanded, `${path}.leftHanded`);
  oneOf(s.textSize, `${path}.textSize`, [100, 125, 150, 175, 200]);
  num(s.volume, `${path}.volume`, 0, 1);
  num(s.readRate, `${path}.readRate`, 0.5, 2);
  bool(s.deckAssist, `${path}.deckAssist`);
}

function validateStars(st, path) {
  checkKeys(st, path, ['part', 'full', 'variation']);
  bool(st.part, `${path}.part`); bool(st.full, `${path}.full`); bool(st.variation, `${path}.variation`);
}

export function validateProgress(p, creationIds, path = 'progress') {
  checkKeys(p, path, ['steps', 'stops', 'drafts']);
  if (!Array.isArray(p.steps) || p.steps.length > STEP_REFS.length) fail(`${path}.steps`, 'invalid list');
  const seen = new Set();
  p.steps.forEach((r, k) => {
    const rp = `${path}.steps[${k}]`;
    checkKeys(r, rp, ['ref', 'done', 'assisted'], ['creation', 'stars', 'help']);
    oneOf(r.ref, `${rp}.ref`, STEP_REFS);
    if (seen.has(r.ref)) fail(`${rp}.ref`, 'duplicate step record');
    seen.add(r.ref);
    bool(r.done, `${rp}.done`);
    bool(r.assisted, `${rp}.assisted`);
    if (r.help !== undefined) oneOf(r.help, `${rp}.help`, ['timing', 'auto-performance', 'visual']);
    if (r.creation !== undefined && !creationIds.has(r.creation)) fail(`${rp}.creation`, 'refers to a missing creation');
    if (r.stars !== undefined) validateStars(r.stars, `${rp}.stars`);
  });
  if (!Array.isArray(p.stops) || p.stops.length > STOP_IDS.length) fail(`${path}.stops`, 'invalid list');
  const seenStops = new Set();
  p.stops.forEach((r, k) => {
    const rp = `${path}.stops[${k}]`;
    checkKeys(r, rp, ['id', 'phases', 'stars'], ['creation']);
    oneOf(r.id, `${rp}.id`, STOP_IDS);
    if (seenStops.has(r.id)) fail(`${rp}.id`, 'duplicate stop record');
    seenStops.add(r.id);
    checkKeys(r.phases, `${rp}.phases`, ['hear', 'build', 'change', 'keep']);
    for (const ph of ['hear', 'build', 'change', 'keep']) bool(r.phases[ph], `${rp}.phases.${ph}`);
    validateStars(r.stars, `${rp}.stars`);
    if (r.creation !== undefined && !creationIds.has(r.creation)) fail(`${rp}.creation`, 'refers to a missing creation');
  });
  if (!Array.isArray(p.drafts) || p.drafts.length > LESSON_IDS.length + STOP_IDS.length) fail(`${path}.drafts`, 'invalid list');
  const seenDrafts = new Set();
  const draftKeys = [...LESSON_IDS, ...STOP_IDS.map((s) => `stop/${s}`)];
  p.drafts.forEach((d, k) => {
    const dp = `${path}.drafts[${k}]`;
    checkKeys(d, dp, ['lesson', 'creation']);
    oneOf(d.lesson, `${dp}.lesson`, draftKeys);
    if (seenDrafts.has(d.lesson)) fail(`${dp}.lesson`, 'duplicate draft');
    seenDrafts.add(d.lesson);
    validateCreation(d.creation, `${dp}.creation`);
  });
}

export function schemaStatus(obj) {
  if (!isObj(obj) || obj.format !== FORMAT_WORKSPACE) return 'invalid';
  if (!Number.isInteger(obj.schemaVersion) || obj.schemaVersion < 1) return 'invalid';
  if (obj.schemaVersion > SCHEMA_VERSION) return 'future';
  return 'current';
}

export function validateEnvelope(env, path = 'workspace') {
  checkKeys(env, path, ['format', 'schemaVersion', 'app', 'commit', 'creations', 'progress', 'settings'], ['ext']);
  if (env.format !== FORMAT_WORKSPACE) fail(`${path}.format`, 'not a Drop the Beat workspace');
  if (env.schemaVersion !== SCHEMA_VERSION) fail(`${path}.schemaVersion`, 'unsupported schema version');
  str(env.app, `${path}.app`, /^[0-9A-Za-z.+-]{1,32}$/, 32);
  checkKeys(env.commit, `${path}.commit`, ['seq', 'id']);
  int(env.commit.seq, `${path}.commit.seq`, 0, 2 ** 31);
  str(env.commit.id, `${path}.commit.id`, ID_PATTERNS.commit);
  if (!Array.isArray(env.creations)) fail(`${path}.creations`, 'must be a list');
  const ids = new Set();
  env.creations.forEach((c, k) => {
    validateCreation(c, `${path}.creations[${k}]`);
    if (ids.has(c.id)) fail(`${path}.creations[${k}].id`, 'duplicate creation id');
    ids.add(c.id);
  });
  validateProgress(env.progress, ids, `${path}.progress`);
  validateSettings(env.settings, `${path}.settings`);
  if (env.ext !== undefined) validateExt(env.ext, `${path}.ext`);
  return env;
}
