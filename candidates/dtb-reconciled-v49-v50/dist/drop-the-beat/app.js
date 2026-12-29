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
    const def2 = SOUNDS[soundId];
    const out = {};
    for (const [k, spec] of Object.entries(def2.params)) {
      const v = params && Object.prototype.hasOwnProperty.call(params, k) ? params[k] : spec.def;
      out[k] = v;
    }
    return out;
  }
  function voiceLength(soundId, params, gateSec) {
    const def2 = SOUNDS[soundId];
    if (def2.kind === "drum") return def2.length(resolveParams(soundId, params)) + ENV.stopPad;
    return Math.max(gateSec, ENV.attack) + def2.release + ENV.stopPad;
  }
  function releaseOf(soundId) {
    const def2 = SOUNDS[soundId];
    return def2.kind === "drum" ? 0 : def2.release;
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
  function validateStars(st2, path) {
    checkKeys(st2, path, ["part", "full", "variation"]);
    bool(st2.part, `${path}.part`);
    bool(st2.full, `${path}.full`);
    bool(st2.variation, `${path}.variation`);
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
  function barTicks(meter) {
    return meter.num * (4 / meter.den) * PPQ;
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
      if (want.every((pc, i) => pc === pcs[i])) return name;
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
  function emptyPattern(random = defaultRandom, meter = { num: 4, den: 4 }, bars = 1) {
    return { id: newPatternId(random), meter: { ...meter }, bars, events: [] };
  }
  function newCreation({ random = defaultRandom, existingNames = [], origin = { kind: "free" }, tempo = 96, swing = 50, meter, bars } = {}) {
    const p = emptyPattern(random, meter || { num: 4, den: 4 }, bars || 1);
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
      const add2 = ch.voicing.map((midi) => ({ track: "harmony", on, gate, vel: 90, midi }));
      if (rest.length + add2.length > LIMITS.maxEventsPerPattern) throw new ModelError("too-many-events", "This pattern is full.");
      return withEvents(p, [...rest, ...add2]);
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
      const add2 = CHORDS[chordName].voicing.map((midi) => ({ track: "harmony", on: start2, gate: bt, vel: 90, midi }));
      return withEvents(p, [...rest, ...add2]);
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
  function addPattern(c, { meter = { num: 4, den: 4 }, bars = 1, random = defaultRandom } = {}) {
    if (c.patterns.length >= LIMITS.maxPatterns) throw new ModelError("too-many-patterns", `A creation can have up to ${LIMITS.maxPatterns} patterns.`);
    const p = emptyPattern(random, meter, bars);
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
  function setPatternMeter(c, pid, meter) {
    return withPattern(c, pid, (p) => {
      if (p.meter.num === meter.num && p.meter.den === meter.den) return p;
      if (p.events.length) throw new ModelError("meter-with-events", "Change the meter of an empty pattern, or add a new pattern in that meter.");
      if (barTicks(meter) * p.bars > LIMITS.maxPatternTicks) throw new ModelError("bars-range", "That length is not supported.");
      return { ...p, meter: { ...meter } };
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
    const used2 = /* @__PURE__ */ new Set();
    for (const p of c.patterns) for (const e of p.events) used2.add(e.track);
    return { patterns: c.patterns.length, sections: c.sections.length, bars, tracks: TRACK_IDS.filter((t) => used2.has(t)) };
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
  function stepsToCells(steps2, pitches) {
    const out = /* @__PURE__ */ new Set();
    steps2.forEach((s2, i) => out.add(pitches ? `${s2}:${pitches[i]}` : `${s2}`));
    return out;
  }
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
  function iou(target, player) {
    let inter = 0;
    for (const c of player) if (target.has(c)) inter++;
    const union = target.size + player.size - inter;
    if (union === 0) return 0;
    return inter / union;
  }
  function compareCells(target, player) {
    let inPlace = 0;
    for (const c of player) if (target.has(c)) inPlace++;
    const extra = player.size - inPlace;
    const missing = target.size - inPlace;
    const score = iou(target, player);
    return { score, inPlace, extra, missing, exact: target.size > 0 && extra === 0 && missing === 0 };
  }
  function hintFor(target, player) {
    const missing = [...target].filter((c) => !player.has(c)).sort((a, b) => cellStep(a) - cellStep(b));
    if (missing.length) return { kind: "missing", cell: missing[0] };
    const extra = [...player].filter((c) => !target.has(c)).sort((a, b) => cellStep(a) - cellStep(b));
    if (extra.length) return { kind: "extra", cell: extra[0] };
    return null;
  }
  function feedbackText(cmp, { pitched = false } = {}) {
    if (cmp.exact) return "Exact match! That layer is locked in.";
    const parts = [`${cmp.inPlace} of ${cmp.inPlace + cmp.missing} in place`];
    if (cmp.extra) parts.push(`${cmp.extra} extra ${pitched ? "note" : "hit"}${cmp.extra === 1 ? "" : "s"}`);
    const pct = Math.round(cmp.score * 100);
    return `${parts.join(" \xB7 ")} \u2014 ${pct}% match. ${cmp.inPlace ? "Getting there." : "Listen again and try a step."}`;
  }
  function cellDifference(a, b) {
    let d = 0;
    for (const c of a) if (!b.has(c)) d++;
    for (const c of b) if (!a.has(c)) d++;
    return d;
  }
  var cellStep, CLAVE;
  var init_scoring = __esm({
    "js/core/scoring.js"() {
      cellStep = (c) => c.startsWith("off:") ? Number.MAX_SAFE_INTEGER : parseInt(c, 10);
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
  var timeline_exports = {};
  __export(timeline_exports, {
    barAt: () => barAt,
    buildTimeline: () => buildTimeline,
    heardTick: () => heardTick,
    isSwungTick: () => isSwungTick,
    secPerTick: () => secPerTick,
    swingDelaySec: () => swingDelaySec
  });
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
  function checkChallenge(id, creation) {
    const ch = CHALLENGES.find((x) => x.id === id);
    return !!(ch && creation && ch.check(creation));
  }
  function cleanMet(list) {
    const known = new Set(CHALLENGES.map((c) => c.id));
    return Array.isArray(list) ? [...new Set(list.filter((x) => typeof x === "string" && known.has(x)))] : [];
  }
  function levelUnlocked(index, met) {
    if (index <= 0) return true;
    const prev = LEVELS[index - 1];
    const set2 = new Set(met);
    return prev.challenges.filter((c) => set2.has(c.id)).length >= UNLOCK_NEED && levelUnlocked(index - 1, met);
  }
  var cells, has, drumEvents, hits, bassNotes, backbeatish, percIs, UNLOCK_NEED, LEVELS, CHALLENGES;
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
        return steps2.every((st2) => set2.has(String(st2)));
      };
      drumEvents = (c) => getPattern(c, c.main).events.filter((e) => DRUM_TRACKS.includes(e.track));
      hits = (c) => drumEvents(c).length;
      bassNotes = (c) => getPattern(c, c.main).events.filter((e) => e.track === "bass").sort((a, b) => a.on - b.on);
      backbeatish = (c) => cells(c, "snare").size + cells(c, "clap").size > 0;
      percIs = (c, sound) => getTrack(c, "perc").sound === sound;
      UNLOCK_NEED = 6;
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
  function targetCells(round) {
    const out = /* @__PURE__ */ new Set();
    for (const [t, steps2] of Object.entries(round.lanes)) for (const s2 of steps2) out.add(`${t}:${s2}`);
    return out;
  }
  function playerCells(pattern, tracks) {
    const out = /* @__PURE__ */ new Set();
    for (const e of pattern.events) {
      if (!tracks.includes(e.track)) continue;
      out.add(e.on % SIXTEENTH ? `${e.track}:off${e.on}` : `${e.track}:${e.on / SIXTEENTH + 1}`);
    }
    return out;
  }
  function compareRound(round, pattern) {
    const tracks = roundLanes(round);
    const target = targetCells(round);
    const player = playerCells(pattern, tracks);
    let inter = 0;
    for (const c of player) if (target.has(c)) inter++;
    const union = target.size + player.size - inter;
    const lanes = tracks.map((t) => {
      const tc = [...target].filter((c) => c.startsWith(`${t}:`));
      const pc = [...player].filter((c) => c.startsWith(`${t}:`));
      const inPlace = pc.filter((c) => target.has(c)).length;
      return { track: t, inPlace, missing: tc.length - inPlace, extra: pc.length - inPlace, of: tc.length };
    });
    return { accuracy: union ? inter / union : 0, exact: lanes.every((l) => !l.missing && !l.extra), lanes };
  }
  function starsFor(cmp, hints) {
    if (cmp.exact) return Math.max(1, 3 - hints);
    const base = cmp.accuracy >= 0.75 ? 2 : cmp.accuracy >= 0.5 ? 1 : 0;
    return Math.max(0, base - hints);
  }
  function cleanBest(raw) {
    const out = {};
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out;
    for (const r of MATCH_ROUNDS) {
      const v = raw[r.id];
      if (Number.isInteger(v) && v >= 1 && v <= 3) out[r.id] = v;
    }
    return out;
  }
  function roundOpen(id, best) {
    const i = MATCH_ROUNDS.findIndex((r) => r.id === id);
    return i === 0 || i > 0 && (best[MATCH_ROUNDS[i - 1].id] || 0) >= 1;
  }
  var E8, FOUR, MATCH_LEVELS, MATCH_ROUNDS, roundById, roundLanes, totalStars;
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
      roundById = (id) => MATCH_ROUNDS.find((r) => r.id === id) || null;
      roundLanes = (round) => Object.keys(round.lanes);
      totalStars = (best) => Object.values(best).reduce((a, b) => a + b, 0);
    }
  });

  // js/core/today.js
  function promptFor(key) {
    const n = dayNumber(key) ?? 0;
    const len = TODAY_PROMPTS.length;
    return TODAY_PROMPTS[(n * 5 % len + len) % len];
  }
  function todayExt(ws) {
    const t = ws && ws.ext && ws.ext.today;
    const ok = t && typeof t === "object" && !Array.isArray(t);
    const last = ok && typeof t.last === "string" && dayNumber(t.last) !== null ? t.last : null;
    const total = ok && Number.isInteger(t.total) && t.total >= 0 && t.total <= 1e5 ? t.total : 0;
    return { last, total: last ? Math.max(total, 1) : total };
  }
  function withTodayMade(ws, key) {
    const cur = todayExt(ws);
    if (cur.last === key) return ws;
    return { ...ws, ext: { ...ws.ext || {}, today: { last: key, total: cur.total + 1 } } };
  }
  var evs, cells2, drums, bass, used, backbeat, percIs2, TODAY_PROMPTS, DAY_RE, pad, dayKey, dayNumber, madeToday;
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
      pad = (n) => String(n).padStart(2, "0");
      dayKey = (d = /* @__PURE__ */ new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
      dayNumber = (key) => {
        const m = DAY_RE.exec(key);
        return m ? Math.floor(Date.UTC(+m[1], +m[2] - 1, +m[3]) / 864e5) : null;
      };
      madeToday = (ws, key) => todayExt(ws).last === key;
    }
  });

  // js/core/build.js
  var build_exports = {};
  __export(build_exports, {
    buildCreation: () => buildCreation
  });
  function patternFromSpec(spec, id) {
    const meter = spec.meter ? { num: spec.meter[0], den: spec.meter[1] } : { num: 4, den: 4 };
    const bars = spec.bars || 1;
    const grid = spec.grid || SIXTEENTH;
    const bt = barTicks(meter);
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
    return { id, meter, bars, events };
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
  function cleanPlan(raw) {
    const full = fullPlan();
    if (!raw || typeof raw !== "object") return full;
    for (const k of Object.keys(full)) if (Array.isArray(raw[k]) && raw[k].length === BARS) full[k] = raw[k].map(Boolean);
    return full;
  }
  function barSpec(plan, b) {
    const lanes = {};
    const vel = {};
    if (plan.drums[b]) Object.assign(lanes, { kick: DRUMS.kick, hatC: DRUMS.hatC, snare: DRUMS.snare });
    if (plan.echo[b]) {
      lanes.snare = THROW.steps;
      vel.snare = THROW.vel;
    }
    return { lanes, vel, bass: plan.bass[b] ? BASS : [], stabs: plan.skank[b] ? SKANK : [], melody: plan.melody[b] ? MELODY : [], melodyGrid: EIGHTH };
  }
  function dubCreation(rawPlan, seed = "dub") {
    const plan = cleanPlan(rawPlan);
    const patterns = {};
    for (let b = 0; b < BARS; b++) patterns[`B${b + 1}`] = barSpec(plan, b);
    return buildCreation({ tempo: DUB_TEMPO, patterns, main: "B1", sections: Object.keys(patterns).map((k) => [k, 1, "verse"]) }, { seed });
  }
  function dubGoals(rawPlan) {
    const p = cleanPlan(rawPlan);
    return [
      { id: "drumbass", text: "Strip one bar down to just drums and bass.", ok: anyBar((b) => p.drums[b] && p.bass[b] && !p.skank[b] && !p.melody[b]) },
      { id: "return", text: "Drop a part out, then bring it back in a later bar.", ok: PARTS.some((part) => dropsAndReturns(p[part.id])) },
      { id: "echo", text: "Throw an echo on the snare in at least one bar.", ok: p.echo.some(Boolean) }
    ];
  }
  var BARS, DUB_TEMPO, PARTS, ECHO, DRUMS, BASS, SKANK, MELODY, THROW, fullPlan, anyBar, dropsAndReturns, dubReady, dubDone, withDubDone;
  var init_dub = __esm({
    "js/core/dub.js"() {
      init_build();
      init_constants();
      BARS = 4;
      DUB_TEMPO = 80;
      PARTS = Object.freeze([
        { id: "drums", label: "Drums" },
        { id: "bass", label: "Bass" },
        { id: "skank", label: "Skank (offbeat chords)" },
        { id: "melody", label: "Melody" }
      ]);
      ECHO = { id: "echo", label: "Echo throw" };
      DRUMS = { kick: [9], snare: [9], hatC: [1, 3, 5, 7, 9, 11, 13, 15] };
      BASS = [[1, 45, 2], [4, 45, 1], [7, 48, 2], [11, 52, 1], [13, 50, 2]];
      SKANK = [3, 7, 11, 15].map((s2) => [s2, "Am"]);
      MELODY = [[1, 69, 2], [3, 72, 1], [4, 71, 1], [5, 69, 2], [7, 67, 2]];
      THROW = { steps: [9, 12, 15], vel: { 9: 110, 12: 70, 15: 42 } };
      fullPlan = () => Object.fromEntries([...PARTS.map((p) => [p.id, Array(BARS).fill(true)]), [ECHO.id, Array(BARS).fill(false)]]);
      anyBar = (f) => Array.from({ length: BARS }, (_, b) => b).some(f);
      dropsAndReturns = (row) => anyBar((i) => row[i] && anyBar((j) => j > i && !row[j] && anyBar((k) => k > j && row[k])));
      dubReady = (plan) => dubGoals(plan).every((g) => g.ok);
      dubDone = (ws) => !!(ws && ws.ext && ws.ext.dub && typeof ws.ext.dub === "object" && ws.ext.dub.done === true);
      withDubDone = (ws) => ({ ...ws, ext: { ...ws.ext || {}, dub: { done: true } } });
    }
  });

  // js/core/lagos.js
  function roundCheck(pattern, hints) {
    const cmp = compareRound(ROUND, pattern);
    return { ...cmp, stars: starsFor(cmp, hints) };
  }
  function lagosExt(ws) {
    const x = ws && ws.ext && ws.ext.lagos;
    const ok = x && typeof x === "object" && !Array.isArray(x);
    return { best: ok && Number.isInteger(x.best) && x.best >= 0 && x.best <= 3 ? x.best : 0, done: !!(ok && x.done === true) };
  }
  function withLagos(ws, patch) {
    const cur = lagosExt(ws);
    const next = { best: Math.max(cur.best, patch.best || 0), done: cur.done || patch.done === true };
    if (next.best === cur.best && next.done === cur.done) return ws;
    return { ...ws, ext: { ...ws.ext || {}, lagos: next.done ? next : { best: next.best } } };
  }
  var LAGOS_TEMPO, CALL, ANSWER, SOUNDS2, ROUND, PRACTICE, callCreation, answerCreation, fullCreation, blankCreation, practiceCheck, lagosDone, isVariation;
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
      callCreation = () => buildCreation({ tempo: LAGOS_TEMPO, sounds: SOUNDS2, lanes: { perc: CALL } }, { seed: "lagos/call" });
      answerCreation = () => buildCreation({ tempo: LAGOS_TEMPO, sounds: SOUNDS2, lanes: { clap: ANSWER } }, { seed: "lagos/answer" });
      fullCreation = () => buildCreation({ tempo: LAGOS_TEMPO, sounds: SOUNDS2, lanes: { perc: CALL, clap: ANSWER } }, { seed: "lagos/full" });
      blankCreation = (seed) => buildCreation({ tempo: LAGOS_TEMPO, sounds: SOUNDS2 }, { seed: `lagos/${seed}` });
      practiceCheck = (pattern) => compareRound(PRACTICE, pattern);
      lagosDone = (ws) => lagosExt(ws).done;
      isVariation = (pattern) => pattern.events.some((e) => e.track === "perc" || e.track === "clap") && !compareRound(ROUND, pattern).exact;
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
    const st2 = schemaStatus(obj);
    if (st2 === "future") return { status: "future" };
    if (st2 !== "current") return { status: "invalid", error: "Not a Drop the Beat workspace." };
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
          const st2 = parseStored(current);
          if (st2.status === "future") return { status: SAVE.NOT_WRITTEN, generation, reason: "future", storedText: current, backup: "SKIPPED" };
          if (st2.status === "invalid") {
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
    const def2 = SOUNDS[ev.sound];
    if (!def2) throw new Error(`Unknown sound ${ev.sound}`);
    const cut = ev.cutAt !== void 0 ? { ...ev, cutAt: when + (ev.cutAt - ev.t) } : ev;
    if (def2.kind === "drum") return DRUMS2[ev.sound](ctx, out, cut, when);
    return PITCHED[ev.sound](ctx, out, cut, when, midiToHz(ev.midi), def2.release);
  }
  var noiseCache, DRUMS2, PITCHED;
  var init_voices = __esm({
    "js/audio/voices.js"() {
      init_sounds();
      init_music();
      init_ids();
      noiseCache = /* @__PURE__ */ new WeakMap();
      DRUMS2 = {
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
  var graph_exports = {};
  __export(graph_exports, {
    MASTER_GAIN: () => MASTER_GAIN,
    ceilingCurve: () => ceilingCurve,
    createGraph: () => createGraph
  });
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
            const pc = this._pendingCycle;
            this._pendingCycle = null;
            this._emit({ cycle: pc.cycle, id: pc.id });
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

  // js/audio/wav.js
  var wav_exports = {};
  __export(wav_exports, {
    analyse: () => analyse,
    dbfs: () => dbfs,
    encodeWav: () => encodeWav,
    estimateRender: () => estimateRender,
    exportWav: () => exportWav,
    renderBudget: () => renderBudget,
    renderTimeline: () => renderTimeline
  });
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
  var dbfs;
  var init_wav = __esm({
    "js/audio/wav.js"() {
      init_graph();
      init_timeline();
      init_limits();
      init_constants();
      init_ids();
      dbfs = (x) => x > 0 ? 20 * Math.log10(x) : -Infinity;
    }
  });

  // js/main.js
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
  function add(el, ...children) {
    el.append(...children.filter((c) => c !== null && c !== void 0 && c !== false));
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

  // js/core/progress.js
  init_curriculum();
  init_workspace();
  function lessonProgress(ws, lessonId) {
    const l = lessonOf(lessonId);
    const done = l.steps.filter((s2) => isStepDone(ws, `${lessonId}/${s2}`)).length;
    return { done, total: l.steps.length, complete: done === l.steps.length };
  }
  function chicagoUnlocked(ws) {
    return isStepDone(ws, "block/arrange");
  }
  function chicagoComplete(ws) {
    const r = getStopRecord(ws, "chicago");
    return !!(r && r.phases.hear && r.phases.build && r.phases.change && r.phases.keep);
  }
  function lessonLock(ws, lessonId) {
    const idx = LESSONS.findIndex((l) => l.id === lessonId);
    if (idx < 0) return { unlocked: false, reason: "Unknown lesson." };
    if (idx === 0) return { unlocked: true };
    const prev = LESSONS[idx - 1];
    if (!lessonProgress(ws, prev.id).complete) return { unlocked: false, reason: `Finish ${prev.title} first.` };
    if (lessonId === "festival" && !chicagoComplete(ws)) return { unlocked: false, reason: "Finish the Chicago house stop first (it opens after Block Party\u2019s Arrange step)." };
    return { unlocked: true };
  }
  var isLessonUnlocked = (ws, id) => lessonLock(ws, id).unlocked;
  function canEnterStep(ws, ref) {
    const [lessonId, stepId] = ref.split("/");
    const l = lessonOf(lessonId);
    if (!l || !l.steps.includes(stepId)) return { ok: false, reason: "That step does not exist." };
    const lock = lessonLock(ws, lessonId);
    if (!lock.unlocked) return { ok: false, reason: lock.reason };
    if (isStepDone(ws, ref)) return { ok: true, replay: true };
    const idx = l.steps.indexOf(stepId);
    for (let i = 0; i < idx; i++) {
      if (!isStepDone(ws, `${lessonId}/${l.steps[i]}`)) return { ok: false, reason: "Finish the earlier steps in this lesson first." };
    }
    return { ok: true, replay: false };
  }
  function furthestStep(ws, lessonId) {
    const l = lessonOf(lessonId);
    for (const s2 of l.steps) if (!isStepDone(ws, `${lessonId}/${s2}`)) return `${lessonId}/${s2}`;
    return `${lessonId}/${l.steps[l.steps.length - 1]}`;
  }
  function nextStepRef(ref) {
    const [lessonId, stepId] = ref.split("/");
    const l = lessonOf(lessonId);
    const i = l.steps.indexOf(stepId);
    return i + 1 < l.steps.length ? `${lessonId}/${l.steps[i + 1]}` : null;
  }
  function stepIndex(ref) {
    const [lessonId, stepId] = ref.split("/");
    return lessonOf(lessonId).steps.indexOf(stepId);
  }
  function stopStatus(ws, stopId) {
    if (stopId === "bronx") {
      const bb = getStepRecord(ws, "block/backbeat");
      return {
        phases: {
          hear: isStepDone(ws, "block/start"),
          build: isStepDone(ws, "block/backbeat"),
          change: isStepDone(ws, "block/variation"),
          keep: isStepDone(ws, "block/soundtrack")
        },
        stars: {
          part: !!(bb && bb.stars && bb.stars.part),
          full: !!(bb && bb.stars && bb.stars.full),
          variation: isStepDone(ws, "block/variation")
        },
        unlocked: true
      };
    }
    const r = getStopRecord(ws, stopId);
    const phases = r ? { ...r.phases } : { hear: false, build: false, change: false, keep: false };
    const stars = r ? { ...r.stars } : { part: false, full: false, variation: false };
    const unlocked = stopId === "chicago" ? chicagoUnlocked(ws) : isLessonUnlocked(ws, "junction");
    return { phases, stars, unlocked };
  }
  function totalDone(ws) {
    return ws.progress.steps.filter((r) => r.done).length;
  }
  function campaignComplete(ws) {
    return totalDone(ws) === TOTAL_STEPS && chicagoComplete(ws) && stopStatus(ws, "havana").phases.keep;
  }

  // js/core/look.js
  init_challenges();
  init_match();
  var ext2 = (ws, key) => ws && ws.ext && ws.ext[key] && typeof ws.ext[key] === "object" && !Array.isArray(ws.ext[key]) ? ws.ext[key] : {};
  var metCount = (ws) => cleanMet(ext2(ws, "machine").met).length;
  var bestShow = (ws) => {
    const b = ext2(ws, "machine").bestShow;
    return Number.isInteger(b) && b >= 0 && b <= 100 ? b : 0;
  };
  var matchBest = (ws) => cleanBest(ext2(ws, "match").best);
  var warmup = MATCH_LEVELS[0].rounds.map((r) => r.id);
  var SKINS = Object.freeze([
    { id: "classic", title: "Classic", how: "Yours from the start.", earned: () => true },
    { id: "sunset", title: "Sunset", how: "Finish the Block Party lesson.", earned: (ws) => lessonProgress(ws, "block").complete },
    { id: "neon", title: "Neon night", how: "Meet 6 of DJ Penny\u2019s challenges.", earned: (ws) => metCount(ws) >= 6 },
    { id: "ocean", title: "Deep blue", how: "Get an encore (energy 75 or more) when you perform for the crowd.", earned: (ws) => bestShow(ws) >= 75 },
    { id: "gold", title: "Gold record", how: "Earn 3 stars on every Warm-up ears round in Groove Match.", earned: (ws) => warmup.every((id) => matchBest(ws)[id] === 3) },
    { id: "tape", title: "Cassette", how: "Earn 18 stars in Groove Match.", earned: (ws) => totalStars(matchBest(ws)) >= 18 },
    { id: "chrome", title: "Studio chrome", how: `Meet all ${CHALLENGES.length} of DJ Penny\u2019s challenges.`, earned: (ws) => metCount(ws) >= CHALLENGES.length }
  ]);
  var IDS = SKINS.map((s2) => s2.id);
  var ownedSkins = (ws) => SKINS.filter((s2) => s2.earned(ws)).map((s2) => s2.id);
  function currentSkin(ws) {
    const id = ext2(ws, "look").skin;
    return IDS.includes(id) && ownedSkins(ws).includes(id) ? id : "classic";
  }
  var cleanSeen = (raw) => Array.isArray(raw) ? [...new Set(raw.filter((id) => IDS.includes(id)))] : [];
  var newSkins = (ws) => {
    const seen = cleanSeen(ext2(ws, "look").seen);
    return ownedSkins(ws).filter((id) => id !== "classic" && !seen.includes(id));
  };
  function withLook(ws, patch) {
    const cur = ext2(ws, "look");
    const next = { ...cur, ...patch };
    if (patch.seen) next.seen = cleanSeen([...cleanSeen(cur.seen), ...patch.seen]);
    return { ...ws, ext: { ...ws.ext || {}, look: next } };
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
      const st2 = app.save.status;
      if (app.mode !== "writer" || app.hold || st2 === "unknown" || st2 === "conflict") break;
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
  var NAV = [["#/", "Beat machine"], ["#/map", "Learn"], ["#/match", "Groove Match"], ["#/create", "Free Create"], ["#/library", "Library"], ["#/data", "Save codes"], ["#/settings", "Settings"]];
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
  function buildShell(root) {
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
      h("a", { class: "brand", href: "#/", "aria-label": "Drop the Beat \u2014 beat machine" }, logo(), h("span", null, "Drop the Beat")),
      h(
        "nav",
        { class: "main-nav", "aria-label": "Main" },
        NAV.map(([href, label]) => h("a", { href, "data-nav": href }, label)),
        pageLink("studio.html", "The Studio \u2192", { class: "cross-link", "data-cross": "studio" })
      ),
      h("div", { class: "status-wrap" }, status, actions)
    );
    const nav = header.querySelector(".main-nav");
    header.insertBefore(navToggle(header, nav), nav);
    const main = h("main", { id: "main", tabindex: "-1" });
    const footer = h(
      "footer",
      { class: "app-footer" },
      h("a", { href: "#/help", "data-help-link": "" }, "How to play"),
      " \xB7 ",
      h("a", { href: "#/privacy" }, "Privacy"),
      " \xB7 ",
      h("a", { href: "#/about" }, "About and sources"),
      " \xB7 ",
      h("span", { class: "small muted" }, "Local test build. Recording features are not part of this build.")
    );
    root.replaceChildren(header, main, footer, h("div", { id: "announcer", class: "visually-hidden", "aria-live": "polite" }));
    keepClearOf(header);
    const render = () => {
      const st2 = saveStatusText();
      status.textContent = st2.text;
      status.className = `save-status ${st2.cls}`;
      status.dataset.save = app.mode === "writer" ? app.save.status : app.mode;
      const kids = [];
      if (app.save.status === "not-written") kids.push(button("Retry", () => retrySave(), { class: "btn tiny" }));
      if (app.save.status === "unknown") kids.push(button("Check again", () => reconcile(), { class: "btn tiny" }));
      if (app.save.status === "unknown" || app.save.status === "conflict" || app.mode !== "writer" || app.save.status === "not-written" || app.hold) kids.push(h("a", { class: "btn tiny", href: "#/data" }, "Export / fix"));
      actions.replaceChildren(...kids);
      for (const a of header.querySelectorAll("[data-nav]")) {
        const here = location.hash || "#/";
        const on = a.dataset.nav === "#/" ? here === "#/" || here === "#" : here.startsWith(a.dataset.nav);
        if (on) a.setAttribute("aria-current", "page");
        else a.removeAttribute("aria-current");
      }
    };
    onChange(render);
    window.addEventListener("hashchange", render);
    render();
    return { main, render };
  }
  function logo() {
    const NS2 = "http://www.w3.org/2000/svg";
    const svg2 = document.createElementNS(NS2, "svg");
    svg2.setAttribute("viewBox", "0 0 32 32");
    svg2.setAttribute("width", "28");
    svg2.setAttribute("height", "28");
    svg2.setAttribute("aria-hidden", "true");
    const parts = [
      ["circle", { cx: 16, cy: 16, r: 15, fill: "var(--panel-2)", stroke: "var(--accent)", "stroke-width": 2 }],
      ["circle", { cx: 16, cy: 16, r: 9, fill: "none", stroke: "var(--muted)", "stroke-width": 1 }],
      ["circle", { cx: 16, cy: 16, r: 3, fill: "var(--accent)" }],
      ["rect", { x: 23, y: 4, width: 3, height: 12, rx: 1.5, fill: "var(--accent-2)", transform: "rotate(25 24 10)" }]
    ];
    for (const [tag, attrs] of parts) {
      const el = document.createElementNS(NS2, tag);
      for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
      svg2.append(el);
    }
    return svg2;
  }

  // js/ui/router.js
  init_app();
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
  function onSpeechChange(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }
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
  var isSpeaking = () => speaking;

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
  function viewSignal() {
    return active ? active.signal : void 0;
  }

  // js/ui/views/home.js
  init_app();
  init_curriculum();

  // js/content/lessons.js
  init_build();
  init_scoring();
  init_constants();
  init_music();
  var ex = (seed, spec) => buildCreation(spec, { seed: `ex/${seed}` });
  var userStart = (spec, ref) => (ctx) => buildCreation(spec, { random: ctx.random, existingNames: ctx.names, origin: { kind: "lesson", step: ref } });
  var Q = [1, 5, 9, 13];
  var E82 = [1, 3, 5, 7, 9, 11, 13, 15];
  var S16 = Array.from({ length: 16 }, (_, i) => i + 1);
  var OFF = [3, 7, 11, 15];
  var span = (steps2, bars, per = 16) => Array.from({ length: bars }, (_, b) => steps2.map((s2) => s2 + b * per)).flat();
  var MENTORS = Object.freeze({
    penny: { name: "DJ Penny", role: "Beat machine and Block Party host", glyph: "\u25CE", color: "kick" },
    mae: { name: "Melody Mae", role: "Rooftop singer", glyph: "\u266A", color: "melody" },
    dee: { name: "Dee Spin-Cycle", role: "Laundromat bass player", glyph: "\u25C9", color: "bass" },
    ruth: { name: "Conductor Ruth", role: "Rhythm Junction guide", glyph: "\u25C6", color: "perc" },
    lina: { name: "Maestra Lina", role: "Havana stop guide", glyph: "\u2726", color: "perc" },
    knobs: { name: "Knobs", role: "Studio robot", glyph: "\u2699", color: "hatC" },
    juno: { name: "DJ Juno", role: "Chicago stop guide", glyph: "\u25C8", color: "clap" },
    pip: { name: "Stage Manager Pip", role: "Festival crew", glyph: "\u2605", color: "harmony" }
  });
  var BRONX_TARGET = [
    { track: "kick", steps: [1, 4, 9, 11], label: "Kick" },
    { track: "snare", steps: [5, 13], label: "Snare (backbeat)" },
    { track: "hatC", steps: E82, label: "Closed hats" }
  ];
  var bronxLanes = Object.fromEntries(BRONX_TARGET.map((l) => [l.track, l.steps]));
  var BREAK_LOOP = ex("break", { tempo: 96, lanes: bronxLanes });
  var HAVANA_TARGET = [
    { track: "perc", steps: CLAVE.son32, label: "Son clave 3-2 (clave sound)" },
    { track: "kick", steps: Q, label: "Practice pulse (kick on every beat)" },
    { track: "hatC", steps: OFF, label: "Practice offbeats (closed hat)" }
  ];
  var CHICAGO_TARGET = [
    { track: "kick", steps: Q, label: "Four-on-the-floor kick" },
    { track: "hatO", steps: OFF, label: "Offbeat open hats" },
    { track: "clap", steps: [5, 13], label: "Clap on 2 and 4" }
  ];
  var DECK = Object.freeze({
    tempo: 96,
    breakSpec: { tempo: 96, bars: 2, lanes: { kick: [1, 4, 9, 11, 17, 20, 25, 27, 28], snare: [5, 13, 21, 29], hatC: span(E82, 2) } },
    songSpec: { tempo: 96, bars: 2, lanes: { hatC: span(Q, 2), clap: [5, 13, 21, 29] }, bass: [[1, 43, 4], [9, 41, 4], [17, 43, 4], [25, 40, 4]], chords: ["G", "F"] }
  });
  function twoNotes(seed, a, b) {
    return ex(`two/${seed}`, { tempo: 90, melody: [[1, a, 2], [4, b, 3]] });
  }
  function progression(seed, chords, { tempo = 92, drums: drums2 = true } = {}) {
    const bars = chords.length;
    return ex(`prog/${seed}`, {
      tempo,
      bars,
      lanes: drums2 ? { kick: span([1, 9], bars), hatC: span(E82, bars) } : {},
      levels: { hatC: 0.35 },
      chords,
      bass: chords.map((ch, b) => [b * 16 + 1, CHORDS[ch].bass, 8])
    });
  }
  var flatHats = ex("dyn/flat", { tempo: 96, lanes: { kick: [1, 9], snare: [5, 13], hatC: S16 } });
  var accentHats = ex("dyn/accent", { tempo: 96, lanes: { kick: [1, 9], snare: [5, 13], hatC: S16 }, vel: { hatC: Object.fromEntries(S16.map((s2) => [s2, s2 % 4 === 1 ? 120 : s2 % 2 === 1 ? 85 : 40])) } });
  var timbreMelody = [[1, 64, 1], [2, 67, 1], [3, 69, 2], [5, 67, 1], [6, 64, 1], [7, 62, 2]];
  function waltzExample(seed, chord = "C", tempo = 132) {
    return ex(`waltz/${seed}`, { tempo, meter: [3, 4], grid: EIGHTH, bass: [[1, CHORDS[chord].bass, 1]], stabs: [[3, chord], [5, chord]], stabGrid: EIGHTH });
  }
  var alternating = ex("alt34", {
    tempo: 120,
    patterns: {
      W: { meter: [3, 4], grid: EIGHTH, bass: [[1, 36, 1]], stabs: [[3, "C"], [5, "C"]], stabGrid: EIGHTH, lanes: { kick: [1] } },
      F: { meter: [4, 4], lanes: { kick: [1, 9], snare: [5, 13], hatC: E82 }, bass: [[1, 43, 2], [9, 43, 2]] }
    },
    main: "W",
    sections: [["W", 2, "verse"], ["F", 2, "chorus"], ["W", 2, "verse"], ["F", 2, "chorus"]]
  });
  var STEPS = {};
  var def = (ref, step) => {
    STEPS[ref] = { ref, lesson: ref.split("/")[0], ...step };
  };
  def("block/start", {
    title: "Welcome to the block party",
    stop: { id: "bronx", phase: "hear" },
    blocks: [
      { id: "mentor", type: "mentor", mentor: "penny", text: "Welcome to the block party! I\u2019m DJ Penny, a made-up DJ for this game. In this lesson you\u2019ll build a beat the way party DJs did: find the part everyone dances to, then make it last." },
      { id: "b1", type: "text", claim: "B1" },
      { id: "b2", type: "text", kind: "plain", text: "The dancers waited for the break: the short part of a funk or soul record where the drums play almost alone." },
      { id: "card", type: "card", title: "Sound Card: the break", claims: ["B1", "B2"], text: "A break is a drum-heavy moment. Loop it, and you have the backbone of a beat. This demo is an original pattern played by the game\u2019s own synthesizer \u2014 no records are sampled anywhere in Drop the Beat.", demo: BREAK_LOOP, loops: 2, label: "Play the break demo", required: true }
    ]
  });
  def("block/pulse", {
    title: "Find the pulse",
    blocks: [
      { id: "t1", type: "text", text: "The pulse (the beat) is the steady count you could clap or walk to. Party music usually counts 1-2-3-4 over and over. Each group of four beats is called a bar." },
      { id: "q1", type: "quiz", prompt: "Which example has a steady pulse?", options: [
        { id: "a", label: "Example A", demo: ex("pulse/steady", { tempo: 96, lanes: { kick: Q } }) },
        { id: "b", label: "Example B", demo: ex("pulse/random", { tempo: 96, lanes: { kick: [1, 2, 7, 12, 14] } }) }
      ], answer: "a", explain: "Example A hits evenly on every beat. Example B lurches around." },
      { id: "t2", type: "text", text: "Now build it. This grid is one bar of 16 small steps \u2014 four for each beat. Beat 1 is step 1, beat 2 is step 5, beat 3 is step 9 and beat 4 is step 13. Put a kick on every beat, then press Play and listen to a full loop." },
      { id: "grid", type: "grid", lanes: [{ track: "kick", kind: "drum" }], stepTicks: SIXTEENTH, check: { kind: "cells", lanes: [{ track: "kick", steps: Q, label: "Kick" }] }, listen: true }
    ],
    work: { from: "fresh", start: userStart({ tempo: 96 }, "block/pulse") }
  });
  def("block/subdivide", {
    title: "Split the beat",
    blocks: [
      { id: "t1", type: "text", text: "Tempo is counted in BPM \u2014 beats per minute. This loop runs at 96 BPM, so 96 beats go by every minute. Split each beat in two and you get eighth notes; split it in four and you get sixteenth notes." },
      { id: "q1", type: "quiz", prompt: "Which example has hi-hats on every sixteenth step (four per beat)?", options: [
        { id: "a", label: "Example A", demo: ex("sub/eighths", { tempo: 96, lanes: { kick: Q, hatC: E82 } }) },
        { id: "b", label: "Example B", demo: ex("sub/sixteenths", { tempo: 96, lanes: { kick: Q, hatC: S16 } }) }
      ], answer: "b", explain: "Example B ticks four times per beat. Example A ticks twice." },
      { id: "q2", type: "quiz", prompt: "At 96 BPM, how many beats go by in one minute?", options: [{ id: "48", label: "48" }, { id: "96", label: "96" }, { id: "192", label: "192" }], answer: "96" },
      { id: "t2", type: "text", text: "A loop is a short pattern that repeats, and producers count loops in bars. Your kick is already on the beats. Add closed hi-hats on every eighth note \u2014 steps 1, 3, 5, 7, 9, 11, 13 and 15." },
      { id: "grid", type: "grid", lanes: [{ track: "kick", kind: "drum", editable: false }, { track: "hatC", kind: "drum" }], stepTicks: SIXTEENTH, check: { kind: "cells", lanes: [{ track: "hatC", steps: E82, label: "Closed hats" }] }, listen: true }
    ],
    work: { from: "fresh", start: userStart({ tempo: 96, lanes: { kick: Q } }, "block/subdivide") }
  });
  def("block/backbeat", {
    title: "Backbeat (Bronx Groove Match)",
    stop: { id: "bronx", phase: "build" },
    blocks: [
      { id: "t1", type: "text", text: "The backbeat is a snare (or clap) on beats 2 and 4 \u2014 steps 5 and 13. It\u2019s the snap that makes heads nod. Rebuild this break-style groove one layer at a time. Hints and replays are free, always." },
      { id: "groove", type: "groove", stop: "bronx", tempo: 96, layers: BRONX_TARGET, toDraft: true }
    ]
  });
  def("block/variation", {
    title: "Make it yours",
    stop: { id: "bronx", phase: "change" },
    blocks: [
      { id: "t1", type: "text", text: "Now change it on purpose. Move a kick, add an open hat, drop a clap on step 16 \u2014 change at least two steps from the groove you built, then listen to a full loop. Your ears are the judge here." },
      { id: "grid", type: "grid", lanes: ["kick", "snare", "clap", "hatC", "hatO", "perc"].map((t) => ({ track: t, kind: "drum" })), stepTicks: SIXTEENTH, check: { kind: "variation", min: 2 }, listen: true }
    ],
    work: { from: "draft", start: userStart({ tempo: 96, lanes: bronxLanes }, "block/variation"), toDraft: true }
  });
  def("block/arrange", {
    title: "A and B",
    blocks: [
      { id: "t1", type: "text", text: "Songs need change. Duplicate your pattern to make a B pattern, change something in B, then arrange sections \u2014 A A B A works well. Play the whole arrangement when you\u2019re done." },
      { id: "tip", type: "text", kind: "tip", text: "Tip: \u201CDuplicate pattern\u201D copies the pattern you\u2019re editing. Pick it in the pattern list to edit it, then use \u201CAdd section\u201D to place it in the song." },
      { id: "arr", type: "arrange", parts: ["drums"], check: { kind: "ab" }, listen: true, listenScope: "arrangement" },
      { id: "note", type: "note", text: "Finishing this step opens the Chicago house stop on the map." }
    ],
    work: { from: "draft", start: userStart({ tempo: 96, lanes: bronxLanes }, "block/arrange"), toDraft: true }
  });
  def("block/history1", {
    title: "The extended break",
    blocks: [
      { id: "b2", type: "text", claim: "B2" },
      { id: "b3", type: "text", claim: "B3" },
      { id: "ex", type: "example", label: "Hear a break extended twice", demo: ex("extended", { tempo: 96, bars: 2, lanes: { kick: [1, 4, 9, 11, 17, 20, 25, 27], snare: [5, 13, 21, 29], hatC: span(E82, 2) } }), loops: 3, required: false },
      { id: "q1", type: "quiz", prompt: "Why use two copies of the same record?", options: [{ id: "a", label: "To keep the break going longer" }, { id: "b", label: "To make the song louder" }, { id: "c", label: "Because one copy was scratched" }], answer: "a" },
      { id: "q2", type: "quiz", prompt: "What were the dancers who danced during the breaks called?", options: [{ id: "a", label: "DJs" }, { id: "b", label: "b-boys and b-girls" }, { id: "c", label: "MCs" }], answer: "b" }
    ]
  });
  def("block/decks", {
    title: "Two decks",
    blocks: [
      { id: "t1", type: "text", text: "Your turn on the decks. Deck A plays a two-bar break. Cue Deck B before the break runs out, and the break starts again instead of the song moving on. Keep it going twice." },
      { id: "deck", type: "deck", extensions: 2 }
    ]
  });
  def("block/history2", {
    title: "Many hands",
    blocks: [
      { id: "b4", type: "text", claim: "B4" },
      { id: "b5", type: "text", claim: "B5" },
      { id: "b6", type: "text", claim: "B6" },
      { id: "q1", type: "quiz", prompt: "Which statement is fairest?", options: [{ id: "a", label: "One DJ invented all of hip hop in one night." }, { id: "b", label: "Hip hop grew out of many people and communities." }, { id: "c", label: "Hip hop started in a big recording studio." }], answer: "b" }
    ]
  });
  def("block/soundtrack", {
    title: "Keep your Block Party beat",
    stop: { id: "bronx", phase: "keep" },
    blocks: [
      { id: "t1", type: "text", text: "Give your Block Party beat a last listen. Tweak anything you like, then keep it in your library." },
      { id: "ed", type: "editor", parts: ["drums"], check: null },
      { id: "keep", type: "keep", label: "Keep my Block Party beat", check: { kind: "hasTracks", tracks: ["drums"] } }
    ],
    work: { from: "draft", start: userStart({ tempo: 96, lanes: bronxLanes }, "block/soundtrack") }
  });
  var UPDOWN = [[60, 67, "up"], [72, 64, "down"], [65, 65, "same"], [62, 69, "up"], [67, 60, "down"], [64, 64, "same"]];
  def("rooftop/updown", {
    title: "Up, down or same?",
    blocks: [
      { id: "mentor", type: "mentor", mentor: "mae", text: "Hi, I\u2019m Melody Mae \u2014 a made-up rooftop singer. Up here we answer each other with tunes. First, train your ears." },
      { id: "t1", type: "text", text: "Pitch is how high or low a note sounds. Listen to two notes: does the second one go up, go down, or stay the same?" },
      ...UPDOWN.map(([a, b, ans], i) => ({
        id: `q${i + 1}`,
        type: "quiz",
        prompt: `Pair ${i + 1}: up, down or same?`,
        play: twoNotes(`ud${i}`, a, b),
        options: [{ id: "up", label: "Up" }, { id: "down", label: "Down" }, { id: "same", label: "Same" }],
        answer: ans
      }))
    ]
  });
  def("rooftop/names", {
    title: "Note names",
    blocks: [
      { id: "t1", type: "text", text: "Musicians name notes with seven letters: C D E F G A B, and then it starts again at C. On a keyboard, C sits just to the left of each group of two black keys." },
      { id: "keys", type: "keys", prompts: ["C", "E", "G", "D", "A", "F", "B"] }
    ]
  });
  var INTERVALS = [[60, 62, "step"], [60, 64, "skip"], [60, 67, "leap"], [67, 65, "step"], [72, 60, "leap"], [64, 67, "skip"]];
  def("rooftop/steps", {
    title: "Steps, skips and leaps",
    blocks: [
      { id: "t1", type: "text", text: "The distance between two notes is an interval. Neighbours like C to D are a step. Skipping one letter, like C to E, is a skip. Anything bigger is a leap." },
      ...INTERVALS.map(([a, b, ans], i) => ({
        id: `q${i + 1}`,
        type: "quiz",
        prompt: `Pair ${i + 1}: step, skip or leap?`,
        play: twoNotes(`iv${i}`, a, b),
        options: [{ id: "step", label: "Step" }, { id: "skip", label: "Skip" }, { id: "leap", label: "Leap" }],
        answer: ans
      }))
    ]
  });
  var ECHO1 = [[1, 60], [3, 62], [5, 64], [7, 67]];
  var ECHO2 = [[1, 67], [3, 64], [4, 62], [5, 60], [7, 62]];
  def("rooftop/echo", {
    title: "Echo",
    blocks: [
      { id: "t1", type: "text", text: "Echo game: listen to a short phrase, then rebuild it on the grid. Each row is a note (high at the top) and each column is an eighth-note step. Hints and replays are free." },
      { id: "echo1", type: "echo", label: "Phrase 1", target: ECHO1, tempo: 90 },
      { id: "echo2", type: "echo", label: "Phrase 2", target: ECHO2, tempo: 90 }
    ]
  });
  var CALL2 = [[1, 64], [2, 64], [3, 67], [5, 69], [6, 67], [7, 64]];
  def("rooftop/answer", {
    title: "Your answer",
    blocks: [
      { id: "t1", type: "text", text: "Now you answer. Listen to the call, then write your own reply \u2014 at least three notes \u2014 and play it. There\u2019s no single right answer. One idea: ending on C often sounds like coming home." },
      { id: "call", type: "example", label: "Hear the call", demo: ex("call", { tempo: 90, melody: CALL2, lanes: { hatC: Q }, levels: { hatC: 0.3 } }), loops: 2, required: true },
      { id: "mel", type: "melody", check: { kind: "melodyMin", min: 3 }, listen: true }
    ],
    work: { from: "fresh", start: userStart({ tempo: 90, lanes: { kick: [1, 9], hatC: Q }, levels: { hatC: 0.3, kick: 0.6 } }, "rooftop/answer"), toDraft: true }
  });
  def("rooftop/soundtrack", {
    title: "Keep your rooftop tune",
    blocks: [
      { id: "t1", type: "text", text: "Put your melody over a beat. Change the drums or the melody however you like, then keep it." },
      { id: "ed", type: "editor", parts: ["drums", "melody"], check: null },
      { id: "keep", type: "keep", label: "Keep my rooftop tune", check: { kind: "hasTracks", tracks: ["drums", "melody"], minMelody: 3 } }
    ],
    work: { from: "draft", start: userStart({ tempo: 90, lanes: { kick: [1, 9], hatC: Q }, melody: CALL2 }, "rooftop/soundtrack") }
  });
  var groove = { kick: [1, 4, 9, 11], snare: [5, 13], hatC: E82 };
  def("laundromat/role", {
    title: "What the bass does",
    blocks: [
      { id: "mentor", type: "mentor", mentor: "dee", text: "I\u2019m Dee Spin-Cycle \u2014 fictional laundromat owner, real bass fan. The washers go round and round, and so does a good bass line." },
      { id: "t1", type: "text", text: "The bass is the low part that ties the drums to the harmony. It often lands with the kick drum and plays the chord\u2019s main note." },
      { id: "q1", type: "quiz", prompt: "Which example has a bass line?", options: [
        { id: "a", label: "Example A", demo: ex("role/nobass", { tempo: 96, lanes: groove }) },
        { id: "b", label: "Example B", demo: ex("role/bass", { tempo: 96, lanes: groove, bass: [[1, 36, 2], [4, 36, 1], [9, 43, 2], [11, 45, 2]] }) }
      ], answer: "b" },
      { id: "q2", type: "quiz", prompt: "What does a bass line usually do?", options: [{ id: "a", label: "Plays the highest notes in the song" }, { id: "b", label: "Plays low notes that lock with the drums and outline the chords" }, { id: "c", label: "Only plays at the very end" }], answer: "b" }
    ]
  });
  def("laundromat/lock", {
    title: "Lock with the kick",
    blocks: [
      { id: "t1", type: "text", text: "The kick plays on steps 1, 4, 9 and 11. Place bass notes on at least two of those steps. Use \u201CSet pitch\u201D to change a note\u2019s pitch \u2014 it never deletes notes." },
      { id: "grid", type: "grid", lanes: [{ track: "kick", kind: "drum", editable: false }, { track: "bass", kind: "bass" }], stepTicks: SIXTEENTH, bassPitches: BASS_PENTATONIC, check: { kind: "coincide", a: "kick", b: "bass", min: 2 }, listen: true }
    ],
    work: { from: "fresh", start: userStart({ tempo: 96, lanes: { kick: [1, 4, 9, 11], hatC: E82 }, levels: { hatC: 0.35 } }, "laundromat/lock") }
  });
  def("laundromat/triads", {
    title: "Build triads",
    blocks: [
      { id: "t1", type: "text", text: "A chord is three or more notes played together. A triad stacks three notes by skipping a letter each time: C-E-G is C major, F-A-C is F major, G-B-D is G major and A-C-E is A minor." },
      { id: "triads", type: "triads", chords: ["C", "F", "G", "Am"] }
    ]
  });
  def("laundromat/changes", {
    title: "Hear the changes",
    blocks: [
      { id: "t1", type: "text", text: "Chords change to move the music along. Listen and count the bars: 1, 2, 3, 4." },
      { id: "q1", type: "quiz", prompt: "On which bar does the chord change?", play: progression("cf", ["C", "C", "F", "F"]), options: [{ id: "2", label: "Bar 2" }, { id: "3", label: "Bar 3" }, { id: "4", label: "Bar 4" }], answer: "3" },
      { id: "q2", type: "quiz", prompt: "How many different chords do you hear?", play: progression("cgaf", ["C", "G", "Am", "F"]), options: [{ id: "2", label: "2" }, { id: "3", label: "3" }, { id: "4", label: "4" }], answer: "4" }
    ]
  });
  def("laundromat/home", {
    title: "Harmonic home",
    blocks: [
      { id: "t1", type: "text", text: "Some chords feel restful, like home; others feel like they want to go somewhere. In the key of C, the C chord is home." },
      { id: "q1", type: "quiz", prompt: "Which ending sounds finished \u2014 like coming home?", options: [
        { id: "a", label: "Ending A", demo: progression("home-a", ["F", "G", "C"], { drums: false }) },
        { id: "b", label: "Ending B", demo: progression("home-b", ["F", "C", "G"], { drums: false }) }
      ], answer: "a", explain: "Ending A lands on C, the home chord. Ending B stops on G and feels like it is still waiting." }
    ]
  });
  def("laundromat/progression", {
    title: "Your progression",
    blocks: [
      { id: "t1", type: "text", text: "Build a four-bar chord progression from C, F, G and Am \u2014 one chord per bar. Any order works. Try starting or ending on C, then listen." },
      { id: "chords", type: "chords", check: { kind: "chordsFilled", bars: 4 }, listen: true }
    ],
    work: { from: "fresh", start: userStart({ tempo: 92, bars: 4, lanes: { kick: span([1, 9], 4), hatC: span(E82, 4) }, levels: { hatC: 0.35 } }, "laundromat/progression"), toDraft: true }
  });
  def("laundromat/bass", {
    title: "Root bass",
    blocks: [
      { id: "t1", type: "text", text: "Root bass: under each chord, the bass plays the chord\u2019s letter name. Under C play C, under F play F, under G play G, under Am play A. Put a bass note on the first step of each bar \u2014 use the bar buttons to move between bars." },
      { id: "grid", type: "grid", lanes: [{ track: "bass", kind: "bass" }], stepTicks: SIXTEENTH, bassPitches: BASS_CHOICES, showChords: true, check: { kind: "rootBass", bars: 4 }, listen: true }
    ],
    work: { from: "draft", start: userStart({ tempo: 92, bars: 4, chords: ["C", "F", "G", "C"], lanes: { kick: span([1, 9], 4), hatC: span(E82, 4) } }, "laundromat/bass"), toDraft: true }
  });
  def("laundromat/soundtrack", {
    title: "Keep your laundromat groove",
    blocks: [
      { id: "t1", type: "text", text: "Drums, bass and chords together. Adjust anything, then keep it." },
      { id: "ed", type: "editor", parts: ["drums", "bass", "harmony"], check: null },
      { id: "keep", type: "keep", label: "Keep my laundromat groove", check: { kind: "hasTracks", tracks: ["drums", "bass", "harmony"] } }
    ],
    work: { from: "draft", start: userStart({ tempo: 92, bars: 4, chords: ["C", "F", "G", "C"], bass: [[1, 36], [17, 41], [33, 43], [49, 36]], lanes: { kick: span([1, 9], 4), hatC: span(E82, 4) } }, "laundromat/soundtrack") }
  });
  def("junction/meter", {
    title: "Count in 3 or 4",
    blocks: [
      { id: "mentor", type: "mentor", mentor: "ruth", text: "All aboard! I\u2019m Conductor Ruth, a fictional guide. At Rhythm Junction, beats switch tracks \u2014 let\u2019s learn to count them." },
      { id: "t1", type: "text", text: "Meter is how beats group into bars. In 4/4 you count 1-2-3-4. In 3/4 you count 1-2-3. Listen for the strong first beat and count until it comes round again." },
      { id: "q1", type: "quiz", prompt: "Example 1: groups of 3 or 4?", play: waltzExample("m1", "C"), options: [{ id: "3", label: "3" }, { id: "4", label: "4" }], answer: "3" },
      { id: "q2", type: "quiz", prompt: "Example 2: groups of 3 or 4?", play: ex("meter/4", { tempo: 100, lanes: { kick: [1, 9], snare: [5, 13], hatC: E82 }, vel: { kick: { 1: 127 } } }), options: [{ id: "3", label: "3" }, { id: "4", label: "4" }], answer: "4" },
      { id: "q3", type: "quiz", prompt: "Example 3: groups of 3 or 4?", play: ex("meter/3b", { tempo: 110, meter: [3, 4], lanes: { kick: [1], hatC: [1, 5, 9], snare: [9] }, vel: { kick: { 1: 127 } } }), options: [{ id: "3", label: "3" }, { id: "4", label: "4" }], answer: "3" }
    ]
  });
  def("junction/waltzhistory", {
    title: "The waltz",
    blocks: [
      { id: "w1", type: "text", claim: "W1" },
      { id: "w2", type: "text", claim: "W2" },
      { id: "w3", type: "text", claim: "W3" },
      { id: "ex", type: "example", label: "Hear an oom-pah-pah", demo: waltzExample("hist", "F"), loops: 4, required: false },
      { id: "q1", type: "quiz", prompt: "What meter is a waltz in?", options: [{ id: "34", label: "3/4" }, { id: "44", label: "4/4" }, { id: "54", label: "5/4" }], answer: "34" }
    ]
  });
  def("junction/waltz", {
    title: "Oom-pah-pah",
    blocks: [
      { id: "t1", type: "text", text: "Build a waltz pattern with bass and chords: a bass note on beat 1 (\u201Coom\u201D), then chords on beats 2 and 3 (\u201Cpah-pah\u201D). This 3/4 bar has six eighth-note steps: beat 1 is step 1, beat 2 is step 3, beat 3 is step 5." },
      { id: "grid", type: "grid", lanes: [{ track: "bass", kind: "bass" }, { track: "chord", kind: "chord" }], stepTicks: EIGHTH, bassPitches: [36, 41, 43, 45], check: { kind: "waltz" }, listen: true }
    ],
    work: { from: "fresh", start: userStart({ tempo: 132, meter: [3, 4] }, "junction/waltz"), toDraft: true }
  });
  def("junction/sync", {
    title: "Syncopation and clave",
    stop: { id: "havana", phase: "build" },
    blocks: [
      { id: "t1", type: "text", text: "Syncopation puts accents where you do not expect them: between the main beats, or on the weak ones. It creates a pull that makes you want to move." },
      { id: "q1", type: "quiz", prompt: "Which clap pattern is syncopated?", options: [
        { id: "a", label: "Example A", demo: ex("sync/on", { tempo: 100, lanes: { kick: Q, clap: Q } }) },
        { id: "b", label: "Example B", demo: ex("sync/off", { tempo: 100, lanes: { kick: Q, clap: [4, 7, 11, 14] } }) }
      ], answer: "b" },
      { id: "mentor", type: "mentor", mentor: "lina", text: "Bienvenidos to the Havana stop. I\u2019m Maestra Lina, a fictional guide. Clave is a short pattern that the rest of the music lines up with. Let\u2019s hear it, then build it." },
      { id: "h1", type: "text", claim: "H1" },
      {
        id: "card",
        type: "card",
        title: "Sound Card: clave",
        claims: ["H1", "H2", "H3"],
        stopPhase: "havana:hear",
        text: "Musicians often write clave across two bars of eighth notes. Here it is compressed into one bar of 16 sixteenth steps: the spacing between strokes stays the same, but at the same quarter-note tempo it lasts half as long as the two-bar version. This demo is son clave, 3-2, on the game\u2019s synthesized clave sound.",
        demo: ex("clave/son32", { tempo: 100, lanes: { perc: CLAVE.son32 } }),
        loops: 3,
        label: "Play son clave 3-2",
        required: true
      },
      {
        id: "groove",
        type: "groove",
        stop: "havana",
        stopPhase: "havana:build",
        tempo: 100,
        sounds: { perc: "dtb.clave.v1" },
        layers: HAVANA_TARGET,
        note: "The kick and hat layers are practice layers so you can feel clave against a steady beat \u2014 they are not a traditional son arrangement."
      }
    ]
  });
  def("junction/beyond", {
    title: "Other groupings",
    stop: { id: "havana", phase: "change" },
    blocks: [
      { id: "t1", type: "text", text: "Beats can group in other ways. Eight eighth notes can be counted 2+2+2+2, or 3+3+2: ONE-two-three FOUR-five-six SEVEN-eight." },
      { id: "q1", type: "quiz", prompt: "How is this pattern grouped?", play: ex("group/332", { tempo: 100, lanes: { kick: [1, 7, 13], hatC: E82 }, vel: { hatC: { 1: 120, 7: 120, 13: 120, 3: 50, 5: 50, 9: 50, 11: 50, 15: 50 } } }), options: [{ id: "2222", label: "2+2+2+2" }, { id: "332", label: "3+3+2" }, { id: "44", label: "4+4" }], answer: "332" },
      { id: "h2", type: "text", claim: "H2" },
      { id: "q2", type: "quiz", prompt: "Which one is rumba clave?", options: [
        { id: "a", label: "Example A", demo: ex("clave/son32b", { tempo: 100, lanes: { perc: CLAVE.son32 } }) },
        { id: "b", label: "Example B", demo: ex("clave/rumba32", { tempo: 100, lanes: { perc: CLAVE.rumba32 } }) }
      ], answer: "b", explain: "In rumba clave the third stroke arrives one step later (step 8 instead of step 7)." },
      { id: "q3", type: "quiz", prompt: "This clave starts on its two-stroke side. Is it 3-2 or 2-3?", play: ex("clave/son23", { tempo: 100, lanes: { perc: CLAVE.son23, kick: [1] }, levels: { kick: 0.5 } }), options: [{ id: "32", label: "3-2" }, { id: "23", label: "2-3" }], answer: "23" },
      {
        id: "groove",
        type: "groove",
        stop: "havana",
        stopPhase: "havana:change",
        tempo: 100,
        sounds: { perc: "dtb.clave.v1" },
        variation: true,
        layers: [{ track: "perc", steps: CLAVE.son23, label: "Son clave 2-3" }],
        note: "After it matches, change something of your own \u2014 add a shaker feel with the hats, move the kick \u2014 and listen."
      },
      { id: "keep", type: "keep", label: "Keep my clave groove", source: "block:groove", stopPhase: "havana:keep", check: { kind: "notEmpty" } },
      { id: "alt", type: "example", label: "Hear 3/4 and 4/4 take turns", demo: alternating, scope: "arrangement", loops: 1, required: true },
      { id: "q4", type: "quiz", prompt: "In that demo, which section came first?", options: [{ id: "3", label: "A section counted in 3" }, { id: "4", label: "A section counted in 4" }], answer: "3" }
    ]
  });
  def("junction/soundtrack", {
    title: "Keep your junction track",
    blocks: [
      { id: "t1", type: "text", text: "Make a track that uses 3/4. Your oom-pah-pah is here. Add a 4/4 pattern and let them take turns if you like, then keep it." },
      { id: "ed", type: "editor", parts: ["drums", "bass", "harmony"], check: { kind: "meterUsed", num: 3, den: 4 } },
      { id: "keep", type: "keep", label: "Keep my junction track", check: { kind: "meterUsed", num: 3, den: 4 } }
    ],
    work: { from: "draft", start: userStart({ tempo: 132, meter: [3, 4], grid: EIGHTH, bass: [[1, 36, 1]], stabs: [[3, "C"], [5, "C"]], stabGrid: EIGHTH }, "junction/soundtrack") }
  });
  def("studio/timbre", {
    title: "Timbre",
    blocks: [
      { id: "mentor", type: "mentor", mentor: "knobs", text: "BEEP. I am Knobs, a fictional studio robot. Today: the color of sound." },
      { id: "t1", type: "text", text: "Timbre (say \u201CTAM-ber\u201D) is the colour of a sound \u2014 why two instruments sound different playing the same note. Same melody, three sounds:" },
      { id: "q1", type: "quiz", prompt: "Which one is the roundest, least bright sound?", options: [
        { id: "a", label: "Sound A", demo: ex("timbre/lead", { tempo: 100, melody: timbreMelody, sounds: { melody: "dtb.lead.v1" } }) },
        { id: "b", label: "Sound B", demo: ex("timbre/square", { tempo: 100, melody: timbreMelody, sounds: { melody: "dtb.square.v1" } }) },
        { id: "c", label: "Sound C", demo: ex("timbre/pluck", { tempo: 100, melody: timbreMelody, sounds: { melody: "dtb.pluck.v1" } }) }
      ], answer: "a", explain: "Sound A is a triangle wave: few bright overtones, so it sounds round. B is a buzzier square wave; C starts bright and quickly darkens, like a pluck." },
      { id: "q2", type: "quiz", prompt: "Which one starts bright and quickly turns darker, like a plucked string?", options: [{ id: "a", label: "Sound A" }, { id: "b", label: "Sound B" }, { id: "c", label: "Sound C" }], answer: "c" }
    ]
  });
  def("studio/tr808", {
    title: "Drum machines",
    blocks: [
      { id: "t1", type: "text", claim: "T1" },
      { id: "t2", type: "text", claim: "T2" },
      {
        id: "card",
        type: "card",
        title: "Sound Card: drum-machine sounds",
        claims: ["T1", "T2"],
        text: "These are Drop the Beat\u2019s own synthesized sounds, inspired by classic drum machines \u2014 they are not recordings of a TR-808. Listen for the long, booming kick, the clap and the cowbell.",
        demo: ex("808ish", { tempo: 96, lanes: { kick: [1, 11], clap: [5, 13], hatC: E82, perc: [4, 7, 15] }, sounds: { perc: "dtb.cowbell.v1" }, params: { kick: { decay: 1, pitch: 45 } } }),
        loops: 2,
        label: "Play the demo",
        required: true
      },
      { id: "q1", type: "quiz", prompt: "How did the TR-808 make its sounds?", options: [{ id: "a", label: "By playing recordings of real drums" }, { id: "b", label: "With electronic circuits (analog synthesis)" }, { id: "c", label: "With a microphone" }], answer: "b" }
    ]
  });
  def("studio/kicklab", {
    title: "Kick lab",
    blocks: [
      { id: "t1", type: "text", text: "A kick\u2019s length changes everything. A short kick punches; a long kick booms. Make one of each and listen. Then choose which one goes into your studio song." },
      { id: "lab", type: "kicklab" }
    ],
    work: {
      from: "fresh",
      start: userStart({ tempo: 96, patterns: { A: { lanes: { kick: [1, 11], snare: [5, 13], hatC: E82 }, bass: [[1, 36, 2], [11, 43, 2]] } }, main: "A", sections: [["A", 4, "verse"]], params: { kick: { decay: 0.8 } } }, "studio/kicklab"),
      toDraft: true
    }
  });
  def("studio/dynamics", {
    title: "Dynamics",
    blocks: [
      { id: "t1", type: "text", text: "Dynamics are how loud or soft notes are. Loud accents and soft \u201Cghost\u201D notes give a groove life." },
      { id: "q1", type: "quiz", prompt: "Which hi-hat part has accents?", options: [{ id: "a", label: "Example A", demo: flatHats }, { id: "b", label: "Example B", demo: accentHats }], answer: "b" },
      { id: "t2", type: "text", text: "Now shape the hats. Choose \u201CChange loudness\u201D, then tap hits to make some loud and some soft. Listen to a full loop." },
      { id: "grid", type: "grid", velocity: true, lanes: [{ track: "kick", kind: "drum", editable: false }, { track: "hatC", kind: "drum" }], stepTicks: SIXTEENTH, check: { kind: "velocityLevels", track: "hatC", min: 2 }, listen: true }
    ],
    work: { from: "fresh", start: userStart({ tempo: 96, lanes: { kick: [1, 9], hatC: E82 } }, "studio/dynamics") }
  });
  def("studio/song", {
    title: "Build a song",
    blocks: [
      { id: "t1", type: "text", text: "Build a song of 8 to 32 bars. Start with an intro, end with an outro, and include at least one verse and one chorus. Make the chorus clearly different from the verse \u2014 add a melody, bring in chords, change the drums." },
      { id: "tip", type: "text", kind: "tip", text: "Tip: duplicate pattern A to make a chorus pattern, change it, then set each section\u2019s role and pattern in the arrangement." },
      { id: "song", type: "song", check: { kind: "song", minBars: 8, maxBars: 32 }, listen: true, listenScope: "arrangement" }
    ],
    work: { from: "draft", start: userStart({ tempo: 96, patterns: { A: { lanes: { kick: [1, 11], snare: [5, 13], hatC: E82 }, bass: [[1, 36, 2], [11, 43, 2]] } }, main: "A", sections: [["A", 4, "verse"]] }, "studio/song"), toDraft: true }
  });
  def("studio/soundtrack", {
    title: "Keep your song",
    blocks: [
      { id: "t1", type: "text", text: "Keep your song in the library. At the Rooftop Festival you\u2019ll perform it." },
      { id: "ed", type: "song", check: null },
      { id: "keep", type: "keep", label: "Keep my studio song", check: { kind: "song", minBars: 8, maxBars: 32 } }
    ],
    work: { from: "draft", start: userStart({ tempo: 96, patterns: { A: { lanes: { kick: [1, 11], snare: [5, 13], hatC: E82 } } }, main: "A", sections: [["A", 4, "verse"]] }, "studio/soundtrack") }
  });
  def("festival/soundcheck", {
    title: "Soundcheck",
    blocks: [
      { id: "mentor", type: "mentor", mentor: "pip", text: "Stage Manager Pip here \u2014 fictional, but very organised. Let\u2019s check your song before the show." },
      { id: "t1", type: "text", text: "Pick the song you\u2019ll perform. It needs an intro and an outro, a verse and a chorus, 8 to 32 bars, and drums, bass, melody and harmony you can hear somewhere in it. You can fix anything right here." },
      { id: "sc", type: "soundcheck" }
    ]
  });
  def("festival/show", {
    title: "Showtime",
    blocks: [
      { id: "t1", type: "text", text: "Showtime! Launch each section when you\u2019re ready \u2014 your cue lands when the current section ends, and a section keeps looping until you cue the next one. Prefer not to play live? The assisted performance and the visual run-through count too." },
      { id: "perf", type: "perform" }
    ],
    work: { from: "draft", start: null }
  });
  def("festival/bow", {
    title: "Take a bow",
    blocks: [
      { id: "bow", type: "bow" }
    ]
  });
  var STOP_PAGES = {
    "stop/chicago": {
      ref: "stop/chicago",
      lesson: "stop/chicago",
      title: "Chicago house",
      stopId: "chicago",
      blocks: [
        { id: "mentor", type: "mentor", mentor: "juno", text: "Hey, I\u2019m DJ Juno \u2014 a fictional guide. Welcome to Chicago. Same drum lanes you used at the block party, very different feel." },
        { id: "h-head", type: "text", kind: "heading", text: "Hear" },
        { id: "c1", type: "text", claim: "C1" },
        { id: "c3", type: "text", claim: "C3" },
        {
          id: "card",
          type: "card",
          title: "Sound Card: four on the floor",
          claims: ["C1", "C2"],
          stopPhase: "chicago:hear",
          text: "A kick on every beat, open hats between them, a clap on 2 and 4. This demo is an original pattern at 122 BPM, a tempo chosen for this game \u2014 house tempos vary.",
          demo: ex("chicago", { tempo: 122, lanes: { kick: Q, hatO: OFF, clap: [5, 13] } }),
          loops: 3,
          label: "Play the house demo",
          required: true
        },
        { id: "c2", type: "text", claim: "C2" },
        { id: "b-head", type: "text", kind: "heading", text: "Build, then Change" },
        {
          id: "groove",
          type: "groove",
          stop: "chicago",
          stopPhase: "chicago:build",
          variationPhase: "chicago:change",
          tempo: 122,
          layers: CHICAGO_TARGET,
          variation: true,
          note: "After the groove matches, change something on purpose \u2014 use the same tools as Block Party\u2019s variation step \u2014 and listen to a full loop."
        },
        { id: "k-head", type: "text", kind: "heading", text: "Keep" },
        { id: "keep", type: "keep", label: "Keep my house groove", source: "block:groove", stopPhase: "chicago:keep", check: { kind: "notEmpty" } }
      ]
    }
  };
  function stepDef(ref) {
    return STEPS[ref] || STOP_PAGES[ref] || null;
  }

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
  function portrait(id, size = 56) {
    const make = PORTRAITS[id];
    if (!make) return null;
    if (id === "penny" || id === "knobs") return make(size);
    return svg("0 0 64 64", make(), { width: size, height: size, class: `art-portrait art-${id}` });
  }
  var STROKE = { fill: "none", stroke: "currentColor", "stroke-width": 3, "stroke-linecap": "round", "stroke-linejoin": "round" };
  var ICONS = {
    block: () => svg("0 0 48 48", [
      // boombox
      s("rect", { x: 5, y: 15, width: 38, height: 24, rx: 4, ...STROKE }),
      s("path", { d: "M14 15V9h20v6", ...STROKE }),
      s("circle", { cx: 15, cy: 28, r: 6, ...STROKE }),
      s("circle", { cx: 33, cy: 28, r: 6, ...STROKE }),
      s("circle", { cx: 15, cy: 28, r: 1.5, fill: "currentColor" }),
      s("circle", { cx: 33, cy: 28, r: 1.5, fill: "currentColor" })
    ]),
    rooftop: () => svg("0 0 48 48", [
      // rooftop with notes
      s("path", { d: "M4 40h40M8 40V26h14v14M26 40V20h14v20", ...STROKE }),
      s("path", { d: "M30 10v8a3 3 0 1 1-2-3", ...STROKE }),
      s("path", { d: "M38 6v8a3 3 0 1 1-2-3M30 10l8-4", ...STROKE })
    ]),
    laundromat: () => svg("0 0 48 48", [
      // washing machine
      s("rect", { x: 9, y: 5, width: 30, height: 38, rx: 4, ...STROKE }),
      s("path", { d: "M9 14h30", ...STROKE }),
      s("circle", { cx: 24, cy: 29, r: 9, ...STROKE }),
      s("path", { d: "M18 30c3-3 6 3 12 0", ...STROKE }),
      s("circle", { cx: 15, cy: 10, r: 1.5, fill: "currentColor" })
    ]),
    junction: () => svg("0 0 48 48", [
      // crossing tracks
      s("path", { d: "M8 44L20 4M40 44L28 4M12 34h24M15 24h18M17 14h14", ...STROKE })
    ]),
    studio: () => svg("0 0 48 48", [
      // mixing desk knobs
      s("rect", { x: 5, y: 10, width: 38, height: 28, rx: 4, ...STROKE }),
      s("path", { d: "M14 16v16M24 16v16M34 16v16", ...STROKE }),
      s("rect", { x: 11, y: 20, width: 6, height: 4, rx: 1, fill: "currentColor" }),
      s("rect", { x: 21, y: 26, width: 6, height: 4, rx: 1, fill: "currentColor" }),
      s("rect", { x: 31, y: 18, width: 6, height: 4, rx: 1, fill: "currentColor" })
    ]),
    festival: () => svg("0 0 48 48", [
      // stage with lights
      s("path", { d: "M4 40h40M8 40V22h32v18M6 22l18-14 18 14", ...STROKE }),
      s("circle", { cx: 16, cy: 30, r: 2, fill: "currentColor" }),
      s("circle", { cx: 24, cy: 30, r: 2, fill: "currentColor" }),
      s("circle", { cx: 32, cy: 30, r: 2, fill: "currentColor" })
    ]),
    bronx: () => svg("0 0 48 48", [
      // two turntables
      s("rect", { x: 3, y: 14, width: 42, height: 22, rx: 3, ...STROKE }),
      s("circle", { cx: 14, cy: 25, r: 7, ...STROKE }),
      s("circle", { cx: 34, cy: 25, r: 7, ...STROKE }),
      s("path", { d: "M20 18l3-3M40 18l3-3", ...STROKE })
    ]),
    havana: () => svg("0 0 48 48", [
      // two clave sticks
      s("path", { d: "M8 38L34 12M14 42L40 16", ...STROKE, "stroke-width": 5 }),
      s("path", { d: "M38 8l2-2M42 10l2-2M40 4v-2", ...STROKE })
    ]),
    chicago: () => svg("0 0 48 48", [
      // four-on-the-floor bars
      s("path", { d: "M4 42h40", ...STROKE }),
      ...[8, 18, 28, 38].map((x) => s("rect", { x: x - 3, y: 18, width: 6, height: 24, rx: 2, fill: "currentColor" })),
      s("path", { d: "M8 10h32", ...STROKE, "stroke-dasharray": "2 6" })
    ])
  };
  function icon2(name, size = 44) {
    const make = ICONS[name];
    if (!make) return null;
    const el = make();
    el.setAttribute("width", String(size));
    el.setAttribute("height", String(size));
    el.setAttribute("class", `art-icon art-${name}`);
    return el;
  }

  // js/ui/townmap.js
  var SPOTS = [
    { id: "block", x: 90, y: 200, color: "#ff8a3d", label: "Block Party" },
    { id: "rooftop", x: 225, y: 120, color: "#7fd0ff", label: "Rooftop" },
    { id: "laundromat", x: 360, y: 205, color: "#b48cff", label: "Laundromat" },
    { id: "junction", x: 495, y: 115, color: "#a7e35a", label: "Rhythm Junction" },
    { id: "studio", x: 630, y: 200, color: "#4fd1c5", label: "Studio" },
    { id: "festival", x: 745, y: 105, color: "#ffd166", label: "Festival" }
  ];
  function building(id, color) {
    const dark = "#1d1830";
    switch (id) {
      case "block":
        return [
          // courtyard with speakers and string lights
          s("rect", { x: -38, y: -30, width: 76, height: 40, rx: 6, fill: "#2b2350", stroke: color, "stroke-width": 2 }),
          s("rect", { x: -32, y: -24, width: 14, height: 30, rx: 3, fill: dark }),
          s("rect", { x: 18, y: -24, width: 14, height: 30, rx: 3, fill: dark }),
          s("circle", { cx: -25, cy: -14, r: 4, fill: color }),
          s("circle", { cx: 25, cy: -14, r: 4, fill: color }),
          s("path", { d: "M-38 -36 Q 0 -22 38 -36", fill: "none", stroke: "#ffd166", "stroke-width": 2, "stroke-dasharray": "2 5" })
        ];
      case "rooftop":
        return [
          // building with a rooftop garden
          s("rect", { x: -28, y: -44, width: 56, height: 54, rx: 4, fill: "#2b2350", stroke: color, "stroke-width": 2 }),
          ...[-16, 0, 16].flatMap((x) => [s("rect", { x: x - 5, y: -32, width: 10, height: 10, rx: 2, fill: "#ffd166", opacity: 0.7 }), s("rect", { x: x - 5, y: -14, width: 10, height: 10, rx: 2, fill: "#ffd166", opacity: 0.45 })]),
          s("path", { d: "M-24 -44 q6 -10 12 0 q6 -10 12 0 q6 -10 12 0 q6 -10 12 0", fill: "#7ee08a" })
        ];
      case "laundromat":
        return [
          // shop front with round washer windows
          s("rect", { x: -36, y: -34, width: 72, height: 44, rx: 5, fill: "#2b2350", stroke: color, "stroke-width": 2 }),
          s("rect", { x: -36, y: -42, width: 72, height: 10, rx: 3, fill: color }),
          ...[-20, 0, 20].map((x) => s("circle", { cx: x, cy: -12, r: 7, fill: "#3b3360", stroke: "#cfe9ff", "stroke-width": 2 }))
        ];
      case "junction":
        return [
          // little station with a clock and track
          s("rect", { x: -32, y: -34, width: 64, height: 44, rx: 4, fill: "#2b2350", stroke: color, "stroke-width": 2 }),
          s("path", { d: "M-38 -34 L0 -52 L38 -34 Z", fill: color }),
          s("circle", { cx: 0, cy: -16, r: 9, fill: "#f4f1ff" }),
          s("path", { d: "M0 -16 V-22 M0 -16 H5", stroke: dark, "stroke-width": 2 }),
          s("path", { d: "M-44 14 H44 M-40 18 V10 M-24 18 V10 M-8 18 V10 M8 18 V10 M24 18 V10 M40 18 V10", stroke: "#8a83a8", "stroke-width": 2 })
        ];
      case "studio":
        return [
          // studio with an ON AIR style lamp and a fader panel
          s("rect", { x: -34, y: -36, width: 68, height: 46, rx: 6, fill: "#2b2350", stroke: color, "stroke-width": 2 }),
          s("rect", { x: -14, y: -46, width: 28, height: 9, rx: 3, fill: "#ff6b7d" }),
          ...[-18, -6, 6, 18].map((x, i) => s("rect", { x: x - 2, y: -26 + i % 2 * 8, width: 4, height: 18, rx: 2, fill: "#c9d6e3" }))
        ];
      default:
        return [
          // festival stage with a canopy and lights
          s("path", { d: "M-42 10 V-26 H42 V10 Z", fill: "#2b2350", stroke: color, "stroke-width": 2 }),
          s("path", { d: "M-46 -26 L0 -50 L46 -26 Z", fill: color }),
          ...[-28, -14, 0, 14, 28].map((x, i) => s("circle", { cx: x, cy: -18, r: 3, fill: ["#ff6fae", "#7fd0ff", "#ffd166", "#7ee08a", "#b48cff"][i] }))
        ];
    }
  }
  function townMap(ws, firstOpenId) {
    const road = s("path", {
      d: "M40 240 C 140 230, 160 140, 225 150 S 330 240, 360 235 S 470 140, 495 145 S 600 235, 630 230 S 720 130, 770 130",
      fill: "none",
      stroke: "#3b3360",
      "stroke-width": 16,
      "stroke-linecap": "round"
    });
    const dash = s("path", {
      d: "M40 240 C 140 230, 160 140, 225 150 S 330 240, 360 235 S 470 140, 495 145 S 600 235, 630 230 S 720 130, 770 130",
      fill: "none",
      stroke: "#8a83a8",
      "stroke-width": 2,
      "stroke-dasharray": "8 10"
    });
    const sky = [
      s("rect", { x: 0, y: 0, width: 820, height: 280, rx: 16, fill: "#191330" }),
      ...Array.from({ length: 26 }, (_, i) => s("circle", { cx: i * 97 % 810 + 5, cy: i * 53 % 70 + 8, r: i % 3 ? 1.2 : 1.8, fill: "#f4f1ff", opacity: 0.5 })),
      s("circle", { cx: 780, cy: 34, r: 14, fill: "#f4f1ff", opacity: 0.85 }),
      s("path", { d: "M0 280 V250 H60 V232 H110 V258 H180 V240 H260 V262 H340 V246 H420 V264 H520 V244 H600 V262 H700 V238 H820 V280 Z", fill: "#140f24" })
    ];
    const spots = SPOTS.map((sp) => {
      const lock = lessonLock(ws, sp.id);
      const prog = lessonProgress(ws, sp.id);
      const here = sp.id === firstOpenId;
      const g = s("g", { class: ["tm-spot", lock.unlocked ? "open" : "locked", prog.complete ? "done" : "", here ? "here" : ""], transform: `translate(${sp.x} ${sp.y})`, "data-map-spot": sp.id });
      g.append(s("ellipse", { cx: 0, cy: 12, rx: 46, ry: 8, fill: "#000", opacity: 0.35 }), ...building(sp.id, sp.color));
      const w = sp.label.length * 7.6 + 16;
      g.append(s("rect", { x: -w / 2, y: 21, width: w, height: 19, rx: 9.5, fill: "#14111f", opacity: 0.9, stroke: lock.unlocked ? sp.color : "#3b3360" }));
      g.append(s("text", { x: 0, y: 34, "text-anchor": "middle", fill: lock.unlocked ? "#f4f1ff" : "#b9b0d9", "font-size": 13, "font-weight": 700, "font-family": "system-ui, sans-serif" }, sp.label));
      if (prog.complete) g.append(s("text", { x: 34, y: -36, "text-anchor": "middle", "font-size": 20, fill: "#ffd166" }, "\u2605"));
      if (!lock.unlocked) g.append(s("text", { x: 0, y: -2, "text-anchor": "middle", "font-size": 20 }, "\u{1F512}"));
      if (here) g.append(s(
        "g",
        { class: "tm-here" },
        s("rect", { x: -40, y: -78, width: 80, height: 20, rx: 10, fill: "#ff8a3d" }),
        s("text", { x: 0, y: -64, "text-anchor": "middle", "font-size": 11, "font-weight": 800, fill: "#1a1022", "font-family": "system-ui, sans-serif" }, "YOU ARE HERE")
      ));
      if (!lock.unlocked) return g;
      const a = s("a", { href: `#/lesson/${sp.id}`, tabindex: "-1", "aria-hidden": "true" });
      a.append(g);
      return a;
    });
    return svg("0 0 820 280", [...sky, road, dash, ...spots], { class: "town-map", "data-town-map": "", preserveAspectRatio: "xMidYMid meet" });
  }

  // js/ui/views/home.js
  init_dub();
  init_lagos();

  // js/core/cards.js
  init_workspace();
  init_dub();
  var stopDone = (ws, id) => Object.values(stopStatus(ws, id).phases).every(Boolean);
  var lessonCard = (ref) => stepDef(ref).blocks.find((b) => b.type === "card");
  var demoPlan = (() => {
    const p = fullPlan();
    p.skank[1] = false;
    p.melody[1] = false;
    p.melody[2] = false;
    p.echo[3] = true;
    return p;
  })();
  var DUB_CARD = Object.freeze({
    id: "card",
    type: "card",
    title: "Sound Card: dub",
    claims: ["K2", "K3"],
    text: "Dub is a remix made at the mixing desk: parts drop out and come back, and echoes fill the space they leave. King Tubby was one of the best-known dubbers, among many in 1970s Kingston. This demo is the game\u2019s own riddim, dubbed by the game, not a recording.",
    demo: dubCreation(demoPlan, "card/dub"),
    scope: "arrangement",
    loops: 1,
    label: "Play the dub demo"
  });
  var CARDS = Object.freeze([
    { id: "break", place: "The Bronx", how: "Finish the Bronx stop (inside Block Party).", block: lessonCard("block/start"), earned: (ws) => stopDone(ws, "bronx") },
    { id: "clave", place: "Havana", how: "Finish the Havana stop (inside Rhythm Junction).", block: lessonCard("junction/sync"), earned: (ws) => stopDone(ws, "havana") },
    { id: "house", place: "Chicago", how: "Finish the Chicago house stop.", block: lessonCard("stop/chicago"), earned: (ws) => stopDone(ws, "chicago") },
    { id: "machines", place: "Studio Time", how: "Finish the Drum machines step in Studio Time.", block: lessonCard("studio/tr808"), earned: (ws) => isStepDone(ws, "studio/tr808") },
    { id: "dub", place: "Kingston", how: "Finish the Kingston dub bonus stop.", block: DUB_CARD, earned: dubDone }
  ]);
  var ownedCards = (ws) => CARDS.filter((c) => c.earned(ws)).map((c) => c.id);

  // js/ui/views/home.js
  var LESSON_INFO = {
    block: { mentor: "penny", blurb: "Pulse, subdivisions, backbeat, A/B arrangement, the extended break and two decks. (Bronx, 1973 stop.)" },
    rooftop: { mentor: "mae", blurb: "Up and down, note names, intervals, echo phrases and your own melodic answer." },
    laundromat: { mentor: "dee", blurb: "Bass with the kick, C/F/G/Am triads, chord changes, home, progressions and root bass." },
    junction: { mentor: "ruth", blurb: "3/4 vs 4/4, the waltz, oom-pah-pah, syncopation, clave and other groupings. (Havana stop.)" },
    studio: { mentor: "knobs", blurb: "Timbre, drum machines, the kick lab, dynamics and an 8\u201332-bar song." },
    festival: { mentor: "pip", blurb: "Soundcheck, perform your song and take a bow." }
  };
  function homeView(main) {
    const ws = app.ws;
    const firstOpen = LESSONS.find((l) => lessonLock(ws, l.id).unlocked && !lessonProgress(ws, l.id).complete);
    const cards = LESSONS.map((l, i) => {
      const lock = lessonLock(ws, l.id);
      const p = lessonProgress(ws, l.id);
      const m = MENTORS[LESSON_INFO[l.id].mentor];
      return h(
        "li",
        { class: ["lesson-card", lock.unlocked ? "" : "locked", p.complete ? "complete" : "", `lane-${m.color}`], "data-lesson": l.id },
        h("div", { class: "lesson-icon", "aria-hidden": "true" }, icon2(l.id, 44)),
        h(
          "div",
          { class: "lesson-text" },
          h("h3", null, lock.unlocked ? h("a", { href: `#/lesson/${l.id}` }, `${i + 1}. ${l.title}`) : `${i + 1}. ${l.title}`),
          h("p", { class: "small" }, LESSON_INFO[l.id].blurb),
          h("p", { class: "small host-line", "data-host": LESSON_INFO[l.id].mentor }, portrait(LESSON_INFO[l.id].mentor, 28), h("span", null, `Host: ${m.name} (fictional)`)),
          h("p", { class: "small progress-line" }, p.complete ? `\u2713 Complete (${p.total} steps)` : lock.unlocked ? `${p.done} of ${p.total} steps` : `\u{1F512} ${lock.reason}`)
        )
      );
    });
    const stopCard = (id, title, href, blurb, opens) => {
      const st2 = stopStatus(ws, id);
      const phases = ["hear", "build", "change", "keep"];
      const stars = Object.values(st2.stars).filter(Boolean).length;
      return h(
        "li",
        { class: ["stop-card", st2.unlocked ? "" : "locked"], "data-stop": id },
        h("div", { class: "stop-head" }, h("span", { class: "lesson-icon", "aria-hidden": "true" }, icon2(id, 40)), h("h3", null, h("a", { href }, title))),
        h("p", { class: "small" }, blurb),
        st2.unlocked ? null : h("p", { class: "small progress-line" }, `\u{1F512} ${opens}`),
        h(
          "p",
          { class: "phase-dots", role: "img", "aria-label": `Phases: ${phases.filter((p) => st2.phases[p]).length} of 4 done` },
          ...phases.map((p) => h("span", { class: ["dot", st2.phases[p] ? "on" : ""] }, `${st2.phases[p] ? "\u25CF" : "\u25CB"} ${p[0].toUpperCase() + p.slice(1)} `))
        ),
        h("p", { class: "small", role: "img", "aria-label": `${stars} of 3 stars` }, "\u2605".repeat(stars) + "\u2606".repeat(3 - stars))
      );
    };
    const complete = campaignComplete(ws);
    main.append(
      h(
        "section",
        { class: "hero" },
        h("h1", { tabindex: "-1" }, "Learn: lessons and stops"),
        h("p", { class: "lede" }, "Build beats, learn how music works, and visit three places where rhythms changed the world."),
        h(
          "div",
          { class: "row" },
          firstOpen ? h("a", { class: "btn primary big", href: `#/lesson/${furthestStep(ws, firstOpen.id)}`, "data-action": "continue-campaign" }, totalDone(ws) ? `Continue: ${firstOpen.title}` : "Start Block Party") : null,
          h("a", { class: "btn big", href: "#/create" }, "Free Create"),
          h("a", { class: "btn", href: "#/library" }, "My library"),
          h("a", { class: "btn", href: "#/cards", "data-link": "cards" }, `Sound Cards (${ownedCards(ws).length} of ${CARDS.length})`)
        ),
        h("figure", { class: "town-map-wrap", "aria-label": "Map of the Drop the Beat neighbourhood: the six lessons along one road. The lesson list below has the same links." }, townMap(ws, firstOpen ? firstOpen.id : null)),
        complete ? h("p", { class: "note ok" }, "\u2605 Campaign complete! Everything is replayable, and Free Create is all yours.") : null,
        app.legacyKeys.length ? h("p", { class: "note small" }, "Earlier Riff City data was found in this browser. Drop the Beat does not read, change or remove it.") : null
      ),
      h(
        "section",
        { "aria-labelledby": "lessons-h" },
        h("h2", { id: "lessons-h" }, "Lessons"),
        h("ol", { class: "lesson-cards" }, cards)
      ),
      h(
        "section",
        { "aria-labelledby": "stops-h" },
        h("h2", { id: "stops-h" }, "Historical stops"),
        h(
          "ul",
          { class: "stop-cards" },
          stopCard("bronx", "Bronx, 1973", "#/stop/bronx", "Loops, bars, BPM and extending the break \u2014 inside Block Party."),
          stopCard("havana", "Havana: clave", "#/stop/havana", "Son and rumba clave, 3-2 and 2-3 \u2014 inside Rhythm Junction.", lessonLock(ws, "junction").reason),
          stopCard("chicago", "Chicago house", "#/stop/chicago", "Four on the floor, offbeat hats and your own variation.", "Opens after Block Party\u2019s \u201CA and B\u201D step.")
        )
      ),
      h(
        "section",
        { "aria-labelledby": "bonus-h" },
        h("h2", { id: "bonus-h" }, "Bonus"),
        h(
          "ul",
          { class: "stop-cards" },
          h(
            "li",
            { class: ["stop-card", dubDone(ws) ? "done" : ""], "data-bonus-stop": "dub" },
            h("h3", null, h("a", { href: "#/dub" }, "Kingston, 1970s: dub"), dubDone(ws) ? " \u2605" : ""),
            h("p", { class: "small" }, "Arrange by taking things away: drop parts in and out and throw echoes. Open any time.")
          ),
          h(
            "li",
            { class: ["stop-card", lagosDone(ws) ? "done" : ""], "data-bonus-stop": "lagos" },
            h("h3", null, h("a", { href: "#/lagos" }, "Lagos: call and response"), lagosDone(ws) ? " \u2605" : ""),
            h("p", { class: "small" }, "A bell calls and claps answer. Practise the answer, rebuild both by ear, then make your own. Open any time.")
          )
        )
      )
    );
  }

  // js/ui/views/machine.js
  init_app();

  // js/ui/grid.js
  init_constants();
  init_model();
  init_music();
  init_music();
  init_sounds();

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
          const playing = scope2();
          scopes.set(cycle, playing);
          return buildTimeline(opts.getCreation(), {
            scope: playing,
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
      const playing = mine && (engine.state === "playing" || engine.state === "starting");
      const paused = engine.state === "paused" && mine;
      playBtn.setAttribute("aria-pressed", playing ? "true" : "false");
      playBtn.classList.toggle("playing", playing);
      playBtn.querySelector(".icon").textContent = playing ? "\u25A0" : "\u25B6";
      playBtn.querySelector(".lbl").textContent = playing ? "Stop" : paused ? "Resume" : "Play";
      restartBtn.hidden = !paused;
      if (paused) {
        const why = engine.pauseInfo.reason === "background" ? "Paused because the page went into the background." : engine.pauseInfo.reason === "interrupted" ? "Paused because sound was interrupted." : "Paused.";
        status.textContent = `${why} Resume starts from bar ${engine.pauseInfo.bar + 1}.`;
      } else if (playing) status.textContent = scope2() === "pattern" ? "Looping. Edits play on the next loop." : "Playing the arrangement.";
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

  // js/ui/grid.js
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
  function arrangementEditor({ getCreation: getCreation2, apply, random, onPick }) {
    const root = h("div", { class: "arrangement" });
    function render() {
      const active2 = document.activeElement;
      const key = active2 && root.contains(active2) ? active2.dataset.key : null;
      const c = getCreation2();
      const list = h("ol", { class: "sections" });
      c.sections.forEach((s2, i) => {
        const p = getPattern(c, s2.pattern);
        list.append(h(
          "li",
          { class: ["section", `role-${s2.role}`] },
          h("span", { class: "sec-num" }, `${i + 1}.`),
          h(
            "label",
            { class: "inline" },
            h("span", { class: "visually-hidden" }, `Section ${i + 1} role`),
            h(
              "select",
              { key: `role-${s2.id}`, on: { change: (e) => apply((x) => updateSection(x, s2.id, { role: e.target.value })) } },
              SECTION_ROLES.map((r) => h("option", { value: r, selected: r === s2.role }, ROLE_LABELS[r]))
            )
          ),
          h(
            "label",
            { class: "inline" },
            h("span", { class: "visually-hidden" }, `Section ${i + 1} pattern`),
            h(
              "select",
              { key: `pat-${s2.id}`, on: { change: (e) => apply((x) => updateSection(x, s2.id, { pattern: e.target.value })) } },
              c.patterns.map((pp) => h("option", { value: pp.id, selected: pp.id === s2.pattern }, `Pattern ${patternLetter(c, pp.id)} (${pp.meter.num}/${pp.meter.den}, ${pp.bars} bar${pp.bars === 1 ? "" : "s"})`))
            )
          ),
          h(
            "span",
            { class: "repeats", role: "group", "aria-label": `Section ${i + 1} repeats` },
            button("\u2212", () => s2.repeats > 1 && apply((x) => updateSection(x, s2.id, { repeats: s2.repeats - 1 })), { class: "btn tiny", key: `rm-${s2.id}`, "aria-label": `Fewer repeats for section ${i + 1}` }),
            h("span", { class: "rep" }, `\xD7${s2.repeats}`),
            button("+", () => s2.repeats < LIMITS.maxRepeats && apply((x) => updateSection(x, s2.id, { repeats: s2.repeats + 1 })), { class: "btn tiny", key: `rp-${s2.id}`, "aria-label": `More repeats for section ${i + 1}` })
          ),
          h("span", { class: "small muted" }, `${p.bars * s2.repeats} bar${p.bars * s2.repeats === 1 ? "" : "s"}`),
          button("\u2191", () => apply((x) => moveSection(x, s2.id, -1)), { class: "btn tiny", key: `up-${s2.id}`, "aria-label": `Move section ${i + 1} earlier`, disabled: i === 0 }),
          button("\u2193", () => apply((x) => moveSection(x, s2.id, 1)), { class: "btn tiny", key: `dn-${s2.id}`, "aria-label": `Move section ${i + 1} later`, disabled: i === c.sections.length - 1 }),
          onPick ? button("Edit pattern", () => onPick(s2.pattern), { class: "btn tiny", key: `ed-${s2.id}` }) : null,
          button("Remove", () => apply((x) => removeSection(x, s2.id)), { class: "btn tiny danger", key: `del-${s2.id}`, "aria-label": `Remove section ${i + 1}` })
        ));
      });
      const total = arrangementBars(c);
      root.replaceChildren(
        c.sections.length ? list : h("p", { class: "muted" }, "No sections yet. Add one to build a song."),
        h(
          "div",
          { class: "row" },
          h(
            "label",
            { class: "inline" },
            "Add a ",
            h("select", { key: "add-role", id: "add-role" }, SECTION_ROLES.map((r) => h("option", { value: r }, ROLE_LABELS[r])))
          ),
          h(
            "label",
            { class: "inline" },
            " using ",
            h("select", { key: "add-pat", id: "add-pat" }, c.patterns.map((pp) => h("option", { value: pp.id }, `Pattern ${patternLetter(c, pp.id)}`)))
          ),
          button("Add section", () => {
            const role = root.querySelector("#add-role").value;
            const pattern = root.querySelector("#add-pat").value;
            apply((x) => addSection(x, { role, pattern, random }).creation);
          }, { class: "btn small", key: "add-sec" })
        ),
        h("p", { class: "small" }, `Total: ${total} bar${total === 1 ? "" : "s"} in ${c.sections.length} section${c.sections.length === 1 ? "" : "s"}.`)
      );
      if (key) {
        const el = root.querySelector(`[data-key="${CSS.escape(key)}"]`);
        if (el) el.focus({ preventScroll: true });
      }
    }
    root.refresh = render;
    render();
    return root;
  }
  function mixer({ getCreation: getCreation2, apply, tracks = TRACK_IDS, solo, setSolo, showSound = true }) {
    const root = h("div", { class: "mixer" });
    function render() {
      const active2 = document.activeElement;
      const key = active2 && root.contains(active2) ? active2.dataset.key : null;
      const c = getCreation2();
      const rows = tracks.map((tid) => {
        const t = getTrack(c, tid);
        const soundOpts = TRACK_SOUNDS[tid];
        return h(
          "div",
          { class: ["mix-row", `lane-${tid}`] },
          h("span", { class: "mix-name" }, TRACK_LABELS[tid]),
          h(
            "label",
            { class: "slider" },
            h("span", { class: "visually-hidden" }, `${TRACK_LABELS[tid]} level`),
            h("input", {
              type: "range",
              min: "0",
              max: "100",
              step: "1",
              value: String(Math.round(t.level * 100)),
              key: `lvl-${tid}`,
              "aria-valuetext": `${Math.round(t.level * 100)} percent`,
              on: { change: (e) => apply((x) => setTrack(x, tid, { level: Number(e.target.value) / 100 })) }
            })
          ),
          h(
            "label",
            { class: "slider pan" },
            h("span", { class: "visually-hidden" }, `${TRACK_LABELS[tid]} pan`),
            h("input", {
              type: "range",
              min: "-100",
              max: "100",
              step: "5",
              value: String(Math.round(t.pan * 100)),
              key: `pan-${tid}`,
              "aria-valuetext": t.pan === 0 ? "center" : `${Math.abs(Math.round(t.pan * 100))} percent ${t.pan < 0 ? "left" : "right"}`,
              on: { change: (e) => apply((x) => setTrack(x, tid, { pan: Number(e.target.value) / 100 })) }
            })
          ),
          h("button", {
            type: "button",
            class: ["chip", t.mute ? "active" : ""],
            key: `mute-${tid}`,
            "aria-pressed": t.mute ? "true" : "false",
            on: { click: () => apply((x) => setTrack(x, tid, { mute: !t.mute })) }
          }, t.mute ? "Muted" : "Mute"),
          setSolo ? h("button", {
            type: "button",
            class: ["chip", solo() === tid ? "active" : ""],
            key: `solo-${tid}`,
            "aria-pressed": solo() === tid ? "true" : "false",
            title: "Solo is a listening aid. It is not saved.",
            on: { click: () => {
              setSolo(solo() === tid ? null : tid);
              render();
            } }
          }, solo() === tid ? "Solo on" : "Solo") : null,
          showSound && soundOpts.length > 1 ? h(
            "label",
            { class: "inline" },
            h("span", { class: "visually-hidden" }, `${TRACK_LABELS[tid]} sound`),
            h(
              "select",
              { key: `snd-${tid}`, on: { change: (e) => apply((x) => setTrack(x, tid, { sound: e.target.value })) } },
              soundOpts.map((sid) => h("option", { value: sid, selected: t.sound === sid }, SOUNDS[sid].label))
            )
          ) : null,
          tid === "kick" ? h(
            "label",
            { class: "slider" },
            h("span", { class: "small" }, "Kick length"),
            h("input", {
              type: "range",
              min: "8",
              max: "150",
              step: "1",
              key: "kick-decay",
              value: String(Math.round((t.params && t.params.decay || SOUNDS[t.sound].params.decay.def) * 100)),
              "aria-valuetext": `${(t.params && t.params.decay || SOUNDS[t.sound].params.decay.def).toFixed(2)} seconds`,
              on: { change: (e) => apply((x) => setTrack(x, "kick", { params: { decay: Number(e.target.value) / 100 } })) }
            })
          ) : null
        );
      });
      root.replaceChildren(h("p", { class: "small muted" }, "Mute is saved with the creation. Solo is only a listening aid and is never saved."), ...rows);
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

  // js/ui/views/machine.js
  init_engine();
  init_timeline();
  init_build();
  init_workspace();
  init_model();
  init_names();
  init_sounds();
  init_constants();
  init_music();
  init_ids();

  // js/ui/stage.js
  init_engine();
  var EFFECT = { kick: "kick", snare: "clap", clap: "clap", hatC: "hat", hatO: "hat", perc: "perc", bass: "bass", melody: "tune", harmony: "tune" };
  function buildScene() {
    const defs = s(
      "defs",
      {},
      s(
        "linearGradient",
        { id: "sky", x1: 0, y1: 0, x2: 0, y2: 1 },
        s("stop", { offset: "0%", "stop-color": "#221a3d" }),
        s("stop", { offset: "100%", "stop-color": "#3a2350" })
      ),
      s(
        "radialGradient",
        { id: "floorGlow", cx: "50%", cy: "0%", r: "80%" },
        s("stop", { offset: "0%", "stop-color": "#b48cff", "stop-opacity": "0.9" }),
        s("stop", { offset: "100%", "stop-color": "#b48cff", "stop-opacity": "0" })
      )
    );
    const sky = s("rect", { x: 0, y: 0, width: 800, height: 220, fill: "url(#sky)" });
    const moon = s("circle", { cx: 700, cy: 38, r: 16, fill: "#f4f1ff", opacity: 0.85 });
    const skyline = s(
      "g",
      { fill: "#191330" },
      s("rect", { x: 0, y: 70, width: 70, height: 90 }),
      s("rect", { x: 60, y: 50, width: 50, height: 110 }),
      s("path", { d: "M110 160V60l30-24 30 24v100z" }),
      s("rect", { x: 180, y: 80, width: 60, height: 80 }),
      s("rect", { x: 560, y: 66, width: 64, height: 94 }),
      s("path", { d: "M620 160V74h40v-20h20v20h40v86z" }),
      s("rect", { x: 730, y: 90, width: 70, height: 70 })
    );
    const windows = s(
      "g",
      { fill: "#ffd166", opacity: 0.45 },
      ...[[72, 64], [88, 80], [128, 74], [146, 92], [196, 96], [572, 82], [596, 104], [640, 90], [688, 102], [748, 104]].map(([x, y]) => s("rect", { x, y, width: 6, height: 8, rx: 1 }))
    );
    const wire = s("path", { d: "M0 30 Q 200 70 400 34 T 800 30", fill: "none", stroke: "#5b4d86", "stroke-width": 2 });
    const bulbs = s("g", { class: "st-lights" }, ...Array.from({ length: 21 }, (_, i) => {
      const x = 20 + i * 38;
      const y = 30 + Math.sin(x / 800 * Math.PI * 2) * 14 + (x < 400 ? 16 * Math.sin(x / 400 * Math.PI) : 0);
      return s("circle", { cx: x, cy: y + 6, r: 5, class: ["bulb", i % 2 ? "odd" : "even"], fill: ["#ff8a3d", "#4fd1c5", "#ffd166", "#ff6fae"][i % 4] });
    }));
    const floor = s("rect", { x: 0, y: 160, width: 800, height: 60, fill: "#140f24" });
    const floorGlow = s("ellipse", { cx: 400, cy: 168, rx: 330, ry: 40, fill: "url(#floorGlow)", class: "st-floor" });
    const stageDeck = s("rect", { x: 250, y: 120, width: 300, height: 40, rx: 6, fill: "#2b2350", stroke: "#5b4d86" });
    const booth = s(
      "g",
      {},
      s("rect", { x: 330, y: 96, width: 140, height: 28, rx: 6, fill: "#3a2f66", stroke: "#7b6bb3" }),
      s("circle", { cx: 365, cy: 108, r: 9, fill: "#1a1430", stroke: "#b9b0d9" }),
      s("circle", { cx: 435, cy: 108, r: 9, fill: "#1a1430", stroke: "#b9b0d9" }),
      s("rect", { x: 392, y: 102, width: 16, height: 12, rx: 2, fill: "#ff8a3d", class: "st-tune" })
    );
    const dj = s(
      "g",
      { class: "st-dj" },
      s("circle", { cx: 400, cy: 78, r: 11, fill: "#c98a5e" }),
      s("path", { d: "M389 74c1-8 6-11 11-11s10 3 11 11z", fill: "#ff8a3d" }),
      s("path", { d: "M388 79a12 12 0 0 1 24 0", fill: "none", stroke: "#1a1022", "stroke-width": 3 }),
      s("path", { d: "M384 100c2-8 8-12 16-12s14 4 16 12z", fill: "#4fd1c5" })
    );
    const speaker = (x, cls) => s(
      "g",
      { class: ["st-speaker", cls] },
      s("rect", { x, y: 70, width: 70, height: 90, rx: 6, fill: "#221b3d", stroke: "#5b4d86" }),
      s("circle", { cx: x + 35, cy: 98, r: 14, class: "cone", fill: "#3b3360", stroke: "#b9b0d9" }),
      s("circle", { cx: x + 35, cy: 136, r: 16, class: "cone", fill: "#3b3360", stroke: "#b9b0d9" })
    );
    const sign = s(
      "g",
      { class: "st-sign" },
      s("rect", { x: 60, y: 120, width: 110, height: 30, rx: 6, fill: "#2b2350", stroke: "#a7e35a" }),
      s("text", { x: 115, y: 141, "text-anchor": "middle", fill: "#a7e35a", "font-size": 14, "font-weight": 700, "font-family": "system-ui, sans-serif" }, "COURTYARD")
    );
    const crowd = s("g", { class: "st-crowd" }, ...Array.from({ length: 9 }, (_, i) => {
      const x = 150 + i * 62;
      const col = ["#7fd0ff", "#ff6fae", "#ffd166", "#7ee08a", "#b48cff"][i % 5];
      return s(
        "g",
        { class: "fan" },
        s("circle", { cx: x, cy: 182, r: 9, fill: col }),
        s("path", { d: `M${x - 12} 220c0-14 5-22 12-22s12 8 12 22z`, fill: col, opacity: 0.85 }),
        s("path", { class: "arms", d: `M${x - 12} 204l-8-10M${x + 12} 204l8-10`, stroke: col, "stroke-width": 4, "stroke-linecap": "round" })
      );
    }));
    return svg("0 0 800 220", [defs, sky, moon, skyline, windows, wire, bulbs, floor, floorGlow, stageDeck, dj, booth, speaker(170, "left"), speaker(560, "right"), sign, crowd], { class: "stage-art", preserveAspectRatio: "xMidYMid meet" });
  }
  function stage() {
    const wrap = document.createElement("figure");
    wrap.className = "stage";
    wrap.setAttribute("aria-label", "Courtyard stage: lights, speakers and crowd react to the notes that are playing");
    const scene = buildScene();
    wrap.append(scene);
    const counts = { kick: 0, clap: 0, hat: 0, perc: 0, bass: 0, tune: 0 };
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
      }, effect === "bass" ? 220 : 130);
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

  // js/ui/exporter.js
  init_wav();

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

  // js/ui/views/machine.js
  init_challenges();
  init_today();
  init_model();
  init_scoring();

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
  function showReaction(reading) {
    const e = reading.energy;
    if (!reading.total) return { tier: 0, cheer: "Silence", line: "Nothing played. Put some hits in the grid first." };
    if (e >= 75) return { tier: 4, cheer: "Encore!", line: "The courtyard wants it again. They were dancing the whole time." };
    if (e >= 50) return { tier: 3, cheer: "Big cheer", line: "Hands up, feet moving. One more idea could tip it into an encore." };
    if (e >= 25) return { tier: 2, cheer: "Applause", line: "People liked it. Give them something to clap along to and they will move." };
    return { tier: 1, cheer: "A few claps", line: "They are listening. A steady kick and a backbeat give them a reason to dance." };
  }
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
    const add2 = (track2, step1, opts) => {
      if (!set(out, track2).has(String(step1))) out = toggleStep(out, pid, track2, step1 - 1, SIXTEENTH, opts);
    };
    if (IDEA_STEPS[id]) for (const [track2, list] of IDEA_STEPS[id]) for (const s2 of list) add2(track2, s2);
    if (id === "synco") {
      if (!set(out, "kick").has("11")) add2("kick", 11);
      else add2("kick", 15);
    }
    if (id === "bassLock") {
      const kicks = steps(set(out, "kick")).sort((a, b) => a - b);
      const targets = (kicks.length ? kicks : [1, 9]).slice(0, 2);
      if (!kicks.length) for (const s2 of targets) add2("kick", s2);
      const p = getPattern(out, pid);
      for (const s2 of targets) {
        const on = (s2 - 1) * SIXTEENTH;
        if (!p.events.some((e) => e.track === "bass" && e.on === on)) out = toggleStep(out, pid, "bass", s2 - 1, SIXTEENTH, { midi: 36 });
      }
    }
    if (id === "swing") {
      if (!getPattern(out, pid).events.some((e) => isSwungTick(e.on))) for (const s2 of [2, 4, 6, 8, 10, 12, 14, 16]) add2("hatC", s2);
      out = setSwing(out, 62);
    }
    return out;
  }

  // js/ui/views/machine.js
  var STARTER = Object.freeze({ tempo: 96, lanes: { kick: [1, 9, 11], snare: [5, 13], hatC: [1, 3, 5, 7, 9, 11, 13, 15] } });
  var E83 = [1, 3, 5, 7, 9, 11, 13, 15];
  var E16 = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16];
  var GROOVES = Object.freeze([
    { id: "starter", label: "Starter groove", spec: STARTER },
    { id: "boombap", label: "Boom bap", spec: { tempo: 90, lanes: { kick: [1, 8, 11], snare: [5, 13], hatC: E83 } } },
    { id: "house", label: "Four on the floor", spec: { tempo: 122, lanes: { kick: [1, 5, 9, 13], clap: [5, 13], hatO: [3, 7, 11, 15] } } },
    { id: "halftime", label: "Half-time", spec: { tempo: 140, lanes: { kick: [1, 12], snare: [9], hatC: E83 } } },
    { id: "clave", label: "Clave groove", spec: { tempo: 100, lanes: { perc: CLAVE.son32, kick: [1, 9], hatC: [3, 7, 11, 15] }, perc: "dtb.clave.v1" } },
    { id: "funk", label: "Funk", spec: { tempo: 100, lanes: { kick: [1, 3, 8, 11], snare: [5, 10, 13], hatC: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16] } } },
    { id: "trap", label: "Trap (half-time)", spec: { tempo: 140, lanes: { kick: [1, 8, 11, 15], snare: [9], hatC: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16], hatO: [7] } } },
    { id: "dembow", label: "Dembow", spec: { tempo: 96, lanes: { kick: [1, 5, 9, 13], snare: [4, 7, 12, 15], hatC: E83 } } },
    { id: "shuffle", label: "Shuffle (swung hats)", spec: { tempo: 92, swing: 66, lanes: { kick: [1, 9, 11], snare: [5, 13], hatC: E16 } } },
    // hats on every step, so swing has even steps to delay
    { id: "onedrop", label: "One drop", spec: { tempo: 76, lanes: { kick: [9], snare: [9], hatC: E83 } } },
    { id: "techno", label: "Techno", spec: { tempo: 130, lanes: { kick: [1, 5, 9, 13], hatC: E16, hatO: [3, 7, 11, 15] } } },
    { id: "disco", label: "Disco", spec: { tempo: 116, lanes: { kick: [1, 5, 9, 13], snare: [5, 13], hatC: E83, hatO: [3, 7, 11, 15] } } },
    { id: "afrobeat", label: "Afrobeat", spec: { tempo: 102, lanes: { kick: [1, 6, 9, 14], snare: [5, 13], hatC: E16 } } },
    { id: "empty", label: "Empty grid", spec: { tempo: 96, lanes: {} } }
  ]);
  var PAD_KEYS = Object.freeze({ kick: "1", snare: "2", clap: "3", hatC: "4", hatO: "5", perc: "6" });
  var pendingStarter = null;
  var machinePointer = (ws) => ws.ext && ws.ext.machine && typeof ws.ext.machine.creation === "string" ? ws.ext.machine.creation : null;
  function machineExt(ws) {
    return ws.ext && ws.ext.machine && typeof ws.ext.machine === "object" ? ws.ext.machine : {};
  }
  function withMachine(ws, patch) {
    return { ...ws, ext: { ...ws.ext || {}, machine: { ...machineExt(ws), ...patch } } };
  }
  function withPointer(ws, id) {
    return withMachine(ws, { creation: id });
  }
  var tipDismissed = false;
  var quickStartSeen = (ws) => {
    const t = ws && ws.ext && ws.ext.tips;
    return !!(t && typeof t === "object" && !Array.isArray(t) && t.quickStart === true);
  };
  var withQuickStartSeen = (ws) => {
    if (quickStartSeen(ws)) return ws;
    const prev = ws.ext && ws.ext.tips && typeof ws.ext.tips === "object" && !Array.isArray(ws.ext.tips) ? ws.ext.tips : {};
    return { ...ws, ext: { ...ws.ext || {}, tips: { ...prev, quickStart: true } } };
  };
  function freshStarter() {
    return buildCreation(STARTER, { random: defaultRandom, existingNames: allNames(app.ws), origin: { kind: "free" } });
  }
  function machineView(main) {
    const pointed = machinePointer(app.ws);
    const saved = pointed ? getCreation(app.ws, pointed) : null;
    const penny = MENTORS.penny;
    const head = h(
      "header",
      { class: "machine-head" },
      h("div", { class: "penny-portrait" }, pennyArt(64)),
      h(
        "div",
        null,
        h("h1", { tabindex: "-1" }, "Beat machine"),
        h("p", { class: "mentor-name" }, penny.name, " ", h("span", { class: "badge fiction" }, "Fictional DJ")),
        h("p", { class: "lede", "data-instructions": "" }, "Tap pads to hear sounds. Tap the grid to build your beat.")
      )
    );
    if (saved && !beginnerViewStatus(saved).ok) {
      main.append(h(
        "article",
        { class: "machine" },
        head,
        h(
          "div",
          { class: "note warn", "data-machine-complex": "" },
          h("p", null, `Your beat \u201C${renderName(saved.name)}\u201D now has more than this screen can show (${beginnerViewStatus(saved).reasons.join("; ")}). It stays exactly as it is.`),
          h(
            "div",
            { class: "row" },
            h("a", { class: "btn primary", href: `#/studio/${saved.id}` }, "Open it in the full editor"),
            button("Start a new beat here", () => {
              pendingStarter = freshStarter();
              update((ws) => withMachine(ws, { creation: null }), { save: false });
              location.hash = "#/?new=" + Date.now();
            }, { class: "btn", "data-action": "machine-new" })
          )
        ),
        links(null)
      ));
      return;
    }
    if (!saved && (!pendingStarter || getCreation(app.ws, pendingStarter.id))) pendingStarter = freshStarter();
    const current = () => saved ? getCreation(app.ws, saved.id) : getCreation(app.ws, pendingStarter.id) || pendingStarter;
    let adoptedId = saved ? saved.id : null;
    const tip = !saved && !tipDismissed && !quickStartSeen(app.ws) ? h(
      "div",
      { class: "note tip", "data-tip": "", role: "note" },
      h("p", null, h("strong", null, "DJ Penny\u2019s quick start: "), "1) Tap a pad. 2) Tap squares to build a loop. 3) Press Play. Your first change adds the beat to your library."),
      // a brand-new player (no lesson steps done) gets one clear first lesson
      totalDone(app.ws) === 0 ? h("p", { class: "small" }, h("a", { class: "btn small", href: "#/lesson/block/start", "data-action": "tip-block-party" }, "New here? Start Block Party")) : null,
      button("Got it", () => {
        tipDismissed = true;
        if (app.mode === "writer" && !app.hold && !inRecovery()) update(withQuickStartSeen, { reward: false });
        main.querySelector("h1")?.focus();
        tip.remove();
      }, { class: "btn small", "data-action": "tip-dismiss" })
    ) : null;
    const doc = createDoc({
      get: current,
      set: (c) => {
        if (!adoptedId) {
          adoptedId = c.id;
          if (tip) {
            tipDismissed = true;
            tip.remove();
          }
          update((ws) => withPointer(putCreation(ws, c), c.id));
        } else update((ws) => putCreation(ws, c));
      }
    });
    const lastPlayed = h("p", { class: "small pad-status", "aria-live": "polite", "data-pad-status": "" }, "");
    function trigger(trackId, padEl) {
      cancelSpeech();
      const c = current();
      const t = getTrack(c, trackId);
      const ev = { t: 0, dur: SIXTEENTH * (60 / (c.tempo * 96)), sound: t.sound, params: resolveParams(t.sound, t.params), vel: 100 / 127, track: trackId, gain: t.level, pan: t.pan };
      const ok = engine.audition(ev);
      lastPlayed.textContent = ok ? `\u25B6 ${TRACK_LABELS[trackId]}` : "Sound is not available in this browser.";
      if (padEl) {
        padEl.classList.remove("hit");
        void padEl.offsetWidth;
        padEl.classList.add("hit");
        clearTimeout(padEl._t);
        padEl._t = setTimeout(() => padEl.classList.remove("hit"), 160);
      }
      if (grid && grid.state.part !== trackId) {
        grid.state.part = trackId;
        grid.refresh();
      }
    }
    const pads = h(
      "div",
      { class: "pads", role: "group", "aria-label": "Drum pads (live sounds; they do not add notes)" },
      DRUM_TRACKS.map((tid) => {
        const label = tid === "perc" ? `Percussion (${SOUNDS[getTrack(current(), "perc").sound].label})` : TRACK_LABELS[tid];
        const pad2 = h(
          "button",
          { type: "button", class: ["pad", `lane-${tid}`], "data-pad": tid, "aria-keyshortcuts": PAD_KEYS[tid], "aria-label": `${label} pad. Shortcut key ${PAD_KEYS[tid]}.` },
          h("span", { class: "pad-label" }, label),
          h("span", { class: "pad-key", "aria-hidden": "true" }, PAD_KEYS[tid])
        );
        let pointerPressed = false;
        let keyHeld = false;
        pad2.addEventListener("pointerdown", (e) => {
          if (e.button !== 0) return;
          pointerPressed = true;
          trigger(tid, pad2);
        });
        pad2.addEventListener("pointercancel", () => {
          pointerPressed = false;
        });
        pad2.addEventListener("keydown", (e) => {
          if (e.key !== "Enter" && e.key !== " ") return;
          e.preventDefault();
          if (e.repeat || keyHeld) return;
          keyHeld = true;
          trigger(tid, pad2);
        });
        pad2.addEventListener("keyup", (e) => {
          if (e.key !== "Enter" && e.key !== " ") return;
          e.preventDefault();
          keyHeld = false;
        });
        pad2.addEventListener("blur", () => {
          keyHeld = false;
          pointerPressed = false;
        });
        pad2.addEventListener("click", (e) => {
          if (pointerPressed) {
            pointerPressed = false;
            return;
          }
          if (keyHeld) return;
          trigger(tid, pad2);
        });
        return pad2;
      })
    );
    document.addEventListener("keydown", (e) => {
      if (e.repeat || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === " " && e.target instanceof Element && !e.target.closest('button, a, input, select, textarea, dialog, [role="radio"], [tabindex]:not([tabindex="-1"])')) {
        e.preventDefault();
        if (engine.source && engine.source.id === id && (engine.state === "playing" || engine.state === "starting")) stopBtn.click();
        else playBtn.click();
        return;
      }
      if (e.target instanceof Element && e.target.closest("input, select, textarea, dialog")) return;
      const tid = Object.keys(PAD_KEYS).find((k) => PAD_KEYS[k] === e.key);
      if (!tid) return;
      e.preventDefault();
      trigger(tid, pads.querySelector(`[data-pad="${tid}"]`));
    }, { signal: viewSignal() });
    const id = newSourceId("machine");
    const position = h("p", { class: "machine-position", "aria-live": "off", "data-position": "" }, "Stopped.");
    const lcdBpm = h("span", { class: "lcd-bpm" }, `BPM ${String(current().tempo).padStart(3, "0")}`);
    const lcdStep = h("span", { class: "lcd-step" }, "STOP");
    const lcdDots = h("span", { class: "lcd-dots" }, ...Array.from({ length: 16 }, (_, i) => h("i", { class: i % 4 === 0 ? "beat" : "" })));
    const lcd = h("div", { class: "hw-lcd", "data-lcd": "" }, h("div", { class: "lcd-row", "aria-hidden": "true" }, lcdBpm, lcdDots, lcdStep), position);
    const unit = h("div", { class: "hw-unit", "data-hw": "" });
    const playBtn = button("\u25B6 Play", async () => {
      cancelSpeech();
      try {
        await engine.play({ id, loop: true, build: () => buildTimeline(current(), { loops: 1, continueLoop: true }) });
      } catch {
        position.textContent = "Sound is not available in this browser.";
      }
      renderTransport();
    }, { class: "btn primary big", "data-action": "machine-play" });
    const stopBtn = button("\u25A0 Stop", () => {
      engine.stop();
      renderTransport();
    }, { class: "btn big", "data-action": "machine-stop" });
    function renderTransport() {
      const mine = engine.source && engine.source.id === id && (engine.state === "playing" || engine.state === "starting");
      playBtn.setAttribute("aria-pressed", mine ? "true" : "false");
      playBtn.classList.toggle("playing", mine);
      unit.classList.toggle("playing", mine);
      if (!mine) {
        lcdStep.textContent = engine.state === "paused" ? "PAUSE" : "STOP";
        for (const d of lcdDots.children) d.classList.remove("on");
      }
      if (!mine) position.textContent = engine.state === "paused" && engine.source && engine.source.id === id ? "Paused. Press Play to start again." : "Stopped.";
    }
    track(engine.on(() => renderTransport()));
    track(onPlayhead((pos, sid) => {
      if (!pos || sid !== id || !pos.timeline) return;
      const step = Math.floor(heardTick(pos.timeline, pos.t) / SIXTEENTH) % 16;
      position.textContent = `Playing \u2014 beat ${Math.floor(step / 4) + 1}, step ${step + 1} of 16`;
      lcdStep.textContent = `STEP ${String(step + 1).padStart(2, "0")}`;
      [...lcdDots.children].forEach((d, i) => d.classList.toggle("on", i === step));
    }));
    const tempoLabel = h("span", null, `Tempo ${current().tempo} BPM`);
    const tempo = h("input", {
      type: "range",
      min: String(Math.min(60, current().tempo)),
      max: String(Math.max(180, current().tempo)),
      step: "1",
      value: String(current().tempo),
      "data-action": "machine-tempo",
      "aria-label": "Tempo in beats per minute",
      "aria-valuetext": `${current().tempo} beats per minute`,
      on: { change: (e) => doc.apply((c) => setTempo(c, Number(e.target.value))) }
    });
    const swingLabel = h("span", null, `Swing ${current().swing}%`);
    const swingHint = h(
      "p",
      { class: "small muted swing-hint", "data-swing-hint": "", hidden: true },
      "Swing moves only the in-between steps (2, 4, 6\xA0\u2026). Put a hit on one of them to hear the bounce."
    );
    const swing = h("input", {
      type: "range",
      min: "50",
      max: "75",
      step: "1",
      value: String(current().swing),
      "data-action": "machine-swing",
      "aria-label": "Swing percent",
      "aria-valuetext": `${current().swing} percent`,
      on: { change: (e) => doc.apply((c) => setSwing(c, Number(e.target.value))) }
    });
    const grooveSel = h(
      "select",
      { "data-action": "machine-groove", "aria-label": "Load a groove" },
      h("option", { value: "" }, "Load a groove\u2026"),
      h("option", { value: "surprise" }, "\u{1F3B2} Surprise me"),
      ...GROOVES.map((g) => h("option", { value: g.id }, g.label))
    );
    grooveSel.addEventListener("change", () => {
      let id2 = grooveSel.value;
      grooveSel.value = "";
      if (id2 === "surprise") {
        const pool = GROOVES.filter((x) => x.id !== "empty");
        id2 = pool[defaultRandom(4)[0] % pool.length].id;
      }
      const g = GROOVES.find((x) => x.id === id2);
      if (!g) return;
      const events = buildCreation({ lanes: g.spec.lanes }, { seed: `groove/${g.id}` }).patterns[0].events;
      const ok = doc.apply((c) => {
        let n = withPattern(c, c.main, (p) => ({ ...p, events: events.map((e) => ({ ...e })) }));
        n = setTempo(n, g.spec.tempo);
        n = setSwing(n, g.spec.swing || 50);
        if (g.spec.perc) n = setTrack(n, "perc", { sound: g.spec.perc });
        return n;
      });
      if (ok) announce(`Loaded ${g.label}. Undo brings back your beat.`);
    });
    const undoBtn = button("\u21B6 Undo", () => doc.undo(), { class: "btn", "data-action": "machine-undo" });
    const clearBtn = button("Clear", () => {
      if (doc.apply((c) => withPattern(c, c.main, (p) => p.events.length ? { ...p, events: [] } : p))) announce("Beat cleared. Undo brings it back.");
    }, { class: "btn", "data-action": "machine-clear" });
    const lanes = [...DRUM_TRACKS.map((t) => ({ track: t, kind: "drum" })), { track: "bass", kind: "bass" }];
    const grid = stepGrid({ getCreation: current, apply: doc.apply, getPatternId: () => current().main, lanes, stepTicks: SIXTEENTH, bassPitches: BASS_PENTATONIC, transportId: id });
    const nameLine = h("p", { class: "small muted", "data-machine-name": "" });
    const refresh = () => {
      const c = current();
      grid.refresh();
      undoBtn.disabled = !doc.canUndo();
      clearBtn.disabled = !getCreationEvents(c);
      tempoLabel.textContent = `Tempo ${c.tempo} BPM`;
      lcdBpm.textContent = `BPM ${String(c.tempo).padStart(3, "0")}`;
      tempo.min = String(Math.min(60, c.tempo));
      tempo.max = String(Math.max(180, c.tempo));
      tempo.value = String(c.tempo);
      tempo.setAttribute("aria-valuetext", `${c.tempo} beats per minute`);
      swingLabel.textContent = `Swing ${c.swing}%`;
      swing.value = String(c.swing);
      swing.setAttribute("aria-valuetext", `${c.swing} percent`);
      const main2 = c.patterns.find((p) => p.id === c.main);
      swingHint.hidden = !(c.swing > 50 && main2 && !main2.events.some((e) => isSwungTick(e.on)));
      renderChallenge();
      renderToday();
      const percPad = pads.querySelector('[data-pad="perc"] .pad-label');
      if (percPad) percPad.textContent = `Percussion (${SOUNDS[getTrack(c, "perc").sound].label})`;
      nameLine.textContent = adoptedId ? `Your beat: ${renderName(c.name)}, in your library.` : "Starter groove \u2014 change anything. Your first edit adds it to your library.";
      renderSave();
      renderCrowd();
    };
    doc.onChange(refresh);
    let lastReading = null;
    const crowdBar = h("span", { class: "crowd-fill" });
    const crowdMeter = h("div", { class: "crowd-meter", role: "meter", "aria-label": "Crowd energy", "aria-valuemin": "0", "aria-valuemax": "100" }, crowdBar);
    const crowdMood = h("p", { class: "crowd-mood", "data-crowd-mood": "" });
    const crowdSay = h("p", { class: "crowd-say", "aria-live": "polite", "data-crowd-say": "" });
    const crowdHas = h("ul", { class: "crowd-has", "aria-label": "What the crowd hears" });
    const crowdIdeaText = h("span", { "data-crowd-idea": "" });
    const showMe = button("Show me", () => {
      if (doc.apply((c) => applyIdea(c))) announce("Added. Undo takes it back.");
    }, { class: "btn tiny", "data-action": "show-me", title: "Adds this idea to your beat. Undo takes it back." });
    const crowdIdea = h("p", { class: "small muted crowd-idea" }, crowdIdeaText, " ", showMe);
    const CROWD_LABEL = { pulse: "Steady kick", four: "Four on the floor", backbeat: "Backbeat", drive: "Driving hats", offhats: "Off-beat hats", synco: "Syncopation", bassLock: "Bass locked to kick", swing: "Swing", perc: "Percussion" };
    const crowdMathsList = h("ul", { class: "crowd-maths-list" });
    const crowdMathsBusy = h("p", { class: "small muted" });
    const crowdMaths = h(
      "details",
      { class: "crowd-maths", "data-crowd-maths": "" },
      h("summary", null, "How the crowd scores"),
      crowdMathsList,
      crowdMathsBusy
    );
    function renderCrowdMaths(r) {
      fill(crowdMathsList, ...FEATURES.map((x) => h(
        "li",
        { "data-on": r.features[x.id] ? "yes" : "no" },
        r.features[x.id] ? "\u2713 " : "\u25CB ",
        `${CROWD_LABEL[x.id]}: ${CROWD_POINTS[x.id]} points`,
        h("span", { class: "visually-hidden" }, r.features[x.id] ? " (in your beat)" : " (not yet)")
      )));
      const over = Math.max(0, r.total - CROWD_BUSY_FROM);
      crowdMathsBusy.textContent = `All nine together add up to ${CROWD_TOP}. Too busy: above ${CROWD_BUSY_FROM} drum hits, each extra hit takes away 1 point (at most ${CROWD_BUSY_MAX}). Your beat has ${r.total} drum hits${over ? `, so it loses ${Math.min(CROWD_BUSY_MAX, over)}` : ""}.`;
    }
    let lastCreation = null;
    let prevCreation = null;
    const compare = h(
      "div",
      { class: "row small-gap crowd-compare", "data-compare": "", hidden: true },
      h("span", { class: "small" }, "Your last change:"),
      exampleButton({ label: "Hear before", getCreation: () => prevCreation || current(), loops: 2, compact: true, key: "ab-before" }),
      exampleButton({ label: "Hear now", getCreation: current, loops: 2, compact: true, key: "ab-now" })
    );
    const showResult = h("div", { class: "show-result", "aria-live": "polite", "data-show-result": "" });
    const bestOf2 = () => {
      const b = machineExt(app.ws).bestShow;
      return Number.isInteger(b) && b >= 0 && b <= 100 ? b : null;
    };
    let showDone = false;
    const showBtn = exampleButton({
      label: "Perform it for the crowd (2 loops)",
      getCreation: () => {
        showDone = false;
        return current();
      },
      loops: 2,
      key: "perform",
      onHeard: () => {
        if (showDone) return;
        showDone = true;
        const r = readGroove(current());
        const re = showReaction(r);
        const best = bestOf2();
        const isBest = r.total > 0 && (best === null || r.energy > best);
        if (isBest) update((ws) => withMachine(ws, { bestShow: r.energy }));
        fill(
          showResult,
          h("p", { class: ["show-cheer", `tier-${re.tier}`] }, `${re.cheer} \xB7 energy ${r.energy}/100`),
          h("p", null, re.line),
          h("p", { class: "small muted" }, isBest ? best === null ? "Your first show. Change something and perform again to beat it." : `New best show! (Your old best was ${best}.)` : `Your best show so far: ${best}/100. Change something and perform again.`)
        );
        if (re.tier >= 3 && stageEl && stageEl.celebrate) stageEl.celebrate();
        announce(`${re.cheer}. Energy ${r.energy} out of 100.`);
      }
    });
    const crowdBox = h(
      "section",
      { class: "crowd", "aria-labelledby": "crowd-h", "data-crowd": "" },
      h("h2", { id: "crowd-h", class: "hw-label" }, "Crowd"),
      crowdMeter,
      h("p", { class: "small muted crowd-style", "data-crowd-style": "" }, "This crowd likes party dance grooves \u2014 other styles have other goals."),
      crowdMood,
      crowdSay,
      crowdHas,
      compare,
      crowdIdea,
      crowdMaths,
      h("div", { class: "row small-gap show-row" }, showBtn, bestOf2() !== null ? h("span", { class: "small muted", "data-best-show": "" }, `Best show: ${bestOf2()}/100`) : null),
      showResult
    );
    function renderCrowd() {
      const c = current();
      if (lastCreation && lastCreation !== c) {
        prevCreation = lastCreation;
        compare.hidden = false;
      }
      lastCreation = c;
      const r = readGroove(c);
      crowdBar.style.width = `${r.energy}%`;
      crowdMeter.setAttribute("aria-valuenow", String(r.energy));
      crowdMeter.setAttribute("aria-valuetext", `${r.energy} out of 100: ${r.mood}`);
      crowdMeter.dataset.energy = String(r.energy);
      crowdMood.textContent = `${r.mood} (energy ${r.energy}/100)`;
      if (lastReading) {
        const said = describeChange(lastReading, r);
        if (said) crowdSay.textContent = `DJ Penny: ${said}`;
      } else crowdSay.textContent = "DJ Penny: Change a step and watch the crowd. They react to what you actually put in the beat.";
      fill(crowdHas, ...r.list.map((id2) => h("li", null, "\u2713 ", { pulse: "Steady kick", four: "Four on the floor", backbeat: "Backbeat", drive: "Driving hats", offhats: "Off-beat hats", synco: "Syncopation", bassLock: "Bass locked to kick", swing: "Swing", perc: "Percussion" }[id2])));
      crowdIdeaText.textContent = nextIdea(r);
      renderCrowdMaths(r);
      showMe.hidden = !ideaId(r);
      if (stageEl) stageEl.style.setProperty("--energy", String(r.energy / 100));
      if (stageEl) stageEl.dataset.energy = r.energy >= 75 ? "high" : r.energy >= 40 ? "mid" : "low";
      lastReading = r;
    }
    const saveLine = h("p", { class: "small", "data-machine-save": "", "aria-live": "polite" });
    function renderSave() {
      if (!adoptedId) {
        saveLine.replaceChildren();
        return;
      }
      const st2 = saveStatusText();
      const text = /[.…!?]$/.test(st2.text) ? st2.text : `${st2.text}.`;
      const kids = [`Save status: ${text}`];
      if (st2.cls === "warn") kids.push(h("span", null, " ", h("a", { href: "#/data" }, "Export or fix on Save codes")));
      saveLine.replaceChildren(...kids);
      saveLine.dataset.state = st2.cls || "plain";
    }
    track(onChange(() => renderSave()));
    let todayLast = null;
    const todayBox = h("section", { class: "challenge today", "aria-labelledby": "today-h", "data-today": "" });
    function renderToday() {
      const key = dayKey();
      const p = promptFor(key);
      const ok = p.check(current());
      if (todayLast === null || todayLast.key !== key) todayLast = { key, ok };
      if (ok && !todayLast.ok && !madeToday(app.ws, key)) {
        update((ws) => withTodayMade(ws, key));
        announce(`Today\u2019s Beat made: ${p.title}!`);
        toast(`\u2605 Today\u2019s Beat: ${p.title}`);
        if (stageEl && stageEl.celebrate) stageEl.celebrate();
      }
      todayLast.ok = ok;
      const made = madeToday(app.ws, key);
      const { total } = todayExt(app.ws);
      todayBox.replaceChildren(
        h("h2", { id: "today-h" }, `Today\u2019s Beat: ${p.title}`),
        h("p", { "data-today-id": p.id }, p.text),
        h(
          "p",
          { class: ["ch-status", ok ? "ok" : ""], "data-today-made": made ? "yes" : "no" },
          ok ? "\u2605 You made Today\u2019s Beat! Give it a play." : made ? "\u2605 Made today. Your beat has changed since; that\u2019s fine." : "\u2606 Not yet. Edit your beat to make it."
        ),
        h(
          "p",
          { class: "small muted", "data-today-total": "" },
          `${total ? `Days you\u2019ve made Today\u2019s Beat: ${total}. ` : ""}A new prompt comes each day. Skipping a day costs nothing.`
        )
      );
    }
    const metSet = () => new Set(cleanMet(machineExt(app.ws).met));
    const firstOpenLevel = () => {
      let i = 0;
      while (i + 1 < LEVELS.length && levelUnlocked(i + 1, [...metSet()])) i++;
      return i;
    };
    let levelIdx = firstOpenLevel();
    let chId = (LEVELS[levelIdx].challenges.find((c) => !metSet().has(c.id)) || LEVELS[levelIdx].challenges[0]).id;
    let lastOk = null;
    const challengeBox = h("section", { class: "challenge", "aria-labelledby": "ch-h", "data-challenge": "" });
    function selectChallenge(id2) {
      chId = id2;
      lastOk = checkChallenge(id2, current());
      renderChallenge();
    }
    function renderChallenge() {
      const level = LEVELS[levelIdx];
      const ch = level.challenges.find((c) => c.id === chId) || level.challenges[0];
      const ok = checkChallenge(ch.id, current());
      if (lastOk === null) lastOk = ok;
      if (ok && !lastOk) {
        const metNow = metSet();
        if (!metNow.has(ch.id)) {
          update((ws) => withMachine(ws, { met: [...cleanMet(machineExt(ws).met), ch.id] }));
          announce(`Challenge met: ${ch.title}!`);
          toast(`\u2605 ${ch.title}`);
        }
        if (stageEl && stageEl.celebrate) stageEl.celebrate();
      }
      lastOk = ok;
      const met = metSet();
      const all = [...met];
      const levelMet = level.challenges.filter((c) => met.has(c.id)).length;
      const nextLocked = levelIdx + 1 < LEVELS.length && !levelUnlocked(levelIdx + 1, all);
      challengeBox.replaceChildren(
        h(
          "div",
          { class: "level-tabs", role: "radiogroup", "aria-label": "Challenge level" },
          LEVELS.map((l, i) => {
            const open = levelUnlocked(i, all);
            const n = l.challenges.filter((c) => met.has(c.id)).length;
            return h(
              "button",
              {
                type: "button",
                role: "radio",
                class: ["chip", open ? "" : "locked"],
                "aria-checked": i === levelIdx ? "true" : "false",
                "data-level": l.id,
                disabled: !open,
                on: { click: () => {
                  levelIdx = i;
                  selectChallenge((l.challenges.find((c) => !met.has(c.id)) || l.challenges[0]).id);
                } }
              },
              open ? `${l.title} \xB7 ${n}/${l.challenges.length} \u2605` : `${l.title} \u{1F512}`
            );
          })
        ),
        h("h2", { id: "ch-h" }, `DJ Penny\u2019s challenge: ${ch.title}`),
        h("p", null, ch.text),
        h(
          "p",
          { class: ["ch-status", ok ? "ok" : ""], "data-challenge-met": ok ? "yes" : "no" },
          ok ? "\u2605 Challenge met! Play it and enjoy, or pick another." : met.has(ch.id) ? "\u2605 You met this one before \u2014 your beat has changed since. Try it again any time." : "\u2606 Not yet \u2014 edit your beat to meet it."
        ),
        h("ol", { class: "challenge-list" }, level.challenges.map((c) => h(
          "li",
          null,
          h("button", {
            type: "button",
            class: ["chip", c.id === ch.id ? "active" : ""],
            "aria-pressed": c.id === ch.id ? "true" : "false",
            "data-challenge-id": c.id,
            on: { click: () => selectChallenge(c.id) }
          }, `${met.has(c.id) ? "\u2605" : "\u2606"} ${c.title}`)
        ))),
        h("p", { class: "small muted" }, nextLocked ? `Meet ${UNLOCK_NEED} challenges in this level to open ${LEVELS[levelIdx + 1].title} (${levelMet}/${UNLOCK_NEED}). Challenges are optional and never affect your lessons.` : "Challenges are optional and never affect your lessons.")
      );
    }
    const stageEl = stage();
    unit.dataset.skin = currentSkin(app.ws);
    const skinBox = h("section", { class: "skins", "aria-labelledby": "skin-h", "data-skins": "" });
    function renderSkins() {
      const owned = ownedSkins(app.ws);
      const cur = currentSkin(app.ws);
      unit.dataset.skin = cur;
      skinBox.replaceChildren(
        h("h2", { id: "skin-h" }, "Machine skin"),
        h("div", { class: "skin-list", role: "group", "aria-label": "Machine skin" }, SKINS.map((s2) => {
          const has2 = owned.includes(s2.id);
          return h(
            "button",
            {
              type: "button",
              class: ["chip", "skin-chip", has2 ? "" : "locked", s2.id === cur ? "active" : ""],
              "data-skin-id": s2.id,
              "aria-pressed": s2.id === cur ? "true" : "false",
              disabled: !has2,
              title: has2 ? s2.title : `Locked: ${s2.how}`,
              on: { click: () => {
                update((ws) => withLook(ws, { skin: s2.id }));
                if (unit.dataset.skin !== s2.id) renderSkins();
                skinBox.querySelector(`[data-skin-id="${s2.id}"]`)?.focus();
                announce(`${s2.title} skin on.`);
              } }
            },
            h("span", { class: "skin-swatch", "data-swatch": s2.id, "aria-hidden": "true" }),
            has2 ? s2.title : `${s2.title} \u{1F512}`
          );
        })),
        h("ul", { class: "small muted skin-how" }, SKINS.filter((s2) => !owned.includes(s2.id)).map((s2) => h("li", null, `${s2.title}: ${s2.how}`))),
        h("p", { class: "small muted" }, `${owned.length} of ${SKINS.length} skins earned. Skins only change how the machine looks.`)
      );
    }
    track(onChange(() => {
      if (currentSkin(app.ws) !== unit.dataset.skin || ownedSkins(app.ws).length !== skinBox.querySelectorAll(".skin-chip:not(.locked)").length) renderSkins();
    }));
    renderSkins();
    add(
      unit,
      h(
        "div",
        { class: "hw-plate", "aria-hidden": "true" },
        h("span", { class: "hw-brand" }, "DROP-16"),
        h("span", { class: "hw-model" }, "Beat machine \xB7 step sequencer"),
        h("span", { class: "hw-screws" }),
        h("span", { class: "hw-power", title: "Lit while playing" })
      ),
      lcd,
      h("section", { class: "machine-pads", "aria-labelledby": "pads-h" }, h("h2", { id: "pads-h", class: "hw-label" }, "Pads"), pads, lastPlayed),
      h(
        "section",
        { class: "machine-controls", "aria-label": "Loop controls" },
        h(
          "div",
          { class: "toolbar hw-transport" },
          playBtn,
          stopBtn,
          undoBtn,
          clearBtn,
          h("label", { class: "slider hw-fader" }, tempoLabel, tempo),
          h("label", { class: "slider hw-fader" }, swingLabel, swing)
        ),
        swingHint,
        h(
          "div",
          { class: "toolbar" },
          grooveSel,
          button("Export WAV", () => openExportDialog(current), { class: "btn small", "data-action": "machine-export" }),
          button("Share link", () => openShareDialog(current()), { class: "btn small", "data-action": "machine-share" })
        )
      ),
      h(
        "section",
        { class: "machine-grid", "aria-labelledby": "grid-h" },
        h("h2", { id: "grid-h", class: "hw-label" }, "Loop: 16 steps, 4 beats"),
        nameLine,
        saveLine,
        grid
      )
    );
    main.append(h(
      "article",
      { class: "machine" },
      head,
      tip,
      unit,
      crowdBox,
      stageEl,
      todayBox,
      challengeBox,
      skinBox,
      links(() => adoptedId)
    ));
    if (tip) {
      const short = matchMedia("(max-height: 480px) and (orientation: landscape)");
      const placeTip = () => {
        if (!tip.isConnected) return;
        const held = tip.contains(document.activeElement) ? document.activeElement : null;
        if (short.matches) unit.after(tip);
        else unit.before(tip);
        if (held) held.focus();
      };
      placeTip();
      short.addEventListener("change", placeTip);
      track(() => short.removeEventListener("change", placeTip));
    }
    refresh();
    renderTransport();
  }
  function getCreationEvents(c) {
    return c.patterns.find((p) => p.id === c.main).events.length;
  }
  function links(getId) {
    const toEditor = (e) => {
      const id = getId && getId();
      if (!id && pendingStarter) {
        const c = pendingStarter;
        update((ws) => withPointer(putCreation(ws, c), c.id));
        e.preventDefault();
        location.hash = `#/studio/${c.id}`;
      } else if (id) {
        e.preventDefault();
        location.hash = `#/studio/${id}`;
      }
    };
    return h(
      "nav",
      { class: "machine-links", "aria-label": "More" },
      h("a", { class: "btn", href: "#/map", "data-link": "learn" }, "Learn: lessons and map"),
      h("a", { class: "btn", href: "#/match", "data-link": "match" }, "Groove Match: rebuild beats by ear"),
      h("a", { class: "btn", href: "#/library", "data-link": "library" }, "My library"),
      h("a", { class: "btn", href: "#/data", "data-link": "data" }, "Save codes and export"),
      getId ? h("a", { class: "btn", href: "#/create", "data-link": "editor", on: { click: toEditor } }, "Full editor (swing, mixer, bass, songs)") : null,
      h("a", { class: "btn", href: "#/create", "data-link": "create" }, "Free Create")
    );
  }

  // js/ui/views/lesson.js
  init_app();

  // js/ui/crowd.js
  var LABEL = { pulse: "Steady kick", four: "Four on the floor", backbeat: "Backbeat", drive: "Driving hats", offhats: "Off-beat hats", synco: "Syncopation", bassLock: "Bass locked to kick", swing: "Swing", perc: "Percussion" };
  function crowdPanel({ getCreation: getCreation2, apply, keyPrefix = "crowd", host = "DJ Penny" }) {
    let lastReading = null;
    let lastCreation = null;
    let prevCreation = null;
    const bar = h("span", { class: "crowd-fill" });
    const meter = h("div", { class: "crowd-meter", role: "meter", "aria-label": "Crowd energy", "aria-valuemin": "0", "aria-valuemax": "100" }, bar);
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
      meter,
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
      meter.setAttribute("aria-valuenow", String(r.energy));
      meter.setAttribute("aria-valuetext", `${r.energy} out of 100: ${r.mood}`);
      meter.dataset.energy = String(r.energy);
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

  // js/ui/editor.js
  init_constants();
  init_model();
  init_music();
  init_limits();
  function beatEditor({ doc, extraTools, onHeard, crowd = false }) {
    let solo = null;
    const root = h("div", { class: "editor beat-editor" });
    const tr = transport({
      label: "Beat playback",
      getCreation: doc.get,
      getPatternId: () => doc.get().main,
      getSolo: () => solo,
      editStamp: doc.stamp,
      onHeard: onHeard ? () => onHeard("pattern") : void 0
    });
    const lanes = [...DRUM_TRACKS.map((t) => ({ track: t, kind: "drum" })), { track: "bass", kind: "bass" }];
    const grid = stepGrid({ getCreation: doc.get, apply: doc.apply, getPatternId: () => doc.get().main, lanes, stepTicks: SIXTEENTH, bassPitches: BASS_PENTATONIC, transportId: tr._id });
    const ts = tempoSwing({ getCreation: doc.get, apply: doc.apply, setTempo, setSwing });
    const mx = mixer({ getCreation: doc.get, apply: doc.apply, tracks: [...DRUM_TRACKS, "bass"], solo: () => solo, setSolo: (s2) => {
      solo = s2;
    }, showSound: true });
    const undoBtn = button("Undo", () => doc.undo(), { class: "btn", key: "undo", "data-action": "undo" });
    const refreshUndo = () => {
      undoBtn.disabled = !doc.canUndo();
    };
    const crowdBox = crowd ? crowdPanel({ getCreation: doc.get, apply: doc.apply, keyPrefix: "fc" }) : null;
    root.append(
      h("div", { class: "toolbar" }, tr, undoBtn, ...extraTools || []),
      ts,
      grid,
      crowdBox || "",
      h("details", { class: "mixer-wrap" }, h("summary", null, "Mixer: level, pan, mute, solo, sounds"), mx)
    );
    doc.onChange(() => {
      grid.refresh();
      ts.refresh();
      mx.refresh();
      refreshUndo();
      if (crowdBox) crowdBox.refresh();
    });
    refreshUndo();
    return root;
  }
  function fullEditor({ doc, random, extraTools, features = {}, initialPart = "drums", bassPitches = BASS_CHOICES, onHeard }) {
    const f = { patterns: true, arrangement: true, mixer: true, parts: ["drums", "bass", "melody", "harmony"], ...features };
    const state = { pid: doc.get().main, part: f.parts.includes(initialPart) ? initialPart : f.parts[0], scope: doc.get().sections.length ? "arrangement" : "pattern", solo: null, newMeter: "4/4", newBars: 1 };
    const root = h("div", { class: "editor full-editor" });
    const tr = transport({
      label: "Song playback",
      getCreation: doc.get,
      getPatternId: () => state.pid,
      scope: () => state.scope,
      getSolo: () => state.solo,
      editStamp: doc.stamp,
      onHeard: onHeard ? (played) => onHeard(played) : void 0
    });
    const undoBtn = button("Undo", () => doc.undo(), { class: "btn", key: "undo", "data-action": "undo" });
    const ts = tempoSwing({ getCreation: doc.get, apply: doc.apply, setTempo, setSwing });
    const scopeSel = h("div", { class: "seg", role: "radiogroup", "aria-label": "What Play plays" });
    const patternBar = h("div", { class: "pattern-bar" });
    const partPicker = h("div", { class: "part-picker top", role: "radiogroup", "aria-label": "Part" });
    const partArea = h("div", { class: "part-area" });
    const arrWrap = h("section", { class: "arr-wrap", "aria-label": "Arrangement" });
    const mx = f.mixer ? mixer({ getCreation: doc.get, apply: doc.apply, solo: () => state.solo, setSolo: (s2) => {
      state.solo = s2;
    } }) : null;
    let partWidget = null;
    let arr = null;
    function ensurePid() {
      const c = doc.get();
      if (!getPattern(c, state.pid)) state.pid = c.main;
    }
    function renderScope() {
      const c = doc.get();
      scopeSel.replaceChildren(...[["pattern", `Loop pattern ${patternLetter(c, state.pid)}`], ["arrangement", "Play the song"]].map(([v, label]) => h("button", {
        type: "button",
        role: "radio",
        class: "chip",
        key: `scope-${v}`,
        "aria-checked": state.scope === v ? "true" : "false",
        disabled: v === "arrangement" && !c.sections.length,
        on: { click: () => {
          state.scope = v;
          renderScope();
        } }
      }, label)));
      if (!c.sections.length && state.scope === "arrangement") state.scope = "pattern";
    }
    function renderPatterns() {
      if (!f.patterns) {
        patternBar.replaceChildren();
        return;
      }
      const c = doc.get();
      ensurePid();
      const p = getPattern(c, state.pid);
      patternBar.replaceChildren(
        h(
          "div",
          { class: "seg wrap", role: "radiogroup", "aria-label": "Pattern to edit" },
          c.patterns.map((pp) => h("button", {
            type: "button",
            role: "radio",
            class: "chip",
            key: `pat-${pp.id}`,
            "aria-checked": pp.id === state.pid ? "true" : "false",
            "data-pattern": patternLetter(c, pp.id),
            on: { click: () => {
              state.pid = pp.id;
              renderAll();
            } }
          }, `Pattern ${patternLetter(c, pp.id)} \xB7 ${pp.meter.num}/${pp.meter.den} \xB7 ${pp.bars} bar${pp.bars === 1 ? "" : "s"}${pp.id === c.main ? " \xB7 main loop" : ""}`))
        ),
        h(
          "div",
          { class: "row small-gap" },
          h(
            "span",
            { class: "repeats", role: "group", "aria-label": "Pattern length" },
            button("\u2212", () => doc.apply((x) => setPatternBars(x, state.pid, p.bars - 1)), { class: "btn tiny", key: "bars-minus", "aria-label": "Shorter pattern", disabled: p.bars <= 1 }),
            h("span", { class: "rep" }, `${p.bars} bar${p.bars === 1 ? "" : "s"}`),
            button("+", () => doc.apply((x) => setPatternBars(x, state.pid, p.bars + 1)), { class: "btn tiny", key: "bars-plus", "aria-label": "Longer pattern", disabled: p.bars >= SUPPORTED.maxPatternBars })
          ),
          button("Duplicate pattern", () => {
            let id;
            doc.apply((x) => {
              const r = duplicatePattern(x, state.pid, random);
              id = r.patternId;
              return r.creation;
            });
            if (id) {
              state.pid = id;
              renderAll();
              announce("Pattern duplicated.");
            }
          }, { class: "btn small", key: "dup-pat", disabled: c.patterns.length >= LIMITS.maxPatterns, "data-action": "duplicate-pattern" }),
          h(
            "label",
            { class: "inline" },
            "New ",
            h(
              "select",
              { key: "new-meter", on: { change: (e) => {
                state.newMeter = e.target.value;
              } } },
              ["4/4", "3/4"].map((m) => h("option", { value: m, selected: state.newMeter === m }, m))
            )
          ),
          button("Add pattern", () => {
            const [num2, den] = state.newMeter.split("/").map(Number);
            let id;
            doc.apply((x) => {
              const r = addPattern(x, { meter: { num: num2, den }, bars: 1, random });
              id = r.patternId;
              return r.creation;
            });
            if (id) {
              state.pid = id;
              renderAll();
              announce("Pattern added.");
            }
          }, { class: "btn small", key: "add-pat", disabled: c.patterns.length >= LIMITS.maxPatterns, "data-action": "add-pattern" }),
          p.id !== c.main ? button("Make main loop", () => doc.apply((x) => setMain(x, state.pid)), { class: "btn small", key: "set-main" }) : null,
          c.patterns.length > 1 ? button("Delete pattern", () => {
            if (doc.apply((x) => removePattern(x, state.pid))) {
              state.pid = doc.get().main;
              renderAll();
            }
          }, { class: "btn small danger", key: "del-pat" }) : null
        )
      );
    }
    function renderPartPicker() {
      partPicker.replaceChildren(...f.parts.map((part) => h("button", {
        type: "button",
        role: "radio",
        class: ["chip", `lane-${part === "drums" ? "kick" : part}`],
        key: `part-${part}`,
        "aria-checked": state.part === part ? "true" : "false",
        "data-part": part,
        on: { click: () => {
          state.part = part;
          renderPart();
          renderPartPicker();
        } }
      }, { drums: "Drums", bass: "Bass", melody: "Melody", harmony: "Harmony" }[part])));
    }
    function renderPart() {
      ensurePid();
      const common = { getCreation: doc.get, apply: doc.apply, getPatternId: () => state.pid, transportId: tr._id };
      if (state.part === "drums") partWidget = stepGrid({ ...common, lanes: DRUM_TRACKS.map((t) => ({ track: t, kind: "drum" })), stepTicks: SIXTEENTH });
      else if (state.part === "bass") partWidget = stepGrid({ ...common, lanes: [{ track: "bass", kind: "bass" }], stepTicks: SIXTEENTH, bassPitches });
      else if (state.part === "melody") partWidget = melodyGrid({ ...common, stepTicks: EIGHTH });
      else partWidget = chordBars(common);
      partArea.replaceChildren(partWidget);
    }
    function renderArr() {
      if (!f.arrangement) return;
      arr = arrangementEditor({ getCreation: doc.get, apply: doc.apply, random, onPick: (pid) => {
        state.pid = pid;
        renderAll();
      } });
      arrWrap.replaceChildren(h("h3", null, "Arrangement"), arr);
    }
    function renderAll() {
      renderScope();
      renderPatterns();
      renderPartPicker();
      renderPart();
      renderArr();
      undoBtn.disabled = !doc.canUndo();
    }
    root.append(
      h("div", { class: "toolbar" }, tr, scopeSel, undoBtn, ...extraTools || []),
      ts,
      patternBar,
      partPicker,
      partArea,
      arrWrap,
      mx ? h("details", { class: "mixer-wrap" }, h("summary", null, "Mixer: level, pan, mute, solo, sounds"), mx) : null
    );
    doc.onChange(() => {
      ensurePid();
      renderScope();
      renderPatterns();
      if (partWidget && partWidget.refresh) partWidget.refresh();
      if (arr) arr.refresh();
      if (mx) mx.refresh();
      ts.refresh();
      undoBtn.disabled = !doc.canUndo();
    });
    renderAll();
    root.selectPattern = (pid) => {
      state.pid = pid;
      renderAll();
    };
    root.selectPart = (part) => {
      state.part = part;
      renderPart();
      renderPartPicker();
    };
    return root;
  }

  // js/ui/groove.js
  init_build();
  init_model();
  init_scoring();

  // js/core/checks.js
  init_constants();
  init_model();
  init_scoring();
  init_music();
  var OK = Object.freeze({ ok: true, message: "" });
  var no = (message, extra = {}) => ({ ok: false, message, ...extra });
  function mainPattern(c) {
    return getPattern(c, c.main);
  }
  function velBucket(v) {
    return v >= 103 ? "loud" : v >= 65 ? "medium" : "soft";
  }
  function audiblyDifferent(c, pidA, pidB) {
    if (pidA === pidB) return false;
    const a = getPattern(c, pidA);
    const b = getPattern(c, pidB);
    const audible = (e) => {
      const t = getTrack(c, e.track);
      return !t.mute && t.level > 0;
    };
    const keyset = (p) => new Set(p.events.filter(audible).map((e) => `${e.track}|${e.on}|${e.midi ?? ""}|${velBucket(e.vel)}`));
    const ka = keyset(a);
    const kb = keyset(b);
    const ta = new Set(a.events.filter(audible).map((e) => e.track));
    const tb = new Set(b.events.filter(audible).map((e) => e.track));
    const tracksDiffer = ta.size !== tb.size || [...ta].some((t) => !tb.has(t));
    return tracksDiffer || cellDifference(ka, kb) >= 4 || (a.meter.num !== b.meter.num || a.meter.den !== b.meter.den);
  }
  function songShape(c, { minBars = 8, maxBars = 32 } = {}) {
    const problems = [];
    const s2 = c.sections;
    if (!s2.length) return { ok: false, problems: ["Add sections to make an arrangement."], items: [] };
    const bars = arrangementBars(c);
    const items = [
      { id: "intro", ok: s2[0].role === "intro", text: "Starts with an intro" },
      { id: "outro", ok: s2[s2.length - 1].role === "outro", text: "Ends with an outro" },
      { id: "verse", ok: s2.some((x) => x.role === "verse"), text: "Has at least one verse" },
      { id: "chorus", ok: s2.some((x) => x.role === "chorus"), text: "Has at least one chorus" },
      { id: "length", ok: bars >= minBars && bars <= maxBars, text: `Between ${minBars} and ${maxBars} bars long (now ${bars})` }
    ];
    const verses = [...new Set(s2.filter((x) => x.role === "verse").map((x) => x.pattern))];
    const choruses = [...new Set(s2.filter((x) => x.role === "chorus").map((x) => x.pattern))];
    const contrast = verses.length > 0 && choruses.length > 0 && choruses.every((cp) => verses.every((vp) => audiblyDifferent(c, vp, cp)));
    items.push({ id: "contrast", ok: contrast, text: "The chorus sounds clearly different from the verse" });
    for (const it of items) if (!it.ok) problems.push(it.text);
    return { ok: problems.length === 0, problems, items, bars };
  }
  function layerCheck(c, tracks) {
    const aud = audibleTracks(c);
    const items = tracks.map((t) => {
      if (t === "drums") return { id: "drums", ok: DRUM_TRACKS.some((d) => aud.has(d)), text: "Drums you can hear" };
      return { id: t, ok: aud.has(t), text: `${t[0].toUpperCase() + t.slice(1)} you can hear` };
    });
    return items;
  }
  var CHECKS = {
    // exact cells on one or more lanes of the main pattern
    cells(check, c) {
      const p = mainPattern(c);
      for (const lane of check.lanes) {
        const target = stepsToCells(lane.steps, lane.pitches);
        const player = laneCells(p, lane.track, check.stepTicks || SIXTEENTH, { pitched: !!lane.pitches });
        const cmp = compareCells(target, player);
        if (!cmp.exact) return no(`${lane.label || lane.track}: ${feedbackText(cmp)}`, { cmp, track: lane.track });
      }
      return OK;
    },
    contains(check, c) {
      const p = mainPattern(c);
      const steps2 = laneCells(p, check.track, check.stepTicks || SIXTEENTH);
      const missing = check.steps.filter((s2) => !steps2.has(String(s2)));
      return missing.length ? no(`Add ${check.label || check.track} on step${missing.length > 1 ? "s" : ""} ${missing.join(", ")}.`) : OK;
    },
    // deliberate variation against the work's recorded base (check.baseCells provided by context)
    variation(check, c, ctx) {
      const p = mainPattern(c);
      const tracks = check.tracks || DRUM_TRACKS;
      const now = /* @__PURE__ */ new Set();
      for (const t of tracks) for (const cell of laneCells(p, t, check.stepTicks || SIXTEENTH)) now.add(`${t}:${cell}`);
      const base = new Set(ctx.baseCells || []);
      const d = cellDifference(base, now);
      const need = check.min || 2;
      return d >= need ? OK : no(`Change at least ${need} steps from the starting beat (${d} so far).`, { changes: d });
    },
    ab(check, c) {
      const used2 = [...new Set(c.sections.map((s2) => s2.pattern))];
      if (c.sections.length < 2) return no("Arrange at least two sections (for example A then B).");
      if (used2.length < 2) return no("Use two different patterns in the arrangement \u2014 make a B pattern first.");
      const differs = used2.some((x, i) => used2.slice(i + 1).some((y) => {
        const a = getPattern(c, x);
        const b = getPattern(c, y);
        const ka = new Set(a.events.map((e) => `${e.track}|${e.on}|${e.midi ?? ""}`));
        const kb = new Set(b.events.map((e) => `${e.track}|${e.on}|${e.midi ?? ""}`));
        return cellDifference(ka, kb) > 0;
      }));
      return differs ? OK : no("Your B pattern is identical to A. Change at least one step in B.");
    },
    coincide(check, c) {
      const p = mainPattern(c);
      const a = new Set(p.events.filter((e) => e.track === check.a).map((e) => e.on));
      const n = p.events.filter((e) => e.track === check.b && a.has(e.on)).length;
      return n >= check.min ? OK : no(`Place bass notes on at least ${check.min} kick steps (${n} so far).`, { count: n });
    },
    chordsFilled(check, c) {
      const p = mainPattern(c);
      const empty = [];
      for (let b = 0; b < check.bars; b++) if (!barChord(p, b).name) empty.push(b + 1);
      return empty.length ? no(`Choose a chord for bar${empty.length > 1 ? "s" : ""} ${empty.join(", ")}.`) : OK;
    },
    rootBass(check, c) {
      const p = mainPattern(c);
      const bt = barTicks(p.meter);
      const wrong = [];
      for (let b = 0; b < check.bars; b++) {
        const ch = barChord(p, b);
        if (!ch.name) return no(`Bar ${b + 1} has no chord yet.`);
        const notes = p.events.filter((e) => e.track === "bass" && e.on === b * bt);
        if (!notes.length || notes[0].midi % 12 !== CHORDS[ch.name].root) wrong.push(`bar ${b + 1} (${ch.name} \u2192 play ${ch.name.replace("m", "")})`);
      }
      return wrong.length ? no(`Put the root on the first step of: ${wrong.join("; ")}.`) : OK;
    },
    melodyExact(check, c) {
      const p = mainPattern(c);
      const target = stepsToCells(check.target.map((x) => x[0]), check.target.map((x) => x[1]));
      const player = laneCells(p, "melody", check.stepTicks || EIGHTH, { pitched: true });
      const cmp = compareCells(target, player);
      return cmp.exact ? OK : no(feedbackText(cmp, { pitched: true }), { cmp });
    },
    melodyMin(check, c) {
      const p = mainPattern(c);
      const n = p.events.filter((e) => e.track === "melody").length;
      return n >= check.min ? OK : no(`Write at least ${check.min} notes (${n} so far).`);
    },
    waltz(check, c) {
      const p = mainPattern(c);
      if (p.meter.num !== 3 || p.meter.den !== 4) return no("This needs a 3/4 bar.");
      const bass2 = laneMap(p, "bass", EIGHTH);
      const chord = laneMap(p, "harmony", EIGHTH);
      const missing = [];
      if (!bass2.has(0)) missing.push("a bass note on step 1 (beat 1, \u201Coom\u201D)");
      if (!chord.has(2)) missing.push("a chord on step 3 (beat 2, \u201Cpah\u201D)");
      if (!chord.has(4)) missing.push("a chord on step 5 (beat 3, \u201Cpah\u201D)");
      return missing.length ? no(`Add ${missing.join(" and ")}.`) : OK;
    },
    velocityLevels(check, c) {
      const p = mainPattern(c);
      const levels = new Set(p.events.filter((e) => e.track === check.track).map((e) => velBucket(e.vel)));
      return levels.size >= (check.min || 2) ? OK : no("Make some hits louder or softer than others (use \u201CChange loudness\u201D).");
    },
    song(check, c) {
      const s2 = songShape(c, check);
      return s2.ok ? OK : no(`Song checklist: ${s2.problems.join("; ")}.`, { items: s2.items });
    },
    soundcheck(check, c) {
      const s2 = songShape(c, check);
      const layers = layerCheck(c, ["drums", "bass", "melody", "harmony"]);
      const problems = [...s2.problems, ...layers.filter((l) => !l.ok).map((l) => l.text)];
      return problems.length ? no(`Soundcheck: ${problems.join("; ")}.`, { items: [...s2.items, ...layers] }) : OK;
    },
    hasTracks(check, c) {
      const missing = layerCheck(c, check.tracks).filter((l) => !l.ok).map((l) => l.text.toLowerCase());
      if (missing.length) return no(`It still needs ${missing.join(", ")}.`);
      if (check.minMelody) {
        const n = c.patterns.reduce((a, p) => a + p.events.filter((e) => e.track === "melody").length, 0);
        if (n < check.minMelody) return no(`Write at least ${check.minMelody} melody notes.`);
      }
      return OK;
    },
    meterUsed(check, c) {
      const pids = c.sections.length ? new Set(c.sections.map((s2) => s2.pattern)) : /* @__PURE__ */ new Set([c.main]);
      const ok = c.patterns.some((p) => pids.has(p.id) && p.meter.num === check.num && p.meter.den === check.den && p.events.length > 0);
      return ok ? OK : no(`Use a ${check.num}/${check.den} pattern with notes in it.`);
    },
    notEmpty(check, c) {
      return c.patterns.some((p) => p.events.length) ? OK : no("Add some notes first.");
    }
  };
  function runCheck(check, creation, ctx = {}) {
    if (!check) return OK;
    if (!creation) return no("Nothing to check yet.");
    const fn = CHECKS[check.kind];
    if (!fn) throw new Error(`Unknown check ${check.kind}`);
    return fn(check, creation, ctx);
  }

  // js/core/gates.js
  init_model();
  init_scoring();
  init_constants();
  var OK2 = Object.freeze({ ok: true, message: "" });
  var no2 = (message) => ({ ok: false, message });
  var bs = (work, block) => work.b && work.b[block.id] || {};
  var workHeard = (work) => work.heardStamp === work.stamp;
  function blockStatus(block, work) {
    const st2 = bs(work, block);
    switch (block.type) {
      case "text":
      case "mentor":
      case "bow":
      case "note":
        return OK2;
      case "example":
      case "card":
        return !block.required || st2.heard ? OK2 : no2(`Play \u201C${block.label || block.title}\u201D first.`);
      case "quiz":
        if (st2.correct) return OK2;
        return no2(st2.choice ? `Not quite yet: \u201C${block.prompt}\u201D Listen again and try another answer.` : `Answer: \u201C${block.prompt}\u201D`);
      case "keys":
        return st2.done ? OK2 : no2(`Find all ${block.prompts.length} notes on the keyboard (${st2.index || 0} done).`);
      case "triads":
        return block.chords.every((ch) => st2.built && st2.built[ch]) ? OK2 : no2(`Build every chord: ${block.chords.filter((ch) => !(st2.built && st2.built[ch])).join(", ")} still to go.`);
      case "grid":
      case "melody":
      case "chords":
      case "arrange":
      case "editor":
      case "song": {
        const r = runCheck(block.check, work.creation, { baseCells: work.baseCells });
        if (!r.ok) return r;
        if (block.listen && !(workHeard(work) && (!block.listenScope || work.heardScope === block.listenScope))) return no2(block.listenScope === "arrangement" ? "Play the whole arrangement once after your last change." : "Play it and listen to one full loop after your last change.");
        return OK2;
      }
      case "echo": {
        if (!st2.creation) return no2("Rebuild the phrase.");
        const r = runCheck({ kind: "melodyExact", target: block.target }, st2.creation);
        return r.ok ? OK2 : no2(`Echo: ${r.message}`);
      }
      case "groove":
        if (!st2.full) return no2(`Finish the Groove Match (${st2.layer || 0} of ${block.layers.length} layers locked in).`);
        if (block.variation && !(st2.varied && st2.variationHeard)) return no2("Make a change of your own, then listen to a full loop of it.");
        return OK2;
      case "deck":
        return (st2.extensions || 0) >= block.extensions ? OK2 : no2(`Extend the break ${block.extensions} times (${st2.extensions || 0} so far).`);
      case "kicklab": {
        const s2 = st2.short || {};
        const l = st2.long || {};
        if (!(s2.heard && s2.decay <= 0.2)) return no2("Make a short kick (0.20 seconds or less) and listen to it.");
        if (!(l.heard && l.decay >= 0.6)) return no2("Make a long kick (0.60 seconds or more) and listen to it.");
        return OK2;
      }
      case "keep": {
        const src = keepSource(block, work);
        const r = runCheck(block.check, src);
        if (!r.ok) return r;
        return st2.keep ? OK2 : no2(`Tap \u201C${block.label}\u201D to keep it in your library.`);
      }
      case "soundcheck": {
        if (!st2.creation) return no2("Choose the song you will perform.");
        return runCheck({ kind: "soundcheck" }, st2.creation);
      }
      case "perform":
        return st2.done ? OK2 : no2("Perform the song (live, assisted, or as a visual run-through).");
      default:
        throw new Error(`Unknown block type ${block.type}`);
    }
  }
  function keepSource(block, work) {
    if (block.source && block.source.startsWith("block:")) {
      const id = block.source.slice(6);
      return (work.b[id] || {}).creation || null;
    }
    return work.creation;
  }
  function evaluateStep(step, work) {
    for (const block of step.blocks) {
      const r = blockStatus(block, work);
      if (!r.ok) return { ok: false, blockId: block.id, message: r.message };
    }
    return { ok: true };
  }
  function drumCells(c, tracks = DRUM_TRACKS) {
    const p = getPattern(c, c.main);
    const out = [];
    for (const t of tracks) for (const cell of laneCells(p, t, SIXTEENTH)) out.push(`${t}:${cell}`);
    return out;
  }
  function newWork(creation = null) {
    return { creation, stamp: 0, heardStamp: -1, b: {}, help: null, baseCells: creation ? drumCells(creation) : null };
  }

  // js/ui/groove.js
  init_constants();
  function grooveBlock(block, ctx, s2) {
    const n = block.layers.length;
    if (!s2.creation) s2.creation = buildCreation({ tempo: block.tempo, sounds: block.sounds || {} }, { random: ctx.random, existingNames: [] });
    if (s2.layer === void 0) s2.layer = 0;
    s2.stamp = s2.stamp || 0;
    let hint = null;
    const doc = createDoc({ get: () => s2.creation, set: (c) => {
      s2.creation = c;
      s2.stamp++;
      hint = null;
    } });
    const targetFor = (upto) => buildCreation({
      tempo: block.tempo,
      sounds: block.sounds || {},
      lanes: Object.fromEntries(block.layers.slice(0, upto).map((l) => [l.track, l.steps]))
    }, { seed: `groove/${ctx.step.ref}/${block.id}/${upto}` });
    const wrap = h("div", { class: "block groove", "data-groove": block.id });
    const layerList = h("ol", { class: "layers" });
    const stars = h("p", { class: "stars", "aria-live": "polite" });
    const fb = h("p", { class: "feedback", "aria-live": "polite" });
    const targetBtnWrap = h("span");
    const tr = transport({
      label: "Play my groove",
      getCreation: () => s2.creation,
      getPatternId: () => s2.creation.main,
      editStamp: () => s2.stamp,
      onHeard: () => {
        if (s2.full && s2.varied && !s2.variationHeard) {
          s2.variationHeard = true;
          announce("Variation heard. Star earned!");
          render();
          ctx.changed();
        }
      }
    });
    wrap.addEventListener("audiofail", () => {
      if (!wrap.querySelector(".note.warn")) wrap.append(audioProblemNote(() => {
        ctx.work.help = ctx.work.help || "visual";
        if (s2.full && s2.varied) s2.variationHeard = true;
        render();
        ctx.changed();
      }));
    });
    const gridWrap = h("div");
    let grid = null;
    function lanes() {
      if (s2.full && block.variation) {
        const tracks = [.../* @__PURE__ */ new Set([...block.layers.map((l) => l.track), ...DRUM_TRACKS])];
        return tracks.map((t) => ({ track: t, kind: "drum" }));
      }
      const shown = block.layers.slice(0, Math.min(s2.layer + 1, n));
      return shown.map((l, i) => ({ track: l.track, kind: "drum", editable: !s2.full && i === s2.layer }));
    }
    function buildGrid() {
      grid = stepGrid({
        getCreation: () => s2.creation,
        apply: doc.apply,
        getPatternId: () => s2.creation.main,
        lanes: lanes(),
        stepTicks: SIXTEENTH,
        transportId: tr._id,
        percSelect: false,
        get hint() {
          return hint;
        }
        // read at each drawing, so it goes once the step is fixed
      });
      if (!s2.full) {
        grid.state.part = block.layers[s2.layer].track;
        grid.refresh();
      }
      gridWrap.replaceChildren(grid);
    }
    function evaluate() {
      const p = getPattern(s2.creation, s2.creation.main);
      if (!s2.full || !block.variation) {
        const broken = block.layers.slice(0, s2.full ? n : s2.layer).findIndex((l) => !compareCells(stepsToCells(l.steps), laneCells(p, l.track, SIXTEENTH)).exact);
        if (broken >= 0) {
          s2.layer = broken;
          s2.full = false;
          buildGrid();
        }
      }
      if (!s2.full) {
        const L = block.layers[s2.layer];
        const cmp = compareCells(stepsToCells(L.steps), laneCells(p, L.track, SIXTEENTH));
        if (cmp.exact) {
          if (s2.layer === 0) s2.partStar = true;
          s2.layer++;
          if (s2.layer >= n) {
            s2.full = true;
            s2.baseCells = drumCells(s2.creation);
            fb.textContent = block.variation ? "Full groove matched! Now change something of your own and listen to it." : "Full groove matched!";
            announce("Full groove matched!");
          } else {
            fb.textContent = `${L.label} locked in! Next: ${block.layers[s2.layer].label}.`;
            announce(`${L.label} locked in.`);
          }
          buildGrid();
        } else {
          fb.textContent = `${L.label}: ${feedbackText(cmp)}`;
          grid.refresh();
        }
      } else if (block.variation) {
        const d = cellDifference(new Set(s2.baseCells || []), new Set(drumCells(s2.creation)));
        const was = s2.varied;
        s2.varied = d >= 1;
        if (s2.varied) s2.variationHeard = false;
        fb.textContent = s2.varied ? `You changed ${d} step${d === 1 ? "" : "s"}. Play a full loop to hear your version.` : "This matches the original groove. Change at least one step.";
        if (was !== s2.varied) buildGrid();
        else grid.refresh();
      } else grid.refresh();
      render();
      ctx.changed();
    }
    doc.onChange(evaluate);
    function render() {
      layerList.replaceChildren(...block.layers.map((l, i) => h(
        "li",
        { class: i < s2.layer || s2.full ? "done" : i === s2.layer ? "current" : "locked" },
        `${l.label}`,
        i < s2.layer || s2.full ? " \u2713" : i === s2.layer ? " \u2190 now" : " (later)"
      )));
      const upto = s2.full ? n : s2.layer + 1;
      targetBtnWrap.replaceChildren(exampleButton({ label: s2.full ? "Hear the full target" : `Hear the target (${upto} layer${upto === 1 ? "" : "s"})`, getCreation: () => targetFor(upto), loops: 2, key: `tgt-${block.id}-${upto}` }));
      const st2 = (on, label) => h("span", { class: ["star", on ? "on" : ""], role: "img", "aria-label": `${label}: ${on ? "earned" : "not yet"}` }, on ? "\u2605" : "\u2606", " ", label);
      const starItems = [st2(!!s2.partStar, "First layer"), st2(!!s2.full, "Full groove")];
      if (block.variation) starItems.push(st2(!!(s2.varied && s2.variationHeard), "Your variation"));
      stars.replaceChildren(...starItems);
    }
    const hintBtn = button("Hint (free)", () => {
      if (s2.full) {
        fb.textContent = block.variation ? "Any change counts \u2014 add, move or remove a hit, then listen." : "All layers matched.";
        return;
      }
      const L = block.layers[s2.layer];
      const hn = hintFor(stepsToCells(L.steps), laneCells(getPattern(s2.creation, s2.creation.main), L.track, SIXTEENTH));
      if (!hn) return;
      hint = { track: L.track, step: parseInt(hn.cell, 10) };
      fb.textContent = hn.kind === "missing" ? `Hint: ${TRACK_LABELS[L.track]} needs a hit on step ${hint.step} (highlighted).` : `Hint: the hit on step ${hint.step} is extra (highlighted).`;
      buildGrid();
    }, { class: "btn small", key: `ghint-${block.id}` });
    add(
      wrap,
      h("h3", null, block.stop === "chicago" ? "Groove Match: Chicago house" : block.stop === "havana" ? "Groove Match: clave" : "Groove Match"),
      block.note ? h("p", { class: "small muted readable" }, block.note) : null,
      stage(),
      layerList,
      h("div", { class: "toolbar" }, targetBtnWrap, tr, hintBtn, button("Undo", () => doc.undo(), { class: "btn small", key: `gundo-${block.id}` })),
      gridWrap,
      fb,
      stars
    );
    buildGrid();
    render();
    if (!fb.textContent) fb.textContent = s2.full ? "Groove matched." : `Start with: ${block.layers[s2.layer].label}. Listen to the target, then tap steps.`;
    return wrap;
  }

  // js/ui/deck.js
  init_engine();
  init_timeline();
  init_build();
  function evaluateCue({ t, cycleLength, beat, assist, waiting }) {
    if (waiting) return { ok: false, reason: "late" };
    if (assist) return { ok: true };
    if (t >= cycleLength - beat && t < cycleLength - SCHED.lookahead) return { ok: true };
    if (t < cycleLength - beat) return { ok: false, reason: "early" };
    return { ok: false, reason: "late" };
  }
  function deckBlock(block, ctx, s2) {
    s2.extensions = s2.extensions || 0;
    const breakC = buildCreation(DECK.breakSpec, { seed: "deck/break" });
    const songC = buildCreation(DECK.songSpec, { seed: "deck/song" });
    const breakTL = buildTimeline(breakC, { loops: 1 });
    const songTL = buildTimeline(songC, { loops: 1 });
    const beat = 60 / DECK.tempo;
    let assist = ctx.settings().deckAssist;
    let plan = [];
    let cueFor = -1;
    let assistedCue = false;
    const id = newSourceId("deck");
    const wrap = h("div", { class: "block deck" });
    const decks = h("div", { class: "decks" });
    const bar = h("div", { class: "deck-progress", role: "progressbar", "aria-label": "Break progress", "aria-valuemin": "0", "aria-valuemax": "100", "aria-valuenow": "0" }, h("div", { class: "fill" }), h("div", { class: "window" }));
    const fb = h("p", { class: "feedback", "aria-live": "polite" });
    const counter = h("p", { class: "counter" });
    const source = {
      id,
      loop: true,
      build(cycle) {
        if (cycle === 0) {
          plan = [{ kind: "break", deck: "A" }];
          return breakTL;
        }
        const prev = plan[cycle - 1];
        if (prev.kind === "break" && cueFor === cycle) {
          plan[cycle] = { kind: "break", deck: prev.deck === "A" ? "B" : "A", extension: true, assisted: assistedCue };
          return breakTL;
        }
        plan[cycle] = { kind: "song", deck: prev.deck };
        return songTL;
      }
    };
    const playBtn = button("Start Deck A", async () => {
      cancelSpeech();
      if (engine.isPlaying(id)) {
        engine.stop();
        render();
        return;
      }
      cueFor = -1;
      try {
        await engine.play(source);
      } catch {
        fb.textContent = "Sound could not start in this browser.";
      }
      render();
    }, { class: "btn primary", key: "deck-play", "data-action": "deck-start" });
    const cueBtn = button("Cue the other deck", () => {
      if (!engine.isPlaying(id)) {
        fb.textContent = "Start Deck A first.";
        return;
      }
      const pos = engine.position();
      const cur = engine.cycle;
      if (!pos || pos.waiting || !plan[cur] || plan[cur].kind !== "break") {
        fb.textContent = pos && pos.waiting ? "Just missed it \u2014 cue a little earlier." : "Wait for the break, then cue.";
        return;
      }
      if (cueFor === cur + 1) {
        fb.textContent = "Already cued.";
        return;
      }
      const r = evaluateCue({ t: pos.t, cycleLength: breakTL.musicEnd, beat, assist, waiting: pos.waiting });
      if (!r.ok) {
        fb.textContent = r.reason === "early" ? "A little early \u2014 wait for the last beat (it lights up), then cue." : "Just missed it \u2014 cue a little earlier.";
        return;
      }
      cueFor = cur + 1;
      assistedCue = assist;
      fb.textContent = assist ? "Cued! With timing help, it starts exactly on the next bar." : "Nice timing \u2014 cued!";
    }, { class: "btn", key: "deck-cue", "data-action": "deck-cue" });
    const helpToggle = h(
      "label",
      { class: "inline" },
      h("input", { type: "checkbox", checked: assist, key: "deck-assist", "data-action": "deck-assist", on: { change: (e) => {
        assist = e.target.checked;
        render();
      } } }),
      " Timing help"
    );
    function render() {
      const playing = engine.isPlaying(id);
      const cur = playing ? engine.cycle : -1;
      const p = plan[cur];
      playBtn.textContent = playing ? "Stop" : "Start Deck A";
      decks.replaceChildren(...["A", "B"].map((d) => h(
        "div",
        { class: ["deck-unit", p && p.deck === d ? "live" : ""] },
        h("div", { class: ["platter", p && p.deck === d && playing ? "spinning" : ""], "aria-hidden": "true" }),
        h("p", null, `Deck ${d}: `, p && p.deck === d ? p.kind === "break" ? "playing the break" : "the song moved on" : "ready")
      )));
      counter.textContent = `Break extended ${Math.min(s2.extensions, block.extensions)} of ${block.extensions} times${s2.extensions >= block.extensions ? " \u2713" : ""}.`;
      bar.classList.toggle("assist", assist);
    }
    const helpNote = h("p", { class: "small muted" });
    const renderHelp = () => {
      helpNote.textContent = assist ? "Timing help is on: cue any time during the break and it lands exactly on the next bar. Using it is fine; the step is marked \u201Ccompleted with timing help\u201D." : "Timing help is off: cue during the last beat of the break (highlighted on the bar).";
    };
    track(engine.on((eng, ev) => {
      if (!wrap.isConnected && wrap._mounted) return;
      if (ev && ev.id === id && ev.cycle !== void 0) {
        const p = plan[ev.cycle];
        if (p && p.extension) {
          s2.extensions++;
          if (p.assisted) ctx.work.help = ctx.work.help || "timing";
          announce(`Break extended ${s2.extensions} time${s2.extensions === 1 ? "" : "s"}.`);
          ctx.changed();
        }
        if (p && p.kind === "song") fb.textContent = s2.extensions >= block.extensions ? "Great \u2014 you kept the break going! You can try again or continue." : "The song moved on. Start again and cue during the break.";
        const prev = plan[ev.cycle - 1];
        if (prev && prev.kind === "song") {
          engine.stop();
        }
      }
      render();
    }));
    requestAnimationFrame(() => {
      wrap._mounted = wrap.isConnected;
    });
    track(onPlayhead((pos, sid) => {
      const fill2 = bar.querySelector(".fill");
      const win = bar.querySelector(".window");
      if (!pos || sid !== id) {
        fill2.style.width = "0%";
        return;
      }
      const len = pos.timeline.musicEnd;
      const pct = Math.max(0, Math.min(100, pos.t / len * 100));
      fill2.style.width = `${pct}%`;
      bar.setAttribute("aria-valuenow", String(Math.round(pct)));
      win.style.left = `${(len - beat) / len * 100}%`;
      win.style.width = `${(beat - SCHED.lookahead) / len * 100}%`;
      win.hidden = assist;
    }));
    wrap.append(h("div", { class: "toolbar" }, playBtn, cueBtn, helpToggle), helpNote, decks, bar, counter, fb);
    helpToggle.querySelector("input").addEventListener("change", renderHelp);
    renderHelp();
    render();
    return wrap;
  }

  // js/ui/special.js
  init_build();
  init_model();
  init_timeline();
  init_names();
  init_constants();
  init_engine();
  init_curriculum();
  init_workspace();
  function kicklabBlock(block, ctx, s2) {
    s2.short = s2.short || { decay: 0.35, heard: false };
    s2.long = s2.long || { decay: 0.35, heard: false };
    const wrap = h("div", { class: "block kicklab" });
    let chosen = null;
    const useKick = (k) => ctx.doc.apply((c) => setTrack(c, "kick", { params: { decay: s2[k].decay } }));
    const slot = (key, title, need) => {
      const o = s2[key];
      const box = h("div", { class: "kick-slot", "data-slot": key });
      function render() {
        const okDecay = key === "short" ? o.decay <= 0.2 : o.decay >= 0.6;
        const value = h("span", { class: "value" }, `${o.decay.toFixed(2)} s`);
        let captured = null;
        box.replaceChildren(
          h("h3", null, title),
          h(
            "label",
            { class: "slider" },
            h("span", null, "Kick length "),
            value,
            h("input", {
              type: "range",
              min: "0.08",
              max: "1.5",
              step: "0.01",
              value: String(o.decay),
              key: `${key}-decay`,
              "data-slider": key,
              "aria-valuetext": `${o.decay.toFixed(2)} seconds`,
              on: {
                input: (e) => {
                  o.decay = Number(e.target.value);
                  o.heard = false;
                  value.textContent = `${o.decay.toFixed(2)} s`;
                  status.textContent = statusText2();
                  ctx.changed();
                },
                change: () => {
                  if (chosen === key) useKick(key);
                }
              }
            })
          ),
          // the song follows the kick it uses
          exampleButton({
            label: "Hear this kick",
            key: `${key}-hear`,
            loops: 1,
            getCreation: () => {
              captured = o.decay;
              return buildCreation({ tempo: 96, lanes: { kick: [1, 5, 9, 13] }, params: { kick: { decay: o.decay } } }, { seed: `kick/${o.decay}` });
            },
            onHeard: () => {
              if (captured === o.decay) {
                o.heard = true;
                status.textContent = statusText2();
                ctx.changed();
              }
            }
          }),
          status
        );
        status.textContent = statusText2();
        function statusText2() {
          const okNow = key === "short" ? o.decay <= 0.2 : o.decay >= 0.6;
          if (!okNow) return `Needs ${need}.`;
          return o.heard ? `\u2713 ${title} heard (${o.decay.toFixed(2)} s).` : "Now listen to it.";
        }
        void okDecay;
      }
      const status = h("p", { class: "small", "aria-live": "polite" });
      render();
      return box;
    };
    const choice = h(
      "fieldset",
      { class: "kick-choice" },
      h("legend", null, "Which kick goes into your studio song?"),
      ...["short", "long"].map((k) => h(
        "label",
        { class: "radio" },
        h("input", { type: "radio", name: "kickchoice", value: k, key: `choice-${k}`, checked: chosen === k, on: { change: () => {
          chosen = k;
          useKick(k);
          announce(`The ${k} kick will be used in your song.`);
        } } }),
        ` The ${k} kick`
      ))
    );
    wrap.append(h("div", { class: "kick-slots" }, slot("short", "Short kick", "a length of 0.20 seconds or less"), slot("long", "Long kick", "a length of 0.60 seconds or more")), choice);
    return wrap;
  }
  function soundcheckBlock(block, ctx, s2) {
    const wrap = h("div", { class: "block soundcheck" });
    const ws = ctx.ws();
    const studioRec = getStepRecord(ws, "studio/soundtrack");
    const candidates = ws.creations.slice().reverse();
    if (!s2.creation) {
      const first = studioRec && candidates.find((c) => c.id === studioRec.creation) || candidates.find((c) => c.sections.length) || null;
      if (first) {
        s2.sourceId = first.id;
        s2.creation = clone(first);
      }
    }
    const listEl = h("ul", { class: "checklist", "aria-live": "polite" });
    const edWrap = h("div");
    function renderChecklist() {
      if (!s2.creation) {
        listEl.replaceChildren(h("li", null, "Choose a song first."));
        return;
      }
      const shape = songShape(s2.creation);
      const layers = layerCheck(s2.creation, ["drums", "bass", "melody", "harmony"]);
      listEl.replaceChildren(...[...shape.items, ...layers].map((it) => h("li", { class: it.ok ? "ok" : "todo", "data-check": it.id }, it.ok ? "\u2713 " : "\u2717 ", it.text)));
    }
    function mountEditor() {
      if (!s2.creation) {
        edWrap.replaceChildren();
        return;
      }
      const doc = createDoc({ get: () => s2.creation, set: (c) => {
        s2.creation = c;
      } });
      doc.onChange(() => {
        renderChecklist();
        ctx.changed();
      });
      edWrap.replaceChildren(h(
        "details",
        { class: "fix", open: !songShape(s2.creation).ok || layerCheck(s2.creation, ["drums", "bass", "melody", "harmony"]).some((l) => !l.ok) },
        h("summary", null, "Fix it here"),
        h("p", { class: "small muted" }, "Changes made here are saved to this song when you continue."),
        fullEditor({ doc, random: ctx.random })
      ));
    }
    const select = h(
      "select",
      { key: "sc-select", "data-action": "choose-song", on: { change: (e) => {
        const c = ctx.ws().creations.find((x) => x.id === e.target.value);
        if (c) {
          s2.sourceId = c.id;
          s2.creation = clone(c);
          renderChecklist();
          mountEditor();
          ctx.changed();
        }
      } } },
      h("option", { value: "" }, candidates.length ? "Choose a song\u2026" : "No creations yet"),
      ...candidates.map((c) => h("option", { value: c.id, selected: c.id === s2.sourceId }, `${renderName(c.name)}${studioRec && studioRec.creation === c.id ? " (your studio song)" : ""}`))
    );
    wrap.append(...[
      h("label", { class: "block-label" }, "Song: ", select),
      h("h3", null, "Checklist"),
      listEl,
      s2.creation ? exampleButton({ label: "Play the whole song", getCreation: () => s2.creation, scope: "arrangement", loops: 1, key: "sc-play" }) : null,
      edWrap
    ].filter(Boolean));
    renderChecklist();
    mountEditor();
    return wrap;
  }
  function performBlock(block, ctx, s2) {
    const wrap = h("div", { class: "block perform" });
    const song = ctx.work.creation;
    if (!song || !song.sections.length) {
      wrap.append(h("p", { class: "note warn" }, "No song is ready yet. Go back to the soundcheck step first."));
      return wrap;
    }
    const sections = song.sections;
    const id = newSourceId("show");
    let plan = [];
    let cued = false;
    let mode = null;
    let visualTimer = null;
    let visualIndex = -1;
    const now = h("p", { class: "now-playing", "aria-live": "polite" });
    const setlist = h("ol", { class: "setlist" });
    const fb = h("p", { class: "feedback", "aria-live": "polite" });
    const sectionTL = (i) => buildTimeline({ ...song, sections: [sections[i]] }, { scope: "arrangement" });
    const source = {
      id,
      loop: true,
      build(cycle) {
        if (cycle === 0) {
          plan = [0];
          return sectionTL(0);
        }
        const prev = plan[cycle - 1];
        let next = prev;
        if ((cued || mode === "auto") && prev < sections.length - 1) {
          next = prev + 1;
          cued = false;
        } else if (prev === sections.length - 1) next = -1;
        plan[cycle] = next;
        return next === -1 ? { ...sectionTL(prev), events: [] } : sectionTL(next);
      }
    };
    function finish3(m) {
      s2.done = true;
      s2.mode = m;
      if (m === "auto") ctx.work.help = "auto-performance";
      if (m === "visual") ctx.work.help = "visual";
      fb.textContent = m === "live" ? "What a show! The crowd goes wild." : m === "auto" ? "Show complete (assisted performance)." : "Run-through complete (visual, no sound).";
      announce(fb.textContent);
      ctx.changed();
      render();
    }
    function render(current = -1) {
      setlist.replaceChildren(...sections.map((sec, i) => h(
        "li",
        { class: [i === current ? "live" : "", i < current || current < 0 && s2.done ? "done" : ""] },
        `${ROLE_LABELS[sec.role]} \u2014 pattern \xD7${sec.repeats}`
      )));
      if (current >= 0) {
        const next = sections[current + 1];
        now.textContent = `Now: ${ROLE_LABELS[sections[current].role]} (section ${current + 1} of ${sections.length}).${next ? ` Next: ${ROLE_LABELS[next.role]}${cued ? " \u2014 cued." : "."}` : " This is the last section."}`;
      } else now.textContent = s2.done ? `Performed (${s2.mode === "live" ? "live" : s2.mode === "auto" ? "assisted performance" : "visual run-through"}).` : "Ready when you are.";
      cueBtn.disabled = !(mode === "live" && engine.isPlaying(id));
    }
    async function startAudio(m) {
      cancelSpeech();
      stopVisual();
      mode = m;
      cued = false;
      try {
        const ok = await engine.play(source);
        if (!ok) fb.textContent = "Sound could not start. Try again, or use the visual run-through.";
      } catch {
        fb.textContent = "Sound is not available here. The visual run-through still counts.";
      }
      render(0);
    }
    function stopVisual() {
      if (visualTimer) clearInterval(visualTimer);
      visualTimer = null;
    }
    const liveBtn = button("Perform it live", () => startAudio("live"), { class: "btn primary", key: "perf-live", "data-action": "perform-live" });
    const cueBtn = button("Launch next section", () => {
      cued = true;
      render(plan[engine.cycle] ?? 0);
      fb.textContent = "Cued \u2014 it starts when this section ends.";
    }, { class: "btn", key: "perf-cue", "data-action": "perform-cue" });
    const autoBtn = button("Assisted performance (sections advance by themselves)", () => startAudio("auto"), { class: "btn", key: "perf-auto", "data-action": "perform-auto" });
    const visBtn = button("Visual run-through (no sound)", () => {
      engine.stop();
      stopVisual();
      mode = "visual";
      visualIndex = 0;
      render(0);
      visualTimer = setInterval(() => {
        visualIndex++;
        if (visualIndex >= sections.length) {
          stopVisual();
          finish3("visual");
          return;
        }
        render(visualIndex);
      }, 1200);
    }, { class: "btn", key: "perf-visual", "data-action": "perform-visual" });
    const stopBtn = button("Stop", () => {
      engine.stop();
      stopVisual();
      mode = null;
      render();
    }, { class: "btn small", key: "perf-stop" });
    track(engine.on((eng, ev) => {
      if (ev && ev.id === id && ev.cycle !== void 0) {
        const cur = plan[ev.cycle];
        if (cur === -1) {
          engine.stop();
          finish3(mode === "auto" ? "auto" : "live");
          return;
        }
        render(cur);
      }
      if (ev && ev.stopped) render();
    }));
    track(stopVisual);
    const showStage = stage();
    wrap.append(
      showStage,
      h("div", { class: "toolbar wrap" }, liveBtn, cueBtn, autoBtn, visBtn, stopBtn),
      now,
      setlist,
      fb,
      h("p", { class: "small muted" }, `Performing \u201C${renderName(song.name)}\u201D. Assisted and visual performances are labelled honestly in your progress; they never cost you anything.`)
    );
    render();
    return wrap;
  }
  function bowBlock(block, ctx) {
    const ws = ctx.ws();
    const lessons = LESSONS.map((l) => {
      const p = lessonProgress(ws, l.id);
      return h("li", null, `${l.title}: ${p.done} of ${p.total} steps${p.complete ? " \u2713" : ""}`);
    });
    const stopLine = (id, title) => {
      const st2 = stopStatus(ws, id);
      const ph = Object.values(st2.phases).filter(Boolean).length;
      const stars = Object.values(st2.stars).filter(Boolean).length;
      return h("li", null, `${title}: ${ph} of 4 phases, ${"\u2605".repeat(stars)}${"\u2606".repeat(3 - stars)}`);
    };
    const helped = ws.progress.steps.filter((r) => r.assisted);
    const done = campaignComplete({ ...ws, progress: { ...ws.progress, steps: [...ws.progress.steps.filter((r) => r.ref !== "festival/bow"), { ref: "festival/bow", done: true, assisted: false }] } });
    return h(
      "div",
      { class: "block bow" },
      h("p", { class: "big" }, done ? "Take a bow! You\u2019ve finished the Drop the Beat campaign." : "Take a bow!"),
      h("h3", null, "Lessons"),
      h("ul", null, lessons),
      h("h3", null, "Historical stops"),
      h("ul", null, stopLine("bronx", "Bronx, 1973"), stopLine("havana", "Havana: clave"), stopLine("chicago", "Chicago house")),
      helped.length ? h("p", { class: "small" }, `${helped.length} step${helped.length === 1 ? " was" : "s were"} completed with help (timing help, assisted performance or visual help). That\u2019s labelled, not penalised.`) : null,
      h("p", null, "Free Create is always open: make beats and songs, remix, export WAVs."),
      h("a", { class: "btn", href: "#/create" }, "Go to Free Create")
    );
  }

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

  // js/ui/blocks.js
  init_build();
  init_model();
  init_scoring();
  init_music();
  init_constants();
  init_names();
  init_engine();
  init_timeline();
  var st = (ctx, block) => {
    ctx.work.b[block.id] = ctx.work.b[block.id] || {};
    return ctx.work.b[block.id];
  };
  var KIND_BADGE = { fact: "Documented", disputed: "Accounts differ", fiction: "Game story", tip: "Tip" };
  function claimSources(ids) {
    const list = h("ul", { class: "sources" });
    for (const id of ids) {
      const c = CLAIMS[id];
      for (const s2 of c.sources) {
        list.append(h("li", null, h("a", { href: s2.url, target: "_blank", rel: "noopener noreferrer" }, s2.title), ` \u2014 ${s2.publisher} `, h("span", { class: "tiny muted" }, "(opens another website)")));
      }
    }
    const statuses = [...new Set(ids.map((id) => CLAIMS[id].status))];
    return h(
      "details",
      { class: "source-box" },
      h("summary", null, "Sources"),
      list,
      ...statuses.map((s2) => h("p", { class: "tiny muted", "data-verification": s2 }, VERIFICATION_LEVELS[s2]))
    );
  }
  function textBlock(block) {
    if (block.kind === "heading") return h("h3", { class: "block-heading" }, block.text);
    if (block.claim) {
      const c = CLAIMS[block.claim];
      return h(
        "div",
        { class: ["block", "text", `kind-${c.kind}`] },
        h("span", { class: "badge" }, KIND_BADGE[c.kind]),
        h("p", { class: "readable" }, c.text),
        c.note ? h("p", { class: "small muted readable" }, c.note) : null,
        claimSources([block.claim])
      );
    }
    return h(
      "div",
      { class: ["block", "text", block.kind ? `kind-${block.kind}` : ""] },
      block.kind && KIND_BADGE[block.kind] ? h("span", { class: "badge" }, KIND_BADGE[block.kind]) : null,
      h("p", { class: "readable" }, block.text)
    );
  }
  function mentorBlock(block) {
    const m = MENTORS[block.mentor];
    const art = portrait(block.mentor, 56);
    const av = art ? h("div", { class: "penny-portrait mentor-portrait", "data-portrait": block.mentor }, art) : h("div", { class: ["avatar", `lane-${m.color}`], "aria-hidden": "true" }, m.glyph);
    return h(
      "div",
      { class: "block mentor" },
      av,
      h(
        "div",
        null,
        h("p", { class: "mentor-name" }, m.name, " ", h("span", { class: "badge fiction" }, "Fictional mentor")),
        h("p", { class: "readable" }, block.text)
      )
    );
  }
  function visualHelp(ctx, done) {
    return () => {
      ctx.work.help = ctx.work.help || "visual";
      done();
      ctx.changed();
      announce("Marked as viewed with visual help.");
    };
  }
  function exampleBlock(block, ctx) {
    const s2 = st(ctx, block);
    const status = h("span", { class: "heard-flag", "aria-live": "polite" }, s2.heard ? "\u2713 Heard" : "");
    const markHeard = () => {
      s2.heard = true;
      status.textContent = "\u2713 Heard";
      ctx.changed();
    };
    const wrap = h("div", { class: ["block", block.type === "card" ? "card" : "example"] });
    const btn = exampleButton({ label: block.label || "Play", getCreation: () => block.demo, scope: block.scope || "pattern", loops: block.loops || 2, onHeard: markHeard, key: `ex-${block.id}` });
    wrap.addEventListener("audiofail", () => {
      if (!wrap.querySelector(".note.warn")) wrap.append(audioProblemNote(visualHelp(ctx, markHeard)));
    });
    if (block.type === "card") {
      wrap.append(
        h("p", { class: "card-kicker" }, "Sound Card"),
        h("h3", null, block.title.replace(/^Sound Card: /, "")),
        h("p", { class: "readable" }, block.text),
        h("div", { class: "row" }, btn, status),
        claimSources(block.claims)
      );
    } else {
      wrap.append(h("div", { class: "row" }, btn, status, block.required ? h("span", { class: "small muted" }, "(listen to continue)") : null));
    }
    return wrap;
  }
  var PIC_COLORS = { kick: "#ff8a3d", snare: "#ff6fae", clap: "#ffd166", hatC: "#4fd1c5", hatO: "#67b7ff", perc: "#a7e35a", bass: "#b48cff", melody: "#7fd0ff", harmony: "#7ee08a" };
  var WAVE_PICTURES = {
    "dtb.lead.v1": { text: "Wave shape: smooth triangle", d: "M0 8 L7.5 1 L22.5 15 L37.5 1 L52.5 15 L60 8" },
    "dtb.square.v1": { text: "Wave shape: blocky square", d: "M0 15 L0 1 L15 1 L15 15 L30 15 L30 1 L45 1 L45 15 L60 15" },
    "dtb.pluck.v1": { text: "Wave shape: sharp saw that starts big and quickly gets small", d: "M0 8 L0 1 L15 15 L15 3 L30 13 L30 5.5 L45 10.5 L45 7 L60 9" }
  };
  function quizPattern(c) {
    if (!c || !Array.isArray(c.patterns) || !c.patterns.length) return null;
    return getPattern(c, c.main) || c.patterns[0];
  }
  function melodySound(c) {
    const p = quizPattern(c);
    if (!p || !p.events.some((e) => e.track === "melody")) return null;
    const t = (c.tracks || []).find((x) => x.id === "melody");
    return t ? t.sound : null;
  }
  function quizPicture(c, caption, { showWave = false } = {}) {
    const p = quizPattern(c);
    if (!p) return null;
    const total = Math.max(1, patternTicks(p));
    const beat = PPQ * 4 / p.meter.den;
    const bar = barTicks(p.meter);
    const left = 76;
    const W = 330;
    const x = (t) => left + t / total * W;
    const muted = new Set((c.tracks || []).filter((t) => t.mute).map((t) => t.id));
    const events = p.events.filter((e) => !muted.has(e.track));
    const drums2 = DRUM_TRACKS.filter((tr) => events.some((e) => e.track === tr));
    const pitched = events.filter((e) => PITCHED_TRACKS.includes(e.track) && typeof e.midi === "number");
    const rowH = 16;
    let y = 16;
    const parts = [];
    for (const tr of drums2) {
      parts.push(s("text", { x: 2, y: y + 11, fill: "#b9b0d9", "font-size": 10 }, TRACK_LABELS[tr]));
      for (const e of events) {
        if (e.track !== tr) continue;
        const v = Math.max(1, Math.min(127, e.vel || 100)) / 127;
        const hgt = 5 + 9 * v;
        parts.push(s("rect", { x: x(e.on) + 0.5, y: y + (rowH - hgt) / 2, width: Math.max(3, e.gate / total * W - 1.5), height: hgt, rx: 1.5, fill: PIC_COLORS[tr], "fill-opacity": (0.35 + 0.65 * v).toFixed(2) }));
      }
      y += rowH;
    }
    if (pitched.length) {
      const lo = Math.min(...pitched.map((e) => e.midi));
      const hi = Math.max(...pitched.map((e) => e.midi));
      const semi = Math.max(3, Math.min(6, 72 / Math.max(1, hi - lo + 1)));
      const areaH = (hi - lo + 1) * semi;
      parts.push(s("text", { x: 2, y: y + 11, fill: "#b9b0d9", "font-size": 10 }, "Notes"), s("text", { x: 2, y: y + 23, fill: "#b9b0d9", "font-size": 9 }, "(high = top)"));
      for (const e of pitched) {
        parts.push(s("rect", { x: x(e.on) + 0.5, y: y + (hi - e.midi) * semi, width: Math.max(3, e.gate / total * W - 1.5), height: Math.max(2.5, semi - 0.8), rx: 1, fill: PIC_COLORS[e.track] }));
      }
      y += Math.max(28, areaH) + 4;
    }
    const lines = [];
    let n = 1;
    for (let t = 0; t < total; t += beat) {
      const isBar = t % bar === 0;
      lines.push(s("line", { x1: x(t), x2: x(t), y1: 12, y2: y, stroke: isBar ? "#8d84b5" : "#3b3360", "stroke-width": isBar ? 1.5 : 1 }));
      lines.push(s("text", { x: x(t) + 2, y: 10, fill: "#b9b0d9", "font-size": 9 }, String(isBar ? n = 1 : ++n)));
    }
    const H = y + 4;
    const drawing = svg(`0 0 ${left + W + 4} ${H}`, [s("rect", { x: 0, y: 0, width: left + W + 4, height: H, rx: 6, fill: "#1d1830" }), ...lines, ...parts], { class: "quiz-pic", width: left + W + 4, height: H });
    const wave = showWave ? WAVE_PICTURES[melodySound(c)] : null;
    return h(
      "figure",
      { class: "quiz-pic-wrap" },
      drawing,
      h(
        "figcaption",
        { class: "small" },
        h("strong", null, caption),
        wave ? h("span", { class: "quiz-wave" }, " ", svg("0 0 60 16", [s("path", { d: wave.d, fill: "none", stroke: "#7fd0ff", "stroke-width": 2 })], { width: 60, height: 16 }), " ", wave.text) : null
      )
    );
  }
  function quizBlock(block, ctx) {
    const s2 = st(ctx, block);
    const wrap = h("fieldset", { class: "block quiz", "data-quiz": block.id });
    const feedback = h("p", { class: "feedback", "aria-live": "polite" });
    function render() {
      const kids = [h("legend", null, block.prompt)];
      if (block.play) kids.push(h("div", { class: "row" }, exampleButton({ label: "Play", getCreation: () => block.play, loops: 2, key: `qplay-${block.id}` })));
      const shown = [block.play ? { c: block.play, caption: "The example" } : null, ...block.options.map((o) => o.demo ? { c: o.demo, caption: o.label } : null)].filter(Boolean);
      if (shown.length) {
        kids.push(h(
          "div",
          { class: "row" },
          button(s2.shown ? "Hide the picture" : "Show me", () => {
            s2.shown = !s2.shown;
            if (s2.shown) {
              ctx.work.help = ctx.work.help || "visual";
              announce("Showing a picture of the sound. This step will be marked as done with visual help.");
            }
            render();
            ctx.changed();
          }, { class: "btn small", key: `qshow-${block.id}`, "data-action": "quiz-show-me", "aria-expanded": s2.shown ? "true" : "false" }),
          s2.shown ? null : h("span", { class: "small muted" }, "Can\u2019t listen right now? See it instead.")
        ));
        if (s2.shown) {
          const waves = new Set(shown.map((x) => melodySound(x.c)).filter(Boolean)).size > 1;
          kids.push(h(
            "div",
            { class: "quiz-pics", "data-quiz-pictures": "" },
            h("p", { class: "small muted" }, "Each line is one beat, and the numbers count the beats in each bar. Bigger, brighter blocks are louder hits. In the notes area, higher blocks are higher notes."),
            ...shown.map((x) => quizPicture(x.c, x.caption, { showWave: waves }))
          ));
        }
      }
      const opts = h("div", { class: "options" });
      for (const o of block.options) {
        const chosen = s2.choice === o.id;
        const cls = ["option", chosen ? "chosen" : "", chosen && s2.correct ? "correct" : "", chosen && !s2.correct ? "wrong" : ""];
        opts.append(h(
          "div",
          { class: "option-row" },
          o.demo ? exampleButton({ label: `Play ${o.label}`, getCreation: () => o.demo, loops: 2, compact: true, key: `qdemo-${block.id}-${o.id}` }) : null,
          h("button", {
            type: "button",
            class: cls,
            "data-answer": o.id,
            key: `ans-${block.id}-${o.id}`,
            "aria-pressed": chosen ? "true" : "false",
            on: { click: () => {
              s2.choice = o.id;
              s2.correct = o.id === block.answer;
              s2.tries = (s2.tries || 0) + 1;
              render();
              ctx.changed();
            } }
          }, chosen ? s2.correct ? "\u2713 " : "\u2717 " : "", o.demo ? `Choose ${o.label}` : o.label)
        ));
      }
      kids.push(opts, feedback);
      const active2 = document.activeElement;
      const key = active2 && wrap.contains(active2) ? active2.dataset.key : null;
      wrap.replaceChildren(...kids);
      if (key) {
        const el = wrap.querySelector(`[data-key="${CSS.escape(key)}"]`);
        if (el) el.focus();
      }
      feedback.textContent = s2.choice ? s2.correct ? `Yes! ${block.explain || ""}` : "Not quite \u2014 listen again and try another answer." : "";
    }
    render();
    return wrap;
  }
  function playNote(midis, seed) {
    const c = buildCreation({ tempo: 120, melody: midis.map((m) => [1, m, 3]) }, { seed: `note/${seed}` });
    if (midis.length > 1) {
      c.patterns[0].events = midis.map((m) => ({ track: "harmony", on: 0, gate: 144, vel: 100, midi: m }));
    }
    try {
      engine.play({ id: `note-${seed}-${Date.now()}`, loop: false, build: () => buildTimeline(c, { loops: 1 }) });
    } catch {
    }
  }
  var WHITE = ["C", "D", "E", "F", "G", "A", "B"];
  var WHITE_SEMIS = [0, 2, 4, 5, 7, 9, 11];
  function keyboard({ octaves = 1, base = 60, showLetters, selected = /* @__PURE__ */ new Set(), onKey, label }) {
    const kb = h("div", { class: "keyboard", role: "group", "aria-label": label });
    for (let o = 0; o < octaves; o++) {
      WHITE.forEach((name, i) => {
        const midi = base + o * 12 + WHITE_SEMIS[i];
        const isSel = selected.has(midi);
        const letterVisible = showLetters || name === "C";
        kb.append(h("button", {
          type: "button",
          class: ["key", isSel ? "selected" : ""],
          key: `key-${midi}`,
          "data-note": name,
          "data-midi": midi,
          "data-answer": name,
          "aria-pressed": isSel ? "true" : "false",
          "aria-label": letterVisible ? `${name}${octaves > 1 ? o + 4 : ""}` : `White key ${o * 7 + i + 1}${o === 0 && i === 0 ? " (C)" : ""}`,
          on: { click: () => onKey(midi, name) }
        }, h("span", { class: "key-letter", "aria-hidden": "true" }, letterVisible ? name : "")));
      });
    }
    return kb;
  }
  function keysBlock(block, ctx) {
    const s2 = st(ctx, block);
    s2.index = s2.index || 0;
    const wrap = h("div", { class: "block keys" });
    let showLetters = false;
    const feedback = h("p", { class: "feedback", "aria-live": "polite" });
    function render(msg) {
      const done = s2.index >= block.prompts.length;
      s2.done = done;
      const prompt = done ? "All seven found!" : `Tap ${block.prompts[s2.index]}`;
      const active2 = document.activeElement;
      const key = active2 && wrap.contains(active2) ? active2.dataset.key : null;
      wrap.replaceChildren(
        h("p", { class: "prompt", "data-prompt": done ? "" : block.prompts[s2.index] }, prompt, h("span", { class: "small muted" }, `  (${Math.min(s2.index, block.prompts.length)} of ${block.prompts.length})`)),
        keyboard({ showLetters, label: "Keyboard, C to B", onKey: (midi, name) => {
          playNote([midi], midi);
          if (s2.index >= block.prompts.length) return;
          if (name === block.prompts[s2.index]) {
            s2.index++;
            render(`Yes, that\u2019s ${name}.`);
            ctx.changed();
          } else render(`That\u2019s ${name}. Try again \u2014 find ${block.prompts[s2.index]}.`);
        } }),
        h("label", { class: "inline small" }, h("input", { type: "checkbox", checked: showLetters, key: "show-letters", on: { change: (e) => {
          showLetters = e.target.checked;
          render();
        } } }), " Show all letters (hint)"),
        feedback
      );
      feedback.textContent = msg || "";
      if (key) {
        const el = wrap.querySelector(`[data-key="${CSS.escape(key)}"]`);
        if (el) el.focus();
      }
    }
    render();
    return wrap;
  }
  function triadsBlock(block, ctx) {
    const s2 = st(ctx, block);
    s2.built = s2.built || {};
    let selected = /* @__PURE__ */ new Set();
    let hint = false;
    const wrap = h("div", { class: "block triads" });
    const feedback = h("p", { class: "feedback", "aria-live": "polite" });
    const current = () => block.chords.find((ch) => !s2.built[ch]);
    function render(msg) {
      const target = current();
      const active2 = document.activeElement;
      const key = active2 && wrap.contains(active2) ? active2.dataset.key : null;
      fill(
        wrap,
        h("ol", { class: "targets" }, block.chords.map((ch) => h("li", { class: s2.built[ch] ? "done" : ch === target ? "current" : "" }, `${CHORDS[ch].label} (${ch})`, s2.built[ch] ? " \u2713" : ch === target ? " \u2190 build this" : ""))),
        target ? h("p", { class: "prompt", "data-prompt": target }, `Build ${CHORDS[target].label}: tap three keys.`) : h("p", { class: "prompt" }, "All four chords built!"),
        keyboard({ octaves: 2, showLetters: true, selected, label: "Keyboard, two octaves", onKey: (midi) => {
          if (selected.has(midi)) selected.delete(midi);
          else selected.add(midi);
          playNote([midi], midi);
          const t = current();
          if (t && selected.size === 3 && recognizeChord([...selected]) === t) {
            s2.built[t] = true;
            const notes = [...selected];
            selected = /* @__PURE__ */ new Set();
            setTimeout(() => playNote(notes, `chord-${t}`), 150);
            render(`Yes! That\u2019s ${CHORDS[t].label}.`);
            ctx.changed();
            return;
          }
          render(selected.size > 3 ? "A triad has exactly three notes \u2014 tap one to remove it." : "");
        } }),
        h(
          "div",
          { class: "row" },
          button("Hear my notes", () => selected.size && playNote([...selected], `sel-${[...selected].join("-")}`), { class: "btn small", key: "hear-sel" }),
          button("Clear", () => {
            selected = /* @__PURE__ */ new Set();
            render();
          }, { class: "btn small", key: "clear-sel" }),
          target ? button(hint ? "Hide hint" : "Hint", () => {
            hint = !hint;
            render();
          }, { class: "btn small", key: "hint" }) : null
        ),
        hint && target ? h("p", { class: "small" }, `${CHORDS[target].label} uses ${CHORDS[target].pcs.map((pc) => midiName(60 + pc).replace(/\d/, "")).join(", ")}.`) : null,
        feedback
      );
      feedback.textContent = msg || "";
      if (key) {
        const el = wrap.querySelector(`[data-key="${CSS.escape(key)}"]`);
        if (el) el.focus();
      }
    }
    render();
    return wrap;
  }
  function workTransport(ctx, scopeFn) {
    return transport({
      label: "Play your work",
      getCreation: () => ctx.work.creation,
      getPatternId: () => ctx.work.creation.main,
      scope: scopeFn,
      editStamp: () => ctx.work.stamp,
      onHeard: () => {
        ctx.work.heardStamp = ctx.work.stamp;
        ctx.work.heardScope = scopeFn ? scopeFn() : "pattern";
        ctx.changed();
      }
    });
  }
  function softCheck(block, ctx) {
    const el = h("p", { class: "soft-check small", "aria-live": "polite" });
    const update2 = () => {
      if (!block.check) {
        el.textContent = "";
        return;
      }
      const r = runCheck(block.check, ctx.work.creation, { baseCells: ctx.work.baseCells });
      el.textContent = r.ok ? "\u2713 Looks good. " + (block.listen ? "Listen to a full loop to finish." : "") : r.message;
      el.classList.toggle("ok", r.ok);
    };
    update2();
    return { el, update: update2 };
  }
  function gridBlock(block, ctx) {
    const wrap = h("div", { class: "block work grid-block" });
    wrap.addEventListener("audiofail", () => {
      if (!wrap.querySelector(".note.warn")) wrap.append(audioProblemNote(visualHelp(ctx, () => {
        ctx.work.heardStamp = ctx.work.stamp;
      })));
    });
    const tr = workTransport(ctx);
    const lanes = block.lanes.map((l) => typeof l === "string" ? { track: l, kind: "drum" } : l);
    const grid = stepGrid({ getCreation: () => ctx.work.creation, apply: ctx.doc.apply, getPatternId: () => ctx.work.creation.main, lanes, stepTicks: block.stepTicks, bassPitches: block.bassPitches, velocity: block.velocity, transportId: tr._id, chordLabel: "Chords" });
    const sc = softCheck(block, ctx);
    const chordInfo = h("p", { class: "small chord-info" });
    const undo = button("Undo", () => ctx.doc.undo(), { class: "btn", key: `undo-${block.id}` });
    const heard = h("span", { class: "heard-flag", "aria-live": "polite" });
    const refresh = () => {
      grid.refresh();
      sc.update();
      undo.disabled = !ctx.doc.canUndo();
      heard.textContent = ctx.work.heardStamp === ctx.work.stamp ? "\u2713 Heard since your last change" : "";
      if (block.showChords) {
        const p = getPattern(ctx.work.creation, ctx.work.creation.main);
        chordInfo.textContent = "Chords: " + Array.from({ length: p.bars }, (_, b) => `bar ${b + 1} ${barChord(p, b).name || "\u2014"}`).join(" \xB7 ");
      }
    };
    ctx.onChange(refresh);
    add(wrap, h("div", { class: "toolbar" }, tr, undo, heard), block.showChords ? chordInfo : null, grid, sc.el);
    refresh();
    return wrap;
  }
  function melodyBlock(block, ctx) {
    const wrap = h("div", { class: "block work" });
    const tr = workTransport(ctx);
    const grid = melodyGrid({ getCreation: () => ctx.work.creation, apply: ctx.doc.apply, getPatternId: () => ctx.work.creation.main, stepTicks: EIGHTH, transportId: tr._id });
    const sc = softCheck(block, ctx);
    const undo = button("Undo", () => ctx.doc.undo(), { class: "btn", key: `undo-${block.id}` });
    const heard = h("span", { class: "heard-flag", "aria-live": "polite" });
    ctx.onChange(() => {
      grid.refresh();
      sc.update();
      undo.disabled = !ctx.doc.canUndo();
      heard.textContent = ctx.work.heardStamp === ctx.work.stamp ? "\u2713 Heard since your last change" : "";
    });
    wrap.addEventListener("audiofail", () => {
      if (!wrap.querySelector(".note.warn")) wrap.append(audioProblemNote(visualHelp(ctx, () => {
        ctx.work.heardStamp = ctx.work.stamp;
      })));
    });
    wrap.append(h("div", { class: "toolbar" }, tr, undo, heard), grid, sc.el);
    undo.disabled = true;
    return wrap;
  }
  function chordsBlock(block, ctx) {
    const wrap = h("div", { class: "block work" });
    const tr = workTransport(ctx);
    const bars = chordBars({ getCreation: () => ctx.work.creation, apply: ctx.doc.apply, getPatternId: () => ctx.work.creation.main });
    const sc = softCheck(block, ctx);
    const undo = button("Undo", () => ctx.doc.undo(), { class: "btn", key: `undo-${block.id}` });
    const heard = h("span", { class: "heard-flag", "aria-live": "polite" });
    ctx.onChange(() => {
      bars.refresh();
      sc.update();
      undo.disabled = !ctx.doc.canUndo();
      heard.textContent = ctx.work.heardStamp === ctx.work.stamp ? "\u2713 Heard since your last change" : "";
    });
    wrap.addEventListener("audiofail", () => {
      if (!wrap.querySelector(".note.warn")) wrap.append(audioProblemNote(visualHelp(ctx, () => {
        ctx.work.heardStamp = ctx.work.stamp;
      })));
    });
    wrap.append(h("div", { class: "toolbar" }, tr, undo, heard), bars, sc.el);
    undo.disabled = true;
    return wrap;
  }
  function editorBlock(block, ctx) {
    const wrap = h("div", { class: "block work editor-block" });
    const sc = softCheck(block, ctx);
    const ed = fullEditor({
      doc: ctx.doc,
      random: ctx.random,
      features: { parts: block.parts || ["drums", "bass", "melody", "harmony"], mixer: true },
      onHeard: (scope2) => {
        ctx.work.heardStamp = ctx.work.stamp;
        ctx.work.heardScope = scope2;
        ctx.changed();
      }
    });
    const heard = h("p", { class: "heard-flag small", "aria-live": "polite" });
    ctx.onChange(() => {
      sc.update();
      heard.textContent = ctx.work.heardStamp === ctx.work.stamp ? ctx.work.heardScope === "arrangement" ? "\u2713 Whole arrangement heard since your last change" : "\u2713 Loop heard since your last change" : "";
    });
    wrap.addEventListener("audiofail", () => {
      if (!wrap.querySelector(".note.warn")) wrap.append(audioProblemNote(visualHelp(ctx, () => {
        ctx.work.heardStamp = ctx.work.stamp;
        ctx.work.heardScope = "arrangement";
      })));
    });
    wrap.append(ed, sc.el, heard);
    return wrap;
  }
  function echoBlock(block, ctx) {
    const s2 = st(ctx, block);
    if (!s2.creation) s2.creation = buildCreation({ tempo: block.tempo || 90, lanes: { hatC: [1, 5, 9, 13] }, levels: { hatC: 0.25 } }, { random: ctx.random, existingNames: [] });
    const target = buildCreation({ tempo: block.tempo || 90, melody: block.target, lanes: { hatC: [1, 5, 9, 13] }, levels: { hatC: 0.25 } }, { seed: `echo/${block.id}` });
    let hint = null;
    const doc = createDoc({ get: () => s2.creation, set: (c) => {
      s2.creation = c;
      s2.stamp = (s2.stamp || 0) + 1;
      hint = null;
    } });
    const wrap = h("div", { class: "block echo" });
    const tr = transport({ label: `${block.label}: play mine`, getCreation: () => s2.creation, getPatternId: () => s2.creation.main, editStamp: doc.stamp });
    const grid = melodyGrid({ getCreation: () => s2.creation, apply: doc.apply, getPatternId: () => s2.creation.main, stepTicks: EIGHTH, transportId: tr._id, hint: () => hint, label: block.label });
    const fb = h("p", { class: "feedback", "aria-live": "polite" });
    const targetCells2 = stepsToCells(block.target.map((x) => x[0]), block.target.map((x) => x[1]));
    const update2 = () => {
      const cmp = compareCells(targetCells2, laneCells(getPattern(s2.creation, s2.creation.main), "melody", EIGHTH, { pitched: true }));
      s2.exact = cmp.exact;
      fb.textContent = feedbackText(cmp, { pitched: true });
      fb.classList.toggle("ok", cmp.exact);
      grid.refresh();
      ctx.changed();
    };
    doc.onChange(update2);
    const hintBtn = button("Hint (free)", () => {
      const hnt = hintFor(targetCells2, laneCells(getPattern(s2.creation, s2.creation.main), "melody", EIGHTH, { pitched: true }));
      if (!hnt) return;
      const [stepStr, midiStr] = hnt.cell.split(":");
      hint = { step: Number(stepStr), midi: Number(midiStr) };
      fb.textContent = hnt.kind === "missing" ? `Hint: a note is missing at step ${stepStr} (${midiName(Number(midiStr))}). It\u2019s highlighted.` : `Hint: the highlighted note at step ${stepStr} isn\u2019t in the phrase.`;
      grid.refresh();
    }, { class: "btn small", key: `hint-${block.id}` });
    wrap.append(
      h("h3", null, block.label),
      h(
        "div",
        { class: "toolbar" },
        exampleButton({ label: `Hear ${block.label}`, getCreation: () => target, loops: 2, key: `target-${block.id}` }),
        tr,
        hintBtn,
        button("Undo", () => doc.undo(), { class: "btn small", key: `undo-${block.id}` })
      ),
      grid,
      fb
    );
    update2();
    return wrap;
  }
  function keepBlock(block, ctx) {
    const s2 = st(ctx, block);
    const wrap = h("div", { class: "block keep" });
    function render() {
      const src = keepSource(block, ctx.work);
      const r = runCheck(block.check, src);
      const d = src ? describeCreation(src) : null;
      fill(
        wrap,
        h("h3", null, "Keep it"),
        d ? h("p", { class: "small" }, `${d.bars} bar${d.bars === 1 ? "" : "s"}${d.sections ? ` in ${d.sections} section${d.sections === 1 ? "" : "s"}` : ""}; parts: ${d.tracks.length ? d.tracks.join(", ") : "none yet"}.`) : null,
        r.ok ? null : h("p", { class: "note warn small" }, r.message),
        h("button", {
          type: "button",
          class: ["btn", s2.keep ? "active" : "primary"],
          key: `keep-${block.id}`,
          "aria-pressed": s2.keep ? "true" : "false",
          "data-action": "keep",
          on: { click: () => {
            s2.keep = !s2.keep;
            render();
            ctx.changed();
          } }
        }, s2.keep ? `\u2713 ${block.label}` : block.label),
        h("p", { class: "small muted" }, s2.keep ? ctx.replay ? "It will replace your earlier kept version only if you choose Keep New at the end of this replay." : "It goes into your library when you finish this step. The save status at the top tells you when it is stored on this device." : "Tap to keep it. It gets a generated name.")
      );
    }
    ctx.onChange(render);
    render();
    return wrap;
  }
  function noteBlock(block) {
    return h("p", { class: "block note" }, block.text);
  }
  function renderBlock(block, ctx) {
    switch (block.type) {
      case "text":
        return textBlock(block);
      case "mentor":
        return mentorBlock(block);
      case "card":
      case "example":
        return exampleBlock(block, ctx);
      case "quiz":
        return quizBlock(block, ctx);
      case "keys":
        return keysBlock(block, ctx);
      case "triads":
        return triadsBlock(block, ctx);
      case "grid":
        return gridBlock(block, ctx);
      case "melody":
        return melodyBlock(block, ctx);
      case "chords":
        return chordsBlock(block, ctx);
      case "arrange":
      case "editor":
      case "song":
        return editorBlock(block, ctx);
      case "echo":
        return echoBlock(block, ctx);
      case "groove":
        return grooveBlock(block, ctx, st(ctx, block));
      case "deck":
        return deckBlock(block, ctx, st(ctx, block));
      case "kicklab":
        return kicklabBlock(block, ctx, st(ctx, block));
      case "soundcheck":
        return soundcheckBlock(block, ctx, st(ctx, block));
      case "perform":
        return performBlock(block, ctx, st(ctx, block));
      case "keep":
        return keepBlock(block, ctx);
      case "note":
        return noteBlock(block);
      case "bow":
        return bowBlock(block, ctx);
      default:
        return h("p", null, `Unknown block ${block.type}`);
    }
  }
  function blockSpeech(block) {
    if (block.type === "text") return block.claim ? CLAIMS[block.claim].text : block.text;
    if (block.type === "mentor") return `${MENTORS[block.mentor].name}, a fictional mentor, says: ${block.text}`;
    if (block.type === "card") return `Sound card. ${block.title}. ${block.text}`;
    if (block.type === "quiz") return `Question: ${block.prompt} Options: ${block.options.map((o) => o.label).join(", ")}.`;
    if (block.type === "note") return block.text;
    return "";
  }

  // js/ui/views/lesson.js
  init_curriculum();

  // js/core/completion.js
  init_workspace();
  init_model();
  function saveKept(ws, src, existingId, origin, random) {
    const existing = existingId ? getCreation(ws, existingId) : null;
    if (existing) {
      const updated = { ...clone(src), id: existing.id, name: existing.name, origin: existing.origin, revision: Math.min(1e9, existing.revision + 1) };
      return { ws: putCreation(ws, updated), id: existing.id };
    }
    const fresh = asNewCreation(src, { random, existingNames: allNames(ws), origin });
    return { ws: putCreation(ws, fresh), id: fresh.id };
  }
  function applyCompletion(ws, step, work, { random } = {}) {
    let next = ws;
    const isStop = step.ref.startsWith("stop/");
    const prevRecord = isStop ? null : getStepRecord(next, step.ref);
    let stepCreation = prevRecord ? prevRecord.creation : void 0;
    let stars = prevRecord && prevRecord.stars ? { ...prevRecord.stars } : null;
    const stopPatches = {};
    const patchStop = (id, p) => {
      stopPatches[id] = stopPatches[id] || { phases: {}, stars: {} };
      Object.assign(stopPatches[id].phases, p.phases || {});
      Object.assign(stopPatches[id].stars, p.stars || {});
      if (p.creation) stopPatches[id].creation = p.creation;
    };
    for (const block of step.blocks) {
      const st2 = work.b && work.b[block.id] || {};
      if (block.stopPhase && block.type !== "keep") {
        const [sid, phase] = block.stopPhase.split(":");
        patchStop(sid, { phases: { [phase]: true } });
      }
      if (block.type === "groove") {
        const gStars = { part: !!st2.partStar, full: !!st2.full, variation: !!(st2.varied && st2.variationHeard) };
        if (block.stop === "bronx") {
          stars = { part: !!(stars && stars.part || gStars.part), full: !!(stars && stars.full || gStars.full), variation: !!(stars && stars.variation || gStars.variation) };
        } else if (block.stop) {
          patchStop(block.stop, { stars: gStars });
        }
        if (block.variationPhase && gStars.variation) {
          const [sid, phase] = block.variationPhase.split(":");
          patchStop(sid, { phases: { [phase]: true } });
        }
        if (block.toDraft && st2.creation) next = putDraft(next, step.lesson, st2.creation);
      }
      if (block.type === "keep" && st2.keep) {
        const src = keepSource(block, work);
        if (block.stopPhase) {
          const [sid, phase] = block.stopPhase.split(":");
          const prev = getStopRecord(next, sid);
          const r = saveKept(next, src, prev && prev.creation, { kind: "lesson", step: `stop/${sid}` }, random);
          next = r.ws;
          patchStop(sid, { phases: { [phase]: true }, creation: r.id });
        } else {
          const r = saveKept(next, src, stepCreation, { kind: "lesson", step: step.ref }, random);
          next = r.ws;
          stepCreation = r.id;
        }
      }
      if (block.type === "soundcheck" && st2.creation) {
        let song = st2.creation;
        if (st2.sourceId) {
          const lib = getCreation(next, st2.sourceId);
          if (lib && JSON.stringify(lib) !== JSON.stringify(song)) {
            song = { ...clone(song), id: lib.id, name: lib.name, origin: lib.origin, revision: Math.min(1e9, lib.revision + 1) };
            next = putCreation(next, song);
          }
        }
        next = putDraft(next, step.lesson, song);
      }
    }
    if (step.work && step.work.toDraft && work.creation) next = putDraft(next, step.lesson, work.creation);
    for (const [sid, p] of Object.entries(stopPatches)) next = mergeStop(next, sid, p);
    if (!isStop) {
      const record = { ref: step.ref, done: true, assisted: !!work.help };
      if (work.help) record.help = work.help;
      if (stepCreation && getCreation(next, stepCreation)) record.creation = stepCreation;
      if (stars) record.stars = stars;
      next = putStepRecord(next, record);
    }
    return next;
  }

  // js/ui/views/lesson.js
  init_workspace();

  // js/ui/views/util.js
  init_app();
  init_workspace();
  init_model();
  var allNamesSafe = () => app.ws ? allNames(app.ws) : [];

  // js/ui/views/lesson.js
  init_ids();
  init_engine();
  function initWork(step, replay) {
    let creation = null;
    if (step.work) {
      const ctx = { random: defaultRandom, names: allNamesSafe() };
      if (step.work.from === "draft") {
        const d = getDraft(app.ws, step.lesson);
        creation = d ? clone(d) : step.work.start ? step.work.start(ctx) : null;
      } else creation = step.work.start(ctx);
    }
    return newWork(creation);
  }
  function runStep(ref, main, { onDone } = {}) {
    const step = stepDef(ref);
    const isStop = ref.startsWith("stop/");
    const replay = isStop ? stopStatus(app.ws, step.stopId).phases.keep : isStepDone(app.ws, ref);
    const work = initWork(step, replay);
    const subs = /* @__PURE__ */ new Set();
    const ctx = {
      step,
      work,
      replay,
      random: defaultRandom,
      ws: () => app.ws,
      settings: () => app.ws.settings,
      changed() {
        for (const fn of subs) {
          try {
            fn();
          } catch (e) {
            console.error(e);
          }
        }
      },
      onChange(fn) {
        subs.add(fn);
      }
    };
    const autosaveDraft = !replay && step.work && step.work.from === "draft" && !isStop;
    ctx.doc = createDoc({
      get: () => work.creation,
      set: (c) => {
        work.creation = c;
        work.stamp++;
        if (autosaveDraft) update((ws) => putDraft(ws, step.lesson, c));
      }
    });
    ctx.doc.onChange(() => ctx.changed());
    const lesson = isStop ? null : lessonOf(step.lesson);
    const idx = isStop ? 0 : stepIndex(ref);
    const gateMsg = h("div", { class: "gate-message", role: "alert", tabindex: "-1", hidden: true });
    const blocksEl = h("div", { class: "blocks" });
    const blockEls = /* @__PURE__ */ new Map();
    for (const block of step.blocks) {
      const el = renderBlock(block, ctx);
      el.dataset.blockId = block.id;
      blockEls.set(block.id, el);
      blocksEl.append(el);
    }
    const speakBtn = speechSupported() ? button("Read aloud", () => {
      if (isSpeaking()) {
        cancelSpeech();
        return;
      }
      engine.stop();
      speak([step.title, ...step.blocks.map(blockSpeech).filter(Boolean)], { rate: app.ws.settings.readRate });
    }, { class: "btn small", key: "speak", "data-action": "read-aloud" }) : null;
    if (speakBtn) track(onSpeechChange((on) => {
      speakBtn.textContent = on ? "Stop reading" : "Read aloud";
    }));
    const continueBtn = button(isStop ? "Finish this stop" : nextStepRef(ref) ? "Continue" : "Finish lesson", () => attempt(), { class: "btn primary big", "data-action": "continue", key: "continue" });
    async function attempt() {
      const r = evaluateStep(step, work);
      if (!r.ok) {
        gateMsg.hidden = false;
        gateMsg.textContent = r.message;
        for (const el of blockEls.values()) el.classList.remove("needs-attention");
        const target = blockEls.get(r.blockId);
        if (target) target.classList.add("needs-attention");
        gateMsg.focus();
        return;
      }
      gateMsg.hidden = true;
      for (const el of blockEls.values()) el.classList.remove("needs-attention");
      let keepNew = true;
      if (replay) {
        keepNew = await new Promise((resolve2) => {
          let choice = null;
          openDialog({
            title: "Keep which version?",
            body: h("p", null, "You replayed this step. Keep your new work, or keep what you had before? Keep Earlier leaves your saved progress and creations exactly as they were."),
            actions: (close) => [
              button("Keep Earlier", () => {
                choice = false;
                close("earlier");
              }, { class: "btn", "data-choice": "earlier" }),
              button("Keep New", () => {
                choice = true;
                close("new");
              }, { class: "btn primary", "data-choice": "new" })
            ],
            onClose: () => resolve2(choice)
          });
        });
        if (keepNew === null) {
          continueBtn.focus();
          return;
        }
      }
      if (keepNew) update((ws) => applyCompletion(ws, step, work, { random: defaultRandom }));
      engine.stop();
      announce(replay ? keepNew ? "Kept your new version." : "Kept your earlier version." : "Step complete.");
      if (keepNew) toast(isStop ? "Stop complete! \u2605" : replay ? "Kept your new version." : `Step complete: ${step.title} \u2713`);
      if (onDone) onDone();
      const next = isStop ? null : nextStepRef(ref);
      location.hash = next && canEnterStep(app.ws, next).ok ? `#/lesson/${next}` : isStop ? "#/map" : `#/lesson/${step.lesson}?done=1`;
    }
    const header = h(
      "header",
      { class: "step-head" },
      h(
        "nav",
        { class: "crumbs", "aria-label": "Breadcrumb" },
        h("a", { href: "#/map" }, "Map"),
        " \u203A ",
        isStop ? h("span", null, "Stops") : h("a", { href: `#/lesson/${step.lesson}` }, lesson.title),
        isStop ? null : h("span", null, ` \u203A Step ${idx + 1} of ${lesson.steps.length}`)
      ),
      isStop ? null : h(
        "ol",
        { class: "step-dots", "aria-label": `Lesson progress: step ${idx + 1} of ${lesson.steps.length}` },
        lesson.steps.map((sid, i) => {
          const done = isStepDone(app.ws, `${step.lesson}/${sid}`);
          return h("li", { class: ["dot", done ? "done" : "", i === idx ? "here" : ""], "aria-hidden": "true" }, done ? "\u2713" : String(i + 1));
        })
      ),
      h("div", { class: "step-title" }, h("span", { class: "lesson-icon small", "aria-hidden": "true" }, icon2(isStop ? step.stopId : step.lesson, 30)), h("h1", { tabindex: "-1" }, step.title)),
      h(
        "div",
        { class: "row" },
        speakBtn,
        step.stop ? h("span", { class: "badge stop" }, `Part of the ${{ bronx: "Bronx, 1973", havana: "Havana: clave", chicago: "Chicago house" }[step.stop.id]} stop \xB7 ${step.stop.phase}`) : null
      ),
      replay ? h("p", { class: "note" }, "Replay mode: you are working on a temporary copy. When you finish, you choose Keep New or Keep Earlier \u2014 nothing changes until then.") : null
    );
    main.append(h("article", { class: "step" }, header, blocksEl, h(
      "div",
      { class: "step-foot" },
      gateMsg,
      continueBtn,
      h("p", { class: "small muted" }, "Continue checks your work each time you press it. Finishing a step and saving it are separate: the save status at the top shows whether it is stored on this device.")
    )));
  }
  function lessonOverview(lessonId, main, { justFinished } = {}) {
    const lesson = lessonOf(lessonId);
    const lock = lessonLock(app.ws, lessonId);
    const prog = lessonProgress(app.ws, lessonId);
    const next = furthestStep(app.ws, lessonId);
    const list = h("ol", { class: "step-list" });
    lesson.steps.forEach((sid, i) => {
      const ref = `${lessonId}/${sid}`;
      const s2 = stepDef(ref);
      const can = canEnterStep(app.ws, ref);
      const rec = getStepRecord(app.ws, ref);
      list.append(h(
        "li",
        { class: rec && rec.done ? "done" : can.ok ? "open" : "locked" },
        can.ok ? h("a", { href: `#/lesson/${ref}` }, `${i + 1}. ${s2.title}`) : h("span", null, `${i + 1}. ${s2.title}`),
        rec && rec.done ? h("span", { class: "small" }, ` \u2713 done${rec.assisted ? ` (with ${rec.help === "timing" ? "timing help" : rec.help === "auto-performance" ? "assisted performance" : "visual help"})` : ""} \u2014 replay any time`) : can.ok ? h("span", { class: "small" }, " \u2190 next") : h("span", { class: "small muted" }, " (locked)")
      ));
    });
    main.append(h(
      "article",
      null,
      h("nav", { class: "crumbs", "aria-label": "Breadcrumb" }, h("a", { href: "#/map" }, "Map"), ` \u203A ${lesson.title}`),
      h("h1", { tabindex: "-1" }, lesson.title),
      justFinished && prog.complete ? h("p", { class: "note ok", role: "status" }, `${lesson.title} complete! ${lessonId === "block" ? "The Chicago house stop is open on the map." : ""}`) : null,
      lock.unlocked ? null : h("p", { class: "note warn" }, lock.reason),
      h("p", null, `${prog.done} of ${prog.total} steps done.`),
      list,
      lock.unlocked && !prog.complete ? h("a", { class: "btn primary", href: `#/lesson/${next}` }, prog.done ? "Continue" : "Start") : null,
      nextLessonLink(lessonId)
    ));
  }
  function nextLessonLink(lessonId) {
    const i = LESSONS.findIndex((l) => l.id === lessonId);
    const nxt = LESSONS[i + 1];
    if (!nxt || !lessonProgress(app.ws, lessonId).complete) return null;
    const lock = lessonLock(app.ws, nxt.id);
    return lock.unlocked ? h("p", null, h("a", { class: "btn", href: `#/lesson/${nxt.id}` }, `Next: ${nxt.title}`)) : h("p", { class: "small muted" }, lock.reason);
  }
  function stopOverview(stopId, main) {
    const st2 = stopStatus(app.ws, stopId);
    const phase = (name, ok, link) => h("li", { class: ok ? "done" : "" }, ok ? "\u2713 " : "\u25CB ", link ? h("a", { href: link }, name) : name);
    const star = (on, label) => h("span", { class: ["star", on ? "on" : ""] }, on ? "\u2605 " : "\u2606 ", label, " ");
    const stars = h("p", { class: "stars" }, star(st2.stars.part, "First layer"), star(st2.stars.full, "Full groove"), star(st2.stars.variation, "Variation"));
    let body;
    if (stopId === "bronx") {
      body = [
        h("p", null, "Block Party is the Bronx stop: finishing its steps fills in every phase below. Each phase links to its step."),
        h("ol", { class: "phases" }, phase("Hear \u2014 Welcome to the block party", st2.phases.hear, "#/lesson/block/start"), phase("Build \u2014 Backbeat Groove Match", st2.phases.build, "#/lesson/block/backbeat"), phase("Change \u2014 Make it yours", st2.phases.change, "#/lesson/block/variation"), phase("Keep \u2014 Keep your Block Party beat", st2.phases.keep, "#/lesson/block/soundtrack")),
        stars
      ];
    } else if (stopId === "havana") {
      const open = st2.unlocked;
      body = [
        h("p", null, "The Havana stop lives inside Rhythm Junction\u2019s Syncopation and Other groupings steps. Once that lesson is open, each phase links to its step; your progress is the same here and in the lesson."),
        open ? null : h("p", { class: "note warn" }, lessonLock(app.ws, "junction").reason),
        h("ol", { class: "phases" }, phase("Hear \u2014 clave Sound Card", st2.phases.hear, open ? "#/lesson/junction/sync" : null), phase("Build \u2014 clave Groove Match", st2.phases.build, open ? "#/lesson/junction/sync" : null), phase("Change \u2014 2-3, rumba and your variation", st2.phases.change, open ? "#/lesson/junction/beyond" : null), phase("Keep \u2014 keep your clave groove", st2.phases.keep, open ? "#/lesson/junction/beyond" : null)),
        stars
      ];
    } else {
      body = [
        h("p", null, "A practice stop that uses Block Party\u2019s pattern tools: four-on-the-floor kick, offbeat hats, a clap \u2014 then your own variation. It is part of finishing the game: the Rooftop Festival needs it."),
        chicagoUnlocked(app.ws) ? null : h("p", { class: "note warn" }, "Opens after Block Party\u2019s \u201CA and B\u201D step."),
        h("ol", { class: "phases" }, phase("Hear", st2.phases.hear), phase("Build", st2.phases.build), phase("Change", st2.phases.change), phase("Keep", st2.phases.keep)),
        stars,
        chicagoUnlocked(app.ws) ? h("a", { class: "btn primary", href: "#/stop/chicago/play" }, st2.phases.keep ? "Replay the Chicago stop" : "Start the Chicago stop") : null
      ];
    }
    main.append(h(
      "article",
      null,
      h("nav", { class: "crumbs", "aria-label": "Breadcrumb" }, h("a", { href: "#/map" }, "Map"), " \u203A Stops"),
      h("h1", { tabindex: "-1" }, { bronx: "Bronx, 1973", havana: "Havana: clave", chicago: "Chicago house" }[stopId]),
      ...body
    ));
  }

  // js/ui/views/create.js
  init_app();
  init_model();
  init_workspace();
  init_names();
  init_codes();
  init_ids();
  init_constants();
  init_limits();
  var ORIGIN_LABEL = { lesson: "from a lesson", free: "Free Create", remix: "remix", copy16: "16-step copy", import: "imported", example: "example" };
  function libraryDoc(id) {
    return createDoc({
      get: () => getCreation(app.ws, id),
      set: (c) => update((ws) => putCreation(ws, c))
    });
  }
  function creationTools(id, { here } = {}) {
    const c = () => getCreation(app.ws, id);
    return [
      button("Export WAV", () => openExportDialog(c), { class: "btn small", "data-action": "export" }),
      button("Share link", () => openShareDialog(c()), { class: "btn small", "data-action": "share-link" }),
      button("Remix as new copy", () => doRemix(c()), { class: "btn small", "data-action": "remix" }),
      here !== "beat" ? h("a", { class: "btn small", href: `#/beat/${id}` }, "16-step view") : null,
      here !== "studio" ? h("a", { class: "btn small", href: `#/studio/${id}` }, "Full editor") : null
    ].filter(Boolean);
  }
  function doRemix(src) {
    const copy = remix(src, { random: defaultRandom, existingNames: allNames(app.ws) });
    update((ws) => putCreation(ws, copy));
    announce(`Remixed as ${renderName(copy.name)}.`);
    location.hash = beginnerViewStatus(copy).ok ? `#/beat/${copy.id}` : `#/studio/${copy.id}`;
  }
  function createHub(main) {
    const newBeat = () => {
      const c = newCreation({ random: defaultRandom, existingNames: allNames(app.ws), origin: { kind: "free" } });
      update((ws) => putCreation(ws, c));
      location.hash = `#/beat/${c.id}`;
    };
    const newSong = () => {
      let c = newCreation({ random: defaultRandom, existingNames: allNames(app.ws), origin: { kind: "free" } });
      c = addSection(c, { pattern: c.main, role: "verse", repeats: 2, random: defaultRandom }).creation;
      update((ws) => putCreation(ws, c));
      location.hash = `#/studio/${c.id}`;
    };
    const recent = app.ws.creations.slice(-6).reverse();
    main.append(h(
      "article",
      null,
      h("h1", { tabindex: "-1" }, "Free Create"),
      h("p", { class: "lede" }, "Open from the very start \u2014 no lessons required. Lessons are there if you want guidance."),
      h(
        "div",
        { class: "row" },
        button("New beat (16 steps)", newBeat, { class: "btn primary big", "data-action": "new-beat" }),
        button("New song (full editor)", newSong, { class: "btn big", "data-action": "new-song" })
      ),
      h("p", { class: "small" }, "Want a guide? ", h("a", { href: "#/lesson/block" }, "Block Party"), " teaches the beat grid; ", h("a", { href: "#/lesson/studio" }, "Studio Time"), " teaches songs."),
      recent.length ? h("section", null, h("h2", null, "Recent"), libraryList(recent)) : h("p", { class: "muted" }, "Your creations will appear here."),
      h("p", null, h("a", { href: "#/library" }, "See the whole library"))
    ));
  }
  function libraryList(list) {
    return h("ul", { class: "library" }, list.map((c) => {
      const d = describeCreation(c);
      return h(
        "li",
        { class: "lib-item", "data-creation": c.id },
        thumb(c),
        h(
          "div",
          { class: "lib-text" },
          h("h3", null, renderName(c.name)),
          h("p", { class: "small muted" }, `${d.bars} bar${d.bars === 1 ? "" : "s"} \xB7 ${d.patterns} pattern${d.patterns === 1 ? "" : "s"}${d.sections ? ` \xB7 ${d.sections} sections` : ""} \xB7 ${c.tempo} BPM \xB7 ${ORIGIN_LABEL[c.origin.kind] || c.origin.kind}`)
        ),
        h(
          "div",
          { class: "row small-gap" },
          h("a", { class: "btn small", href: `#/listen/${c.id}` }, "Listen"),
          h("a", { class: "btn small", href: beginnerViewStatus(c).ok ? `#/beat/${c.id}` : `#/studio/${c.id}` }, "Edit"),
          c.ext && c.ext.studio ? pageLink(`studio.html#/song/${c.id}`, "Open in the Studio", { class: "btn small", "data-open-studio": c.id }) : null,
          button("Remix", () => doRemix(c), { class: "btn small" }),
          button("Export WAV", () => openExportDialog(() => getCreation(app.ws, c.id)), { class: "btn small" }),
          button("Share", () => openShareDialog(c), { class: "btn small" }),
          button("Delete", async () => {
            const ok = await confirmDialog({ title: `Delete \u201C${renderName(c.name)}\u201D?`, body: "This removes it from your library. If a lesson step kept it, the step stays complete. This cannot be undone unless you have exported it.", confirmLabel: "Delete", danger: true });
            if (ok) {
              update((ws) => deleteCreation(ws, c.id));
              announce("Deleted.");
              location.hash = "#/library?r=" + Date.now();
            }
          }, { class: "btn small danger", "data-action": "delete" })
        )
      );
    }));
  }
  function libraryView(main) {
    const list = app.ws.creations.slice().reverse();
    main.append(h(
      "article",
      null,
      h("h1", { tabindex: "-1" }, "My library"),
      h("p", { class: "small muted" }, `${list.length} creation${list.length === 1 ? "" : "s"}. There is no limit on how many you keep; only this browser\u2019s storage space limits it. Export important work as a backup.`),
      list.length ? libraryList(list) : h("p", null, "Nothing here yet. ", h("a", { href: "#/create" }, "Make something"), ".")
    ));
  }
  function notFound(main, what = "That creation") {
    main.append(h("article", null, h("h1", { tabindex: "-1" }, "Not found"), h("p", null, `${what} is not in your library.`), h("a", { href: "#/library" }, "Go to the library")));
  }
  function beatView(id, main) {
    const c = getCreation(app.ws, id);
    if (!c) return notFound(main);
    const status = beginnerViewStatus(c);
    const head = h(
      "header",
      null,
      h("nav", { class: "crumbs", "aria-label": "Breadcrumb" }, h("a", { href: "#/create" }, "Free Create"), " \u203A 16-step view"),
      h("h1", { tabindex: "-1" }, renderName(c.name)),
      h("div", { class: "row" }, ...creationTools(id, { here: "beat" }))
    );
    if (!status.ok) {
      const lanes = [...DRUM_TRACKS.map((t) => ({ track: t, kind: "drum", editable: false })), { track: "bass", kind: "bass", editable: false }];
      main.append(h(
        "article",
        null,
        head,
        h(
          "div",
          { class: "note warn", role: "status" },
          h("p", null, "This creation has more than the 16-step view can show, so it opens read-only here. Nothing has been changed:"),
          h("ul", null, status.reasons.map((r) => h("li", null, r))),
          h(
            "div",
            { class: "row" },
            button("Make a 16-step copy", () => copy16(c), { class: "btn primary", "data-action": "copy16" }),
            h("a", { class: "btn", href: `#/studio/${id}` }, "Open the full editor")
          )
        ),
        h("p", { class: "small muted" }, "Preview of the main pattern\u2019s first bar (read-only):"),
        stepGrid({ getCreation: () => getCreation(app.ws, id), apply: () => false, getPatternId: () => getCreation(app.ws, id).main, lanes, stepTicks: SIXTEENTH, percSelect: false })
      ));
      return;
    }
    const doc = libraryDoc(id);
    main.append(h("article", null, head, beatEditor({ doc, crowd: true })));
  }
  async function copy16(c) {
    const { copy, omitted } = make16StepCopy(c, { random: defaultRandom, existingNames: allNames(app.ws) });
    const ok = await confirmDialog({
      title: "Make a 16-step copy?",
      body: h(
        "div",
        null,
        h("p", null, `This makes a NEW creation called \u201C${renderName(copy.name)}\u201D from the first bar of the main pattern. \u201C${renderName(c.name)}\u201D stays exactly as it is.`),
        omitted.length ? h("div", null, h("p", null, "The copy leaves out:"), h("ul", null, omitted.map((o) => h("li", null, o)))) : h("p", null, "Nothing is left out.")
      ),
      confirmLabel: "Make the copy"
    });
    if (!ok) return;
    update((ws) => putCreation(ws, copy));
    location.hash = `#/beat/${copy.id}`;
  }
  function studioView(id, main) {
    const c = getCreation(app.ws, id);
    if (!c) return notFound(main);
    const doc = libraryDoc(id);
    main.append(h(
      "article",
      null,
      h("nav", { class: "crumbs", "aria-label": "Breadcrumb" }, h("a", { href: "#/create" }, "Free Create"), " \u203A Full editor"),
      h("h1", { tabindex: "-1" }, renderName(c.name)),
      h("div", { class: "row" }, ...creationTools(id, { here: "studio" })),
      fullEditor({ doc, random: defaultRandom })
    ));
  }
  function listenPanel(c, { shared }) {
    const d = describeCreation(c);
    return h(
      "div",
      { class: "listen" },
      h("p", null, `${d.bars} bar${d.bars === 1 ? "" : "s"} at ${c.tempo} BPM \xB7 parts: ${d.tracks.map((t) => TRACK_LABELS[t]).join(", ") || "none"}`),
      h(
        "div",
        { class: "row" },
        exampleButton({ label: c.sections.length ? "Play the song" : "Play the loop", getCreation: () => c, scope: c.sections.length ? "arrangement" : "pattern", loops: c.sections.length ? 1 : 4, key: "listen-play" }),
        shared ? null : h("a", { class: "btn", href: beginnerViewStatus(c).ok ? `#/beat/${c.id}` : `#/studio/${c.id}` }, "Edit")
      )
    );
  }
  function listenView(id, main) {
    const c = getCreation(app.ws, id);
    if (!c) return notFound(main);
    main.append(h(
      "article",
      null,
      h("nav", { class: "crumbs", "aria-label": "Breadcrumb" }, h("a", { href: "#/library" }, "Library"), " \u203A Listen"),
      h("h1", { tabindex: "-1" }, renderName(c.name)),
      listenPanel(c, { shared: false }),
      h("div", { class: "row" }, ...creationTools(id))
    ));
  }
  function sharedView(code, main) {
    const r = decodeCode(code, { accept: ["C"] });
    if (!r.ok) {
      main.append(h(
        "article",
        null,
        h("h1", { tabindex: "-1" }, "Shared creation"),
        h("p", { class: "note warn", role: "alert" }, r.message),
        h("label", { class: "block" }, "The link\u2019s code (unchanged):", h("textarea", { readonly: true, rows: "3", class: "code", value: code })),
        h("a", { class: "btn", href: "#/map" }, "Go to the map")
      ));
      return;
    }
    const c = r.data;
    main.append(h(
      "article",
      null,
      h("h1", { tabindex: "-1" }, `Shared: ${renderName(c.name)}`),
      h("p", { class: "small muted" }, "Listening to a shared link saves nothing. Remix adds your own copy to your library with a new identity; it never overwrites your creations, progress or settings."),
      listenPanel(c, { shared: true }),
      h(
        "div",
        { class: "row" },
        button("Remix into my library", () => {
          const copy = remix(c, { random: defaultRandom, existingNames: allNames(app.ws) });
          update((ws) => putCreation(ws, copy));
          announce(`Added ${renderName(copy.name)} to your library.`);
          location.hash = beginnerViewStatus(copy).ok ? `#/beat/${copy.id}` : `#/studio/${copy.id}`;
        }, { class: "btn primary", "data-action": "remix-shared" }),
        h("a", { class: "btn", href: "#/" }, "Close")
      )
    ));
  }
  function thumb(c) {
    const p = c.patterns.find((x) => x.id === c.main);
    const rows = ["kick", "snare", "clap", "hatC", "hatO", "perc", "bass"];
    const colors = { kick: "#ff8a3d", snare: "#ff6fae", clap: "#ffd166", hatC: "#4fd1c5", hatO: "#67b7ff", perc: "#a7e35a", bass: "#b48cff" };
    const bt = p.meter.num * (4 / p.meter.den) * 96;
    const steps2 = Math.max(1, Math.round(bt / 24));
    const cells3 = [];
    rows.forEach((t, r) => {
      for (const e of p.events) {
        if (e.track !== t || e.on >= bt) continue;
        cells3.push(s("rect", { x: e.on / 24 * (64 / steps2) + 0.5, y: r * 6 + 1, width: Math.max(2, 64 / steps2 - 1), height: 4.5, rx: 1, fill: colors[t] }));
      }
    });
    return svg("0 0 64 44", [s("rect", { x: 0, y: 0, width: 64, height: 44, rx: 6, fill: "#262040" }), ...cells3], { width: 64, height: 44, class: "lib-thumb" });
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
  function backupDue(ws, now) {
    const c = backupCounts(ws);
    const b = backupExt(ws);
    if (!b) return c.lessons >= BACKUP_AFTER.lessons || c.creations >= BACKUP_AFTER.creations;
    if (c.lessons - backupNum(b.lessons) >= BACKUP_AFTER.lessons || c.creations - backupNum(b.creations) >= BACKUP_AFTER.creations) return true;
    const at = backupNum(b.at);
    const changed = c.steps !== backupNum(b.steps) || c.creations !== backupNum(b.creations);
    return changed && at > 0 && now - at >= BACKUP_AFTER.days * BACKUP_DAY_MS;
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
  var BACKUP_NOTE = "Keep a backup of your work: browsers can clear saved games. Download your workspace file and keep it somewhere safe. You can load it again on the Save codes page.";
  function installBackupNudge() {
    let shown = false;
    const close = (el) => {
      if (el.contains(document.activeElement)) document.querySelector("main h1")?.focus();
      el.remove();
    };
    const check = () => {
      if (shown || app.mode !== "writer" || app.hold || inRecovery() || !app.ws) return;
      if (!backupDue(app.ws, Date.now())) return;
      shown = true;
      const el = h(
        "aside",
        { class: ["note", "tip", "backup-note"], role: "status", "data-backup-nudge": "" },
        h("p", null, BACKUP_NOTE),
        h(
          "div",
          { class: "row" },
          button("Download my workspace file", () => {
            downloadWorkspace("backup");
            close(el);
          }, { class: "btn small primary", "data-action": "backup-nudge-download" }),
          button("Not now", () => {
            markBackup("dismiss");
            close(el);
          }, { class: "btn small", "data-action": "backup-nudge-dismiss" })
        )
      );
      const main = document.querySelector("main");
      if (main) main.before(el);
      else document.body.append(el);
    };
    onChange((kind) => {
      if (kind === "ws" || kind === "mode" || kind === "save") queueMicrotask(check);
    });
    check();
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
    const preview = h("div", { class: "import-preview", "aria-live": "polite" });
    const status = h("p", { class: "small", role: "status" });
    function showPreview() {
      const text = input.value;
      const r = decodeCode(text);
      if (!r.ok) {
        preview.replaceChildren(h("p", { class: "note warn", role: "alert", "data-import-error": r.code }, r.message), h("p", { class: "small muted" }, "Nothing was changed. Your pasted text is still in the box."));
        return;
      }
      if (r.type === "C") {
        const c = r.data;
        preview.replaceChildren(h(
          "div",
          { class: "note" },
          h("p", null, `This is one creation: \u201C${renderName(c.name)}\u201D. Adding it creates a new copy in your library with its own identity. Nothing else changes.`),
          button("Add to my library", () => {
            const copy = remix(c, { random: defaultRandom, existingNames: allNames(app.ws) });
            copy.origin = { kind: "import" };
            update((ws) => ({ ...ws, creations: [...ws.creations, copy] }));
            preview.replaceChildren(h("p", { class: "note ok" }, `Added \u201C${renderName(copy.name)}\u201D.`));
            input.value = "";
          }, { class: "btn primary", "data-action": "import-add-one" })
        ));
        return;
      }
      const incoming = r.data;
      const pv = replacementPreview(app.ws, incoming);
      preview.replaceChildren(h(
        "div",
        { class: "note" },
        h("p", null, `This workspace code has ${incoming.creations.length} creation${incoming.creations.length === 1 ? "" : "s"} and ${pv.progress.doneAfter} completed step${pv.progress.doneAfter === 1 ? "" : "s"}. Choose what to do:`),
        h("h3", null, "Option 1: add its creations"),
        h("p", { class: "small" }, "Copies its creations into your library. Creations with the same internal identity get new identities (references between them are updated). Your progress and settings stay as they are."),
        button(`Add ${incoming.creations.length} creation${incoming.creations.length === 1 ? "" : "s"}`, () => {
          const res = addCreationsFrom(app.ws, incoming.creations, defaultRandom);
          update(() => res.workspace, { reward: false });
          preview.replaceChildren(h("p", { class: "note ok" }, `Added ${res.added.length} creation${res.added.length === 1 ? "" : "s"}${res.remapped ? ` (${res.remapped} given new identities)` : ""}.`));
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
          preview.replaceChildren(h("p", { class: "note ok" }, "Workspace replaced."));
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
        preview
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

  // js/ui/views/match.js
  init_app();
  init_build();
  init_model();
  init_constants();
  init_match();
  var matchExt = (ws) => ws.ext && ws.ext.match && typeof ws.ext.match === "object" ? ws.ext.match : {};
  var bestOf = (ws) => cleanBest(matchExt(ws).best);
  var starText = (n) => "\u2605".repeat(n) + "\u2606".repeat(3 - n);
  var starWords = (n) => `${n} of 3 stars`;
  var starsImg = (n) => h("span", { role: "img", "aria-label": starWords(n) }, starText(n));
  var hintedByRound = /* @__PURE__ */ new Map();
  function matchListView(main) {
    const best = bestOf(app.ws);
    main.append(h(
      "article",
      { class: "match" },
      h(
        "header",
        null,
        h("h1", { tabindex: "-1" }, "Groove Match"),
        h("p", { class: "lede" }, "Listen to a groove, then rebuild it on the grid by ear. An exact match earns 3 stars. Every round can be tried again as often as you like."),
        h("p", { "data-match-total": "" }, `Stars: ${totalStars(best)} of ${MATCH_ROUNDS.length * 3}`)
      ),
      ...MATCH_LEVELS.map((l) => h(
        "section",
        { class: "match-level", "aria-label": l.title },
        h("h2", null, l.title),
        h("ol", { class: "match-rounds" }, l.rounds.map((r) => {
          const open = roundOpen(r.id, best);
          const n = best[r.id] || 0;
          return h("li", null, open ? h("a", { class: "btn", href: `#/match/${r.id}`, "data-round": r.id }, `${r.title} \xB7 `, starsImg(n)) : h("span", { class: "btn locked", "data-round": r.id, "data-locked": "" }, `${r.title} \xB7 Locked `, h("span", { "aria-hidden": "true" }, "\u{1F512}")));
        }))
      )),
      h("p", { class: "small muted" }, "Earn at least one star in a round to open the next. Groove Match never changes your saved beats or your lessons."),
      h("nav", { class: "machine-links", "aria-label": "More" }, h("a", { class: "btn", href: "#/" }, "Back to the beat machine"))
    ));
  }
  function matchRoundView(id, main) {
    const round = roundById(id);
    const tracks = roundLanes(round);
    const target = buildCreation({ tempo: round.tempo, sounds: round.sounds || {}, lanes: round.lanes }, { seed: `match/${round.id}` });
    let mine = buildCreation({ tempo: round.tempo, sounds: round.sounds || {} }, { seed: `match/${round.id}/mine` });
    let stamp = 0;
    let heard = false;
    if (!hintedByRound.has(round.id)) hintedByRound.set(round.id, /* @__PURE__ */ new Set());
    const hinted = hintedByRound.get(round.id);
    const doc = createDoc({ get: () => mine, set: (c) => {
      mine = c;
      stamp++;
    } });
    const fb = h("div", { class: "feedback", "aria-live": "polite", "data-match-feedback": "" });
    const result = h("p", { class: "stars", "data-match-stars": "" });
    const checkBtn = button("Check my groove", check, { class: "btn primary", "data-action": "match-check", disabled: true });
    const heardNote = h("p", { class: "small muted", "data-match-heard": "no" }, "Hear the target to the end first, then check.");
    const targetBtn = exampleButton({
      label: "Hear the target",
      getCreation: () => target,
      loops: 2,
      key: `match-${id}`,
      onHeard: () => {
        if (heard) return;
        heard = true;
        checkBtn.disabled = false;
        heardNote.dataset.matchHeard = "yes";
        heardNote.textContent = "Now rebuild it. Play yours to compare, then check.";
      }
    });
    const tr = transport({ label: "Play my groove", getCreation: () => mine, getPatternId: () => mine.main, editStamp: () => stamp });
    const wrap = h("article", { class: "match" });
    wrap.addEventListener("audiofail", () => {
      if (!wrap.querySelector("[data-match-nosound]")) heardNote.after(h("div", { "data-match-nosound": "" }, audioProblemNote(null), h("p", { class: "small" }, "Groove Match needs sound, so stars can only be earned once the target plays.")));
    });
    const grid = stepGrid({
      getCreation: () => mine,
      apply: doc.apply,
      getPatternId: () => mine.main,
      lanes: tracks.map((t) => ({ track: t, kind: "drum" })),
      stepTicks: SIXTEENTH,
      transportId: tr._id,
      percSelect: false
    });
    doc.onChange(() => {
      grid.refresh();
      result.textContent = "";
    });
    const hintRow = h("div", { class: "row small-gap", role: "group", "aria-label": "Hints: each shows one lane" });
    function renderHints() {
      fill(
        hintRow,
        h("span", { class: "small" }, "Stuck? Show one lane (costs a star):"),
        ...tracks.map((t) => button(hinted.has(t) ? `Show ${TRACK_LABELS[t]} again` : `Show ${TRACK_LABELS[t]}`, () => reveal(t), { class: "btn tiny", "data-hint": t, "data-hinted": hinted.has(t) ? "yes" : "no" }))
      );
    }
    function reveal(t) {
      hinted.add(t);
      const steps2 = round.lanes[t];
      doc.apply((c) => withPattern(c, c.main, (p) => ({
        ...p,
        events: [...p.events.filter((e) => e.track !== t), ...steps2.map((s2) => ({ track: t, on: (s2 - 1) * SIXTEENTH, gate: SIXTEENTH, vel: 100 }))]
      })));
      renderHints();
      hintRow.querySelector(`[data-hint="${t}"]`)?.focus();
      announce(`${TRACK_LABELS[t]} lane shown.`);
    }
    function check() {
      if (!heard) return;
      const cmp = compareRound(round, getPattern(mine, mine.main));
      const stars = starsFor(cmp, hinted.size);
      fill(fb, ...cmp.lanes.map((l) => h(
        "p",
        { "data-lane-feedback": l.track },
        !l.missing && !l.extra ? `\u2713 ${TRACK_LABELS[l.track]}: all ${l.of} in place.` : `${TRACK_LABELS[l.track]}: ${l.inPlace} of ${l.of} in place${l.missing ? `, ${l.missing} missing` : ""}${l.extra ? `, ${l.extra} extra` : ""}.`
      )));
      result.textContent = cmp.exact ? `Exact match! ${starText(stars)}` : stars ? `Close! ${starText(stars)} (${Math.round(cmp.accuracy * 100)}% match). Fix the lanes above for more stars.` : `${Math.round(cmp.accuracy * 100)}% match. Listen again and try.`;
      const before = bestOf(app.ws)[round.id] || 0;
      if (stars > before) {
        update((ws) => ({ ...ws, ext: { ...ws.ext || {}, match: { ...matchExt(ws), best: { ...bestOf(ws), [round.id]: stars } } } }));
        toast(`\u2605 ${round.title}: ${stars} star${stars === 1 ? "" : "s"}`);
      }
      announce(result.textContent.replace(starText(stars), starWords(stars)));
      renderNext();
    }
    const nextWrap = h("p");
    function renderNext() {
      const i = MATCH_ROUNDS.findIndex((r) => r.id === id);
      const next = MATCH_ROUNDS[i + 1];
      fill(nextWrap, next && roundOpen(next.id, bestOf(app.ws)) ? h("a", { class: "btn", href: `#/match/${next.id}`, "data-action": "match-next" }, `Next round: ${next.title}`) : null);
    }
    const best = bestOf(app.ws)[round.id] || 0;
    wrap.append(
      h(
        "header",
        null,
        h("nav", { class: "crumbs", "aria-label": "Breadcrumb" }, h("a", { href: "#/match" }, "Groove Match"), ` \u203A ${round.title}`),
        h("h1", { tabindex: "-1" }, `Groove Match: ${round.title}`),
        h("p", { class: "lede" }, `${round.tempo} BPM. Lanes in this groove: ${tracks.map((t) => TRACK_LABELS[t]).join(", ")}.`),
        h("p", { class: "small muted" }, best ? ["Your best: ", starsImg(best)] : "Not tried yet.")
      ),
      stage(),
      h("div", { class: "toolbar" }, targetBtn, h("span", { class: "small" }, "Yours:"), tr),
      heardNote,
      grid,
      hintRow,
      h(
        "div",
        { class: "toolbar" },
        checkBtn,
        button("\u21B6 Undo", () => doc.undo(), { class: "btn" }),
        // Lanes already shown stay counted for this visit, so Start over and Undo can't erase a hint.
        button("Start over", () => {
          if (doc.apply((c) => getPattern(c, c.main).events.length ? withPattern(c, c.main, (p) => ({ ...p, events: [] })) : c)) fill(fb);
        }, { class: "btn", "data-action": "match-reset" })
      ),
      fb,
      result,
      nextWrap
    );
    main.append(wrap);
    renderHints();
    renderNext();
  }

  // js/ui/views/dub.js
  init_app();
  init_dub();
  var riddim = dubCreation(fullPlan(), "dub/riddim");
  function claim(id) {
    const c = CLAIMS[id];
    return h(
      "div",
      { class: ["block", "text", `kind-${c.kind}`], "data-claim": id },
      h("span", { class: "badge" }, "Documented"),
      h("p", { class: "readable" }, c.text),
      c.note ? h("p", { class: "small muted readable" }, c.note) : null,
      claimSources([id])
    );
  }
  function dubView(main) {
    let plan = fullPlan();
    const rows = [...PARTS, ECHO];
    const board = h("table", { class: "dub-board", "data-dub-board": "" });
    const goals = h("ul", { class: "mix-results", "aria-live": "polite", "data-dub-goals": "" });
    const status = h("p", { class: "stars", "aria-live": "polite", "data-dub-status": dubDone(app.ws) ? "done" : "open" });
    function toggle(row, b) {
      plan = { ...plan, [row]: plan[row].map((v, i) => i === b ? !v : v) };
      render();
      const el = board.querySelector(`[data-cell="${row}-${b}"]`);
      if (el) el.focus();
    }
    function render() {
      fill(
        board,
        h("caption", { class: "small muted" }, "Each column is one bar. Lit = playing."),
        h("thead", null, h("tr", null, h("th", { scope: "col" }, "Part"), ...Array.from({ length: BARS }, (_, b) => h("th", { scope: "col" }, `Bar ${b + 1}`)))),
        h("tbody", null, rows.map((r) => h(
          "tr",
          null,
          h("th", { scope: "row" }, r.label),
          ...plan[r.id].map((on, b) => h("td", null, h("button", {
            type: "button",
            class: ["chip", on ? "active" : ""],
            "aria-pressed": on ? "true" : "false",
            "aria-label": `${r.label}, bar ${b + 1}`,
            "data-cell": `${r.id}-${b}`,
            on: { click: () => toggle(r.id, b) }
          }, on ? r.id === "echo" ? "Echo" : "In" : r.id === "echo" ? "\u2014" : "Out")))
        )))
      );
      fill(goals, ...dubGoals(plan).map((g) => h("li", { class: g.ok ? "ok" : "warn", "data-goal": g.id, "data-ok": g.ok ? "yes" : "no" }, `${g.ok ? "\u2713" : "\u25CB"} ${g.text}`)));
      if (!dubDone(app.ws)) status.textContent = dubReady(plan) ? "All three done. Play your dub to the end to finish the stop." : "Meet the three goals, then play your dub to the end.";
    }
    let played = null;
    const playMine = exampleButton({
      label: "Play my dub",
      scope: "arrangement",
      loops: 1,
      key: "dub-mine",
      getCreation: () => {
        played = plan;
        return dubCreation(plan, "dub/mine");
      },
      onHeard: () => {
        if (!played || !dubReady(played) || dubDone(app.ws)) return;
        update(withDubDone);
        status.dataset.dubStatus = "done";
        status.textContent = "\u2605 Kingston stop complete! You dubbed a riddim: taking parts away and adding echo.";
        toast("\u2605 Kingston dub stop complete");
        announce(status.textContent);
      }
    });
    const wrap = h("article", { class: "dub-stop" });
    wrap.addEventListener("audiofail", () => {
      if (!wrap.querySelector("[data-nosound]")) status.before(h("div", { "data-nosound": "" }, audioProblemNote(null), h("p", { class: "small" }, "This stop needs sound, so it finishes once your dub plays.")));
    });
    wrap.append(
      h(
        "header",
        null,
        h("nav", { class: "crumbs", "aria-label": "Breadcrumb" }, h("a", { href: "#/map" }, "Learn"), " \u203A Kingston dub"),
        h("h1", { tabindex: "-1" }, "Kingston, 1970s: dub"),
        h("p", { class: "lede" }, "Bonus stop. The idea: arrange by taking things away, then fill the space with echo."),
        dubDone(app.ws) ? h("p", { class: "note ok" }, "\u2605 You finished this stop. Dub it again any time.") : null
      ),
      stage(),
      h("section", { "aria-labelledby": "dub-story-h" }, h("h2", { id: "dub-story-h" }, "What happened in Kingston"), claim("K1"), claim("K2"), claim("K3")),
      h(
        "section",
        { "aria-labelledby": "dub-hear-h" },
        h("h2", { id: "dub-hear-h" }, "1. Hear the riddim"),
        h("p", null, `A riddim is the backing track a song is built on. This one is original: a one-drop beat (kick and snare together on beat 3) at ${riddim.tempo} BPM, with bass, offbeat chords called the skank, and a melody.`),
        exampleButton({ label: "Hear the full riddim", getCreation: () => riddim, scope: "arrangement", loops: 1, key: "dub-riddim" })
      ),
      h(
        "section",
        { "aria-labelledby": "dub-mix-h" },
        h("h2", { id: "dub-mix-h" }, "2. Dub it"),
        h("p", null, "You are at the mixing desk. Switch parts in and out for each bar, and throw an echo on the snare."),
        board,
        goals,
        h("div", { class: "toolbar" }, playMine, button("Back to the full riddim", () => {
          plan = fullPlan();
          render();
        }, { class: "btn", "data-action": "dub-reset" })),
        status
      ),
      h("p", { class: "small muted" }, "This bonus stop never changes your lessons, stops or saved beats."),
      h("nav", { class: "machine-links", "aria-label": "More" }, h("a", { class: "btn", href: "#/map" }, "Back to Learn"), h("a", { class: "btn", href: "#/create" }, "Free Create"))
    );
    main.append(wrap);
    render();
    if (dubDone(app.ws)) status.textContent = "\u2605 Kingston stop complete.";
  }

  // js/ui/views/lagos.js
  init_app();
  init_model();
  init_constants();
  init_lagos();
  var LABEL2 = { perc: "Bell (the call)", clap: "Claps (the answer)" };
  var starText2 = (n) => "\u2605".repeat(n) + "\u2606".repeat(3 - n);
  var starWords2 = (n) => `${n} of 3 stars`;
  var visit = { practised: false, hinted: /* @__PURE__ */ new Set() };
  function workbench(start2, lanes, label, onHeard) {
    let mine = start2;
    let stamp = 0;
    const doc = createDoc({ get: () => mine, set: (c) => {
      mine = c;
      stamp++;
    } });
    const tr = transport({ label, getCreation: () => mine, getPatternId: () => mine.main, editStamp: () => stamp, onHeard });
    const grid = stepGrid({
      getCreation: () => mine,
      apply: doc.apply,
      getPatternId: () => mine.main,
      lanes: lanes.map((t) => ({ track: t, kind: "drum" })),
      stepTicks: SIXTEENTH,
      transportId: tr._id,
      percSelect: false
    });
    doc.onChange(() => grid.refresh());
    const fillLane = (t, steps2) => doc.apply((c) => withPattern(c, c.main, (p) => ({
      ...p,
      events: [...p.events.filter((e) => e.track !== t), ...steps2.map((s2) => ({ track: t, on: (s2 - 1) * SIXTEENTH, gate: SIXTEENTH, vel: 100 }))]
    })));
    return { doc, tr, grid, fillLane, reset: (c) => doc.apply(() => c), pattern: () => getPattern(mine, mine.main) };
  }
  var laneLine = (l) => h("p", { "data-lane-feedback": l.track }, !l.missing && !l.extra ? `\u2713 ${LABEL2[l.track]}: all ${l.of} in place.` : `${LABEL2[l.track]}: ${l.inPlace} of ${l.of} in place${l.missing ? `, ${l.missing} missing` : ""}${l.extra ? `, ${l.extra} extra` : ""}.`);
  function lagosView(main) {
    const saved = () => lagosExt(app.ws);
    const wrap = h("article", { class: "lagos-stop" });
    const scoredSec = h("section", { "aria-labelledby": "lagos-both-h", "data-lagos-step": "both" });
    const varSec = h("section", { "aria-labelledby": "lagos-var-h", "data-lagos-step": "variation" });
    let answerHeard = false;
    const p = workbench(blankCreation("practice"), ["clap"], "Play my answer");
    const pFb = h("div", { class: "feedback", "data-lagos-practice": "" });
    const pCheck = button("Try my answer", () => {
      if (!answerHeard) return;
      const cmp = practiceCheck(p.pattern());
      fill(pFb, laneLine(cmp.lanes[0]));
      if (cmp.exact && !visit.practised) {
        visit.practised = true;
        renderScored();
        announce("That is the answer. Now put both layers together in step 3.");
      } else announce(pFb.textContent);
    }, { class: "btn primary", "data-action": "lagos-practice-check", disabled: true });
    const pHeard = h("p", { class: "small muted", "data-lagos-answer-heard": "no" }, "Hear the answer to the end first, then try yours.");
    const hearAnswer = exampleButton({
      label: "Hear the answer",
      getCreation: answerCreation,
      loops: 2,
      key: "lagos-answer",
      onHeard: () => {
        if (answerHeard) return;
        answerHeard = true;
        pCheck.disabled = false;
        pHeard.dataset.lagosAnswerHeard = "yes";
        pHeard.textContent = "Now put the claps on the grid and try your answer.";
      }
    });
    let bothHeard = false;
    const s2 = workbench(blankCreation("mine"), ["perc", "clap"], "Play my groove");
    s2.doc.onChange(() => {
      result.textContent = "";
    });
    const sFb = h("div", { class: "feedback", "aria-live": "polite", "data-lagos-feedback": "" });
    const result = h("p", { class: "stars", "data-lagos-stars": "" });
    const sCheck = button("Check both layers", check, { class: "btn primary", "data-action": "lagos-check", disabled: true });
    const sHeard = h("p", { class: "small muted", "data-lagos-heard": "no" }, "Hear both layers to the end first, then check.");
    const hearBoth = exampleButton({
      label: "Hear both layers",
      getCreation: fullCreation,
      loops: 2,
      key: "lagos-both",
      onHeard: () => {
        if (bothHeard) return;
        bothHeard = true;
        sCheck.disabled = false;
        sHeard.dataset.lagosHeard = "yes";
        sHeard.textContent = "Now rebuild it, then check.";
      }
    });
    const hintRow = h("div", { class: "row small-gap", role: "group", "aria-label": "Hints: each shows one layer" });
    function renderHints() {
      fill(
        hintRow,
        h("span", { class: "small" }, "Stuck? Show one layer (costs a star):"),
        ...["perc", "clap"].map((t) => button(visit.hinted.has(t) ? `Show ${LABEL2[t]} again` : `Show ${LABEL2[t]}`, () => {
          visit.hinted.add(t);
          s2.fillLane(t, ROUND.lanes[t]);
          renderHints();
          hintRow.querySelector(`[data-hint="${t}"]`)?.focus();
          announce(`${LABEL2[t]} shown.`);
        }, { class: "btn tiny", "data-hint": t, "data-hinted": visit.hinted.has(t) ? "yes" : "no" }))
      );
    }
    function check() {
      if (!bothHeard) return;
      const cmp = roundCheck(s2.pattern(), visit.hinted.size);
      fill(sFb, ...cmp.lanes.map(laneLine));
      result.textContent = cmp.exact ? `Call and answer together! ${starText2(cmp.stars)}` : cmp.stars ? `Close! ${starText2(cmp.stars)} (${Math.round(cmp.accuracy * 100)}% match). Fix the layers above for more stars.` : `${Math.round(cmp.accuracy * 100)}% match. Listen again and try.`;
      const wasOpen = saved().best > 0;
      if (cmp.stars > saved().best) {
        update((ws) => withLagos(ws, { best: cmp.stars }));
        toast(`\u2605 Lagos: ${cmp.stars} star${cmp.stars === 1 ? "" : "s"}`);
      }
      announce(result.textContent.replace(starText2(cmp.stars), starWords2(cmp.stars)));
      if (!wasOpen && saved().best > 0) renderVariation();
    }
    function renderScored() {
      const open = visit.practised || saved().best > 0;
      scoredSec.dataset.open = open ? "yes" : "no";
      fill(
        scoredSec,
        h("h2", { id: "lagos-both-h" }, "3. Call and answer together"),
        ...open ? [
          h("p", null, "Now rebuild both layers by ear: the bell\u2019s call and the claps\u2019 answer. An exact match earns 3 stars."),
          h("div", { class: "toolbar" }, hearBoth, h("span", { class: "small" }, "Yours:"), s2.tr),
          sHeard,
          s2.grid,
          hintRow,
          h(
            "div",
            { class: "toolbar" },
            sCheck,
            button("\u21B6 Undo", () => s2.doc.undo(), { class: "btn" }),
            button("Start over", () => {
              s2.reset(blankCreation("mine"));
              fill(sFb);
              result.textContent = "";
            }, { class: "btn", "data-action": "lagos-reset" })
          ),
          sFb,
          result
        ] : [h("p", { class: "note", "data-lagos-locked": "both" }, "Opens when your practice answer in step 2 matches.")]
      );
      renderHints();
    }
    const vStatus = h("p", { class: "stars", "data-lagos-status": saved().done ? "done" : "open" });
    const v = workbench(fullCreation(), ["perc", "clap"], "Play my variation", () => {
      if (saved().done) return;
      if (!isVariation(v.pattern())) {
        const same = "That is still the original. Change at least one hit, then play it again.";
        if (vStatus.textContent !== same) {
          vStatus.textContent = same;
          announce(same);
        }
        return;
      }
      update((ws) => withLagos(ws, { done: true }));
      vStatus.dataset.lagosStatus = "done";
      vStatus.textContent = "\u2605 Lagos bonus complete! You made your own call and response.";
      toast("\u2605 Lagos bonus complete");
      announce(vStatus.textContent);
    });
    function renderVariation() {
      const open = saved().best > 0;
      varSec.dataset.open = open ? "yes" : "no";
      vStatus.textContent = saved().done ? "\u2605 Lagos bonus complete." : "Move, add or take away any hits, then play your variation to the end. There is no wrong answer.";
      fill(
        varSec,
        h("h2", { id: "lagos-var-h" }, "4. Make it yours"),
        ...open ? [
          h("p", null, "Make your own version: a different call, a different answer, or both. It is not scored."),
          h("div", { class: "toolbar" }, v.tr, button("Back to the original", () => v.reset(fullCreation()), { class: "btn", "data-action": "lagos-var-reset" })),
          v.grid,
          vStatus
        ] : [h("p", { class: "note", "data-lagos-locked": "variation" }, "Opens when you earn a star in step 3.")]
      );
    }
    wrap.addEventListener("audiofail", () => {
      if (!wrap.querySelector("[data-nosound]")) wrap.querySelector('[data-lagos-step="call"]').after(h(
        "div",
        { "data-nosound": "" },
        audioProblemNote(null),
        h("p", { class: "small" }, "This activity needs sound, so nothing counts as heard until it plays.")
      ));
    });
    const best = saved().best;
    wrap.append(
      h(
        "header",
        null,
        h("nav", { class: "crumbs", "aria-label": "Breadcrumb" }, h("a", { href: "#/map" }, "Learn"), " \u203A Lagos call and response"),
        h("h1", { tabindex: "-1" }, "Lagos: call and response"),
        h("p", { class: "lede" }, "Bonus activity. One part asks, and another answers in the space it leaves."),
        saved().done ? h("p", { class: "note ok" }, "\u2605 You finished this bonus. Play with it again any time.") : best ? h("p", { class: "small muted" }, "Your best: ", h("span", { role: "img", "aria-label": starWords2(best) }, starText2(best))) : null
      ),
      stage(),
      h("section", { "aria-labelledby": "lagos-story-h" }, h("h2", { id: "lagos-story-h" }, "Where Afrobeat comes from"), claim("L1"), claim("L2")),
      h(
        "section",
        { "aria-labelledby": "lagos-call-h", "data-lagos-step": "call" },
        h("h2", { id: "lagos-call-h" }, "1. Hear the call"),
        h("p", null, `In call and response, one voice or instrument plays a phrase and another answers it, like a question and a reply. Here a bell (the Percussion lane) plays the call in the first half of the bar, and claps answer in the second half, at ${LAGOS_TEMPO} BPM.`),
        h("p", { class: "small muted" }, "This pattern is the game\u2019s own, made to show the idea. It is one idea, not all of Afrobeat."),
        exampleButton({ label: "Hear the call", getCreation: callCreation, loops: 2, key: "lagos-call" })
      ),
      h(
        "section",
        { "aria-labelledby": "lagos-practice-h", "data-lagos-step": "practice" },
        h("h2", { id: "lagos-practice-h" }, "2. Practise the answer"),
        h("p", null, "Listen to the claps\u2019 answer on its own, then put it on the grid. Practice has no stars."),
        h("div", { class: "toolbar" }, hearAnswer, h("span", { class: "small" }, "Yours:"), p.tr),
        pHeard,
        p.grid,
        h("div", { class: "toolbar" }, pCheck, button("Show me the answer", () => {
          p.fillLane("clap", ROUND.lanes.clap);
          announce("Answer shown. Now try it.");
        }, { class: "btn", "data-action": "lagos-show-answer" })),
        pFb
      ),
      scoredSec,
      varSec,
      h("p", { class: "small muted" }, "This bonus never changes your lessons, stops or saved beats."),
      h("nav", { class: "machine-links", "aria-label": "More" }, h("a", { class: "btn", href: "#/map" }, "Back to Learn"), h("a", { class: "btn", href: "#/create" }, "Free Create"))
    );
    main.append(wrap);
    renderScored();
    renderVariation();
  }

  // js/ui/views/cards.js
  init_app();
  init_gold();
  function cardsView(main) {
    const owned = new Set(ownedCards(app.ws));
    const ctx = { work: { b: {} }, changed: () => {
    } };
    main.append(h(
      "article",
      { class: "cards" },
      h("h1", { tabindex: "-1" }, "Sound Cards"),
      h("p", { class: "lede" }, "Finish a stop to collect its card. Each card has a short, sourced story and a demo played by the game\u2019s own synthesizer."),
      h("p", { class: "progress-line", "data-cards-owned": String(owned.size) }, `${owned.size} of ${CARDS.length} collected.`),
      h("ul", { class: "card-grid" }, CARDS.map((c) => h(
        "li",
        { "data-card": c.id, "data-owned": owned.has(c.id) ? "yes" : "no" },
        owned.has(c.id) ? renderBlock({ ...c.block, id: `card-${c.id}` }, ctx) : h(
          "div",
          { class: "block card locked" },
          h("p", { class: "card-kicker" }, `Sound Card \xB7 ${c.place}`),
          h("h3", null, `\u{1F512} ${c.block.title.replace(/^Sound Card: /, "")}`),
          h("p", { class: "small muted" }, c.how)
        )
      ))),
      goldSection(),
      h("nav", { class: "machine-links", "aria-label": "More" }, h("a", { class: "btn", href: "#/map" }, "Back to Learn"))
    ));
  }
  function goldSection() {
    const g = goldExt(app.ws);
    return h(
      "section",
      { class: "gold", "data-gold": g.found ? "found" : "hidden" },
      h("h2", null, "The golden record"),
      g.found ? h(
        "div",
        { class: "row" },
        h("span", { class: "gold-disc", role: "img", "aria-label": "A spinning golden record" }),
        h("p", null, "You found it! A golden record turns up by chance when you finish something, and by your tenth finish at the latest. It\u2019s yours to keep, and it travels with your save codes.")
      ) : h("p", { class: "small muted" }, `A golden record is hiding somewhere in your finished work. Each lesson step, challenge, Groove Match round, Today\u2019s Beat, Studio job or mission you finish might bring it, and it always turns up by your ${GOLD_BY}th finish. Finishes so far: ${Math.min(g.n, GOLD_BY - 1)}.`)
    );
  }

  // js/ui/router.js
  init_match();

  // js/ui/views/info.js
  init_app();
  init_engine();
  init_constants();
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
  function aboutView(main) {
    const rows = Object.entries(CLAIMS).map(([id, c]) => h(
      "li",
      null,
      h("p", null, h("strong", null, `${id} (${c.kind === "disputed" ? "accounts differ" : "documented"}): `), c.text),
      c.note ? h("p", { class: "small muted" }, c.note) : null,
      h("ul", { class: "small" }, c.sources.map((s2) => h("li", null, h("a", { href: s2.url, target: "_blank", rel: "noopener noreferrer" }, s2.title), ` \u2014 ${s2.publisher}`))),
      h("p", { class: "tiny muted" }, VERIFICATION_LEVELS[c.status])
    ));
    main.append(h(
      "article",
      { class: "readable" },
      h("h1", { tabindex: "-1" }, "About and sources"),
      h("p", null, `Drop the Beat ${APP_VERSION} (save format version ${SCHEMA_VERSION}). Local test build \u2014 not published.`),
      h("h2", null, "Art and sound"),
      h("p", null, "All sounds are synthesized live by the game\u2019s own code \u2014 there are no samples or recordings. All pictures are drawn with code and simple shapes made for this game. Mentors are fictional characters. See LICENSES.md in the project."),
      h("h2", null, "Historical claims and sources"),
      h("p", { class: "note" }, "Development status: most claims below were checked against search summaries of the listed sources while building, and need direct page review before any public release. The Kingston claims (K1 to K3) and the Lagos claims (L1, L2) were checked by reading the source pages."),
      h("ol", { class: "claims" }, rows)
    ));
  }
  function helpView(main) {
    const sec = (title, ...lines) => h("section", { class: "help-sec" }, h("h2", null, title), ...lines.map((l) => h("p", null, l)));
    main.append(h(
      "article",
      { class: "help", "data-help": "" },
      h("h1", { tabindex: "-1" }, "How to play"),
      h("p", { class: "lede" }, "Drop the Beat is a drum machine, a set of music lessons and a song studio in one. Nothing here is graded except the lesson steps, and you can always undo."),
      sec(
        "The beat machine (first screen)",
        "Tap the pads (or press keys 1 to 6) to hear each drum. Pads only play sounds; they never change your beat.",
        "Tap the step keys to build a 16-step loop. Each row is one instrument; each key is a sixteenth of a bar. Lit keys play. Press Play (or the Space bar) and watch the light run across the keys.",
        "Load a groove to start from a famous pattern, change the tempo and swing, and use Undo whenever you like."
      ),
      sec(
        "The crowd",
        `The crowd listens to your beat. The meter shows their energy, and DJ Penny tells you what your last change did: "That's a backbeat!" Energy is the crowd's reaction, not a score; filling every key makes noise, not a party.`,
        "Hear before and Hear now play your beat as it was and as it is, so you can compare by ear. Show me adds DJ Penny's next idea to your beat; Undo takes it back.",
        "Perform it for the crowd plays your loop twice and the crowd responds at the end. Your best show is remembered."
      ),
      sec(
        "Challenges",
        "DJ Penny's challenges sit under the beat machine: 24 in three levels. A challenge counts when one of your edits meets it. Meet six in a level to open the next."
      ),
      sec(
        "Today\u2019s Beat",
        "On the beat machine, above DJ Penny\u2019s challenges, there is one small prompt for today, picked from your device\u2019s date (for example only three sounds, or 90 BPM with swing). Edit your beat to make it. A new prompt comes each day. There is no streak: skipping a day costs nothing."
      ),
      sec(
        "Client missions (Studio)",
        "In the Studio menu, Missions: a made-up artist brings a rough mix with a note, such as the hats are too loud or the kick and bass are fighting. Fix it with the level, pan, mute and kick length controls, then press Check the mix. Only things that can be measured are scored, and each line shows the numbers. Muting a part is never the fix. Missions use their own short loop and never change your songs."
      ),
      sec(
        "Golden Ears (Studio)",
        "Ear training in five quick questions: which clip is louder, where the hats are panned, and which part got louder. Answers open once you have heard the clips to the end. Do well and the next run gets harder; miss a lot and it gets easier. Only your best score and level are kept. Keep the volume comfortable."
      ),
      sec(
        "Kingston dub (bonus stop)",
        "On the Learn page, under the stops. Hear an original one-drop riddim, then dub it at the mixing desk: switch drums, bass, the offbeat skank and the melody in and out bar by bar, and throw an echo on the snare. Strip a bar to drums and bass, drop a part and bring it back, and throw an echo, then play your dub to the end. It never changes your lessons or saved beats."
      ),
      sec(
        "Lagos call and response (bonus)",
        "On the Learn page, under Kingston. A bell plays a short call and claps answer in the space after it. Hear the answer and practise it on the grid (no stars), then rebuild both layers by ear for up to 3 stars; showing a layer costs a star. Last, change the pattern any way you like and play it to the end. Your variation is never marked wrong. It never changes your lessons or saved beats."
      ),
      sec(
        "Sound Cards",
        "Finish a stop to collect its Sound Card: the break (Bronx), clave (Havana), four on the floor (Chicago), drum-machine sounds (Studio Time) and dub (the Kingston bonus stop). Open them from Learn with the Sound Cards button. Each card has a short sourced story and a demo made by the game\u2019s own synthesizer. Your collection is worked out from your progress, so it comes back with a Save Code."
      ),
      sec(
        "Machine skins",
        "Under the challenges you can change how the drum machine looks. Classic is yours from the start; six more skins are earned by playing (finishing Block Party, meeting challenges, an encore from the crowd, Groove Match stars). Locked skins say how to earn them."
      ),
      sec(
        "Groove Match",
        "Groove Match (in the menu) trains your ears. Hear a groove to the end, rebuild it on the grid, then press Check: each lane tells you what is in place, missing or extra. An exact match earns 3 stars. Stuck? Show one lane, for one star less. Earn a star to open the next round; try any round as often as you like."
      ),
      sec(
        "Learn",
        "Six lessons teach rhythm, melody, bass, chords, sound and songs, step by step. Three stops visit the Bronx, Havana and Chicago, places where rhythms changed music. The guides there are made-up characters; the history is checked against sources (see About and sources)."
      ),
      sec(
        "Free Create and the Library",
        "Free Create makes new beats and songs. Every creation goes into your Library, where you can listen, remix, export a WAV sound file or make a share link."
      ),
      sec(
        "The Studio",
        "The Studio (link at the top) writes whole songs with Knobs, a made-up studio robot. Pick a mood and a length, then change anything: sections on the timeline, drums, bass, chords and melody, and the mixing desk. Studio sessions are eight small jobs that make a big difference."
      ),
      sec(
        "Keeping your work",
        "Your work saves on this device by itself; the line at the top says when it is saved. Make a Save code now and then (Save codes page) and keep it somewhere safe: it brings everything back on any device."
      ),
      h("p", null, h("a", { class: "btn primary", href: "#/" }, "Back to the beat machine"))
    ));
  }

  // js/ui/router.js
  init_curriculum();
  init_codes();
  var scope = null;
  var flash = null;
  function parseHash(hash) {
    const raw = (hash || "").replace(/^#/, "");
    if (raw.startsWith(SHARE_PREFIX)) {
      const code = raw.slice(SHARE_PREFIX.length);
      try {
        return { share: decodeURIComponent(code) };
      } catch {
        return { share: code };
      }
    }
    const [path, query] = raw.split("?");
    const parts = path.split("/").filter(Boolean);
    return { parts, query: new URLSearchParams(query || "") };
  }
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
    const r = parseHash(location.hash);
    try {
      if (r.share !== void 0) return finish2(main, () => sharedView(r.share, main));
      const [a, b, c] = r.parts;
      if (!a) return finish2(main, () => machineView(main));
      if (a === "map") return finish2(main, () => homeView(main));
      if (a === "lesson") {
        const l = lessonOf(b);
        if (!l) return redirect("#/map", "That lesson does not exist.");
        if (!c) return finish2(main, () => lessonOverview(b, main, { justFinished: r.query.get("done") === "1" }));
        const ref = `${b}/${c}`;
        const can = canEnterStep(app.ws, ref);
        if (!can.ok) {
          const fallback = canEnterStep(app.ws, furthestStep(app.ws, b)).ok ? `#/lesson/${furthestStep(app.ws, b)}` : "#/map";
          return redirect(fallback, `That step is locked. ${can.reason}`);
        }
        return finish2(main, () => runStep(ref, main));
      }
      if (a === "stop") {
        if (!["bronx", "havana", "chicago"].includes(b)) return redirect("#/map", "That stop does not exist.");
        if (b === "chicago" && c === "play") {
          if (!chicagoUnlocked(app.ws)) return redirect("#/stop/chicago", "The Chicago stop opens after Block Party\u2019s \u201CA and B\u201D step.");
          return finish2(main, () => runStep("stop/chicago", main));
        }
        return finish2(main, () => stopOverview(b, main));
      }
      if (a === "dub") return finish2(main, () => dubView(main));
      if (a === "lagos") return finish2(main, () => lagosView(main));
      if (a === "cards") return finish2(main, () => cardsView(main));
      if (a === "match") {
        if (b && !roundById(b)) return redirect("#/match", "That Groove Match round does not exist.");
        if (b && !roundOpen(b, cleanBest(app.ws.ext && app.ws.ext.match && app.ws.ext.match.best))) return redirect("#/match", "That round opens after you earn a star in the round before it.");
        return finish2(main, () => b ? matchRoundView(b, main) : matchListView(main));
      }
      if (a === "create") return finish2(main, () => createHub(main));
      if (a === "beat" && b) return finish2(main, () => beatView(b, main));
      if (a === "studio" && b) return finish2(main, () => studioView(b, main));
      if (a === "library") return finish2(main, () => libraryView(main));
      if (a === "listen" && b) return finish2(main, () => listenView(b, main));
      if (a === "data") return finish2(main, () => dataView(main));
      if (a === "settings") return finish2(main, () => settingsView(main));
      if (a === "privacy") return finish2(main, () => privacyView(main));
      if (a === "about") return finish2(main, () => aboutView(main));
      if (a === "help") return finish2(main, () => helpView(main));
      return redirect("#/", "That page does not exist.");
    } catch (e) {
      console.error(e);
      main.append(h("p", { class: "note warn", role: "alert" }, "Something went wrong showing this page. Your work is unchanged."));
      return void 0;
    }
  }
  var baseTitle = null;
  function setPageTitle(h1) {
    try {
      if (baseTitle === null) baseTitle = document.title || "Drop the Beat";
      const text = h1 ? String(h1.textContent || "").replace(/\s+/g, " ").trim() : "";
      document.title = !text || text === baseTitle || baseTitle.startsWith(`${text} \u2014 `) ? baseTitle : `${text} \u2014 ${baseTitle}`;
    } catch {
    }
  }
  function finish2(main, fn) {
    fn();
    const h1 = main.querySelector("h1");
    setPageTitle(h1);
    window.scrollTo(0, 0);
    if (h1) {
      h1.setAttribute("tabindex", "-1");
      h1.focus({ preventScroll: true });
    }
  }
  function startRouter(main) {
    window.addEventListener("hashchange", () => resolve(main));
    resolve(main);
  }

  // js/main.js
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
      set(playing) {
        const t = now();
        if (playing && since === null) since = t;
        else if (!playing && since !== null) {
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
      const playing = engine.state === "playing";
      clock.set(playing);
      if (playing && !tipShown && !tipSeen(app.ws)) {
        tipShown = true;
        note("tip", TIP);
        if (app.mode === "writer" && !app.hold) update(withTipSeen);
      }
      clearInterval(timer);
      timer = playing && !breakShown ? setInterval(check, 60 * 1e3) : null;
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

  // js/ui/livestage.js
  var PROJECTION_CLASS = "dtb-projection";
  var CONTROLS_ATTR = "data-livestage";
  var STRINGS = Object.freeze({
    fullscreen: "Fullscreen",
    // DRAFT WORDING — awaiting Jason's review
    exitFullscreen: "Exit fullscreen",
    // DRAFT WORDING — awaiting Jason's review
    fullscreenUnavailable: "Fullscreen unavailable",
    // DRAFT WORDING — awaiting Jason's review
    fullscreenUnsupportedNote: "Fullscreen is not supported in this browser.",
    // DRAFT WORDING — awaiting Jason's review
    fullscreenBlockedNote: "The browser blocked fullscreen. Try again with a click or key press.",
    // DRAFT WORDING — awaiting Jason's review
    projectionOff: "Projection: off",
    // DRAFT WORDING — awaiting Jason's review
    projectionOn: "Projection: on",
    // DRAFT WORDING — awaiting Jason's review
    projectionOnAnnounce: "Projection on. Large print for the stage.",
    // DRAFT WORDING — awaiting Jason's review
    projectionOffAnnounce: "Projection off."
    // DRAFT WORDING — awaiting Jason's review
  });
  function fullscreenSupported(doc) {
    const el = doc && doc.documentElement;
    return !!(el && typeof el.requestFullscreen === "function" && typeof doc.exitFullscreen === "function");
  }
  function fullscreenLabel(active2, supported) {
    if (!supported) return STRINGS.fullscreenUnavailable;
    return active2 ? STRINGS.exitFullscreen : STRINGS.fullscreen;
  }
  function projectionLabel(on) {
    return on ? STRINGS.projectionOn : STRINGS.projectionOff;
  }
  var PROJECTION_CSS = `
.block.perform .livestage-controls { display: inline-flex; flex-wrap: wrap; align-items: center; gap: .6rem; }
.block.perform .livestage-status { flex-basis: 100%; }
.block.perform.dtb-projection { font-size: 1.2rem; }
.block.perform.dtb-projection .stage { width: calc(100% + 2rem); margin-left: -1rem; }
.block.perform.dtb-projection .now-playing { font-size: 1.6rem; font-weight: 700; color: #ffffff; }
.block.perform.dtb-projection .setlist { font-size: 1.35rem; }
.block.perform.dtb-projection .feedback { font-size: 1.3rem; font-weight: 700; color: #ffffff; }
.block.perform.dtb-projection .toolbar .btn { font-size: 1.1rem; padding: .55rem .9rem; }
.block.perform.dtb-projection .muted { color: var(--text); }
.block.perform.dtb-projection > p.small.muted { display: none; }
`.trim();
  var activeCleanup = null;
  function initLiveStage(root) {
    if (typeof document === "undefined") return () => {
    };
    if (activeCleanup) return activeCleanup;
    const host = root || document.getElementById("app") || document.body;
    if (!host) return () => {
    };
    const removeStyles = injectStyles(document);
    let current = null;
    const observer = new MutationObserver(() => scan());
    observer.observe(host, { childList: true, subtree: true });
    function scan() {
      const view = host.querySelector(".block.perform");
      if (current && current.view === view) return;
      teardown();
      if (view) current = attach(view);
    }
    function attach(view) {
      const toolbar = view.querySelector(".toolbar");
      if (!toolbar) return null;
      const supported = fullscreenSupported(document);
      const status = h("span", { class: "livestage-status small", role: "status", "aria-live": "polite" });
      const fsBtn = button(fullscreenLabel(false, supported), () => {
        void toggleFullscreen(status);
      }, {
        class: "btn small",
        [CONTROLS_ATTR]: "fullscreen",
        "aria-pressed": "false"
      });
      if (!supported) {
        fsBtn.disabled = true;
        status.textContent = STRINGS.fullscreenUnsupportedNote;
      }
      const projBtn = button(projectionLabel(false), () => toggleProjection(view, projBtn), {
        class: "btn small",
        [CONTROLS_ATTR]: "projection",
        "aria-pressed": "false"
      });
      const controls = h("span", { class: "livestage-controls", [CONTROLS_ATTR]: "controls" }, fsBtn, projBtn, status);
      toolbar.appendChild(controls);
      const onFsChange = () => {
        const on = !!document.fullscreenElement;
        fsBtn.textContent = fullscreenLabel(on, supported);
        fsBtn.setAttribute("aria-pressed", on ? "true" : "false");
      };
      document.addEventListener("fullscreenchange", onFsChange);
      return { view, controls, onFsChange, heldFullscreen: false };
    }
    async function toggleFullscreen(status) {
      if (!fullscreenSupported(document)) {
        status.textContent = STRINGS.fullscreenUnsupportedNote;
        return;
      }
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else {
          await document.documentElement.requestFullscreen();
          if (current) current.heldFullscreen = true;
        }
      } catch {
        status.textContent = STRINGS.fullscreenBlockedNote;
        announce(STRINGS.fullscreenBlockedNote);
      }
    }
    function toggleProjection(view, btn) {
      const on = !view.classList.contains(PROJECTION_CLASS);
      view.classList.toggle(PROJECTION_CLASS, on);
      btn.textContent = projectionLabel(on);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
      announce(on ? STRINGS.projectionOnAnnounce : STRINGS.projectionOffAnnounce);
    }
    function teardown() {
      if (!current) return;
      const { view, controls, onFsChange, heldFullscreen } = current;
      current = null;
      document.removeEventListener("fullscreenchange", onFsChange);
      controls.remove();
      view.classList.remove(PROJECTION_CLASS);
      if (heldFullscreen && document.fullscreenElement && typeof document.exitFullscreen === "function") {
        document.exitFullscreen().catch(() => {
        });
      }
    }
    scan();
    activeCleanup = () => {
      observer.disconnect();
      teardown();
      removeStyles();
      activeCleanup = null;
    };
    return activeCleanup;
  }
  function injectStyles(doc) {
    try {
      if (typeof doc.adoptedStyleSheets !== "undefined" && typeof CSSStyleSheet === "function") {
        const sheet = new CSSStyleSheet();
        sheet.replaceSync(PROJECTION_CSS);
        doc.adoptedStyleSheets = [...doc.adoptedStyleSheets, sheet];
        return () => {
          doc.adoptedStyleSheets = doc.adoptedStyleSheets.filter((s2) => s2 !== sheet);
        };
      }
    } catch {
    }
    const el = doc.createElement("style");
    el.setAttribute(CONTROLS_ATTR, "styles");
    el.textContent = PROJECTION_CSS;
    doc.head.appendChild(el);
    return () => el.remove();
  }
  if (typeof document !== "undefined" && typeof window !== "undefined") {
    const start2 = () => {
      initLiveStage();
    };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start2, { once: true });
    else start2();
  }

  // js/core/arrangement.js
  init_constants();
  init_model();
  init_music();
  function secPerTickOf(tempo) {
    return 60 / (tempo * PPQ);
  }
  function arrangementStages(c) {
    if (!c || !Array.isArray(c.sections) || !c.sections.length) return [];
    const spt = secPerTickOf(c.tempo);
    const stages = [];
    let bar = 0;
    let tick = 0;
    c.sections.forEach((s2, i) => {
      const p = getPattern(c, s2.pattern);
      const ticks = p ? patternTicks(p) * s2.repeats : 0;
      const bars = p ? p.bars * s2.repeats : 0;
      stages.push({
        index: i,
        sectionId: s2.id,
        role: s2.role,
        roleLabel: ROLE_LABELS[s2.role] || s2.role || "Section",
        patternId: s2.pattern,
        repeats: s2.repeats,
        bars,
        startBar: bar,
        endBar: bar + bars,
        startSec: tick * spt,
        endSec: (tick + ticks) * spt,
        missing: !p
      });
      bar += bars;
      tick += ticks;
    });
    return stages;
  }
  function chipState(index, current) {
    if (!Number.isInteger(current) || current < 0) return "todo";
    if (index < current) return "done";
    if (index === current) return "live";
    return "todo";
  }

  // js/ui/arrangement.js
  var PANEL_ATTR = "data-arrangement";
  var PANEL_CLASS = "dtb-arrangement";
  var STRINGS2 = Object.freeze({
    title: "Arrangement progression",
    // DRAFT WORDING — awaiting Jason's review
    ready: "Ready when you are.",
    // DRAFT WORDING — awaiting Jason's review
    showComplete: "Show complete \u2014 every stage played.",
    // DRAFT WORDING — awaiting Jason's review
    stageWord: "Stage",
    // DRAFT WORDING — awaiting Jason's review
    ofWord: "of",
    // DRAFT WORDING — awaiting Jason's review
    chipDone: "played",
    // DRAFT WORDING — awaiting Jason's review
    chipLive: "now playing",
    // DRAFT WORDING — awaiting Jason's review
    chipTodo: "upcoming",
    // DRAFT WORDING — awaiting Jason's review
    liveAnnounce: "Now playing stage"
    // DRAFT WORDING — awaiting Jason's review
  });
  function statusText(stages, current) {
    const total = Array.isArray(stages) ? stages.length : 0;
    if (!total) return "";
    if (!Number.isInteger(current) || current < 0) return STRINGS2.ready;
    if (current >= total) return STRINGS2.showComplete;
    const label = stages[current] && stages[current].roleLabel ? stages[current].roleLabel : `stage ${current + 1}`;
    return `${STRINGS2.stageWord} ${current + 1} ${STRINGS2.ofWord} ${total} \u2014 ${label}.`;
  }
  function roleLabelFromText(text) {
    const t = typeof text === "string" ? text : "";
    const dash = t.indexOf("\u2014");
    return (dash >= 0 ? t.slice(0, dash) : t).trim();
  }
  function readStages(items) {
    if (!Array.isArray(items)) return { stages: [], current: -1 };
    const live = items.findIndex((x) => x && x.live === true);
    const current = live < 0 && items.length && items.every((x) => x && x.done === true) ? items.length : live;
    const stages = items.map((it, i) => ({
      index: i,
      label: typeof it.text === "string" ? it.text : "",
      roleLabel: typeof it.roleLabel === "string" ? it.roleLabel : roleLabelFromText(it.text),
      state: chipState(i, current)
    }));
    return { stages, current };
  }
  var ARRANGEMENT_CSS = `
.block.perform .dtb-arrangement { margin: .6rem 0; }
.block.perform .dtb-arrangement .dtb-arrangement-title { font-weight: 700; margin: 0 0 .3rem; }
.block.perform .dtb-arrangement .dtb-arrangement-status { margin: 0 0 .4rem; }
.block.perform .dtb-arrangement ol { display: flex; flex-wrap: wrap; gap: .4rem; list-style: none; margin: 0; padding: 0; }
.block.perform .dtb-arrangement li { border: 1px solid currentColor; border-radius: .4rem; padding: .15rem .5rem; font-size: .9rem; }
.block.perform .dtb-arrangement li[data-state="done"] { opacity: .55; }
.block.perform .dtb-arrangement li[data-state="live"] { font-weight: 700; outline: 2px solid currentColor; }
.block.perform .dtb-arrangement li .dtb-chip-state { font-size: .75rem; opacity: .8; margin-left: .35rem; }
`.trim();
  var activeCleanup2 = null;
  function initArrangementProgression(root) {
    if (typeof document === "undefined") return () => {
    };
    if (activeCleanup2) return activeCleanup2;
    const host = root || document.getElementById("app") || document.body;
    if (!host) return () => {
    };
    const removeStyles = injectStyles2(document);
    let current = null;
    const observer = new MutationObserver(() => scan());
    observer.observe(host, { childList: true, subtree: true });
    function scan() {
      const view = host.querySelector(".block.perform");
      if (current && current.view === view) return;
      teardown();
      if (view) current = attach(view);
    }
    function attach(view) {
      const setlist = view.querySelector("ol.setlist");
      if (!setlist) return null;
      const status = h("p", { class: "dtb-arrangement-status small", role: "status", "aria-live": "polite" });
      const chips = h("ol", { "aria-label": STRINGS2.title });
      const panel = h(
        "div",
        { class: PANEL_CLASS, [PANEL_ATTR]: "panel" },
        h("p", { class: "dtb-arrangement-title small" }, STRINGS2.title),
        status,
        chips
      );
      setlist.insertAdjacentElement("afterend", panel);
      const listObserver = new MutationObserver(() => refresh());
      listObserver.observe(setlist, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
      function items() {
        return Array.from(setlist.querySelectorAll("li")).map((li) => ({
          text: li.textContent,
          roleLabel: roleLabelFromText(li.textContent),
          live: li.classList.contains("live"),
          done: li.classList.contains("done")
        }));
      }
      let lastCurrent = -2;
      function refresh() {
        const { stages, current: cur } = readStages(items());
        status.textContent = statusText(stages, cur);
        chips.replaceChildren(...stages.map((s2) => h(
          "li",
          { "data-state": s2.state },
          s2.label,
          h("span", { class: "dtb-chip-state" }, stateWord(s2.state))
        )));
        if (cur !== lastCurrent && cur >= 0 && cur < stages.length) {
          lastCurrent = cur;
          announce(`${STRINGS2.liveAnnounce} ${cur + 1} ${STRINGS2.ofWord} ${stages.length}: ${stages[cur].roleLabel}.`);
        }
        if (cur < 0) lastCurrent = -2;
      }
      function stateWord(state) {
        return state === "done" ? STRINGS2.chipDone : state === "live" ? STRINGS2.chipLive : STRINGS2.chipTodo;
      }
      refresh();
      return { view, panel, listObserver };
    }
    function teardown() {
      if (!current) return;
      const { panel, listObserver } = current;
      current = null;
      listObserver.disconnect();
      panel.remove();
    }
    scan();
    activeCleanup2 = () => {
      observer.disconnect();
      teardown();
      removeStyles();
      activeCleanup2 = null;
    };
    return activeCleanup2;
  }
  function injectStyles2(doc) {
    try {
      if (typeof doc.adoptedStyleSheets !== "undefined" && typeof CSSStyleSheet === "function") {
        const sheet = new CSSStyleSheet();
        sheet.replaceSync(ARRANGEMENT_CSS);
        doc.adoptedStyleSheets = [...doc.adoptedStyleSheets, sheet];
        return () => {
          doc.adoptedStyleSheets = doc.adoptedStyleSheets.filter((s2) => s2 !== sheet);
        };
      }
    } catch {
    }
    const el = doc.createElement("style");
    el.setAttribute(PANEL_ATTR, "styles");
    el.textContent = ARRANGEMENT_CSS;
    doc.head.appendChild(el);
    return () => el.remove();
  }
  if (typeof document !== "undefined" && typeof window !== "undefined") {
    const start2 = () => {
      initArrangementProgression();
    };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start2, { once: true });
    else start2();
  }

  // js/ui/audiosetup.js
  init_app();
  init_engine();

  // js/core/audiosetup.js
  var LATENCY_OFFSET_LIMIT_MS = 500;
  function clampLatencyOffsetMs(ms) {
    const n = Number(ms);
    if (!Number.isFinite(n)) return 0;
    return Math.min(LATENCY_OFFSET_LIMIT_MS, Math.max(-LATENCY_OFFSET_LIMIT_MS, Math.round(n)));
  }
  function applyLatencyOffsetSec(sec, offsetMs) {
    const s2 = Number(sec);
    if (!Number.isFinite(s2)) return 0;
    return s2 - clampLatencyOffsetMs(offsetMs) / 1e3;
  }
  function outputDevices(devices) {
    if (!Array.isArray(devices)) return [];
    return devices.filter((d) => d && d.kind === "audiooutput").map((d, i) => ({
      id: typeof d.deviceId === "string" ? d.deviceId : "",
      label: typeof d.label === "string" && d.label.trim() ? d.label.trim() : `Audio output ${i + 1}`
    }));
  }
  function interfaceSupport(nav) {
    const md = nav && nav.mediaDevices;
    return { canList: !!(md && typeof md.enumerateDevices === "function") };
  }
  function canSelectSink(ctx) {
    return !!(ctx && typeof ctx.setSinkId === "function");
  }
  function clampMonitorPercent(p) {
    const n = Number(p);
    if (!Number.isFinite(n)) return 100;
    return Math.min(100, Math.max(0, Math.round(n)));
  }
  function monitorGain(on, percent) {
    return on === true ? clampMonitorPercent(percent) / 100 : 0;
  }
  function monitoredVolume(volumeSetting, on, percent) {
    const v = Number(volumeSetting);
    const base = Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0.8;
    return on === true ? base * monitorGain(on, percent) : base;
  }

  // js/ui/audiosetup.js
  var PANEL_ATTR2 = "data-audiosetup";
  var PANEL_CLASS2 = "dtb-audiosetup";
  var STRINGS3 = Object.freeze({
    summary: "Audio setup",
    // DRAFT WORDING — awaiting Jason's review
    interfaceLabel: "Audio output",
    // DRAFT WORDING — awaiting Jason's review
    interfaceDefault: "System default",
    // DRAFT WORDING — awaiting Jason's review
    interfaceUnavailable: "No audio output list is available in this browser, so no interface can be selected here.",
    // DRAFT WORDING — awaiting Jason's review
    interfaceEmpty: "No audio outputs were reported by this browser.",
    // DRAFT WORDING — awaiting Jason's review
    sinkNeedsAudio: "Start a sound first, then choose an output.",
    // DRAFT WORDING — awaiting Jason's review
    sinkUnsupported: "This browser cannot route audio to a chosen output, so the selection was not applied.",
    // DRAFT WORDING — awaiting Jason's review
    sinkSelected: "Output selected. Hardware behavior is unverified on this device.",
    // DRAFT WORDING — awaiting Jason's review
    sinkFailed: "The browser refused that output. The previous output is still in use.",
    // DRAFT WORDING — awaiting Jason's review
    sinkRestoreFailed: "The browser could not restore the previous audio output. Check Audio setup before listening again.",
    // DRAFT WORDING — awaiting Jason's review
    latencyLabel: "Playhead latency offset",
    // DRAFT WORDING — awaiting Jason's review
    latencyNote: "The browser\u2019s reported output latency is compensated automatically. This offset moves the playhead display only; it never changes audio timing. Hardware latency is unverified on this device.",
    // DRAFT WORDING — awaiting Jason's review
    positionStopped: "Playhead: stopped.",
    // DRAFT WORDING — awaiting Jason's review
    monitorLabel: "Monitoring",
    // DRAFT WORDING — awaiting Jason's review
    monitorOn: "Monitor on",
    // DRAFT WORDING — awaiting Jason's review
    monitorOff: "Monitor off",
    // DRAFT WORDING — awaiting Jason's review
    monitorLevelLabel: "Monitor level",
    // DRAFT WORDING — awaiting Jason's review
    monitorNote: "Monitoring here scales the game\u2019s own listening volume \u2014 this build has no separate monitor output. No audio hardware was available on this device, so monitoring behavior is unverified.",
    // DRAFT WORDING — awaiting Jason's review
    visitNote: "These settings last for this visit only and are not saved."
    // DRAFT WORDING — awaiting Jason's review
  });
  function formatOffsetMs(ms) {
    const v = clampLatencyOffsetMs(ms);
    if (v === 0) return "0 ms";
    return `${v > 0 ? "+" : ""}${v} ms`;
  }
  function monitorLabel(on, percent) {
    return on === true ? `${STRINGS3.monitorOn} \xB7 ${clampMonitorPercent(percent)}%` : STRINGS3.monitorOff;
  }
  function positionText(pos, offsetMs) {
    if (!pos || !Number.isFinite(pos.t)) return STRINGS3.positionStopped;
    const shown = applyLatencyOffsetSec(pos.t, offsetMs);
    return `Playhead: ${shown.toFixed(1)} s (offset ${formatOffsetMs(offsetMs)}).`;
  }
  var AUDIOSETUP_CSS = `
.block.perform .dtb-audiosetup { flex-basis: 100%; margin-top: .4rem; }
.block.perform .dtb-audiosetup summary { cursor: pointer; font-weight: 700; }
.block.perform .dtb-audiosetup .dtb-audiosetup-body { display: grid; gap: .5rem; margin-top: .4rem; }
.block.perform .dtb-audiosetup label { display: flex; flex-wrap: wrap; align-items: center; gap: .5rem; }
.block.perform .dtb-audiosetup .dtb-audiosetup-note { margin: 0; }
`.trim();
  var activeCleanup3 = null;
  var sinkQueue = Promise.resolve();
  function initAudioSetup(root) {
    if (typeof document === "undefined") return () => {
    };
    if (activeCleanup3) return activeCleanup3;
    const host = root || document.getElementById("app") || document.body;
    if (!host) return () => {
    };
    const removeStyles = injectStyles3(document);
    let current = null;
    const observer = new MutationObserver(() => scan());
    observer.observe(host, { childList: true, subtree: true });
    function scan() {
      const view = host.querySelector(".block.perform");
      if (current && current.view === view) return;
      teardown();
      if (view) current = attach(view);
    }
    function attach(view) {
      const toolbar = view.querySelector(".toolbar");
      if (!toolbar) return null;
      const state = { offsetMs: 0, monitorOn: false, monitorPercent: 100, sinkId: "" };
      let disposed = false;
      let sinkContext = null;
      let priorSink = "";
      let sinkChanged = false;
      const position = h("p", { class: "dtb-audiosetup-note small muted", "data-audiosetup-position": "" }, STRINGS3.positionStopped);
      const sinkSelect = h(
        "select",
        { "data-audiosetup-sink": "", "aria-label": STRINGS3.interfaceLabel },
        h("option", { value: "" }, STRINGS3.interfaceDefault)
      );
      const sinkStatus = h("p", { class: "dtb-audiosetup-note small muted", role: "status", "aria-live": "polite" });
      async function refreshDevices() {
        if (!interfaceSupport(navigator).canList) {
          sinkSelect.disabled = true;
          sinkStatus.textContent = STRINGS3.interfaceUnavailable;
          return;
        }
        let devices = [];
        try {
          devices = outputDevices(await navigator.mediaDevices.enumerateDevices());
        } catch {
          sinkSelect.disabled = true;
          sinkStatus.textContent = STRINGS3.interfaceUnavailable;
          return;
        }
        const list = devices.filter((d) => d.id);
        if (!list.length) {
          sinkSelect.disabled = true;
          sinkStatus.textContent = STRINGS3.interfaceEmpty;
          return;
        }
        sinkSelect.replaceChildren(
          h("option", { value: "" }, STRINGS3.interfaceDefault),
          ...list.map((d) => h("option", { value: d.id }, d.label))
        );
        sinkSelect.disabled = false;
        sinkStatus.textContent = "";
      }
      async function chooseSink(id) {
        const ctx = engine.ctx;
        if (!ctx) {
          sinkStatus.textContent = STRINGS3.sinkNeedsAudio;
          sinkSelect.value = state.sinkId;
          return;
        }
        if (!canSelectSink(ctx)) {
          sinkStatus.textContent = STRINGS3.sinkUnsupported;
          sinkSelect.value = state.sinkId;
          return;
        }
        sinkSelect.disabled = true;
        sinkQueue = sinkQueue.then(async () => {
          if (disposed || engine.ctx !== ctx) {
            if (!disposed) sinkSelect.disabled = false;
            return;
          }
          if (sinkContext !== ctx) {
            sinkContext = ctx;
            priorSink = ctx.sinkId ?? "";
            state.sinkId = typeof priorSink === "string" ? priorSink : "";
          }
          try {
            await ctx.setSinkId(id);
            sinkChanged = true;
            state.sinkId = id;
            if (!disposed) {
              sinkStatus.textContent = STRINGS3.sinkSelected;
              announce(STRINGS3.sinkSelected);
            }
          } catch {
            if (!disposed) {
              sinkSelect.value = state.sinkId;
              sinkStatus.textContent = STRINGS3.sinkFailed;
              announce(STRINGS3.sinkFailed);
            }
          } finally {
            if (!disposed) sinkSelect.disabled = false;
          }
        });
        await sinkQueue;
      }
      sinkSelect.addEventListener("change", () => {
        void chooseSink(sinkSelect.value);
      });
      void refreshDevices();
      const offsetValue = h("span", { class: "value" }, formatOffsetMs(0));
      const offsetSlider = h("input", {
        type: "range",
        min: String(-LATENCY_OFFSET_LIMIT_MS),
        max: String(LATENCY_OFFSET_LIMIT_MS),
        step: "10",
        value: "0",
        "data-audiosetup-offset": "",
        "aria-label": STRINGS3.latencyLabel,
        on: { input: (e) => {
          state.offsetMs = clampLatencyOffsetMs(e.target.value);
          offsetValue.textContent = formatOffsetMs(state.offsetMs);
          updatePosition();
        } }
      });
      const monitorValue = h("span", { class: "value" }, monitorLabel(state.monitorOn, state.monitorPercent));
      const monitorBox = h("input", {
        type: "checkbox",
        "data-audiosetup-monitor": "",
        on: { change: (e) => {
          state.monitorOn = e.target.checked === true;
          applyMonitor();
        } }
      });
      const monitorSlider = h("input", {
        type: "range",
        min: "0",
        max: "100",
        step: "5",
        value: "100",
        "data-audiosetup-monitor-level": "",
        "aria-label": STRINGS3.monitorLevelLabel,
        on: { input: (e) => {
          state.monitorPercent = clampMonitorPercent(e.target.value);
          applyMonitor();
        } }
      });
      function baseVolume() {
        const s2 = app.ws && app.ws.settings;
        return s2 && Number.isFinite(Number(s2.volume)) ? Number(s2.volume) : 0.8;
      }
      function applyMonitor() {
        engine.setListeningGain(monitoredVolume(baseVolume(), state.monitorOn, state.monitorPercent));
        monitorValue.textContent = monitorLabel(state.monitorOn, state.monitorPercent);
      }
      function updatePosition() {
        position.textContent = positionText(engine.position(), state.offsetMs);
      }
      const timer = setInterval(updatePosition, 250);
      const panel = h(
        "details",
        { class: PANEL_CLASS2, [PANEL_ATTR2]: "panel" },
        h("summary", null, STRINGS3.summary),
        h(
          "div",
          { class: "dtb-audiosetup-body" },
          h("label", null, h("span", null, STRINGS3.interfaceLabel), sinkSelect),
          sinkStatus,
          h("label", null, h("span", null, `${STRINGS3.latencyLabel} `), offsetSlider, offsetValue),
          h("p", { class: "dtb-audiosetup-note small muted" }, STRINGS3.latencyNote),
          position,
          h("label", null, monitorBox, h("span", null, STRINGS3.monitorLabel), monitorSlider, monitorValue),
          h("p", { class: "dtb-audiosetup-note small muted" }, STRINGS3.monitorNote),
          h("p", { class: "dtb-audiosetup-note small muted" }, STRINGS3.visitNote)
        )
      );
      toolbar.appendChild(panel);
      function restoreVisitSettings() {
        disposed = true;
        if (state.monitorOn) engine.setListeningGain(baseVolume());
        sinkQueue = sinkQueue.then(async () => {
          if (!sinkChanged || engine.ctx !== sinkContext) return;
          try {
            await sinkContext.setSinkId(priorSink);
          } catch {
            toast(STRINGS3.sinkRestoreFailed);
            announce(STRINGS3.sinkRestoreFailed);
          }
        });
      }
      return { view, panel, timer, restoreVisitSettings };
    }
    function teardown() {
      if (!current) return;
      const { panel, timer, restoreVisitSettings } = current;
      current = null;
      clearInterval(timer);
      restoreVisitSettings();
      panel.remove();
    }
    scan();
    activeCleanup3 = () => {
      observer.disconnect();
      teardown();
      removeStyles();
      activeCleanup3 = null;
    };
    return activeCleanup3;
  }
  function injectStyles3(doc) {
    try {
      if (typeof doc.adoptedStyleSheets !== "undefined" && typeof CSSStyleSheet === "function") {
        const sheet = new CSSStyleSheet();
        sheet.replaceSync(AUDIOSETUP_CSS);
        doc.adoptedStyleSheets = [...doc.adoptedStyleSheets, sheet];
        return () => {
          doc.adoptedStyleSheets = doc.adoptedStyleSheets.filter((s2) => s2 !== sheet);
        };
      }
    } catch {
    }
    const el = doc.createElement("style");
    el.setAttribute(PANEL_ATTR2, "styles");
    el.textContent = AUDIOSETUP_CSS;
    doc.head.appendChild(el);
    return () => el.remove();
  }
  if (typeof document !== "undefined" && typeof window !== "undefined") {
    const start2 = () => {
      initAudioSetup();
    };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start2, { once: true });
    else start2();
  }

  // js/ui/beatbridge.js
  init_app();
  init_workspace();

  // js/core/beatbridge.js
  init_constants();
  init_model();
  init_music();
  init_limits();
  init_schema();
  var BRIDGE_EXT_VERSION = 1;
  var BRIDGE_ROLE = "verse";
  var BRIDGE_REPEATS = 2;
  function bridgeReadiness(c) {
    if (!c || typeof c !== "object") return { ok: false, code: "no-beat" };
    const main = getPattern(c, c.main);
    if (!main) return { ok: false, code: "no-pattern" };
    if (!Array.isArray(main.events) || !main.events.length) return { ok: false, code: "empty-beat" };
    if (!Array.isArray(c.sections)) return { ok: false, code: "no-pattern" };
    if (c.sections.length >= LIMITS.maxSections) return { ok: false, code: "too-many-sections" };
    if (arrangementTicks(c) + patternTicks(main) * BRIDGE_REPEATS > LIMITS.maxArrangementTicks) {
      return { ok: false, code: "too-long" };
    }
    return { ok: true, code: null };
  }
  function bridgePreview(c) {
    const ready = bridgeReadiness(c);
    if (!ready.ok) return { ok: false, code: ready.code };
    const main = getPattern(c, c.main);
    return {
      ok: true,
      code: null,
      role: BRIDGE_ROLE,
      roleLabel: ROLE_LABELS[BRIDGE_ROLE] || BRIDGE_ROLE,
      repeats: BRIDGE_REPEATS,
      patternBars: main.bars,
      bars: main.bars * BRIDGE_REPEATS
    };
  }
  function bridgeBeat(c, { random, existingNames = [] } = {}) {
    const ready = bridgeReadiness(c);
    if (!ready.ok) return { ok: false, code: ready.code };
    let copy;
    try {
      copy = asNewCreation(c, { random, existingNames, origin: { kind: "remix", from: c.id } });
      copy.ext = { ...copy.ext || {}, bridge: { v: BRIDGE_EXT_VERSION, from: "machine", source: c.id } };
      validateExt(copy.ext);
      const r = addSection(copy, { pattern: copy.main, role: BRIDGE_ROLE, repeats: BRIDGE_REPEATS, random });
      copy = r.creation;
    } catch {
      return { ok: false, code: "model-error" };
    }
    return {
      ok: true,
      creation: copy,
      sectionId: copy.sections[copy.sections.length - 1].id,
      stages: arrangementStages(copy)
    };
  }

  // js/ui/beatbridge.js
  init_ids();
  init_names();
  var BRIDGE_ATTR = "data-beatbridge";
  var STRINGS4 = Object.freeze({
    button: "Beat bridge: send this beat to a song",
    // DRAFT WORDING — awaiting Jason's review
    dialogTitle: "Beat bridge",
    // DRAFT WORDING — awaiting Jason's review
    intro: "The bridge makes a NEW song copy from the beat machine\u2019s beat. Your beat stays exactly as it is.",
    // DRAFT WORDING — awaiting Jason's review
    becomes: "The copy wraps your beat as one section, so it has an arrangement: it can open in the full editor, export as the whole arrangement, and play on the festival live stage.",
    // DRAFT WORDING — awaiting Jason's review
    previewLine: "Your beat becomes: ",
    // DRAFT WORDING — awaiting Jason's review
    noBeat: "The beat machine\u2019s beat is not in your library yet. Make an edit on the machine first \u2014 your first change saves it there.",
    // DRAFT WORDING — awaiting Jason's review
    reasonNoBeat: "There is no beat to bridge yet.",
    // DRAFT WORDING — awaiting Jason's review
    reasonNoPattern: "That beat\u2019s main pattern could not be read, so nothing was bridged.",
    // DRAFT WORDING — awaiting Jason's review
    reasonEmptyBeat: "The beat is empty. Add some steps on the machine first.",
    // DRAFT WORDING — awaiting Jason's review
    reasonTooManySections: "That beat already has the most sections supported, so nothing was bridged.",
    // DRAFT WORDING — awaiting Jason's review
    reasonTooLong: "Bridging would make the arrangement longer than supported, so nothing was bridged.",
    // DRAFT WORDING — awaiting Jason's review
    reasonModelError: "The bridge could not be made. Nothing was changed.",
    // DRAFT WORDING — awaiting Jason's review
    bridgeAction: "Bridge this beat",
    // DRAFT WORDING — awaiting Jason's review
    studioLink: "Open the Studio\u2019s \u201CBring in a beat\u201D instead",
    // DRAFT WORDING — awaiting Jason's review
    bridgedAnnounce: "Bridged as a new song copy. Your original beat is unchanged.",
    // DRAFT WORDING — awaiting Jason's review
    cancel: "Cancel"
    // DRAFT WORDING — awaiting Jason's review
  });
  function reasonText(code) {
    switch (code) {
      case "no-beat":
        return STRINGS4.reasonNoBeat;
      case "no-pattern":
        return STRINGS4.reasonNoPattern;
      case "empty-beat":
        return STRINGS4.reasonEmptyBeat;
      case "too-many-sections":
        return STRINGS4.reasonTooManySections;
      case "too-long":
        return STRINGS4.reasonTooLong;
      default:
        return STRINGS4.reasonModelError;
    }
  }
  function machineBeat(ws) {
    const ext3 = ws && ws.ext && ws.ext.machine;
    const id = ext3 && typeof ext3.creation === "string" ? ext3.creation : null;
    return id && ws ? getCreation(ws, id) : null;
  }
  function previewText(preview) {
    if (!preview || preview.ok !== true) return "";
    return `${STRINGS4.previewLine}${preview.roleLabel}, played ${preview.repeats} times (${preview.bars} bars).`;
  }
  var activeCleanup4 = null;
  function initBeatBridge(root) {
    if (typeof document === "undefined") return () => {
    };
    if (activeCleanup4) return activeCleanup4;
    const host = root || document.getElementById("app") || document.body;
    if (!host) return () => {
    };
    let current = null;
    const observer = new MutationObserver(() => scan());
    observer.observe(host, { childList: true, subtree: true });
    function scan() {
      const view = host.querySelector("article.machine");
      if (current && current.view === view) return;
      teardown();
      if (view) current = attach(view);
    }
    function attach(view) {
      const nav = view.querySelector("nav.machine-links");
      if (!nav || nav.querySelector(`[${BRIDGE_ATTR}]`)) return null;
      const btn = button(STRINGS4.button, () => openBridgeDialog(), { class: "btn", [BRIDGE_ATTR]: "button" });
      nav.appendChild(btn);
      return { view, btn };
    }
    function teardown() {
      if (!current) return;
      current.btn.remove();
      current = null;
    }
    scan();
    activeCleanup4 = () => {
      observer.disconnect();
      teardown();
      activeCleanup4 = null;
    };
    return activeCleanup4;
  }
  function openBridgeDialog() {
    const beat = machineBeat(app.ws);
    const body = [
      h("p", null, STRINGS4.intro),
      h("p", { class: "small muted" }, STRINGS4.becomes)
    ];
    let confirmAction = null;
    if (!beat) {
      body.push(h("p", { class: "note warn", role: "status" }, STRINGS4.noBeat));
    } else {
      const preview = bridgePreview(beat);
      if (!preview.ok) {
        body.push(h("p", { class: "note warn", role: "status" }, reasonText(preview.code)));
      } else {
        body.push(h("p", { class: "note ok", role: "status" }, previewText(preview)));
        body.push(h(
          "p",
          { class: "small muted" },
          pageLink("studio.html#/songs", STRINGS4.studioLink, { class: "btn small" })
        ));
        confirmAction = (close) => button(STRINGS4.bridgeAction, () => {
          const r = bridgeBeat(beat, { random: defaultRandom, existingNames: allNames(app.ws) });
          if (!r.ok) {
            announce(reasonText(r.code));
            close();
            return;
          }
          update((ws) => putCreation(ws, r.creation));
          announce(`${STRINGS4.bridgedAnnounce} ${renderName(r.creation.name)}.`);
          close();
          location.hash = `#/studio/${r.creation.id}`;
        }, { class: "btn primary", [BRIDGE_ATTR]: "confirm" });
      }
    }
    openDialog({
      title: STRINGS4.dialogTitle,
      body,
      actions: (close) => [
        confirmAction ? confirmAction(close) : null,
        button(STRINGS4.cancel, () => close(), { class: "btn" })
      ].filter(Boolean)
    });
  }
  if (typeof document !== "undefined" && typeof window !== "undefined") {
    const start2 = () => {
      initBeatBridge();
    };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start2, { once: true });
    else start2();
  }

  // js/main.js
  async function start() {
    let started = false;
    try {
      installPointerGuard();
      const { main } = buildShell(document.getElementById("app"));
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
      installBackupNudge();
      let conflictShown = false;
      onChange((kind) => {
        if (kind === "save" && app.save.status === "conflict" && !conflictShown) {
          conflictShown = true;
          openConflictDialog();
        }
        if (app.save.status !== "conflict") conflictShown = false;
      });
      onChange(() => queueMicrotask(() => {
        const fresh = app.mode === "writer" && !app.hold ? newSkins(app.ws) : [];
        if (!fresh.length) return;
        update((ws) => withLook(ws, { seen: fresh }));
        const msg = fresh.map((id) => `New machine skin: ${SKINS.find((s2) => s2.id === id).title}.`).join(" ");
        for (const id of fresh) toast(`New machine skin: ${SKINS.find((s2) => s2.id === id).title}. Pick it on the beat machine.`);
        announce(`${msg} Pick it on the beat machine.`);
      }));
      onMediaChange(matchMedia("(prefers-reduced-motion: reduce)"), applySettings);
      keepFocusIn(main);
      startRouter(main);
      started = true;
      if (new URLSearchParams(location.search).has("test")) {
        const mods = {
          app,
          engine,
          app_mod: await Promise.resolve().then(() => (init_app(), app_exports)),
          model: await Promise.resolve().then(() => (init_model(), model_exports)),
          workspace: await Promise.resolve().then(() => (init_workspace(), workspace_exports)),
          timeline: await Promise.resolve().then(() => (init_timeline(), timeline_exports)),
          wav: await Promise.resolve().then(() => (init_wav(), wav_exports)),
          graph: await Promise.resolve().then(() => (init_graph(), graph_exports)),
          build: await Promise.resolve().then(() => (init_build(), build_exports))
        };
        window.__dtb = mods;
      }
      registerOffline();
      document.documentElement.dataset.ready = "true";
    } catch (err) {
      if (started) console.error(err);
      else showStartFailure(err, "Drop the Beat");
    }
  }
  start();
})();
