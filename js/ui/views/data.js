// Save codes, imports with previews, storage status and recovery.
import { h, button, announce, downloadText } from '../dom.js';
import { app, update, workspaceCode, reconcile, useStoredVersion, keepMyVersion, retrySave, releaseHold, isDirty } from '../app.js';
import { confirmDialog, openDialog } from '../dialogs.js';
import { flushBeforeLeave } from '../leave.js';
import { decodeCode, encodeCode } from '../../core/codes.js';
import { addCreationsFrom, replacementPreview, allNames } from '../../core/workspace.js';
import { renderName } from '../../core/names.js';
import { defaultRandom } from '../../core/ids.js';
import { remix } from '../../core/model.js';

const today = () => new Date().toISOString().slice(0, 10);

export function downloadWorkspace(label = 'workspace') {
  downloadText(`Drop the Beat ${label} ${today()}.txt`, workspaceCode());
  announce('Workspace code handed to your browser’s downloads.');
}

export function dataView(main) {
  const out = h('textarea', { class: 'code', rows: '4', readonly: true, 'aria-label': 'Workspace code', 'data-export-code': '' });
  const input = h('textarea', { class: 'code', rows: '4', 'aria-label': 'Paste a code', 'data-import-code': '', placeholder: 'Paste a DTB1: code here' });
  const preview = h('div', { class: 'import-preview', 'aria-live': 'polite' });
  const status = h('p', { class: 'small', role: 'status' });
  input.addEventListener('input', () => preview.replaceChildren());

  function showPreview() {
    const text = input.value;
    const r = decodeCode(text);
    if (!r.ok) {
      preview.replaceChildren(h('p', { class: 'note warn', role: 'alert', 'data-import-error': r.code }, r.message), h('p', { class: 'small muted' }, 'Nothing was changed. Your pasted text is still in the box.'));
      return;
    }
    if (r.type === 'C') {
      const c = r.data;
      preview.replaceChildren(h('div', { class: 'note' },
        h('p', null, `This is one creation: “${renderName(c.name)}”. Adding it creates a new copy in your library with its own identity. Nothing else changes.`),
        button('Add to my library', () => {
          const copy = remix(c, { random: defaultRandom, existingNames: allNames(app.ws) });
          copy.origin = { kind: 'import' };
          update((ws) => ({ ...ws, creations: [...ws.creations, copy] }));
          preview.replaceChildren(h('p', { class: 'note ok' }, `Added “${renderName(copy.name)}”.`));
          input.value = '';
        }, { class: 'btn primary', 'data-action': 'import-add-one' })));
      return;
    }
    const incoming = r.data;
    const generation = app.generation;
    const pv = replacementPreview(app.ws, incoming);
    preview.replaceChildren(h('div', { class: 'note' },
      h('p', null, `This workspace code has ${incoming.creations.length} creation${incoming.creations.length === 1 ? '' : 's'} and ${pv.progress.doneAfter} completed step${pv.progress.doneAfter === 1 ? '' : 's'}. Choose what to do:`),
      h('h3', null, 'Option 1: add its creations'),
      h('p', { class: 'small' }, 'Copies its creations into your library. Creations with the same internal identity get new identities (references between them are updated). Your progress and settings stay as they are.'),
      button(`Add ${incoming.creations.length} creation${incoming.creations.length === 1 ? '' : 's'}`, () => {
        const res = addCreationsFrom(app.ws, incoming.creations, defaultRandom);
        update(() => res.workspace);
        preview.replaceChildren(h('p', { class: 'note ok' }, `Added ${res.added.length} creation${res.added.length === 1 ? '' : 's'}${res.remapped ? ` (${res.remapped} given new identities)` : ''}.`));
        input.value = '';
      }, { class: 'btn', 'data-action': 'import-add' }),
      h('h3', null, 'Option 2: replace this workspace'),
      h('p', { class: 'small' }, 'Replaces everything in this browser with the code’s workspace. Exactly what changes:'),
      h('ul', { class: 'small', 'data-replace-preview': '' },
        h('li', null, `Creations removed: ${pv.removed.length ? pv.removed.join(', ') : 'none'}`),
        h('li', null, `Creations added: ${pv.added.length ? pv.added.join(', ') : 'none'}`),
        h('li', null, `Creations replaced with the code’s version: ${pv.replaced.length ? pv.replaced.join(', ') : 'none'}`),
        h('li', null, `Completed steps: ${pv.progress.doneBefore} now → ${pv.progress.doneAfter} after`),
        h('li', null, `Stop records: ${pv.progress.stopsBefore.join(', ') || 'none'} now → ${pv.progress.stopsAfter.join(', ') || 'none'} after`),
        h('li', null, 'Lesson working drafts: replaced by the code’s drafts'),
        h('li', null, `Settings: ${pv.settings.length ? pv.settings.map((s) => `${s.label} ${s.from} → ${s.to}`).join('; ') : 'unchanged'}`)),
      button('Download my current workspace first', () => downloadWorkspace('before replace'), { class: 'btn', 'data-action': 'backup-before-replace' }),
      button('Replace this workspace…', async () => {
        const ready = () => {
          let message;
          if (input.value !== text || app.generation !== generation) message = 'The code or your workspace changed. Preview it again before replacing.';
          else if (app.mode !== 'writer' || app.hold || !app.store?.writable || ['unknown', 'conflict'].includes(app.save.status))
            message = 'This tab cannot save a replacement right now. Check Storage above, then preview your code again in the tab that can save.';
          if (message) preview.replaceChildren(h('p', { class: 'note warn', role: 'alert' }, message));
          return !message;
        };
        if (!ready()) return;
        const ok = await confirmDialog({ title: 'Replace this workspace?', body: 'Everything listed above will change. This cannot be undone unless you downloaded your current workspace.', confirmLabel: 'Replace', danger: true });
        if (!ok || !ready()) return;
        if (isDirty() && !(await flushBeforeLeave())) {
          preview.replaceChildren(h('p', { class: 'note warn', role: 'alert' }, 'The current workspace could not be saved. The replacement was not applied. Keep your backup and check Storage before retrying.'));
          return;
        }
        if (!ready()) return;
        update(() => ({ ...incoming, commit: app.ws.commit }));
        preview.replaceChildren(h('p', { class: 'note' }, 'Saving the restored workspace…'));
        const saved = await flushBeforeLeave();
        if (input.value !== text) return;
        if (saved) {
          preview.replaceChildren(h('p', { class: 'note ok' }, 'Workspace replaced and saved on this device.'));
          input.value = '';
        } else {
          preview.replaceChildren(h('p', { class: 'note warn', role: 'alert' }, 'The restore is in this tab, but saving to this device was not confirmed. Keep the backup file and this tab open. Check Storage before restarting.'));
        }
      }, { class: 'btn danger', 'data-action': 'import-replace' })));
  }

  const modeText = {
    writer: 'Saving to this browser on this device.',
    'read-only': 'Read-only: Drop the Beat is open in another tab, so this tab does not save. Close the other tab to save here.',
    memory: app.modeReason === 'future' ? 'Not saving: the stored data was made by a newer version. It is kept untouched; this tab works in memory only.'
      : app.modeReason === 'no-locks' ? 'Not saving: this browser cannot guarantee a single writer, so this tab works in memory only.'
        : 'Not saving: this browser blocked storage. Changes are lost on reload unless you export them.',
    starting: 'Starting…',
  }[app.mode];

  const recovery = [];
  if (app.damaged) {
    recovery.push(h('div', { class: 'note warn' },
      h('p', null, `Damaged save data was found (${app.damaged.error || 'unreadable'}). ${app.damaged.quarantined ? 'A copy was kept in this browser’s quarantine slot.' : 'It could not be copied to the quarantine slot.'}`),
      button('Download the damaged data', () => downloadText(`Drop the Beat damaged data ${today()}.txt`, app.damaged.text || ''), { class: 'btn small' }),
      app.hold ? button('Continue saving (the damaged data will be replaced)', async () => {
        const ok = await confirmDialog({ title: 'Continue saving?', body: 'The next save replaces the damaged data in the main save slot. Download it first if you want to keep it.', confirmLabel: 'Continue saving' });
        if (ok) { releaseHold(); location.hash = '#/data?r=' + Date.now(); }
      }, { class: 'btn small' }) : null));
  }
  if (app.futureText) {
    recovery.push(h('div', { class: 'note warn' },
      h('p', null, 'Stored data from a newer version of Drop the Beat was found. It is never edited or overwritten by this version.'),
      button('Download that data', () => downloadText(`Drop the Beat newer-version data ${today()}.txt`, app.futureText), { class: 'btn small' })));
  }
  if (app.recoveredNote) recovery.push(h('p', { class: 'note' }, app.recoveredNote));
  if (app.save.status === 'unknown' || app.save.status === 'conflict') recovery.push(recoveryPanel());

  main.append(h('article', null,
    h('h1', { tabindex: '-1' }, 'Save codes and storage'),
    h('section', null, h('h2', null, 'Storage'),
      h('p', { 'data-mode': app.mode }, modeText),
      h('p', { class: 'small muted' }, 'Browser storage is handy but not permanent: clearing site data, private browsing or the browser itself can remove it. Download a workspace code to keep a backup.'),
      app.save.backup === 'FAILED' ? h('p', { class: 'note warn' }, 'The backup copy could not be written last time (the main save is reported separately).') : null,
      app.save.status === 'not-written' ? h('p', null, button('Retry saving', () => { retrySave(); location.hash = '#/data?r=' + Date.now(); }, { class: 'btn small', 'data-action': 'retry-save' })) : null,
      ...recovery),
    h('section', null, h('h2', null, 'Export'),
      h('p', null, 'A workspace code holds your creations, progress and settings. It has a checksum that catches accidental damage; it is not a password and does not protect your data.'),
      h('div', { class: 'row' },
        button('Show workspace code', () => { out.value = workspaceCode(); out.select(); }, { class: 'btn', 'data-action': 'show-code' }),
        button('Copy workspace code', async () => { try { await navigator.clipboard.writeText(workspaceCode()); status.textContent = 'Copied.'; } catch { out.value = workspaceCode(); out.select(); status.textContent = 'Copy was blocked — the code is selected in the box.'; } }, { class: 'btn' }),
        button('Download workspace file', () => downloadWorkspace(), { class: 'btn', 'data-action': 'download-workspace' })),
      out, status),
    h('section', null, h('h2', null, 'Import'),
      h('p', null, 'Paste a workspace code or a creation code. You will see what it contains before anything changes.'),
      input,
      button('Preview', showPreview, { class: 'btn primary', 'data-action': 'preview-import' }),
      preview)));
}

