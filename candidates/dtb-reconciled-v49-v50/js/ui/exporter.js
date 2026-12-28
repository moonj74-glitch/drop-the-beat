// WAV export dialog (RENDERING · READY · FAILED) and creation share links.
import { h, button, downloadBlob, downloadText } from './dom.js';
import { openDialog } from './dialogs.js';
import { exportWav, dbfs } from '../audio/wav.js';
import { exportMidi } from '../core/midi.js';
import { renderName } from '../core/names.js';
import { shareFragment, encodeCode } from '../core/codes.js';
import { onChange } from './app.js';

const fileSafe = (s) => s.replace(/[^A-Za-z0-9 -]/g, '').trim() || 'Drop the Beat';

export function openExportDialog(getCreation) {
  const c0 = getCreation();
  const hasArrangement = c0.sections.length > 0;
  const state = { scope: hasArrangement ? 'arrangement' : 'pattern', loops: 4, trim: 1, result: null, busy: false };
  const box = h('div', { class: 'export' });

  function render() {
    const c = getCreation();
    const stale = state.result && state.result.state === 'READY' && state.result.revision !== c.revision;
    const opts = h('fieldset', { class: 'export-opts' }, h('legend', null, 'What to export'),
      ...[1, 2, 4, 8].map((n) => h('label', { class: 'radio' },
        h('input', { type: 'radio', name: 'exp-scope', value: `loop-${n}`, checked: state.scope === 'pattern' && state.loops === n,
          on: { change: () => { state.scope = 'pattern'; state.loops = n; state.result = null; state.trim = 1; render(); } } }),
        ` Main loop × ${n}`)),
      hasArrangement ? h('label', { class: 'radio' },
        h('input', { type: 'radio', name: 'exp-scope', value: 'arrangement', checked: state.scope === 'arrangement',
          on: { change: () => { state.scope = 'arrangement'; state.result = null; state.trim = 1; render(); } } }),
        ' The whole arrangement') : null);
    const kids = [opts];
    if (state.busy) kids.push(h('p', { class: 'status', role: 'status', 'aria-busy': 'true' }, 'Rendering…'));
    else kids.push(button(state.result ? 'Render again' : 'Render WAV', () => run(), { class: 'btn primary', 'data-action': 'render' }));
    // DRAFT WORDING — awaiting Jason's review: MIDI export button + status line (section L)
    kids.push(button('Download MIDI', () => downloadMidi(getCreation()), { class: 'btn', 'data-action': 'download-midi' }));
    kids.push(h('p', { class: 'small muted', 'data-midi-status': '' }, ''));
    const r = state.result;
    if (r && !state.busy) {
      if (r.state === 'READY' && !stale) {
        kids.push(h('div', { class: 'note ok', role: 'status', 'data-export-state': 'READY' },
          h('p', null, `Ready: ${r.seconds.toFixed(1)} seconds (${(r.bytes / 1048576).toFixed(1)} MB), peak ${r.peakDb.toFixed(1)} dBFS.${r.trim < 1 ? ` Export level lowered by ${(-dbfs(r.trim)).toFixed(1)} dB.` : ''}`),
          h('div', { class: 'row' },
            button('Share or save WAV', () => share(r, c), { class: 'btn primary', 'data-action': 'share' }),
            button('Download WAV', () => download(r, c), { class: 'btn', 'data-action': 'download' })),
          h('p', { class: 'small muted', 'data-share-status': '' }, '')));
      } else if (stale) {
        kids.push(h('div', { class: 'note warn', role: 'status', 'data-export-state': 'STALE' }, 'Your creation changed after this render. Render again to export the latest version.'));
      } else if (r.state === 'FAILED') {
        kids.push(h('div', { class: 'note warn', role: 'alert', 'data-export-state': 'FAILED', 'data-reason': r.reason },
          h('p', null, r.message),
          r.reason === 'over-ceiling' ? button(`Lower the export level by ${(-r.reduceDb).toFixed(1)} dB and render again`, () => { state.trim = r.suggestedTrim; run(); }, { class: 'btn', 'data-action': 'reduce' }) : null));
      }
    }
    kids.push(h('p', { class: 'small muted' }, 'Exports keep every note and let sounds ring out fully. Your device decides where shared or downloaded files end up.'));
    // Arrow keys change a radio and trigger a rebuild. Keep the group operable.
    const scopeFocused = box.contains(document.activeElement) &&
      document.activeElement.matches('input[name="exp-scope"]');
    box.replaceChildren(...kids);
    if (scopeFocused) box.querySelector('input[name="exp-scope"]:checked')?.focus();
  }

  async function run() {
    state.busy = true;
    state.result = null;
    render();
    state.result = await exportWav(getCreation(), { scope: state.scope, loops: state.loops, trim: state.trim });
    state.busy = false;
    render();
    const focusEl = box.querySelector('[data-export-state] button, [data-export-state]');
    if (focusEl) { focusEl.tabIndex = focusEl.tabIndex < 0 ? -1 : focusEl.tabIndex; focusEl.focus(); }
  }

  const statusEl = () => box.querySelector('[data-share-status]');
  const isStale = (r) => getCreation().revision !== r.revision;
  async function share(r, c) {
    if (isStale(r)) { render(); return; }
    const file = new File([r.blob], `${fileSafe(renderName(c.name))}.wav`, { type: 'audio/wav' });
    if (navigator.canShare && navigator.share && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: renderName(c.name) });
        statusEl().textContent = 'Handed to your device.';
      } catch (e) {
        statusEl().textContent = e && e.name === 'AbortError' ? 'Share cancelled.' : 'Sharing did not work here. Use Download WAV instead.';
      }
    } else {
      download(r, c);
    }
  }
  function download(r, c) {
    if (isStale(r)) { render(); return; }
    downloadBlob(`${fileSafe(renderName(c.name))}.wav`, r.blob);
    statusEl().textContent = 'Handed to your browser’s downloads. On iPhone, look in the Files app (Downloads).';
  }
  // DRAFT WORDING — awaiting Jason's review (section L MIDI export)
  function downloadMidi(c) {
    const r = exportMidi(c, { scope: state.scope, loops: state.loops });
    const el = box.querySelector('[data-midi-status]');
    if (r.state !== 'READY') { if (el) el.textContent = r.message; return; }
    downloadBlob(`${fileSafe(renderName(c.name))}.mid`, new Blob([r.bytes], { type: 'audio/midi' }));
    if (el) el.textContent = 'Handed to your browser’s downloads. On iPhone, look in the Files app (Downloads).';
  }

  render();
  let lastRevision = c0.revision;
  const off = onChange(() => {
    const c = getCreation();
    if (c && c.revision !== lastRevision) { lastRevision = c.revision; if (!state.busy) render(); }
  });
  openDialog({ title: `Export “${renderName(c0.name)}” as WAV`, body: box, className: 'wide', onClose: off });
}

