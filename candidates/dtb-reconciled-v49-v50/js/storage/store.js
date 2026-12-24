// Workspace persistence with explicit outcomes: SAVED / NOT_WRITTEN / UNKNOWN.
//
// - Writes are serialized through one queue.
// - Before every write the stored primary is compared with what this tab expects to be
//   there (its last verified commit, nothing, or known-damaged text). A mismatch means
//   another writer or damage: the write is refused (NOT_WRITTEN, reason "conflict") and
//   nothing is overwritten automatically.
// - The backup is rotated only from a primary that validates and matches the expected
//   commit; invalid primary data is never rotated over a good backup. Backup failure is
//   reported separately and never changes the primary outcome.
// - A primary write that throws QuotaExceededError/SecurityError is NOT_WRITTEN (Web
//   Storage leaves the old value). A write whose readback does not match is UNKNOWN.
// - UNKNOWN blocks further writes until reconcile() re-reads storage. Reconciliation never
//   rewrites the captured text: it only reads, compares and reports. It resolves only on
//   an exact candidate readback; seeing the previous value does not resolve it. The
//   captured candidate(s) and current work are retained in memory throughout.
// - Leaving an unresolved state takes an explicit, revalidated recovery choice:
//   recoverKeepMine (save current work over the version the person saw) or
//   recoverUseStored (adopt that version). Both refuse if storage changed meanwhile.
import { STORAGE_KEYS, SAVE, APP_VERSION } from '../core/constants.js';
import { parseStrict } from '../core/strict-json.js';
import { validateEnvelope, schemaStatus } from '../core/schema.js';
import { LIMITS, MAX_PARSE_DEPTH, nodeLimitForBytes } from '../core/limits.js';
import { newCommitId, defaultRandom } from '../core/ids.js';
import { utf8Length } from '../core/strict-json.js';

export function parseStored(text) {
  if (text === null || text === undefined) return { status: 'absent' };
  let obj;
  try {
    obj = parseStrict(text, {
      maxChars: LIMITS.maxWorkspaceBytes,
      maxDepth: MAX_PARSE_DEPTH,
      maxNodes: nodeLimitForBytes(LIMITS.maxWorkspaceBytes),
      maxStringLength: LIMITS.maxStringLength,
    });
  } catch (e) {
    return { status: 'invalid', error: e.message };
  }
  const st = schemaStatus(obj);
  if (st === 'future') return { status: 'future' };
  if (st !== 'current') return { status: 'invalid', error: 'Not a Drop the Beat workspace.' };
  try {
    validateEnvelope(obj);
  } catch (e) {
    return { status: 'invalid', error: e.message };
  }
  return { status: 'ok', ws: JSON.parse(JSON.stringify(obj)) };
}

export class Store {
  constructor({ adapter, keys = STORAGE_KEYS, random = defaultRandom } = {}) {
    this.adapter = adapter;
    this.keys = keys;
    this.random = random;
    this.expected = { kind: 'none' }; // what this tab believes the primary holds
    this.lastSeq = 0;
    this.unknown = null; // { candidateText, candidateCommit, generation, storedBefore, history }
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
      return { kind: 'unavailable', error: String(e && e.message) };
    }
    let backupText = null;
    try { backupText = this._get(this.keys.backup); } catch { backupText = null; }
    const backup = parseStored(backupText);
    const primary = parseStored(primaryText);

