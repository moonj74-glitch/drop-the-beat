(() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __esm = (fn, res) => function __init() {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  };
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };

  // js/core/constants.js
  var APP_VERSION, SCHEMA_VERSION, FORMAT_WORKSPACE, FORMAT_CODE, STORAGE_KEYS, LEGACY_KEY_PREFIX, PPQ, SIXTEENTH, EIGHTH, CEILING, TRACK_IDS, DRUM_TRACKS, PITCHED_TRACKS, MONO_TRACKS, TRACK_LABELS, SECTION_ROLES, ROLE_LABELS, SAVE;
  var init_constants = __esm({
    "js/core/constants.js"() {
      APP_VERSION = "0.2.12-test";
      SCHEMA_VERSION = 1;
      FORMAT_WORKSPACE = "drop-the-beat.workspace";
      FORMAT_CODE = "drop-the-beat.code";
      STORAGE_KEYS = Object.freeze({
        primary: "drop-the-beat.save.v1",
        backup: "drop-the-beat.backup.v1",
        quarantine: "drop-the-beat.quarantine.v1"
      });
      LEGACY_KEY_PREFIX = "riffcity.";
      PPQ = 96;
      SIXTEENTH = 24;
      EIGHTH = 48;
      CEILING = Math.pow(10, -1 / 20);
      TRACK_IDS = Object.freeze(["kick", "snare", "clap", "hatC", "hatO", "perc", "bass", "melody", "harmony"]);
      DRUM_TRACKS = Object.freeze(["kick", "snare", "clap", "hatC", "hatO", "perc"]);
      PITCHED_TRACKS = Object.freeze(["bass", "melody", "harmony"]);
      MONO_TRACKS = Object.freeze(["bass", "melody"]);
      TRACK_LABELS = Object.freeze({
        kick: "Kick",
        snare: "Snare",
        clap: "Clap",
        hatC: "Closed hat",
        hatO: "Open hat",
        perc: "Percussion",
        bass: "Bass",
        melody: "Melody",
        harmony: "Harmony"
      });
      SECTION_ROLES = Object.freeze(["intro", "verse", "chorus", "bridge", "break", "outro", "other"]);
      ROLE_LABELS = Object.freeze({
        intro: "Intro",
        verse: "Verse",
        chorus: "Chorus",
        bridge: "Bridge",
        break: "Break",
        outro: "Outro",
        other: "Other"
      });
      SAVE = Object.freeze({ SAVED: "SAVED", NOT_WRITTEN: "NOT_WRITTEN", UNKNOWN: "UNKNOWN" });
    }
  });

  // js/core/ids.js
  function defaultRandom(n) {
    const bytes = new Uint8Array(n);
    globalThis.crypto.getRandomValues(bytes);
    return bytes;
  }
  function randomToken(length, random = defaultRandom) {
    const bytes = random(length);
    let out = "";
    for (let i = 0; i < length; i++) out += B32[bytes[i] & 31];
    return out;
  }
  function seededId(prefix, length, seed) {
    let h2 = 2166136261 >>> 0;
    for (let i = 0; i < seed.length; i++) {
      h2 ^= seed.charCodeAt(i);
      h2 = Math.imul(h2, 16777619) >>> 0;
    }
    let out = "";
    for (let i = 0; i < length; i++) {
      h2 ^= h2 << 13;
      h2 >>>= 0;
      h2 ^= h2 >>> 17;
      h2 ^= h2 << 5;
      h2 >>>= 0;
      out += B32[h2 & 31];
    }
    return prefix + out;
  }
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function next() {
      a = a + 1831565813 >>> 0;
      let t = a;
      t = Math.imul(t ^ t >>> 15, t | 1);
      t ^= t + Math.imul(t ^ t >>> 7, t | 61);
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  var B32, ID_PATTERNS, newCreationId, newPatternId, newSectionId, newCommitId;
  var init_ids = __esm({
    "js/core/ids.js"() {
      B32 = "abcdefghijklmnopqrstuvwxyz234567";
      ID_PATTERNS = Object.freeze({
        creation: /^c_[a-z2-7]{16}$/,
        pattern: /^p_[a-z2-7]{12}$/,
        section: /^s_[a-z2-7]{8}$/,
        commit: /^[a-z2-7]{10}$/
      });
      newCreationId = (random) => "c_" + randomToken(16, random);
      newPatternId = (random) => "p_" + randomToken(12, random);
      newSectionId = (random) => "s_" + randomToken(8, random);
      newCommitId = (random) => randomToken(10, random);
    }
  });

  // js/core/names.js
  function renderName(name) {
    if (!name) return "Untitled";
    const a = ADJECTIVES[name.a] ?? "?";
    const n = NOUNS[name.n] ?? "?";
    return `${a} ${n} ${name.num}`;
  }
  function generateName(existing = [], random = defaultRandom) {
    const taken = new Set(existing.map((n) => `${n.a}.${n.n}.${n.num}`));
    for (let attempt = 0; attempt < 64; attempt++) {
      const b2 = random(3);
      const name = {
        list: NAME_LIST_VERSION,
        a: b2[0] % ADJECTIVES.length,
        n: b2[1] % NOUNS.length,
        num: b2[2] % 99 + 1
      };
      if (!taken.has(`${name.a}.${name.n}.${name.num}`)) return name;
    }
    const b = random(2);
    return { list: NAME_LIST_VERSION, a: b[0] % ADJECTIVES.length, n: b[1] % NOUNS.length, num: 99 };
  }
  var NAME_LIST_VERSION, ADJECTIVES, NOUNS;
  var init_names = __esm({
    "js/core/names.js"() {
      init_ids();
      NAME_LIST_VERSION = 1;
      ADJECTIVES = Object.freeze([
        "Neon",
        "Golden",
        "Midnight",
        "Sunny",
        "Electric",
        "Velvet",
        "Rooftop",
        "Cosmic",
        "Bouncy",
        "Silver",
        "Funky",
        "Breezy",
        "Thunder",
        "Crystal",
        "Groovy",
        "Lucky",
        "Mellow",
        "Rapid",
        "Brass",
        "Copper",
        "Jazzy",
        "Shiny",
        "Sleepy",
        "Turbo",
        "Ocean",
        "Lunar",
        "Solar",
        "Rumble",
        "Snappy",
        "Swift",
        "Dusty",
        "Bright",
        "Purple",
        "Amber",
        "Emerald",
        "Ruby",
        "Scarlet",
        "Indigo",
        "Coral",
        "Mint",
        "Echo",
        "Pocket",
        "Rolling",
        "Spinning",
        "Stomping",
        "Humming",
        "Clapping",
        "Dancing",
        "Quiet",
        "Loud",
        "Tiny",
        "Giant",
        "Hidden",
        "Wild",
        "Calm",
        "Happy",
        "Brave",
        "Clever",
        "Gentle",
        "Proud",
        "Steady",
        "Wavy",
        "Zippy",
        "Cool"
      ]);
      NOUNS = Object.freeze([
        "Stoop",
        "Block",
        "Groove",
        "Rhythm",
        "Rooftop",
        "Subway",
        "Sidewalk",
        "Corner",
        "Record",
        "Speaker",
        "Drum",
        "Bassline",
        "Melody",
        "Chorus",
        "Echo",
        "Pulse",
        "Comet",
        "Rocket",
        "River",
        "Bridge",
        "Garden",
        "Window",
        "Lantern",
        "Skyline",
        "Breeze",
        "Thunder",
        "Sunrise",
        "Sunset",
        "Moon",
        "Star",
        "Planet",
        "Galaxy",
        "Fox",
        "Owl",
        "Tiger",
        "Panda",
        "Dolphin",
        "Falcon",
        "Otter",
        "Rabbit",
        "Beat",
        "Loop",
        "Jam",
        "Party",
        "Parade",
        "Festival",
        "Carnival",
        "Fiesta",
        "Mixtape",
        "Turntable",
        "Cowbell",
        "Clave",
        "Shaker",
        "Snare",
        "Tambourine",
        "Whistle",
        "Train",
        "Taxi",
        "Bicycle",
        "Skateboard",
        "Kite",
        "Balloon",
        "Ladder",
        "Lighthouse"
      ]);
    }
  });

  // js/core/sounds.js
  function resolveParams(soundId, params) {
    const def = SOUNDS[soundId];
    const out = {};
    for (const [k, spec] of Object.entries(def.params)) {
      const v = params && Object.prototype.hasOwnProperty.call(params, k) ? params[k] : spec.def;
      out[k] = v;
    }
    return out;
  }
  function voiceLength(soundId, params, gateSec) {
    const def = SOUNDS[soundId];
    if (def.kind === "drum") return def.length(resolveParams(soundId, params)) + ENV.stopPad;
    return Math.max(gateSec, ENV.attack) + def.release + ENV.stopPad;
  }
  function releaseOf(soundId) {
    const def = SOUNDS[soundId];
    return def.kind === "drum" ? 0 : def.release;
  }
  var ENV, SOUNDS, TRACK_SOUNDS, DEFAULT_TRACK_SOUND;
  var init_sounds = __esm({
    "js/core/sounds.js"() {
      ENV = Object.freeze({
        attack: 4e-3,
        // pitched-voice attack ramp (click-free start)
        drumAttack: 2e-3,
        retriggerFade: 6e-3,
        // previous monophonic voice fades over this when the next note starts
        floor: 1e-4,
        // −80 dB: exponential ramps end here, then the gain is set to 0
        stopPad: 5e-3
        // oscillator stop after the gain reaches 0
      });
      SOUNDS = Object.freeze({
        "dtb.kick.v1": {
          label: "Synth kick",
          kind: "drum",
          params: { decay: { min: 0.08, max: 1.5, def: 0.35, label: "Length (seconds)" }, pitch: { min: 38, max: 80, def: 50, label: "Low pitch (Hz)" } },
          length: (p) => p.decay
        },
        "dtb.snare.v1": { label: "Synth snare", kind: "drum", params: {}, length: () => 0.2 },
        "dtb.clap.v1": { label: "Synth clap", kind: "drum", params: {}, length: () => 0.22 },
        "dtb.hatc.v1": { label: "Closed hat", kind: "drum", params: {}, length: () => 0.06 },
        "dtb.hato.v1": { label: "Open hat", kind: "drum", params: {}, length: () => 0.38 },
        "dtb.clave.v1": { label: "Clave", kind: "drum", params: {}, length: () => 0.07 },
        "dtb.cowbell.v1": { label: "Cowbell", kind: "drum", params: {}, length: () => 0.3 },
        "dtb.shaker.v1": { label: "Shaker", kind: "drum", params: {}, length: () => 0.1 },
        "dtb.bass.v1": { label: "Saw bass", kind: "pitched", params: {}, release: 0.08 },
        "dtb.sub.v1": { label: "Sub bass", kind: "pitched", params: {}, release: 0.08 },
        "dtb.lead.v1": { label: "Soft lead", kind: "pitched", params: {}, release: 0.15 },
        "dtb.square.v1": { label: "Square lead", kind: "pitched", params: {}, release: 0.12 },
        "dtb.pluck.v1": { label: "Pluck", kind: "pitched", params: {}, release: 0.1 },
        "dtb.keys.v1": { label: "Keys", kind: "pitched", params: {}, release: 0.25 },
        "dtb.pad.v1": { label: "Pad", kind: "pitched", params: {}, release: 0.4 }
      });
      TRACK_SOUNDS = Object.freeze({
        kick: ["dtb.kick.v1"],
        snare: ["dtb.snare.v1"],
        clap: ["dtb.clap.v1"],
        hatC: ["dtb.hatc.v1"],
        hatO: ["dtb.hato.v1"],
        perc: ["dtb.clave.v1", "dtb.cowbell.v1", "dtb.shaker.v1"],
        bass: ["dtb.bass.v1", "dtb.sub.v1"],
        melody: ["dtb.lead.v1", "dtb.square.v1", "dtb.pluck.v1"],
        harmony: ["dtb.keys.v1", "dtb.pad.v1"]
      });
      DEFAULT_TRACK_SOUND = Object.freeze({
        kick: "dtb.kick.v1",
        snare: "dtb.snare.v1",
        clap: "dtb.clap.v1",
        hatC: "dtb.hatc.v1",
        hatO: "dtb.hato.v1",
        perc: "dtb.clave.v1",
        bass: "dtb.bass.v1",
        melody: "dtb.lead.v1",
        harmony: "dtb.keys.v1"
      });
    }
  });

  // js/core/limits.js
  var SUPPORTED, HEADROOM, BAR_TICKS_44, MAX_EVENTS_PER_PATTERN, LIMITS, STRUCTURAL_DEPTH_TO_PATTERN, MAX_PARSE_DEPTH, nodeLimitForBytes, RENDER, MAX_CODE_CHARS;
  var init_limits = __esm({
    "js/core/limits.js"() {
      SUPPORTED = Object.freeze({
        maxPatternBars: 4,
        // editors offer 1–4 bar patterns
        maxPatterns: 8,
        // patterns per creation
        maxSections: 64,
        maxRepeats: 16,
        maxArrangementBars4: 128,
        // longest arrangement, measured in 4/4 bars
        tempoMin: 40,
        tempoMax: 240,
        // validator range (UI offers 60–180)
        // densest bar the v0.1 editors can produce (4/4): 6 drum lanes × 16 + bass 16 + melody 8 + one held triad 3
        densestBarEvents: 6 * 16 + 16 + 8 + 3,
        extMaxDepth: 8,
        // product allowance for retained extension data
        extMaxNodes: 2e3,
        extMaxBytes: 16384
      });
      HEADROOM = 2;
      BAR_TICKS_44 = 384;
      MAX_EVENTS_PER_PATTERN = Math.ceil(SUPPORTED.densestBarEvents * SUPPORTED.maxPatternBars * HEADROOM / 100) * 100;
      LIMITS = Object.freeze({
        maxPatternTicks: SUPPORTED.maxPatternBars * BAR_TICKS_44,
        // 1536
        maxBarsPerPattern: 16,
        // with small meters (e.g. 1/4) a pattern may hold more bars within maxPatternTicks
        maxPatterns: SUPPORTED.maxPatterns,
        maxSections: SUPPORTED.maxSections,
        maxRepeats: SUPPORTED.maxRepeats,
        maxArrangementTicks: SUPPORTED.maxArrangementBars4 * BAR_TICKS_44,
        // 49152
        maxEventsPerPattern: MAX_EVENTS_PER_PATTERN,
        maxEventsPerCreation: MAX_EVENTS_PER_PATTERN * SUPPORTED.maxPatterns,
        // 8000
        // Measured from tests/fixtures/max-supported-creation.json (make-fixtures.mjs reports
        // 194,384 bytes: 8 densest 4-bar patterns, 3,936 events, max-depth ext) × 2 headroom,
        // rounded up to 16 KiB → 393,216.
        maxCreationBytes: 393216,
        // A workspace can never be persisted beyond a typical ~5 MiB localStorage quota;
        // 4 MiB bounds parsing of imports and stored data with room for the backup copy to fail
        // separately (reported) rather than silently.
        maxWorkspaceBytes: 4 * 1024 * 1024,
        extMaxDepth: SUPPORTED.extMaxDepth,
        extMaxNodes: SUPPORTED.extMaxNodes,
        extMaxBytes: SUPPORTED.extMaxBytes,
        maxStringLength: 4096,
        maxCreationsWithoutCountCap: Infinity
      });
      STRUCTURAL_DEPTH_TO_PATTERN = 8;
      MAX_PARSE_DEPTH = STRUCTURAL_DEPTH_TO_PATTERN + SUPPORTED.extMaxDepth + 2;
      nodeLimitForBytes = (bytes) => Math.floor(bytes / 2) + 2;
      RENDER = Object.freeze({
        sampleRate: 44100,
        channels: 2,
        maxSeconds: 768 + 2,
        // Estimated bytes = float render buffer + 16-bit WAV. Above this budget the app reports
        // that this device cannot export the creation in one piece; it never shortens it.
        defaultBudgetBytes: 320 * 1024 * 1024,
        lowMemoryBudgetBytes: 160 * 1024 * 1024,
        tailExtendSeconds: 1,
        tailExtendAttempts: 3,
        silenceThreshold: 1e-4,
        // −80 dBFS
        tailGuardSeconds: 0.05
      });
      MAX_CODE_CHARS = Object.freeze({
        W: Math.ceil((LIMITS.maxWorkspaceBytes + 256) * 4 / 3) + 64,
        C: Math.ceil((LIMITS.maxCreationBytes + 256) * 4 / 3) + 64
      });
    }
  });

  // js/core/strict-json.js
  function parseStrict(text, limits) {
    const { maxChars, maxDepth, maxNodes, maxStringLength } = limits;
    if (typeof text !== "string") throw new StrictJsonError("type", "Input is not text.", 0);
    if (text.length > maxChars) throw new StrictJsonError("too-large", "This data is larger than the allowed size.", 0);
    let i = 0;
    let nodes = 0;
    const n = text.length;
    function fail2(code, msg) {
      throw new StrictJsonError(code, msg, i);
    }
    function ws() {
      while (i < n) {
        const c = text.charCodeAt(i);
        if (c === 32 || c === 10 || c === 13 || c === 9) i++;
        else break;
      }
    }
    function countNode() {
      nodes++;
      if (nodes > maxNodes) fail2("too-many-nodes", "This data has too many parts.");
    }
    function parseString() {
      i++;
      let out = "";
      let start2 = i;
      while (true) {
        if (i >= n) fail2("syntax", "Unterminated text.");
        const c = text.charCodeAt(i);
        if (c === 34) {
          out += text.slice(start2, i);
          i++;
          break;
        }
        if (c < 32) fail2("syntax", "Control character in text.");
        if (c === 92) {
          out += text.slice(start2, i);
          i++;
          const e = text[i];
          if (e === '"' || e === "\\" || e === "/") out += e;
          else if (e === "b") out += "\b";
          else if (e === "f") out += "\f";
          else if (e === "n") out += "\n";
          else if (e === "r") out += "\r";
          else if (e === "t") out += "	";
          else if (e === "u") {
            const hex = text.slice(i + 1, i + 5);
            if (!/^[0-9a-fA-F]{4}$/.test(hex)) fail2("syntax", "Bad escape.");
            out += String.fromCharCode(parseInt(hex, 16));
            i += 4;
          } else fail2("syntax", "Bad escape.");
          i++;
          start2 = i;
          continue;
        }
        i++;
      }
      if (out.length > maxStringLength) fail2("string-too-long", "Some text in this data is too long.");
      if (!out.isWellFormed ? hasLoneSurrogate(out) : !out.isWellFormed()) fail2("syntax", "Malformed text.");
      return out;
    }
    function parseValue(depth) {
      ws();
      if (i >= n) fail2("syntax", "Unexpected end of data.");
      const ch = text[i];
      countNode();
      if (ch === "{") {
        if (depth + 1 > maxDepth) fail2("too-deep", "This data is nested too deeply.");
        i++;
        const obj = /* @__PURE__ */ Object.create(null);
        ws();
        if (text[i] === "}") {
          i++;
          return obj;
        }
        while (true) {
          ws();
          if (text[i] !== '"') fail2("syntax", "Expected a key.");
          const key = parseString();
          if (UNSAFE_KEYS.includes(key)) fail2("unsafe-key", "This data contains a key that is not allowed.");
          if (Object.prototype.hasOwnProperty.call(obj, key)) fail2("duplicate-key", "This data repeats a key.");
          ws();
          if (text[i] !== ":") fail2("syntax", 'Expected ":".');
          i++;
          obj[key] = parseValue(depth + 1);
          ws();
          if (text[i] === ",") {
            i++;
            continue;
          }
          if (text[i] === "}") {
            i++;
            return obj;
          }
          fail2("syntax", 'Expected "," or "}".');
        }
      }
      if (ch === "[") {
        if (depth + 1 > maxDepth) fail2("too-deep", "This data is nested too deeply.");
        i++;
        const arr = [];
        ws();
        if (text[i] === "]") {
          i++;
          return arr;
        }
        while (true) {
          arr.push(parseValue(depth + 1));
          ws();
          if (text[i] === ",") {
            i++;
            continue;
          }
          if (text[i] === "]") {
            i++;
            return arr;
          }
          fail2("syntax", 'Expected "," or "]".');
        }
      }
      if (ch === '"') return parseString();
      if (ch === "t") {
        if (text.startsWith("true", i)) {
          i += 4;
          return true;
        }
        fail2("syntax", "Unexpected word.");
      }
      if (ch === "f") {
        if (text.startsWith("false", i)) {
          i += 5;
          return false;
        }
        fail2("syntax", "Unexpected word.");
      }
      if (ch === "n") {
        if (text.startsWith("null", i)) {
          i += 4;
          return null;
        }
        fail2("syntax", "Unexpected word.");
      }
      NUMBER_RE.lastIndex = i;
      const m = NUMBER_RE.exec(text);
      if (!m || m.index !== i) fail2("syntax", "Unexpected character.");
      i += m[0].length;
      const v = Number(m[0]);
      if (!Number.isFinite(v)) fail2("non-finite", "This data contains a number that is too large.");
      return v;
    }
    const value = parseValue(0);
    ws();
    if (i !== n) fail2("syntax", "Unexpected data after the end.");
    return value;
  }
  function hasLoneSurrogate(s2) {
    for (let k = 0; k < s2.length; k++) {
      const c = s2.charCodeAt(k);
      if (c >= 55296 && c <= 56319) {
        const d = s2.charCodeAt(k + 1);
        if (!(d >= 56320 && d <= 57343)) return true;
        k++;
      } else if (c >= 56320 && c <= 57343) return true;
    }
    return false;
  }
  function utf8Length(str2) {
    return new TextEncoder().encode(str2).length;
  }
  var UNSAFE_KEYS, StrictJsonError, NUMBER_RE;
  var init_strict_json = __esm({
    "js/core/strict-json.js"() {
      UNSAFE_KEYS = Object.freeze(["__proto__", "constructor", "prototype"]);
      StrictJsonError = class extends Error {
        constructor(code, message, pos) {
          super(message);
          this.name = "StrictJsonError";
          this.code = code;
          this.pos = pos;
        }
      };
      NUMBER_RE = /-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/y;
    }
  });

  // js/content/curriculum.js
  function lessonOf(id) {
    return LESSONS.find((l) => l.id === id) || null;
  }
  var LESSONS, LESSON_IDS, STEP_REFS, TOTAL_STEPS, STOP_IDS, STOPS, STOP_PHASES;
  var init_curriculum = __esm({
    "js/content/curriculum.js"() {
      LESSONS = Object.freeze([
        { id: "block", title: "Block Party", steps: ["start", "pulse", "subdivide", "backbeat", "variation", "arrange", "history1", "decks", "history2", "soundtrack"] },
        { id: "rooftop", title: "Rooftop Reply", steps: ["updown", "names", "steps", "echo", "answer", "soundtrack"] },
        { id: "laundromat", title: "Bass and Harmony", steps: ["role", "lock", "triads", "changes", "home", "progression", "bass", "soundtrack"] },
        { id: "junction", title: "Rhythm Junction", steps: ["meter", "waltzhistory", "waltz", "sync", "beyond", "soundtrack"] },
        { id: "studio", title: "Studio Time", steps: ["timbre", "tr808", "kicklab", "dynamics", "song", "soundtrack"] },
        { id: "festival", title: "Rooftop Festival", steps: ["soundcheck", "show", "bow"] }
      ]);
      LESSON_IDS = Object.freeze(LESSONS.map((l) => l.id));
      STEP_REFS = Object.freeze(LESSONS.flatMap((l) => l.steps.map((s2) => `${l.id}/${s2}`)));
      TOTAL_STEPS = STEP_REFS.length;
      STOP_IDS = Object.freeze(["havana", "chicago"]);
      STOPS = Object.freeze([
        { id: "bronx", title: "Bronx, 1973", record: false, host: "block" },
        { id: "havana", title: "Havana: clave", record: true, host: "junction" },
        { id: "chicago", title: "Chicago house", record: true, host: "block" }
      ]);
      STOP_PHASES = Object.freeze(["hear", "build", "change", "keep"]);
    }
  });

  // js/core/schema.js
  function fail(path, msg) {
    throw new ValidationError(path, msg);
  }
  function checkKeys(o, path, required, optional = []) {
    if (!isObj(o)) fail(path, "must be an object");
    for (const k of Object.keys(o)) {
      if (UNSAFE_KEYS.includes(k)) fail(path, `key "${k}" is not allowed`);
      if (!required.includes(k) && !optional.includes(k)) fail(path, `unknown key "${k}"`);
    }
    for (const k of required) if (!Object.prototype.hasOwnProperty.call(o, k)) fail(path, `missing "${k}"`);
  }
  function int(v, path, min, max) {
    if (!Number.isInteger(v)) fail(path, "must be a whole number");
    if (v < min || v > max) fail(path, `must be between ${min} and ${max}`);
    return v;
  }
  function num(v, path, min, max) {
    if (typeof v !== "number" || !Number.isFinite(v)) fail(path, "must be a finite number");
    if (v < min || v > max) fail(path, `must be between ${min} and ${max}`);
    return v;
  }
  function bool(v, path) {
    if (typeof v !== "boolean") fail(path, "must be true or false");
  }
  function oneOf(v, path, list) {
    if (!list.includes(v)) fail(path, "has an unsupported value");
  }
  function str(v, path, re, max = 64) {
    if (typeof v !== "string" || v.length > max || re && !re.test(v)) fail(path, "has an invalid format");
  }
  function validateExt(v, path = "ext") {
    let nodes = 0;
    function walk(x, depth, p) {
      nodes++;
      if (nodes > LIMITS.extMaxNodes) fail(path, "extension data has too many parts");
      if (x === null || typeof x === "boolean") return;
      if (typeof x === "number") {
        if (!Number.isFinite(x)) fail(p, "non-finite number");
        return;
      }
      if (typeof x === "string") {
        if (x.length > LIMITS.maxStringLength) fail(p, "text too long");
        return;
      }
      if (depth >= LIMITS.extMaxDepth) fail(path, "extension data is nested too deeply");
      if (Array.isArray(x)) {
        x.forEach((y, k) => walk(y, depth + 1, `${p}[${k}]`));
        return;
      }
      if (isObj(x)) {
        for (const k of Object.keys(x)) {
          if (UNSAFE_KEYS.includes(k)) fail(p, `key "${k}" is not allowed`);
          if (k.length > 128) fail(p, "key too long");
          walk(x[k], depth + 1, `${p}.${k}`);
        }
        return;
      }
      fail(p, "unsupported value");
    }
    walk(v, 0, path);
    if (utf8Length(JSON.stringify(v)) > LIMITS.extMaxBytes) fail(path, "extension data is too large");
  }
  function validateCreation(c, path = "creation", { checkSize = true } = {}) {
    checkKeys(c, path, ["id", "revision", "name", "origin", "tempo", "swing", "tracks", "patterns", "main", "sections"], ["ext"]);
    str(c.id, `${path}.id`, ID_PATTERNS.creation);
    int(c.revision, `${path}.revision`, 1, 1e9);
    checkKeys(c.name, `${path}.name`, ["list", "a", "n", "num"]);
    int(c.name.list, `${path}.name.list`, NAME_LIST_VERSION, NAME_LIST_VERSION);
    int(c.name.a, `${path}.name.a`, 0, ADJECTIVES.length - 1);
    int(c.name.n, `${path}.name.n`, 0, NOUNS.length - 1);
    int(c.name.num, `${path}.name.num`, 1, 99);
    checkKeys(c.origin, `${path}.origin`, ["kind"], ["from", "step"]);
    oneOf(c.origin.kind, `${path}.origin.kind`, ["lesson", "free", "remix", "copy16", "import", "example"]);
    if (c.origin.from !== void 0) str(c.origin.from, `${path}.origin.from`, ID_PATTERNS.creation);
    if (c.origin.step !== void 0 && !STEP_OR_STOP.has(c.origin.step)) fail(`${path}.origin.step`, "unknown step");
    int(c.tempo, `${path}.tempo`, 40, 240);
    int(c.swing, `${path}.swing`, 50, 75);
    if (!Array.isArray(c.tracks) || c.tracks.length !== TRACK_IDS.length) fail(`${path}.tracks`, `must list all ${TRACK_IDS.length} tracks`);
    const seenTracks = /* @__PURE__ */ new Set();
    c.tracks.forEach((t, k) => {
      const tp = `${path}.tracks[${k}]`;
      checkKeys(t, tp, ["id", "sound", "level", "pan", "mute"], ["params"]);
      oneOf(t.id, `${tp}.id`, TRACK_IDS);
      if (seenTracks.has(t.id)) fail(`${tp}.id`, "duplicate track");
      seenTracks.add(t.id);
      oneOf(t.sound, `${tp}.sound`, TRACK_SOUNDS[t.id]);
      num(t.level, `${tp}.level`, 0, 1);
      num(t.pan, `${tp}.pan`, -1, 1);
      bool(t.mute, `${tp}.mute`);
      if (t.params !== void 0) {
        const spec = SOUNDS[t.sound].params;
        checkKeys(t.params, `${tp}.params`, [], Object.keys(spec));
        for (const [k2, v] of Object.entries(t.params)) num(v, `${tp}.params.${k2}`, spec[k2].min, spec[k2].max);
      }
    });
    if (!Array.isArray(c.patterns) || c.patterns.length < 1 || c.patterns.length > LIMITS.maxPatterns) {
      fail(`${path}.patterns`, `must have 1\u2013${LIMITS.maxPatterns} patterns`);
    }
    const patternTicksById = /* @__PURE__ */ new Map();
    let totalEvents = 0;
    c.patterns.forEach((p, k) => {
      const pp = `${path}.patterns[${k}]`;
      checkKeys(p, pp, ["id", "meter", "bars", "events"], ["ext"]);
      str(p.id, `${pp}.id`, ID_PATTERNS.pattern);
      if (patternTicksById.has(p.id)) fail(`${pp}.id`, "duplicate pattern id");
      checkKeys(p.meter, `${pp}.meter`, ["num", "den"]);
      int(p.meter.num, `${pp}.meter.num`, 1, 16);
      oneOf(p.meter.den, `${pp}.meter.den`, [2, 4, 8, 16]);
      const bt = p.meter.num * (4 / p.meter.den) * 96;
      if (!Number.isInteger(bt)) fail(`${pp}.meter`, "bar length is not a whole number of ticks");
      int(p.bars, `${pp}.bars`, 1, LIMITS.maxBarsPerPattern);
      const len = bt * p.bars;
      if (len > LIMITS.maxPatternTicks) fail(pp, "pattern is longer than supported");
      patternTicksById.set(p.id, len);
      if (!Array.isArray(p.events) || p.events.length > LIMITS.maxEventsPerPattern) fail(`${pp}.events`, "too many events");
      totalEvents += p.events.length;
      if (totalEvents > LIMITS.maxEventsPerCreation) fail(`${path}.patterns`, "too many events in this creation");
      const seen = /* @__PURE__ */ new Set();
      p.events.forEach((e, j) => {
        const ep = `${pp}.events[${j}]`;
        checkKeys(e, ep, ["track", "on", "gate", "vel"], ["midi"]);
        oneOf(e.track, `${ep}.track`, TRACK_IDS);
        int(e.on, `${ep}.on`, 0, len - 1);
        int(e.gate, `${ep}.gate`, 1, len - e.on);
        int(e.vel, `${ep}.vel`, 1, 127);
        if (PITCHED_TRACKS.includes(e.track)) {
          if (e.midi === void 0) fail(`${ep}.midi`, "pitched events need a pitch");
          int(e.midi, `${ep}.midi`, 0, 127);
        } else if (e.midi !== void 0) fail(`${ep}.midi`, "drum events cannot have a pitch");
        const key = DRUM_TRACKS.includes(e.track) ? `${e.track}|${e.on}` : `${e.track}|${e.on}|${e.midi}`;
        if (seen.has(key)) fail(ep, "duplicate event");
        seen.add(key);
      });
      if (p.ext !== void 0) validateExt(p.ext, `${pp}.ext`);
    });
    if (!patternTicksById.has(c.main)) fail(`${path}.main`, "refers to a missing pattern");
    if (!Array.isArray(c.sections) || c.sections.length > LIMITS.maxSections) fail(`${path}.sections`, `must have at most ${LIMITS.maxSections} sections`);
    const seenSections = /* @__PURE__ */ new Set();
    let arrTicks = 0;
    c.sections.forEach((s2, k) => {
      const sp = `${path}.sections[${k}]`;
      checkKeys(s2, sp, ["id", "pattern", "repeats", "role"]);
      str(s2.id, `${sp}.id`, ID_PATTERNS.section);
      if (seenSections.has(s2.id)) fail(`${sp}.id`, "duplicate section id");
      seenSections.add(s2.id);
      if (!patternTicksById.has(s2.pattern)) fail(`${sp}.pattern`, "refers to a missing pattern");
      int(s2.repeats, `${sp}.repeats`, 1, LIMITS.maxRepeats);
      oneOf(s2.role, `${sp}.role`, SECTION_ROLES);
      arrTicks += patternTicksById.get(s2.pattern) * s2.repeats;
    });
    if (arrTicks > LIMITS.maxArrangementTicks) fail(`${path}.sections`, "arrangement is longer than supported");
    if (c.ext !== void 0) validateExt(c.ext, `${path}.ext`);
    if (checkSize && utf8Length(JSON.stringify(c)) > LIMITS.maxCreationBytes) fail(path, "creation is larger than supported");
    return c;
  }
  function defaultSettings() {
    return { reducedMotion: "system", leftHanded: false, textSize: 100, volume: 0.8, readRate: 1, deckAssist: true };
  }
  function emptyProgress() {
    return { steps: [], stops: [], drafts: [] };
  }
  function validateSettings(s2, path = "settings") {
    checkKeys(s2, path, ["reducedMotion", "leftHanded", "textSize", "volume", "readRate", "deckAssist"]);
    oneOf(s2.reducedMotion, `${path}.reducedMotion`, ["system", "on", "off"]);
    bool(s2.leftHanded, `${path}.leftHanded`);
    oneOf(s2.textSize, `${path}.textSize`, [100, 125, 150, 175, 200]);
    num(s2.volume, `${path}.volume`, 0, 1);
    num(s2.readRate, `${path}.readRate`, 0.5, 2);
    bool(s2.deckAssist, `${path}.deckAssist`);
  }
  function validateStars(st, path) {
    checkKeys(st, path, ["part", "full", "variation"]);
    bool(st.part, `${path}.part`);
    bool(st.full, `${path}.full`);
    bool(st.variation, `${path}.variation`);
  }
  function validateProgress(p, creationIds, path = "progress") {
    checkKeys(p, path, ["steps", "stops", "drafts"]);
    if (!Array.isArray(p.steps) || p.steps.length > STEP_REFS.length) fail(`${path}.steps`, "invalid list");
    const seen = /* @__PURE__ */ new Set();
    p.steps.forEach((r, k) => {
      const rp = `${path}.steps[${k}]`;
      checkKeys(r, rp, ["ref", "done", "assisted"], ["creation", "stars", "help"]);
      oneOf(r.ref, `${rp}.ref`, STEP_REFS);
      if (seen.has(r.ref)) fail(`${rp}.ref`, "duplicate step record");
      seen.add(r.ref);
      bool(r.done, `${rp}.done`);
      bool(r.assisted, `${rp}.assisted`);
      if (r.help !== void 0) oneOf(r.help, `${rp}.help`, ["timing", "auto-performance", "visual"]);
      if (r.creation !== void 0 && !creationIds.has(r.creation)) fail(`${rp}.creation`, "refers to a missing creation");
      if (r.stars !== void 0) validateStars(r.stars, `${rp}.stars`);
    });
    if (!Array.isArray(p.stops) || p.stops.length > STOP_IDS.length) fail(`${path}.stops`, "invalid list");
    const seenStops = /* @__PURE__ */ new Set();
    p.stops.forEach((r, k) => {
      const rp = `${path}.stops[${k}]`;
      checkKeys(r, rp, ["id", "phases", "stars"], ["creation"]);
      oneOf(r.id, `${rp}.id`, STOP_IDS);
      if (seenStops.has(r.id)) fail(`${rp}.id`, "duplicate stop record");
      seenStops.add(r.id);
      checkKeys(r.phases, `${rp}.phases`, ["hear", "build", "change", "keep"]);
      for (const ph of ["hear", "build", "change", "keep"]) bool(r.phases[ph], `${rp}.phases.${ph}`);
      validateStars(r.stars, `${rp}.stars`);
      if (r.creation !== void 0 && !creationIds.has(r.creation)) fail(`${rp}.creation`, "refers to a missing creation");
    });
    if (!Array.isArray(p.drafts) || p.drafts.length > LESSON_IDS.length + STOP_IDS.length) fail(`${path}.drafts`, "invalid list");
    const seenDrafts = /* @__PURE__ */ new Set();
    const draftKeys = [...LESSON_IDS, ...STOP_IDS.map((s2) => `stop/${s2}`)];
    p.drafts.forEach((d, k) => {
      const dp = `${path}.drafts[${k}]`;
      checkKeys(d, dp, ["lesson", "creation"]);
      oneOf(d.lesson, `${dp}.lesson`, draftKeys);
      if (seenDrafts.has(d.lesson)) fail(`${dp}.lesson`, "duplicate draft");
      seenDrafts.add(d.lesson);
      validateCreation(d.creation, `${dp}.creation`);
    });
  }
  function schemaStatus(obj) {
    if (!isObj(obj) || obj.format !== FORMAT_WORKSPACE) return "invalid";
    if (!Number.isInteger(obj.schemaVersion) || obj.schemaVersion < 1) return "invalid";
    if (obj.schemaVersion > SCHEMA_VERSION) return "future";
    return "current";
  }
  function validateEnvelope(env, path = "workspace") {
    checkKeys(env, path, ["format", "schemaVersion", "app", "commit", "creations", "progress", "settings"], ["ext"]);
    if (env.format !== FORMAT_WORKSPACE) fail(`${path}.format`, "not a Drop the Beat workspace");
    if (env.schemaVersion !== SCHEMA_VERSION) fail(`${path}.schemaVersion`, "unsupported schema version");
    str(env.app, `${path}.app`, /^[0-9A-Za-z.+-]{1,32}$/, 32);
    checkKeys(env.commit, `${path}.commit`, ["seq", "id"]);
    int(env.commit.seq, `${path}.commit.seq`, 0, 2 ** 31);
    str(env.commit.id, `${path}.commit.id`, ID_PATTERNS.commit);
    if (!Array.isArray(env.creations)) fail(`${path}.creations`, "must be a list");
    const ids = /* @__PURE__ */ new Set();
    env.creations.forEach((c, k) => {
      validateCreation(c, `${path}.creations[${k}]`);
      if (ids.has(c.id)) fail(`${path}.creations[${k}].id`, "duplicate creation id");
      ids.add(c.id);
    });
    validateProgress(env.progress, ids, `${path}.progress`);
    validateSettings(env.settings, `${path}.settings`);
    if (env.ext !== void 0) validateExt(env.ext, `${path}.ext`);
    return env;
  }
  var ValidationError, isObj, STEP_OR_STOP;
  var init_schema = __esm({
    "js/core/schema.js"() {
      init_constants();
      init_ids();
      init_names();
      init_sounds();
      init_limits();
      init_strict_json();
      init_curriculum();
      ValidationError = class extends Error {
        constructor(path, message) {
          super(`${path}: ${message}`);
          this.name = "ValidationError";
          this.path = path;
          this.detail = message;
        }
      };
      isObj = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
      STEP_OR_STOP = /* @__PURE__ */ new Set([...STEP_REFS, ...STOP_IDS.map((s2) => `stop/${s2}`)]);
    }
  });

  // js/core/music.js
  function barTicks(meter2) {
    return meter2.num * (4 / meter2.den) * PPQ;
  }
  function patternTicks(pattern) {
    return barTicks(pattern.meter) * pattern.bars;
  }
  function midiName(midi) {
    return NAMES[midi % 12] + (Math.floor(midi / 12) - 1);
  }
  function midiToHz(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }
  function recognizeChord(midis) {
    if (!midis || midis.length < 3) return null;
    const pcs = [...new Set(midis.map((m) => (m % 12 + 12) % 12))].sort((a, b) => a - b);
    if (pcs.length !== 3) return null;
    for (const name of CHORD_NAMES) {
      const want = [...CHORDS[name].pcs].sort((a, b) => a - b);
      if (want.every((pc2, i) => pc2 === pcs[i])) return name;
    }
    return null;
  }
  var NAMES, BASS_PENTATONIC, BASS_CHOICES, MELODY_ROWS, PENTATONIC_PCS, WHITE_KEYS_C4, CHORDS, CHORD_NAMES;
  var init_music = __esm({
    "js/core/music.js"() {
      init_constants();
      NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
      BASS_PENTATONIC = Object.freeze([36, 38, 40, 43, 45, 48]);
      BASS_CHOICES = Object.freeze([36, 38, 40, 41, 43, 45, 47, 48]);
      MELODY_ROWS = Object.freeze([60, 62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79, 81, 83, 84]);
      PENTATONIC_PCS = Object.freeze([0, 2, 4, 7, 9]);
      WHITE_KEYS_C4 = Object.freeze([60, 62, 64, 65, 67, 69, 71]);
      CHORDS = Object.freeze({
        C: { root: 0, pcs: [0, 4, 7], voicing: [60, 64, 67], bass: 36, label: "C major" },
        F: { root: 5, pcs: [5, 9, 0], voicing: [60, 65, 69], bass: 41, label: "F major" },
        G: { root: 7, pcs: [7, 11, 2], voicing: [59, 62, 67], bass: 43, label: "G major" },
        Am: { root: 9, pcs: [9, 0, 4], voicing: [57, 60, 64], bass: 45, label: "A minor" }
      });
      CHORD_NAMES = Object.freeze(["C", "F", "G", "Am"]);
    }
  });

  // js/core/model.js
  var model_exports = {};
  __export(model_exports, {
    DEFAULT_LEVELS: () => DEFAULT_LEVELS,
    ModelError: () => ModelError,
    addPattern: () => addPattern,
    addSection: () => addSection,
    arrangementBars: () => arrangementBars,
    arrangementTicks: () => arrangementTicks,
    asNewCreation: () => asNewCreation,
    audibleTracks: () => audibleTracks,
    barChord: () => barChord,
    beginnerViewStatus: () => beginnerViewStatus,
    chordAt: () => chordAt,
    clone: () => clone,
    defaultTracks: () => defaultTracks,
    describeCreation: () => describeCreation,
    duplicatePattern: () => duplicatePattern,
    emptyPattern: () => emptyPattern,
    eventsAt: () => eventsAt,
    getPattern: () => getPattern,
    getTrack: () => getTrack,
    harmonyAt: () => harmonyAt,
    laneMap: () => laneMap,
    laneSteps: () => laneSteps,
    make16StepCopy: () => make16StepCopy,
    moveSection: () => moveSection,
    newCreation: () => newCreation,
    remix: () => remix,
    removePattern: () => removePattern,
    removeSection: () => removeSection,
    setBarChord: () => setBarChord,
    setChordAt: () => setChordAt,
    setMain: () => setMain,
    setMelodyCell: () => setMelodyCell,
    setPatternBars: () => setPatternBars,
    setPatternMeter: () => setPatternMeter,
    setStepPitch: () => setStepPitch,
    setSwing: () => setSwing,
    setTempo: () => setTempo,
    setTrack: () => setTrack,
    setVelocity: () => setVelocity,
    stepCount: () => stepCount,
    toggleChordStep: () => toggleChordStep,
    toggleStep: () => toggleStep,
    updateSection: () => updateSection,
    withPattern: () => withPattern
  });
  function defaultTracks() {
    return TRACK_IDS.map((id) => ({ id, sound: DEFAULT_TRACK_SOUND[id], level: DEFAULT_LEVELS[id], pan: 0, mute: false }));
  }
  function emptyPattern(random = defaultRandom, meter2 = { num: 4, den: 4 }, bars = 1) {
    return { id: newPatternId(random), meter: { ...meter2 }, bars, events: [] };
  }
  function newCreation({ random = defaultRandom, existingNames = [], origin = { kind: "free" }, tempo = 96, swing = 50, meter: meter2, bars } = {}) {
    const p = emptyPattern(random, meter2 || { num: 4, den: 4 }, bars || 1);
    return {
      id: newCreationId(random),
      revision: 1,
      name: generateName(existingNames, random),
      origin: { ...origin },
      tempo,
      swing,
      tracks: defaultTracks(),
      patterns: [p],
      main: p.id,
      sections: []
    };
  }
  function bump(c) {
    return { ...c, revision: Math.min(c.revision + 1, 1e9) };
  }
  function withPattern(c, pid, fn) {
    const idx = c.patterns.findIndex((p) => p.id === pid);
    if (idx < 0) throw new ModelError("missing-pattern", "That pattern does not exist.");
    const next = fn(c.patterns[idx]);
    if (next === c.patterns[idx]) return c;
    const patterns = c.patterns.slice();
    patterns[idx] = next;
    return bump({ ...c, patterns });
  }
  function withEvents(pattern, events) {
    return { ...pattern, events };
  }
  function eventsAt(pattern, track2, on) {
    return pattern.events.filter((e) => e.track === track2 && e.on === on);
  }
  function laneMap(pattern, track2, stepTicks) {
    const m = /* @__PURE__ */ new Map();
    for (const e of pattern.events) {
      if (e.track !== track2 || e.on % stepTicks !== 0) continue;
      const s2 = e.on / stepTicks;
      if (!m.has(s2)) m.set(s2, []);
      m.get(s2).push(e);
    }
    return m;
  }
  function laneSteps(pattern, track2, stepTicks) {
    return [...laneMap(pattern, track2, stepTicks).keys()].sort((a, b) => a - b);
  }
  function stepCount(pattern, stepTicks) {
    return Math.floor(patternTicks(pattern) / stepTicks);
  }
  function toggleStep(c, pid, track2, step, stepTicks, opts = {}) {
    return withPattern(c, pid, (p) => {
      const on = step * stepTicks;
      if (on >= patternTicks(p)) throw new ModelError("out-of-range", "That step is outside the pattern.");
      const existing = eventsAt(p, track2, on);
      if (existing.length) return withEvents(p, p.events.filter((e) => !(e.track === track2 && e.on === on)));
      if (p.events.length >= LIMITS.maxEventsPerPattern) throw new ModelError("too-many-events", "This pattern is full.");
      const ev = { track: track2, on, gate: opts.gate || stepTicks, vel: opts.vel || 100 };
      if (!DRUM_TRACKS.includes(track2)) {
        if (!Number.isInteger(opts.midi)) throw new ModelError("needs-pitch", "Choose a pitch first.");
        ev.midi = opts.midi;
      }
      return withEvents(p, [...p.events, ev]);
    });
  }
  function setStepPitch(c, pid, track2, step, stepTicks, midi) {
    if (!MONO_TRACKS.includes(track2)) throw new ModelError("not-mono", "Only bass and melody notes have a single pitch.");
    return withPattern(c, pid, (p) => {
      const on = step * stepTicks;
      let changed = false;
      const events = p.events.map((e) => {
        if (e.track === track2 && e.on === on && e.midi !== midi) {
          changed = true;
          return { ...e, midi };
        }
        return e;
      });
      return changed ? withEvents(p, events) : p;
    });
  }
  function setMelodyCell(c, pid, step, stepTicks, midi, opts = {}) {
    return withPattern(c, pid, (p) => {
      const on = step * stepTicks;
      const existing = eventsAt(p, "melody", on);
      const rest = p.events.filter((e) => !(e.track === "melody" && e.on === on));
      if (existing.length === 1 && existing[0].midi === midi) return withEvents(p, rest);
      if (rest.length >= LIMITS.maxEventsPerPattern) throw new ModelError("too-many-events", "This pattern is full.");
      const keep = existing[0];
      return withEvents(p, [...rest, { track: "melody", on, gate: keep ? keep.gate : opts.gate || stepTicks, vel: keep ? keep.vel : opts.vel || 100, midi }]);
    });
  }
  function setVelocity(c, pid, track2, step, stepTicks, vel) {
    return withPattern(c, pid, (p) => {
      const on = step * stepTicks;
      let changed = false;
      const events = p.events.map((e) => {
        if (e.track === track2 && e.on === on && e.vel !== vel) {
          changed = true;
          return { ...e, vel };
        }
        return e;
      });
      return changed ? withEvents(p, events) : p;
    });
  }
  function harmonyAt(pattern, on) {
    return pattern.events.filter((e) => e.track === "harmony" && e.on === on).map((e) => e.midi);
  }
  function chordAt(pattern, on) {
    return recognizeChord(harmonyAt(pattern, on));
  }
  function setChordAt(c, pid, on, gate, chordName) {
    return withPattern(c, pid, (p) => {
      const rest = p.events.filter((e) => !(e.track === "harmony" && e.on === on));
      if (!chordName) return rest.length === p.events.length ? p : withEvents(p, rest);
      const ch = CHORDS[chordName];
      if (!ch) throw new ModelError("unknown-chord", "Unknown chord.");
      const add = ch.voicing.map((midi) => ({ track: "harmony", on, gate, vel: 90, midi }));
      if (rest.length + add.length > LIMITS.maxEventsPerPattern) throw new ModelError("too-many-events", "This pattern is full.");
      return withEvents(p, [...rest, ...add]);
    });
  }
  function toggleChordStep(c, pid, step, stepTicks, chordName) {
    const p = getPattern(c, pid);
    const on = step * stepTicks;
    if (harmonyAt(p, on).length) return setChordAt(c, pid, on, stepTicks, null);
    return setChordAt(c, pid, on, stepTicks, chordName);
  }
  function setBarChord(c, pid, bar, chordName) {
    return withPattern(c, pid, (p) => {
      const bt = barTicks(p.meter);
      const start2 = bar * bt;
      const end = start2 + bt;
      const rest = p.events.filter((e) => !(e.track === "harmony" && e.on >= start2 && e.on < end));
      if (!chordName) return rest.length === p.events.length ? p : withEvents(p, rest);
      const add = CHORDS[chordName].voicing.map((midi) => ({ track: "harmony", on: start2, gate: bt, vel: 90, midi }));
      return withEvents(p, [...rest, ...add]);
    });
  }
  function barChord(pattern, bar) {
    const bt = barTicks(pattern.meter);
    const start2 = bar * bt;
    const inBar = pattern.events.filter((e) => e.track === "harmony" && e.on >= start2 && e.on < start2 + bt);
    if (!inBar.length) return { name: null, custom: false };
    const onsets = new Set(inBar.map((e) => e.on));
    if (onsets.size === 1 && onsets.has(start2)) {
      const name = recognizeChord(inBar.map((e) => e.midi));
      if (name) return { name, custom: false };
    }
    return { name: null, custom: true };
  }
  function setTrack(c, tid, patch) {
    const idx = c.tracks.findIndex((t2) => t2.id === tid);
    const t = { ...c.tracks[idx], ...patch };
    if (patch.params) t.params = { ...c.tracks[idx].params || {}, ...patch.params };
    if (patch.sound && patch.sound !== c.tracks[idx].sound) {
      const allowed = Object.keys(SOUNDS[patch.sound].params);
      if (t.params) {
        const kept = Object.fromEntries(Object.entries(t.params).filter(([k]) => allowed.includes(k)));
        if (Object.keys(kept).length) t.params = kept;
        else delete t.params;
      }
    }
    const tracks = c.tracks.slice();
    tracks[idx] = t;
    return bump({ ...c, tracks });
  }
  function addPattern(c, { meter: meter2 = { num: 4, den: 4 }, bars = 1, random = defaultRandom } = {}) {
    if (c.patterns.length >= LIMITS.maxPatterns) throw new ModelError("too-many-patterns", `A creation can have up to ${LIMITS.maxPatterns} patterns.`);
    const p = emptyPattern(random, meter2, bars);
    return { creation: bump({ ...c, patterns: [...c.patterns, p] }), patternId: p.id };
  }
  function duplicatePattern(c, pid, random = defaultRandom) {
    if (c.patterns.length >= LIMITS.maxPatterns) throw new ModelError("too-many-patterns", `A creation can have up to ${LIMITS.maxPatterns} patterns.`);
    const src = getPattern(c, pid);
    const copy = { ...clone(src), id: newPatternId(random) };
    const idx = c.patterns.findIndex((p) => p.id === pid);
    const patterns = [...c.patterns.slice(0, idx + 1), copy, ...c.patterns.slice(idx + 1)];
    return { creation: bump({ ...c, patterns }), patternId: copy.id };
  }
  function removePattern(c, pid) {
    if (c.patterns.length <= 1) throw new ModelError("last-pattern", "A creation needs at least one pattern.");
    if (c.sections.some((s2) => s2.pattern === pid)) throw new ModelError("pattern-in-use", "Remove the sections that use this pattern first.");
    const patterns = c.patterns.filter((p) => p.id !== pid);
    const main = c.main === pid ? patterns[0].id : c.main;
    return bump({ ...c, patterns, main });
  }
  function setPatternBars(c, pid, bars) {
    const next = withPattern(c, pid, (p) => {
      if (bars === p.bars) return p;
      const len = barTicks(p.meter) * bars;
      if (len > LIMITS.maxPatternTicks || bars < 1) throw new ModelError("bars-range", "That length is not supported.");
      if (p.events.some((e) => e.on + e.gate > len)) {
        throw new ModelError("events-beyond", "Some notes are in the bars you would remove. Clear them first, or duplicate the pattern.");
      }
      return { ...p, bars };
    });
    checkArrangement(next, next.sections);
    return next;
  }
  function setPatternMeter(c, pid, meter2) {
    return withPattern(c, pid, (p) => {
      if (p.meter.num === meter2.num && p.meter.den === meter2.den) return p;
      if (p.events.length) throw new ModelError("meter-with-events", "Change the meter of an empty pattern, or add a new pattern in that meter.");
      if (barTicks(meter2) * p.bars > LIMITS.maxPatternTicks) throw new ModelError("bars-range", "That length is not supported.");
      return { ...p, meter: { ...meter2 } };
    });
  }
  function setMain(c, pid) {
    if (!getPattern(c, pid)) throw new ModelError("missing-pattern", "That pattern does not exist.");
    return c.main === pid ? c : bump({ ...c, main: pid });
  }
  function arrangementTicks(c, sections = c.sections) {
    let t = 0;
    for (const s2 of sections) t += patternTicks(getPattern(c, s2.pattern)) * s2.repeats;
    return t;
  }
  function arrangementBars(c) {
    let bars = 0;
    for (const s2 of c.sections) bars += getPattern(c, s2.pattern).bars * s2.repeats;
    return bars;
  }
  function checkArrangement(c, sections) {
    if (sections.length > LIMITS.maxSections) throw new ModelError("too-many-sections", `Up to ${LIMITS.maxSections} sections.`);
    if (arrangementTicks(c, sections) > LIMITS.maxArrangementTicks) throw new ModelError("too-long", "That arrangement is longer than supported.");
  }
  function addSection(c, { pattern, role = "verse", repeats = 1, random = defaultRandom, index } = {}) {
    const s2 = { id: newSectionId(random), pattern: pattern || c.main, repeats, role };
    const sections = c.sections.slice();
    sections.splice(index === void 0 ? sections.length : index, 0, s2);
    checkArrangement(c, sections);
    return { creation: bump({ ...c, sections }), sectionId: s2.id };
  }
  function updateSection(c, sid, patch) {
    const sections = c.sections.map((s2) => s2.id === sid ? { ...s2, ...patch } : s2);
    checkArrangement(c, sections);
    return bump({ ...c, sections });
  }
  function moveSection(c, sid, delta) {
    const i = c.sections.findIndex((s2) => s2.id === sid);
    const j = i + delta;
    if (i < 0 || j < 0 || j >= c.sections.length) return c;
    const sections = c.sections.slice();
    [sections[i], sections[j]] = [sections[j], sections[i]];
    return bump({ ...c, sections });
  }
  function removeSection(c, sid) {
    return bump({ ...c, sections: c.sections.filter((s2) => s2.id !== sid) });
  }
  function remix(c, { random = defaultRandom, existingNames = [] } = {}) {
    const copy = clone(c);
    copy.id = newCreationId(random);
    copy.revision = 1;
    copy.name = generateName(existingNames, random);
    copy.origin = { kind: "remix", from: c.id };
    return copy;
  }
  function asNewCreation(c, { random = defaultRandom, existingNames = [], origin }) {
    const copy = clone(c);
    copy.id = newCreationId(random);
    copy.revision = 1;
    copy.name = generateName(existingNames, random);
    copy.origin = origin ? { ...origin } : { kind: "free" };
    return copy;
  }
  function beginnerViewStatus(c) {
    const reasons = [];
    const p = getPattern(c, c.main);
    if (c.patterns.length > 1) reasons.push(`it has ${c.patterns.length} patterns`);
    if (c.sections.length) reasons.push("it has an arrangement of sections");
    if (p.meter.num !== 4 || p.meter.den !== 4) reasons.push(`its main pattern is in ${p.meter.num}/${p.meter.den}`);
    if (p.bars !== 1) reasons.push(`its main pattern is ${p.bars} bars long`);
    const mel = p.events.filter((e) => e.track === "melody").length;
    const har = p.events.filter((e) => e.track === "harmony").length;
    if (mel) reasons.push(`it has ${mel} melody note${mel === 1 ? "" : "s"}`);
    if (har) reasons.push(`it has ${har} harmony note${har === 1 ? "" : "s"}`);
    const off = p.events.filter((e) => e.on % SIXTEENTH !== 0).length;
    if (off) reasons.push(`${off} note${off === 1 ? " is" : "s are"} between the 16 steps`);
    const longBass = p.events.filter((e) => e.track === "bass" && e.gate !== SIXTEENTH).length;
    if (longBass) reasons.push(`${longBass} bass note${longBass === 1 ? " has" : "s have"} a custom length`);
    return { ok: reasons.length === 0, reasons };
  }
  function make16StepCopy(c, { random = defaultRandom, existingNames = [] } = {}) {
    const p = getPattern(c, c.main);
    const omitted = [];
    const otherPatterns = c.patterns.length - 1;
    if (otherPatterns) omitted.push(`${otherPatterns} other pattern${otherPatterns === 1 ? "" : "s"}`);
    if (c.sections.length) omitted.push(`the arrangement (${c.sections.length} section${c.sections.length === 1 ? "" : "s"})`);
    const bar = barTicks(p.meter);
    const window2 = Math.min(bar, 4 * PPQ);
    if (p.bars > 1) omitted.push(`bars 2\u2013${p.bars} of the main pattern`);
    if (p.meter.num !== 4 || p.meter.den !== 4) omitted.push(`its ${p.meter.num}/${p.meter.den} meter (the copy is in 4/4)`);
    let mel = 0, har = 0, off = 0, late = 0, lengthened = 0;
    const events = [];
    for (const e of p.events) {
      if (e.track === "melody") {
        mel++;
        continue;
      }
      if (e.track === "harmony") {
        har++;
        continue;
      }
      if (e.on >= window2) {
        if (e.on < bar) late++;
        continue;
      }
      if (e.on % SIXTEENTH !== 0) {
        off++;
        continue;
      }
      const ne = { ...e };
      if (ne.track === "bass" && ne.gate !== SIXTEENTH) {
        ne.gate = SIXTEENTH;
        lengthened++;
      }
      if (ne.on + ne.gate > 4 * PPQ) ne.gate = 4 * PPQ - ne.on;
      events.push(ne);
    }
    if (mel) omitted.push(`${mel} melody note${mel === 1 ? "" : "s"}`);
    if (har) omitted.push(`${har} harmony note${har === 1 ? "" : "s"}`);
    if (off) omitted.push(`${off} note${off === 1 ? "" : "s"} between the 16 steps`);
    if (late) omitted.push(`${late} note${late === 1 ? "" : "s"} after beat 4`);
    if (lengthened) omitted.push(`custom lengths of ${lengthened} bass note${lengthened === 1 ? "" : "s"} (they become one step long)`);
    const np = { id: newPatternId(random), meter: { num: 4, den: 4 }, bars: 1, events };
    const copy = {
      id: newCreationId(random),
      revision: 1,
      name: generateName(existingNames, random),
      origin: { kind: "copy16", from: c.id },
      tempo: c.tempo,
      swing: c.swing,
      tracks: clone(c.tracks),
      patterns: [np],
      main: np.id,
      sections: []
    };
    return { copy, omitted };
  }
  function describeCreation(c) {
    const bars = c.sections.length ? arrangementBars(c) : getPattern(c, c.main).bars;
    const used3 = /* @__PURE__ */ new Set();
    for (const p of c.patterns) for (const e of p.events) used3.add(e.track);
    return { patterns: c.patterns.length, sections: c.sections.length, bars, tracks: TRACK_IDS.filter((t) => used3.has(t)) };
  }
  function audibleTracks(c) {
    const pids = c.sections.length ? new Set(c.sections.map((s2) => s2.pattern)) : /* @__PURE__ */ new Set([c.main]);
    const out = /* @__PURE__ */ new Set();
    for (const p of c.patterns) {
      if (!pids.has(p.id)) continue;
      for (const e of p.events) {
        const t = getTrack(c, e.track);
        if (!t.mute && t.level > 0) out.add(e.track);
      }
    }
    return out;
  }
  var ModelError, DEFAULT_LEVELS, clone, getPattern, getTrack, setTempo, setSwing;
  var init_model = __esm({
    "js/core/model.js"() {
      init_constants();
      init_sounds();
      init_ids();
      init_names();
      init_music();
      init_limits();
      ModelError = class extends Error {
        constructor(code, message) {
          super(message);
          this.name = "ModelError";
          this.code = code;
        }
      };
      DEFAULT_LEVELS = Object.freeze({
        kick: 0.9,
        snare: 0.75,
        clap: 0.7,
        hatC: 0.55,
        hatO: 0.5,
        perc: 0.65,
        bass: 0.75,
        melody: 0.65,
        harmony: 0.5
      });
      clone = (x) => x === void 0 ? void 0 : JSON.parse(JSON.stringify(x));
      getPattern = (c, pid) => c.patterns.find((p) => p.id === pid) || null;
      getTrack = (c, tid) => c.tracks.find((t) => t.id === tid);
      setTempo = (c, tempo) => c.tempo === tempo ? c : bump({ ...c, tempo });
      setSwing = (c, swing) => c.swing === swing ? c : bump({ ...c, swing });
    }
  });

  // js/core/workspace.js
  var workspace_exports = {};
  __export(workspace_exports, {
    addCreationsFrom: () => addCreationsFrom,
    allNames: () => allNames,
    deleteCreation: () => deleteCreation,
    emptyStopRecord: () => emptyStopRecord,
    getCreation: () => getCreation,
    getDraft: () => getDraft,
    getStepRecord: () => getStepRecord,
    getStopRecord: () => getStopRecord,
    isStepDone: () => isStepDone,
    mergeStop: () => mergeStop,
    newWorkspace: () => newWorkspace,
    putCreation: () => putCreation,
    putDraft: () => putDraft,
    putStepRecord: () => putStepRecord,
    putStopRecord: () => putStopRecord,
    replacementPreview: () => replacementPreview,
    withNewCommit: () => withNewCommit
  });
  function newWorkspace(random = defaultRandom) {
    return {
      format: FORMAT_WORKSPACE,
      schemaVersion: SCHEMA_VERSION,
      app: APP_VERSION,
      commit: { seq: 0, id: newCommitId(random) },
      creations: [],
      progress: emptyProgress(),
      settings: defaultSettings()
    };
  }
  function putCreation(ws, creation) {
    const idx = ws.creations.findIndex((c) => c.id === creation.id);
    const creations = ws.creations.slice();
    if (idx < 0) creations.push(creation);
    else creations[idx] = creation;
    return { ...ws, creations };
  }
  function deleteCreation(ws, id) {
    const creations = ws.creations.filter((c) => c.id !== id);
    const steps2 = ws.progress.steps.map((r) => {
      if (r.creation !== id) return r;
      const { creation, ...rest } = r;
      return rest;
    });
    const stops = ws.progress.stops.map((r) => {
      if (r.creation !== id) return r;
      const { creation, ...rest } = r;
      return rest;
    });
    return { ...ws, creations, progress: { ...ws.progress, steps: steps2, stops } };
  }
  function putStepRecord(ws, record) {
    const steps2 = ws.progress.steps.filter((r) => r.ref !== record.ref);
    steps2.push(record);
    return { ...ws, progress: { ...ws.progress, steps: steps2 } };
  }
  function emptyStopRecord(id) {
    return { id, phases: { hear: false, build: false, change: false, keep: false }, stars: { part: false, full: false, variation: false } };
  }
  function putStopRecord(ws, record) {
    const stops = ws.progress.stops.filter((r) => r.id !== record.id);
    stops.push(record);
    return { ...ws, progress: { ...ws.progress, stops } };
  }
  function mergeStop(ws, id, patch) {
    const cur = getStopRecord(ws, id) || emptyStopRecord(id);
    const next = {
      ...cur,
      phases: { ...cur.phases },
      stars: { ...cur.stars }
    };
    for (const [k, v] of Object.entries(patch.phases || {})) if (v) next.phases[k] = true;
    for (const [k, v] of Object.entries(patch.stars || {})) if (v) next.stars[k] = true;
    if (patch.creation) next.creation = patch.creation;
    return putStopRecord(ws, next);
  }
  function putDraft(ws, key, creation) {
    const drafts = ws.progress.drafts.filter((d) => d.lesson !== key);
    if (creation) drafts.push({ lesson: key, creation });
    return { ...ws, progress: { ...ws.progress, drafts } };
  }
  function addCreationsFrom(ws, incoming, random = defaultRandom) {
    const existing = new Set(ws.creations.map((c) => c.id));
    const remap = /* @__PURE__ */ new Map();
    const taken = new Set(existing);
    for (const c of incoming) {
      if (taken.has(c.id)) {
        let id;
        do {
          id = newCreationId(random);
        } while (taken.has(id));
        remap.set(c.id, id);
        taken.add(id);
      } else taken.add(c.id);
    }
    const added = incoming.map((c) => {
      const copy = clone(c);
      if (remap.has(c.id)) copy.id = remap.get(c.id);
      if (copy.origin.from && remap.has(copy.origin.from)) copy.origin.from = remap.get(copy.origin.from);
      return copy;
    });
    return { workspace: { ...ws, creations: [...ws.creations, ...added] }, remapped: remap.size, added: added.map((c) => c.id) };
  }
  function replacementPreview(current, incoming) {
    const curIds = new Map(current.creations.map((c) => [c.id, c]));
    const inIds = new Map(incoming.creations.map((c) => [c.id, c]));
    const removed = current.creations.filter((c) => !inIds.has(c.id)).map((c) => renderName(c.name));
    const added = incoming.creations.filter((c) => !curIds.has(c.id)).map((c) => renderName(c.name));
    const replaced = incoming.creations.filter((c) => curIds.has(c.id) && JSON.stringify(c) !== JSON.stringify(curIds.get(c.id))).map((c) => renderName(c.name));
    const doneBefore = current.progress.steps.filter((r) => r.done).length;
    const doneAfter = incoming.progress.steps.filter((r) => r.done).length;
    const stopsBefore = current.progress.stops.map((s2) => s2.id).sort();
    const stopsAfter = incoming.progress.stops.map((s2) => s2.id).sort();
    const settings = Object.keys(SETTING_LABELS).filter((k) => current.settings[k] !== incoming.settings[k]).map((k) => ({ key: k, label: SETTING_LABELS[k], from: current.settings[k], to: incoming.settings[k] }));
    return { removed, added, replaced, progress: { doneBefore, doneAfter, stopsBefore, stopsAfter, draftsReplaced: true }, settings };
  }
  function withNewCommit(ws, random = defaultRandom) {
    return { ...ws, commit: { seq: ws.commit.seq + 1, id: newCommitId(random) } };
  }
  var getCreation, allNames, getStepRecord, isStepDone, getStopRecord, getDraft, SETTING_LABELS;
  var init_workspace = __esm({
    "js/core/workspace.js"() {
      init_constants();
      init_ids();
      init_schema();
      init_names();
      init_model();
      getCreation = (ws, id) => ws.creations.find((c) => c.id === id) || null;
      allNames = (ws) => ws.creations.map((c) => c.name);
      getStepRecord = (ws, ref) => ws.progress.steps.find((r) => r.ref === ref) || null;
      isStepDone = (ws, ref) => !!(getStepRecord(ws, ref) || {}).done;
      getStopRecord = (ws, id) => ws.progress.stops.find((r) => r.id === id) || null;
      getDraft = (ws, key) => (ws.progress.drafts.find((d) => d.lesson === key) || {}).creation || null;
      SETTING_LABELS = {
        reducedMotion: "Reduced motion",
        leftHanded: "Left-handed layout",
        textSize: "Text size",
        volume: "Listening volume",
        readRate: "Read-aloud speed",
        deckAssist: "Deck timing help"
      };
    }
  });

  // js/core/scoring.js
  function laneCells(pattern, track2, stepTicks, { pitched = false } = {}) {
    const out = /* @__PURE__ */ new Set();
    for (const e of pattern.events) {
      if (e.track !== track2) continue;
      if (e.on % stepTicks !== 0) {
        out.add(`off:${e.on}${pitched ? ":" + e.midi : ""}`);
        continue;
      }
      const step = e.on / stepTicks + 1;
      out.add(pitched ? `${step}:${e.midi}` : `${step}`);
    }
    return out;
  }
  var CLAVE;
  var init_scoring = __esm({
    "js/core/scoring.js"() {
      CLAVE = Object.freeze({
        son32: [1, 4, 7, 11, 13],
        rumba32: [1, 4, 8, 11, 13],
        son23: [3, 5, 9, 12, 15],
        rumba23: [3, 5, 9, 12, 16]
      });
    }
  });

  // js/core/hpf.js
  function hpfOf(c, track2) {
    const v = Object.hasOwn(rawMap(c), track2) ? rawMap(c)[track2] : void 0;
    return TRACK_IDS.includes(track2) && HPF_CHOICES.includes(v) ? v : 0;
  }
  function withHpf(c, track2, hz) {
    if (!TRACK_IDS.includes(track2)) return c;
    const want = HPF_CHOICES.includes(hz) ? hz : 0;
    if (hpfOf(c, track2) === want && (want || !Object.hasOwn(rawMap(c), track2))) return c;
    const studio = isObj2(c.ext) && isObj2(c.ext.studio) ? c.ext.studio : {};
    const map = { ...rawMap(c) };
    if (want) map[track2] = want;
    else delete map[track2];
    const { hpf: _old, ...rest } = studio;
    return { ...c, ext: { ...isObj2(c.ext) ? c.ext : {}, studio: Object.keys(map).length ? { ...rest, hpf: map } : rest } };
  }
  var HPF_CHOICES, HPF_Q, isObj2, rawMap;
  var init_hpf = __esm({
    "js/core/hpf.js"() {
      init_constants();
      HPF_CHOICES = Object.freeze([40, 80, 120]);
      HPF_Q = Math.SQRT1_2;
      isObj2 = (x) => !!x && typeof x === "object" && !Array.isArray(x);
      rawMap = (c) => c && isObj2(c.ext) && isObj2(c.ext.studio) && isObj2(c.ext.studio.hpf) ? c.ext.studio.hpf : {};
    }
  });

  // js/core/timeline.js
  function secPerTick(tempo) {
    return 60 / (tempo * PPQ);
  }
  function swingDelaySec(tempo, swingPercent) {
    return (2 * (swingPercent / 100) - 1) * SIXTEENTH * secPerTick(tempo);
  }
  function sequenceFor(c, scope2, patternId, loops) {
    const byId = new Map(c.patterns.map((p) => [p.id, p]));
    const seq = [];
    if (scope2 === "arrangement" && c.sections.length) {
      c.sections.forEach((s2, si) => {
        for (let r = 0; r < s2.repeats; r++) seq.push({ pattern: byId.get(s2.pattern), section: si, repeat: r });
      });
    } else {
      const p = byId.get(patternId || c.main);
      for (let r = 0; r < loops; r++) seq.push({ pattern: p, section: -1, repeat: r });
    }
    return seq;
  }
  function buildTimeline(c, opts = {}) {
    const { scope: scope2 = "pattern", patternId, loops = 1, solo = null, continueLoop = false, bypass = false } = opts;
    const spt = secPerTick(c.tempo);
    const swing = swingDelaySec(c.tempo, c.swing);
    const tracks = Object.fromEntries(c.tracks.map((t) => [t.id, t]));
    const lowCut = Object.fromEntries(c.tracks.map((t) => [t.id, bypass ? 0 : hpfOf(c, t.id)]));
    const seq = sequenceFor(c, scope2, patternId, loops);
    const events = [];
    const bars = [];
    let tick = 0;
    for (const item of seq) {
      const p = item.pattern;
      const bt = barTicks(p.meter);
      for (let b = 0; b < p.bars; b++) {
        bars.push({ t: (tick + b * bt) * spt, index: bars.length, patternId: p.id, section: item.section, meter: p.meter, ticks: bt, barInPattern: b });
      }
      for (const e of p.events) {
        const tr = tracks[e.track];
        if (solo ? e.track !== solo : tr.mute) continue;
        if (tr.level <= 0) continue;
        let t = (tick + e.on) * spt;
        if (isSwungTick(e.on)) t += swing;
        const ev = {
          t,
          dur: e.gate * spt,
          sound: tr.sound,
          params: resolveParams(tr.sound, tr.params),
          vel: e.vel / 127,
          track: e.track,
          gain: tr.level,
          pan: tr.pan
        };
        if (e.midi !== void 0) ev.midi = e.midi;
        if (lowCut[e.track]) ev.hpf = lowCut[e.track];
        events.push(ev);
      }
      tick += patternTicks(p);
    }
    const musicEnd = tick * spt;
    events.sort((a, b) => a.t - b.t || TRACK_ORDER[a.track] - TRACK_ORDER[b.track] || (a.midi ?? 0) - (b.midi ?? 0));
    for (const track2 of MONO_TRACKS) {
      const list = events.filter((e) => e.track === track2);
      for (let i = 0; i < list.length; i++) {
        const ev = list[i];
        let nextT = i + 1 < list.length ? list[i + 1].t : null;
        if (nextT === null && continueLoop && list.length) nextT = list[0].t + musicEnd;
        if (nextT !== null && nextT < ev.t + ev.dur + releaseOf(ev.sound)) ev.cutAt = nextT;
      }
    }
    let end = musicEnd;
    for (const ev of events) {
      const stop = ev.cutAt !== void 0 ? ev.cutAt + ENV.retriggerFade + ENV.stopPad : ev.t + voiceLength(ev.sound, ev.params, ev.dur);
      ev.end = stop;
      if (stop > end) end = stop;
    }
    return { events, musicEnd, end, tail: end - musicEnd, bars, secPerTick: spt, swingSec: swing, ticks: tick };
  }
  function heardTick(timeline, sec) {
    const tick = sec / timeline.secPerTick;
    const step = Math.floor(tick / SIXTEENTH) * SIXTEENTH;
    return isSwungTick(step) && (tick - step) * timeline.secPerTick < (timeline.swingSec || 0) ? step - 1e-6 : tick;
  }
  function barAt(timeline, sec) {
    let lo = 0;
    for (let i = 0; i < timeline.bars.length; i++) if (timeline.bars[i].t <= sec + 1e-9) lo = i;
    return timeline.bars[lo] || null;
  }
  var TRACK_ORDER, isSwungTick;
  var init_timeline = __esm({
    "js/core/timeline.js"() {
      init_constants();
      init_sounds();
      init_music();
      init_hpf();
      TRACK_ORDER = Object.fromEntries(TRACK_IDS.map((t, i) => [t, i]));
      isSwungTick = (on) => on % (2 * SIXTEENTH) === SIXTEENTH;
    }
  });

  // js/core/challenges.js
  function cleanMet(list) {
    const known = new Set(CHALLENGES.map((c) => c.id));
    return Array.isArray(list) ? [...new Set(list.filter((x) => typeof x === "string" && known.has(x)))] : [];
  }
  var cells, has, drumEvents, hits, bassNotes, backbeatish, percIs, LEVELS, CHALLENGES;
  var init_challenges = __esm({
    "js/core/challenges.js"() {
      init_model();
      init_scoring();
      init_constants();
      init_scoring();
      init_timeline();
      cells = (c, track2) => laneCells(getPattern(c, c.main), track2, SIXTEENTH);
      has = (c, track2, steps2) => {
        const set2 = cells(c, track2);
        return steps2.every((st) => set2.has(String(st)));
      };
      drumEvents = (c) => getPattern(c, c.main).events.filter((e) => DRUM_TRACKS.includes(e.track));
      hits = (c) => drumEvents(c).length;
      bassNotes = (c) => getPattern(c, c.main).events.filter((e) => e.track === "bass").sort((a, b) => a.on - b.on);
      backbeatish = (c) => cells(c, "snare").size + cells(c, "clap").size > 0;
      percIs = (c, sound) => getTrack(c, "perc").sound === sound;
      LEVELS = Object.freeze([
        {
          id: "warmup",
          title: "Level 1: Warm-up",
          challenges: [
            { id: "four", title: "Four on the floor", text: "Kick on every beat: steps 1, 5, 9 and 13.", check: (c) => has(c, "kick", [1, 5, 9, 13]) },
            { id: "offbeat", title: "Off-beat hats", text: "Open hats between the beats: steps 3, 7, 11 and 15.", check: (c) => has(c, "hatO", [3, 7, 11, 15]) },
            {
              id: "swing",
              title: "Swing it",
              text: "Turn swing up to 60% or more and put at least one hit on an in-between step (2, 4, 6\xA0\u2026), then listen to it bounce.",
              check: (c) => c.swing >= 60 && getPattern(c, c.main).events.some((e) => isSwungTick(e.on))
            },
            { id: "clave", title: "Clave time", text: "Set percussion to Clave and play son clave 3-2: steps 1, 4, 7, 11 and 13.", check: (c) => percIs(c, "dtb.clave.v1") && has(c, "perc", CLAVE.son32) },
            {
              id: "lock",
              title: "Lock the bass",
              text: "Put bass notes on at least two of your kick steps.",
              check: (c) => {
                const k = new Set(getPattern(c, c.main).events.filter((e) => e.track === "kick").map((e) => e.on));
                return bassNotes(c).filter((e) => k.has(e.on)).length >= 2;
              }
            },
            {
              id: "less",
              title: "Less is more",
              text: "A groove with 8 drum hits or fewer \u2014 keep at least one kick and one snare or clap.",
              check: (c) => {
                const n = hits(c);
                return n > 0 && n <= 8 && cells(c, "kick").size > 0 && backbeatish(c);
              }
            },
            { id: "warmuptempo", title: "Warm-up tempo", text: "Set the tempo between 84 and 92 BPM.", check: (c) => c.tempo >= 84 && c.tempo <= 92 },
            { id: "backbeat", title: "Backbeat", text: "A snare or a clap on beats 2 and 4 (steps 5 and 13).", check: (c) => ["snare", "clap"].some((t) => has(c, t, [5, 13])) }
          ]
        },
        {
          id: "groove",
          title: "Level 2: Groove builder",
          challenges: [
            {
              id: "syncopate",
              title: "Syncopated snap",
              text: "Put a snare or clap on an in-between step (an even-numbered step: 2, 4, 6 \u2026 16).",
              check: (c) => ["snare", "clap"].some((t) => [...cells(c, t)].some((x) => Number(x) % 2 === 0))
            },
            {
              id: "fill",
              title: "Drum fill",
              text: "Three or more drum hits in the last beat (steps 13\u201316).",
              check: (c) => drumEvents(c).filter((e) => e.on >= 12 * SIXTEENTH && e.on < 16 * SIXTEENTH).length >= 3
            },
            {
              id: "bassline",
              title: "Bass line",
              text: "At least four bass notes using three or more different pitches.",
              check: (c) => {
                const b = bassNotes(c);
                return b.length >= 4 && new Set(b.map((e) => e.midi)).size >= 3;
              }
            },
            { id: "rootdown", title: "Root down", text: "Start the bar with a bass note on step 1.", check: (c) => cells(c, "bass").size > 0 && bassNotes(c).some((e) => e.on === 0) },
            {
              id: "halftime",
              title: "Half-time",
              text: "Kick on step 1 and a snare only on step 9 \u2014 nowhere else.",
              check: (c) => has(c, "kick", [1]) && cells(c, "snare").size === 1 && has(c, "snare", [9])
            },
            { id: "cowbell", title: "More cowbell", text: "Switch percussion to Cowbell and play at least four cowbell hits.", check: (c) => percIs(c, "dtb.cowbell.v1") && cells(c, "perc").size >= 4 },
            { id: "uptempo", title: "Up-tempo", text: "Push the tempo to 120 BPM or faster.", check: (c) => c.tempo >= 120 },
            { id: "stack", title: "Clap stack", text: "Snare and clap together on both step 5 and step 13.", check: (c) => has(c, "snare", [5, 13]) && has(c, "clap", [5, 13]) }
          ]
        },
        {
          id: "producer",
          title: "Level 3: Producer",
          challenges: [
            { id: "clave23", title: "Son clave 2-3", text: "Clave sound, starting on the two-stroke side: steps 3, 5, 9, 12 and 15.", check: (c) => percIs(c, "dtb.clave.v1") && has(c, "perc", CLAVE.son23) },
            { id: "rumba", title: "Rumba clave", text: "Clave sound, rumba clave 3-2: steps 1, 4, 8, 11 and 13.", check: (c) => percIs(c, "dtb.clave.v1") && has(c, "perc", CLAVE.rumba32) },
            { id: "tresillo", title: "Three-three-two", text: "Kick on steps 1, 4 and 7 \u2014 a 3+3+2 feel in the first half of the bar.", check: (c) => has(c, "kick", [1, 4, 7]) },
            { id: "fullkit", title: "Full kit", text: "Use all six drum sounds at least once.", check: (c) => DRUM_TRACKS.every((t) => cells(c, t).size > 0) },
            { id: "busy", title: "Busy bar", text: "Fill the bar with 24 or more drum hits \u2014 then decide if it still grooves.", check: (c) => hits(c) >= 24 },
            {
              id: "shuffle",
              title: "Shuffle",
              text: "Closed hats on all 16 steps with swing at 62% or more.",
              check: (c) => c.swing >= 62 && cells(c, "hatC").size === 16
            },
            {
              id: "walkup",
              title: "Walk-up bass",
              text: "Four or more bass notes that keep rising in pitch from left to right.",
              check: (c) => {
                const b = bassNotes(c);
                return b.length >= 4 && b.every((e, i) => i === 0 || e.midi > b[i - 1].midi);
              }
            },
            { id: "five", title: "Exactly five", text: "Exactly five drum hits, including a kick and a snare or clap.", check: (c) => hits(c) === 5 && cells(c, "kick").size > 0 && backbeatish(c) }
          ]
        }
      ]);
      CHALLENGES = Object.freeze(LEVELS.flatMap((l) => l.challenges));
    }
  });

  // js/core/match.js
  function cleanBest(raw) {
    const out = {};
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out;
    for (const r of MATCH_ROUNDS) {
      const v = raw[r.id];
      if (Number.isInteger(v) && v >= 1 && v <= 3) out[r.id] = v;
    }
    return out;
  }
  var E8, FOUR, MATCH_LEVELS, MATCH_ROUNDS;
  var init_match = __esm({
    "js/core/match.js"() {
      init_constants();
      init_scoring();
      E8 = [1, 3, 5, 7, 9, 11, 13, 15];
      FOUR = [1, 5, 9, 13];
      MATCH_LEVELS = Object.freeze([
        { id: "warmup", title: "Warm-up ears", rounds: [
          { id: "pulse", title: "The pulse", tempo: 100, lanes: { kick: FOUR } },
          { id: "backbeat", title: "Kick and snare", tempo: 96, lanes: { kick: [1, 9], snare: [5, 13] } },
          { id: "hats", title: "Add the hats", tempo: 96, lanes: { kick: [1, 9], snare: [5, 13], hatC: E8 } },
          { id: "pickup", title: "The pickup kick", tempo: 90, lanes: { kick: [1, 8, 11], snare: [5, 13] } }
        ] },
        { id: "detective", title: "Groove detective", rounds: [
          { id: "house", title: "Four on the floor", tempo: 122, lanes: { kick: FOUR, clap: [5, 13], hatO: [3, 7, 11, 15] } },
          { id: "halftime", title: "Half-time", tempo: 140, lanes: { kick: [1, 12], snare: [9], hatC: E8 } },
          { id: "clave", title: "Clave and kick", tempo: 100, lanes: { perc: CLAVE.son32, kick: [1, 9] }, sounds: { perc: "dtb.clave.v1" } },
          { id: "dembow", title: "Dembow", tempo: 96, lanes: { kick: FOUR, snare: [4, 7, 12, 15] } }
        ] },
        { id: "master", title: "Master ears", rounds: [
          { id: "funk", title: "Funk", tempo: 100, lanes: { kick: [1, 3, 8, 11], snare: [5, 10, 13], hatC: E8 } },
          { id: "trap", title: "Trap hats", tempo: 140, lanes: { kick: [1, 8, 11], snare: [9], hatC: [1, 3, 5, 7, 9, 11, 13, 14, 15, 16] } },
          { id: "afro", title: "Afro groove", tempo: 102, lanes: { kick: [1, 6, 9, 14], snare: [5, 13], perc: [3, 7, 11, 15] } },
          { id: "rumba", title: "2-3 clave", tempo: 100, lanes: { perc: CLAVE.rumba23, kick: [1, 9], hatC: [3, 7, 11, 15] }, sounds: { perc: "dtb.clave.v1" } }
        ] }
      ]);
      MATCH_ROUNDS = Object.freeze(MATCH_LEVELS.flatMap((l) => l.rounds.map((r) => ({ ...r, level: l.id }))));
    }
  });

  // js/core/today.js
  function todayExt(ws) {
    const t = ws && ws.ext && ws.ext.today;
    const ok = t && typeof t === "object" && !Array.isArray(t);
    const last = ok && typeof t.last === "string" && dayNumber(t.last) !== null ? t.last : null;
    const total = ok && Number.isInteger(t.total) && t.total >= 0 && t.total <= 1e5 ? t.total : 0;
    return { last, total: last ? Math.max(total, 1) : total };
  }
  var evs, cells2, drums, bass, used, backbeat, percIs2, TODAY_PROMPTS, DAY_RE, dayNumber;
  var init_today = __esm({
    "js/core/today.js"() {
      init_model();
      init_scoring();
      init_constants();
      init_timeline();
      evs = (c) => getPattern(c, c.main).events;
      cells2 = (c, track2) => laneCells(getPattern(c, c.main), track2, SIXTEENTH);
      drums = (c) => evs(c).filter((e) => DRUM_TRACKS.includes(e.track));
      bass = (c) => evs(c).filter((e) => e.track === "bass");
      used = (c) => new Set(evs(c).filter((e) => e.track === "bass" || DRUM_TRACKS.includes(e.track)).map((e) => e.track));
      backbeat = (c) => cells2(c, "snare").size + cells2(c, "clap").size > 0;
      percIs2 = (c, sound) => getTrack(c, "perc").sound === sound;
      TODAY_PROMPTS = Object.freeze([
        { id: "three", title: "Only three sounds", text: "Use exactly three sounds (drums or bass), nothing else.", check: (c) => used(c).size === 3 },
        {
          id: "swing90",
          title: "90 BPM with swing",
          text: "Tempo 88 to 92 BPM, swing 58% or more, and at least one hit on an in-between step.",
          check: (c) => c.tempo >= 88 && c.tempo <= 92 && c.swing >= 58 && evs(c).some((e) => isSwungTick(e.on))
        },
        { id: "nokick", title: "No kick", text: "A groove with no kick at all: six or more drum hits, with a snare or clap.", check: (c) => cells2(c, "kick").size === 0 && drums(c).length >= 6 && backbeat(c) },
        { id: "bassleads", title: "Bass leads", text: "Six or more bass notes and no more than six drum hits.", check: (c) => bass(c).length >= 6 && drums(c).length <= 6 },
        { id: "fastlight", title: "Fast and light", text: "Tempo 130 BPM or faster, with 10 drum hits or fewer (at least one).", check: (c) => c.tempo >= 130 && drums(c).length >= 1 && drums(c).length <= 10 },
        { id: "slowjam", title: "Slow jam", text: "Tempo 75 BPM or slower, with a kick and a snare or clap.", check: (c) => c.tempo <= 75 && cells2(c, "kick").size > 0 && backbeat(c) },
        { id: "hats16", title: "Sixteen hats", text: "Closed hats on all 16 steps, at 100 BPM or slower.", check: (c) => cells2(c, "hatC").size === 16 && c.tempo <= 100 },
        { id: "claveday", title: "Clave day", text: "Set percussion to Clave, play three or more clave hits, and keep a kick.", check: (c) => percIs2(c, "dtb.clave.v1") && cells2(c, "perc").size >= 3 && cells2(c, "kick").size > 0 },
        { id: "cowbass", title: "Cowbell and bass", text: "Set percussion to Cowbell with two or more hits, plus two or more bass notes.", check: (c) => percIs2(c, "dtb.cowbell.v1") && cells2(c, "perc").size >= 2 && bass(c).length >= 2 },
        { id: "fronthalf", title: "Front-loaded", text: "Five or more drum hits, all in the first half of the bar (steps 1 to 8).", check: (c) => drums(c).length >= 5 && drums(c).every((e) => e.on < 8 * SIXTEENTH) },
        { id: "between", title: "In-betweens", text: "Four or more drum hits on in-between steps (2, 4, 6 \u2026 16).", check: (c) => drums(c).filter((e) => isSwungTick(e.on)).length >= 4 },
        { id: "clapback", title: "Clap back", text: "Claps on steps 5 and 13, and no snare.", check: (c) => cells2(c, "clap").has("5") && cells2(c, "clap").has("13") && cells2(c, "snare").size === 0 },
        { id: "seven", title: "Lucky seven", text: "Exactly seven drum hits, plus at least one bass note.", check: (c) => drums(c).length === 7 && bass(c).length >= 1 },
        { id: "openup", title: "Open up", text: "Open hats on three or more steps, and no closed hats.", check: (c) => cells2(c, "hatO").size >= 3 && cells2(c, "hatC").size === 0 }
      ]);
      DAY_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
      dayNumber = (key) => {
        const m = DAY_RE.exec(key);
        return m ? Math.floor(Date.UTC(+m[1], +m[2] - 1, +m[3]) / 864e5) : null;
      };
    }
  });

  // js/core/build.js
  function patternFromSpec(spec, id) {
    const meter2 = spec.meter ? { num: spec.meter[0], den: spec.meter[1] } : { num: 4, den: 4 };
    const bars = spec.bars || 1;
    const grid = spec.grid || SIXTEENTH;
    const bt = barTicks(meter2);
    const events = [];
    const vel = spec.vel || {};
    for (const [track2, steps2] of Object.entries(spec.lanes || {})) {
      if (!DRUM_TRACKS.includes(track2)) throw new Error(`lane ${track2} is not a drum lane`);
      for (const s2 of steps2) {
        const v = vel[track2] && vel[track2][s2] ? vel[track2][s2] : 100;
        events.push({ track: track2, on: (s2 - 1) * grid, gate: grid, vel: v });
      }
    }
    const bassGrid = spec.bassGrid || grid;
    for (const [s2, midi, len] of spec.bass || []) events.push({ track: "bass", on: (s2 - 1) * bassGrid, gate: (len || 1) * bassGrid, vel: 100, midi });
    const melGrid = spec.melodyGrid || EIGHTH;
    for (const [s2, midi, len] of spec.melody || []) events.push({ track: "melody", on: (s2 - 1) * melGrid, gate: (len || 1) * melGrid, vel: 100, midi });
    (spec.chords || []).forEach((name, bar) => {
      if (!name) return;
      for (const midi of CHORDS[name].voicing) events.push({ track: "harmony", on: bar * bt, gate: bt, vel: 90, midi });
    });
    const stabGrid = spec.stabGrid || grid;
    for (const [s2, name] of spec.stabs || []) {
      for (const midi of CHORDS[name].voicing) events.push({ track: "harmony", on: (s2 - 1) * stabGrid, gate: stabGrid, vel: 85, midi });
    }
    return { id, meter: meter2, bars, events };
  }
  function applyTrackSpec(tracks, spec) {
    return tracks.map((t) => {
      const out = { ...t };
      if (spec.sounds && spec.sounds[t.id]) out.sound = spec.sounds[t.id];
      if (spec.params && spec.params[t.id]) out.params = { ...spec.params[t.id] };
      if (spec.levels && spec.levels[t.id] !== void 0) out.level = spec.levels[t.id];
      if (spec.pans && spec.pans[t.id] !== void 0) out.pan = spec.pans[t.id];
      if (spec.mute && spec.mute.includes(t.id)) out.mute = true;
      return out;
    });
  }
  function buildCreation(spec, options = {}) {
    const { seed, random = defaultRandom, existingNames = [], origin } = options;
    const pid = (key) => seed ? seededId("p_", 12, `${seed}/${key}`) : newPatternId(random);
    const sid = (k) => seed ? seededId("s_", 8, `${seed}/s${k}`) : newSectionId(random);
    let patterns;
    let keyToId = {};
    if (spec.patterns) {
      patterns = Object.entries(spec.patterns).map(([key, ps]) => {
        keyToId[key] = pid(key);
        return patternFromSpec(ps, keyToId[key]);
      });
    } else {
      keyToId.main = pid("main");
      patterns = [patternFromSpec(spec, keyToId.main)];
    }
    const sections = (spec.sections || []).map(([key, repeats, role], k) => ({ id: sid(k), pattern: keyToId[key], repeats, role }));
    const name = seed ? { list: 1, a: parseInt(seededId("", 2, seed + "/a"), 36) % ADJECTIVES.length, n: parseInt(seededId("", 2, seed + "/n"), 36) % NOUNS.length, num: 1 } : generateName(existingNames, random);
    return {
      id: seed ? seededId("c_", 16, seed) : newCreationId(random),
      revision: 1,
      name,
      origin: origin ? { ...origin } : { kind: seed ? "example" : "lesson" },
      tempo: spec.tempo || 96,
      swing: spec.swing || 50,
      tracks: applyTrackSpec(defaultTracks(), spec),
      patterns,
      main: spec.main ? keyToId[spec.main] : patterns[0].id,
      sections
    };
  }
  var init_build = __esm({
    "js/core/build.js"() {
      init_constants();
      init_model();
      init_ids();
      init_names();
      init_music();
    }
  });

  // js/core/dub.js
  var PARTS, SKANK, dubDone;
  var init_dub = __esm({
    "js/core/dub.js"() {
      init_build();
      init_constants();
      PARTS = Object.freeze([
        { id: "drums", label: "Drums" },
        { id: "bass", label: "Bass" },
        { id: "skank", label: "Skank (offbeat chords)" },
        { id: "melody", label: "Melody" }
      ]);
      SKANK = [3, 7, 11, 15].map((s2) => [s2, "Am"]);
      dubDone = (ws) => !!(ws && ws.ext && ws.ext.dub && typeof ws.ext.dub === "object" && ws.ext.dub.done === true);
    }
  });

  // js/core/lagos.js
  function lagosExt(ws) {
    const x = ws && ws.ext && ws.ext.lagos;
    const ok = x && typeof x === "object" && !Array.isArray(x);
    return { best: ok && Number.isInteger(x.best) && x.best >= 0 && x.best <= 3 ? x.best : 0, done: !!(ok && x.done === true) };
  }
  var LAGOS_TEMPO, CALL, ANSWER, SOUNDS2, ROUND, PRACTICE, lagosDone;
  var init_lagos = __esm({
    "js/core/lagos.js"() {
      init_build();
      init_match();
      LAGOS_TEMPO = 104;
      CALL = Object.freeze([1, 3, 4, 7]);
      ANSWER = Object.freeze([10, 11, 13, 15]);
      SOUNDS2 = Object.freeze({ perc: "dtb.cowbell.v1" });
      ROUND = Object.freeze({ id: "lagos", title: "Call and response", tempo: LAGOS_TEMPO, sounds: SOUNDS2, lanes: { perc: CALL, clap: ANSWER } });
      PRACTICE = Object.freeze({ ...ROUND, lanes: { clap: ANSWER } });
      lagosDone = (ws) => lagosExt(ws).done;
    }
  });

  // js/core/gold.js
  function finishes(ws) {
    const ids = /* @__PURE__ */ new Set();
    for (const r of ws && ws.progress && ws.progress.steps || []) if (r && r.done) ids.add(`step:${r.ref}`);
    for (const id of cleanMet(ext(ws, "machine").met)) ids.add(`challenge:${id}`);
    for (const [id, stars] of Object.entries(cleanBest(ext(ws, "match").best))) if (stars > 0) ids.add(`match:${id}`);
    if (todayExt(ws).total) ids.add(`today:${todayExt(ws).total}`);
    for (const id of strings(ext(ws, "studio").met)) ids.add(`session:${id}`);
    for (const id of strings(ext(ws, "mix").done)) ids.add(`mission:${id}`);
    if (dubDone(ws)) ids.add("dub");
    if (lagosDone(ws)) ids.add("lagos");
    return ids;
  }
  function goldExt(ws) {
    const g = ext(ws, "gold");
    return { n: Number.isInteger(g.n) && g.n >= 0 && g.n <= 1e5 ? g.n : 0, found: g.found === true };
  }
  function withGoldRolls(prev, next, random = Math.random) {
    const g = goldExt(next);
    if (g.found) return next;
    const before = finishes(prev);
    let n = g.n;
    let found = false;
    for (const id of finishes(next)) {
      if (before.has(id)) continue;
      n++;
      if (n >= GOLD_BY || random() < GOLD_CHANCE) {
        found = true;
        break;
      }
    }
    if (n === g.n) return next;
    return { ...next, ext: { ...next.ext || {}, gold: found ? { n, found: true } : { n } } };
  }
  var GOLD_CHANCE, GOLD_BY, ext, strings, goldFound;
  var init_gold = __esm({
    "js/core/gold.js"() {
      init_challenges();
      init_match();
      init_today();
      init_dub();
      init_lagos();
      GOLD_CHANCE = 0.05;
      GOLD_BY = 10;
      ext = (ws, key) => ws && ws.ext && ws.ext[key] && typeof ws.ext[key] === "object" && !Array.isArray(ws.ext[key]) ? ws.ext[key] : {};
      strings = (raw) => Array.isArray(raw) ? raw.filter((s2) => typeof s2 === "string") : [];
      goldFound = (ws) => goldExt(ws).found;
    }
  });

  // js/core/codes.js
  function crc32(bytes) {
    let c = 4294967295;
    for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 255] ^ c >>> 8;
    return (c ^ 4294967295) >>> 0;
  }
  function base64urlEncode(bytes) {
    let out = "";
    let i = 0;
    for (; i + 2 < bytes.length; i += 3) {
      const n = bytes[i] << 16 | bytes[i + 1] << 8 | bytes[i + 2];
      out += B64[n >> 18 & 63] + B64[n >> 12 & 63] + B64[n >> 6 & 63] + B64[n & 63];
    }
    const rem = bytes.length - i;
    if (rem === 1) {
      const n = bytes[i] << 16;
      out += B64[n >> 18 & 63] + B64[n >> 12 & 63];
    } else if (rem === 2) {
      const n = bytes[i] << 16 | bytes[i + 1] << 8;
      out += B64[n >> 18 & 63] + B64[n >> 12 & 63] + B64[n >> 6 & 63];
    }
    return out;
  }
  function base64urlDecode(str2) {
    if (str2.length % 4 === 1) throw new Error("bad length");
    const out = new Uint8Array(Math.floor(str2.length * 3 / 4));
    let o = 0;
    let buf = 0;
    let bits = 0;
    for (let i = 0; i < str2.length; i++) {
      const code = str2.charCodeAt(i);
      const v = code < 128 ? B64_INV[code] : -1;
      if (v < 0) throw new Error("bad character");
      buf = buf << 6 | v;
      bits += 6;
      if (bits >= 8) {
        bits -= 8;
        out[o++] = buf >> bits & 255;
      }
    }
    return out.subarray(0, o);
  }
  function encodeCode(type, data) {
    if (type !== "W" && type !== "C") throw new Error("unknown code type");
    const json = JSON.stringify({ format: FORMAT_CODE, schemaVersion: SCHEMA_VERSION, type, data });
    const bytes = new TextEncoder().encode(json);
    const max = type === "W" ? LIMITS.maxWorkspaceBytes + 256 : LIMITS.maxCreationBytes + 256;
    if (bytes.length > max) throw new CodeError("too-large", "This is too large to turn into a code.");
    const payload = base64urlEncode(bytes);
    const crc = crc32(new TextEncoder().encode(payload));
    return `DTB1:${type}.${payload}.${hex8(crc)}`;
  }
  function decodeCode(input, { accept = ["W", "C"] } = {}) {
    try {
      if (typeof input !== "string") throw new CodeError("empty");
      const text = input.replace(/\s+/g, "");
      if (!text) throw new CodeError("empty");
      if (/^RIFFCITY1:/i.test(text)) throw new CodeError("legacy-unsupported");
      if (!text.startsWith("DTB1:")) throw new CodeError("bad-prefix");
      const m = /^DTB1:([A-Z])\.([A-Za-z0-9_-]+)\.([0-9a-f]{8})$/.exec(text);
      if (!m) throw new CodeError("bad-format");
      const [, type, payload, crcHex] = m;
      if (type !== "W" && type !== "C") throw new CodeError("bad-format");
      if (!accept.includes(type)) throw new CodeError("wrong-type");
      if (text.length > MAX_CODE_CHARS[type]) throw new CodeError("too-large");
      if (hex8(crc32(new TextEncoder().encode(payload))) !== crcHex) throw new CodeError("checksum");
      let bytes;
      try {
        bytes = base64urlDecode(payload);
      } catch {
        throw new CodeError("bad-format");
      }
      let json;
      try {
        json = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
      } catch {
        throw new CodeError("parse");
      }
      const maxBytes = type === "W" ? LIMITS.maxWorkspaceBytes + 256 : LIMITS.maxCreationBytes + 256;
      if (bytes.length > maxBytes) throw new CodeError("too-large");
      let obj;
      try {
        obj = parseStrict(json, { maxChars: maxBytes, maxDepth: MAX_PARSE_DEPTH, maxNodes: nodeLimitForBytes(maxBytes), maxStringLength: LIMITS.maxStringLength });
      } catch (e) {
        if (e instanceof StrictJsonError && (e.code === "too-large" || e.code === "too-many-nodes")) throw new CodeError("too-large");
        throw Object.assign(new CodeError("parse"), { detail: e.message });
      }
      if (!obj || typeof obj !== "object" || obj.format !== FORMAT_CODE) throw new CodeError("parse");
      if (!Number.isInteger(obj.schemaVersion)) throw new CodeError("parse");
      if (obj.schemaVersion > SCHEMA_VERSION) throw new CodeError("future-schema");
      if (obj.schemaVersion !== SCHEMA_VERSION || obj.type !== type) throw new CodeError("parse");
      const keys = Object.keys(obj);
      if (keys.length !== 4 || !["format", "schemaVersion", "type", "data"].every((k) => keys.includes(k))) throw new CodeError("parse");
      try {
        if (type === "W") {
          if (obj.data && obj.data.schemaVersion > SCHEMA_VERSION) throw new CodeError("future-schema");
          validateEnvelope(obj.data);
        } else validateCreation(obj.data);
      } catch (e) {
        if (e instanceof CodeError) throw e;
        if (e instanceof ValidationError) throw Object.assign(new CodeError("schema"), { detail: e.message });
        throw e;
      }
      return { ok: true, type, data: obj.data };
    } catch (e) {
      if (e instanceof CodeError) return { ok: false, code: e.code, message: MESSAGES[e.code] || e.message, detail: e.detail };
      return { ok: false, code: "parse", message: MESSAGES.parse, detail: String(e && e.message) };
    }
  }
  function shareFragment(creation) {
    return `#${SHARE_PREFIX}${encodeCode("C", creation)}`;
  }
  var CRC_TABLE, B64, B64_INV, hex8, CodeError, MESSAGES, SHARE_PREFIX;
  var init_codes = __esm({
    "js/core/codes.js"() {
      init_constants();
      init_strict_json();
      init_schema();
      init_limits();
      CRC_TABLE = (() => {
        const t = new Uint32Array(256);
        for (let n = 0; n < 256; n++) {
          let c = n;
          for (let k = 0; k < 8; k++) c = c & 1 ? 3988292384 ^ c >>> 1 : c >>> 1;
          t[n] = c >>> 0;
        }
        return t;
      })();
      B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
      B64_INV = (() => {
        const m = new Int16Array(128).fill(-1);
        for (let i = 0; i < 64; i++) m[B64.charCodeAt(i)] = i;
        return m;
      })();
      hex8 = (n) => n.toString(16).padStart(8, "0");
      CodeError = class extends Error {
        constructor(code, message) {
          super(message);
          this.name = "CodeError";
          this.code = code;
        }
      };
      MESSAGES = {
        empty: "Paste a code first.",
        "legacy-unsupported": "This looks like a Riff City code. Riff City codes are not supported yet because their format has not been verified. Your code has not been changed \u2014 keep a copy somewhere safe.",
        "bad-prefix": "This is not a Drop the Beat code. Codes start with DTB1:",
        "wrong-type": "This code is a different kind than expected here.",
        "too-large": "This code is larger than Drop the Beat can safely open.",
        "bad-format": "Part of this code is missing or damaged.",
        checksum: "This code looks damaged (its check digits do not match). Try copying it again.",
        "future-schema": "This code was made by a newer version of Drop the Beat, so this version cannot open it safely.",
        parse: "This code could not be read safely.",
        schema: "This code contains data Drop the Beat does not accept."
      };
      SHARE_PREFIX = "share=";
    }
  });

  // js/storage/store.js
  function parseStored(text) {
    if (text === null || text === void 0) return { status: "absent" };
    let obj;
    try {
      obj = parseStrict(text, {
        maxChars: LIMITS.maxWorkspaceBytes,
        maxDepth: MAX_PARSE_DEPTH,
        maxNodes: nodeLimitForBytes(LIMITS.maxWorkspaceBytes),
        maxStringLength: LIMITS.maxStringLength
      });
    } catch (e) {
      return { status: "invalid", error: e.message };
    }
    const st = schemaStatus(obj);
    if (st === "future") return { status: "future" };
    if (st !== "current") return { status: "invalid", error: "Not a Drop the Beat workspace." };
    try {
      validateEnvelope(obj);
    } catch (e) {
      return { status: "invalid", error: e.message };
    }
    return { status: "ok", ws: JSON.parse(JSON.stringify(obj)) };
  }
  var Store;
  var init_store = __esm({
    "js/storage/store.js"() {
      init_constants();
      init_strict_json();
      init_schema();
      init_limits();
      init_ids();
      init_strict_json();
      Store = class {
        constructor({ adapter, keys = STORAGE_KEYS, random = defaultRandom } = {}) {
          this.adapter = adapter;
          this.keys = keys;
          this.random = random;
          this.expected = { kind: "none" };
          this.lastSeq = 0;
          this.unknown = null;
          this.queue = Promise.resolve();
          this.writable = false;
        }
        _get(key) {
          return this.adapter.get(key);
        }
        // Read and classify stored data. Never writes except a best-effort quarantine copy of
        // damaged primary data (only into an empty quarantine slot, so earlier evidence is kept).
        load() {
          let primaryText;
          try {
            primaryText = this._get(this.keys.primary);
          } catch (e) {
            return { kind: "unavailable", error: String(e && e.message) };
          }
          let backupText = null;
          try {
            backupText = this._get(this.keys.backup);
          } catch {
            backupText = null;
          }
          const backup = parseStored(backupText);
          const primary = parseStored(primaryText);
          if (primary.status === "ok") {
            this.expected = { kind: "commit", id: primary.ws.commit.id };
            this.lastSeq = primary.ws.commit.seq;
            return { kind: "loaded", ws: primary.ws, source: "primary" };
          }
          if (primary.status === "absent") {
            this.expected = { kind: "none" };
            if (backup.status === "ok") {
              this.lastSeq = backup.ws.commit.seq;
              return { kind: "recovered", ws: backup.ws, reason: "The main save was missing, so the previous save was loaded.", damaged: null };
            }
            return { kind: "empty" };
          }
          if (primary.status === "future") {
            return {
              kind: "future",
              text: primaryText,
              backupWs: backup.status === "ok" ? backup.ws : null
            };
          }
          this.expected = { kind: "invalid", text: primaryText };
          let quarantined = false;
          try {
            const q = this._get(this.keys.quarantine);
            if (q === null || q === primaryText) {
              this.adapter.set(this.keys.quarantine, primaryText);
              quarantined = this._get(this.keys.quarantine) === primaryText;
            }
          } catch {
            quarantined = false;
          }
          const damaged = { text: primaryText, error: primary.error, quarantined };
          if (backup.status === "ok") {
            this.lastSeq = Math.max(this.lastSeq, backup.ws.commit.seq);
            return { kind: "recovered", ws: backup.ws, reason: "The main save was damaged, so the previous save was loaded.", damaged };
          }
          return { kind: "damaged", damaged };
        }
        _matchesExpected(text, expected) {
          if (expected.kind === "none") return text === null;
          if (expected.kind === "invalid") return text === expected.text;
          if (expected.kind === "commit") {
            const p = parseStored(text);
            return p.status === "ok" && p.ws.commit.id === expected.id;
          }
          return false;
        }
        // Serialize writes. Resolves to { status, generation, reason?, backup, commit? }.
        commit(ws, generation, { overwriteConflict = false } = {}) {
          this.pending = (this.pending || 0) + 1;
          const run = () => {
            this.pending--;
            return this._commitNow(ws, generation, overwriteConflict);
          };
          const p = this.queue.then(run, run);
          this.queue = p.catch(() => {
          });
          return p;
        }
        // The same checked write as commit() (writable, not unknown, conflict check, backup rotation, readback), done at
        // once for pagehide. Writes nothing and returns null while another write is still queued. (review V1)
        commitSync(ws, generation) {
          if (this.pending) return null;
          return this._commitNow(ws, generation, false);
        }
        _commitNow(ws, generation, overwriteConflict) {
          if (!this.writable) return { status: SAVE.NOT_WRITTEN, generation, reason: "not-writable", backup: "SKIPPED" };
          if (this.unknown) return { status: SAVE.NOT_WRITTEN, generation, reason: "unknown-unresolved", backup: "SKIPPED" };
          const prepared = this._prepare(ws, generation);
          if (prepared.result) return prepared.result;
          let current;
          try {
            current = this._get(this.keys.primary);
          } catch (e) {
            return { status: SAVE.NOT_WRITTEN, generation, reason: "unreadable", backup: "SKIPPED" };
          }
          if (!overwriteConflict && !this._matchesExpected(current, this.expected)) {
            return { status: SAVE.NOT_WRITTEN, generation, reason: "conflict", storedText: current, backup: "SKIPPED" };
          }
          return this._write(prepared, current, generation);
        }
        _prepare(ws, generation) {
          const env = { ...ws, app: APP_VERSION, commit: { seq: this.lastSeq + 1, id: newCommitId(this.random) } };
          const text = JSON.stringify(env);
          if (utf8Length(text) > LIMITS.maxWorkspaceBytes) return { result: { status: SAVE.NOT_WRITTEN, generation, reason: "too-large", backup: "SKIPPED" } };
          const self = parseStored(text);
          if (self.status !== "ok") return { result: { status: SAVE.NOT_WRITTEN, generation, reason: "invalid", detail: self.error, backup: "SKIPPED" } };
          return { env, text };
        }
        _setUnknown(text, commit, generation, storedBefore) {
          const history = this.unknown ? [...this.unknown.history, this.unknown.candidateText] : [];
          this.unknown = { candidateText: text, candidateCommit: commit, generation, storedBefore, history };
        }
        // Backup rotation (only from a valid primary), primary write and readback.
        _write({ env, text }, current, generation) {
          let backup = "SKIPPED";
          if (current !== null && parseStored(current).status === "ok") {
            try {
              this.adapter.set(this.keys.backup, current);
              backup = this._get(this.keys.backup) === current ? "OK" : "FAILED";
            } catch {
              backup = "FAILED";
            }
          }
          const writePrimary = () => this.adapter.set(this.keys.primary, text);
          try {
            try {
              writePrimary();
            } catch (e) {
              const quota = e && (e.name === "QuotaExceededError" || e.code === 22);
              if (!quota || backup !== "OK" || typeof this.adapter.remove !== "function") throw e;
              try {
                this.adapter.remove(this.keys.backup);
              } catch {
                throw e;
              }
              backup = "FAILED";
              writePrimary();
            }
          } catch (e) {
            const name = e && e.name;
            if (name === "QuotaExceededError" || name === "SecurityError" || e && e.code === 22) {
              return { status: SAVE.NOT_WRITTEN, generation, reason: name === "SecurityError" ? "blocked" : "quota", backup };
            }
            this._setUnknown(text, env.commit, generation, current);
            return { status: SAVE.UNKNOWN, generation, reason: "write-error", backup };
          }
          let back;
          try {
            back = this._get(this.keys.primary);
          } catch {
            this._setUnknown(text, env.commit, generation, current);
            return { status: SAVE.UNKNOWN, generation, reason: "readback-error", backup };
          }
          if (back === text) {
            this.expected = { kind: "commit", id: env.commit.id };
            this.lastSeq = env.commit.seq;
            this.unknown = null;
            return { status: SAVE.SAVED, generation, commit: env.commit, backup };
          }
          this._setUnknown(text, env.commit, generation, current);
          return { status: SAVE.UNKNOWN, generation, reason: "readback-mismatch", backup };
        }
        // Re-read storage after an UNKNOWN outcome. Never writes.
        // Resolves only when storage holds exactly the captured candidate. Seeing the previous
        // value does NOT resolve it: the candidate and current work stay retained, writes and
        // backup rotations stay blocked, and the person makes an explicit recovery choice.
        reconcile() {
          if (!this.unknown) return { resolved: true, status: null };
          const u = this.unknown;
          let current;
          try {
            current = this._get(this.keys.primary);
          } catch {
            return { resolved: false, reason: "unreadable", storedText: null, candidateText: u.candidateText };
          }
          if (current === u.candidateText) {
            this.expected = { kind: "commit", id: u.candidateCommit.id };
            this.lastSeq = u.candidateCommit.seq;
            this.unknown = null;
            return { resolved: true, status: SAVE.SAVED, generation: u.generation };
          }
          const reason = current === u.storedBefore ? "unconfirmed" : "conflict";
          return { resolved: false, reason, storedText: current, candidateText: u.candidateText };
        }
        // Explicit recovery: "Keep my version". The person has seen `seenStoredText` and chose to
        // save their current work over it. Storage is re-read first (this tab holds the writer
        // lock); if it changed since, nothing is written and the new state is returned instead.
        recoverKeepMine(ws, generation, { seenStoredText, allowUnpreservedDamage = false } = {}) {
          this.pending = (this.pending || 0) + 1;
          const run = () => {
            this.pending--;
            return this._recoverKeepMineNow(ws, generation, seenStoredText, allowUnpreservedDamage);
          };
          const p = this.queue.then(run, run);
          this.queue = p.catch(() => {
          });
          return p;
        }
        _recoverKeepMineNow(ws, generation, seenStoredText, allowUnpreservedDamage) {
          if (!this.writable) return { status: SAVE.NOT_WRITTEN, generation, reason: "not-writable", backup: "SKIPPED" };
          let current;
          try {
            current = this._get(this.keys.primary);
          } catch {
            return { status: SAVE.NOT_WRITTEN, generation, reason: "unreadable", backup: "SKIPPED" };
          }
          if (current !== seenStoredText) return { status: SAVE.NOT_WRITTEN, generation, reason: "stored-changed", storedText: current, backup: "SKIPPED" };
          const st = parseStored(current);
          if (st.status === "future") return { status: SAVE.NOT_WRITTEN, generation, reason: "future", storedText: current, backup: "SKIPPED" };
          if (st.status === "invalid") {
            let quarantined = false;
            try {
              const q = this._get(this.keys.quarantine);
              if (q === null || q === current) {
                this.adapter.set(this.keys.quarantine, current);
                quarantined = this._get(this.keys.quarantine) === current;
              }
            } catch {
              quarantined = false;
            }
            if (!quarantined && !allowUnpreservedDamage) return { status: SAVE.NOT_WRITTEN, generation, reason: "damaged-unpreserved", storedText: current, backup: "SKIPPED" };
          }
          const prepared = this._prepare(ws, generation);
          if (prepared.result) return prepared.result;
          return this._write(prepared, current, generation);
        }
        // Explicit recovery: "Use the stored version". Revalidates that storage still holds the
        // version the person saw and that it is a valid, current-schema workspace. Never writes.
        recoverUseStored({ seenStoredText } = {}) {
          let current;
          try {
            current = this._get(this.keys.primary);
          } catch {
            return { ok: false, reason: "unreadable" };
          }
          if (current !== seenStoredText) return { ok: false, reason: "stored-changed", storedText: current };
          const p = parseStored(current);
          if (p.status !== "ok") return { ok: false, reason: p.status === "future" ? "future" : "not-usable", storedText: current };
          this.expected = { kind: "commit", id: p.ws.commit.id };
          this.lastSeq = p.ws.commit.seq;
          this.unknown = null;
          return { ok: true, ws: p.ws };
        }
        // Current stored text, for recovery decisions and downloads.
        storedText() {
          try {
            return this._get(this.keys.primary);
          } catch {
            return null;
          }
        }
        // A tab that becomes writable re-reads storage without discarding its own unsaved work.
        revalidate() {
          let current;
          try {
            current = this._get(this.keys.primary);
          } catch (e) {
            return { kind: "unavailable" };
          }
          if (this._matchesExpected(current, this.expected)) return { kind: "unchanged" };
          const p = parseStored(current);
          if (p.status === "ok") return { kind: "changed", ws: p.ws, text: current };
          if (p.status === "absent") return { kind: "changed-absent" };
          if (p.status === "future") return { kind: "future", text: current };
          return { kind: "damaged", text: current };
        }
        candidateText() {
          return this.unknown ? this.unknown.candidateText : null;
        }
        // Every unconfirmed candidate captured since the last resolution (oldest first).
        candidateTexts() {
          return this.unknown ? [...this.unknown.history, this.unknown.candidateText] : [];
        }
      };
    }
  });

  // js/storage/adapter.js
  function guardKey(key) {
    if (typeof key !== "string" || key.startsWith(LEGACY_KEY_PREFIX)) {
      throw new Error("Refusing to write a legacy or invalid key.");
    }
  }
  function localStorageAdapter(ls) {
    return {
      kind: "localStorage",
      get: (k) => ls.getItem(k),
      set: (k, v) => {
        guardKey(k);
        ls.setItem(k, v);
      },
      remove: (k) => {
        guardKey(k);
        ls.removeItem(k);
      }
    };
  }
  function openBrowserStorage() {
    const ls = globalThis.localStorage;
    const probe = "__drop-the-beat.probe";
    try {
      ls.setItem(probe, "1");
      ls.removeItem(probe);
    } catch (e) {
      if (ls.getItem(STORAGE_KEYS.primary) === null && ls.getItem(STORAGE_KEYS.backup) === null) throw e;
    }
    return localStorageAdapter(ls);
  }
  function legacyKeysPresent(ls = globalThis.localStorage) {
    try {
      const found = [];
      for (let i = 0; i < ls.length; i++) {
        const k = ls.key(i);
        if (k && k.startsWith(LEGACY_KEY_PREFIX)) found.push(k);
      }
      return found;
    } catch {
      return [];
    }
  }
  var init_adapter = __esm({
    "js/storage/adapter.js"() {
      init_constants();
    }
  });

  // js/storage/lock.js
  function acquireWriterLock({ onLaterAcquired } = {}, locks = globalThis.navigator && globalThis.navigator.locks) {
    if (!locks || typeof locks.request !== "function") return Promise.resolve({ mode: "no-locks" });
    return new Promise((resolve2) => {
      let settled = false;
      locks.request(LOCK_NAME, { ifAvailable: true }, (lock) => {
        if (!lock) {
          settled = true;
          resolve2({ mode: "busy" });
          locks.request(LOCK_NAME, () => {
            if (onLaterAcquired) onLaterAcquired();
            return new Promise(() => {
            });
          }).catch(() => {
          });
          return void 0;
        }
        settled = true;
        resolve2({ mode: "writer" });
        return new Promise(() => {
        });
      }).catch(() => {
        if (!settled) resolve2({ mode: "no-locks" });
      });
    });
  }
  var LOCK_NAME;
  var init_lock = __esm({
    "js/storage/lock.js"() {
      LOCK_NAME = "drop-the-beat.writer";
    }
  });

  // js/audio/voices.js
  function noiseBuffer(ctx, seedName) {
    let byName = noiseCache.get(ctx);
    if (!byName) {
      byName = /* @__PURE__ */ new Map();
      noiseCache.set(ctx, byName);
    }
    if (byName.has(seedName)) return byName.get(seedName);
    let seed = 0;
    for (let i = 0; i < seedName.length; i++) seed = Math.imul(seed, 31) + seedName.charCodeAt(i) >>> 0;
    const rnd = mulberry32(seed);
    const len = Math.ceil(ctx.sampleRate * 0.5);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = rnd() * 2 - 1;
    byName.set(seedName, buf);
    return buf;
  }
  function drumEnv(g, when, peak, decay) {
    g.gain.setValueAtTime(0, when);
    g.gain.linearRampToValueAtTime(peak, when + ENV.drumAttack);
    g.gain.exponentialRampToValueAtTime(ENV.floor, when + decay);
    g.gain.setValueAtTime(0, when + decay);
    return when + decay + ENV.stopPad;
  }
  function pitchedEnv(g, when, peak, gateSec, release, cutAt) {
    const attackEnd = when + ENV.attack;
    const gateEnd = Math.max(when + gateSec, attackEnd);
    g.gain.setValueAtTime(0, when);
    if (cutAt !== void 0 && cutAt < attackEnd) {
      const v = peak * Math.max(0, (cutAt - when) / ENV.attack);
      g.gain.linearRampToValueAtTime(v, cutAt);
      g.gain.linearRampToValueAtTime(0, cutAt + ENV.retriggerFade);
      return cutAt + ENV.retriggerFade + ENV.stopPad;
    }
    g.gain.linearRampToValueAtTime(peak, attackEnd);
    if (cutAt !== void 0 && cutAt < gateEnd) {
      g.gain.setValueAtTime(peak, cutAt);
      g.gain.linearRampToValueAtTime(0, cutAt + ENV.retriggerFade);
      return cutAt + ENV.retriggerFade + ENV.stopPad;
    }
    g.gain.setValueAtTime(peak, gateEnd);
    const relEnd = gateEnd + release;
    if (cutAt !== void 0 && cutAt < relEnd) {
      const v = peak * Math.pow(ENV.floor / peak, (cutAt - gateEnd) / release);
      g.gain.exponentialRampToValueAtTime(Math.max(v, ENV.floor), cutAt);
      g.gain.linearRampToValueAtTime(0, cutAt + ENV.retriggerFade);
      return cutAt + ENV.retriggerFade + ENV.stopPad;
    }
    g.gain.exponentialRampToValueAtTime(ENV.floor, relEnd);
    g.gain.setValueAtTime(0, relEnd);
    return relEnd + ENV.stopPad;
  }
  function osc(ctx, type, freq, when) {
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(freq, when);
    return o;
  }
  function noiseSource(ctx, name) {
    const s2 = ctx.createBufferSource();
    s2.buffer = noiseBuffer(ctx, name);
    return s2;
  }
  function filter(ctx, type, freq, q) {
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    return f;
  }
  function finish(sources, when, stopAt) {
    for (const s2 of sources) {
      s2.start(when);
      s2.stop(stopAt);
    }
    return { sources, stopAt };
  }
  function startVoice(ctx, out, ev, when) {
    const def = SOUNDS[ev.sound];
    if (!def) throw new Error(`Unknown sound ${ev.sound}`);
    const cut = ev.cutAt !== void 0 ? { ...ev, cutAt: when + (ev.cutAt - ev.t) } : ev;
    if (def.kind === "drum") return DRUMS[ev.sound](ctx, out, cut, when);
    return PITCHED[ev.sound](ctx, out, cut, when, midiToHz(ev.midi), def.release);
  }
  var noiseCache, DRUMS, PITCHED;
  var init_voices = __esm({
    "js/audio/voices.js"() {
      init_sounds();
      init_music();
      init_ids();
      noiseCache = /* @__PURE__ */ new WeakMap();
      DRUMS = {
        "dtb.kick.v1"(ctx, out, ev, when) {
          const p = ev.params;
          const o = osc(ctx, "sine", p.pitch * 3.2, when);
          o.frequency.exponentialRampToValueAtTime(p.pitch, when + Math.min(0.07, p.decay * 0.6));
          const g = ctx.createGain();
          o.connect(g);
          g.connect(out);
          return finish([o], when, drumEnv(g, when, 0.95 * ev.vel, p.decay));
        },
        "dtb.snare.v1"(ctx, out, ev, when) {
          const n = noiseSource(ctx, "dtb.snare.v1");
          const f = filter(ctx, "bandpass", 1800, 0.7);
          const g = ctx.createGain();
          n.connect(f);
          f.connect(g);
          g.connect(out);
          const t = osc(ctx, "triangle", 190, when);
          const g2 = ctx.createGain();
          t.connect(g2);
          g2.connect(out);
          const end = drumEnv(g, when, 0.7 * ev.vel, 0.2);
          drumEnv(g2, when, 0.35 * ev.vel, 0.1);
          return finish([n, t], when, end);
        },
        "dtb.clap.v1"(ctx, out, ev, when) {
          const n = noiseSource(ctx, "dtb.clap.v1");
          const f = filter(ctx, "bandpass", 1200, 1);
          const g = ctx.createGain();
          n.connect(f);
          f.connect(g);
          g.connect(out);
          const pk = 0.8 * ev.vel;
          g.gain.setValueAtTime(0, when);
          g.gain.linearRampToValueAtTime(pk, when + 1e-3);
          g.gain.exponentialRampToValueAtTime(pk * 0.15, when + 0.01);
          g.gain.linearRampToValueAtTime(pk, when + 0.012);
          g.gain.exponentialRampToValueAtTime(pk * 0.15, when + 0.021);
          g.gain.linearRampToValueAtTime(pk, when + 0.023);
          g.gain.exponentialRampToValueAtTime(ENV.floor, when + 0.22);
          g.gain.setValueAtTime(0, when + 0.22);
          return finish([n], when, when + 0.22 + ENV.stopPad);
        },
        "dtb.hatc.v1"(ctx, out, ev, when) {
          const n = noiseSource(ctx, "dtb.hatc.v1");
          const f = filter(ctx, "highpass", 7e3, 0.7);
          const g = ctx.createGain();
          n.connect(f);
          f.connect(g);
          g.connect(out);
          return finish([n], when, drumEnv(g, when, 0.45 * ev.vel, 0.06));
        },
        "dtb.hato.v1"(ctx, out, ev, when) {
          const n = noiseSource(ctx, "dtb.hato.v1");
          const f = filter(ctx, "highpass", 6500, 0.7);
          const g = ctx.createGain();
          n.connect(f);
          f.connect(g);
          g.connect(out);
          return finish([n], when, drumEnv(g, when, 0.35 * ev.vel, 0.38));
        },
        "dtb.clave.v1"(ctx, out, ev, when) {
          const o = osc(ctx, "triangle", 2500, when);
          const g = ctx.createGain();
          o.connect(g);
          g.connect(out);
          return finish([o], when, drumEnv(g, when, 0.5 * ev.vel, 0.07));
        },
        "dtb.cowbell.v1"(ctx, out, ev, when) {
          const o1 = osc(ctx, "square", 540, when);
          const o2 = osc(ctx, "square", 800, when);
          const f = filter(ctx, "bandpass", 1e3, 1.2);
          const g = ctx.createGain();
          o1.connect(f);
          o2.connect(f);
          f.connect(g);
          g.connect(out);
          return finish([o1, o2], when, drumEnv(g, when, 0.3 * ev.vel, 0.3));
        },
        "dtb.shaker.v1"(ctx, out, ev, when) {
          const n = noiseSource(ctx, "dtb.shaker.v1");
          const f = filter(ctx, "bandpass", 6500, 0.8);
          const g = ctx.createGain();
          n.connect(f);
          f.connect(g);
          g.connect(out);
          const pk = 0.5 * ev.vel;
          g.gain.setValueAtTime(0, when);
          g.gain.linearRampToValueAtTime(pk, when + 0.015);
          g.gain.exponentialRampToValueAtTime(ENV.floor, when + 0.1);
          g.gain.setValueAtTime(0, when + 0.1);
          return finish([n], when, when + 0.1 + ENV.stopPad);
        }
      };
      PITCHED = {
        "dtb.bass.v1"(ctx, out, ev, when, freq, rel) {
          const o = osc(ctx, "sawtooth", freq, when);
          const f = filter(ctx, "lowpass", 800, 3);
          const g = ctx.createGain();
          o.connect(f);
          f.connect(g);
          g.connect(out);
          return finish([o], when, pitchedEnv(g, when, 0.42 * ev.vel, ev.dur, rel, ev.cutAt));
        },
        "dtb.sub.v1"(ctx, out, ev, when, freq, rel) {
          const o = osc(ctx, "sine", freq, when);
          const g = ctx.createGain();
          o.connect(g);
          g.connect(out);
          return finish([o], when, pitchedEnv(g, when, 0.6 * ev.vel, ev.dur, rel, ev.cutAt));
        },
        "dtb.lead.v1"(ctx, out, ev, when, freq, rel) {
          const o = osc(ctx, "triangle", freq, when);
          const g = ctx.createGain();
          o.connect(g);
          g.connect(out);
          return finish([o], when, pitchedEnv(g, when, 0.38 * ev.vel, ev.dur, rel, ev.cutAt));
        },
        "dtb.square.v1"(ctx, out, ev, when, freq, rel) {
          const o = osc(ctx, "square", freq, when);
          const f = filter(ctx, "lowpass", 2400, 0.7);
          const g = ctx.createGain();
          o.connect(f);
          f.connect(g);
          g.connect(out);
          return finish([o], when, pitchedEnv(g, when, 0.2 * ev.vel, ev.dur, rel, ev.cutAt));
        },
        "dtb.pluck.v1"(ctx, out, ev, when, freq, rel) {
          const o = osc(ctx, "sawtooth", freq, when);
          const f = filter(ctx, "lowpass", 3200, 1);
          f.frequency.setValueAtTime(3200, when);
          f.frequency.exponentialRampToValueAtTime(500, when + 0.25);
          const g = ctx.createGain();
          o.connect(f);
          f.connect(g);
          g.connect(out);
          return finish([o], when, pitchedEnv(g, when, 0.3 * ev.vel, ev.dur, rel, ev.cutAt));
        },
        "dtb.keys.v1"(ctx, out, ev, when, freq, rel) {
          const o1 = osc(ctx, "triangle", freq, when);
          const o2 = osc(ctx, "sine", freq * 2, when);
          const g2 = ctx.createGain();
          g2.gain.value = 0.3;
          const g = ctx.createGain();
          o1.connect(g);
          o2.connect(g2);
          g2.connect(g);
          g.connect(out);
          return finish([o1, o2], when, pitchedEnv(g, when, 0.16 * ev.vel, ev.dur, rel, ev.cutAt));
        },
        "dtb.pad.v1"(ctx, out, ev, when, freq, rel) {
          const o1 = osc(ctx, "sawtooth", freq * Math.pow(2, 6 / 1200), when);
          const o2 = osc(ctx, "sawtooth", freq * Math.pow(2, -6 / 1200), when);
          const f = filter(ctx, "lowpass", 1400, 0.7);
          const g = ctx.createGain();
          o1.connect(f);
          o2.connect(f);
          f.connect(g);
          g.connect(out);
          return finish([o1, o2], when, pitchedEnv(g, when, 0.08 * ev.vel, ev.dur, rel, ev.cutAt));
        }
      };
    }
  });

  // js/audio/graph.js
  function ceilingCurve(points = 65537) {
    const curve = new Float32Array(points);
    for (let i = 0; i < points; i++) {
      const x = -1 + 2 * i / (points - 1);
      curve[i] = Math.max(-CEILING, Math.min(CEILING, x));
    }
    return curve;
  }
  function createGraph(ctx, { protect = false, trim = 1, listeningGain = 1, log = null } = {}) {
    const master = ctx.createGain();
    master.gain.value = MASTER_GAIN * trim;
    let shaper = null;
    let listen = null;
    if (protect) {
      shaper = ctx.createWaveShaper();
      shaper.curve = ceilingCurve();
      shaper.oversample = "none";
      listen = ctx.createGain();
      listen.gain.value = Math.min(1, Math.max(0, listeningGain));
      master.connect(shaper);
      shaper.connect(listen);
      listen.connect(ctx.destination);
    } else {
      master.connect(ctx.destination);
    }
    const active2 = /* @__PURE__ */ new Set();
    const chains = /* @__PURE__ */ new Map();
    function setParam(ch, name, param, value, when) {
      if (ch[name] === value) return;
      ch[name] = value;
      try {
        param.setValueAtTime(value, Math.max(0, when));
      } catch {
        param.value = value;
      }
    }
    function trackChain(ev, when) {
      const key = ev.track || `sound:${ev.sound}`;
      let ch = chains.get(key);
      if (!ch) {
        let pan;
        if (typeof ctx.createStereoPanner === "function") {
          pan = ctx.createStereoPanner();
          pan.pan.value = ev.pan;
        } else pan = ctx.createGain();
        pan.connect(master);
        ch = { pan, hp: null, panV: ev.pan, hpV: null };
        chains.set(key, ch);
      } else if (ch.pan.pan) setParam(ch, "panV", ch.pan.pan, ev.pan, when);
      if (!HPF_CHOICES.includes(ev.hpf)) return ch.pan;
      if (!ch.hp) {
        ch.hp = ctx.createBiquadFilter();
        ch.hp.type = "highpass";
        ch.hp.frequency.value = ev.hpf;
        ch.hp.Q.value = HPF_Q;
        ch.hp.connect(ch.pan);
        ch.hpV = ev.hpf;
      } else setParam(ch, "hpV", ch.hp.frequency, ev.hpf, when);
      return ch.hp;
    }
    function release(rec) {
      try {
        rec.g.disconnect();
      } catch {
      }
    }
    function playEvent(ev, when) {
      const g = ctx.createGain();
      g.gain.value = ev.gain;
      g.connect(trackChain(ev, when));
      const voice = startVoice(ctx, g, ev, when);
      const rec = { voice, g, when };
      active2.add(rec);
      const last = voice.sources[voice.sources.length - 1];
      last.onended = () => {
        active2.delete(rec);
        release(rec);
      };
      if (log) log.push({ t: when, sound: ev.sound, midi: ev.midi, vel: ev.vel, gain: ev.gain, pan: ev.pan, dur: ev.dur, cutAt: ev.cutAt, params: ev.params, hpf: ev.hpf });
      return rec;
    }
    function stopAll(at = ctx.currentTime) {
      for (const rec of active2) {
        try {
          rec.g.gain.cancelScheduledValues(at);
          rec.g.gain.setValueAtTime(rec.g.gain.value, at);
          rec.g.gain.linearRampToValueAtTime(0, at + 0.01);
          for (const s2 of rec.voice.sources) s2.stop(at + 0.015);
        } catch {
        }
      }
    }
    function setListeningGain(v) {
      if (listen) listen.gain.setTargetAtTime(Math.min(1, Math.max(0, v)), ctx.currentTime, 0.02);
    }
    function dispose() {
      stopAll();
      setTimeout(() => {
        for (const rec of active2) release(rec);
        active2.clear();
        for (const ch of chains.values()) {
          try {
            if (ch.hp) ch.hp.disconnect();
            ch.pan.disconnect();
          } catch {
          }
        }
        chains.clear();
      }, 50);
    }
    return { ctx, master, shaper, playEvent, stopAll, setListeningGain, dispose, activeCount: () => active2.size, trackCount: () => chains.size };
  }
  var MASTER_GAIN;
  var init_graph = __esm({
    "js/audio/graph.js"() {
      init_constants();
      init_voices();
      init_hpf();
      MASTER_GAIN = 0.6;
    }
  });

  // js/audio/engine.js
  var SCHED, AudioEngine, engine;
  var init_engine = __esm({
    "js/audio/engine.js"() {
      init_graph();
      init_timeline();
      SCHED = Object.freeze({
        tickMs: 25,
        lookahead: 0.15,
        // seconds scheduled ahead of the audio clock
        startLead: 0.12,
        // first note is placed this far ahead so it is never classed as late
        minLead: 5e-3
        // events closer than this to "now" are skipped (counted)
      });
      AudioEngine = class {
        constructor({ listeningGain = 0.8 } = {}) {
          this.ctx = null;
          this.graph = null;
          this.listeningGain = listeningGain;
          this.state = "idle";
          this.source = null;
          this.timer = null;
          this.listeners = /* @__PURE__ */ new Set();
          this.stats = { scheduled: 0, skipped: 0, cycles: 0, firstNoteLead: null };
          this.pauseInfo = null;
          this.unlocked = false;
          this._onVisibility = () => {
            if (typeof document !== "undefined" && document.visibilityState === "hidden" && (this.state === "playing" || this.state === "starting")) this.pause("background");
          };
          if (typeof document !== "undefined") document.addEventListener("visibilitychange", this._onVisibility);
        }
        supported() {
          return typeof window !== "undefined" && !!(window.AudioContext || window.webkitAudioContext);
        }
        _ensureContext() {
          if (this.ctx) return this.ctx;
          const AC = window.AudioContext || window.webkitAudioContext;
          this.ctx = new AC({ latencyHint: "interactive" });
          this.graph = createGraph(this.ctx, { protect: true, listeningGain: this.listeningGain });
          this.ctx.onstatechange = () => {
            if (this.state === "playing" && this.ctx.state !== "running") this.pause("interrupted");
            this._emit();
          };
          return this.ctx;
        }
        // Call from a user gesture. Unlocks audio; never starts the transport.
        unlock() {
          if (!this.supported()) return false;
          try {
            if (typeof navigator !== "undefined" && navigator.audioSession && "type" in navigator.audioSession) {
              navigator.audioSession.type = "playback";
            }
          } catch {
          }
          const ctx = this._ensureContext();
          if (ctx.state !== "running") ctx.resume().catch(() => {
          });
          if (!this.unlocked) {
            const b = ctx.createBuffer(1, 1, ctx.sampleRate);
            const s2 = ctx.createBufferSource();
            s2.buffer = b;
            s2.connect(ctx.destination);
            s2.start();
            this.unlocked = true;
          }
          return true;
        }
        // Live pad audition: one sound now, through the same graph (track level, pan, master,
        // −1 dBFS ceiling, listening volume). Must follow a user action. Never records anything
        // and never touches the transport or the loop.
        audition(ev) {
          if (!this.supported()) return false;
          this.unlock();
          const ctx = this.ctx;
          this.graph.playEvent(ev, ctx.currentTime + 5e-3);
          this._noteOut(ev, ctx.currentTime + 5e-3);
          this.stats.auditions = (this.stats.auditions || 0) + 1;
          this.stats.lastAudition = ev.sound;
          return true;
        }
        setListeningGain(v) {
          this.listeningGain = Math.min(1, Math.max(0, v));
          if (this.graph) this.graph.setListeningGain(this.listeningGain);
        }
        on(fn) {
          this.listeners.add(fn);
          return () => this.listeners.delete(fn);
        }
        // Note events for visuals: (event, audio-clock time it will sound). Only notes that are
        // actually scheduled are reported, so muted, skipped or stopped notes never show up.
        onNote(fn) {
          this.noteListeners = this.noteListeners || /* @__PURE__ */ new Set();
          this.noteListeners.add(fn);
          return () => this.noteListeners.delete(fn);
        }
        _noteOut(ev, at) {
          if (!this.noteListeners) return;
          for (const fn of this.noteListeners) {
            try {
              fn(ev, at);
            } catch (e) {
              console.error(e);
            }
          }
        }
        _emit(extra) {
          for (const fn of this.listeners) {
            try {
              fn(this, extra);
            } catch (e) {
              console.error(e);
            }
          }
        }
        /**
         * source: { build(cycleIndex) → timeline, loop: boolean, id }
         * Starts at bar `fromBar` (used when resuming after a pause). Must follow a user action.
         */
        async play(source, { fromBar = 0 } = {}) {
          if (!this.supported()) throw new Error("Audio is not available in this browser.");
          this.unlock();
          this._halt();
          this.source = source;
          const token = this._playToken = (this._playToken || 0) + 1;
          this.state = "starting";
          this.pauseInfo = null;
          this._emit();
          const ctx = this.ctx;
          if (ctx.state !== "running") {
            try {
              await ctx.resume();
            } catch {
            }
          }
          if (token !== this._playToken || this.state !== "starting") return false;
          if (ctx.state !== "running") {
            this.state = "idle";
            this._emit({ error: "Audio could not start. Tap Play again." });
            return false;
          }
          this.cycle = 0;
          this.prevTimeline = null;
          this.timeline = source.build(0);
          const barStart = fromBar > 0 && this.timeline.bars[fromBar] ? this.timeline.bars[fromBar].t : 0;
          this.cycleStart = ctx.currentTime + SCHED.startLead - barStart;
          this.ptr = 0;
          while (this.ptr < this.timeline.events.length && this.timeline.events[this.ptr].t < barStart - 1e-9) this.ptr++;
          this.stats.firstNoteLead = null;
          this._pendingCycle = null;
          this._endedMusic = false;
          this.state = "playing";
          this._tick();
          this.timer = setInterval(() => this._tick(), SCHED.tickMs);
          this._emit();
          return true;
        }
        _tick() {
          if (this.state !== "playing") return;
          const ctx = this.ctx;
          const now = ctx.currentTime;
          const horizon = now + SCHED.lookahead;
          const src = this.source;
          let guard = 0;
          while (guard++ < 1e4) {
            const tl = this.timeline;
            if (this.ptr < tl.events.length) {
              const ev = tl.events[this.ptr];
              const at = this.cycleStart + ev.t;
              if (at >= horizon) break;
              this.ptr++;
              if (at < now + SCHED.minLead) {
                this.stats.skipped++;
                continue;
              }
              if (this.stats.firstNoteLead === null) this.stats.firstNoteLead = at - now;
              this.graph.playEvent(ev, at);
              this._noteOut(ev, at);
              this.stats.scheduled++;
              continue;
            }
            const cycleEnd = this.cycleStart + tl.musicEnd;
            if (src.loop) {
              if (cycleEnd >= horizon) break;
              this.cycle++;
              this.stats.cycles++;
              this.prevTimeline = tl;
              this.cycleStart = cycleEnd;
              this.timeline = src.build(this.cycle);
              this.ptr = 0;
              this._pendingCycle = { cycle: this.cycle, at: cycleEnd, id: src.id };
              continue;
            }
            if (now >= this.cycleStart + tl.musicEnd && !this._endedMusic) {
              this._endedMusic = true;
              this._emit({ musicEnded: true, id: src.id });
            }
            if (now >= this.cycleStart + tl.end) {
              this._halt();
              this.state = "idle";
              this.source = null;
              this._emit({ ended: true, id: src.id });
            }
            break;
          }
          if (this._pendingCycle && now >= this._pendingCycle.at) {
            const pc2 = this._pendingCycle;
            this._pendingCycle = null;
            this._emit({ cycle: pc2.cycle, id: pc2.id });
          }
        }
        _halt() {
          if (this.timer) clearInterval(this.timer);
          this.timer = null;
          if (this.graph && this.ctx) this.graph.stopAll(this.ctx.currentTime);
        }
        // Audio-clock position for visuals (compensates reported output latency when available).
        position() {
          if (!this.ctx || this.state !== "playing" || !this.timeline) return null;
          const lat = this.ctx.outputLatency || 0 || (this.ctx.baseLatency || 0);
          const t = this.ctx.currentTime - lat - this.cycleStart;
          if (t < 0) {
            const prev = this.prevTimeline;
            if (prev && t + prev.musicEnd >= 0) return { t: t + prev.musicEnd, bar: this.timeline.bars[0], cycle: this.cycle, timeline: prev, waiting: true };
            return { t: 0, bar: this.timeline.bars[0], cycle: this.cycle, timeline: this.timeline, waiting: true };
          }
          return { t, bar: barAt(this.timeline, t), cycle: this.cycle, timeline: this.timeline };
        }
        pause(reason = "user") {
          if (this.state !== "playing" && this.state !== "starting") return;
          const pos = this.position();
          const bar = pos && pos.bar ? pos.bar.index : 0;
          this._halt();
          this.state = "paused";
          this.pauseInfo = { reason, bar };
          this._emit({ paused: true });
        }
        async resume() {
          if (this.state !== "paused" || !this.source) return false;
          const bar = this.pauseInfo ? this.pauseInfo.bar : 0;
          return this.play(this.source, { fromBar: bar });
        }
        stop() {
          this._halt();
          this.state = "idle";
          this.source = null;
          this.pauseInfo = null;
          this._emit({ stopped: true });
        }
        isPlaying(id) {
          return (this.state === "playing" || this.state === "starting") && (!id || this.source && this.source.id === id);
        }
      };
      engine = new AudioEngine();
    }
  });

  // js/ui/app.js
  var app_exports = {};
  __export(app_exports, {
    app: () => app,
    boot: () => boot,
    inRecovery: () => inRecovery,
    isDirty: () => isDirty,
    keepMyVersion: () => keepMyVersion,
    onChange: () => onChange,
    reconcile: () => reconcile,
    releaseHold: () => releaseHold,
    retrySave: () => retrySave,
    saveNow: () => saveNow,
    scheduleSave: () => scheduleSave,
    update: () => update,
    useStoredVersion: () => useStoredVersion,
    workspaceCode: () => workspaceCode
  });
  function onChange(fn) {
    app.listeners.add(fn);
    return () => app.listeners.delete(fn);
  }
  function notify(kind) {
    for (const fn of app.listeners) {
      try {
        fn(kind);
      } catch (e) {
        console.error(e);
      }
    }
  }
  function update(fn, { save = true, reward = true } = {}) {
    let next = fn(app.ws);
    if (!next || next === app.ws) return false;
    if (reward) next = withGoldRolls(app.ws, next);
    const found = reward && !goldFound(app.ws) && goldFound(next);
    app.ws = next;
    app.generation++;
    if (save) scheduleSave();
    else if (app.save.status === "saved") app.save = { ...app.save, status: "dirty" };
    notify("ws");
    if (found) notify("gold");
    return true;
  }
  function canWrite() {
    return app.mode === "writer" && !app.hold && app.store && app.store.writable;
  }
  function scheduleSave(delay = AUTOSAVE_MS) {
    if (!canWrite()) {
      notify("save");
      return;
    }
    if (app.save.status === "unknown" || app.save.status === "conflict") {
      notify("save");
      return;
    }
    if (isDirty() && app.save.status !== "saving") app.save = { ...app.save, status: "dirty" };
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveNow, delay);
    notify("save");
  }
  async function saveNow() {
    clearTimeout(saveTimer);
    if (!canWrite()) return null;
    if (saving) {
      again = true;
      return null;
    }
    if (!isDirty()) return null;
    saving = true;
    app.save = { ...app.save, status: "saving" };
    notify("save");
    const captured = app.generation;
    const result = await app.store.commit(app.ws, captured);
    saving = false;
    handleResult(result);
    if (result.status === SAVE.SAVED && (again || isDirty())) {
      again = false;
      scheduleSave(200);
    }
    again = false;
    return result;
  }
  function askPersist() {
    if (persistAsked) return;
    persistAsked = true;
    try {
      const p = globalThis.navigator && navigator.storage && navigator.storage.persist ? navigator.storage.persist() : null;
      if (p && p.catch) p.catch(() => {
      });
    } catch {
    }
  }
  function handleResult(r) {
    if (r.status === SAVE.SAVED) {
      askPersist();
      app.savedGeneration = Math.max(app.savedGeneration, r.generation);
      app.save = { status: isDirty() ? "dirty" : "saved", reason: null, backup: r.backup, storedText: null };
    } else if (r.status === SAVE.NOT_WRITTEN) {
      if (r.reason === "conflict") app.save = { status: "conflict", reason: r.reason, backup: r.backup, storedText: r.storedText };
      else if (r.reason === "unknown-unresolved") enterRecoveryFromStore();
      else app.save = { status: "not-written", reason: r.reason, backup: r.backup, storedText: null };
    } else if (r.status === SAVE.UNKNOWN) {
      app.save = { status: "unknown", reason: r.reason, backup: r.backup, storedText: app.store.storedText() };
      setTimeout(() => {
        if (app.save.status === "unknown") reconcile();
      }, 1500);
    }
    notify("save");
  }
  function enterRecoveryFromStore() {
    app.save = { ...app.save, status: "unknown", reason: "unresolved", storedText: app.store.storedText() };
  }
  function reconcile() {
    if (!app.store) return null;
    const r = app.store.reconcile();
    if (r.resolved) {
      if (r.status === SAVE.SAVED) {
        app.savedGeneration = Math.max(app.savedGeneration, r.generation);
        askPersist();
      }
      app.save = { status: isDirty() ? "dirty" : "saved", reason: null, backup: app.save.backup, storedText: null };
      notify("save");
      if (isDirty()) scheduleSave(100);
    } else if (r.reason === "conflict") {
      app.save = { ...app.save, status: "conflict", reason: "conflict-after-unknown", storedText: r.storedText };
      notify("save");
    } else {
      app.save = { ...app.save, status: "unknown", reason: r.reason, storedText: r.storedText };
      notify("save");
    }
    return r;
  }
  function saveOnPageHide() {
    if (!isDirty() || !canWrite() || saving || inRecovery()) return null;
    if (typeof app.store.commitSync !== "function") return null;
    const result = app.store.commitSync(app.ws, app.generation);
    if (!result) {
      saveNow();
      return null;
    }
    clearTimeout(saveTimer);
    handleResult(result);
    return result;
  }
  function useStoredVersion() {
    const seen = app.save.storedText !== void 0 ? app.save.storedText : app.store.storedText();
    const r = app.store.recoverUseStored({ seenStoredText: seen });
    if (!r.ok) {
      app.save = { ...app.save, recoveryError: r.reason, storedText: r.storedText !== void 0 ? r.storedText : app.save.storedText };
      notify("save");
      return r;
    }
    app.ws = r.ws;
    app.generation++;
    app.savedGeneration = app.generation;
    app.save = { status: "saved", reason: null, backup: null, storedText: null };
    notify("ws");
    notify("save");
    return r;
  }
  async function keepMyVersion({ allowUnpreservedDamage = false } = {}) {
    const prior = app.save;
    const seen = prior.storedText !== void 0 ? prior.storedText : app.store.storedText();
    app.save = { ...prior, recovering: true };
    notify("save");
    const captured = app.generation;
    const r = await app.store.recoverKeepMine(app.ws, captured, { seenStoredText: seen, allowUnpreservedDamage });
    if (r.status === SAVE.SAVED) {
      app.savedGeneration = Math.max(app.savedGeneration, r.generation);
      askPersist();
      app.save = { status: isDirty() ? "dirty" : "saved", reason: null, backup: r.backup, storedText: null };
      notify("save");
      if (isDirty()) scheduleSave(100);
      return r;
    }
    if (r.status === SAVE.UNKNOWN) {
      app.save = { status: "unknown", reason: r.reason, backup: r.backup, storedText: app.store.storedText(), recoveryError: "unconfirmed" };
      notify("save");
      return r;
    }
    const keepStatus = prior.status === "unknown" || prior.status === "conflict" ? prior.status : "conflict";
    app.save = { ...prior, status: r.reason === "stored-changed" ? "conflict" : keepStatus, recovering: false, recoveryError: r.reason, storedText: r.storedText !== void 0 ? r.storedText : seen };
    notify("save");
    return r;
  }
  function retrySave() {
    if (app.store && app.store.unknown) {
      enterRecoveryFromStore();
      notify("save");
      return;
    }
    if (app.save.status === "not-written") app.save = { ...app.save, status: "dirty" };
    scheduleSave(0);
  }
  function workspaceCode(ws = app.ws) {
    return encodeCode("W", ws);
  }
  function releaseHold() {
    app.hold = null;
    if (app.store && app.mode === "writer") app.store.writable = true;
    notify("mode");
    if (isDirty()) scheduleSave(0);
  }
  async function boot({ adapterOverride, lockOverride } = {}) {
    let adapter = adapterOverride || null;
    if (!adapter) {
      try {
        adapter = openBrowserStorage();
      } catch {
        adapter = null;
      }
    }
    if (!adapter) {
      app.ws = newWorkspace();
      app.mode = "memory";
      app.modeReason = "storage-blocked";
      notify("mode");
      return;
    }
    app.legacyKeys = legacyKeysPresent();
    const store = new Store({ adapter });
    app.store = store;
    const lock = lockOverride ? await lockOverride() : await acquireWriterLock({ onLaterAcquired: becomeWritable });
    const loaded = store.load();
    let ws = null;
    if (loaded.kind === "loaded") ws = loaded.ws;
    else if (loaded.kind === "recovered") {
      ws = loaded.ws;
      app.recoveredNote = loaded.reason;
      app.damaged = loaded.damaged;
    } else if (loaded.kind === "damaged") {
      app.damaged = loaded.damaged;
    } else if (loaded.kind === "future") {
      app.futureText = loaded.text;
      ws = loaded.backupWs;
    } else if (loaded.kind === "unavailable") {
      app.mode = "memory";
      app.modeReason = "storage-blocked";
    }
    app.ws = ws || newWorkspace();
    app.generation = 0;
    app.savedGeneration = 0;
    if (app.mode !== "memory") {
      if (loaded.kind === "future") {
        app.mode = "memory";
        app.modeReason = "future";
      } else if (lock.mode === "writer") app.mode = "writer";
      else if (lock.mode === "busy") {
        app.mode = "read-only";
        app.modeReason = "other-tab";
      } else {
        app.mode = "memory";
        app.modeReason = "no-locks";
      }
    }
    if (app.damaged && !app.damaged.quarantined) app.hold = { kind: "damaged" };
    store.writable = app.mode === "writer" && !app.hold;
    app.save = { status: loaded.kind === "empty" ? "idle" : "saved", reason: null, backup: null, storedText: null };
    engine.setListeningGain(app.ws.settings.volume);
    notify("mode");
  }
  function becomeWritable() {
    if (!app.store || app.mode !== "read-only") return;
    const rv = app.store.revalidate();
    app.mode = "writer";
    app.modeReason = null;
    if (rv.kind === "unchanged") {
      app.store.writable = !app.hold;
      notify("mode");
      if (isDirty()) scheduleSave(0);
      return;
    }
    if (rv.kind === "changed") {
      app.store.writable = !app.hold;
      if (!isDirty()) {
        app.save = { ...app.save, storedText: rv.text };
        useStoredVersion();
      } else {
        app.save = { status: "conflict", reason: "stored-changed", backup: null, storedText: rv.text };
      }
      notify("mode");
      notify("save");
      return;
    }
    if (rv.kind === "future") {
      app.mode = "memory";
      app.modeReason = "future";
      app.futureText = rv.text;
    }
    if (rv.kind === "damaged") {
      app.hold = { kind: "damaged" };
      app.damaged = { text: rv.text, quarantined: false, error: "Stored data changed and cannot be read." };
    }
    if (rv.kind === "unavailable") {
      app.mode = "memory";
      app.modeReason = "storage-blocked";
    }
    if (rv.kind === "changed-absent") {
      app.store.expected = { kind: "none" };
      app.store.writable = !app.hold;
      if (isDirty() && canWrite()) scheduleSave(0);
    }
    notify("mode");
  }
  var AUTOSAVE_MS, app, saveTimer, saving, again, isDirty, persistAsked, inRecovery;
  var init_app = __esm({
    "js/ui/app.js"() {
      init_constants();
      init_workspace();
      init_gold();
      init_codes();
      init_store();
      init_adapter();
      init_lock();
      init_engine();
      AUTOSAVE_MS = 600;
      app = {
        ws: null,
        generation: 0,
        // bumps on every workspace mutation
        savedGeneration: 0,
        // highest generation confirmed SAVED
        mode: "starting",
        // writer | read-only | memory
        modeReason: null,
        hold: null,
        // { kind: 'damaged', text } — writes paused until the person decides
        futureText: null,
        damaged: null,
        recoveredNote: null,
        legacyKeys: [],
        save: { status: "idle", reason: null, backup: null, storedText: null },
        store: null,
        listeners: /* @__PURE__ */ new Set(),
        testMode: false
      };
      saveTimer = null;
      saving = false;
      again = false;
      isDirty = () => app.generation > app.savedGeneration;
      persistAsked = false;
      inRecovery = () => app.save.status === "unknown" || app.save.status === "conflict";
      if (typeof window !== "undefined") {
        window.addEventListener("pagehide", () => {
          saveOnPageHide();
        });
        if (typeof document !== "undefined") document.addEventListener("visibilitychange", () => {
          if (document.visibilityState === "hidden" && isDirty() && canWrite() && !saving && !inRecovery()) saveNow();
        });
      }
    }
  });

  // js/studio/songgen.js
  var songgen_exports = {};
  __export(songgen_exports, {
    FORMS: () => FORMS,
    FORM_IDS: () => FORM_IDS,
    MOODS: () => MOODS,
    MOOD_IDS: () => MOOD_IDS,
    PROGRESSIONS: () => PROGRESSIONS,
    bassFor: () => bassFor,
    chordsOf: () => chordsOf,
    fillProgression: () => fillProgression,
    generateSong: () => generateSong,
    getPattern: () => getPattern,
    isStudioSong: () => isStudioSong,
    melodyFor: () => melodyFor,
    songPatternIds: () => songPatternIds,
    suggestMelody: () => suggestMelody,
    writeBassFromChords: () => writeBassFromChords
  });
  function rngFrom(random) {
    const b = random(4);
    return mulberry32((b[0] << 24 | b[1] << 16 | b[2] << 8 | b[3]) >>> 0);
  }
  function drumsFor(feel, role, bars) {
    const f = FEELS[feel];
    const lanes = {};
    const put = (track2, steps2, bar) => {
      lanes[track2] = lanes[track2] || [];
      for (const s2 of steps2) lanes[track2].push(bar * 16 + s2);
    };
    for (let b = 0; b < bars; b++) {
      if (role === "intro") {
        if (b >= 2) put("hatC", [1, 5, 9, 13], b);
        if (b === 3) put("kick", [1], b);
      } else if (role === "outro") {
        if (b < 3) {
          put("kick", [1], b);
          put("hatC", [1, 5, 9, 13], b);
        }
      } else if (role === "bridge") {
        put("kick", [1], b);
        put("snare", f.verse.snare, b);
        put("hatC", [1, 3, 5, 7, 9, 11, 13, 15], b);
      } else {
        const bank = role === "chorus" ? f.chorus : f.verse;
        for (const [track2, steps2] of Object.entries(bank)) put(track2, steps2, b);
      }
    }
    return lanes;
  }
  function bassFor(chords, style, role) {
    const out = [];
    chords.forEach((name, b) => {
      if (!name) return;
      const root = CHORDS[name].bass;
      if (role === "intro") return;
      if (role === "bridge" || role === "outro") {
        if (role === "outro" && b === chords.length - 1) out.push([b * 16 + 1, root, 16]);
        else out.push([b * 16 + 1, root, 16]);
        return;
      }
      const rhythm = (BASS_RHYTHMS[style] || BASS_RHYTHMS.pop)[role === "chorus" ? "chorus" : "verse"];
      for (const [step, kind, len] of rhythm) out.push([b * 16 + step, kind === "fifth" ? FIFTH[name] : root, len]);
    });
    return out;
  }
  function melodyFor(chords, { role = "verse", register = [60, 72], rng = Math.random } = {}) {
    const rows = MELODY_ROWS.filter((m) => m >= register[0] && m <= register[1]);
    const tonesOf = (name) => rows.filter((m) => CHORDS[name].pcs.includes(pc(m)));
    const pick = (arr) => arr[Math.floor(rng() * arr.length) % arr.length];
    const nearest = (arr, target) => arr.reduce((best, m) => Math.abs(m - target) < Math.abs(best - target) ? m : best, arr[0]);
    const motifs = role === "chorus" ? [[0, 1, 2, 4, 6], [0, 2, 3, 4, 6], [0, 1, 3, 4, 5], [0, 2, 4, 5, 6]] : role === "bridge" ? [[0, 4]] : [[0, 2, 3], [0, 3, 4], [1, 2, 4], [0, 2, 5]];
    const motif = pick(motifs);
    const moves = motif.map(() => pick([-2, -1, 1, 1, 2, 0]));
    const notes = [];
    let prev = rows[Math.floor(rows.length / 2)];
    chords.forEach((name, b) => {
      if (!name) return;
      const tones = tonesOf(name);
      if (!tones.length) return;
      const last = b === chords.length - 1;
      const steps2 = last && role !== "bridge" ? motif.slice(0, Math.max(1, motif.length - 2)) : motif;
      steps2.forEach((step, i) => {
        const scaleIdx = rows.indexOf(nearest(rows, prev));
        const target = rows[Math.max(0, Math.min(rows.length - 1, scaleIdx + moves[i]))];
        const strong = step === 0 || step === 4 || i === steps2.length - 1;
        const midi = strong ? nearest(tones, target) : target;
        const next = steps2[i + 1] === void 0 ? 8 : steps2[i + 1];
        const room = next - step;
        const len = role === "bridge" ? 4 : Math.max(1, Math.min(i === steps2.length - 1 ? 2 : 1, room));
        notes.push([b * 8 + step + 1, midi, len]);
        prev = midi;
      });
    });
    return notes;
  }
  function sectionPatternSpec(mood, role, rng) {
    const m = MOODS[mood];
    let chords = role === "bridge" ? m.bridge.slice() : m.prog.slice();
    if (role === "outro") chords = [m.prog[0], m.prog[1], m.prog[2], m.home];
    const spec = { bars: BARS, lanes: drumsFor(m.feel, role, BARS), chords, bassGrid: SIXTEENTH, melodyGrid: EIGHTH };
    spec.bass = bassFor(chords, m.bass, role);
    if (role === "verse") spec.melody = melodyFor(chords, { role, register: m.register.verse, rng });
    else if (role === "chorus") spec.melody = melodyFor(chords, { role, register: m.register.chorus, rng });
    else if (role === "bridge") spec.melody = melodyFor(chords, { role, register: m.register.verse, rng });
    return spec;
  }
  function generateSong({ mood = "sunny", form = "short", random = defaultRandom, existingNames = [] } = {}) {
    if (!MOODS[mood]) throw new Error(`unknown mood ${mood}`);
    if (!FORMS[form]) throw new Error(`unknown form ${form}`);
    const rng = rngFrom(random);
    const m = MOODS[mood];
    const roles = [...new Set(FORMS[form].order)];
    const patterns = Object.fromEntries(roles.map((role) => [role, sectionPatternSpec(mood, role, rng)]));
    const spec = {
      tempo: m.tempo,
      swing: m.swing,
      sounds: m.sounds,
      patterns,
      main: "chorus",
      sections: FORMS[form].order.map((role) => [role, 1, role])
    };
    const c = buildCreation(spec, { random, existingNames, origin: { kind: "free" } });
    return { ...c, ext: { studio: { v: 1, mood, form } } };
  }
  function bars4(p) {
    return p.meter.num === 4 && p.meter.den === 4;
  }
  function chordsOf(p) {
    const bt = barTicks(p.meter);
    const out = [];
    for (let b = 0; b < p.bars; b++) {
      const inBar = p.events.filter((e) => e.track === "harmony" && e.on === b * bt).map((e) => e.midi);
      const pcs = [...new Set(inBar.map(pc))].sort((a, z) => a - z);
      const name = Object.keys(CHORDS).find((n) => [...CHORDS[n].pcs].sort((a, z) => a - z).join() === pcs.join()) || null;
      out.push(name);
    }
    return out;
  }
  function fillProgression(c, pid, chords) {
    return withPattern(c, pid, (p) => {
      const bt = barTicks(p.meter);
      const rest = p.events.filter((e) => e.track !== "harmony");
      const add = [];
      for (let b = 0; b < p.bars; b++) {
        const name = chords[b % chords.length];
        for (const midi of CHORDS[name].voicing) add.push({ track: "harmony", on: b * bt, gate: bt, vel: 90, midi });
      }
      if (rest.length + add.length > LIMITS.maxEventsPerPattern) return p;
      return { ...p, events: [...rest, ...add] };
    });
  }
  function writeBassFromChords(c, pid, style = "pop") {
    return withPattern(c, pid, (p) => {
      if (!bars4(p)) return p;
      const chords = chordsOf(p);
      if (!chords.some(Boolean)) return p;
      const rest = p.events.filter((e) => e.track !== "bass");
      const add = bassFor(chords, style, "verse").map(([s2, midi, len]) => ({ track: "bass", on: (s2 - 1) * SIXTEENTH, gate: len * SIXTEENTH, vel: 100, midi })).filter((e) => BASS_CHOICES.includes(e.midi));
      return { ...p, events: [...rest, ...add] };
    });
  }
  function suggestMelody(c, pid, { role = "verse", random = defaultRandom } = {}) {
    return withPattern(c, pid, (p) => {
      if (!bars4(p)) return p;
      const chords = chordsOf(p);
      if (!chords.some(Boolean)) return p;
      const register = role === "chorus" ? [67, 79] : [60, 72];
      const notes = melodyFor(chords, { role: role === "chorus" ? "chorus" : role === "bridge" ? "bridge" : "verse", register, rng: rngFrom(random) });
      const rest = p.events.filter((e) => e.track !== "melody");
      const add = notes.map(([s2, midi, len]) => ({ track: "melody", on: (s2 - 1) * EIGHTH, gate: len * EIGHTH, vel: 100, midi }));
      return { ...p, events: [...rest, ...add] };
    });
  }
  var BARS, FEELS, MOODS, MOOD_IDS, FORMS, FORM_IDS, PROGRESSIONS, pc, FIFTH, BASS_RHYTHMS, isStudioSong, songPatternIds;
  var init_songgen = __esm({
    "js/studio/songgen.js"() {
      init_build();
      init_music();
      init_ids();
      init_model();
      init_music();
      init_constants();
      init_limits();
      BARS = 4;
      FEELS = Object.freeze({
        laidback: {
          verse: { kick: [1, 8, 11], snare: [5, 13], hatC: [1, 3, 5, 7, 9, 11, 13, 15] },
          chorus: { kick: [1, 4, 8, 11], snare: [5, 13], clap: [13], hatC: [1, 3, 5, 7, 9, 11, 13, 15], hatO: [15], perc: [3, 7, 11, 15] }
        },
        four: {
          verse: { kick: [1, 5, 9, 13], snare: [5, 13], hatO: [3, 7, 11, 15] },
          chorus: { kick: [1, 5, 9, 13], snare: [5, 13], clap: [5, 13], hatC: [1, 2, 4, 5, 6, 8, 9, 10, 12, 13, 14, 16], hatO: [3, 7, 11, 15], perc: [3, 11] }
        },
        pop: {
          verse: { kick: [1, 9, 11], snare: [5, 13], hatC: [1, 3, 5, 7, 9, 11, 13, 15] },
          chorus: { kick: [1, 7, 9, 11], snare: [5, 13], clap: [5, 13], hatC: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], hatO: [16] }
        },
        halftime: {
          verse: { kick: [1, 4], snare: [9], hatC: [1, 3, 5, 7, 9, 11, 13, 15] },
          chorus: { kick: [1, 4, 11], snare: [9], clap: [9], hatC: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16], hatO: [7, 15] }
        }
      });
      MOODS = Object.freeze({
        chill: {
          label: "Chill",
          blurb: "Laid-back drums, a soft pad and a plucky tune.",
          tempo: 84,
          swing: 56,
          prog: ["Am", "F", "C", "G"],
          bridge: ["F", "G", "C", "C"],
          home: "C",
          feel: "laidback",
          sounds: { bass: "dtb.sub.v1", melody: "dtb.pluck.v1", harmony: "dtb.pad.v1", perc: "dtb.shaker.v1" },
          bass: "laidback",
          register: { verse: [60, 72], chorus: [67, 79] }
        },
        bouncy: {
          label: "Bouncy",
          blurb: "Four-on-the-floor kick, offbeat hats and a bright square lead.",
          tempo: 112,
          swing: 50,
          prog: ["C", "G", "Am", "F"],
          bridge: ["Am", "F", "G", "G"],
          home: "C",
          feel: "four",
          sounds: { bass: "dtb.bass.v1", melody: "dtb.square.v1", harmony: "dtb.keys.v1", perc: "dtb.cowbell.v1" },
          bass: "offbeat",
          register: { verse: [64, 76], chorus: [67, 81] }
        },
        sunny: {
          label: "Sunny",
          blurb: "A classic pop groove with keys and a soft lead.",
          tempo: 100,
          swing: 52,
          prog: ["C", "Am", "F", "G"],
          bridge: ["F", "G", "Am", "G"],
          home: "C",
          feel: "pop",
          sounds: { bass: "dtb.bass.v1", melody: "dtb.lead.v1", harmony: "dtb.keys.v1", perc: "dtb.clave.v1" },
          bass: "pop",
          register: { verse: [62, 74], chorus: [67, 79] }
        },
        dreamy: {
          label: "Dreamy",
          blurb: "Slow half-time drums under a wide, floating pad.",
          tempo: 76,
          swing: 50,
          prog: ["Am", "G", "F", "G"],
          bridge: ["F", "C", "G", "G"],
          home: "Am",
          feel: "halftime",
          sounds: { bass: "dtb.sub.v1", melody: "dtb.lead.v1", harmony: "dtb.pad.v1", perc: "dtb.shaker.v1" },
          bass: "long",
          register: { verse: [60, 72], chorus: [64, 76] }
        }
      });
      MOOD_IDS = Object.freeze(Object.keys(MOODS));
      FORMS = Object.freeze({
        short: { label: "Short song", blurb: "Intro, verse, chorus, outro (16 bars).", order: ["intro", "verse", "chorus", "outro"] },
        full: { label: "Full song", blurb: "Intro, verse, chorus, verse, chorus, bridge, chorus, outro (32 bars).", order: ["intro", "verse", "chorus", "verse", "chorus", "bridge", "chorus", "outro"] }
      });
      FORM_IDS = Object.freeze(Object.keys(FORMS));
      PROGRESSIONS = Object.freeze([
        { id: "pop", label: "C \u2013 G \u2013 Am \u2013 F", chords: ["C", "G", "Am", "F"] },
        { id: "fifties", label: "C \u2013 Am \u2013 F \u2013 G", chords: ["C", "Am", "F", "G"] },
        { id: "minor", label: "Am \u2013 F \u2013 C \u2013 G", chords: ["Am", "F", "C", "G"] },
        { id: "lift", label: "F \u2013 G \u2013 C \u2013 Am", chords: ["F", "G", "C", "Am"] },
        { id: "float", label: "Am \u2013 G \u2013 F \u2013 G", chords: ["Am", "G", "F", "G"] },
        { id: "home", label: "C \u2013 F \u2013 C \u2013 G", chords: ["C", "F", "C", "G"] }
      ]);
      pc = (m) => (m % 12 + 12) % 12;
      FIFTH = { C: 43, F: 48, G: 38, Am: 40 };
      BASS_RHYTHMS = Object.freeze({
        laidback: { verse: [[1, "root", 6], [11, "root", 4]], chorus: [[1, "root", 6], [8, "root", 2], [11, "fifth", 4]] },
        offbeat: { verse: [[3, "root", 2], [7, "root", 2], [11, "root", 2], [15, "root", 2]], chorus: [[1, "root", 2], [3, "root", 2], [7, "root", 2], [11, "fifth", 2], [15, "root", 2]] },
        pop: { verse: [[1, "root", 4], [9, "root", 4]], chorus: [[1, "root", 3], [4, "root", 3], [9, "fifth", 3], [12, "root", 3]] },
        long: { verse: [[1, "root", 16]], chorus: [[1, "root", 8], [9, "fifth", 8]] }
      });
      isStudioSong = (c) => !!(c && c.ext && c.ext.studio && typeof c.ext.studio === "object");
      songPatternIds = (c) => c.sections.length ? [...new Set(c.sections.map((s2) => s2.pattern))] : [c.main];
    }
  });

  // js/studio/sessions.js
  var sessions_exports = {};
  __export(sessions_exports, {
    SESSIONS: () => SESSIONS,
    SESSION_IDS: () => SESSION_IDS,
    checkAll: () => checkAll,
    checkSession: () => checkSession,
    cleanSessionMet: () => cleanSessionMet,
    newlyMet: () => newlyMet,
    songSeconds: () => songSeconds
  });
  function songSeconds(c) {
    if (!c.sections.length) return 0;
    return arrangementTicks(c) * secPerTick(c.tempo);
  }
  function checkSession(id, c) {
    const s2 = SESSIONS.find((x) => x.id === id);
    return !!(s2 && c && s2.check(c));
  }
  function checkAll(c) {
    return Object.fromEntries(SESSIONS.map((s2) => [s2.id, !!(c && s2.check(c))]));
  }
  function cleanSessionMet(met) {
    const set2 = new Set(Array.isArray(met) ? met.filter((x) => typeof x === "string") : []);
    return SESSION_IDS.filter((id) => set2.has(id));
  }
  function newlyMet(before, after, met = []) {
    const done = new Set(met);
    return SESSION_IDS.filter((id) => after[id] && !before[id] && !done.has(id));
  }
  var used2, SESSIONS, SESSION_IDS;
  var init_sessions = __esm({
    "js/studio/sessions.js"() {
      init_model();
      init_music();
      init_timeline();
      used2 = (c) => (c.sections.length ? [...new Set(c.sections.map((s2) => s2.pattern))] : [c.main]).map((id) => getPattern(c, id)).filter(Boolean);
      SESSIONS = Object.freeze([
        {
          id: "wide",
          title: "Wide mix",
          ask: "Pan one part at least 30% left and another at least 30% right.",
          knobs: "You have two speakers. Give each one something to do.",
          check: (c) => c.tracks.some((t) => !t.mute && t.pan <= -0.3) && c.tracks.some((t) => !t.mute && t.pan >= 0.3)
        },
        {
          id: "fill",
          title: "Drum fill",
          ask: "In the last bar of a pattern your song uses, put snare or clap hits on at least 4 different steps in the second half of the bar.",
          knobs: "A fill is a drum signal: something new is coming.",
          check: (c) => used2(c).some((p) => {
            const bt = barTicks(p.meter);
            const start2 = (p.bars - 1) * bt;
            const ons = new Set(p.events.filter((e) => (e.track === "snare" || e.track === "clap") && e.on >= start2 + bt / 2 && e.on < start2 + bt).map((e) => e.on));
            return ons.size >= 4;
          })
        },
        {
          id: "walk",
          title: "Walking bass",
          ask: "Give one bar of bass at least 3 different notes.",
          knobs: "Bass can move, not just sit on the root. Take it for a walk.",
          check: (c) => used2(c).some((p) => {
            const bt = barTicks(p.meter);
            for (let b = 0; b < p.bars; b++) {
              const pitches = new Set(p.events.filter((e) => e.track === "bass" && e.on >= b * bt && e.on < (b + 1) * bt).map((e) => e.midi));
              if (pitches.size >= 3) return true;
            }
            return false;
          })
        },
        {
          id: "break",
          title: "Drop it out",
          ask: "Add a Break section whose pattern has no kick drum (but still plays something).",
          knobs: "Take the kick away for a moment. When it comes back, it hits harder.",
          check: (c) => c.sections.some((s2) => {
            if (s2.role !== "break") return false;
            const p = getPattern(c, s2.pattern);
            return !!p && p.events.length > 0 && !p.events.some((e) => e.track === "kick");
          })
        },
        {
          id: "finish",
          title: "Big finish",
          ask: "Make the last chorus play twice in a row.",
          knobs: "Say the best part one more time before you leave.",
          check: (c) => {
            let i = -1;
            c.sections.forEach((s2, k) => {
              if (s2.role === "chorus") i = k;
            });
            if (i < 0) return false;
            return c.sections[i].repeats >= 2 || i > 0 && c.sections[i - 1].role === "chorus";
          }
        },
        {
          id: "lead",
          title: "Lead up front",
          ask: "Set the melody level at least 25 points above the harmony level, with the melody unmuted.",
          knobs: "The tune is the part people sing back. Let it sit on top.",
          check: (c) => {
            const mel = getTrack(c, "melody");
            const har = getTrack(c, "harmony");
            const hasMelody = used2(c).some((p) => p.events.some((e) => e.track === "melody"));
            return hasMelody && !mel.mute && Math.round(mel.level * 100) - Math.round(har.level * 100) >= 25;
          }
        },
        {
          id: "swing",
          title: "Find the swing",
          ask: "Set swing to 60% or more, with some notes on the in-between sixteenths for it to move.",
          knobs: "Swing delays every second sixteenth a little. Same notes, looser feel.",
          check: (c) => c.swing >= 60 && used2(c).some((p) => p.events.some((e) => isSwungTick(e.on)))
        },
        {
          id: "radio",
          title: "Radio length",
          ask: "Make the whole song at least 2 minutes long (add sections or repeats, or slow it down).",
          knobs: "Two minutes. Plenty of time to say something.",
          check: (c) => songSeconds(c) >= 120
        }
      ]);
      SESSION_IDS = Object.freeze(SESSIONS.map((s2) => s2.id));
    }
  });

  // js/studio/main.js
  init_app();

  // js/ui/dom.js
  function h(tag, props, ...children) {
    const el = document.createElement(tag);
    if (props) {
      for (const [k, v] of Object.entries(props)) {
        if (v === void 0 || v === null || v === false) continue;
        if (k === "class") el.className = Array.isArray(v) ? v.filter(Boolean).join(" ") : v;
        else if (k === "text") el.textContent = v;
        else if (k === "on") for (const [ev, fn] of Object.entries(v)) el.addEventListener(ev, fn);
        else if (k === "dataset") for (const [dk, dv] of Object.entries(v)) el.dataset[dk] = dv;
        else if (k === "style") for (const [sk, sv] of Object.entries(v)) el.style.setProperty(sk, sv);
        else if (k === "key") el.dataset.key = v;
        else if (k === "ref") v(el);
        else if (k === "value") el.value = v;
        else if (k === "checked") el.checked = !!v;
        else if (k === "disabled") el.disabled = !!v;
        else if (k === "selected") el.selected = !!v;
        else if (v === true) el.setAttribute(k, "");
        else el.setAttribute(k, String(v));
      }
    }
    append(el, children);
    return el;
  }
  function append(el, children) {
    for (const c of children) {
      if (c === null || c === void 0 || c === false) continue;
      if (Array.isArray(c)) append(el, c);
      else if (c instanceof Node) el.appendChild(c);
      else el.appendChild(document.createTextNode(String(c)));
    }
  }
  function fill(el, ...children) {
    el.replaceChildren(...children.filter((c) => c !== null && c !== void 0 && c !== false));
    return el;
  }
  function keepFocusIn(root) {
    const back = (e) => {
      const from = e.target && e.target.closest ? e.target.closest("[data-key]") : null;
      if (!from || from.isConnected || document.activeElement && document.activeElement !== document.body) return;
      const el = root.querySelector(`[data-key="${CSS.escape(from.dataset.key)}"]`);
      if (el && !el.disabled) el.focus({ preventScroll: true });
    };
    root.addEventListener("click", back);
    root.addEventListener("change", back);
  }
  var liveRegion = null;
  var pending = [];
  function announce(msg) {
    if (!liveRegion) liveRegion = document.getElementById("announcer");
    if (!liveRegion) return;
    pending.push(msg);
    if (pending.length > 1) return;
    liveRegion.textContent = "";
    setTimeout(() => {
      liveRegion.textContent = pending.join(" ");
      pending = [];
    }, 30);
  }
  function button(label, onClick, props = {}) {
    return h("button", { type: "button", ...props, on: { click: onClick, ...props.on || {} } }, label);
  }
  function icon(name) {
    const glyph = { play: "\u25B6", stop: "\u25A0", pause: "\u275A\u275A", undo: "\u21B6", check: "\u2713", lock: "\u{1F512}", star: "\u2605", starEmpty: "\u2606", hint: "?", speak: "\u{1F50A}", back: "\u2190" }[name] || "";
    return h("span", { class: "icon", "aria-hidden": "true" }, glyph);
  }
  function downloadText(filename, text) {
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    downloadBlob(filename, blob);
  }
  function downloadBlob(filename, blob) {
    const url = URL.createObjectURL(blob);
    const a = h("a", { href: url, download: filename, class: "visually-hidden" }, "download");
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(url);
      a.remove();
    }, 1e3);
  }
  function toast(message) {
    let host = document.getElementById("toasts");
    if (!host) {
      host = h("div", { id: "toasts", class: "toasts", "aria-hidden": "true" });
      document.body.append(host);
    }
    const t = h("div", { class: "toast" }, message);
    host.append(t);
    setTimeout(() => t.classList.add("out"), 1800);
    setTimeout(() => t.remove(), 2300);
  }
  function keepClearOf(header) {
    const set2 = () => {
      const stays = getComputedStyle(header).position === "sticky";
      document.documentElement.style.scrollPaddingTop = stays ? `${header.offsetHeight + 8}px` : "";
    };
    if (window.ResizeObserver) new ResizeObserver(set2).observe(header);
    window.addEventListener("resize", set2);
    set2();
  }

  // js/ui/navtoggle.js
  function navToggle(header, nav) {
    nav.id = nav.id || "main-nav";
    const btn = h("button", { type: "button", class: "btn nav-toggle", "aria-expanded": "false", "aria-controls": nav.id, "data-action": "menu" }, "\u2630 Menu");
    const set2 = (open) => {
      header.classList.toggle("nav-open", open);
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      btn.textContent = open ? "\u2715 Close" : "\u2630 Menu";
    };
    btn.addEventListener("click", () => set2(!header.classList.contains("nav-open")));
    nav.addEventListener("click", (e) => {
      if (e.target.closest("a")) set2(false);
    });
    header.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && header.classList.contains("nav-open")) {
        set2(false);
        btn.focus();
      }
    });
    window.addEventListener("hashchange", () => set2(false));
    return btn;
  }

  // js/ui/shell.js
  init_app();

  // js/ui/leave.js
  init_app();

  // js/ui/guard.js
  var GRACE_MS = 300;
  var openedAt = 0;
  var lastDown = -Infinity;
  function installPointerGuard(root = document) {
    root.addEventListener("pointerdown", (e) => {
      lastDown = e.timeStamp;
    }, true);
    root.addEventListener("click", (e) => {
      if (e.detail === 0) return;
      const stale = lastDown < openedAt;
      const early = e.target instanceof Element && e.target.closest("[data-answer]") && lastDown - openedAt < GRACE_MS && lastDown >= openedAt;
      if (stale || early) {
        e.stopPropagation();
        e.preventDefault();
      }
    }, true);
  }
  function markPanelOpened() {
    openedAt = performance.now();
  }

  // js/ui/dialogs.js
  function fallbackDialog(dlg) {
    dlg.open = false;
    dlg.returnValue = "";
    dlg.setAttribute("role", "dialog");
    dlg.setAttribute("aria-modal", "true");
    dlg.showModal = () => {
      dlg.open = true;
      dlg.setAttribute("open", "");
      dlg.classList.add("dialog-fallback");
    };
    dlg.close = (value) => {
      if (!dlg.open) return;
      dlg.open = false;
      dlg.removeAttribute("open");
      if (value !== void 0) dlg.returnValue = String(value);
      dlg.dispatchEvent(new Event("close"));
    };
    dlg.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        dlg.close("");
      }
    });
  }
  function openDialog({ title, body, actions, labelledBy, onClose, className }) {
    const opener = document.activeElement;
    const titleId = labelledBy || `dlg-${Math.random().toString(36).slice(2)}`;
    const dlg = h("dialog", { class: ["dialog", className], "aria-labelledby": titleId });
    if (typeof dlg.showModal !== "function") fallbackDialog(dlg);
    const close = (value) => {
      if (dlg.open) dlg.close(value === void 0 ? "" : String(value));
    };
    const content = h(
      "div",
      { class: "dialog-body" },
      h("h2", { id: titleId, tabindex: "-1" }, title),
      ...Array.isArray(body) ? body : [body],
      h("div", { class: "dialog-actions" }, ...actions ? actions(close) : [h("button", { type: "button", class: "btn", on: { click: () => close("ok") } }, "Close")])
    );
    dlg.append(content);
    dlg.addEventListener("close", () => {
      dlg.remove();
      if (onClose) onClose(dlg.returnValue);
      if (opener && opener.isConnected && typeof opener.focus === "function") opener.focus();
    });
    document.body.append(dlg);
    markPanelOpened();
    dlg.showModal();
    const first = dlg.querySelector("[autofocus]") || dlg.querySelector("button, [href], input, select, textarea");
    if (first) first.focus();
    return { dlg, close };
  }
  function confirmDialog({ title, body, confirmLabel = "OK", cancelLabel = "Cancel", danger = false }) {
    return new Promise((resolve2) => {
      let result = false;
      openDialog({
        title,
        body: typeof body === "string" ? h("p", null, body) : body,
        actions: (close) => [
          h("button", { type: "button", class: "btn", autofocus: true, on: { click: () => {
            result = false;
            close("cancel");
          } } }, cancelLabel),
          h("button", { type: "button", class: ["btn", danger ? "danger" : "primary"], "data-confirm": "yes", on: { click: () => {
            result = true;
            close("ok");
          } } }, confirmLabel)
        ],
        onClose: () => resolve2(result)
      });
    });
  }

  // js/ui/leave.js
  var wait = (ms) => new Promise((r) => setTimeout(r, ms));
  async function flushBeforeLeave() {
    for (let i = 0; i < 6 && isDirty(); i++) {
      const st = app.save.status;
      if (app.mode !== "writer" || app.hold || st === "unknown" || st === "conflict") break;
      const r = await saveNow();
      if (r === null && isDirty()) await wait(250);
    }
    return !isDirty();
  }
  async function leaveTo(href) {
    if (!isDirty()) {
      location.href = href;
      return true;
    }
    const ok = await flushBeforeLeave();
    if (!ok) {
      const go = await confirmDialog({
        title: "Leave without saving?",
        body: h("p", null, "Your latest changes are not saved on this device yet. The other page reloads the app, so leaving now would lose them. Stay here to export or fix saving first."),
        confirmLabel: "Leave anyway",
        cancelLabel: "Stay here",
        danger: true
      });
      if (!go) return false;
    }
    location.href = href;
    return true;
  }
  function pageLink(href, label, props = {}) {
    return h("a", {
      href,
      ...props,
      "data-page-link": href,
      on: {
        click: (e) => {
          if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
          if (!isDirty()) return;
          e.preventDefault();
          leaveTo(href);
        }
      }
    }, label);
  }

  // js/ui/shell.js
  function applySettings() {
    if (!app.ws) return;
    const s2 = app.ws.settings;
    const root = document.documentElement;
    root.style.setProperty("--text-scale", String(s2.textSize / 100));
    root.dataset.motion = s2.reducedMotion === "system" ? matchMedia("(prefers-reduced-motion: reduce)").matches ? "reduce" : "full" : s2.reducedMotion === "on" ? "reduce" : "full";
    root.dataset.hand = s2.leftHanded ? "left" : "right";
  }
  function saveStatusText() {
    if (app.mode === "read-only") return { cls: "warn", text: "Read-only: open in another tab \u2014 not saving here" };
    if (app.mode === "memory") return { cls: "warn", text: "Not saving \u2014 changes are lost on reload unless exported" };
    if (app.mode === "starting") return { cls: "", text: "Starting\u2026" };
    if (app.hold) return { cls: "warn", text: "Saving paused: damaged data needs a decision" };
    switch (app.save.status) {
      case "saving":
        return { cls: "", text: "Saving\u2026" };
      case "dirty":
        return { cls: "", text: "Saving soon\u2026" };
      case "saved":
        return isDirty() ? { cls: "", text: "Saving soon\u2026" } : { cls: "ok", text: "Saved on this device" };
      case "not-written":
        return { cls: "warn", text: app.save.reason === "quota" ? "Not saved: browser storage is full" : "Not saved" };
      case "unknown":
        return { cls: "warn", text: "Save status unknown" };
      case "conflict":
        return { cls: "warn", text: "Save needs a decision" };
      case "idle":
        return isDirty() ? { cls: "", text: "Saving soon\u2026" } : { cls: "", text: "Nothing to save yet" };
      default:
        return { cls: "", text: "" };
    }
  }

  // js/studio/shell.js
  init_app();

  // js/ui/art.js
  var NS = "http://www.w3.org/2000/svg";
  function svg(viewBox, children, attrs = {}) {
    const el = document.createElementNS(NS, "svg");
    el.setAttribute("viewBox", viewBox);
    el.setAttribute("aria-hidden", "true");
    el.setAttribute("focusable", "false");
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
    for (const c of children) if (c) el.append(c);
    return el;
  }
  function s(tag, attrs = {}, ...children) {
    const el = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === "class") el.setAttribute("class", Array.isArray(v) ? v.filter(Boolean).join(" ") : v);
      else el.setAttribute(k, String(v));
    }
    for (const c of children) if (c) el.append(c);
    return el;
  }
  function pennyArt(size = 64) {
    return svg("0 0 64 64", [
      s("circle", { cx: 32, cy: 32, r: 31, fill: "#2a2147", stroke: "var(--accent)", "stroke-width": 2 }),
      s("path", { d: "M14 52c3-9 10-13 18-13s15 4 18 13", fill: "#4fd1c5" }),
      s("circle", { cx: 32, cy: 28, r: 12, fill: "#c98a5e" }),
      s("path", { d: "M19 23c1-8 7-12 13-12s12 4 13 12z", fill: "#ff8a3d" }),
      s("rect", { x: 30, y: 19, width: 20, height: 4, rx: 2, fill: "#ff8a3d" }),
      s("path", { d: "M17 28a15 15 0 0 1 30 0", fill: "none", stroke: "#1a1022", "stroke-width": 3 }),
      s("rect", { x: 14, y: 25, width: 6, height: 10, rx: 3, fill: "#ffd166" }),
      s("rect", { x: 44, y: 25, width: 6, height: 10, rx: 3, fill: "#ffd166" }),
      s("circle", { cx: 28, cy: 28, r: 1.6, fill: "#1a1022" }),
      s("circle", { cx: 36, cy: 28, r: 1.6, fill: "#1a1022" }),
      s("path", { d: "M28 33c2 2 6 2 8 0", fill: "none", stroke: "#1a1022", "stroke-width": 1.6, "stroke-linecap": "round" })
    ], { width: size, height: size, class: "art-penny" });
  }
  function knobsArt(size = 64) {
    return svg("0 0 64 64", [
      s("circle", { cx: 32, cy: 32, r: 31, fill: "#16243a", stroke: "var(--accent-2)", "stroke-width": 2 }),
      s("path", { d: "M32 9v6", stroke: "#9fb3c8", "stroke-width": 2.5, "stroke-linecap": "round" }),
      s("circle", { cx: 32, cy: 8, r: 3.2, fill: "#ffb347", class: "knobs-light" }),
      s("rect", { x: 12, y: 15, width: 40, height: 32, rx: 9, fill: "#7f95ad", stroke: "#c9d6e3", "stroke-width": 1.5 }),
      s("rect", { x: 8, y: 25, width: 5, height: 12, rx: 2.5, fill: "#5d7189" }),
      s("rect", { x: 51, y: 25, width: 5, height: 12, rx: 2.5, fill: "#5d7189" }),
      s("circle", { cx: 23, cy: 28, r: 6.5, fill: "#1b2738", stroke: "#e8eef5", "stroke-width": 1.5 }),
      s("circle", { cx: 41, cy: 28, r: 6.5, fill: "#1b2738", stroke: "#e8eef5", "stroke-width": 1.5 }),
      s("path", { d: "M23 28l-3-4M41 28l3-4", stroke: "#5ad1e6", "stroke-width": 2, "stroke-linecap": "round" }),
      ...[0, 1, 2, 3, 4].map((i) => s("rect", { x: 21 + i * 4.6, y: 38, width: 3.4, height: 4, rx: 1, fill: i < 3 ? "#7ee08a" : i < 4 ? "#ffd166" : "#ff6b7d" })),
      s("path", { d: "M18 56c2-6 8-9 14-9s12 3 14 9", fill: "#5d7189" })
    ], { width: size, height: size, class: "art-knobs" });
  }
  var face = (cx, cy, skin) => [
    s("circle", { cx, cy, r: 12, fill: skin }),
    s("circle", { cx: cx - 4, cy, r: 1.6, fill: "#1a1022" }),
    s("circle", { cx: cx + 4, cy, r: 1.6, fill: "#1a1022" }),
    s("path", { d: `M${cx - 4} ${cy + 5}c2 2 6 2 8 0`, fill: "none", stroke: "#1a1022", "stroke-width": 1.6, "stroke-linecap": "round" })
  ];
  var badge = (ring) => s("circle", { cx: 32, cy: 32, r: 31, fill: "#2a2147", stroke: ring, "stroke-width": 2 });
  var PORTRAITS = {
    penny: (size) => pennyArt(size),
    knobs: (size) => knobsArt(size),
    mae: () => [
      // rooftop singer: curly hair puff, note hair clip, scarf
      badge("var(--melody)"),
      s("path", { d: "M14 54c3-9 10-13 18-13s15 4 18 13", fill: "#ff6fae" }),
      s("circle", { cx: 32, cy: 20, r: 11, fill: "#2b1a12" }),
      s("circle", { cx: 22, cy: 25, r: 7, fill: "#2b1a12" }),
      s("circle", { cx: 42, cy: 25, r: 7, fill: "#2b1a12" }),
      ...face(32, 29, "#8d5524"),
      s("path", { d: "M44 14v6a2 2 0 1 1-1.5-2", fill: "none", stroke: "#ffd166", "stroke-width": 2 }),
      s("path", { d: "M23 42c6 3 12 3 18 0", fill: "none", stroke: "#7fd0ff", "stroke-width": 4, "stroke-linecap": "round" })
    ],
    dee: () => [
      // laundromat bass fan: bandana, round glasses, bubbles
      badge("var(--bass)"),
      s("path", { d: "M14 54c3-9 10-13 18-13s15 4 18 13", fill: "#b48cff" }),
      ...face(32, 29, "#f1c27d"),
      s("path", { d: "M19 25c1-9 7-13 13-13s12 4 13 13z", fill: "#4fd1c5" }),
      s("path", { d: "M44 22l6 3-5 2", fill: "#4fd1c5" }),
      s("circle", { cx: 28, cy: 29, r: 3.6, fill: "none", stroke: "#1a1022", "stroke-width": 1.4 }),
      s("circle", { cx: 36, cy: 29, r: 3.6, fill: "none", stroke: "#1a1022", "stroke-width": 1.4 }),
      s("circle", { cx: 50, cy: 14, r: 3, fill: "none", stroke: "#cfe9ff", "stroke-width": 1.2 }),
      s("circle", { cx: 55, cy: 22, r: 2, fill: "none", stroke: "#cfe9ff", "stroke-width": 1.2 })
    ],
    ruth: () => [
      // train conductor: peaked cap with badge, whistle
      badge("var(--perc)"),
      s("path", { d: "M14 54c3-9 10-13 18-13s15 4 18 13", fill: "#2f4a7a" }),
      s("circle", { cx: 32, cy: 29, r: 13, fill: "#d9d9d9" }),
      ...face(32, 30, "#e0ac69"),
      s("rect", { x: 19, y: 14, width: 26, height: 9, rx: 3, fill: "#2f4a7a" }),
      s("rect", { x: 16, y: 21, width: 32, height: 3.5, rx: 1.5, fill: "#1c2f52" }),
      s("circle", { cx: 32, cy: 18, r: 2.4, fill: "#ffd166" }),
      s("path", { d: "M38 44l6 4", stroke: "#ffd166", "stroke-width": 2.5, "stroke-linecap": "round" })
    ],
    lina: () => [
      // Havana stop guide: wavy hair, scarf, clave sticks pin
      badge("var(--perc)"),
      s("path", { d: "M14 54c3-9 10-13 18-13s15 4 18 13", fill: "#2a9d8f" }),
      s("path", { d: "M18 34c-2-14 5-22 14-22s16 8 14 22c-2-6-4-9-7-11-4 3-10 4-16 3-2 2-4 5-5 8z", fill: "#2b1a12" }),
      ...face(32, 30, "#a86b45"),
      s("path", { d: "M24 43c5 2 11 2 16 0", fill: "none", stroke: "#ffd166", "stroke-width": 3, "stroke-linecap": "round" }),
      s("path", { d: "M40 50l6-6M43 52l6-6", stroke: "#c98a5e", "stroke-width": 2.5, "stroke-linecap": "round" })
    ],
    juno: () => [
      // Chicago stop guide: beanie, headphones round the neck
      badge("var(--clap)"),
      s("path", { d: "M14 54c3-9 10-13 18-13s15 4 18 13", fill: "#ff8a3d" }),
      ...face(32, 29, "#5c3a21"),
      s("path", { d: "M20 25c0-9 5-13 12-13s12 4 12 13z", fill: "#67b7ff" }),
      s("rect", { x: 19, y: 22, width: 26, height: 5, rx: 2, fill: "#3d7fd1" }),
      s("circle", { cx: 32, cy: 11, r: 2.6, fill: "#3d7fd1" }),
      s("path", { d: "M21 44a11 6 0 0 0 22 0", fill: "none", stroke: "#1a1022", "stroke-width": 3 }),
      s("rect", { x: 18, y: 41, width: 6, height: 7, rx: 2.5, fill: "#ffd166" }),
      s("rect", { x: 40, y: 41, width: 6, height: 7, rx: 2.5, fill: "#ffd166" })
    ],
    pip: () => [
      // stage manager: headset and clipboard
      badge("var(--harmony)"),
      s("path", { d: "M14 54c3-9 10-13 18-13s15 4 18 13", fill: "#3a3a4f" }),
      s("path", { d: "M20 27c0-10 6-14 12-14s12 4 12 14c-3-4-7-6-12-6s-9 2-12 6z", fill: "#c0392b" }),
      ...face(32, 30, "#ffdbac"),
      s("path", { d: "M19 29a13 13 0 0 1 26 0", fill: "none", stroke: "#1a1022", "stroke-width": 2.5 }),
      s("rect", { x: 16, y: 27, width: 5, height: 8, rx: 2, fill: "#1a1022" }),
      s("path", { d: "M19 35c2 4 6 5 9 5", fill: "none", stroke: "#1a1022", "stroke-width": 1.8 }),
      s("rect", { x: 40, y: 42, width: 12, height: 15, rx: 2, fill: "#f4f1ff", stroke: "#7ee08a", "stroke-width": 1.5 }),
      s("path", { d: "M43 47h6M43 51h6", stroke: "#3a3a4f", "stroke-width": 1.4 })
    ]
  };
  var PORTRAIT_IDS = Object.freeze(Object.keys(PORTRAITS));

  // js/studio/shell.js
  var NAV = [["#/", "Studio"], ["#/new", "New song"], ["#/songs", "Songs"], ["#/sessions", "Sessions"], ["#/missions", "Missions"], ["#/ears", "Golden Ears"], ["#/data", "Save codes"], ["#/settings", "Settings"]];
  function logo() {
    return svg("0 0 32 32", [
      s("rect", { x: 2, y: 2, width: 28, height: 28, rx: 7, fill: "var(--panel-2)", stroke: "var(--accent)", "stroke-width": 2 }),
      s("path", { d: "M10 8v16M16 8v16M22 8v16", stroke: "var(--muted)", "stroke-width": 1.5, "stroke-linecap": "round" }),
      s("rect", { x: 7, y: 17, width: 6, height: 4, rx: 1.2, fill: "var(--accent)" }),
      s("rect", { x: 13, y: 10, width: 6, height: 4, rx: 1.2, fill: "var(--accent-2)" }),
      s("rect", { x: 19, y: 14, width: 6, height: 4, rx: 1.2, fill: "var(--accent)" })
    ], { width: 28, height: 28 });
  }
  function buildStudioShell(root) {
    const status = h("div", { class: "save-status", id: "save-status", role: "status", "aria-live": "polite", "data-save": "" });
    const actions = h("span", { class: "save-actions" });
    const header = h(
      "header",
      { class: "app-header" },
      h("a", { class: "skip", href: "#main", on: { click: (e) => {
        e.preventDefault();
        main.focus();
        main.scrollIntoView();
      } } }, "Skip to content"),
      h("a", { class: "brand", href: "#/", "aria-label": "The Studio \u2014 home" }, logo(), h("span", null, "The Studio")),
      h(
        "nav",
        { class: "main-nav", "aria-label": "Main" },
        NAV.map(([href, label]) => h("a", { href, "data-nav": href }, label)),
        pageLink("index.html", "\u2190 Drop the Beat", { class: "cross-link", "data-cross": "dtb" })
      ),
      h("div", { class: "status-wrap" }, status, actions)
    );
    const nav = header.querySelector(".main-nav");
    header.insertBefore(navToggle(header, nav), nav);
    const main = h("main", { id: "main", tabindex: "-1" });
    const footer = h(
      "footer",
      { class: "app-footer" },
      pageLink("index.html#/help", "How to play"),
      " \xB7 ",
      h("a", { href: "#/privacy" }, "Privacy"),
      " \xB7 ",
      pageLink("index.html#/about", "About and sources"),
      " \xB7 ",
      h("span", { class: "small muted" }, "Local test build. The Studio has no microphone or recording features.")
    );
    root.replaceChildren(header, main, footer, h("div", { id: "announcer", class: "visually-hidden", "aria-live": "polite" }));
    keepClearOf(header);
    const render = () => {
      const st = saveStatusText();
      status.textContent = st.text;
      status.className = `save-status ${st.cls}`;
      status.dataset.save = app.mode === "writer" ? app.save.status : app.mode;
      const kids = [];
      if (app.save.status === "not-written") kids.push(button("Retry", () => retrySave(), { class: "btn tiny" }));
      if (app.save.status === "unknown") kids.push(button("Check again", () => reconcile(), { class: "btn tiny" }));
      if (app.save.status === "unknown" || app.save.status === "conflict" || app.mode !== "writer" || app.save.status === "not-written" || app.hold) kids.push(h("a", { class: "btn tiny", href: "#/data" }, "Export / fix"));
      actions.replaceChildren(...kids);
      for (const a of header.querySelectorAll("[data-nav]")) {
        const here = location.hash || "#/";
        const on = a.dataset.nav === "#/" ? here === "#/" || here === "#" : here.startsWith(a.dataset.nav) || a.dataset.nav === "#/songs" && here.startsWith("#/song/") || a.dataset.nav === "#/missions" && here.startsWith("#/mission/");
        if (on) a.setAttribute("aria-current", "page");
        else a.removeAttribute("aria-current");
      }
    };
    onChange(render);
    window.addEventListener("hashchange", render);
    render();
    return { main, render };
  }

  // js/studio/router.js
  init_engine();

  // js/ui/speech.js
  var CHUNK = 160;
  function chunkText(text, size = CHUNK) {
    const clean = String(text).replace(/\s+/g, " ").trim();
    if (!clean) return [];
    const sentences = clean.match(/[^.!?]+[.!?]+["”’)]*\s*|[^.!?]+$/g) || [clean];
    const out = [];
    let cur = "";
    const push = () => {
      if (cur.trim()) out.push(cur.trim());
      cur = "";
    };
    for (const s2 of sentences) {
      if ((cur + s2).length <= size) {
        cur += s2;
        continue;
      }
      push();
      if (s2.length <= size) {
        cur = s2;
        continue;
      }
      let piece = "";
      for (const word of s2.split(" ")) {
        if ((piece + " " + word).trim().length > size) {
          if (piece) out.push(piece.trim());
          let w = word;
          while (w.length > size) {
            out.push(w.slice(0, size));
            w = w.slice(size);
          }
          piece = w;
        } else piece = (piece + " " + word).trim();
      }
      cur = piece + " ";
    }
    push();
    return out;
  }
  var queue = [];
  var speaking = false;
  var listeners = /* @__PURE__ */ new Set();
  var speechSupported = () => typeof window !== "undefined" && "speechSynthesis" in window && typeof window.SpeechSynthesisUtterance === "function";
  function emit() {
    for (const fn of listeners) fn(speaking);
  }
  function speak(texts, { rate = 1 } = {}) {
    cancelSpeech();
    if (!speechSupported()) return false;
    queue = texts.flatMap((t) => chunkText(t));
    speaking = queue.length > 0;
    emit();
    const next = () => {
      if (!speaking || !queue.length) {
        speaking = false;
        emit();
        return;
      }
      const u = new SpeechSynthesisUtterance(queue.shift());
      u.rate = rate;
      u.onend = next;
      u.onerror = () => {
        speaking = false;
        queue = [];
        emit();
      };
      window.speechSynthesis.speak(u);
    };
    next();
    return true;
  }
  function cancelSpeech() {
    const was = speaking;
    queue = [];
    speaking = false;
    if (speechSupported()) window.speechSynthesis.cancel();
    if (was) emit();
  }

  // js/ui/scope.js
  var active = null;
  function createScope() {
    const fns = /* @__PURE__ */ new Set();
    const controller = new AbortController();
    return {
      signal: controller.signal,
      add(fn) {
        fns.add(fn);
        return fn;
      },
      dispose() {
        controller.abort();
        for (const fn of fns) {
          try {
            fn();
          } catch (e) {
            console.error(e);
          }
        }
        fns.clear();
      }
    };
  }
  function setActiveScope(s2) {
    active = s2;
  }
  function track(fn) {
    if (active && fn) active.add(fn);
    return fn;
  }

  // js/ui/views/data.js
  init_app();
  init_codes();
  init_workspace();
  init_names();
  init_ids();

  // js/ui/safety.js
  init_app();
  init_curriculum();

  // js/core/progress.js
  init_curriculum();
  init_workspace();
  function lessonProgress(ws, lessonId) {
    const l = lessonOf(lessonId);
    const done = l.steps.filter((s2) => isStepDone(ws, `${lessonId}/${s2}`)).length;
    return { done, total: l.steps.length, complete: done === l.steps.length };
  }

  // js/ui/safety.js
  init_codes();
  init_constants();
  init_store();
  var BACKUP_DAY_MS = 24 * 60 * 60 * 1e3;
  var BACKUP_AFTER = Object.freeze({ lessons: 3, creations: 5, days: 14 });
  var backupNum = (v) => typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : 0;
  function backupExt(ws) {
    const b = ws && ws.ext && ws.ext.backup;
    return b && typeof b === "object" && !Array.isArray(b) ? b : null;
  }
  function backupCounts(ws) {
    const steps2 = ws && ws.progress && Array.isArray(ws.progress.steps) ? ws.progress.steps : [];
    let lessons = 0;
    for (const l of LESSONS) {
      try {
        if (lessonProgress(ws, l.id).complete) lessons++;
      } catch {
      }
    }
    return { lessons, steps: steps2.filter((r) => r && r.done).length, creations: ws && Array.isArray(ws.creations) ? ws.creations.length : 0 };
  }
  function withBackupMark(ws, now, kind) {
    const c = backupCounts(ws);
    const prev = backupExt(ws);
    const next = { at: now, lessons: c.lessons, steps: c.steps, creations: c.creations };
    if (kind === "export") next.exported = now;
    else if (prev && backupNum(prev.exported)) next.exported = backupNum(prev.exported);
    return { ...ws, ext: { ...ws.ext || {}, backup: next } };
  }
  function markBackup(kind) {
    if (app.mode !== "writer" || app.hold || inRecovery() || !app.ws) return;
    update((ws) => withBackupMark(ws, Date.now(), kind), { reward: false });
  }
  function installSpareCopyWarning() {
    let warned = false;
    onChange((kind) => {
      if (warned || kind !== "save" || app.mode !== "writer" || app.save.backup !== "FAILED") return;
      if (app.save.status !== "saved" && app.save.status !== "dirty" && app.save.status !== "saving") return;
      warned = true;
      const el = h(
        "aside",
        { class: ["note", "warn", "tip", "backup-note"], role: "status", "data-spare-copy-warning": "" },
        h("p", null, "This browser couldn\u2019t keep a spare copy of your save (this can happen when your saved work gets very large). Your main save is still working. Download your workspace file so you have a backup."),
        h(
          "div",
          { class: "row" },
          button("Download my workspace file", () => downloadWorkspace("backup"), { class: "btn small primary", "data-action": "spare-copy-download" }),
          button("Got it", () => {
            if (el.contains(document.activeElement)) document.querySelector("main h1")?.focus();
            el.remove();
          }, { class: "btn small", "data-action": "spare-copy-dismiss" })
        )
      );
      const main = document.querySelector("main");
      if (main) main.before(el);
      else document.body.append(el);
    });
  }
  function installNoSaveWarning() {
    let warned = false;
    onChange((kind) => {
      if (warned || kind !== "ws" || app.mode !== "memory") return;
      if (app.modeReason !== "no-locks" && app.modeReason !== "storage-blocked") return;
      warned = true;
      const el = h(
        "aside",
        { class: ["note", "warn", "tip", "backup-note"], role: "alert", "data-no-save-warning": app.modeReason },
        h("p", null, "This browser can\u2019t save Drop the Beat. Download your work before you close this page."),
        h(
          "div",
          { class: "row" },
          button("Download my workspace file", () => downloadWorkspace("work"), { class: "btn small primary", "data-action": "no-save-download" }),
          button("Got it", () => {
            if (el.contains(document.activeElement)) document.querySelector("main h1")?.focus();
            el.remove();
          }, { class: "btn small", "data-action": "no-save-dismiss" })
        )
      );
      const main = document.querySelector("main");
      if (main) main.before(el);
      else document.body.append(el);
    });
  }
  function showStartFailure(err, gameName) {
    try {
      console.error(err);
    } catch {
    }
    const root = document.getElementById("app") || document.body;
    let saved = null;
    try {
      const keys = STORAGE_KEYS || { primary: "drop-the-beat.save.v1", backup: "drop-the-beat.backup.v1" };
      saved = localStorage.getItem(keys.primary);
      if (saved === null) saved = localStorage.getItem(keys.backup);
    } catch {
      saved = null;
    }
    let text = saved;
    if (saved !== null) {
      try {
        const p = parseStored(saved);
        if (p.status === "ok") text = encodeCode("W", p.ws);
      } catch {
        text = saved;
      }
    }
    const el = (tag, cls, content) => {
      const n = document.createElement(tag);
      if (cls) n.className = cls;
      if (content) n.textContent = content;
      return n;
    };
    const box = el("div", "boot boot-error");
    box.setAttribute("role", "alert");
    box.append(
      el("h1", null, `${gameName} could not start`),
      el("p", null, "Something went wrong while the game was starting. Your saved work in this browser has not been changed. Try reloading the page.")
    );
    const row = el("p", "row");
    if (text !== null) {
      const dl = el("button", "btn primary", "Download saved data");
      dl.type = "button";
      dl.addEventListener("click", () => {
        try {
          const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
          const a = el("a", "visually-hidden", "download");
          a.href = url;
          a.download = `Drop the Beat saved data ${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.txt`;
          document.body.appendChild(a);
          a.click();
          setTimeout(() => {
            URL.revokeObjectURL(url);
            a.remove();
          }, 1e3);
        } catch {
        }
      });
      row.append(dl, " ");
    }
    const again2 = el("button", "btn", "Reload");
    again2.type = "button";
    again2.addEventListener("click", () => location.reload());
    row.append(again2);
    box.append(row, el("p", "small muted", text !== null ? "Keep the downloaded file: it is a copy of what this browser has saved, and it can be pasted into Save codes later." : "No saved data was found in this browser."));
    root.replaceChildren(box);
  }
  function onMediaChange(mq, fn) {
    if (mq.addEventListener) mq.addEventListener("change", fn);
    else if (mq.addListener) mq.addListener(fn);
  }

  // js/ui/views/data.js
  init_model();
  var today = () => (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  function downloadWorkspace(label = "workspace") {
    downloadText(`Drop the Beat ${label} ${today()}.txt`, workspaceCode());
    announce("Workspace code handed to your browser\u2019s downloads.");
    markBackup("export");
  }
  function dataView(main) {
    const out = h("textarea", { class: "code", rows: "4", readonly: true, "aria-label": "Workspace code", "data-export-code": "" });
    const input = h("textarea", { class: "code", rows: "4", "aria-label": "Paste a code", "data-import-code": "", placeholder: "Paste a DTB1: code here" });
    const preview2 = h("div", { class: "import-preview", "aria-live": "polite" });
    const status = h("p", { class: "small", role: "status" });
    function showPreview() {
      const text = input.value;
      const r = decodeCode(text);
      if (!r.ok) {
        preview2.replaceChildren(h("p", { class: "note warn", role: "alert", "data-import-error": r.code }, r.message), h("p", { class: "small muted" }, "Nothing was changed. Your pasted text is still in the box."));
        return;
      }
      if (r.type === "C") {
        const c = r.data;
        preview2.replaceChildren(h(
          "div",
          { class: "note" },
          h("p", null, `This is one creation: \u201C${renderName(c.name)}\u201D. Adding it creates a new copy in your library with its own identity. Nothing else changes.`),
          button("Add to my library", () => {
            const copy = remix(c, { random: defaultRandom, existingNames: allNames(app.ws) });
            copy.origin = { kind: "import" };
            update((ws) => ({ ...ws, creations: [...ws.creations, copy] }));
            preview2.replaceChildren(h("p", { class: "note ok" }, `Added \u201C${renderName(copy.name)}\u201D.`));
            input.value = "";
          }, { class: "btn primary", "data-action": "import-add-one" })
        ));
        return;
      }
      const incoming = r.data;
      const pv = replacementPreview(app.ws, incoming);
      preview2.replaceChildren(h(
        "div",
        { class: "note" },
        h("p", null, `This workspace code has ${incoming.creations.length} creation${incoming.creations.length === 1 ? "" : "s"} and ${pv.progress.doneAfter} completed step${pv.progress.doneAfter === 1 ? "" : "s"}. Choose what to do:`),
        h("h3", null, "Option 1: add its creations"),
        h("p", { class: "small" }, "Copies its creations into your library. Creations with the same internal identity get new identities (references between them are updated). Your progress and settings stay as they are."),
        button(`Add ${incoming.creations.length} creation${incoming.creations.length === 1 ? "" : "s"}`, () => {
          const res = addCreationsFrom(app.ws, incoming.creations, defaultRandom);
          update(() => res.workspace, { reward: false });
          preview2.replaceChildren(h("p", { class: "note ok" }, `Added ${res.added.length} creation${res.added.length === 1 ? "" : "s"}${res.remapped ? ` (${res.remapped} given new identities)` : ""}.`));
          input.value = "";
        }, { class: "btn", "data-action": "import-add" }),
        h("h3", null, "Option 2: replace this workspace"),
        h("p", { class: "small" }, "Replaces everything in this browser with the code\u2019s workspace. Exactly what changes:"),
        h(
          "ul",
          { class: "small", "data-replace-preview": "" },
          h("li", null, `Creations removed: ${pv.removed.length ? pv.removed.join(", ") : "none"}`),
          h("li", null, `Creations added: ${pv.added.length ? pv.added.join(", ") : "none"}`),
          h("li", null, `Creations replaced with the code\u2019s version: ${pv.replaced.length ? pv.replaced.join(", ") : "none"}`),
          h("li", null, `Completed steps: ${pv.progress.doneBefore} now \u2192 ${pv.progress.doneAfter} after`),
          h("li", null, `Stop records: ${pv.progress.stopsBefore.join(", ") || "none"} now \u2192 ${pv.progress.stopsAfter.join(", ") || "none"} after`),
          h("li", null, "Lesson working drafts: replaced by the code\u2019s drafts"),
          h("li", null, `Settings: ${pv.settings.length ? pv.settings.map((s2) => `${s2.label} ${s2.from} \u2192 ${s2.to}`).join("; ") : "unchanged"}`)
        ),
        button("Download my current workspace first", () => downloadWorkspace("before replace"), { class: "btn", "data-action": "backup-before-replace" }),
        button("Replace this workspace\u2026", async () => {
          const ok = await confirmDialog({ title: "Replace this workspace?", body: "Everything listed above will change. This cannot be undone unless you downloaded your current workspace.", confirmLabel: "Replace", danger: true });
          if (!ok) return;
          update(() => ({ ...incoming, commit: app.ws.commit }), { reward: false });
          preview2.replaceChildren(h("p", { class: "note ok" }, "Workspace replaced."));
          input.value = "";
        }, { class: "btn danger", "data-action": "import-replace" })
      ));
    }
    const modeText = {
      writer: "Saving to this browser on this device.",
      "read-only": "Read-only: Drop the Beat is open in another tab, so this tab does not save. Close the other tab to save here.",
      memory: app.modeReason === "future" ? "Not saving: the stored data was made by a newer version. It is kept untouched; this tab works in memory only." : app.modeReason === "no-locks" ? "Not saving: this browser cannot guarantee a single writer, so this tab works in memory only." : "Not saving: this browser blocked storage. Changes are lost on reload unless you export them.",
      starting: "Starting\u2026"
    }[app.mode];
    const recovery = [];
    if (app.damaged) {
      recovery.push(h(
        "div",
        { class: "note warn" },
        h("p", null, `Damaged save data was found (${app.damaged.error || "unreadable"}). ${app.damaged.quarantined ? "A copy was kept in this browser\u2019s quarantine slot." : "It could not be copied to the quarantine slot."}`),
        button("Download the damaged data", () => downloadText(`Drop the Beat damaged data ${today()}.txt`, app.damaged.text || ""), { class: "btn small" }),
        app.hold ? button("Continue saving (the damaged data will be replaced)", async () => {
          const ok = await confirmDialog({ title: "Continue saving?", body: "The next save replaces the damaged data in the main save slot. Download it first if you want to keep it.", confirmLabel: "Continue saving" });
          if (ok) {
            releaseHold();
            location.hash = "#/data?r=" + Date.now();
          }
        }, { class: "btn small" }) : null
      ));
    }
    if (app.futureText) {
      recovery.push(h(
        "div",
        { class: "note warn" },
        h("p", null, "Stored data from a newer version of Drop the Beat was found. It is never edited or overwritten by this version."),
        button("Download that data", () => downloadText(`Drop the Beat newer-version data ${today()}.txt`, app.futureText), { class: "btn small" })
      ));
    }
    if (app.recoveredNote) recovery.push(h("p", { class: "note" }, app.recoveredNote));
    if (app.save.status === "unknown" || app.save.status === "conflict") recovery.push(recoveryPanel());
    main.append(h(
      "article",
      null,
      h("h1", { tabindex: "-1" }, "Save codes and storage"),
      h(
        "section",
        null,
        h("h2", null, "Storage"),
        h("p", { "data-mode": app.mode }, modeText),
        h("p", { class: "small muted" }, "Browser storage is handy but not permanent: clearing site data, private browsing or the browser itself can remove it. Download a workspace code to keep a backup."),
        h("p", { class: "small muted", "data-home-screen-note": "" }, "On iPhone and iPad, the game added to the Home Screen keeps its own storage, separate from Safari: to move your work, export a workspace code in one and import it in the other. Safari can also clear a site\u2019s saved data after you haven\u2019t used the site for a while (the Home Screen version is exempt from that rule), so keep a workspace code as a backup."),
        app.save.backup === "FAILED" ? h("p", { class: "note warn" }, "The backup copy could not be written last time (the main save is reported separately).") : null,
        app.save.status === "not-written" ? h("p", null, button("Retry saving", () => {
          retrySave();
          location.hash = "#/data?r=" + Date.now();
        }, { class: "btn small", "data-action": "retry-save" })) : null,
        ...recovery
      ),
      h(
        "section",
        null,
        h("h2", null, "Export"),
        h("p", null, "A workspace code holds your creations, progress and settings. It has a checksum that catches accidental damage; it is not a password and does not protect your data."),
        h(
          "div",
          { class: "row" },
          button("Show workspace code", () => {
            out.value = workspaceCode();
            out.select();
          }, { class: "btn", "data-action": "show-code" }),
          button("Copy workspace code", async () => {
            try {
              await navigator.clipboard.writeText(workspaceCode());
              status.textContent = "Copied.";
            } catch {
              out.value = workspaceCode();
              out.select();
              status.textContent = "Copy was blocked \u2014 the code is selected in the box.";
            }
          }, { class: "btn" }),
          button("Download workspace file", () => downloadWorkspace(), { class: "btn", "data-action": "download-workspace" })
        ),
        out,
        status
      ),
      h(
        "section",
        null,
        h("h2", null, "Import"),
        h("p", null, "Paste a workspace code or a creation code. You will see what it contains before anything changes."),
        input,
        button("Preview", showPreview, { class: "btn primary", "data-action": "preview-import" }),
        preview2
      )
    ));
  }
  var RECOVERY_ERRORS = {
    "stored-changed": "The stored save changed again while you were deciding, so nothing was written. Check the stored version below, then choose again.",
    quota: "Saving failed: this browser\u2019s storage is full. Download your work, free some space (for example by deleting exported creations), then choose again.",
    blocked: "Saving failed: this browser blocked storage. Download your work to keep it.",
    unreadable: "Storage could not be read just now. Try again, or download your work.",
    future: "The stored save was made by a newer version of Drop the Beat, so this version will not replace or load it. Download your work to keep it.",
    "not-usable": "The stored save cannot be loaded (it is missing or damaged). Keep your version instead, or download your work.",
    "damaged-unpreserved": "The stored save is damaged and could not be copied to the quarantine slot. Download it first if you want it, then choose \u201CKeep my version anyway\u201D.",
    unconfirmed: "The save attempt could not be confirmed. Download your work to keep a copy, then check again or choose a recovery option.",
    "too-large": "Your workspace is too large to save in this browser. Download it to keep it.",
    "not-writable": "This tab cannot save right now (another tab may be open). Download your work to keep it."
  };
  function recoveryPanel() {
    const cands = app.store ? app.store.candidateTexts() : [];
    const stored = app.save.storedText;
    const s2 = app.save;
    const headline = s2.status === "unknown" ? s2.reason === "unconfirmed" || s2.reason === "unresolved" || !s2.reason || s2.reason.startsWith("readback") || s2.reason === "write-error" ? "The last save could not be confirmed. Storage does not show your latest save. Your work is safe in this tab, and autosave is paused until you choose." : "The last save could not be confirmed. Your work is safe in this tab, and autosave is paused until you choose." : "The stored save is different from what this tab expected. Your work is safe in this tab; nothing has been overwritten.";
    const refresh = () => {
      location.hash = "#/data?r=" + Date.now();
    };
    return h(
      "div",
      { class: "note warn", "data-recovery": s2.status },
      h("p", null, headline),
      s2.recoveryError ? h("p", { role: "alert", "data-recovery-error": s2.recoveryError }, RECOVERY_ERRORS[s2.recoveryError] || "That did not work. Your work is still safe in this tab.") : null,
      h(
        "div",
        { class: "row" },
        button("Download my current work", () => downloadWorkspace("current work"), { class: "btn small", "data-action": "recovery-download-current" }),
        ...cands.map((t, i) => button(cands.length > 1 ? `Download unconfirmed save ${i + 1}` : "Download the unconfirmed save", () => downloadText(`Drop the Beat unconfirmed save ${i + 1} ${today()}.txt`, t), { class: "btn small", "data-action": "recovery-download-candidate" })),
        stored ? button("Download the stored version", () => downloadText(`Drop the Beat stored version ${today()}.txt`, stored), { class: "btn small", "data-action": "recovery-download-stored" }) : null,
        app.store && app.store.unknown ? button("Check again", () => {
          reconcile();
          refresh();
        }, { class: "btn small", "data-action": "recovery-check" }) : null
      ),
      h(
        "div",
        { class: "row" },
        button("Use the stored version", async () => {
          const ok = await confirmDialog({ title: "Use the stored version?", body: "This tab\u2019s work will be replaced by what is stored now. Download your current work first if you want to keep it.", confirmLabel: "Use stored version" });
          if (ok) {
            useStoredVersion();
            refresh();
          }
        }, { class: "btn small", "data-action": "recovery-use-stored", disabled: !stored }),
        button(s2.recoveryError === "damaged-unpreserved" ? "Keep my version anyway" : "Keep my version", async () => {
          const ok = await confirmDialog({ title: "Keep this tab\u2019s version?", body: "This tab\u2019s current work will be saved over the stored version. A valid stored version is moved to the backup slot. Download it first if unsure.", confirmLabel: "Keep my version" });
          if (ok) {
            await keepMyVersion({ allowUnpreservedDamage: s2.recoveryError === "damaged-unpreserved" });
            refresh();
          }
        }, { class: "btn small", "data-action": "recovery-keep-mine" })
      ),
      h("p", { class: "small muted" }, "Both choices check the stored save again before acting. If it changed in the meantime, nothing is written and you can decide again.")
    );
  }
  function openConflictDialog() {
    openDialog({
      title: "Your save needs a decision",
      body: [h("p", null, "The stored save changed outside this tab (or a save could not be confirmed). Nothing has been overwritten. Choose what to keep on the Save codes page.")],
      actions: (close) => [button("Download my current work", () => downloadWorkspace("current work"), { class: "btn" }), h("a", { class: "btn primary", href: "#/data", on: { click: () => close() } }, "Open Save codes")]
    });
  }

  // js/ui/views/info.js
  init_app();
  init_engine();
  init_constants();

  // js/content/sources.js
  var VERIFICATION_LEVELS = Object.freeze({
    "search-checked": "Checked against search summaries of the sources below; full-page review pending before release.",
    "page-verified": "Confirmed by reading the source pages."
  });
  var CLAIMS = Object.freeze({
    B1: {
      kind: "fact",
      text: "In August 1973, DJ Kool Herc played a back-to-school party organized by his sister Cindy Campbell in the recreation room of 1520 Sedgwick Avenue in the Bronx. It is often cited as one starting point of hip hop.",
      status: "search-checked",
      note: "The exact date (often given as August 11) comes from participants\u2019 memories. Hip hop grew in many places; this party is one key event, not the single birthplace.",
      sources: [
        { title: "How Hip-Hop Was Born 50 Years Ago at a Block Party in the Bronx", publisher: "Smithsonian Magazine", url: "https://www.smithsonianmag.com/smithsonian-institution/how-the-block-party-became-an-urban-phenomenon-180980560/" },
        { title: "DJ Kool Herc", publisher: "Encyclopaedia Britannica", url: "https://www.britannica.com/biography/Kool-Herc" }
      ]
    },
    B2: {
      kind: "fact",
      text: "Herc saw dancers go wild during the instrumental break of funk and soul records. He used two copies of the same record on two turntables to repeat and extend the break, a technique he called the \u201Cmerry-go-round\u201D.",
      status: "search-checked",
      note: "The name and story come from Herc\u2019s own accounts; he dated it to 1972 or 1973 in different interviews.",
      sources: [
        { title: "DJ Kool Herc", publisher: "Encyclopaedia Britannica", url: "https://www.britannica.com/biography/Kool-Herc" },
        { title: "DJ Kool Herc (inductee page)", publisher: "Rock & Roll Hall of Fame", url: "https://rockhall.com/inductees/dj-kool-herc/" }
      ]
    },
    B3: {
      kind: "fact",
      text: "Dancers who danced during the breaks became known as b-boys and b-girls.",
      status: "search-checked",
      sources: [
        { title: "DJ Kool Herc", publisher: "Encyclopaedia Britannica", url: "https://www.britannica.com/biography/Kool-Herc" },
        { title: "Break dancing", publisher: "Encyclopaedia Britannica", url: "https://www.britannica.com/art/break-dance" }
      ]
    },
    B4: {
      kind: "fact",
      text: "Grandmaster Flash worked out precise ways of cutting between two copies of a break in time \u2014 he called it his \u201Cquick mix theory\u201D.",
      status: "search-checked",
      note: "Often spelled \u201CQuik Mix Theory\u201D. Descriptions come mainly from Flash himself.",
      sources: [
        { title: "DJ and Hip-Hop Pioneer Grandmaster Flash (Fresh Air)", publisher: "NPR", url: "https://www.npr.org/2005/08/29/4821652/dj-and-hip-hop-pioneer-grandmaster-flash" },
        { title: "Turntable Used by Grandmaster Flash", publisher: "Smithsonian", url: "https://music.si.edu/object-day/turntable-used-grandmaster-flash" }
      ]
    },
    B5: {
      kind: "disputed",
      text: "Grand Wizzard Theodore is widely credited with discovering the scratch in the mid-1970s. The story comes mostly from his own telling, and the year and his age differ between accounts.",
      status: "search-checked",
      sources: [
        { title: "Twelve crucial moments in hip-hop DJ history (Mark Katz)", publisher: "OUP Blog", url: "https://blog.oup.com/2012/05/twelve-crucial-moments-in-hip-hop-dj-history/" },
        { title: "In 1977, a 12-year-old invented record scratching and changed hip-hop forever", publisher: "NPR", url: "https://www.npr.org/2023/12/09/1218415793/in-1977-a-12-year-old-invented-record-scratching-and-changed-hip-hop-forever" }
      ]
    },
    B6: {
      kind: "fact",
      text: "Hip hop grew out of many people and communities in the Bronx \u2014 including African American, Puerto Rican, Jamaican and other Caribbean communities \u2014 rather than a single inventor.",
      status: "search-checked",
      sources: [
        { title: "The saz\xF3n in hip-hop", publisher: "Smithsonian National Museum of American History", url: "https://americanhistory.si.edu/explore/stories/sazon-hip-hop" },
        { title: "As hip-hop turns 50, reflecting on the role Latin artists played", publisher: "NPR", url: "https://www.npr.org/2023/08/11/1193393702/as-hip-hop-turns-50-reflecting-on-the-role-latin-artists-played" }
      ]
    },
    H1: {
      kind: "fact",
      text: "Clave is a key rhythm pattern in Afro-Cuban music. Son clave and rumba clave differ by one stroke: in rumba clave, the last stroke of the three-side comes one eighth note later (counted across two bars).",
      status: "search-checked",
      sources: [
        { title: "The Clave", publisher: "Berklee PULSE", url: "https://pulse.berklee.edu/?id=4&lesson=14" },
        { title: "Braiding Rhythms: The Role of Bell Patterns in West African and Afro-Caribbean Music (lesson plan)", publisher: "Smithsonian Folkways", url: "https://folkways.si.edu/braiding-rhythms-the-role-of-bell-patterns-in-west-african-and-afro-caribbean-music/tools-for-teaching/smithsonian" }
      ]
    },
    H2: {
      kind: "fact",
      text: "Clave has a three-stroke side and a two-stroke side. Playing it \u201C3-2\u201D or \u201C2-3\u201D means which side comes first, to fit the song. Both son and rumba clave can be played either way.",
      status: "search-checked",
      note: "The 3-2 / 2-3 labels are mostly a US teaching convention; musicians sometimes disagree about which a song uses.",
      sources: [{ title: "The Clave", publisher: "Berklee PULSE", url: "https://pulse.berklee.edu/?id=4&lesson=14" }]
    },
    H3: {
      kind: "fact",
      text: "Son clave is the usual clave in son and most salsa. Rumba clave is the usual clave in rumba.",
      status: "search-checked",
      sources: [
        { title: "The Clave", publisher: "Berklee PULSE", url: "https://pulse.berklee.edu/?id=4&lesson=14" },
        { title: "Braiding Rhythms (lesson plan)", publisher: "Smithsonian Folkways", url: "https://folkways.si.edu/braiding-rhythms-the-role-of-bell-patterns-in-west-african-and-afro-caribbean-music/tools-for-teaching/smithsonian" }
      ]
    },
    C1: {
      kind: "fact",
      text: "House music took shape in Chicago in the late 1970s and early 1980s. Frankie Knuckles was the resident DJ at the Warehouse, which opened in 1977; the name \u201Chouse\u201D is commonly traced to the club.",
      status: "search-checked",
      note: "Britannica says the term is \u201Cbelieved to be\u201D derived from the club; accounts differ on exactly how the name spread.",
      sources: [
        { title: "Birthplace of House Music Designated as Chicago Landmark", publisher: "City of Chicago", url: "https://www.chicago.gov/city/en/depts/dcd/provdrs/hist/news/2023/june/landmark-status-approved-for--the-warehouse--building--known-as-.html" },
        { title: "How Frankie Knuckles Became The Godfather Of House Music", publisher: "NPR", url: "https://www.npr.org/2014/04/02/298328965/how-frankie-knuckles-became-the-godfather-of-house-music" }
      ]
    },
    C2: {
      kind: "fact",
      text: "Chicago producers used drum machines such as Roland\u2019s TR-808 and TR-909. A steady kick on every beat \u2014 \u201Cfour on the floor\u201D \u2014 is a hallmark of house, often with hi-hats on the offbeats.",
      status: "search-checked",
      note: "The offbeat hi-hat detail is standard in descriptions of the style but was not found in an institutional source; it is worded as \u201Coften\u201D.",
      sources: [
        { title: "The TR-909 Story", publisher: "Roland", url: "https://www.roland.com/global/promos/roland_tr-909/" },
        { title: "The Beat Goes On and On: Chicago House Music in the \u201980s", publisher: "WTTW", url: "https://www.wttw.com/remembering-chicago/beat-goes-and-chicago-house-music-80s" }
      ]
    },
    C3: {
      kind: "fact",
      text: "Black, Latino and gay club communities in Chicago were at the heart of house music.",
      status: "search-checked",
      sources: [
        { title: "How a Group of Chicago Friends Laid the Foundation for the House Music Movement", publisher: "WTTW Chicago Stories", url: "https://www.wttw.com/chicago-stories/house-music/foundation-for-the-house-music-movement" },
        { title: "From the Warehouse to the world: Chicago and the birth of house music", publisher: "NPR", url: "https://www.npr.org/2023/03/02/1160484070/chicago-birth-of-house-music" }
      ]
    },
    T1: {
      kind: "fact",
      text: "Roland released the TR-808 Rhythm Composer in 1980. It made its sounds with analog circuits (synthesis) rather than recorded samples.",
      status: "search-checked",
      note: "Roland pages give slightly different production dates; 1980 is the usual launch year.",
      sources: [{ title: "The TR-808 Story", publisher: "Roland", url: "https://www.roland.com/us/promos/roland_tr-808/" }]
    },
    T2: {
      kind: "fact",
      text: "The TR-808 was not a big seller at first and was discontinued in the early 1980s, but its sounds \u2014 especially its long, booming kick \u2014 became central to hip hop, electro, house and many later styles.",
      status: "search-checked",
      sources: [
        { title: "The TR-808 Story", publisher: "Roland", url: "https://www.roland.com/us/promos/roland_tr-808/" },
        { title: "Ikutaro Kakehashi, Founder Of Roland, Dies At 87", publisher: "NPR", url: "https://www.npr.org/sections/therecord/2017/04/02/522328217/ikutaro-kakehashi-founder-of-roland-drum-machines-dies-at-87" }
      ]
    },
    W1: {
      kind: "fact",
      text: "The waltz is a turning couple dance in triple meter (3/4). It grew from Austrian and southern German folk dances such as the L\xE4ndler in the 1700s and became the great ballroom dance of 19th-century Vienna.",
      status: "search-checked",
      sources: [
        { title: "Waltz", publisher: "Encyclopaedia Britannica", url: "https://www.britannica.com/art/waltz" },
        { title: "L\xE4ndler", publisher: "Encyclopaedia Britannica", url: "https://www.britannica.com/art/Landler" }
      ]
    },
    W2: {
      kind: "fact",
      text: "Johann Strauss II\u2019s \u201CThe Blue Danube\u201D (1867) is one of the most famous waltzes.",
      status: "search-checked",
      sources: [{ title: "The Blue Danube", publisher: "Encyclopaedia Britannica", url: "https://www.britannica.com/topic/The-Blue-Danube" }]
    },
    W3: {
      kind: "fact",
      text: "When the waltz spread, its close hold and spinning couples shocked some people.",
      status: "search-checked",
      sources: [
        { title: "Waltz", publisher: "Encyclopaedia Britannica", url: "https://www.britannica.com/art/waltz" },
        { title: "Viennese waltz", publisher: "Encyclopaedia Britannica", url: "https://www.britannica.com/art/Viennese-waltz" }
      ]
    },
    K1: {
      kind: "fact",
      text: "Reggae grew up mainly in Western Kingston, Jamaica, in neighborhoods that were home to people pushed to the margins. It became a way to comment on society, to let feelings out and to praise God. In 2018 UNESCO added the reggae music of Jamaica to its list of the world\u2019s living heritage.",
      status: "page-verified",
      note: "UNESCO\u2019s page is about reggae as a whole; it does not discuss dub.",
      sources: [{ title: "Reggae music of Jamaica (inscribed 2018, Representative List)", publisher: "UNESCO Intangible Cultural Heritage", url: "https://ich.unesco.org/en/RL/reggae-music-of-jamaica-01398" }]
    },
    K2: {
      kind: "fact",
      text: "In the 1970s, several adventurous Kingston producers made dub versions of their records. Instruments, and even the lead vocal, dropped in and out of the mix, and repeats and echoes were added to the words and the rhythm. Many new records came with a dub version.",
      status: "page-verified",
      note: "From a writer who heard Kingston musicians in those years. No single inventor or exact first date is claimed.",
      sources: [{ title: "A Language of Song: Journeys in the Musical World of the African Diaspora (2009), \u201CReggae Is a New Bag\u201D, pp. 222\u2013223", publisher: "Samuel Charters, Duke University Press (Library of Congress e-book)", url: "https://tile.loc.gov/storage-services/master/gdc/gdcebookspublic/20/20/71/93/41/2020719341/2020719341.pdf" }, { title: "Episode 45. Dub: The Golden Age of Dub Reggae, 1973\u20131983", publisher: "Center for African & African American Studies, University of Colorado Boulder", url: "https://www.colorado.edu/center/caaas/podcast/episodes/episode-45-dub-golden-age-dub-reggae-1973-1983" }]
    },
    K3: {
      kind: "fact",
      text: "Dub was teamwork: producers ran the session, musicians built the riddim, and engineers took the recording apart and put it back together, using the studio itself as an instrument. King Tubby, Lee \u201CScratch\u201D Perry and Errol Thompson were among the many who did it.",
      status: "page-verified",
      note: "Many people shaped dub at once; release dates in old discographies often disagree.",
      sources: [{ title: "Episode 45. Dub: The Golden Age of Dub Reggae, 1973\u20131983", publisher: "Center for African & African American Studies, University of Colorado Boulder", url: "https://www.colorado.edu/center/caaas/podcast/episodes/episode-45-dub-golden-age-dub-reggae-1973-1983" }, { title: "A Language of Song: Journeys in the Musical World of the African Diaspora (2009), \u201CReggae Is a New Bag\u201D, pp. 222\u2013223", publisher: "Samuel Charters, Duke University Press (Library of Congress e-book)", url: "https://tile.loc.gov/storage-services/master/gdc/gdcebookspublic/20/20/71/93/41/2020719341/2020719341.pdf" }]
    },
    L1: {
      kind: "fact",
      text: "Afrobeat began in Lagos, Nigeria, in the late 1960s. It borrowed a lot from American jazz, funk and soul and mixed in local rhythms and styles.",
      status: "page-verified",
      note: "One short pattern in this game cannot stand for all of Afrobeat.",
      sources: [{ title: "Afrobeat (2000)", publisher: "NPR", url: "https://www.npr.org/2000/12/06/1115091/afrobeat" }]
    },
    L2: {
      kind: "fact",
      text: "In the late 1960s, bandleader Fela Kuti created the style called Afrobeat, with the key collaboration of his drummer, Tony Allen, known for his polyrhythms: several rhythms played at once.",
      status: "page-verified",
      note: "Many musicians played in these bands; the game names only the two the source names.",
      sources: [{ title: "Beyond Fela Kuti, The Enduring Appeal Of Afrobeat (Milo Miles, 2010)", publisher: "NPR Fresh Air", url: "https://www.npr.org/2010/06/21/127853859/beyond-fela-kuti-the-enduring-appeal-of-afrobeat" }]
    }
  });

  // js/ui/views/info.js
  function settingsView(main) {
    const s2 = app.ws.settings;
    const set2 = (patch) => {
      update((ws) => ({ ...ws, settings: { ...ws.settings, ...patch } }));
      applySettings();
      if (patch.volume !== void 0) engine.setListeningGain(patch.volume);
    };
    const sayValue = (input, label, spoken) => {
      input.previousElementSibling.textContent = label;
      input.setAttribute("aria-valuetext", spoken);
    };
    const radio = (name, value, label, current, patch) => h(
      "label",
      { class: "radio" },
      h("input", { type: "radio", name, value: String(value), checked: current === value, on: { change: () => set2(patch) } }),
      ` ${label}`
    );
    main.append(h(
      "article",
      null,
      h("h1", { tabindex: "-1" }, "Settings"),
      h(
        "fieldset",
        null,
        h("legend", null, "Motion"),
        radio("rm", "system", "Follow my device setting", s2.reducedMotion, { reducedMotion: "system" }),
        radio("rm", "on", "Reduce motion", s2.reducedMotion, { reducedMotion: "on" }),
        radio("rm", "off", "Allow motion", s2.reducedMotion, { reducedMotion: "off" })
      ),
      h(
        "fieldset",
        null,
        h("legend", null, "Layout"),
        h("label", { class: "radio" }, h("input", { type: "checkbox", checked: s2.leftHanded, "data-setting": "leftHanded", on: { change: (e) => set2({ leftHanded: e.target.checked }) } }), " Left-handed layout (controls on the left)")
      ),
      h(
        "fieldset",
        null,
        h("legend", null, "Text size"),
        ...[100, 125, 150, 175, 200].map((v) => radio("ts", v, `${v}%`, s2.textSize, { textSize: v })),
        h("p", { class: "small muted" }, "Browser zoom works too.")
      ),
      h(
        "fieldset",
        null,
        h("legend", null, "Listening volume"),
        h(
          "label",
          { class: "slider" },
          h("span", null, `Volume ${Math.round(s2.volume * 100)}%`),
          h("input", {
            type: "range",
            min: "0",
            max: "100",
            value: String(Math.round(s2.volume * 100)),
            "aria-valuetext": `${Math.round(s2.volume * 100)} percent`,
            on: { change: (e) => {
              set2({ volume: Number(e.target.value) / 100 });
              sayValue(e.target, `Volume ${e.target.value}%`, `${e.target.value} percent`);
            } }
          })
        ),
        h("p", { class: "small muted" }, "This can lower the game\u2019s output but never raise it above full scale, and playback is limited to a \u22121 dBFS digital peak. That is a digital limit, not a promise about how loud headphones or speakers will be \u2014 keep your device volume comfortable."),
        h("p", { class: "small muted", "data-silent-note": "" }, "No sound on an iPhone? On some iPhones the ring/silent switch can mute the game. Turn silent mode off, then turn the volume up slowly.")
      ),
      h(
        "fieldset",
        null,
        h("legend", null, "Read aloud"),
        speechSupported() ? h(
          "div",
          null,
          h(
            "label",
            { class: "slider" },
            h("span", null, `Speed ${s2.readRate.toFixed(1)}\xD7`),
            h("input", {
              type: "range",
              min: "0.5",
              max: "2",
              step: "0.1",
              value: String(s2.readRate),
              "aria-valuetext": `${s2.readRate.toFixed(1)} times`,
              on: { change: (e) => {
                const r = Number(e.target.value);
                set2({ readRate: r });
                sayValue(e.target, `Speed ${r.toFixed(1)}\xD7`, `${r.toFixed(1)} times`);
              } }
            })
          ),
          h(
            "div",
            { class: "row" },
            button("Test read-aloud", () => speak(["This is how lessons are read aloud. Press Stop reading at any time."], { rate: app.ws.settings.readRate }), { class: "btn small" }),
            button("Stop", () => cancelSpeech(), { class: "btn small" })
          )
        ) : h("p", null, "Read-aloud is not available in this browser.")
      ),
      h(
        "fieldset",
        null,
        h("legend", null, "Deck timing help"),
        h("label", { class: "radio" }, h("input", { type: "checkbox", checked: s2.deckAssist, on: { change: (e) => set2({ deckAssist: e.target.checked }) } }), " Start the deck activity with timing help on")
      )
    ));
  }
  function privacyView(main) {
    main.append(h(
      "article",
      { class: "readable" },
      h("h1", { tabindex: "-1" }, "Privacy"),
      h("p", null, "Drop the Beat has no accounts, no sign-in, no ads, no analytics or tracking, no embedded content from other sites, and it never uses your camera or microphone."),
      h("h2", null, "Loading the game"),
      h("p", null, "Your browser downloads the game\u2019s files from the web address you opened, like any website. That server can see ordinary web requests (for example your IP address and which files were fetched). All of the game\u2019s code, sounds and pictures come from that same place; nothing is loaded from other services. Your browser keeps a copy of the game\u2019s own files so it can still open when you are offline; that copy stays in this browser."),
      h("h2", null, "Your creations, progress and settings"),
      h("p", null, "They are stored only in this browser on this device. The game does not send them anywhere. Browser storage is not permanent \u2014 clearing site data or private browsing can remove it \u2014 so use Save codes to keep a backup."),
      h("h2", null, "When you choose to share"),
      h("p", null, "If you share a link, it contains the one creation you picked (inside the part of the link after \u201C#\u201D, which browsers do not send to the server when the link is opened). If you share or download a WAV file or a code, it goes wherever you send it. Sharing only happens when you press a share, copy or download button."),
      h("h2", null, "Links to sources"),
      h("p", null, "Sound Cards list sources with links. Opening one takes you to another website, which has its own privacy practices."),
      h("h2", null, "Earlier Riff City data"),
      h("p", null, "If this browser holds earlier Riff City data, Drop the Beat only notices that it exists. It never reads its contents, changes it or removes it.")
    ));
  }

  // js/studio/router.js
  init_codes();

  // js/studio/views/home.js
  init_app();

  // js/ui/player.js
  init_engine();
  init_timeline();
  var sourceCounter = 0;
  var newSourceId = (prefix = "src") => `${prefix}-${++sourceCounter}`;
  var playheadSubs = /* @__PURE__ */ new Set();
  var rafId = null;
  function frame() {
    rafId = null;
    const pos = engine.position();
    for (const fn of playheadSubs) {
      try {
        fn(pos, engine.source ? engine.source.id : null);
      } catch (e) {
        console.error(e);
      }
    }
    if (engine.state === "playing" || engine.state === "starting") rafId = requestAnimationFrame(frame);
  }
  function onPlayhead(fn) {
    playheadSubs.add(fn);
    return () => playheadSubs.delete(fn);
  }
  function onPlayheadWhile(el, fn) {
    let shown = false;
    const off = onPlayhead((pos, sid) => {
      if (el.isConnected) shown = true;
      else if (shown) {
        off();
        return;
      }
      fn(pos, sid);
    });
    return off;
  }
  engine.on(() => {
    if ((engine.state === "playing" || engine.state === "starting") && rafId === null) rafId = requestAnimationFrame(frame);
    if (engine.state !== "playing") for (const fn of playheadSubs) {
      try {
        fn(null, null);
      } catch {
      }
    }
  });
  function audioProblemNote(onVisual) {
    return h(
      "div",
      { class: "note warn", role: "status" },
      h("p", { text: "Sound could not start in this browser. You can keep going with the visual guide; the step will be marked \u201Ccompleted with visual help\u201D." }),
      onVisual ? button("Continue without sound", onVisual, { class: "btn small" }) : null
    );
  }
  function exampleButton({ label = "Play example", getCreation: getCreation2, scope: scope2 = "pattern", loops = 2, onHeard, compact = false, key }) {
    const id = newSourceId("ex");
    const btn = h(
      "button",
      { type: "button", class: ["btn", "play", compact ? "small" : ""], "aria-pressed": "false", key: key || id },
      icon("play"),
      h("span", { class: "lbl" }, label)
    );
    const setState = () => {
      const on = engine.isPlaying(id);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
      btn.classList.toggle("playing", on);
      btn.querySelector(".icon").textContent = on ? "\u25A0" : "\u25B6";
      btn.querySelector(".lbl").textContent = on ? "Stop" : label;
    };
    const off = track(engine.on((eng, ev) => {
      if (!btn.isConnected && btn._mounted) {
        off();
        return;
      }
      if (ev && ev.id === id && (ev.musicEnded || ev.ended)) {
        if (onHeard) onHeard();
      }
      setState();
    }));
    requestAnimationFrame(() => {
      btn._mounted = btn.isConnected;
    });
    btn.addEventListener("click", async () => {
      if (engine.isPlaying(id)) {
        engine.stop();
        return;
      }
      cancelSpeech();
      const c = getCreation2();
      try {
        await engine.play({ id, loop: false, build: () => buildTimeline(c, { scope: scope2, loops }) });
      } catch (e) {
        announce("Sound could not start.");
        btn.dispatchEvent(new CustomEvent("audiofail", { bubbles: true }));
      }
    });
    btn._dispose = off;
    setState();
    return btn;
  }
  function transport(opts) {
    const id = opts.id || newSourceId("tr");
    const stamps = /* @__PURE__ */ new Map();
    const scopes = /* @__PURE__ */ new Map();
    const wrap = h("div", { class: "transport", role: "group", "aria-label": opts.label || "Playback" });
    const playBtn = h("button", { type: "button", class: "btn play primary", key: `${id}-play`, "aria-pressed": "false" }, icon("play"), h("span", { class: "lbl" }, "Play"));
    const status = h("p", { class: "transport-status", "aria-live": "polite" });
    const restartBtn = button("Start from the beginning", () => start2(0), { class: "btn small", hidden: true });
    wrap.append(playBtn, restartBtn, status);
    const scope2 = () => opts.scope ? opts.scope() : "pattern";
    function source() {
      const loop = scope2() === "pattern";
      return {
        id,
        loop,
        build: (cycle) => {
          stamps.set(cycle, opts.editStamp ? opts.editStamp() : 0);
          const playing2 = scope2();
          scopes.set(cycle, playing2);
          return buildTimeline(opts.getCreation(), {
            scope: playing2,
            patternId: opts.getPatternId ? opts.getPatternId() : void 0,
            loops: 1,
            solo: opts.getSolo ? opts.getSolo() : null,
            bypass: opts.getBypass ? opts.getBypass() : false,
            continueLoop: loop
          });
        }
      };
    }
    async function start2(fromBar) {
      cancelSpeech();
      try {
        const ok = await engine.play(source(), { fromBar });
        if (!ok) status.textContent = "Sound could not start. Tap Play again.";
      } catch {
        status.textContent = "Sound is not available in this browser.";
        wrap.dispatchEvent(new CustomEvent("audiofail", { bubbles: true }));
      }
    }
    function render() {
      const mine = engine.source && engine.source.id === id;
      const playing2 = mine && (engine.state === "playing" || engine.state === "starting");
      const paused = engine.state === "paused" && mine;
      playBtn.setAttribute("aria-pressed", playing2 ? "true" : "false");
      playBtn.classList.toggle("playing", playing2);
      playBtn.querySelector(".icon").textContent = playing2 ? "\u25A0" : "\u25B6";
      playBtn.querySelector(".lbl").textContent = playing2 ? "Stop" : paused ? "Resume" : "Play";
      restartBtn.hidden = !paused;
      if (paused) {
        const why = engine.pauseInfo.reason === "background" ? "Paused because the page went into the background." : engine.pauseInfo.reason === "interrupted" ? "Paused because sound was interrupted." : "Paused.";
        status.textContent = `${why} Resume starts from bar ${engine.pauseInfo.bar + 1}.`;
      } else if (playing2) status.textContent = scope2() === "pattern" ? "Looping. Edits play on the next loop." : "Playing the arrangement.";
      else if (!status.textContent.startsWith("Sound")) status.textContent = "";
    }
    const off = track(engine.on((eng, ev) => {
      if (!wrap.isConnected && wrap._mounted) {
        off();
        return;
      }
      if (ev && ev.id === id) {
        if (ev.cycle !== void 0) {
          const finished = ev.cycle - 1;
          if (stamps.get(finished) === (opts.editStamp ? opts.editStamp() : 0) && opts.onHeard) opts.onHeard(scopes.get(finished));
          if (opts.onCycle) opts.onCycle(ev.cycle);
        }
        if (ev.musicEnded && stamps.get(0) === (opts.editStamp ? opts.editStamp() : 0) && opts.onHeard) opts.onHeard(scopes.get(0));
      }
      render();
    }));
    requestAnimationFrame(() => {
      wrap._mounted = wrap.isConnected;
    });
    playBtn.addEventListener("click", () => {
      const mine = engine.source && engine.source.id === id;
      if (mine && (engine.state === "playing" || engine.state === "starting")) {
        engine.stop();
        return;
      }
      if (mine && engine.state === "paused") {
        start2(engine.pauseInfo.bar);
        return;
      }
      start2(0);
    });
    wrap._dispose = off;
    wrap._id = id;
    render();
    return wrap;
  }

  // js/studio/views/home.js
  init_names();
  init_workspace();
  init_model();
  init_ids();
  init_songgen();
  init_sessions();

  // js/studio/room.js
  init_engine();
  var EFFECT = { kick: "kick", snare: "snare", clap: "snare", hatC: "hat", hatO: "hat", perc: "perc", bass: "bass", melody: "tune", harmony: "tune" };
  function meter(x, cls) {
    return s(
      "g",
      { class: ["cr-vu", cls] },
      s("rect", { x, y: 150, width: 18, height: 56, rx: 3, fill: "#0a111b", stroke: "#2c4060" }),
      ...Array.from({ length: 6 }, (_, i) => s("rect", { x: x + 3, y: 199 - i * 8.5, width: 12, height: 6, rx: 1, class: ["seg", `s${i}`], fill: i < 4 ? "#7ee08a" : i < 5 ? "#ffd166" : "#ff6b7d" }))
    );
  }
  function buildRoom() {
    const defs = s(
      "defs",
      {},
      s(
        "linearGradient",
        { id: "crWall", x1: 0, y1: 0, x2: 0, y2: 1 },
        s("stop", { offset: "0%", "stop-color": "#0f1a2a" }),
        s("stop", { offset: "100%", "stop-color": "#18273d" })
      ),
      s(
        "linearGradient",
        { id: "crGlass", x1: 0, y1: 0, x2: 1, y2: 1 },
        s("stop", { offset: "0%", "stop-color": "#1d3350" }),
        s("stop", { offset: "100%", "stop-color": "#13233a" })
      ),
      s(
        "linearGradient",
        { id: "crDesk", x1: 0, y1: 0, x2: 0, y2: 1 },
        s("stop", { offset: "0%", "stop-color": "#2a3b55" }),
        s("stop", { offset: "100%", "stop-color": "#172436" })
      )
    );
    const wall = s("rect", { x: 0, y: 0, width: 800, height: 220, fill: "url(#crWall)" });
    const panels = s(
      "g",
      { fill: "#1c2c44", stroke: "#24385a" },
      ...[[16, 18], [16, 74], [70, 18], [70, 74], [676, 18], [676, 74], [730, 18], [730, 74]].map(([x, y]) => s("rect", { x, y, width: 46, height: 48, rx: 4 }))
    );
    const glass = s("rect", { x: 210, y: 16, width: 380, height: 104, rx: 8, fill: "url(#crGlass)", stroke: "#3a5378", "stroke-width": 3 });
    const glare = s("path", { d: "M232 22l40 0-60 90h-8zM290 22h14l-60 90h-14z", fill: "#ffffff", opacity: 0.05 });
    const kit = s(
      "g",
      { class: "cr-kit" },
      s("circle", { cx: 300, cy: 92, r: 18, fill: "#2b2350", stroke: "#b9b0d9", "stroke-width": 2, class: "cr-bassdrum" }),
      s("ellipse", { cx: 268, cy: 82, rx: 12, ry: 5, fill: "#3b3360", stroke: "#b9b0d9", class: "cr-snare" }),
      s("path", { d: "M268 87v22M300 110v4", stroke: "#6a7d96", "stroke-width": 2 }),
      s("ellipse", { cx: 258, cy: 52, rx: 16, ry: 3.5, fill: "#d8b45a", class: "cr-cymbal a" }),
      s("ellipse", { cx: 338, cy: 48, rx: 18, ry: 3.5, fill: "#d8b45a", class: "cr-cymbal b" }),
      s("path", { d: "M258 55v55M338 51v59", stroke: "#6a7d96", "stroke-width": 1.5 })
    );
    const amp = s(
      "g",
      { class: "cr-amp" },
      s("rect", { x: 382, y: 64, width: 46, height: 48, rx: 4, fill: "#1a1a24", stroke: "#6a7d96" }),
      s("rect", { x: 388, y: 72, width: 34, height: 32, rx: 3, fill: "#2d2d3a", class: "cr-grille" }),
      s("circle", { cx: 405, cy: 88, r: 10, fill: "none", stroke: "#b48cff", "stroke-width": 2, class: "cr-ampring" })
    );
    const keys = s(
      "g",
      { class: "cr-keys" },
      s("rect", { x: 456, y: 74, width: 104, height: 18, rx: 3, fill: "#1a1a24", stroke: "#6a7d96" }),
      ...Array.from({ length: 12 }, (_, i) => s("rect", { x: 459 + i * 8.2, y: 78, width: 7, height: 12, rx: 1, class: ["key", i % 3 === 0 ? "lit" : ""], fill: "#e8eef5" })),
      s("path", { d: "M470 92l-6 20M546 92l6 20", stroke: "#6a7d96", "stroke-width": 2 })
    );
    const lamp = s(
      "g",
      { class: "cr-lamp" },
      s("rect", { x: 352, y: 124, width: 96, height: 18, rx: 5, fill: "#2a1620", stroke: "#ff6b7d" }),
      s("text", { x: 400, y: 137, "text-anchor": "middle", fill: "#ff9aa6", "font-size": 11, "font-weight": 700, "letter-spacing": 1.5, "font-family": "system-ui, sans-serif" }, "IN SESSION")
    );
    const monitor = (x, cls) => s(
      "g",
      { class: ["cr-monitor", cls] },
      s("rect", { x, y: 70, width: 58, height: 76, rx: 6, fill: "#121c2b", stroke: "#3a5378" }),
      s("circle", { cx: x + 29, cy: 92, r: 9, class: "cone", fill: "#24385a", stroke: "#9fb3c8" }),
      s("circle", { cx: x + 29, cy: 124, r: 15, class: "cone", fill: "#24385a", stroke: "#9fb3c8" })
    );
    const robot = s(
      "g",
      { class: "cr-knobs" },
      s("path", { d: "M400 128v-10", stroke: "#9fb3c8", "stroke-width": 2 }),
      s("circle", { cx: 400, cy: 116, r: 3, fill: "#ffb347", class: "cr-antenna" }),
      s("rect", { x: 380, y: 128, width: 40, height: 26, rx: 8, fill: "#5d7189" }),
      s("rect", { x: 374, y: 136, width: 6, height: 10, rx: 3, fill: "#4a5c72" }),
      s("rect", { x: 420, y: 136, width: 6, height: 10, rx: 3, fill: "#4a5c72" })
    );
    const desk = s("path", { d: "M90 220l40-70h540l40 70z", fill: "url(#crDesk)", stroke: "#3a5378", "stroke-width": 2 });
    const faders = s(
      "g",
      { class: "cr-faders" },
      ...Array.from({ length: 16 }, (_, i) => {
        const x = 196 + i * 26;
        return s(
          "g",
          {},
          s("rect", { x: x + 4, y: 166, width: 3, height: 40, rx: 1.5, fill: "#0a111b" }),
          s("rect", { x, y: 176 + i * 7 % 22, width: 11, height: 7, rx: 2, fill: "#c9d6e3" })
        );
      })
    );
    const leds = s(
      "g",
      { class: "cr-leds" },
      ...Array.from({ length: 16 }, (_, i) => s("circle", { cx: 201 + i * 26, cy: 158, r: 2.6, class: ["led", i % 2 ? "odd" : "even"], fill: ["#5ad1e6", "#ffb347", "#7ee08a", "#ff6fae"][i % 4] }))
    );
    return svg(
      "0 0 800 220",
      [defs, wall, panels, glass, kit, amp, keys, glare, monitor(120, "left"), monitor(622, "right"), robot, lamp, desk, faders, leds, meter(150, "vu-l"), meter(632, "vu-r")],
      { class: "room-art", preserveAspectRatio: "xMidYMid meet" }
    );
  }
  function controlRoom() {
    const wrap = document.createElement("figure");
    wrap.className = "stage room";
    wrap.setAttribute("aria-label", "Studio control room: monitors, meters, desk lights and the instruments behind the glass react to the notes that are playing");
    wrap.append(buildRoom());
    const counts = { kick: 0, snare: 0, hat: 0, perc: 0, bass: 0, tune: 0 };
    let queue2 = [];
    let raf = null;
    const timers = /* @__PURE__ */ new Set();
    function fire(effect) {
      counts[effect]++;
      wrap.dataset[effect] = String(counts[effect]);
      const cls = `fx-${effect}`;
      if (effect === "hat") wrap.classList.toggle("hat-alt");
      wrap.classList.remove(cls);
      void wrap.getBoundingClientRect();
      wrap.classList.add(cls);
      const t = setTimeout(() => {
        wrap.classList.remove(cls);
        timers.delete(t);
      }, effect === "bass" || effect === "tune" ? 220 : 130);
      timers.add(t);
    }
    function loop() {
      raf = null;
      const ctx = engine.ctx;
      if (!ctx) {
        queue2 = [];
        return;
      }
      const now = ctx.currentTime - (ctx.outputLatency || 0 || (ctx.baseLatency || 0));
      const due = queue2.filter((q) => q.when <= now);
      queue2 = queue2.filter((q) => q.when > now);
      for (const q of due) fire(q.effect);
      if (queue2.length) raf = requestAnimationFrame(loop);
    }
    track(engine.onNote((ev, when) => {
      const effect = EFFECT[ev.track];
      if (!effect) return;
      queue2.push({ when, effect });
      if (raf === null) raf = requestAnimationFrame(loop);
    }));
    track(engine.on((eng, ev) => {
      if (ev && (ev.stopped || ev.paused || ev.ended)) queue2 = [];
    }));
    track(() => {
      if (raf) cancelAnimationFrame(raf);
      for (const t of timers) clearTimeout(t);
      queue2 = [];
    });
    wrap.celebrate = () => {
      wrap.classList.remove("fx-celebrate");
      void wrap.getBoundingClientRect();
      wrap.classList.add("fx-celebrate");
      const t = setTimeout(() => wrap.classList.remove("fx-celebrate"), 1200);
      timers.add(t);
    };
    wrap.counts = counts;
    return wrap;
  }

  // js/studio/state.js
  init_sessions();
  init_songgen();
  function studioExt(ws) {
    return ws && ws.ext && ws.ext.studio && typeof ws.ext.studio === "object" ? ws.ext.studio : {};
  }
  function withStudio(ws, patch) {
    return { ...ws, ext: { ...ws.ext || {}, studio: { ...studioExt(ws), ...patch } } };
  }
  var metSessions = (ws) => cleanSessionMet(studioExt(ws).met);
  var studioSongs = (ws) => ws.creations.filter(isStudioSong);
  var otherCreations = (ws) => ws.creations.filter((c) => !isStudioSong(c));
  function formatTime(sec) {
    const s2 = Math.round(sec);
    return `${Math.floor(s2 / 60)}:${String(s2 % 60).padStart(2, "0")}`;
  }
  function songLength(c) {
    return formatTime(songSeconds(c));
  }
  function seededBytes(seed) {
    let x = seed >>> 0 || 1;
    return (n) => {
      const b = new Uint8Array(n);
      for (let i = 0; i < n; i++) {
        x ^= x << 13;
        x >>>= 0;
        x ^= x >>> 17;
        x ^= x << 5;
        x >>>= 0;
        b[i] = x & 255;
      }
      return b;
    };
  }

  // js/studio/views/home.js
  function knobsSays(text, { size = 64, tag = "Fictional robot" } = {}) {
    return h(
      "div",
      { class: "knobs-says", "data-knobs": "" },
      h("div", { class: "penny-portrait" }, knobsArt(size)),
      h(
        "div",
        { class: "bubble" },
        h("p", { class: "who small" }, h("strong", null, "Knobs"), " ", h("span", { class: "badge" }, tag)),
        h("p", null, text)
      )
    );
  }
  var demoSong = null;
  var demo = () => demoSong = demoSong || generateSong({ mood: "sunny", form: "short", random: seededBytes(20261101) });
  function songCard(c) {
    const mood = c.ext && c.ext.studio && MOODS[c.ext.studio.mood];
    const d = describeCreation(c);
    return h(
      "li",
      { class: "song-card", "data-song": c.id },
      h(
        "div",
        { class: "song-head" },
        h("h3", null, h("a", { href: `#/song/${c.id}` }, renderName(c.name))),
        h("p", { class: "small muted" }, [mood ? mood.label : "From a beat", `${c.sections.length} section${c.sections.length === 1 ? "" : "s"}`, `${d.bars} bars`, c.sections.length ? songLength(c) : null, `${c.tempo} BPM`].filter(Boolean).join(" \xB7 "))
      ),
      h(
        "div",
        { class: "row" },
        h("a", { class: "btn small primary", href: `#/song/${c.id}` }, "Open in the desk"),
        exampleButton({ label: c.sections.length ? "Play" : "Play loop", getCreation: () => getCreation(app.ws, c.id), scope: c.sections.length ? "arrangement" : "pattern", loops: c.sections.length ? 1 : 2, compact: true, key: `play-${c.id}` })
      )
    );
  }
  function studioHome(main) {
    const songs = studioSongs(app.ws);
    const met = metSessions(app.ws);
    main.append(h(
      "article",
      { class: "studio-home" },
      h(
        "header",
        { class: "studio-hero" },
        h("h1", { tabindex: "-1" }, "The Studio"),
        h("p", { class: "lede" }, "Write whole songs: sections, chords, bass lines, melodies and a proper mix. Drop the Beat is where you build beats. In here, they become songs.")
      ),
      knobsSays("BEEP. Welcome to the Studio. I am Knobs, a made-up robot who looks after the faders. Pick a mood and I will set up the band. Every note stays yours to change."),
      controlRoom(),
      h(
        "div",
        { class: "row" },
        exampleButton({ label: "Play a demo song", getCreation: demo, scope: "arrangement", loops: 1, key: "demo" }),
        h("span", { class: "small muted" }, "A short song the Studio writes for you to hear. It is not saved.")
      ),
      h(
        "ul",
        { class: "studio-cards" },
        h("li", { class: "studio-card" }, h("h2", null, "Write a new song"), h("p", { class: "small" }, "Choose a mood and a length. Knobs writes the parts; you change them."), h("a", { class: "btn primary", href: "#/new", "data-action": "new-song" }, "New song")),
        h("li", { class: "studio-card" }, h("h2", null, "Your songs"), h("p", { class: "small" }, songs.length ? `${songs.length} song${songs.length === 1 ? "" : "s"} in your library.` : "No songs yet."), h("a", { class: "btn", href: "#/songs" }, "Open songs")),
        h("li", { class: "studio-card" }, h("h2", null, "Studio sessions"), h("p", { class: "small", "data-sessions-count": String(met.length) }, `${met.length} of ${SESSIONS.length} done. Small jobs that make a big difference.`), h("a", { class: "btn", href: "#/sessions" }, "See sessions")),
        h("li", { class: "studio-card" }, h("h2", null, "Bring in a beat"), h("p", { class: "small" }, "Turn a beat from Drop the Beat into the start of a song. The beat itself stays as it is."), h("a", { class: "btn", href: "#/songs" }, "Choose a beat"))
      ),
      songs.length ? h("section", null, h("h2", null, "Recent songs"), h("ul", { class: "song-list" }, songs.slice(-3).reverse().map(songCard))) : null
    ));
  }
  function startFromBeat(src) {
    let copy = asNewCreation(src, { random: defaultRandom, existingNames: allNames(app.ws), origin: { kind: "free" } });
    copy = { ...copy, ext: { ...copy.ext || {}, studio: { v: 1, from: "beat" } } };
    if (!copy.sections.length) copy = addSection(copy, { pattern: copy.main, role: "verse", repeats: 2, random: defaultRandom }).creation;
    update((ws) => putCreation(ws, copy));
    announce(`Started the song ${renderName(copy.name)}.`);
    toast(`New song: ${renderName(copy.name)}`);
    location.hash = `#/song/${copy.id}`;
  }
  function songsView(main) {
    const songs = studioSongs(app.ws);
    const beats = otherCreations(app.ws);
    main.append(h(
      "article",
      null,
      h("h1", { tabindex: "-1" }, "Songs"),
      songs.length ? h("ul", { class: "song-list" }, songs.slice().reverse().map(songCard)) : h("p", null, "No songs yet. ", h("a", { href: "#/new" }, "Write your first one"), " or start from a beat below."),
      h(
        "section",
        { class: "from-beat", "data-from-beat": "" },
        h("h2", null, "Turn a beat into a song"),
        h("p", { class: "small muted" }, "This makes a NEW song from a copy of the beat. The beat in your Drop the Beat library is not changed."),
        beats.length ? h("ul", { class: "song-list" }, beats.slice().reverse().map((c) => h(
          "li",
          { class: "song-card beat", "data-beat": c.id },
          h("div", { class: "song-head" }, h("h3", null, renderName(c.name)), h("p", { class: "small muted" }, `${describeCreation(c).bars} bar${describeCreation(c).bars === 1 ? "" : "s"} \xB7 ${c.tempo} BPM`)),
          button("Start a song from this beat", () => startFromBeat(getCreation(app.ws, c.id)), { class: "btn small", "data-action": "from-beat" })
        ))) : h("p", { class: "small" }, "Your Drop the Beat library has no beats yet.")
      )
    ));
  }
  function proBadge() {
    return svg("0 0 120 120", [
      s("circle", { cx: 60, cy: 60, r: 56, fill: "#2a2147", stroke: "#ffd166", "stroke-width": 4 }),
      s("circle", { cx: 60, cy: 60, r: 44, fill: "none", stroke: "#ffd166", "stroke-width": 1.5, "stroke-dasharray": "3 5" }),
      s("rect", { x: 56, y: 26, width: 8, height: 68, rx: 4, fill: "#0a111b" }),
      s("rect", { x: 44, y: 38, width: 32, height: 14, rx: 4, fill: "#ffd166" }),
      s("path", { d: "M38 84h44", stroke: "#ffd166", "stroke-width": 3, "stroke-linecap": "round" })
    ], { width: 96, height: 96, class: "pro-badge" });
  }
  function sessionsView(main) {
    const met = new Set(metSessions(app.ws));
    const all = met.size === SESSIONS.length;
    main.append(h(
      "article",
      null,
      h("h1", { tabindex: "-1" }, "Studio sessions"),
      knobsSays("BEEP. These are jobs I leave for you. Each one counts when one of your edits makes it happen, in any song on the desk. The songs I write never do them for you."),
      h("p", { class: "progress-line", "data-sessions-done": String(met.size) }, `${met.size} of ${SESSIONS.length} sessions done.`),
      all ? h("div", { class: "note ok pro", role: "status" }, proBadge(), h("p", null, h("strong", null, "Gold fader earned. "), "You finished every Studio session.")) : null,
      h("ol", { class: "session-grid" }, SESSIONS.map((ss, i) => h(
        "li",
        { class: ["session-card", met.has(ss.id) ? "done" : ""], "data-session": ss.id },
        h("h2", null, `${i + 1}. ${ss.title}`, met.has(ss.id) ? h("span", { class: "done-mark" }, " \u2713 Done") : h("span", { class: "todo-mark muted" }, " Not yet")),
        h("p", null, ss.ask),
        h("p", { class: "small muted" }, `Knobs: \u201C${ss.knobs}\u201D`)
      ))),
      h("p", null, studioSongs(app.ws).length ? h("a", { class: "btn primary", href: "#/songs" }, "Open a song to work on") : h("a", { class: "btn primary", href: "#/new" }, "Write a song to work on"))
    ));
  }

  // js/studio/views/wizard.js
  init_app();
  init_workspace();
  init_names();
  init_ids();
  init_songgen();
  var MOOD_COLOR = { chill: "hatC", bouncy: "kick", sunny: "clap", dreamy: "bass" };
  var previews = {};
  var preview = (mood) => previews[mood] = previews[mood] || generateSong({ mood, form: "short", random: seededBytes(7 + MOOD_IDS.indexOf(mood)) });
  function wizardView(main) {
    const state = { mood: "sunny", form: "short" };
    const moodGroup = h("div", { class: "mood-grid", role: "radiogroup", "aria-label": "Mood" });
    const formGroup = h("div", { class: "seg wrap", role: "radiogroup", "aria-label": "Song length" });
    const summary = h("p", { class: "small", "aria-live": "polite", "data-summary": "" });
    moodGroup.append(...MOOD_IDS.map((id) => {
      const m = MOODS[id];
      return h(
        "div",
        { class: ["mood-card", `lane-${MOOD_COLOR[id]}`], "data-mood": id },
        h(
          "button",
          {
            type: "button",
            role: "radio",
            class: "mood-pick",
            "aria-checked": "false",
            key: `mood-${id}`,
            on: { click: () => {
              state.mood = id;
              render();
            } }
          },
          h("span", { class: "mood-name" }, h("span", { class: "mark" }, "\u25CB "), m.label),
          h("span", { class: "small" }, m.blurb),
          h("span", { class: "small muted" }, `${m.tempo} BPM \xB7 chords ${m.prog.join(" \u2013 ")}`)
        ),
        exampleButton({ label: `Hear ${m.label}`, getCreation: () => preview(id), scope: "pattern", loops: 1, compact: true, key: `prev-${id}` })
      );
    }));
    function render() {
      for (const card of moodGroup.querySelectorAll(".mood-card")) {
        const on = card.dataset.mood === state.mood;
        card.classList.toggle("on", on);
        card.querySelector(".mood-pick").setAttribute("aria-checked", on ? "true" : "false");
        card.querySelector(".mark").textContent = on ? "\u25CF " : "\u25CB ";
      }
      formGroup.replaceChildren(...FORM_IDS.map((id) => h("button", {
        type: "button",
        role: "radio",
        class: "chip",
        key: `form-${id}`,
        "aria-checked": state.form === id ? "true" : "false",
        "data-form": id,
        on: { click: () => {
          state.form = id;
          render();
        } }
      }, `${FORMS[id].label}: ${FORMS[id].blurb}`)));
      summary.textContent = `Knobs will write a ${MOODS[state.mood].label.toLowerCase()} ${FORMS[state.form].label.toLowerCase()} at ${MOODS[state.mood].tempo} BPM.`;
    }
    const write = button("Write my song", () => {
      const c = generateSong({ mood: state.mood, form: state.form, random: defaultRandom, existingNames: allNames(app.ws) });
      update((ws) => putCreation(ws, c));
      announce(`Knobs wrote ${renderName(c.name)}.`);
      toast(`\u266A ${renderName(c.name)}`);
      location.hash = `#/song/${c.id}`;
    }, { class: "btn primary big", "data-action": "write-song" });
    main.append(h(
      "article",
      null,
      h("nav", { class: "crumbs", "aria-label": "Breadcrumb" }, h("a", { href: "#/" }, "Studio"), " \u203A New song"),
      h("h1", { tabindex: "-1" }, "New song"),
      knobsSays("BEEP. Pick a mood and a length. I will write drums, bass, chords and a tune. Then the desk is yours: change anything."),
      h("h2", null, "1. Mood"),
      moodGroup,
      h("h2", null, "2. Length"),
      formGroup,
      h("h2", null, "3. Write it"),
      summary,
      h("div", { class: "row" }, write, h("span", { class: "small muted" }, "It goes into your library as a new song. You can undo any change on the desk."))
    ));
    render();
  }

  // js/studio/views/desk.js
  init_app();

  // js/ui/widgets.js
  init_model();
  init_music();
  init_constants();
  init_sounds();
  init_limits();
  init_timeline();
  function createDoc({ get, set: set2, onError }) {
    const undo = [];
    let stamp = 0;
    const listeners2 = /* @__PURE__ */ new Set();
    const doc = {
      get,
      stamp: () => stamp,
      canUndo: () => undo.length > 0,
      onChange(fn) {
        listeners2.add(fn);
        return () => listeners2.delete(fn);
      },
      apply(fn) {
        const before = get();
        let after;
        try {
          after = fn(before);
        } catch (e) {
          if (e instanceof ModelError) {
            announce(e.message);
            if (onError) onError(e.message);
            return false;
          }
          throw e;
        }
        if (!after || after === before) return false;
        undo.push(before);
        if (undo.length > 100) undo.shift();
        stamp++;
        set2(after);
        for (const l of listeners2) l();
        return true;
      },
      undo() {
        if (!undo.length) return false;
        const prev = undo.pop();
        const cur = get();
        set2({ ...prev, revision: Math.min(1e9, cur.revision + 1) });
        stamp++;
        for (const l of listeners2) l();
        announce("Undone.");
        return true;
      }
    };
    return doc;
  }
  var patternLetter = (c, pid) => String.fromCharCode(65 + c.patterns.findIndex((p) => p.id === pid));
  function melodyGrid({ getCreation: getCreation2, apply, getPatternId, stepTicks = EIGHTH, rows = MELODY_ROWS, transportId, hint, label = "Melody" }) {
    const root = h("div", { class: "melody-editor" });
    const state = { bar: 0 };
    let playStep = -1;
    const pattern = () => getPattern(getCreation2(), getPatternId());
    function render() {
      const active2 = document.activeElement;
      const key = active2 && root.contains(active2) ? active2.dataset.key : null;
      const p = pattern();
      if (state.bar >= p.bars) state.bar = 0;
      const n = Math.floor(barTicks(p.meter) / stepTicks);
      const offset = state.bar * n;
      const map = laneMap(p, "melody", stepTicks);
      const kids = [];
      if (p.bars > 1) {
        kids.push(h(
          "div",
          { class: "bar-tabs", role: "radiogroup", "aria-label": "Bar" },
          Array.from({ length: p.bars }, (_, b) => h("button", {
            type: "button",
            role: "radio",
            class: "chip",
            key: `mbar-${b}`,
            "aria-checked": state.bar === b ? "true" : "false",
            on: { click: () => {
              state.bar = b;
              render();
            } }
          }, `Bar ${b + 1}`))
        ));
      }
      const table = h("div", { class: "melody-grid", role: "grid", "aria-label": `${label}: pitch rows, high at the top`, style: { "--steps": String(n) } });
      const sorted = [...rows].sort((a, b) => b - a);
      sorted.forEach((midi, r) => {
        const penta = PENTATONIC_PCS.includes(midi % 12);
        const row = h(
          "div",
          { class: ["mrow", penta ? "penta" : ""], role: "row" },
          h("span", { class: "mlabel", role: "rowheader" }, midiName(midi), penta ? h("span", { class: "penta-dot", "aria-label": " (pentatonic)" }, "\u2022") : null)
        );
        for (let i = 0; i < n; i++) {
          const step = offset + i;
          const evs2 = map.get(step) || [];
          const on = evs2.some((e) => e.midi === midi);
          const isHint = hint && hint() && hint().step === step + 1 && hint().midi === midi;
          row.append(h("button", {
            type: "button",
            role: "gridcell",
            class: ["mcell", on ? "on" : "", i % 2 === 0 ? "beat-start" : "", isHint ? "hint" : "", playStep === step ? "now" : ""],
            key: `m-${step}-${midi}`,
            "data-step": step + 1,
            "data-midi": midi,
            tabindex: r === 0 && i === 0 ? "0" : "-1",
            "aria-pressed": on ? "true" : "false",
            "aria-label": `${midiName(midi)}, step ${i + 1} of ${n}${p.bars > 1 ? ` in bar ${state.bar + 1}` : ""}, ${on ? "on" : "off"}${isHint ? ", hint" : ""}`,
            on: {
              click: () => apply((c) => setMelodyCell(c, getPatternId(), step, stepTicks, midi)),
              keydown: (e) => moveFocus(e, r, i, sorted.length, n)
            }
          }, h("span", { class: "mark", "aria-hidden": "true" }, on ? "\u25CF" : "")));
        }
        table.append(row);
      });
      kids.push(table);
      root.replaceChildren(...kids);
      if (key) {
        const el = root.querySelector(`[data-key="${CSS.escape(key)}"]`);
        if (el) el.focus({ preventScroll: true });
      }
    }
    function moveFocus(e, r, i, rowsN, n) {
      const dr = { ArrowUp: -1, ArrowDown: 1 }[e.key] || 0;
      const dc = { ArrowLeft: -1, ArrowRight: 1 }[e.key] || 0;
      if (!dr && !dc) return;
      e.preventDefault();
      const rowsEl = root.querySelectorAll(".mrow");
      const nr = Math.max(0, Math.min(rowsN - 1, r + dr));
      const nc = Math.max(0, Math.min(n - 1, i + dc));
      const target = rowsEl[nr].querySelectorAll(".mcell")[nc];
      root.querySelectorAll(".mcell").forEach((c) => {
        c.tabIndex = -1;
      });
      target.tabIndex = 0;
      target.focus();
    }
    track(onPlayheadWhile(root, (pos, sid) => {
      let s2 = -1;
      if (pos && sid === transportId && pos.timeline) s2 = Math.floor(heardTick(pos.timeline, pos.t) / stepTicks) % (Math.floor(barTicks(pattern().meter) / stepTicks) * pattern().bars);
      if (s2 !== playStep) {
        playStep = s2;
        root.querySelectorAll(".mcell.now").forEach((c) => c.classList.remove("now"));
        if (s2 >= 0) root.querySelectorAll(`.mcell[data-step="${s2 + 1}"]`).forEach((c) => c.classList.add("now"));
      }
    }));
    root.refresh = render;
    render();
    return root;
  }
  function chordBars({ getCreation: getCreation2, apply, getPatternId, palette = CHORD_NAMES, label = "Chords" }) {
    const root = h("div", { class: "chord-bars", role: "group", "aria-label": label });
    function render() {
      const active2 = document.activeElement;
      const key = active2 && root.contains(active2) ? active2.dataset.key : null;
      const p = getPattern(getCreation2(), getPatternId());
      const rows = [];
      for (let b = 0; b < p.bars; b++) {
        const cur = barChord(p, b);
        rows.push(h(
          "div",
          { class: "chord-bar" },
          h("span", { class: "bar-label" }, `Bar ${b + 1}`),
          h(
            "div",
            { class: "seg", role: "radiogroup", "aria-label": `Chord for bar ${b + 1}` },
            [null, ...palette].map((name) => h("button", {
              type: "button",
              role: "radio",
              class: "chip",
              key: `chord-${b}-${name || "none"}`,
              "data-bar": b + 1,
              "data-chord": name || "none",
              "aria-checked": !cur.custom && cur.name === name ? "true" : "false",
              on: {
                click: async () => {
                  if (cur.custom && !await confirmDialog({ title: "Replace custom notes?", body: "This bar has harmony notes that are not one of these chords. Replace them with this chord?", confirmLabel: "Replace" })) return;
                  apply((c) => setBarChord(c, getPatternId(), b, name));
                }
              }
            }, name || "None"))
          ),
          cur.custom ? h("span", { class: "small muted" }, "Custom notes (kept unless you choose a chord)") : null
        ));
      }
      root.replaceChildren(...rows);
      if (key) {
        const el = root.querySelector(`[data-key="${CSS.escape(key)}"]`);
        if (el) el.focus({ preventScroll: true });
      }
    }
    root.refresh = render;
    render();
    return root;
  }
  function tempoSwing({ getCreation: getCreation2, apply, setTempo: setTempo2, setSwing: setSwing2 }) {
    const root = h("div", { class: "tempo-swing row" });
    function render() {
      const c = getCreation2();
      const active2 = document.activeElement;
      const key = active2 && root.contains(active2) ? active2.dataset.key : null;
      root.replaceChildren(
        h(
          "label",
          { class: "slider" },
          h("span", null, `Tempo ${c.tempo} BPM`),
          // the usual 60-180 range stretches to fit a saved or imported tempo outside it (the save format allows
          // 40-240), so the slider never snaps it (review C6)
          h("input", {
            type: "range",
            min: String(Math.min(60, c.tempo)),
            max: String(Math.max(180, c.tempo)),
            step: "1",
            value: String(c.tempo),
            key: "tempo",
            "aria-valuetext": `${c.tempo} beats per minute`,
            on: { change: (e) => apply((x) => setTempo2(x, Number(e.target.value))) }
          })
        ),
        h(
          "label",
          { class: "slider" },
          h("span", null, `Swing ${c.swing}%`),
          h("input", {
            type: "range",
            min: "50",
            max: "75",
            step: "1",
            value: String(c.swing),
            key: "swing",
            "aria-valuetext": `${c.swing} percent`,
            on: { change: (e) => apply((x) => setSwing2(x, Number(e.target.value))) }
          })
        )
      );
      if (c.swing > 50 && !c.patterns.some((p) => p.events.some((e) => isSwungTick(e.on)))) {
        root.append(h("p", { class: "small muted swing-hint", "data-swing-hint": "" }, "Swing moves only the in-between sixteenths (steps 2, 4, 6\xA0\u2026). Put a note on one of them to hear the bounce."));
      }
      if (key) {
        const el = root.querySelector(`[data-key="${CSS.escape(key)}"]`);
        if (el) el.focus({ preventScroll: true });
      }
    }
    root.refresh = render;
    render();
    return root;
  }

  // js/ui/grid.js
  init_constants();
  init_model();
  init_music();
  init_music();
  init_sounds();
  init_timeline();
  var VEL_LEVELS = [{ v: 120, label: "loud" }, { v: 85, label: "medium" }, { v: 45, label: "soft" }];
  var velLabel = (v) => v >= 103 ? "loud" : v >= 65 ? "medium" : "soft";
  function stepGrid(opts) {
    const root = h("div", { class: "grid-editor" });
    const state = {
      part: opts.lanes[0].track,
      bar: 0,
      bassMode: "place",
      bassBrush: (opts.bassPitches || BASS_PENTATONIC)[0],
      bassSelected: null,
      chordBrush: (opts.chordPalette || CHORD_NAMES)[0],
      chordMode: "place",
      chordSelected: null,
      velMode: "place"
    };
    let playStep = -1;
    let playBar = -1;
    const pattern = () => getPattern(opts.getCreation(), opts.getPatternId());
    const stepsPerBar = () => Math.floor(barTicks(pattern().meter) / opts.stepTicks);
    const beatEvery = () => Math.max(1, Math.round(96 / opts.stepTicks) * (pattern().meter.den === 8 ? 0.5 : 1)) || 1;
    function render() {
      const active2 = document.activeElement;
      const key = active2 && root.contains(active2) ? active2.dataset.key : null;
      root.replaceChildren(build());
      if (key) {
        const el = root.querySelector(`[data-key="${CSS.escape(key)}"]`);
        if (el) el.focus({ preventScroll: true });
      }
    }
    if (opts.lanes.length > 1) {
      const compact = matchMedia("(max-width: 760px)");
      const onCompact = () => {
        const cell = root.querySelector(".lane:not(.selected) .cell:focus");
        if (!compact.matches || !cell) return;
        state.part = cell.dataset.track;
        render();
        const target = root.querySelector(".cell:focus");
        if (!target) return;
        for (const c of target.closest(".lane").querySelectorAll(".cell"))
          c.tabIndex = c === target ? 0 : -1;
        target.scrollIntoView({ block: "nearest", inline: "nearest" });
      };
      compact.addEventListener("change", onCompact);
      track(() => compact.removeEventListener("change", onCompact));
    }
    function build() {
      const p = pattern();
      const frag = document.createDocumentFragment();
      const picker = h(
        "div",
        { class: "part-picker", role: "radiogroup", "aria-label": "Part to edit" },
        opts.lanes.map((ln) => h("button", {
          type: "button",
          role: "radio",
          class: ["chip", `lane-${ln.track}`],
          key: `pick-${ln.track}`,
          "aria-checked": state.part === ln.track ? "true" : "false",
          on: { click: () => {
            state.part = ln.track;
            render();
          } }
        }, opts.chordLabel && ln.kind === "chord" ? opts.chordLabel : TRACK_LABELS[ln.track]))
      );
      frag.append(picker);
      if (opts.lanes.length > 1) frag.append(h("p", { class: "small muted part-hint", "data-part-hint": "" }, "You see one sound at a time. Pick another sound above to see its row."));
      if (p.bars > 1 && opts.barSelect !== false) {
        frag.append(h(
          "div",
          { class: "bar-tabs", role: "radiogroup", "aria-label": "Bar" },
          Array.from({ length: p.bars }, (_, b) => h("button", {
            type: "button",
            role: "radio",
            class: "chip",
            key: `bar-${b}`,
            "aria-checked": state.bar === b ? "true" : "false",
            on: { click: () => {
              state.bar = b;
              render();
            } }
          }, `Bar ${b + 1}`))
        ));
      }
      if (state.bar >= p.bars) state.bar = 0;
      const lanesWrap = h("div", { class: "lanes", "data-compact": opts.lanes.length > 1 ? "yes" : "no" });
      for (const ln of opts.lanes) lanesWrap.append(laneRow(ln, p));
      frag.append(lanesWrap);
      return frag;
    }
    function laneControls(ln) {
      if (ln.kind === "bass" && ln.editable !== false) {
        const pitches = opts.bassPitches || BASS_PENTATONIC;
        return h(
          "div",
          { class: "lane-tools" },
          h(
            "div",
            { class: "seg", role: "radiogroup", "aria-label": "Bass mode" },
            ["place", "pitch"].map((m) => h("button", {
              type: "button",
              role: "radio",
              class: "chip",
              key: `bassmode-${m}`,
              "aria-checked": state.bassMode === m ? "true" : "false",
              on: { click: () => {
                state.bassMode = m;
                render();
              } }
            }, m === "place" ? "Place notes" : "Set pitch"))
          ),
          h("p", { class: "small muted" }, state.bassMode === "place" ? "Tap a step to add or remove a bass note. New notes use the pitch chosen below." : state.bassSelected === null ? "Tap a bass note to select it, then choose its pitch. Notes are never removed in this mode." : `Step ${state.bassSelected + 1} selected \u2014 choose its pitch.`),
          h(
            "div",
            { class: "pitch-row", role: "radiogroup", "aria-label": "Bass pitch" },
            pitches.map((m) => h("button", {
              type: "button",
              role: "radio",
              class: "chip pitch",
              key: `bp-${m}`,
              "data-pitch": m,
              "aria-checked": selectedBassPitch() === m ? "true" : "false",
              on: { click: () => chooseBassPitch(m) }
            }, midiName(m)))
          ),
          h("p", { class: "tiny muted" }, "These notes come from the C major pentatonic scale, which often sits well together \u2014 but trust your ears.")
        );
      }
      if (ln.kind === "chord" && ln.editable !== false) {
        const pal = opts.chordPalette || CHORD_NAMES;
        return h(
          "div",
          { class: "lane-tools" },
          h(
            "div",
            { class: "seg", role: "radiogroup", "aria-label": "Chord mode" },
            ["place", "set"].map((m) => h("button", {
              type: "button",
              role: "radio",
              class: "chip",
              key: `chordmode-${m}`,
              "aria-checked": state.chordMode === m ? "true" : "false",
              on: { click: () => {
                state.chordMode = m;
                render();
              } }
            }, m === "place" ? "Place chords" : "Change chord"))
          ),
          h(
            "div",
            { class: "pitch-row", role: "radiogroup", "aria-label": "Chord" },
            pal.map((name) => h("button", {
              type: "button",
              role: "radio",
              class: "chip pitch",
              key: `cb-${name}`,
              "aria-checked": state.chordBrush === name ? "true" : "false",
              on: { click: () => chooseChord(name) }
            }, name))
          )
        );
      }
      if (ln.kind === "drum" && ln.track === "perc" && opts.percSelect !== false && ln.editable !== false) {
        const t = getTrack(opts.getCreation(), "perc");
        return h(
          "div",
          { class: "lane-tools" },
          h(
            "label",
            { class: "inline" },
            "Percussion sound ",
            h("select", {
              key: "perc-sound",
              on: { change: (e) => opts.apply((c) => setTrack(c, "perc", { sound: e.target.value })) }
            }, TRACK_SOUNDS.perc.map((sid) => h("option", { value: sid, selected: t.sound === sid }, SOUNDS[sid].label)))
          )
        );
      }
      if (opts.velocity && ln.kind === "drum" && ln.editable !== false) {
        return h(
          "div",
          { class: "lane-tools" },
          h(
            "div",
            { class: "seg", role: "radiogroup", "aria-label": "Tap mode" },
            [["place", "Add / remove hits"], ["vel", "Change loudness"]].map(([m, label]) => h("button", {
              type: "button",
              role: "radio",
              class: "chip",
              key: `velmode-${m}`,
              "aria-checked": state.velMode === m ? "true" : "false",
              on: { click: () => {
                state.velMode = m;
                render();
              } }
            }, label))
          ),
          h("p", { class: "small muted" }, state.velMode === "vel" ? "Tap a hit to cycle loud \u2192 medium \u2192 soft." : "Tap to add or remove hits.")
        );
      }
      return null;
    }
    function selectedBassPitch() {
      if (state.bassMode === "pitch" && state.bassSelected !== null) {
        const evs2 = laneMap(pattern(), "bass", opts.stepTicks).get(state.bassSelected + state.bar * stepsPerBar());
        if (evs2 && evs2.length) return evs2[0].midi;
      }
      return state.bassBrush;
    }
    function chooseBassPitch(m) {
      state.bassBrush = m;
      if (state.bassMode === "pitch" && state.bassSelected !== null) {
        const step = state.bassSelected + state.bar * stepsPerBar();
        opts.apply((c) => setStepPitch(c, opts.getPatternId(), "bass", step, opts.stepTicks, m));
      }
      render();
    }
    function chooseChord(name) {
      state.chordBrush = name;
      if (state.chordMode === "set" && state.chordSelected !== null) {
        const on = (state.chordSelected + state.bar * stepsPerBar()) * opts.stepTicks;
        if (harmonyAt(pattern(), on).length) opts.apply((c) => setChordAt(c, opts.getPatternId(), on, opts.stepTicks, name));
      }
      render();
    }
    function laneRow(ln, p) {
      const n = stepsPerBar();
      const offset = state.bar * n;
      const map = laneMap(p, ln.kind === "chord" ? "harmony" : ln.track, opts.stepTicks);
      const editable = ln.editable !== false;
      const label = ln.kind === "chord" ? opts.chordLabel || "Chords" : TRACK_LABELS[ln.track];
      const tr = getTrack(opts.getCreation(), ln.track === "chord" ? "harmony" : ln.track);
      const cells3 = [];
      const beat = beatEvery();
      for (let i = 0; i < n; i++) {
        const step = offset + i;
        const evs2 = map.get(step) || [];
        const on = evs2.length > 0;
        let text = "";
        let desc = on ? "on" : "off";
        if (ln.kind === "bass" && on) {
          text = midiName(evs2[0].midi);
          desc = midiName(evs2[0].midi);
        }
        if (ln.kind === "chord" && on) {
          const nm = recognizeChord(evs2.map((e) => e.midi));
          text = nm || "\u266A";
          desc = nm ? `${nm} chord` : "custom chord";
        }
        if (opts.velocity && on && ln.kind === "drum") {
          text = velLabel(evs2[0].vel)[0].toUpperCase();
          desc = `on, ${velLabel(evs2[0].vel)}`;
        }
        const selected = ln.kind === "bass" && state.bassMode === "pitch" && state.bassSelected === i || ln.kind === "chord" && state.chordMode === "set" && state.chordSelected === i;
        const isHint = opts.hint && opts.hint.track === ln.track && opts.hint.step === step + 1;
        const beatNo = Math.floor(i / beat) + 1;
        const cls = [
          "cell",
          on ? "on" : "",
          i % beat === 0 ? "beat-start" : "",
          selected ? "selected" : "",
          isHint ? "hint" : "",
          playBar === state.bar && playStep === i ? "now" : "",
          opts.velocity && on ? `vel-${velLabel(evs2[0].vel)}` : ""
        ];
        cells3.push(h("button", {
          type: "button",
          class: cls,
          key: `cell-${ln.track}-${step}`,
          "data-track": ln.track,
          "data-step": step + 1,
          tabindex: i === 0 ? "0" : "-1",
          "aria-pressed": on ? "true" : "false",
          "aria-label": `${label}, step ${i + 1} of ${n}${p.bars > 1 ? ` in bar ${state.bar + 1}` : ""} (beat ${beatNo}), ${desc}${selected ? ", selected" : ""}${isHint ? ", hint" : ""}`,
          "aria-disabled": editable ? null : "true",
          on: {
            click: () => editable && cellClick(ln, step, i, on),
            keydown: (e) => cellKey(e, ln, i, n)
          }
        }, h("span", { class: "mark", "aria-hidden": "true" }, on ? text || "\u25CF" : ""), isHint ? h("span", { class: "hint-flag", "aria-hidden": "true" }, "?") : null));
      }
      return h(
        "div",
        { class: ["lane", `lane-${ln.track}`, state.part === ln.track ? "selected" : "", editable ? "" : "locked"], "data-lane": ln.track },
        h(
          "div",
          { class: "lane-head" },
          h("span", { class: "lane-name" }, label, editable ? "" : " (listen only)", tr && tr.mute ? " \u2014 muted" : ""),
          state.part === ln.track ? laneControls(ln) : null
        ),
        h("div", { class: "cells", role: "group", "aria-label": `${label} steps`, style: { "--steps": String(n), "--cols-mid": String(n > 8 ? n / 2 : n), "--cols-narrow": String(n % 4 === 0 && n > 8 ? 4 : n > 8 ? n / 2 : n) } }, cells3)
      );
    }
    function cellClick(ln, step, i, on) {
      state.part = ln.track;
      const pid = opts.getPatternId();
      if (ln.kind === "bass") {
        if (state.bassMode === "pitch") {
          if (on) state.bassSelected = i;
          render();
          return;
        }
        opts.apply((c) => toggleStep(c, pid, "bass", step, opts.stepTicks, { midi: state.bassBrush }));
        return;
      }
      if (ln.kind === "chord") {
        if (state.chordMode === "set") {
          if (on) state.chordSelected = i;
          render();
          return;
        }
        opts.apply((c) => toggleChordStep(c, pid, step, opts.stepTicks, state.chordBrush));
        return;
      }
      if (opts.velocity && state.velMode === "vel") {
        if (!on) return;
        const cur = laneMap(pattern(), ln.track, opts.stepTicks).get(step)[0].vel;
        const idx = VEL_LEVELS.findIndex((l) => l.label === velLabel(cur));
        const next = VEL_LEVELS[(idx + 1) % VEL_LEVELS.length].v;
        opts.apply((c) => setVelocity(c, pid, ln.track, step, opts.stepTicks, next));
        return;
      }
      opts.apply((c) => toggleStep(c, pid, ln.track, step, opts.stepTicks, { vel: opts.velocity ? 120 : 100 }));
    }
    function cellKey(e, ln, i, n) {
      const lanes = [...root.querySelectorAll(".lane")].filter((l) => getComputedStyle(l).display !== "none");
      const laneEl = e.currentTarget.closest(".lane");
      const cellsOf = (l) => [...l.querySelectorAll(".cell")];
      let target = null;
      if (e.key === "ArrowRight") target = cellsOf(laneEl)[Math.min(n - 1, i + 1)];
      else if (e.key === "ArrowLeft") target = cellsOf(laneEl)[Math.max(0, i - 1)];
      else if (e.key === "Home") target = cellsOf(laneEl)[0];
      else if (e.key === "End") target = cellsOf(laneEl)[n - 1];
      else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        const li = lanes.indexOf(laneEl);
        const nl = lanes[li + (e.key === "ArrowDown" ? 1 : -1)];
        if (nl) target = cellsOf(nl)[i];
      }
      if (target) {
        e.preventDefault();
        for (const c of cellsOf(target.closest(".lane"))) c.tabIndex = -1;
        target.tabIndex = 0;
        target.focus();
      }
    }
    track(onPlayheadWhile(root, (pos, sourceId) => {
      let s2 = -1;
      let b = -1;
      if (pos && sourceId === opts.transportId && pos.timeline) {
        const tick = heardTick(pos.timeline, pos.t);
        const p = pattern();
        const bt = barTicks(p.meter);
        b = Math.floor(tick / bt) % p.bars;
        s2 = Math.floor(tick % bt / opts.stepTicks);
      }
      if (s2 !== playStep || b !== playBar) {
        playStep = s2;
        playBar = b;
        root.querySelectorAll(".cell.now").forEach((c) => c.classList.remove("now"));
        if (s2 >= 0 && b === state.bar) root.querySelectorAll(".lane").forEach((l) => {
          const c = l.querySelectorAll(".cell")[s2];
          if (c) c.classList.add("now");
        });
      }
    }));
    root.refresh = render;
    root.state = state;
    render();
    return root;
  }

  // js/audio/wav.js
  init_graph();
  init_timeline();
  init_limits();
  init_constants();
  init_ids();
  function estimateRender(timeline, sampleRate = RENDER.sampleRate, extraSeconds = 0) {
    const seconds = timeline.end + 0.1 + extraSeconds;
    const frames = Math.ceil(seconds * sampleRate);
    const floatBytes = frames * RENDER.channels * 4;
    const wavBytes = frames * RENDER.channels * 2 + 44;
    return { seconds, frames, floatBytes, wavBytes, totalBytes: floatBytes + wavBytes };
  }
  function renderBudget() {
    const mem = typeof navigator !== "undefined" ? navigator.deviceMemory : void 0;
    return mem && mem < 4 ? RENDER.lowMemoryBudgetBytes : RENDER.defaultBudgetBytes;
  }
  async function renderTimeline(timeline, { sampleRate = RENDER.sampleRate, trim = 1, protect = false, extraSeconds = 0, log = null } = {}) {
    const length = Math.ceil((timeline.end + 0.1 + extraSeconds) * sampleRate);
    const OAC = globalThis.OfflineAudioContext || globalThis.webkitOfflineAudioContext;
    const ctx = new OAC(RENDER.channels, length, sampleRate);
    const graph = createGraph(ctx, { protect, trim, log });
    for (const ev of timeline.events) graph.playEvent(ev, ev.t);
    const buf = await ctx.startRendering();
    return { channels: [buf.getChannelData(0), buf.getChannelData(1)], sampleRate, length };
  }
  function analyse(render) {
    let peak = 0;
    let finite = true;
    let lastLoud = -1;
    for (const ch of render.channels) {
      for (let i = 0; i < ch.length; i++) {
        const v = ch[i];
        if (!Number.isFinite(v)) {
          finite = false;
          continue;
        }
        const a = v < 0 ? -v : v;
        if (a > peak) peak = a;
        if (a > RENDER.silenceThreshold && i > lastLoud) lastLoud = i;
      }
    }
    return { peak, finite, lastLoudFrame: lastLoud };
  }
  function encodeWav(render, { seed = 24301 } = {}) {
    const { channels, sampleRate } = render;
    const frames = channels[0].length;
    const nch = channels.length;
    const dataBytes = frames * nch * 2;
    const buf = new ArrayBuffer(44 + dataBytes);
    const v = new DataView(buf);
    const w = (o2, s2) => {
      for (let i = 0; i < s2.length; i++) v.setUint8(o2 + i, s2.charCodeAt(i));
    };
    w(0, "RIFF");
    v.setUint32(4, 36 + dataBytes, true);
    w(8, "WAVE");
    w(12, "fmt ");
    v.setUint32(16, 16, true);
    v.setUint16(20, 1, true);
    v.setUint16(22, nch, true);
    v.setUint32(24, sampleRate, true);
    v.setUint32(28, sampleRate * nch * 2, true);
    v.setUint16(32, nch * 2, true);
    v.setUint16(34, 16, true);
    w(36, "data");
    v.setUint32(40, dataBytes, true);
    const rnd = mulberry32(seed);
    let o = 44;
    let maxInt = 0;
    for (let i = 0; i < frames; i++) {
      for (let c = 0; c < nch; c++) {
        const x = channels[c][i];
        const dither = rnd() - rnd();
        let s2 = Math.round(x * 32767 + dither);
        if (s2 > 32767) s2 = 32767;
        else if (s2 < -32768) s2 = -32768;
        const a = s2 < 0 ? -s2 : s2;
        if (a > maxInt) maxInt = a;
        v.setInt16(o, s2, true);
        o += 2;
      }
    }
    return { buffer: buf, pcmPeak: maxInt / 32768 };
  }
  var dbfs = (x) => x > 0 ? 20 * Math.log10(x) : -Infinity;
  async function exportWav(creation, { scope: scope2 = "pattern", loops = 1, trim = 1, budget = renderBudget(), onProgress } = {}) {
    const timeline = buildTimeline(creation, { scope: scope2, loops });
    if (!timeline.events.length) return { state: "FAILED", reason: "empty", message: "There are no audible notes to export." };
    let extra = 0;
    for (let attempt = 0; attempt <= RENDER.tailExtendAttempts; attempt++) {
      const est = estimateRender(timeline, RENDER.sampleRate, extra);
      if (est.seconds > RENDER.maxSeconds + RENDER.tailExtendSeconds * RENDER.tailExtendAttempts || est.totalBytes > budget) {
        return {
          state: "FAILED",
          reason: "too-large",
          estimate: est,
          message: `This export needs about ${Math.ceil(est.totalBytes / 1048576)} MB of memory (${Math.round(est.seconds)} seconds of audio), which is more than this device can safely use. Your creation is kept unchanged; nothing was shortened.`
        };
      }
      if (onProgress) onProgress({ attempt, seconds: est.seconds });
      let render;
      try {
        render = await renderTimeline(timeline, { trim, extraSeconds: extra });
      } catch (e) {
        return { state: "FAILED", reason: "render-error", message: `The browser could not render this audio (${e && e.message}). Your creation is unchanged.` };
      }
      const a = analyse(render);
      if (!a.finite) return { state: "FAILED", reason: "nonfinite", message: "The render produced invalid samples, so it was rejected." };
      const guardFrames = Math.ceil(RENDER.tailGuardSeconds * render.sampleRate);
      if (a.lastLoudFrame >= render.length - guardFrames) {
        extra += RENDER.tailExtendSeconds;
        continue;
      }
      if (a.peak > CEILING) {
        const suggestedTrim = trim * (CEILING / a.peak) * 0.97;
        return {
          state: "FAILED",
          reason: "over-ceiling",
          peak: a.peak,
          peakDb: dbfs(a.peak),
          trim,
          suggestedTrim,
          reduceDb: dbfs(suggestedTrim / trim),
          message: `This mix peaks at ${dbfs(a.peak).toFixed(1)} dBFS, above the \u22121 dBFS limit.`
        };
      }
      const wav = encodeWav(render);
      if (wav.pcmPeak > CEILING) {
        const suggestedTrim = trim * (CEILING / wav.pcmPeak) * 0.97;
        return { state: "FAILED", reason: "over-ceiling", peak: wav.pcmPeak, peakDb: dbfs(wav.pcmPeak), trim, suggestedTrim, reduceDb: dbfs(suggestedTrim / trim), message: "After conversion to 16-bit, the file would peak above \u22121 dBFS." };
      }
      return {
        state: "READY",
        blob: new Blob([wav.buffer], { type: "audio/wav" }),
        bytes: wav.buffer.byteLength,
        seconds: render.length / render.sampleRate,
        musicSeconds: timeline.musicEnd,
        peak: a.peak,
        pcmPeak: wav.pcmPeak,
        peakDb: dbfs(wav.pcmPeak),
        trim,
        revision: creation.revision,
        tailExtendedBy: extra
      };
    }
    return { state: "FAILED", reason: "tail", message: "A sound kept ringing past the end of the render, so the export was stopped rather than cut short." };
  }

  // js/core/midi.js
  init_constants();
  init_timeline();
  init_names();
  var CHANNEL = Object.freeze({ kick: 9, snare: 9, clap: 9, hatC: 9, hatO: 9, perc: 9, bass: 0, melody: 1, harmony: 2 });
  var DRUM_NOTES = Object.freeze({
    "dtb.kick.v1": 36,
    "dtb.snare.v1": 38,
    "dtb.clap.v1": 39,
    "dtb.hatc.v1": 42,
    "dtb.hato.v1": 46,
    "dtb.clave.v1": 75,
    "dtb.cowbell.v1": 56,
    "dtb.shaker.v1": 70
  });
  var GM_PROGRAM = Object.freeze({
    "dtb.bass.v1": 38,
    "dtb.sub.v1": 38,
    "dtb.lead.v1": 80,
    "dtb.square.v1": 80,
    "dtb.pluck.v1": 45,
    "dtb.keys.v1": 4,
    "dtb.pad.v1": 88
  });
  var ascii = (s2) => Array.from(s2, (ch) => ch.charCodeAt(0) & 127);
  var u16 = (n) => [n >>> 8 & 255, n & 255];
  var u32 = (n) => [n >>> 24 & 255, n >>> 16 & 255, n >>> 8 & 255, n & 255];
  function varint(n) {
    const out = [n & 127];
    n = Math.floor(n / 128);
    while (n > 0) {
      out.unshift(n & 127 | 128);
      n = Math.floor(n / 128);
    }
    return out;
  }
  var meta = (type, data) => [255, type, ...varint(data.length), ...data];
  function tempoBytes(tempo) {
    const us = Math.round(6e7 / tempo);
    return [us >>> 16 & 255, us >>> 8 & 255, us & 255];
  }
  function serializeTrack(events) {
    const out = [];
    let last = 0;
    for (const e of events) {
      out.push(...varint(e.tick - last), ...e.bytes);
      last = e.tick;
    }
    out.push(0, 255, 47, 0);
    return out;
  }
  function chunk(id, body) {
    return [...ascii(id), ...u32(body.length), ...body];
  }
  function encodeMidi(creation, timeline) {
    const spt = timeline.secPerTick;
    const toTick = (sec) => Math.round(sec / spt);
    const conductor = [
      { tick: 0, bytes: meta(3, ascii(renderName(creation.name))) },
      { tick: 0, bytes: meta(81, tempoBytes(creation.tempo)) }
    ];
    let meterKey = null;
    for (const bar of timeline.bars) {
      const key = `${bar.meter.num}/${bar.meter.den}`;
      if (key === meterKey) continue;
      meterKey = key;
      conductor.push({ tick: toTick(bar.t), bytes: meta(88, [bar.meter.num, Math.round(Math.log2(bar.meter.den)), 24, 8]) });
    }
    conductor.sort((a, b) => a.tick - b.tick);
    const bodies = TRACK_IDS.map((id) => {
      const chan = CHANNEL[id];
      const events = [];
      const mine = timeline.events.filter((e) => e.track === id);
      if (mine.length && !DRUM_TRACKS.includes(id) && GM_PROGRAM[mine[0].sound] !== void 0) {
        events.push({ tick: 0, ord: -1, bytes: [192 | chan, GM_PROGRAM[mine[0].sound]] });
      }
      for (const ev of mine) {
        const on = toTick(ev.t);
        const off = on + Math.max(1, Math.round(ev.dur / spt));
        const vel = Math.min(127, Math.max(1, Math.round(ev.vel * 127)));
        const pitch = ev.midi !== void 0 ? ev.midi : DRUM_NOTES[ev.sound] ?? 60;
        events.push({ tick: on, ord: 1, bytes: [144 | chan, pitch, vel] });
        events.push({ tick: off, ord: 0, bytes: [128 | chan, pitch, 64] });
      }
      events.sort((a, b) => a.tick - b.tick || a.ord - b.ord);
      return serializeTrack([{ tick: 0, bytes: meta(3, ascii(TRACK_LABELS[id])) }, ...events]);
    });
    const tracks = [serializeTrack(conductor), ...bodies];
    const all = [...ascii("MThd"), ...u32(6), ...u16(1), ...u16(tracks.length), ...u16(PPQ)];
    for (const body of tracks) all.push(...chunk("MTrk", body));
    return Uint8Array.from(all);
  }
  function exportMidi(creation, { scope: scope2 = "pattern", patternId, loops = 1 } = {}) {
    const timeline = buildTimeline(creation, { scope: scope2, patternId, loops });
    if (!timeline.events.length) {
      return { state: "FAILED", reason: "empty", message: "There are no notes to export." };
    }
    const bytes = encodeMidi(creation, timeline);
    return { state: "READY", bytes, revision: creation.revision, eventCount: timeline.events.length, musicEnd: timeline.musicEnd };
  }

  // js/ui/exporter.js
  init_names();
  init_codes();
  init_app();
  var fileSafe = (s2) => s2.replace(/[^A-Za-z0-9 -]/g, "").trim() || "Drop the Beat";
  function openExportDialog(getCreation2) {
    const c0 = getCreation2();
    const hasArrangement = c0.sections.length > 0;
    const state = { scope: hasArrangement ? "arrangement" : "pattern", loops: 4, trim: 1, result: null, busy: false };
    const box = h("div", { class: "export" });
    function render() {
      const c = getCreation2();
      const stale = state.result && state.result.state === "READY" && state.result.revision !== c.revision;
      const opts = h(
        "fieldset",
        { class: "export-opts" },
        h("legend", null, "What to export"),
        ...[1, 2, 4, 8].map((n) => h(
          "label",
          { class: "radio" },
          h("input", {
            type: "radio",
            name: "exp-scope",
            value: `loop-${n}`,
            checked: state.scope === "pattern" && state.loops === n,
            on: { change: () => {
              state.scope = "pattern";
              state.loops = n;
              state.result = null;
              state.trim = 1;
              render();
            } }
          }),
          ` Main loop \xD7 ${n}`
        )),
        hasArrangement ? h(
          "label",
          { class: "radio" },
          h("input", {
            type: "radio",
            name: "exp-scope",
            value: "arrangement",
            checked: state.scope === "arrangement",
            on: { change: () => {
              state.scope = "arrangement";
              state.result = null;
              state.trim = 1;
              render();
            } }
          }),
          " The whole arrangement"
        ) : null
      );
      const kids = [opts];
      if (state.busy) kids.push(h("p", { class: "status", role: "status", "aria-busy": "true" }, "Rendering\u2026"));
      else kids.push(button(state.result ? "Render again" : "Render WAV", () => run(), { class: "btn primary", "data-action": "render" }));
      kids.push(button("Download MIDI", () => downloadMidi(getCreation2()), { class: "btn", "data-action": "download-midi" }));
      kids.push(h("p", { class: "small muted", "data-midi-status": "" }, ""));
      const r = state.result;
      if (r && !state.busy) {
        if (r.state === "READY" && !stale) {
          kids.push(h(
            "div",
            { class: "note ok", role: "status", "data-export-state": "READY" },
            h("p", null, `Ready: ${r.seconds.toFixed(1)} seconds (${(r.bytes / 1048576).toFixed(1)} MB), peak ${r.peakDb.toFixed(1)} dBFS.${r.trim < 1 ? ` Export level lowered by ${(-dbfs(r.trim)).toFixed(1)} dB.` : ""}`),
            h(
              "div",
              { class: "row" },
              button("Share or save WAV", () => share(r, c), { class: "btn primary", "data-action": "share" }),
              button("Download WAV", () => download(r, c), { class: "btn", "data-action": "download" })
            ),
            h("p", { class: "small muted", "data-share-status": "" }, "")
          ));
        } else if (stale) {
          kids.push(h("div", { class: "note warn", role: "status", "data-export-state": "STALE" }, "Your creation changed after this render. Render again to export the latest version."));
        } else if (r.state === "FAILED") {
          kids.push(h(
            "div",
            { class: "note warn", role: "alert", "data-export-state": "FAILED", "data-reason": r.reason },
            h("p", null, r.message),
            r.reason === "over-ceiling" ? button(`Lower the export level by ${(-r.reduceDb).toFixed(1)} dB and render again`, () => {
              state.trim = r.suggestedTrim;
              run();
            }, { class: "btn", "data-action": "reduce" }) : null
          ));
        }
      }
      kids.push(h("p", { class: "small muted" }, "Exports keep every note and let sounds ring out fully. Your device decides where shared or downloaded files end up."));
      const scopeFocused = box.contains(document.activeElement) && document.activeElement.matches('input[name="exp-scope"]');
      box.replaceChildren(...kids);
      if (scopeFocused) box.querySelector('input[name="exp-scope"]:checked')?.focus();
    }
    async function run() {
      state.busy = true;
      state.result = null;
      render();
      state.result = await exportWav(getCreation2(), { scope: state.scope, loops: state.loops, trim: state.trim });
      state.busy = false;
      render();
      const focusEl = box.querySelector("[data-export-state] button, [data-export-state]");
      if (focusEl) {
        focusEl.tabIndex = focusEl.tabIndex < 0 ? -1 : focusEl.tabIndex;
        focusEl.focus();
      }
    }
    const statusEl = () => box.querySelector("[data-share-status]");
    const isStale = (r) => getCreation2().revision !== r.revision;
    async function share(r, c) {
      if (isStale(r)) {
        render();
        return;
      }
      const file = new File([r.blob], `${fileSafe(renderName(c.name))}.wav`, { type: "audio/wav" });
      if (navigator.canShare && navigator.share && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: renderName(c.name) });
          statusEl().textContent = "Handed to your device.";
        } catch (e) {
          statusEl().textContent = e && e.name === "AbortError" ? "Share cancelled." : "Sharing did not work here. Use Download WAV instead.";
        }
      } else {
        download(r, c);
      }
    }
    function download(r, c) {
      if (isStale(r)) {
        render();
        return;
      }
      downloadBlob(`${fileSafe(renderName(c.name))}.wav`, r.blob);
      statusEl().textContent = "Handed to your browser\u2019s downloads. On iPhone, look in the Files app (Downloads).";
    }
    function downloadMidi(c) {
      const r = exportMidi(c, { scope: state.scope, loops: state.loops });
      const el = box.querySelector("[data-midi-status]");
      if (r.state !== "READY") {
        if (el) el.textContent = r.message;
        return;
      }
      downloadBlob(`${fileSafe(renderName(c.name))}.mid`, new Blob([r.bytes], { type: "audio/midi" }));
      if (el) el.textContent = "Handed to your browser\u2019s downloads. On iPhone, look in the Files app (Downloads).";
    }
    render();
    let lastRevision = c0.revision;
    const off = onChange(() => {
      const c = getCreation2();
      if (c && c.revision !== lastRevision) {
        lastRevision = c.revision;
        if (!state.busy) render();
      }
    });
    openDialog({ title: `Export \u201C${renderName(c0.name)}\u201D as WAV`, body: box, className: "wide", onClose: off });
  }
  function shareLinkFor(c) {
    const base = location.href.split("#")[0];
    return base + shareFragment(c);
  }
  function openShareDialog(c) {
    let link;
    try {
      link = shareLinkFor(c);
    } catch (e) {
      openDialog({ title: "Cannot share", body: h("p", null, e.message) });
      return;
    }
    const status = h("p", { class: "small", role: "status" });
    const long = link.length > 8e3;
    openDialog({
      title: `Share \u201C${renderName(c.name)}\u201D`,
      className: "wide",
      body: [
        h("p", null, "This link contains only this creation \u2014 not your progress, settings or other creations. Anyone who opens it can listen and remix their own copy. You decide where it goes."),
        h("label", { class: "block" }, "Link", h("textarea", { readonly: true, rows: "3", class: "code", value: link, "data-share-link": "" })),
        long ? h("p", { class: "note warn" }, "This link is long, so some apps may cut it off. You can also download a creation code file.") : null,
        status
      ],
      actions: (close) => [
        navigator.share ? button("Share link\u2026", async () => {
          try {
            await navigator.share({ url: link, title: renderName(c.name) });
            status.textContent = "Handed to your device.";
          } catch (e) {
            status.textContent = e && e.name === "AbortError" ? "Share cancelled." : "Sharing did not work here. Copy the link instead.";
          }
        }, { class: "btn primary" }) : null,
        button("Copy link", async () => {
          try {
            await navigator.clipboard.writeText(link);
            status.textContent = "Link copied.";
          } catch {
            status.textContent = "Copy was blocked. Select the link text and copy it yourself.";
          }
        }, { class: "btn" }),
        button("Download creation code", () => {
          downloadText(`${fileSafe(renderName(c.name))} creation code.txt`, encodeCode("C", c));
          status.textContent = "Handed to your browser\u2019s downloads.";
        }, { class: "btn" }),
        button("Close", () => close(), { class: "btn" })
      ].filter(Boolean)
    });
  }

  // js/studio/views/desk.js
  init_engine();
  init_workspace();
  init_names();
  init_ids();
  init_model();
  init_constants();
  init_music();
  init_sounds();
  init_limits();
  init_hpf();
  init_songgen();
  init_sessions();

  // js/core/vibe.js
  init_model();
  init_scoring();
  init_constants();
  init_timeline();
  var set = (c, track2) => {
    const p = getPattern(c, c.main);
    return p ? laneCells(p, track2, SIXTEENTH) : /* @__PURE__ */ new Set();
  };
  var steps = (s2) => [...s2].map(Number);
  var hasAll = (s2, list) => list.every((n) => s2.has(String(n)));
  var FEATURES = Object.freeze([
    { id: "pulse", name: "a steady kick", why: "the kick gives everyone a beat to step to" },
    { id: "four", name: "four on the floor", why: "a kick on every beat makes people move on every count" },
    { id: "backbeat", name: "a backbeat", why: "a snare or clap on beats 2 and 4 is where people clap along" },
    { id: "drive", name: "driving hats", why: "hats on every eighth keep the loop moving forward" },
    { id: "offhats", name: "off-beat hats", why: "open hats between the beats give that lift-up, dance-floor feel" },
    { id: "synco", name: "syncopation", why: "hits between the beats surprise the ear and make people bounce" },
    { id: "bassLock", name: "a locked-in bass", why: "bass notes landing with the kick make the low end hit together" },
    { id: "swing", name: "swing", why: "delaying every second sixteenth makes the groove bounce instead of march" },
    { id: "perc", name: "percussion colour", why: "a clave, cowbell or shaker adds a pattern people latch onto" }
  ]);
  var NAME = Object.fromEntries(FEATURES.map((f) => [f.id, f]));
  var CROWD_POINTS = Object.freeze({ pulse: 18, four: 10, backbeat: 18, drive: 10, offhats: 8, synco: 10, bassLock: 10, swing: 6, perc: 6 });
  var CROWD_BUSY_FROM = 60;
  var CROWD_BUSY_MAX = 25;
  var CROWD_TOP = Object.values(CROWD_POINTS).reduce((a, b) => a + b, 0);
  function readGroove(c) {
    const kick = set(c, "kick");
    const snare = set(c, "snare");
    const clap = set(c, "clap");
    const hatC = set(c, "hatC");
    const hatO = set(c, "hatO");
    const perc = set(c, "perc");
    const p = getPattern(c, c.main);
    const bass2 = p ? p.events.filter((e) => e.track === "bass") : [];
    const kickOn = new Set(p ? p.events.filter((e) => e.track === "kick").map((e) => e.on) : []);
    const back = /* @__PURE__ */ new Set([...snare, ...clap]);
    const hats = /* @__PURE__ */ new Set([...hatC, ...hatO]);
    const swungHit = p ? p.events.some((e) => isSwungTick(e.on)) : false;
    const total = kick.size + snare.size + clap.size + hatC.size + hatO.size + perc.size;
    const f = {
      pulse: kick.size >= 2,
      four: hasAll(kick, [1, 5, 9, 13]),
      backbeat: hasAll(back, [5, 13]),
      drive: hasAll(hats, [1, 3, 5, 7, 9, 11, 13, 15]),
      offhats: hasAll(hatO, [3, 7, 11, 15]),
      synco: steps(kick).some((n) => (n - 1) % 4 !== 0) || steps(back).some((n) => n % 2 === 0),
      bassLock: bass2.filter((e) => kickOn.has(e.on)).length >= 2,
      swing: c.swing >= 58 && hats.size >= 4 && swungHit,
      perc: perc.size >= 3
    };
    const weights = CROWD_POINTS;
    let energy = 0;
    for (const [k, on] of Object.entries(f)) if (on) energy += weights[k];
    if (total > CROWD_BUSY_FROM) energy -= Math.min(CROWD_BUSY_MAX, total - CROWD_BUSY_FROM);
    if (total === 0) energy = 0;
    energy = Math.max(0, Math.min(100, energy));
    const mood = energy >= 75 ? "The whole courtyard is dancing" : energy >= 50 ? "Heads are nodding, feet are moving" : energy >= 25 ? "A few people are tapping along" : total ? "The crowd is listening, waiting for a groove" : "Silence. The crowd is waiting";
    return { features: f, energy, mood, total, list: FEATURES.filter((x) => f[x.id]).map((x) => x.id) };
  }
  function describeChange(before, after) {
    const gained = FEATURES.filter((x) => after.features[x.id] && !before.features[x.id]);
    const lost = FEATURES.filter((x) => !after.features[x.id] && before.features[x.id]);
    if (!gained.length && !lost.length) {
      if (after.total > before.total) return after.features.synco ? "More hits, same feel: the crowd hears the same groove, just busier." : "More hits, same feel. Try moving one onto an in-between step.";
      if (after.total < before.total) return "A little more space. Space is part of a groove too.";
      return null;
    }
    const parts = [];
    if (gained.length) parts.push(`That's ${gained[0].name}! ${cap(gained[0].why)}.`);
    if (lost.length) parts.push(`${gained.length ? "But you" : "You"} took away ${lost[0].name}, and the crowd felt it.`);
    return parts.join(" ");
  }
  function nextIdea(reading) {
    const order = ["pulse", "backbeat", "drive", "synco", "bassLock", "four", "offhats", "swing", "perc"];
    const miss = order.find((id) => !reading.features[id]);
    if (!miss) return "Every idea on this courtyard\u2019s dance checklist is in there. Now make it yours: take one thing away and see if they still move.";
    const tips = {
      pulse: "Try a kick on step 1 and step 9.",
      backbeat: "Try a snare or clap on steps 5 and 13 (beats 2 and 4).",
      drive: "Try closed hats on every odd step: 1, 3, 5 \u2026 15.",
      synco: "Try one kick on an in-between step, like 11 or 15.",
      bassLock: "Put bass notes on two of your kick steps.",
      four: "Try a kick on every beat: 1, 5, 9 and 13.",
      offhats: "Try open hats on 3, 7, 11 and 15.",
      swing: "Turn swing up past 58% and put hats on in-between steps (2, 4, 6\xA0\u2026). Swing only moves those, so that is where you hear the bounce.",
      perc: "Add three or more percussion hits."
    };
    return `Next idea: ${tips[miss]}`;
  }
  var cap = (s2) => s2.charAt(0).toUpperCase() + s2.slice(1);
  var IDEA_STEPS = {
    pulse: [["kick", [1, 9]]],
    backbeat: [["snare", [5, 13]]],
    drive: [["hatC", [1, 3, 5, 7, 9, 11, 13, 15]]],
    four: [["kick", [1, 5, 9, 13]]],
    offhats: [["hatO", [3, 7, 11, 15]]],
    perc: [["perc", [1, 4, 7]]]
  };
  function ideaId(reading) {
    const order = ["pulse", "backbeat", "drive", "synco", "bassLock", "four", "offhats", "swing", "perc"];
    return order.find((id) => !reading.features[id]) || null;
  }
  function applyIdea(c, id = ideaId(readGroove(c))) {
    if (!id) return c;
    const pid = c.main;
    let out = c;
    const add = (track2, step1, opts) => {
      if (!set(out, track2).has(String(step1))) out = toggleStep(out, pid, track2, step1 - 1, SIXTEENTH, opts);
    };
    if (IDEA_STEPS[id]) for (const [track2, list] of IDEA_STEPS[id]) for (const s2 of list) add(track2, s2);
    if (id === "synco") {
      if (!set(out, "kick").has("11")) add("kick", 11);
      else add("kick", 15);
    }
    if (id === "bassLock") {
      const kicks = steps(set(out, "kick")).sort((a, b) => a - b);
      const targets = (kicks.length ? kicks : [1, 9]).slice(0, 2);
      if (!kicks.length) for (const s2 of targets) add("kick", s2);
      const p = getPattern(out, pid);
      for (const s2 of targets) {
        const on = (s2 - 1) * SIXTEENTH;
        if (!p.events.some((e) => e.track === "bass" && e.on === on)) out = toggleStep(out, pid, "bass", s2 - 1, SIXTEENTH, { midi: 36 });
      }
    }
    if (id === "swing") {
      if (!getPattern(out, pid).events.some((e) => isSwungTick(e.on))) for (const s2 of [2, 4, 6, 8, 10, 12, 14, 16]) add("hatC", s2);
      out = setSwing(out, 62);
    }
    return out;
  }

  // js/ui/crowd.js
  var LABEL = { pulse: "Steady kick", four: "Four on the floor", backbeat: "Backbeat", drive: "Driving hats", offhats: "Off-beat hats", synco: "Syncopation", bassLock: "Bass locked to kick", swing: "Swing", perc: "Percussion" };
  function crowdPanel({ getCreation: getCreation2, apply, keyPrefix = "crowd", host = "DJ Penny" }) {
    let lastReading = null;
    let lastCreation = null;
    let prevCreation = null;
    const bar = h("span", { class: "crowd-fill" });
    const meter2 = h("div", { class: "crowd-meter", role: "meter", "aria-label": "Crowd energy", "aria-valuemin": "0", "aria-valuemax": "100" }, bar);
    const mood = h("p", { class: "crowd-mood" });
    const say = h("p", { class: "crowd-say", "aria-live": "polite", "data-crowd-say": "" });
    const has2 = h("ul", { class: "crowd-has", "aria-label": "What the crowd hears" });
    const ideaText = h("span", { "data-crowd-idea": "" });
    const showMe = apply ? button(
      "Show me",
      () => {
        if (apply((c) => applyIdea(c))) announce("Added. Undo takes it back.");
      },
      { class: "btn tiny", "data-action": "show-me", title: "Adds this idea to your beat. Undo takes it back." }
    ) : null;
    const idea = h("p", { class: "small muted crowd-idea" }, ideaText, " ", showMe);
    const compare = h(
      "div",
      { class: "row small-gap crowd-compare", "data-compare": "", hidden: true },
      h("span", { class: "small" }, "Your last change:"),
      exampleButton({ label: "Hear before", getCreation: () => prevCreation || getCreation2(), loops: 2, compact: true, key: `${keyPrefix}-before` }),
      exampleButton({ label: "Hear now", getCreation: getCreation2, loops: 2, compact: true, key: `${keyPrefix}-now` })
    );
    const root = h(
      "section",
      { class: "crowd", "aria-label": "Crowd", "data-crowd": "" },
      h("h2", { class: "hw-label" }, "Crowd"),
      meter2,
      mood,
      say,
      has2,
      compare,
      idea
    );
    root.refresh = () => {
      const c = getCreation2();
      if (lastCreation && lastCreation !== c) {
        prevCreation = lastCreation;
        compare.hidden = false;
      }
      lastCreation = c;
      const r = readGroove(c);
      bar.style.width = `${r.energy}%`;
      meter2.setAttribute("aria-valuenow", String(r.energy));
      meter2.setAttribute("aria-valuetext", `${r.energy} out of 100: ${r.mood}`);
      meter2.dataset.energy = String(r.energy);
      mood.textContent = `${r.mood} (energy ${r.energy}/100)`;
      if (lastReading) {
        const s2 = describeChange(lastReading, r);
        if (s2) say.textContent = `${host}: ${s2}`;
      } else say.textContent = `${host}: Change a step and watch the crowd react to what you put in the beat.`;
      fill(has2, ...r.list.map((id) => h("li", null, "\u2713 ", LABEL[id])));
      ideaText.textContent = nextIdea(r);
      if (showMe) showMe.hidden = !ideaId(r);
      lastReading = r;
    };
    root.refresh();
    return root;
  }

  // js/studio/views/desk.js
  var TIPS = [
    "BEEP. The strip below is your song, left to right. Tap a block to work on that section.",
    "Sections can share a pattern. Change a shared pattern and every section that uses it changes too. Want one to be different? Give it its own copy.",
    "Stuck on a tune? Ask me for a melody, then change the notes you do not like.",
    "Solo a part to hear it alone. Solo is only for listening. It is not saved.",
    "The sessions at the bottom are small jobs that make a big difference. Try one."
  ];
  var PARTS2 = [["drums", "Drums", "kick"], ["bass", "Bass", "bass"], ["harmony", "Chords", "harmony"], ["melody", "Melody", "melody"]];
  function notFound(main) {
    main.append(h("article", null, h("h1", { tabindex: "-1" }, "Song not found"), h("p", null, "That song is not in your library."), h("a", { class: "btn", href: "#/songs" }, "Go to songs")));
  }
  function deskView(id, main) {
    if (!getCreation(app.ws, id)) return notFound(main);
    const doc = createDoc({ get: () => getCreation(app.ws, id), set: (c) => update((ws) => putCreation(ws, c)) });
    const cur = () => doc.get();
    const state = { sel: 0, part: "drums", scope: cur().sections.length ? "arrangement" : "pattern", solo: null, bypass: false, tip: 0, addRole: "chorus", addFrom: "copy", prog: PROGRESSIONS[0].id };
    const selSection = () => cur().sections[state.sel] || null;
    const selPid = () => {
      const s2 = selSection();
      return s2 ? s2.pattern : cur().main;
    };
    const mood = () => {
      const st = cur().ext && cur().ext.studio;
      return st && MOODS[st.mood] ? st.mood : null;
    };
    const room = controlRoom();
    const tr = transport({
      label: "Song playback",
      getCreation: cur,
      getPatternId: selPid,
      scope: () => state.scope,
      getSolo: () => state.solo,
      getBypass: () => state.bypass,
      editStamp: doc.stamp
    });
    const undoBtn = button("Undo", () => doc.undo(), { class: "btn", key: "undo", "data-action": "undo" });
    const scopeSel = h("div", { class: "seg", role: "radiogroup", "aria-label": "What Play plays" });
    const ts = tempoSwing({ getCreation: cur, apply: doc.apply, setTempo, setSwing });
    const meta2 = h("p", { class: "small muted song-meta", "data-song-meta": "" });
    const tipBox = h("div");
    const timeline = h("div", { class: "timeline", role: "group", "aria-label": "Song timeline", "data-timeline": "" });
    const playhead = h("div", { class: "playhead", "aria-hidden": "true", hidden: true });
    const timelineWrap = h("div", { class: "timeline-wrap" }, timeline, playhead);
    const sectionTools = h("div", { class: "section-tools", "data-section-tools": "" });
    const addRow = h("div", { class: "row add-section", "data-add-section": "" });
    const editorHead = h("div", { class: "editor-head" });
    const partPicker = h("div", { class: "part-picker top", role: "radiogroup", "aria-label": "Part" });
    const helpers = h("div", { class: "row helpers", "data-helpers": "" });
    const partArea = h("div", { class: "part-area" });
    const strips = h("div", { class: "strips", "data-strips": "" });
    const bypassBtn = button("Compare: low cuts off", () => {
      state.bypass = !state.bypass;
      bypassBtn.setAttribute("aria-pressed", String(state.bypass));
      bypassBtn.classList.toggle("active", state.bypass);
    }, { class: "chip", "aria-pressed": "false", "data-action": "hpf-bypass" });
    const sessionsBox = h("ol", { class: "session-list", "data-desk-sessions": "" });
    let partWidget = null;
    let partPid = null;
    let partKind = null;
    function renderMeta() {
      const c = cur();
      const d = describeCreation(c);
      meta2.textContent = [mood() ? MOODS[mood()].label : null, `${c.sections.length} section${c.sections.length === 1 ? "" : "s"}`, `${d.bars} bars`, c.sections.length ? songLength(c) : null, `${c.tempo} BPM`].filter(Boolean).join(" \xB7 ");
    }
    function renderTip() {
      tipBox.replaceChildren(
        knobsSays(TIPS[state.tip], { size: 48 }),
        button("Next tip", () => {
          state.tip = (state.tip + 1) % TIPS.length;
          renderTip();
        }, { class: "btn tiny", key: "next-tip", "data-action": "next-tip" })
      );
    }
    function renderScope() {
      const c = cur();
      if (!c.sections.length) state.scope = "pattern";
      scopeSel.replaceChildren(...[["arrangement", "Play the song"], ["pattern", "Loop this section"]].map(([v, label]) => h("button", {
        type: "button",
        role: "radio",
        class: "chip",
        key: `scope-${v}`,
        "aria-checked": state.scope === v ? "true" : "false",
        "data-scope": v,
        disabled: v === "arrangement" && !c.sections.length,
        on: { click: () => {
          state.scope = v;
          renderScope();
        } }
      }, label)));
      undoBtn.disabled = !doc.canUndo();
    }
    function renderTimeline2() {
      const c = cur();
      if (state.sel >= c.sections.length) state.sel = Math.max(0, c.sections.length - 1);
      const shared = /* @__PURE__ */ new Map();
      for (const s2 of c.sections) shared.set(s2.pattern, (shared.get(s2.pattern) || 0) + 1);
      if (!c.sections.length) {
        timeline.replaceChildren(h("p", { class: "small muted empty" }, "No sections yet. Add one below. Until then, the desk edits the main pattern."));
      } else {
        timeline.replaceChildren(...c.sections.map((s2, i) => {
          const p = getPattern(c, s2.pattern);
          const bars = p.bars * s2.repeats;
          return h("button", {
            type: "button",
            class: ["tl-block", `role-${s2.role}`, i === state.sel ? "sel" : ""],
            key: `tl-${s2.id}`,
            "aria-pressed": i === state.sel ? "true" : "false",
            "data-section": String(i),
            "data-role": s2.role,
            style: { "flex-grow": String(bars) },
            "aria-label": `Section ${i + 1}: ${ROLE_LABELS[s2.role]}, pattern ${patternLetter(c, s2.pattern)}${s2.repeats > 1 ? `, plays ${s2.repeats} times` : ""}, ${bars} bars${i === state.sel ? ", selected" : ""}`,
            on: { click: () => {
              state.sel = i;
              renderAll();
            } }
          }, h("span", { class: "tl-role" }, ROLE_LABELS[s2.role]), h("span", { class: "tl-sub" }, `${patternLetter(c, s2.pattern)}${s2.repeats > 1 ? ` \xD7${s2.repeats}` : ""}${shared.get(s2.pattern) > 1 ? " \xB7 shared" : ""}`));
        }));
      }
      renderSectionTools(shared);
      renderAddRow();
    }
    function renderSectionTools(shared) {
      const c = cur();
      const s2 = selSection();
      if (!s2) {
        sectionTools.replaceChildren();
        return;
      }
      const i = state.sel;
      const p = getPattern(c, s2.pattern);
      const n = shared.get(s2.pattern) || 1;
      fill(
        sectionTools,
        h("h3", null, `Section ${i + 1}: ${ROLE_LABELS[s2.role]}`),
        h(
          "div",
          { class: "row small-gap" },
          h(
            "label",
            { class: "inline" },
            "Type ",
            h(
              "select",
              { key: "sec-role", "data-sec-role": "", on: { change: (e) => doc.apply((x) => updateSection(x, s2.id, { role: e.target.value })) } },
              SECTION_ROLES.map((r) => h("option", { value: r, selected: r === s2.role }, ROLE_LABELS[r]))
            )
          ),
          h(
            "span",
            { class: "repeats", role: "group", "aria-label": "Repeats" },
            button("\u2212", () => doc.apply((x) => updateSection(x, s2.id, { repeats: s2.repeats - 1 })), { class: "btn tiny", key: "rep-minus", "aria-label": "Play fewer times", disabled: s2.repeats <= 1, "data-action": "rep-minus" }),
            h("span", { class: "rep" }, `plays \xD7${s2.repeats}`),
            button("+", () => doc.apply((x) => updateSection(x, s2.id, { repeats: s2.repeats + 1 })), { class: "btn tiny", key: "rep-plus", "aria-label": "Play more times", disabled: s2.repeats >= LIMITS.maxRepeats, "data-action": "rep-plus" })
          ),
          button("\u2190 Move", () => {
            if (doc.apply((x) => moveSection(x, s2.id, -1))) {
              state.sel = i - 1;
              renderAll();
            }
          }, { class: "btn small", key: "move-left", disabled: i === 0, "data-action": "move-left" }),
          button("Move \u2192", () => {
            if (doc.apply((x) => moveSection(x, s2.id, 1))) {
              state.sel = i + 1;
              renderAll();
            }
          }, { class: "btn small", key: "move-right", disabled: i >= c.sections.length - 1, "data-action": "move-right" }),
          button("Remove section", () => {
            if (doc.apply((x) => removeSection(x, s2.id))) {
              state.sel = Math.max(0, i - 1);
              renderAll();
              announce("Section removed. Its pattern is kept.");
            }
          }, { class: "btn small danger", key: "sec-remove", "data-action": "remove-section" })
        ),
        n > 1 ? h(
          "p",
          { class: "small note", "data-shared": String(n) },
          `This pattern (${patternLetter(c, s2.pattern)}) is used by ${n} sections, so edits change all of them. `,
          button("Give this section its own copy", () => {
            let pid;
            if (doc.apply((x) => {
              const r = duplicatePattern(x, s2.pattern, defaultRandom);
              pid = r.patternId;
              return updateSection(r.creation, s2.id, { pattern: pid });
            })) {
              announce("This section now has its own pattern.");
            }
          }, { class: "btn tiny", key: "own-copy", disabled: c.patterns.length >= LIMITS.maxPatterns, "data-action": "own-copy" })
        ) : null,
        h(
          "p",
          { class: "small muted" },
          `Pattern ${patternLetter(c, s2.pattern)} is ${p.bars} bar${p.bars === 1 ? "" : "s"} long. `,
          button("Shorter", () => doc.apply((x) => setPatternBars(x, s2.pattern, p.bars - 1)), { class: "btn tiny", key: "bars-minus", disabled: p.bars <= 1 }),
          " ",
          button("Longer", () => doc.apply((x) => setPatternBars(x, s2.pattern, p.bars + 1)), { class: "btn tiny", key: "bars-plus", disabled: p.bars >= 4 })
        )
      );
    }
    function renderAddRow() {
      const c = cur();
      const full = c.patterns.length >= LIMITS.maxPatterns;
      if (full && state.addFrom !== "same") state.addFrom = "same";
      fill(
        addRow,
        h(
          "label",
          { class: "inline" },
          "Add a ",
          h(
            "select",
            { key: "add-role", "data-add-role": "", on: { change: (e) => {
              state.addRole = e.target.value;
            } } },
            SECTION_ROLES.map((r) => h("option", { value: r, selected: r === state.addRole }, ROLE_LABELS[r]))
          )
        ),
        h(
          "label",
          { class: "inline" },
          " using ",
          h(
            "select",
            { key: "add-from", "data-add-from": "", on: { change: (e) => {
              state.addFrom = e.target.value;
            } } },
            [["copy", "a copy of the selected section", full], ["same", "the same pattern", false], ["empty", "an empty pattern", full]].map(([v, label, dis]) => h("option", { value: v, selected: v === state.addFrom, disabled: dis }, label))
          )
        ),
        button("Add section", () => {
          const at = c.sections.length ? state.sel + 1 : 0;
          let ok = false;
          ok = doc.apply((x) => {
            let pid = selPid();
            let y = x;
            if (state.addFrom === "copy") {
              const r = duplicatePattern(y, pid, defaultRandom);
              y = r.creation;
              pid = r.patternId;
            }
            if (state.addFrom === "empty") {
              const r = addPattern(y, { bars: 4, random: defaultRandom });
              y = r.creation;
              pid = r.patternId;
            }
            return addSection(y, { pattern: pid, role: state.addRole, repeats: 1, random: defaultRandom, index: at }).creation;
          });
          if (ok) {
            state.sel = at;
            state.scope = "arrangement";
            renderAll();
            announce(`${ROLE_LABELS[state.addRole]} added.`);
          }
        }, { class: "btn small primary", key: "add-section", "data-action": "add-section" }),
        full ? h("span", { class: "small muted" }, `This song has the most patterns a song can hold (${LIMITS.maxPatterns}). New sections can reuse a pattern.`) : null
      );
    }
    function renderEditorHead() {
      const c = cur();
      const s2 = selSection();
      editorHead.replaceChildren(h("h2", null, s2 ? `Edit: ${ROLE_LABELS[s2.role]} (pattern ${patternLetter(c, s2.pattern)})` : `Edit: pattern ${patternLetter(c, c.main)}`));
      partPicker.replaceChildren(...PARTS2.map(([part, label, lane]) => h("button", {
        type: "button",
        role: "radio",
        class: ["chip", `lane-${lane}`],
        key: `part-${part}`,
        "aria-checked": state.part === part ? "true" : "false",
        "data-part": part,
        on: { click: () => {
          state.part = part;
          renderPart(true);
          renderEditorHead();
        } }
      }, label)));
      renderHelpers();
    }
    function renderHelpers() {
      const role = selSection() ? selSection().role : "verse";
      if (state.part === "harmony") {
        helpers.replaceChildren(
          h(
            "label",
            { class: "inline" },
            "Knobs\u2019 chord helper: ",
            h(
              "select",
              { key: "prog", "data-prog": "", on: { change: (e) => {
                state.prog = e.target.value;
              } } },
              PROGRESSIONS.map((p) => h("option", { value: p.id, selected: p.id === state.prog }, p.label))
            )
          ),
          button("Use these chords", () => {
            const p = PROGRESSIONS.find((x) => x.id === state.prog);
            if (doc.apply((x) => fillProgression(x, selPid(), p.chords))) announce(`Chords set to ${p.label}.`);
          }, { class: "btn small", key: "use-prog", "data-action": "use-prog" })
        );
      } else if (state.part === "bass") {
        helpers.replaceChildren(button("Write a bass line from the chords", () => {
          const style = mood() ? MOODS[mood()].bass : "pop";
          if (doc.apply((x) => writeBassFromChords(x, selPid(), style))) announce("Bass written from the chords.");
          else announce("Add chords to this section first (4/4 patterns only).");
        }, { class: "btn small", key: "bass-helper", "data-action": "bass-helper" }), h("span", { class: "small muted" }, "Replaces this section\u2019s bass. Undo brings it back."));
      } else if (state.part === "melody") {
        helpers.replaceChildren(button("Suggest a melody", () => {
          if (doc.apply((x) => suggestMelody(x, selPid(), { role, random: defaultRandom }))) announce("New melody written. Change any note you like.");
          else announce("Add chords to this section first (4/4 patterns only).");
        }, { class: "btn small", key: "mel-helper", "data-action": "melody-helper" }), h("span", { class: "small muted" }, "Uses notes from this section\u2019s chords. Each press writes a different one."));
      } else helpers.replaceChildren(h("span", { class: "small muted" }, "Tap steps to add or remove hits. Rows are kick, snare, clap, closed hat, open hat and percussion."));
    }
    function renderPart(force = false) {
      const pid = selPid();
      if (!force && partWidget && partPid === pid && partKind === state.part) {
        if (partWidget.refresh) partWidget.refresh();
        return;
      }
      partPid = pid;
      partKind = state.part;
      const common = { getCreation: cur, apply: doc.apply, getPatternId: selPid, transportId: tr._id };
      if (state.part === "drums") {
        partWidget = stepGrid({ ...common, lanes: DRUM_TRACKS.map((t) => ({ track: t, kind: "drum" })), stepTicks: SIXTEENTH });
        let memo = null;
        const sectionLoop = () => {
          const c = cur();
          const pid2 = selPid();
          if (!memo || memo.c !== c || memo.pid !== pid2) memo = { c, pid: pid2, v: { ...c, main: pid2, sections: [] } };
          return memo.v;
        };
        const crowd = crowdPanel({ getCreation: sectionLoop, keyPrefix: "desk", host: "Knobs" });
        const grid = partWidget;
        partWidget = h("div", { class: "drums-with-crowd" }, grid, crowd);
        partWidget.refresh = () => {
          grid.refresh();
          crowd.refresh();
        };
      } else if (state.part === "bass") partWidget = stepGrid({ ...common, lanes: [{ track: "bass", kind: "bass" }], stepTicks: SIXTEENTH, bassPitches: BASS_CHOICES });
      else if (state.part === "melody") partWidget = melodyGrid({ ...common, stepTicks: EIGHTH });
      else partWidget = chordBars(common);
      partArea.replaceChildren(partWidget);
    }
    const meterEls = {};
    function renderStrips() {
      const active2 = document.activeElement;
      const key = active2 && strips.contains(active2) ? active2.dataset.key : null;
      const c = cur();
      strips.replaceChildren(...TRACK_IDS.map((tid) => {
        const t = getTrack(c, tid);
        const opts = TRACK_SOUNDS[tid];
        const m = h("span", { class: "meter", "aria-hidden": "true" }, h("span", { class: "fill" }));
        meterEls[tid] = m;
        return h(
          "div",
          { class: ["strip", `lane-${tid}`, t.mute ? "muted" : ""], "data-strip": tid },
          h("span", { class: "strip-name" }, TRACK_LABELS[tid]),
          m,
          h(
            "label",
            { class: "slider" },
            h("span", { class: "small" }, `Level ${Math.round(t.level * 100)}`),
            h("input", {
              type: "range",
              min: "0",
              max: "100",
              step: "1",
              value: String(Math.round(t.level * 100)),
              key: `lvl-${tid}`,
              "data-level": tid,
              "aria-label": `${TRACK_LABELS[tid]} level`,
              "aria-valuetext": `${Math.round(t.level * 100)} percent`,
              on: { change: (e) => doc.apply((x) => setTrack(x, tid, { level: Number(e.target.value) / 100 })) }
            })
          ),
          h(
            "label",
            { class: "slider pan" },
            h("span", { class: "small" }, t.pan === 0 ? "Pan center" : `Pan ${Math.abs(Math.round(t.pan * 100))}% ${t.pan < 0 ? "L" : "R"}`),
            h("input", {
              type: "range",
              min: "-100",
              max: "100",
              step: "5",
              value: String(Math.round(t.pan * 100)),
              key: `pan-${tid}`,
              "data-pan": tid,
              "aria-label": `${TRACK_LABELS[tid]} pan`,
              "aria-valuetext": t.pan === 0 ? "center" : `${Math.abs(Math.round(t.pan * 100))} percent ${t.pan < 0 ? "left" : "right"}`,
              on: { change: (e) => doc.apply((x) => setTrack(x, tid, { pan: Number(e.target.value) / 100 })) }
            })
          ),
          h(
            "div",
            { class: "row small-gap" },
            h("button", {
              type: "button",
              class: ["chip", t.mute ? "active" : ""],
              key: `mute-${tid}`,
              "aria-pressed": t.mute ? "true" : "false",
              "data-mute": tid,
              "aria-label": `Mute ${TRACK_LABELS[tid]}`,
              on: { click: () => doc.apply((x) => setTrack(x, tid, { mute: !t.mute })) }
            }, t.mute ? "Muted" : "Mute"),
            h("button", {
              type: "button",
              class: ["chip", state.solo === tid ? "active" : ""],
              key: `solo-${tid}`,
              "aria-pressed": state.solo === tid ? "true" : "false",
              "data-solo": tid,
              "aria-label": `Solo ${TRACK_LABELS[tid]}`,
              title: "Solo is a listening aid. It is not saved.",
              on: { click: () => {
                state.solo = state.solo === tid ? null : tid;
                renderStrips();
              } }
            }, state.solo === tid ? "Solo on" : "Solo")
          ),
          opts.length > 1 ? h(
            "label",
            { class: "inline small" },
            h("span", { class: "visually-hidden" }, `${TRACK_LABELS[tid]} sound`),
            h(
              "select",
              { key: `snd-${tid}`, "data-sound": tid, on: { change: (e) => doc.apply((x) => setTrack(x, tid, { sound: e.target.value })) } },
              opts.map((sid) => h("option", { value: sid, selected: t.sound === sid }, SOUNDS[sid].label))
            )
          ) : null,
          h(
            "label",
            { class: "inline small" },
            h("span", null, "Low cut "),
            h(
              "select",
              {
                key: `hpf-${tid}`,
                "data-hpf": tid,
                "aria-label": `${TRACK_LABELS[tid]} low cut`,
                on: { change: (e) => doc.apply((x) => withHpf(x, tid, Number(e.target.value))) }
              },
              [0, ...HPF_CHOICES].map((hz) => h("option", { value: String(hz), selected: hpfOf(c, tid) === hz }, hz ? `${hz} Hz` : "Off"))
            )
          )
        );
      }));
      if (key) {
        const el = strips.querySelector(`[data-key="${CSS.escape(key)}"]`);
        if (el) el.focus({ preventScroll: true });
      }
    }
    let mq = [];
    let mraf = null;
    const mtimers = /* @__PURE__ */ new Set();
    function mloop() {
      mraf = null;
      const ctx = engine.ctx;
      if (!ctx) {
        mq = [];
        return;
      }
      const now = ctx.currentTime - (ctx.outputLatency || 0 || (ctx.baseLatency || 0));
      const due = mq.filter((q) => q.when <= now);
      mq = mq.filter((q) => q.when > now);
      for (const q of due) {
        const m = meterEls[q.track];
        if (!m || !m.isConnected) continue;
        m.style.setProperty("--lvl", String(Math.min(1, q.amt)));
        m.classList.add("hit");
        m.dataset.hits = String((Number(m.dataset.hits) || 0) + 1);
        const t = setTimeout(() => {
          m.classList.remove("hit");
          m.style.setProperty("--lvl", "0");
          mtimers.delete(t);
        }, 160);
        mtimers.add(t);
      }
      if (mq.length) mraf = requestAnimationFrame(mloop);
    }
    track(engine.onNote((ev, when) => {
      if (!engine.source || engine.source.id !== tr._id) return;
      const t = getTrack(cur(), ev.track);
      if (!t) return;
      mq.push({ when, track: ev.track, amt: (ev.vel ?? 0.79) * (t.level || 0) * 1.25 });
      if (mraf === null) mraf = requestAnimationFrame(mloop);
    }));
    track(engine.on((eng, ev) => {
      if (ev && (ev.stopped || ev.paused || ev.ended)) mq = [];
    }));
    track(() => {
      if (mraf) cancelAnimationFrame(mraf);
      for (const t of mtimers) clearTimeout(t);
      mq = [];
    });
    let before = checkAll(cur());
    function renderSessions() {
      const now = checkAll(cur());
      const met = new Set(metSessions(app.ws));
      sessionsBox.replaceChildren(...SESSIONS.map((ss) => h(
        "li",
        { class: ["desk-session", met.has(ss.id) ? "done" : "", now[ss.id] ? "passing" : ""], "data-desk-session": ss.id },
        h("strong", null, met.has(ss.id) ? "\u2713 " : "\u25CB ", ss.title),
        ": ",
        ss.ask,
        now[ss.id] && !met.has(ss.id) ? h("span", { class: "small muted" }, " (already true for this song; it counts when one of your edits makes it happen)") : null
      )));
    }
    function checkSessions() {
      const after = checkAll(cur());
      const met = metSessions(app.ws);
      const fresh = newlyMet(before, after, met);
      before = after;
      if (fresh.length) {
        update((ws) => withStudio(ws, { met: cleanSessionMet([...metSessions(ws), ...fresh]) }));
        for (const id2 of fresh) {
          const ss = SESSIONS.find((x) => x.id === id2);
          announce(`Session done: ${ss.title}!`);
          toast(`\u2713 Session: ${ss.title}`);
        }
        room.celebrate();
      }
      renderSessions();
    }
    track(onPlayhead((pos, sid) => {
      const c = cur();
      const blocks = timeline.querySelectorAll(".tl-block");
      for (const b2 of blocks) b2.classList.remove("playing");
      if (!pos || sid !== tr._id || !pos.bar || pos.waiting) {
        playhead.hidden = true;
        return;
      }
      const b = pos.bar;
      let si = b.section;
      if (si < 0) {
        si = state.sel;
      }
      const block = blocks[si];
      if (!block) {
        playhead.hidden = true;
        return;
      }
      block.classList.add("playing");
      let startBar = 0;
      let secBars = 1;
      if (b.section >= 0) {
        for (let k = 0; k < b.section; k++) {
          const s3 = c.sections[k];
          const p = getPattern(c, s3.pattern);
          startBar += p.bars * s3.repeats;
        }
        const s2 = c.sections[b.section];
        secBars = getPattern(c, s2.pattern).bars * s2.repeats;
      } else {
        secBars = getPattern(c, selPid()).bars;
        startBar = b.index - (b.barInPattern || 0);
      }
      const spt = pos.timeline.secPerTick || 60 / (c.tempo * 96);
      const within = Math.max(0, Math.min(1, (pos.t - b.t) / (b.ticks * spt)));
      const frac = Math.max(0, Math.min(1, (b.index - startBar + within) / secBars));
      playhead.hidden = false;
      playhead.style.left = `${block.offsetLeft + frac * block.offsetWidth}px`;
      playhead.style.top = `${block.offsetTop}px`;
      playhead.style.height = `${block.offsetHeight}px`;
    }));
    function renderAll() {
      renderMeta();
      renderScope();
      renderTimeline2();
      renderEditorHead();
      renderPart();
      renderStrips();
      renderSessions();
      ts.refresh();
    }
    doc.onChange(() => {
      renderAll();
      checkSessions();
    });
    const c0 = cur();
    main.append(h(
      "article",
      { class: "desk", "data-desk": id },
      h("nav", { class: "crumbs", "aria-label": "Breadcrumb" }, h("a", { href: "#/songs" }, "Songs"), " \u203A Desk"),
      h(
        "header",
        { class: "desk-head" },
        h("h1", { tabindex: "-1" }, renderName(c0.name)),
        meta2,
        h(
          "div",
          { class: "row" },
          button("Export WAV", () => openExportDialog(cur), { class: "btn small", "data-action": "export" }),
          button("Share link", () => openShareDialog(cur()), { class: "btn small", "data-action": "share-link" }),
          pageLink(`index.html#/studio/${id}`, "Open in Drop the Beat\u2019s full editor", { class: "btn small" })
        )
      ),
      tipBox,
      room,
      h("div", { class: "toolbar desk-transport" }, tr, scopeSel, undoBtn),
      ts,
      h("section", { class: "panel timeline-panel", "aria-labelledby": "tl-h" }, h("h2", { id: "tl-h" }, "Song"), timelineWrap, sectionTools, addRow),
      h("section", { class: "panel editor-panel" }, editorHead, partPicker, helpers, partArea),
      h(
        "section",
        { class: "panel mixer-panel", "aria-labelledby": "mx-h" },
        h("h2", { id: "mx-h" }, "Mixing desk"),
        h("p", { class: "small muted" }, "Level, pan, mute and low cut are saved with the song. Solo and Compare are only listening aids and are never saved."),
        h("p", { class: "small muted" }, "Low cut takes away rumble below the frequency you pick (Hz) on that track only. Compare plays the song with every low cut off, from the next loop or the next time you press Play, so you can hear the difference."),
        bypassBtn,
        strips
      ),
      h(
        "section",
        { class: "panel sessions-panel", "aria-labelledby": "ss-h" },
        h("h2", { id: "ss-h" }, "Studio sessions"),
        sessionsBox,
        h("p", { class: "small" }, h("a", { href: "#/sessions" }, "All sessions"))
      )
    ));
    renderTip();
    renderAll();
  }

  // js/studio/views/mix.js
  init_app();
  init_model();
  init_sounds();
  init_constants();

  // js/studio/missions.js
  init_build();
  init_model();
  init_sounds();
  init_constants();
  var E82 = [1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23, 25, 27, 29, 31];
  var BASE = {
    tempo: 100,
    bars: 2,
    chords: ["Am", "F"],
    lanes: { kick: [1, 11, 17, 27], snare: [5, 13, 21, 29], hatC: E82, hatO: [15, 31] },
    bass: [[1, 45, 2], [7, 45, 1], [11, 48, 2], [17, 41, 2], [23, 41, 1], [27, 43, 2]],
    melody: [[1, 69, 2], [3, 72, 1], [4, 71, 1], [5, 69, 2], [9, 65, 2], [11, 67, 1], [13, 69, 3]]
  };
  var db = (a, b) => a > 0 && b > 0 ? 20 * Math.log10(a / b) : a > 0 ? Infinity : -Infinity;
  var fmt = (x) => `${x >= 0 ? "+" : "\u2212"}${Math.abs(x).toFixed(1)} dB`;
  var lvl = (c, id) => getTrack(c, id).level;
  var panTxt = (p) => Math.abs(p) < 5e-3 ? "center" : `${Math.round(Math.abs(p) * 100)}% ${p < 0 ? "left" : "right"}`;
  var MISSIONS = Object.freeze([
    {
      id: "bass",
      artist: "Rosa Vega",
      role: "singer-songwriter",
      note: "I can\u2019t hear my bass line at all. It\u2019s the hook!",
      tip: "Bring the bass up until it sits no more than 6 dB under the kick.",
      rough: { levels: { bass: 0.12 } },
      criteria: [(c) => {
        const d = db(lvl(c, "bass"), lvl(c, "kick"));
        return { ok: d >= -6, text: `Bass vs kick: ${fmt(d)} (aim: \u22126.0 dB or closer).` };
      }],
      react: "There it is! That bass line finally walks."
    },
    {
      id: "hats",
      artist: "Theo Marsh",
      role: "beat maker",
      note: "The hats are cutting my ears. Everything else sounds small.",
      tip: "Pull both hats down until each sits at least 3 dB under the snare.",
      rough: { levels: { hatC: 1, hatO: 1, snare: 0.6 } },
      criteria: ["hatC", "hatO"].map((t) => (c) => {
        const d = db(lvl(c, t), lvl(c, "snare"));
        return { ok: d <= -3, text: `${TRACK_LABELS[t]} vs snare: ${fmt(d)} (aim: \u22123.0 dB or lower).` };
      }),
      react: "Ahh. My ears say thank you. The snare snaps now."
    },
    {
      id: "wide",
      artist: "Mina Cho",
      role: "producer",
      note: "It all sounds stuck in the middle. And the bass is leaning left?",
      tip: "Spread a higher part 30% or more each way, and keep kick and bass in the center.",
      rough: { pans: { bass: -0.6 } },
      criteria: [
        (c) => {
          const l = c.tracks.filter((t) => t.pan <= -0.3 && !t.mute).map((t) => TRACK_LABELS[t.id]);
          const r = c.tracks.filter((t) => t.pan >= 0.3 && !t.mute).map((t) => TRACK_LABELS[t.id]);
          return { ok: l.length > 0 && r.length > 0, text: `Left 30%+: ${l.join(", ") || "nothing"}. Right 30%+: ${r.join(", ") || "nothing"}.` };
        },
        ...["kick", "bass"].map((t) => (c) => {
          const p = getTrack(c, t).pan;
          return { ok: Math.abs(p) <= 0.1, text: `${TRACK_LABELS[t]} pan: ${panTxt(p)} (aim: within 10% of center; low end stays in the middle).` };
        })
      ],
      react: "Now it sounds like a room, not a tube. Low end feels solid."
    },
    {
      id: "fight",
      artist: "DJ Ozzie",
      role: "club DJ",
      note: "The kick and bass are fighting. It\u2019s all one big boom.",
      tip: "Shorten the kick so its boom ends before the bass note takes over.",
      rough: { params: { kick: { decay: 1.2 } } },
      criteria: [(c) => {
        const k = resolveParams(getTrack(c, "kick").sound, getTrack(c, "kick").params).decay;
        return { ok: k <= 0.4, text: `Kick length: ${k.toFixed(2)} s (aim: 0.40 s or shorter).` };
      }],
      react: "Punch, then bass. Two things, not one mush. The floor will love it."
    },
    {
      id: "lead",
      artist: "Kiara Bell",
      role: "rapper and singer",
      note: "My melody is lost behind the chords.",
      tip: "The melody should sit at least 3 dB above the chords.",
      rough: { levels: { melody: 0.25, harmony: 0.9 } },
      criteria: [(c) => {
        const d = db(lvl(c, "melody"), lvl(c, "harmony"));
        return { ok: d >= 3, text: `Melody vs chords: ${fmt(d)} (aim: +3.0 dB or more).` };
      }],
      react: "Yes! The tune leads and the chords hold it up."
    }
  ]);
  var missionById = (id) => MISSIONS.find((m) => m.id === id) || null;
  function roughMix(m) {
    const spec = { ...BASE, ...m.rough };
    return buildCreation(spec, { seed: `mission/${m.id}` });
  }
  var playing = (c) => [...new Set(getPattern(c, c.main).events.map((e) => e.track))];
  function judgeMix(m, c) {
    const silent = playing(c).filter((t) => getTrack(c, t).mute || getTrack(c, t).level < 0.1).map((t) => TRACK_LABELS[t]);
    const results = [
      ...m.criteria.map((f) => f(c)),
      { ok: silent.length === 0, text: silent.length ? `Switched off or nearly silent: ${silent.join(", ")}. The artist wants every part heard.` : "Every part still plays." }
    ];
    return { pass: results.every((r) => r.ok), results };
  }
  function cleanDone(list) {
    return Array.isArray(list) ? [...new Set(list.filter((id) => typeof id === "string" && missionById(id)))] : [];
  }

  // js/studio/ears.js
  init_build();
  init_model();
  var RUN_LENGTH = 5;
  var E83 = [1, 3, 5, 7, 9, 11, 13, 15];
  var PARTS3 = { kick: "Kick", snare: "Snare", hatC: "Hats" };
  var BASE_GAIN = 0.45;
  var gain = (dB) => Math.pow(10, dB / 20);
  var EAR_KINDS = Object.freeze([
    { id: "louder", title: "Which one is louder?", how: "Hear A and B. One is a little louder overall.", steps: [3, 2, 1], unit: "dB" },
    { id: "pan", title: "Where are the hats?", how: "Hear the beat. Are the hats on the left, in the center, or on the right?", steps: [80, 50, 25], unit: "%" },
    { id: "part", title: "Which part got louder?", how: "Hear A, then B. In B, one part is louder. Which one?", steps: [6, 4, 2.5], unit: "dB" }
  ]);
  var kindById = (id) => EAR_KINDS.find((k) => k.id === id) || null;
  function clip(seed, { boost = {}, all = 0, hatPan = 0 } = {}) {
    const lanes = { kick: [1, 9, 11], snare: [5, 13], hatC: E83 };
    const levels = {};
    for (const t of [...Object.keys(lanes), "bass"]) levels[t] = Math.min(1, DEFAULT_LEVELS[t] * BASE_GAIN * gain(all + (boost[t] || 0)));
    return buildCreation({ tempo: 100, lanes, bass: [[1, 45, 2], [9, 41, 2]], levels, pans: { hatC: hatPan } }, { seed });
  }
  function makeQuestion(kindId, step, rnd = Math.random, n = 0) {
    const k = kindById(kindId);
    const amt = k.steps[Math.max(0, Math.min(k.steps.length - 1, step | 0))];
    const seed = `ears/${kindId}/${n}`;
    const pick = (list) => list[Math.min(list.length - 1, Math.floor(rnd() * list.length))];
    if (kindId === "louder") {
      const answer2 = pick(["A", "B"]);
      return {
        amt,
        answer: answer2,
        choices: [["A", "A"], ["B", "B"]],
        clips: [["A", clip(`${seed}/a`, { all: answer2 === "A" ? amt : 0 })], ["B", clip(`${seed}/b`, { all: answer2 === "B" ? amt : 0 })]],
        why: `${answer2} was ${amt} dB louder.`
      };
    }
    if (kindId === "pan") {
      const answer2 = pick(["left", "center", "right"]);
      const p = answer2 === "left" ? -amt / 100 : answer2 === "right" ? amt / 100 : 0;
      return {
        amt,
        answer: answer2,
        choices: [["left", "Left"], ["center", "Center"], ["right", "Right"]],
        clips: [["the beat", clip(`${seed}/p`, { hatPan: p })]],
        why: answer2 === "center" ? "The hats were in the center." : `The hats were ${amt}% ${answer2}.`
      };
    }
    const answer = pick(Object.keys(PARTS3));
    return {
      amt,
      answer,
      choices: Object.entries(PARTS3),
      clips: [["A", clip(`${seed}/a`)], ["B", clip(`${seed}/b`, { boost: { [answer]: amt } })]],
      why: `In B the ${PARTS3[answer].toLowerCase()} ${answer === "hatC" ? "were" : "was"} ${amt} dB louder.`
    };
  }
  function cleanEars(raw) {
    const out = {};
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out;
    for (const k of EAR_KINDS) {
      const r = raw[k.id];
      if (!r || typeof r !== "object") continue;
      const best = Number.isInteger(r.best) && r.best >= 0 && r.best <= RUN_LENGTH ? r.best : 0;
      const step = Number.isInteger(r.step) && r.step >= 0 && r.step < k.steps.length ? r.step : 0;
      out[k.id] = { best, step };
    }
    return out;
  }
  function afterRun(ears, kindId, score) {
    const k = kindById(kindId);
    const cur = cleanEars(ears)[kindId] || { best: 0, step: 0 };
    const step = score >= 4 ? Math.min(k.steps.length - 1, cur.step + 1) : score <= 2 ? Math.max(0, cur.step - 1) : cur.step;
    return { ...cleanEars(ears), [kindId]: { best: Math.max(cur.best, score), step } };
  }

  // js/studio/views/mix.js
  var mixExt = (ws) => ws.ext && ws.ext.mix && typeof ws.ext.mix === "object" && !Array.isArray(ws.ext.mix) ? ws.ext.mix : {};
  var withMix = (ws, patch) => ({ ...ws, ext: { ...ws.ext || {}, mix: { ...mixExt(ws), ...patch } } });
  var doneOf = (ws) => cleanDone(mixExt(ws).done);
  function missionsView(main) {
    const done = new Set(doneOf(app.ws));
    main.append(h(
      "article",
      { class: "missions" },
      h("h1", { tabindex: "-1" }, "Client missions"),
      knobsSays("BEEP. Artists bring me rough mixes with a note. Fix the mix on the desk, then check it. I only score what can be measured, and I show you the numbers. How it sounds beyond that is your call."),
      h("p", { class: "progress-line", "data-missions-done": String(done.size) }, `Studio reputation: ${done.size} of ${MISSIONS.length} clients happy.`),
      h("ol", { class: "session-grid" }, MISSIONS.map((m) => h(
        "li",
        { class: ["session-card", done.has(m.id) ? "done" : ""], "data-mission": m.id },
        h("h2", null, h("a", { href: `#/mission/${m.id}` }, m.artist), done.has(m.id) ? h("span", { class: "done-mark" }, " \u2713 Happy") : h("span", { class: "todo-mark muted" }, " Waiting")),
        h("p", { class: "small muted" }, `Fictional ${m.role}`),
        h("p", null, `\u201C${m.note}\u201D`)
      ))),
      h("p", { class: "small muted" }, "Missions use their own short loop and never change your songs or beats."),
      h("p", null, h("a", { class: "btn", href: "#/ears" }, "Train your ears: Golden Ears"))
    ));
  }
  function missionView(id, main) {
    const m = missionById(id);
    const rough = roughMix(m);
    let mine = rough;
    let stamp = 0;
    const doc = createDoc({ get: () => mine, set: (c) => {
      mine = c;
      stamp++;
    } });
    const used3 = [...new Set(getPattern(rough, rough.main).events.map((e) => e.track))];
    const strips = h("div", { class: "strips mission-strips", "data-mission-strips": "" });
    const results = h("ul", { class: "mix-results", "data-mix-results": "" });
    const verdict = h("p", { class: "stars", "data-mix-verdict": "" });
    const slider = (label, attrs, onSet) => h(
      "label",
      { class: "slider" },
      h("span", { class: "small" }, label),
      h("input", { type: "range", ...attrs, on: { change: (e) => onSet(Number(e.target.value)) } })
    );
    function renderStrips() {
      const focused = document.activeElement && strips.contains(document.activeElement) ? document.activeElement.dataset.ctl : null;
      fill(strips, ...used3.map((tid) => {
        const t = getTrack(mine, tid);
        const name = TRACK_LABELS[tid];
        const pan = Math.round(t.pan * 100);
        const panTxt2 = pan === 0 ? "center" : `${Math.abs(pan)}% ${pan < 0 ? "left" : "right"}`;
        const kickLen = tid === "kick" && SOUNDS[t.sound].params.decay ? resolveParams(t.sound, t.params).decay : null;
        return h(
          "div",
          { class: ["strip", `lane-${tid}`, t.mute ? "muted" : ""], "data-strip": tid },
          h("span", { class: "strip-name" }, name),
          slider(
            `Level ${Math.round(t.level * 100)}`,
            { min: "0", max: "100", step: "1", value: String(Math.round(t.level * 100)), "data-ctl": `level-${tid}`, "data-level": tid, "aria-label": `${name} level`, "aria-valuetext": `${Math.round(t.level * 100)} percent` },
            (v) => doc.apply((x) => setTrack(x, tid, { level: v / 100 }))
          ),
          slider(
            `Pan ${panTxt2}`,
            { min: "-100", max: "100", step: "5", value: String(pan), "data-ctl": `pan-${tid}`, "data-pan": tid, "aria-label": `${name} pan`, "aria-valuetext": panTxt2 },
            (v) => doc.apply((x) => setTrack(x, tid, { pan: v / 100 }))
          ),
          kickLen !== null ? slider(
            `Length ${kickLen.toFixed(2)} s`,
            { min: "0.08", max: "1.5", step: "0.01", value: String(kickLen), "data-ctl": "kick-length", "data-kick-length": "", "aria-label": "Kick length in seconds", "aria-valuetext": `${kickLen.toFixed(2)} seconds` },
            (v) => doc.apply((x) => setTrack(x, "kick", { params: { decay: v } }))
          ) : null,
          h("button", {
            type: "button",
            class: ["chip", t.mute ? "active" : ""],
            "aria-pressed": t.mute ? "true" : "false",
            "data-ctl": `mute-${tid}`,
            "data-mute": tid,
            "aria-label": `Mute ${name}`,
            on: { click: () => doc.apply((x) => setTrack(x, tid, { mute: !t.mute })) }
          }, t.mute ? "Muted" : "Mute")
        );
      }));
      if (focused) {
        const el = strips.querySelector(`[data-ctl="${focused}"]`);
        if (el) el.focus();
      }
    }
    doc.onChange(() => {
      renderStrips();
      fill(results);
      verdict.textContent = "";
    });
    function check() {
      const j = judgeMix(m, mine);
      fill(results, ...j.results.map((r) => h("li", { class: r.ok ? "ok" : "warn", "data-ok": r.ok ? "yes" : "no" }, `${r.ok ? "\u2713" : "\u2717"} ${r.text}`)));
      verdict.textContent = j.pass ? `${m.artist}: \u201C${m.react}\u201D` : `Not there yet. ${m.tip}`;
      verdict.dataset.pass = j.pass ? "yes" : "no";
      if (j.pass && !doneOf(app.ws).includes(m.id)) {
        update((ws) => withMix(ws, { done: [...doneOf(ws), m.id] }));
        toast(`\u2605 ${m.artist} is happy with the mix`);
      }
      announce(`${j.pass ? "Mix passes." : "Mix does not pass yet."} ${j.results.map((r) => r.text).join(" ")} ${verdict.textContent}`);
    }
    const tr = transport({ label: "Play my mix", getCreation: () => mine, getPatternId: () => mine.main, editStamp: () => stamp });
    const wrap = h("article", { class: "mission" });
    wrap.addEventListener("audiofail", () => {
      if (!wrap.querySelector("[data-nosound]")) verdict.before(h("div", { "data-nosound": "" }, audioProblemNote(null)));
    });
    const done = doneOf(app.ws).includes(m.id);
    wrap.append(
      h("nav", { class: "crumbs", "aria-label": "Breadcrumb" }, h("a", { href: "#/missions" }, "Client missions"), ` \u203A ${m.artist}`),
      h("h1", { tabindex: "-1" }, `Mission: ${m.artist}`),
      h("blockquote", { class: "client-note", "data-client-note": "" }, h("p", null, `\u201C${m.note}\u201D`), h("p", { class: "small muted" }, `${m.artist}, a fictional ${m.role}`)),
      h("p", { class: "small muted" }, done ? "\u2713 You already fixed this one. Mix it again any time." : "Fix it with the faders, then press Check the mix."),
      h("div", { class: "toolbar" }, exampleButton({ label: "Hear the rough mix", getCreation: () => rough, loops: 2, key: `rough-${m.id}` }), h("span", { class: "small" }, "Yours:"), tr),
      h("section", { class: "panel mixer-panel", "aria-labelledby": "mmx-h" }, h("h2", { id: "mmx-h" }, "Mixing desk"), strips),
      h(
        "div",
        { class: "toolbar" },
        button("Check the mix", check, { class: "btn primary", "data-action": "mix-check" }),
        button("\u21B6 Undo", () => doc.undo(), { class: "btn" }),
        button("Back to the rough mix", () => doc.apply(() => rough), { class: "btn", "data-action": "mix-reset" })
      ),
      results,
      verdict,
      h("p", null, h("a", { class: "btn", href: "#/missions" }, "All missions"))
    );
    main.append(wrap);
    renderStrips();
  }
  function earsView(main) {
    const ears = cleanEars(mixExt(app.ws).ears);
    main.append(h(
      "article",
      { class: "ears" },
      h("h1", { tabindex: "-1" }, "Golden Ears"),
      knobsSays("BEEP. Engineers train their ears like players train their hands. Five quick questions a run. Do well and the next run gets harder; miss a lot and it gets easier. Keep the volume comfortable."),
      h("ol", { class: "session-grid" }, EAR_KINDS.map((k) => {
        const r = ears[k.id];
        return h(
          "li",
          { class: "session-card", "data-ears-kind": k.id },
          h("h2", null, h("a", { href: `#/ears/${k.id}` }, k.title)),
          h("p", null, k.how),
          h("p", { class: "small muted", "data-ears-best": k.id }, r ? `Best: ${r.best} of ${RUN_LENGTH}. Level ${r.step + 1} of ${k.steps.length} (${k.steps[r.step]} ${k.unit}).` : `Not tried yet. Starts at ${k.steps[0]} ${k.unit}.`)
        );
      })),
      h("p", null, h("a", { class: "btn", href: "#/missions" }, "Client missions"))
    ));
  }
  function earsRunView(kindId, main) {
    const k = kindById(kindId);
    const step = (cleanEars(mixExt(app.ws).ears)[k.id] || { step: 0 }).step;
    let n = 0;
    let score = 0;
    const body = h("div", { "data-ears-run": k.id });
    const wrap = h(
      "article",
      { class: "ears" },
      h("nav", { class: "crumbs", "aria-label": "Breadcrumb" }, h("a", { href: "#/ears" }, "Golden Ears"), ` \u203A ${k.title}`),
      h("h1", { tabindex: "-1" }, `Golden Ears: ${k.title}`),
      h("p", { class: "lede" }, `${k.how} Level ${step + 1} of ${k.steps.length}: ${k.steps[step]} ${k.unit}.`),
      body
    );
    wrap.addEventListener("audiofail", () => {
      if (!wrap.querySelector("[data-nosound]")) body.before(h("div", { "data-nosound": "" }, audioProblemNote(null), h("p", { class: "small" }, "Golden Ears needs sound, so answers open once the clips play.")));
    });
    function ask() {
      const q = makeQuestion(k.id, step, Math.random, n);
      const heard = /* @__PURE__ */ new Set();
      let answered = false;
      const feedback = h("p", { class: "stars", "data-ears-feedback": "" });
      const choices = q.choices.map(([id, label]) => button(label, () => answer(id), { class: "btn", "data-answer": id, disabled: true }));
      const gate = h("p", { class: "small muted", "data-ears-heard": "no" }, q.clips.length > 1 ? `Hear ${q.clips.map(([l]) => l).join(" and ")} to the end, then answer.` : "Hear it to the end, then answer.");
      const clips = q.clips.map(([label, c], i) => exampleButton({
        label: `Hear ${label}`,
        getCreation: () => c,
        loops: 1,
        key: `ears-${n}-${i}`,
        onHeard: () => {
          heard.add(i);
          if (heard.size === q.clips.length && !answered) {
            choices.forEach((b) => {
              b.disabled = false;
            });
            gate.dataset.earsHeard = "yes";
            gate.textContent = "Now answer. You can listen again first.";
          }
        }
      }));
      function answer(id) {
        if (answered) return;
        answered = true;
        const right = id === q.answer;
        if (right) score++;
        choices.forEach((b) => {
          b.disabled = true;
        });
        feedback.textContent = `${right ? "\u2713 Right!" : "\u2717 Not quite."} ${q.why}`;
        feedback.dataset.right = right ? "yes" : "no";
        announce(feedback.textContent);
        n++;
        const next = n < RUN_LENGTH ? button("Next question", ask, { class: "btn primary", "data-action": "ears-next" }) : finishBtn();
        body.append(next);
        next.focus();
      }
      const qLine = h("p", { "data-ears-q": String(n + 1), tabindex: "-1" }, `Question ${n + 1} of ${RUN_LENGTH}`);
      fill(
        body,
        qLine,
        h("div", { class: "toolbar" }, ...clips),
        gate,
        h("div", { class: "row", role: "group", "aria-label": "Your answer" }, ...choices),
        feedback
      );
      if (n > 0) qLine.focus();
    }
    const finishBtn = () => button("See my score", finish3, { class: "btn primary", "data-action": "ears-finish" });
    function finish3() {
      update((ws) => withMix(ws, { ears: afterRun(mixExt(ws).ears, k.id, score) }));
      const next = cleanEars(mixExt(app.ws).ears)[k.id].step;
      const msg = `${score} of ${RUN_LENGTH} right.${next > step ? " Next run is harder." : next < step ? " Next run is a little easier." : ""}`;
      const scoreLine = h("p", { class: "stars", "data-ears-score": String(score), tabindex: "-1" }, msg);
      fill(
        body,
        scoreLine,
        h("div", { class: "toolbar" }, h("a", { class: "btn primary", href: `#/ears/${k.id}?again=${Date.now()}` }, "Another run"), h("a", { class: "btn", href: "#/ears" }, "All Golden Ears"))
      );
      scoreLine.focus();
      announce(msg);
    }
    main.append(wrap);
    ask();
  }

  // js/studio/router.js
  var scope = null;
  var flash = null;
  function redirect(to, message) {
    flash = message;
    location.replace(to);
  }
  function resolve(main) {
    if (scope) scope.dispose();
    engine.stop();
    cancelSpeech();
    markPanelOpened();
    scope = createScope();
    setActiveScope(scope);
    main.replaceChildren();
    if (flash) {
      main.append(h("p", { class: "note warn flash", role: "status" }, flash));
      announce(flash);
      flash = null;
    }
    const raw = (location.hash || "").replace(/^#/, "");
    if (raw.startsWith(SHARE_PREFIX)) {
      location.replace(`index.html#${raw}`);
      return void 0;
    }
    const parts = raw.split("?")[0].split("/").filter(Boolean);
    const [a, b] = parts;
    try {
      if (!a) return finish2(main, () => studioHome(main));
      if (a === "new") return finish2(main, () => wizardView(main));
      if (a === "songs") return finish2(main, () => songsView(main));
      if (a === "sessions") return finish2(main, () => sessionsView(main));
      if (a === "song" && b) return finish2(main, () => deskView(b, main));
      if (a === "missions") return finish2(main, () => missionsView(main));
      if (a === "mission" && b) {
        if (!missionById(b)) {
          redirect("#/missions", "That mission does not exist.");
          return void 0;
        }
        return finish2(main, () => missionView(b, main));
      }
      if (a === "ears" && !b) return finish2(main, () => earsView(main));
      if (a === "ears") {
        if (!kindById(b)) {
          redirect("#/ears", "That Golden Ears round does not exist.");
          return void 0;
        }
        return finish2(main, () => earsRunView(b, main));
      }
      if (a === "data") return finish2(main, () => dataView(main));
      if (a === "settings") return finish2(main, () => settingsView(main));
      if (a === "privacy") return finish2(main, () => privacyView(main));
      return finish2(main, () => main.append(h(
        "article",
        null,
        h("h1", { tabindex: "-1" }, "Not in the Studio"),
        h("p", null, "That page is part of Drop the Beat, not the Studio."),
        h("p", null, pageLink(`index.html#/${parts.join("/")}`, "Open it in Drop the Beat", { class: "btn" }), " ", h("a", { class: "btn", href: "#/" }, "Back to the Studio"))
      )));
    } catch (e) {
      console.error(e);
      main.append(h("p", { class: "note warn", role: "alert" }, "Something went wrong showing this page. Your work is unchanged."));
      return void 0;
    }
  }
  function finish2(main, fn) {
    fn();
    const h1 = main.querySelector("h1");
    window.scrollTo(0, 0);
    if (h1) {
      h1.setAttribute("tabindex", "-1");
      h1.focus({ preventScroll: true });
    }
  }
  function startStudioRouter(main) {
    window.addEventListener("hashchange", () => resolve(main));
    resolve(main);
  }

  // js/studio/main.js
  init_engine();

  // js/ui/care.js
  init_engine();
  init_app();

  // js/core/care.js
  var BREAK_AFTER_MS = 45 * 60 * 1e3;
  var tipSeen = (ws) => !!(ws && ws.ext && ws.ext.care && typeof ws.ext.care === "object" && ws.ext.care.tip === true);
  var withTipSeen = (ws) => tipSeen(ws) ? ws : { ...ws, ext: { ...ws.ext || {}, care: { tip: true } } };
  function listenClock(now = () => Date.now()) {
    let total = 0;
    let since = null;
    return {
      set(playing2) {
        const t = now();
        if (playing2 && since === null) since = t;
        else if (!playing2 && since !== null) {
          total += t - since;
          since = null;
        }
      },
      ms: () => total + (since === null ? 0 : now() - since)
    };
  }

  // js/ui/care.js
  var TIP = "Headphones tip: start with your device volume low, then turn it up slowly until it feels comfortable. The game\u2019s own volume is in Settings.";
  var BREAK = "You have been listening for a while. Give your ears a short break whenever you like. Your music will be right here.";
  function note(kind, text) {
    document.querySelector(".care-note")?.remove();
    const el = h(
      "aside",
      { class: ["note", "care-note"], role: "status", "data-care": kind },
      h("p", null, text),
      button("Got it", () => {
        if (el.contains(document.activeElement)) document.querySelector("main h1")?.focus();
        el.remove();
      }, { class: "btn small", "data-action": "care-dismiss" })
    );
    const main = document.querySelector("main");
    if (main) main.before(el);
    else document.body.append(el);
  }
  function installEarCare() {
    const clock = listenClock();
    let tipShown = false;
    let breakShown = false;
    let timer = null;
    const check = () => {
      if (breakShown || clock.ms() < BREAK_AFTER_MS) return;
      breakShown = true;
      note("break", BREAK);
    };
    engine.on(() => {
      const playing2 = engine.state === "playing";
      clock.set(playing2);
      if (playing2 && !tipShown && !tipSeen(app.ws)) {
        tipShown = true;
        note("tip", TIP);
        if (app.mode === "writer" && !app.hold) update(withTipSeen);
      }
      clearInterval(timer);
      timer = playing2 && !breakShown ? setInterval(check, 60 * 1e3) : null;
      check();
    });
  }

  // js/ui/offline.js
  function registerOffline() {
    if (!("serviceWorker" in navigator) || !location.protocol.startsWith("http") || new URLSearchParams(location.search).has("nosw")) return;
    navigator.serviceWorker.register("sw.js").then(() => navigator.serviceWorker.ready).then((reg) => reg.active && reg.active.postMessage({ keep: performance.getEntriesByType("resource").map((r) => r.name) })).catch(() => {
    });
  }

  // js/ui/gold.js
  init_app();
  var GOLD_NEWS = "You found the golden record! It\u2019s on the Sound Cards page.";
  function installGold() {
    onChange((kind) => {
      if (kind !== "gold") return;
      toast(`\u2728 ${GOLD_NEWS}`);
      announce(GOLD_NEWS);
    });
  }

  // js/studio/main.js
  async function start() {
    let started = false;
    try {
      installPointerGuard();
      document.documentElement.dataset.module = "studio";
      const { main } = buildStudioShell(document.getElementById("app"));
      const unlock = () => engine.unlock();
      document.addEventListener("pointerup", unlock, { capture: true });
      if (!window.PointerEvent) document.addEventListener("touchend", unlock, { capture: true, passive: true });
      document.addEventListener("keydown", unlock, { capture: true });
      await boot();
      applySettings();
      installEarCare();
      installGold();
      installNoSaveWarning();
      installSpareCopyWarning();
      let conflictShown = false;
      onChange((kind) => {
        if (kind === "save" && app.save.status === "conflict" && !conflictShown) {
          conflictShown = true;
          openConflictDialog();
        }
        if (app.save.status !== "conflict") conflictShown = false;
      });
      onMediaChange(matchMedia("(prefers-reduced-motion: reduce)"), applySettings);
      keepFocusIn(main);
      startStudioRouter(main);
      started = true;
      if (new URLSearchParams(location.search).has("test")) {
        window.__dtb = {
          app,
          engine,
          app_mod: await Promise.resolve().then(() => (init_app(), app_exports)),
          model: await Promise.resolve().then(() => (init_model(), model_exports)),
          workspace: await Promise.resolve().then(() => (init_workspace(), workspace_exports)),
          songgen: await Promise.resolve().then(() => (init_songgen(), songgen_exports)),
          sessions: await Promise.resolve().then(() => (init_sessions(), sessions_exports))
        };
      }
      registerOffline();
      document.documentElement.dataset.ready = "true";
    } catch (err) {
      if (started) console.error(err);
      else showStartFailure(err, "The Studio");
    }
  }
  start();
})();