export function shareLinkFor(c) {
  const base = location.href.split('#')[0];
  return base + shareFragment(c);
}

export function openShareDialog(c) {
  let link;
  try {
    link = shareLinkFor(c);
  } catch (e) {
    openDialog({ title: 'Cannot share', body: h('p', null, e.message) });
    return;
  }
  const status = h('p', { class: 'small', role: 'status' });
  const long = link.length > 8000;
  openDialog({
    title: `Share “${renderName(c.name)}”`,
    className: 'wide',
    body: [
      h('p', null, 'This link contains only this creation — not your progress, settings or other creations. Anyone who opens it can listen and remix their own copy. You decide where it goes.'),
      h('label', { class: 'block' }, 'Link', h('textarea', { readonly: true, rows: '3', class: 'code', value: link, 'data-share-link': '' })),
      long ? h('p', { class: 'note warn' }, 'This link is long, so some apps may cut it off. You can also download a creation code file.') : null,
      status,
    ],
    actions: (close) => [
      navigator.share ? button('Share link…', async () => {
        try { await navigator.share({ url: link, title: renderName(c.name) }); status.textContent = 'Handed to your device.'; }
        catch (e) { status.textContent = e && e.name === 'AbortError' ? 'Share cancelled.' : 'Sharing did not work here. Copy the link instead.'; }
      }, { class: 'btn primary' }) : null,
      button('Copy link', async () => {
        try { await navigator.clipboard.writeText(link); status.textContent = 'Link copied.'; }
        catch { status.textContent = 'Copy was blocked. Select the link text and copy it yourself.'; }
      }, { class: 'btn' }),
      button('Download creation code', () => { downloadText(`${fileSafe(renderName(c.name))} creation code.txt`, encodeCode('C', c)); status.textContent = 'Handed to your browser’s downloads.'; }, { class: 'btn' }),
      button('Close', () => close(), { class: 'btn' }),
    ].filter(Boolean),
  });
}
