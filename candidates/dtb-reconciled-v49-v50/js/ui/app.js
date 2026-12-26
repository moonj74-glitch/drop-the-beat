// Application state: the in-memory workspace, edit generations, autosave and storage mode.
import { SAVE } from '../core/constants.js';
import { newWorkspace } from '../core/workspace.js';
import { withGoldRolls, goldFound } from '../core/gold.js';
import { encodeCode } from '../core/codes.js';
import { Store } from '../storage/store.js';
import { openBrowserStorage, legacyKeysPresent } from '../storage/adapter.js';
import { acquireWriterLock } from '../storage/lock.js';
import { engine } from '../audio/engine.js';

const AUTOSAVE_MS = 600;

export const app = {
  ws: null,
  generation: 0, // bumps on every workspace mutation
  savedGeneration: 0, // highest generation confirmed SAVED
  mode: 'starting', // writer | read-only | memory
  modeReason: null,
  hold: null, // { kind: 'damaged', text } — writes paused until the person decides
  futureText: null,
  damaged: null,
  recoveredNote: null,
  legacyKeys: [],
  save: { status: 'idle', reason: null, backup: null, storedText: null },
  store: null,
  listeners: new Set(),
  testMode: false,
};

let saveTimer = null;
let saving = false;
let again = false;

export function onChange(fn) {
  app.listeners.add(fn);
  return () => app.listeners.delete(fn);
}
function notify(kind) {
  for (const fn of app.listeners) {
    try { fn(kind); } catch (e) { console.error(e); }
  }
}

export const isDirty = () => app.generation > app.savedGeneration;

// Apply a pure workspace transformation. `reward: false` for imports and restores, which
// bring in finished work but finish nothing new.
export function update(fn, { save = true, reward = true } = {}) {
  let next = fn(app.ws);
  if (!next || next === app.ws) return false;
  if (reward) next = withGoldRolls(app.ws, next);
  const found = reward && !goldFound(app.ws) && goldFound(next); // only a roll is news, never an import
  app.ws = next;
  app.generation++;
  if (save) scheduleSave();
  else if (app.save.status === 'saved') app.save = { ...app.save, status: 'dirty' };
  notify('ws');
  if (found) notify('gold');
  return true;
}

function canWrite() {
  return app.mode === 'writer' && !app.hold && app.store && app.store.writable;
}

export function scheduleSave(delay = AUTOSAVE_MS) {
  if (!canWrite()) { notify('save'); return; }
  if (app.save.status === 'unknown' || app.save.status === 'conflict') { notify('save'); return; }
  if (isDirty() && app.save.status !== 'saving') app.save = { ...app.save, status: 'dirty' };
  clearTimeout(saveTimer);
  saveTimer = setTimeout(saveNow, delay);
  notify('save');
}

