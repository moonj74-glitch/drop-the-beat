// Random identifiers and generated names. Pure apart from the injected random source.
const B32 = 'abcdefghijklmnopqrstuvwxyz234567';

export function defaultRandom(n) {
  const bytes = new Uint8Array(n);
  globalThis.crypto.getRandomValues(bytes);
  return bytes;
}

export function randomToken(length, random = defaultRandom) {
  const bytes = random(length);
  let out = '';
  for (let i = 0; i < length; i++) out += B32[bytes[i] & 31];
  return out;
}

export const ID_PATTERNS = Object.freeze({
  creation: /^c_[a-z2-7]{16}$/,
  pattern: /^p_[a-z2-7]{12}$/,
  section: /^s_[a-z2-7]{8}$/,
  commit: /^[a-z2-7]{10}$/,
});

export const newCreationId = (random) => 'c_' + randomToken(16, random);
export const newPatternId = (random) => 'p_' + randomToken(12, random);
export const newSectionId = (random) => 's_' + randomToken(8, random);
export const newCommitId = (random) => randomToken(10, random);

// Deterministic ids for built-in example content (never persisted as user work).
export function seededId(prefix, length, seed) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  let out = '';
  for (let i = 0; i < length; i++) {
    h ^= h << 13; h >>>= 0;
    h ^= h >>> 17;
    h ^= h << 5; h >>>= 0;
    out += B32[h & 31];
  }
  return prefix + out;
}

// Deterministic PRNG for noise and dither.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