const RECOVERY_ERRORS = {
  'stored-changed': 'The stored save changed again while you were deciding, so nothing was written. Check the stored version below, then choose again.',
  quota: 'Saving failed: this browser’s storage is full. Download your work, free some space (for example by deleting exported creations), then choose again.',
  blocked: 'Saving failed: this browser blocked storage. Download your work to keep it.',
  unreadable: 'Storage could not be read just now. Try again, or download your work.',
  future: 'The stored save was made by a newer version of Drop the Beat, so this version will not replace or load it. Download your work to keep it.',
  'not-usable': 'The stored save cannot be loaded (it is missing or damaged). Keep your version instead, or download your work.',
  'damaged-unpreserved': 'The stored save is damaged and could not be copied to the quarantine slot. Download it first if you want it, then choose “Keep my version anyway”.',
  unconfirmed: 'The save attempt could not be confirmed. Download your work to keep a copy, then check again or choose a recovery option.',
  'too-large': 'Your workspace is too large to save in this browser. Download it to keep it.',
  'not-writable': 'This tab cannot save right now (another tab may be open). Download your work to keep it.',
};

// Recovery stays on screen — choices and downloads — until the situation is resolved.
function recoveryPanel() {
  const cands = app.store ? app.store.candidateTexts() : [];
  const stored = app.save.storedText;
  const s = app.save;
  const headline = s.status === 'unknown'
    ? (s.reason === 'unconfirmed' || s.reason === 'unresolved' || !s.reason || s.reason.startsWith('readback') || s.reason === 'write-error'
      ? 'The last save could not be confirmed. Storage does not show your latest save. Your work is safe in this tab, and autosave is paused until you choose.'
      : 'The last save could not be confirmed. Your work is safe in this tab, and autosave is paused until you choose.')
    : 'The stored save is different from what this tab expected. Your work is safe in this tab; nothing has been overwritten.';
  const refresh = () => { location.hash = '#/data?r=' + Date.now(); };
  return h('div', { class: 'note warn', 'data-recovery': s.status },
    h('p', null, headline),
    s.recoveryError ? h('p', { role: 'alert', 'data-recovery-error': s.recoveryError }, RECOVERY_ERRORS[s.recoveryError] || 'That did not work. Your work is still safe in this tab.') : null,
    h('div', { class: 'row' },
      button('Download my current work', () => downloadWorkspace('current work'), { class: 'btn small', 'data-action': 'recovery-download-current' }),
      ...cands.map((t, i) => button(cands.length > 1 ? `Download unconfirmed save ${i + 1}` : 'Download the unconfirmed save', () => downloadText(`Drop the Beat unconfirmed save ${i + 1} ${today()}.txt`, t), { class: 'btn small', 'data-action': 'recovery-download-candidate' })),
      stored ? button('Download the stored version', () => downloadText(`Drop the Beat stored version ${today()}.txt`, stored), { class: 'btn small', 'data-action': 'recovery-download-stored' }) : null,
      app.store && app.store.unknown ? button('Check again', () => { reconcile(); refresh(); }, { class: 'btn small', 'data-action': 'recovery-check' }) : null),
    h('div', { class: 'row' },
      button('Use the stored version', async () => {
        const ok = await confirmDialog({ title: 'Use the stored version?', body: 'This tab’s work will be replaced by what is stored now. Download your current work first if you want to keep it.', confirmLabel: 'Use stored version' });
        if (ok) { useStoredVersion(); refresh(); }
      }, { class: 'btn small', 'data-action': 'recovery-use-stored', disabled: !stored }),
      button(s.recoveryError === 'damaged-unpreserved' ? 'Keep my version anyway' : 'Keep my version', async () => {
        const ok = await confirmDialog({ title: 'Keep this tab’s version?', body: 'This tab’s current work will be saved over the stored version. A valid stored version is moved to the backup slot. Download it first if unsure.', confirmLabel: 'Keep my version' });
        if (ok) { await keepMyVersion({ allowUnpreservedDamage: s.recoveryError === 'damaged-unpreserved' }); refresh(); }
      }, { class: 'btn small', 'data-action': 'recovery-keep-mine' })),
    h('p', { class: 'small muted' }, 'Both choices check the stored save again before acting. If it changed in the meantime, nothing is written and you can decide again.'));
}

export function openConflictDialog() {
  openDialog({
    title: 'Your save needs a decision',
    body: [h('p', null, 'The stored save changed outside this tab (or a save could not be confirmed). Nothing has been overwritten. Choose what to keep on the Save codes page.')],
    actions: (close) => [button('Download my current work', () => downloadWorkspace('current work'), { class: 'btn' }), h('a', { class: 'btn primary', href: '#/data', on: { click: () => close() } }, 'Open Save codes')],
  });
}

export { isDirty, encodeCode };
