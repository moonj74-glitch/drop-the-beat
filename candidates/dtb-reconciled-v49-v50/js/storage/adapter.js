// Storage adapters. Tests inject failing / misbehaving adapters through the same interface.
import { LEGACY_KEY_PREFIX, STORAGE_KEYS } from '../core/constants.js';

function guardKey(key) {
  if (typeof key !== 'string' || key.startsWith(LEGACY_KEY_PREFIX)) {
    throw new Error('Refusing to write a legacy or invalid key.');
  }
}

export function localStorageAdapter(ls) {
  return {
    kind: 'localStorage',
    get: (k) => ls.getItem(k),
    set: (k, v) => {
      guardKey(k);
      ls.setItem(k, v);
    },
    remove: (k) => {
      guardKey(k);
      ls.removeItem(k);
    },
  };
}

// Throws (SecurityError etc.) when storage is blocked; callers fall back to memory-only.
export function openBrowserStorage() {
  const ls = globalThis.localStorage;
  const probe = '__drop-the-beat.probe';
  try {
    ls.setItem(probe, '1');
    ls.removeItem(probe);
  } catch (e) {
    // Full is not the same as blocked: a save that is already here still opens. New saves then fail with their own message.
    if (ls.getItem(STORAGE_KEYS.primary) === null && ls.getItem(STORAGE_KEYS.backup) === null) throw e;
  }
  return localStorageAdapter(ls);
}

export function memoryAdapter(initial = {}) {
  const m = new Map(Object.entries(initial));
  return {
    kind: 'memory',
    map: m,
    get: (k) => (m.has(k) ? m.get(k) : null),
    set: (k, v) => {
      guardKey(k);
      m.set(k, String(v));
    },
    remove: (k) => {
      guardKey(k);
      m.delete(k);
    },
  };
}

// Existence check only: legacy data is never parsed, modified or removed.
export function legacyKeysPresent(ls = globalThis.localStorage) {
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
