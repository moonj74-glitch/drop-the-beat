# Storage and save codes

## Keys
- The game uses `drop-the-beat.save.v1`, `drop-the-beat.backup.v1` and `drop-the-beat.quarantine.v1`.
- `riffcity.*` keys are never written or removed. The adapter refuses them.
- The game only checks whether `riffcity.*` keys exist, to show a notice.

## Modes
- **Writer**: holds the Web Locks lock `drop-the-beat.writer` for the life of the tab.
- **Read-only**: another tab holds the lock. Edits stay in memory. When the lock frees up, this tab re-reads and revalidates storage and keeps its own unsaved work. If the stored data changed, that becomes a conflict for the person to decide.
- **Memory-only**: used when storage is blocked, Web Locks are missing, or the stored data is from a newer schema. The status warns that changes are lost on reload unless exported.

## Commit outcomes (`js/storage/store.js`)
- Writes go through one queue.
- Before each write, the store checks that the primary still holds the expected value: its own last verified commit, nothing, or known-damaged text. Anything else is NOT_WRITTEN with reason `conflict`, and nothing is overwritten.
- The backup is rotated only from a valid primary. Backup failure is reported separately.
- QuotaExceededError or SecurityError means **NOT_WRITTEN**. A readback match means **SAVED**. A readback mismatch or error means **UNKNOWN**.
- UNKNOWN blocks every ordinary write: autosave, Retry and backup rotation. The captured candidate (and any earlier unconfirmed candidates) and the current work stay in memory.
- `reconcile()` only reads. It resolves **only** when storage holds exactly the captured candidate; that acknowledges the candidate's generation as SAVED.
- **Seeing the previous stored value does not resolve UNKNOWN.** Nothing is rewritten automatically, including the old candidate. The state stays unresolved (reason `unconfirmed`) until the person chooses.
- Any other stored value is a `conflict`, which is also unresolved.
- Leaving an unresolved state (after UNKNOWN or an ordinary conflict) takes an explicit, confirmed choice on the Save codes page:
  - **Keep my version**: `recoverKeepMine`. Under the writer lock it re-reads storage. If the stored text differs from the version the person was shown, it writes nothing and shows the new version (`stored-changed`).
    - Newer-schema data is never replaced.
    - Damaged data is copied to the quarantine slot first. If that fails, the person must explicitly choose "Keep my version anyway".
    - A valid stored version is moved to the backup slot.
    - Only the generation captured at the moment of choosing is acknowledged. Edits made meanwhile stay dirty and are saved afterwards.
  - **Use the stored version**: `recoverUseStored`. It revalidates the same way and only adopts a valid current-schema workspace. It writes nothing.
- If a recovery attempt fails (storage full, blocked, changed, unconfirmed), the recovery panel stays with the reason shown. These remain available throughout: "Download my current work", "Download the unconfirmed save", "Download the stored version" and "Check again".
- Retry never leads back into a plain "not saved" state while UNKNOWN is open; it returns to the recovery choices.
- Generations: `savedGeneration` only increases to the generation of the acknowledged capture. Newer edits stay dirty (tested).
- Saving on pagehide is best effort and is never advertised.

## Recovery
- If the primary is damaged, it is copied to the quarantine slot (only if that slot is empty) and the valid backup is loaded.
- If quarantine fails, saving pauses until the person downloads the damaged text or chooses to continue.
- Data from a newer schema is never edited or overwritten, and a download is offered.

## DTB1 codes
- Format: `DTB1:<W|C>.<base64url UTF-8 JSON>.<crc32 hex>`.
  - `W` = workspace transfer.
  - `C` = one creation.
- The payload is `{ format: "drop-the-beat.code", schemaVersion: 1, type, data }`. It is size-bounded and parsed strictly (duplicate and unsafe keys rejected).
- CRC-32 detects accidental damage only. It is **not** authentication.
- Imports show a preview first.
  - "Add creations" re-keys colliding ids and rewrites references.
  - "Replace" lists the exact changes, offers a download first and needs confirmation.
- Share links hold only a creation, in the URL fragment (`#share=DTB1:C…`). Listen writes nothing; Remix creates a new creation.
- `RIFFCITY1:` is recognized and refused, and the input is left unchanged.