export async function saveNow() {
  clearTimeout(saveTimer);
  if (!canWrite()) return null;
  if (saving) { again = true; return null; }
  if (!isDirty()) return null;
  saving = true;
  app.save = { ...app.save, status: 'saving' };
  notify('save');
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

// After the first confirmed save, ask the browser once not to clear site storage under
// pressure. Best effort: a refusal, an error or no support never affects saving.
let persistAsked = false;
function askPersist() {
  if (persistAsked) return;
  persistAsked = true;
  try {
    const p = globalThis.navigator && navigator.storage && navigator.storage.persist ? navigator.storage.persist() : null;
    if (p && p.catch) p.catch(() => {});
  } catch { /* unsupported or refused: saving carries on */ }
}

// Callers compare the explicit status. An older acknowledgement leaves newer edits dirty.
function handleResult(r) {
  if (r.status === SAVE.SAVED) {
    askPersist();
    app.savedGeneration = Math.max(app.savedGeneration, r.generation);
    app.save = { status: isDirty() ? 'dirty' : 'saved', reason: null, backup: r.backup, storedText: null };
  } else if (r.status === SAVE.NOT_WRITTEN) {
    if (r.reason === 'conflict') app.save = { status: 'conflict', reason: r.reason, backup: r.backup, storedText: r.storedText };
    else if (r.reason === 'unknown-unresolved') enterRecoveryFromStore();
    else app.save = { status: 'not-written', reason: r.reason, backup: r.backup, storedText: null };
  } else if (r.status === SAVE.UNKNOWN) {
    app.save = { status: 'unknown', reason: r.reason, backup: r.backup, storedText: app.store.storedText() };
    setTimeout(() => { if (app.save.status === 'unknown') reconcile(); }, 1500);
  }
  notify('save');
}

// An UNKNOWN outcome is still open in the store: show (or keep showing) the recovery state
// instead of a plain "not saved" that would lead back into the same refusal.
function enterRecoveryFromStore() {
  app.save = { ...app.save, status: 'unknown', reason: 'unresolved', storedText: app.store.storedText() };
}

// Re-read storage after an UNKNOWN outcome. Never writes. Resolves only on an exact
// candidate readback; anything else stays an explicit decision for the person.
export function reconcile() {
  if (!app.store) return null;
  const r = app.store.reconcile();
  if (r.resolved) {
    if (r.status === SAVE.SAVED) { app.savedGeneration = Math.max(app.savedGeneration, r.generation); askPersist(); }
    app.save = { status: isDirty() ? 'dirty' : 'saved', reason: null, backup: app.save.backup, storedText: null };
    notify('save');
    if (isDirty()) scheduleSave(100);
  } else if (r.reason === 'conflict') {
    app.save = { ...app.save, status: 'conflict', reason: 'conflict-after-unknown', storedText: r.storedText };
    notify('save');
  } else {
    app.save = { ...app.save, status: 'unknown', reason: r.reason, storedText: r.storedText };
    notify('save');
  }
  return r;
}

export const inRecovery = () => app.save.status === 'unknown' || app.save.status === 'conflict';

// On pagehide, write at once (not after a promise turn) through the same store path. Same guards as saveNow and
// never during save recovery. If another write is still queued, it falls back to the usual saveNow. (review V1)
function saveOnPageHide() {
  if (!isDirty() || !canWrite() || saving || inRecovery()) return null;
  if (typeof app.store.commitSync !== 'function') return null;
  const result = app.store.commitSync(app.ws, app.generation);
  if (!result) { saveNow(); return null; }
  clearTimeout(saveTimer);
  handleResult(result);
  return result;
}

// Explicit recovery: adopt the stored version the person saw (confirmation happens in the UI).
// Returns { ok } or { ok: false, reason }; a changed store refreshes what the person sees.
export function useStoredVersion() {
  const seen = app.save.storedText !== undefined ? app.save.storedText : app.store.storedText();
  const r = app.store.recoverUseStored({ seenStoredText: seen });
  if (!r.ok) {
    app.save = { ...app.save, recoveryError: r.reason, storedText: r.storedText !== undefined ? r.storedText : app.save.storedText };
    notify('save');
    return r;
  }
  app.ws = r.ws;
  app.generation++;
  app.savedGeneration = app.generation;
  app.save = { status: 'saved', reason: null, backup: null, storedText: null };
  notify('ws');
  notify('save');
  return r;
}

// Explicit recovery: save current work over the stored version the person saw. Only the
// captured generation is acknowledged; edits made meanwhile stay dirty. On failure the
// recovery state (choices and downloads) stays in place.
export async function keepMyVersion({ allowUnpreservedDamage = false } = {}) {
  const prior = app.save;
  const seen = prior.storedText !== undefined ? prior.storedText : app.store.storedText();
  app.save = { ...prior, recovering: true };
  notify('save');
  const captured = app.generation;
  const r = await app.store.recoverKeepMine(app.ws, captured, { seenStoredText: seen, allowUnpreservedDamage });
  if (r.status === SAVE.SAVED) {
    app.savedGeneration = Math.max(app.savedGeneration, r.generation);
    askPersist();
    app.save = { status: isDirty() ? 'dirty' : 'saved', reason: null, backup: r.backup, storedText: null };
    notify('save');
    if (isDirty()) scheduleSave(100);
    return r;
  }
  if (r.status === SAVE.UNKNOWN) {
    app.save = { status: 'unknown', reason: r.reason, backup: r.backup, storedText: app.store.storedText(), recoveryError: 'unconfirmed' };
    notify('save');
    return r;
  }
  // NOT_WRITTEN: stay in recovery with the reason; a changed store shows the new version.
  const keepStatus = prior.status === 'unknown' || prior.status === 'conflict' ? prior.status : 'conflict';
  app.save = { ...prior, status: r.reason === 'stored-changed' ? 'conflict' : keepStatus, recovering: false, recoveryError: r.reason, storedText: r.storedText !== undefined ? r.storedText : seen };
  notify('save');
  return r;
}

export function retrySave() {
  if (app.store && app.store.unknown) { enterRecoveryFromStore(); notify('save'); return; }
  if (app.save.status === 'not-written') app.save = { ...app.save, status: 'dirty' };
  scheduleSave(0);
}

export function workspaceCode(ws = app.ws) {
  return encodeCode('W', ws);
}

export function releaseHold() {
  app.hold = null;
  if (app.store && app.mode === 'writer') app.store.writable = true;
  notify('mode');
  if (isDirty()) scheduleSave(0);
}

// ---- startup -------------------------------------------------------------------

export async function boot({ adapterOverride, lockOverride } = {}) {
  let adapter = adapterOverride || null;
  if (!adapter) {
    try { adapter = openBrowserStorage(); } catch { adapter = null; }
  }
  if (!adapter) {
    app.ws = newWorkspace();
    app.mode = 'memory';
    app.modeReason = 'storage-blocked';
    notify('mode');
    return;
  }
  app.legacyKeys = legacyKeysPresent();
  const store = new Store({ adapter });
  app.store = store;
  const lock = lockOverride ? await lockOverride() : await acquireWriterLock({ onLaterAcquired: becomeWritable });
  const loaded = store.load();
  let ws = null;
  if (loaded.kind === 'loaded') ws = loaded.ws;
  else if (loaded.kind === 'recovered') { ws = loaded.ws; app.recoveredNote = loaded.reason; app.damaged = loaded.damaged; }
  else if (loaded.kind === 'damaged') { app.damaged = loaded.damaged; }
  else if (loaded.kind === 'future') { app.futureText = loaded.text; ws = loaded.backupWs; }
  else if (loaded.kind === 'unavailable') { app.mode = 'memory'; app.modeReason = 'storage-blocked'; }
  app.ws = ws || newWorkspace();
  app.generation = 0;
  app.savedGeneration = 0;

  if (app.mode !== 'memory') {
    if (loaded.kind === 'future') { app.mode = 'memory'; app.modeReason = 'future'; }
    else if (lock.mode === 'writer') app.mode = 'writer';
    else if (lock.mode === 'busy') { app.mode = 'read-only'; app.modeReason = 'other-tab'; }
    else { app.mode = 'memory'; app.modeReason = 'no-locks'; }
  }
  if (app.damaged && !app.damaged.quarantined) app.hold = { kind: 'damaged' };
  store.writable = app.mode === 'writer' && !app.hold;
  app.save = { status: loaded.kind === 'empty' ? 'idle' : 'saved', reason: null, backup: null, storedText: null };
  engine.setListeningGain(app.ws.settings.volume);
  notify('mode');
}

// A read-only tab that later gets the writer lock: re-read and revalidate storage
// without discarding this tab's unsaved work.
function becomeWritable() {
  if (!app.store || app.mode !== 'read-only') return;
  const rv = app.store.revalidate();
  app.mode = 'writer';
  app.modeReason = null;
  if (rv.kind === 'unchanged') {
    app.store.writable = !app.hold;
    notify('mode');
    if (isDirty()) scheduleSave(0);
    return;
  }
  if (rv.kind === 'changed') {
    app.store.writable = !app.hold;
    if (!isDirty()) {
      // Nothing local to lose: adopt the newer stored version.
      app.save = { ...app.save, storedText: rv.text };
      useStoredVersion();
    } else {
      app.save = { status: 'conflict', reason: 'stored-changed', backup: null, storedText: rv.text };
    }
    notify('mode');
    notify('save');
    return;
  }
  if (rv.kind === 'future') { app.mode = 'memory'; app.modeReason = 'future'; app.futureText = rv.text; }
  if (rv.kind === 'damaged') { app.hold = { kind: 'damaged' }; app.damaged = { text: rv.text, quarantined: false, error: 'Stored data changed and cannot be read.' }; }
  if (rv.kind === 'unavailable') { app.mode = 'memory'; app.modeReason = 'storage-blocked'; }
  if (rv.kind === 'changed-absent') { app.store.expected = { kind: 'none' }; app.store.writable = !app.hold; if (isDirty() && canWrite()) scheduleSave(0); }
  notify('mode');
}

if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', () => {
    // Best effort only; never advertised as guaranteed.
    saveOnPageHide();
  });
  // phones often hide a page and never fire pagehide (review P11)
  if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden' && isDirty() && canWrite() && !saving && !inRecovery()) saveNow();
  });
}