    if (primary.status === 'ok') {
      this.expected = { kind: 'commit', id: primary.ws.commit.id };
      this.lastSeq = primary.ws.commit.seq;
      return { kind: 'loaded', ws: primary.ws, source: 'primary' };
    }
    if (primary.status === 'absent') {
      this.expected = { kind: 'none' };
      if (backup.status === 'ok') {
        this.lastSeq = backup.ws.commit.seq;
        return { kind: 'recovered', ws: backup.ws, reason: 'The main save was missing, so the previous save was loaded.', damaged: null };
      }
      return { kind: 'empty' };
    }
    if (primary.status === 'future') {
      // Never edit or overwrite newer-version data. Keep its text for recovery export.
      return {
        kind: 'future',
        text: primaryText,
        backupWs: backup.status === 'ok' ? backup.ws : null,
      };
    }
    // Damaged primary: keep evidence, never rotate it over a good backup.
    this.expected = { kind: 'invalid', text: primaryText };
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
    if (backup.status === 'ok') {
      this.lastSeq = Math.max(this.lastSeq, backup.ws.commit.seq);
      return { kind: 'recovered', ws: backup.ws, reason: 'The main save was damaged, so the previous save was loaded.', damaged };
    }
    return { kind: 'damaged', damaged };
  }

  _matchesExpected(text, expected) {
    if (expected.kind === 'none') return text === null;
    if (expected.kind === 'invalid') return text === expected.text;
    if (expected.kind === 'commit') {
      const p = parseStored(text);
      return p.status === 'ok' && p.ws.commit.id === expected.id;
    }
    return false;
  }

  // Serialize writes. Resolves to { status, generation, reason?, backup, commit? }.
  commit(ws, generation, { overwriteConflict = false } = {}) {
    // count queued writes, so commitSync never jumps ahead of one (review V1)
    this.pending = (this.pending || 0) + 1;
    const run = () => { this.pending--; return this._commitNow(ws, generation, overwriteConflict); };
    const p = this.queue.then(run, run);
    this.queue = p.catch(() => {});
    return p;
  }

  // The same checked write as commit() (writable, not unknown, conflict check, backup rotation, readback), done at
  // once for pagehide. Writes nothing and returns null while another write is still queued. (review V1)
  commitSync(ws, generation) {
    if (this.pending) return null;
    return this._commitNow(ws, generation, false);
  }

  _commitNow(ws, generation, overwriteConflict) {
    if (!this.writable) return { status: SAVE.NOT_WRITTEN, generation, reason: 'not-writable', backup: 'SKIPPED' };
    // Ordinary writes (autosave, retry) never proceed while an outcome is UNKNOWN.
    if (this.unknown) return { status: SAVE.NOT_WRITTEN, generation, reason: 'unknown-unresolved', backup: 'SKIPPED' };
    const prepared = this._prepare(ws, generation);
    if (prepared.result) return prepared.result;

    let current;
    try {
      current = this._get(this.keys.primary);
    } catch (e) {
      return { status: SAVE.NOT_WRITTEN, generation, reason: 'unreadable', backup: 'SKIPPED' };
    }
    if (!overwriteConflict && !this._matchesExpected(current, this.expected)) {
      return { status: SAVE.NOT_WRITTEN, generation, reason: 'conflict', storedText: current, backup: 'SKIPPED' };
    }
    return this._write(prepared, current, generation);
  }

  _prepare(ws, generation) {
    const env = { ...ws, app: APP_VERSION, commit: { seq: this.lastSeq + 1, id: newCommitId(this.random) } };
    const text = JSON.stringify(env);
    if (utf8Length(text) > LIMITS.maxWorkspaceBytes) return { result: { status: SAVE.NOT_WRITTEN, generation, reason: 'too-large', backup: 'SKIPPED' } };
    const self = parseStored(text);
    if (self.status !== 'ok') return { result: { status: SAVE.NOT_WRITTEN, generation, reason: 'invalid', detail: self.error, backup: 'SKIPPED' } };
    return { env, text };
  }

  _setUnknown(text, commit, generation, storedBefore) {
    const history = this.unknown ? [...this.unknown.history, this.unknown.candidateText] : [];
    this.unknown = { candidateText: text, candidateCommit: commit, generation, storedBefore, history };
  }

  // Backup rotation (only from a valid primary), primary write and readback.
  _write({ env, text }, current, generation) {
    let backup = 'SKIPPED';
    if (current !== null && parseStored(current).status === 'ok') {
      try {
        this.adapter.set(this.keys.backup, current);
        backup = this._get(this.keys.backup) === current ? 'OK' : 'FAILED';
      } catch {
        backup = 'FAILED';
      }
    }
    const writePrimary = () => this.adapter.set(this.keys.primary, text);
    try {
      try {
        writePrimary();
      } catch (e) {
        // Storage is full only because of the backup just written. It equals the stored main
        // save, so dropping it loses nothing: the main save wins and the backup is reported.
        const quota = e && (e.name === 'QuotaExceededError' || e.code === 22);
        if (!quota || backup !== 'OK' || typeof this.adapter.remove !== 'function') throw e;
        try { this.adapter.remove(this.keys.backup); } catch { throw e; }
        backup = 'FAILED';
        writePrimary();
      }
    } catch (e) {
      const name = e && e.name;
      if (name === 'QuotaExceededError' || name === 'SecurityError' || (e && e.code === 22)) {
        return { status: SAVE.NOT_WRITTEN, generation, reason: name === 'SecurityError' ? 'blocked' : 'quota', backup };
      }
      this._setUnknown(text, env.commit, generation, current);
      return { status: SAVE.UNKNOWN, generation, reason: 'write-error', backup };
    }
    let back;
    try {
      back = this._get(this.keys.primary);
    } catch {
      this._setUnknown(text, env.commit, generation, current);
      return { status: SAVE.UNKNOWN, generation, reason: 'readback-error', backup };
    }
    if (back === text) {
      this.expected = { kind: 'commit', id: env.commit.id };
      this.lastSeq = env.commit.seq;
      this.unknown = null;
      return { status: SAVE.SAVED, generation, commit: env.commit, backup };
    }
    this._setUnknown(text, env.commit, generation, current);
    return { status: SAVE.UNKNOWN, generation, reason: 'readback-mismatch', backup };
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
      return { resolved: false, reason: 'unreadable', storedText: null, candidateText: u.candidateText };
    }
    if (current === u.candidateText) {
      this.expected = { kind: 'commit', id: u.candidateCommit.id };
      this.lastSeq = u.candidateCommit.seq;
      this.unknown = null;
      return { resolved: true, status: SAVE.SAVED, generation: u.generation };
    }
    const reason = current === u.storedBefore ? 'unconfirmed' : 'conflict';
    return { resolved: false, reason, storedText: current, candidateText: u.candidateText };
  }

  // Explicit recovery: "Keep my version". The person has seen `seenStoredText` and chose to
  // save their current work over it. Storage is re-read first (this tab holds the writer
  // lock); if it changed since, nothing is written and the new state is returned instead.
  recoverKeepMine(ws, generation, { seenStoredText, allowUnpreservedDamage = false } = {}) {
    this.pending = (this.pending || 0) + 1;
    const run = () => { this.pending--; return this._recoverKeepMineNow(ws, generation, seenStoredText, allowUnpreservedDamage); };
    const p = this.queue.then(run, run);
    this.queue = p.catch(() => {});
    return p;
  }

  _recoverKeepMineNow(ws, generation, seenStoredText, allowUnpreservedDamage) {
    if (!this.writable) return { status: SAVE.NOT_WRITTEN, generation, reason: 'not-writable', backup: 'SKIPPED' };
    let current;
    try {
      current = this._get(this.keys.primary);
    } catch {
      return { status: SAVE.NOT_WRITTEN, generation, reason: 'unreadable', backup: 'SKIPPED' };
    }
    if (current !== seenStoredText) return { status: SAVE.NOT_WRITTEN, generation, reason: 'stored-changed', storedText: current, backup: 'SKIPPED' };
    const st = parseStored(current);
    if (st.status === 'future') return { status: SAVE.NOT_WRITTEN, generation, reason: 'future', storedText: current, backup: 'SKIPPED' };
    if (st.status === 'invalid') {
      let quarantined = false;
      try {
        const q = this._get(this.keys.quarantine);
        if (q === null || q === current) {
          this.adapter.set(this.keys.quarantine, current);
          quarantined = this._get(this.keys.quarantine) === current;
        }
      } catch { quarantined = false; }
      if (!quarantined && !allowUnpreservedDamage) return { status: SAVE.NOT_WRITTEN, generation, reason: 'damaged-unpreserved', storedText: current, backup: 'SKIPPED' };
    }
    const prepared = this._prepare(ws, generation);
    if (prepared.result) return prepared.result;
    return this._write(prepared, current, generation);
  }

  // Explicit recovery: "Use the stored version". Revalidates that storage still holds the
  // version the person saw and that it is a valid, current-schema workspace. Never writes.
  recoverUseStored({ seenStoredText } = {}) {
    let current;
    try { current = this._get(this.keys.primary); } catch { return { ok: false, reason: 'unreadable' }; }
    if (current !== seenStoredText) return { ok: false, reason: 'stored-changed', storedText: current };
    const p = parseStored(current);
    if (p.status !== 'ok') return { ok: false, reason: p.status === 'future' ? 'future' : 'not-usable', storedText: current };
    this.expected = { kind: 'commit', id: p.ws.commit.id };
    this.lastSeq = p.ws.commit.seq;
    this.unknown = null;
    return { ok: true, ws: p.ws };
  }

  // Current stored text, for recovery decisions and downloads.
  storedText() {
    try { return this._get(this.keys.primary); } catch { return null; }
  }

  // A tab that becomes writable re-reads storage without discarding its own unsaved work.
  revalidate() {
    let current;
    try { current = this._get(this.keys.primary); } catch (e) { return { kind: 'unavailable' }; }
    if (this._matchesExpected(current, this.expected)) return { kind: 'unchanged' };
    const p = parseStored(current);
    if (p.status === 'ok') return { kind: 'changed', ws: p.ws, text: current };
    if (p.status === 'absent') return { kind: 'changed-absent' };
    if (p.status === 'future') return { kind: 'future', text: current };
    return { kind: 'damaged', text: current };
  }

  candidateText() {
    return this.unknown ? this.unknown.candidateText : null;
  }

  // Every unconfirmed candidate captured since the last resolution (oldest first).
  candidateTexts() {
    return this.unknown ? [...this.unknown.history, this.unknown.candidateText] : [];
  }
}
