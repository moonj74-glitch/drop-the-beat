// Validation and render-resource limits.
//
// How these numbers were set (see docs/LIMITS.md and tests/fixtures/make-fixtures.mjs):
// 1. SUPPORTED editor capabilities are product choices for v0.1 (pattern length, pattern
//    count, grid densities, arrangement length, tempo range, ext allowance).
// 2. The largest creation those editors can produce is generated as a fixture.
// 3. Count/byte limits are the fixture's measured size × 2 headroom, rounded up.
// 4. Parse depth is derived from the schema's fixed structural nesting plus the ext
//    allowance, so it never depends on itself.
// Limits apply per document / per code. There is no library-size (creation count) limit;
// the library is bounded only by real storage capacity.

export const SUPPORTED = Object.freeze({
  maxPatternBars: 4, // editors offer 1–4 bar patterns
  maxPatterns: 8, // patterns per creation
  maxSections: 64,
  maxRepeats: 16,
  maxArrangementBars4: 128, // longest arrangement, measured in 4/4 bars
  tempoMin: 40, tempoMax: 240, // validator range (UI offers 60–180)
  // densest bar the v0.1 editors can produce (4/4): 6 drum lanes × 16 + bass 16 + melody 8 + one held triad 3
  densestBarEvents: 6 * 16 + 16 + 8 + 3,
  extMaxDepth: 8, // product allowance for retained extension data
  extMaxNodes: 2000,
  extMaxBytes: 16384,
});

const HEADROOM = 2;
const BAR_TICKS_44 = 384;
// 123 events/bar × 4 bars × 2 = 984 → rounded up to 1000
const MAX_EVENTS_PER_PATTERN = Math.ceil((SUPPORTED.densestBarEvents * SUPPORTED.maxPatternBars * HEADROOM) / 100) * 100;

export const LIMITS = Object.freeze({
  maxPatternTicks: SUPPORTED.maxPatternBars * BAR_TICKS_44, // 1536
  maxBarsPerPattern: 16, // with small meters (e.g. 1/4) a pattern may hold more bars within maxPatternTicks
  maxPatterns: SUPPORTED.maxPatterns,
  maxSections: SUPPORTED.maxSections,
  maxRepeats: SUPPORTED.maxRepeats,
  maxArrangementTicks: SUPPORTED.maxArrangementBars4 * BAR_TICKS_44, // 49152
  maxEventsPerPattern: MAX_EVENTS_PER_PATTERN,
  maxEventsPerCreation: MAX_EVENTS_PER_PATTERN * SUPPORTED.maxPatterns, // 8000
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
  maxCreationsWithoutCountCap: Infinity,
});

// Structural nesting (containers) of the deepest schema path, counted inside a save code:
// code{1} data{2} progress{3} drafts[4] item{5} creation{6} patterns[7] pattern{8} ext → +extMaxDepth
export const STRUCTURAL_DEPTH_TO_PATTERN = 8;
export const MAX_PARSE_DEPTH = STRUCTURAL_DEPTH_TO_PATTERN + SUPPORTED.extMaxDepth + 2; // 18

// Every JSON value needs at least one byte plus a separator, so nodes ≤ bytes/2 + 1.
// This bound can never reject a document that is within the byte limit.
export const nodeLimitForBytes = (bytes) => Math.floor(bytes / 2) + 2;

// Render resources. Longest supported render: 128 bars of 4/4 at 40 BPM = 768 s, plus tails.
export const RENDER = Object.freeze({
  sampleRate: 44100,
  channels: 2,
  maxSeconds: 768 + 2,
  // Estimated bytes = float render buffer + 16-bit WAV. Above this budget the app reports
  // that this device cannot export the creation in one piece; it never shortens it.
  defaultBudgetBytes: 320 * 1024 * 1024,
  lowMemoryBudgetBytes: 160 * 1024 * 1024,
  tailExtendSeconds: 1,
  tailExtendAttempts: 3,
  silenceThreshold: 1e-4, // −80 dBFS
  tailGuardSeconds: 0.05,
});

export const MAX_CODE_CHARS = Object.freeze({
  W: Math.ceil((LIMITS.maxWorkspaceBytes + 256) * 4 / 3) + 64,
  C: Math.ceil((LIMITS.maxCreationBytes + 256) * 4 / 3) + 64,
});
