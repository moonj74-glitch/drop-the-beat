// Free Create: hub, beginner beat view, full editor, library, listen and shared links.
import { h, button, announce } from '../dom.js';
import { app, update } from '../app.js';
import { beatEditor, fullEditor } from '../editor.js';
import { stepGrid } from '../grid.js';
import { createDoc } from '../widgets.js';
import { exampleButton } from '../player.js';
import { confirmDialog, openDialog } from '../dialogs.js';
import { openExportDialog, openShareDialog } from '../exporter.js';
import { newCreation, remix, beginnerViewStatus, make16StepCopy, describeCreation, addSection } from '../../core/model.js';
import { getCreation, putCreation, deleteCreation, allNames } from '../../core/workspace.js';
import { renderName } from '../../core/names.js';
import { decodeCode } from '../../core/codes.js';
import { defaultRandom } from '../../core/ids.js';
import { DRUM_TRACKS, SIXTEENTH, TRACK_LABELS } from '../../core/constants.js';
import { LIMITS } from '../../core/limits.js';
import { svg, s } from '../art.js';
import { pageLink } from '../leave.js';

const ORIGIN_LABEL = { lesson: 'from a lesson', free: 'Free Create', remix: 'remix', copy16: '16-step copy', import: 'imported', example: 'example' };

function libraryDoc(id) {
  return createDoc({
    get: () => getCreation(app.ws, id),
    set: (c) => update((ws) => putCreation(ws, c)),
  });
}

function creationTools(id, { here } = {}) {
  const c = () => getCreation(app.ws, id);
  return [
    button('Export WAV', () => openExportDialog(c), { class: 'btn small', 'data-action': 'export' }),
    button('Share link', () => openShareDialog(c()), { class: 'btn small', 'data-action': 'share-link' }),
    button('Remix as new copy', () => doRemix(c()), { class: 'btn small', 'data-action': 'remix' }),
    here !== 'beat' ? h('a', { class: 'btn small', href: `#/beat/${id}` }, '16-step view') : null,
    here !== 'studio' ? h('a', { class: 'btn small', href: `#/studio/${id}` }, 'Full editor') : null,
  ].filter(Boolean);
}

export function doRemix(src) {
  const copy = remix(src, { random: defaultRandom, existingNames: allNames(app.ws) });
  update((ws) => putCreation(ws, copy));
  announce(`Remixed as ${renderName(copy.name)}.`);
  location.hash = beginnerViewStatus(copy).ok ? `#/beat/${copy.id}` : `#/studio/${copy.id}`;
}

export function createHub(main) {
  const newBeat = () => {
    const c = newCreation({ random: defaultRandom, existingNames: allNames(app.ws), origin: { kind: 'free' } });
    update((ws) => putCreation(ws, c));
    location.hash = `#/beat/${c.id}`;
  };
  const newSong = () => {
    let c = newCreation({ random: defaultRandom, existingNames: allNames(app.ws), origin: { kind: 'free' } });
    c = addSection(c, { pattern: c.main, role: 'verse', repeats: 2, random: defaultRandom }).creation;
    update((ws) => putCreation(ws, c));
    location.hash = `#/studio/${c.id}`;
  };
  const recent = app.ws.creations.slice(-6).reverse();
  main.append(h('article', null,
    h('h1', { tabindex: '-1' }, 'Free Create'),
    h('p', { class: 'lede' }, 'Open from the very start — no lessons required. Lessons are there if you want guidance.'),
    h('div', { class: 'row' },
      button('New beat (16 steps)', newBeat, { class: 'btn primary big', 'data-action': 'new-beat' }),
      button('New song (full editor)', newSong, { class: 'btn big', 'data-action': 'new-song' })),
    h('p', { class: 'small' }, 'Want a guide? ', h('a', { href: '#/lesson/block' }, 'Block Party'), ' teaches the beat grid; ', h('a', { href: '#/lesson/studio' }, 'Studio Time'), ' teaches songs.'),
    recent.length ? h('section', null, h('h2', null, 'Recent'), libraryList(recent)) : h('p', { class: 'muted' }, 'Your creations will appear here.'),
    h('p', null, h('a', { href: '#/library' }, 'See the whole library'))));
}

function libraryList(list) {
  return h('ul', { class: 'library' }, list.map((c) => {
    const d = describeCreation(c);
    return h('li', { class: 'lib-item', 'data-creation': c.id },
      thumb(c),
      h('div', { class: 'lib-text' },
        h('h3', null, renderName(c.name)),
        h('p', { class: 'small muted' }, `${d.bars} bar${d.bars === 1 ? '' : 's'} · ${d.patterns} pattern${d.patterns === 1 ? '' : 's'}${d.sections ? ` · ${d.sections} sections` : ''} · ${c.tempo} BPM · ${ORIGIN_LABEL[c.origin.kind] || c.origin.kind}`)),
      h('div', { class: 'row small-gap' },
        h('a', { class: 'btn small', href: `#/listen/${c.id}` }, 'Listen'),
        h('a', { class: 'btn small', href: beginnerViewStatus(c).ok ? `#/beat/${c.id}` : `#/studio/${c.id}` }, 'Edit'),
        c.ext && c.ext.studio ? pageLink(`studio.html#/song/${c.id}`, 'Open in the Studio', { class: 'btn small', 'data-open-studio': c.id }) : null,
        button('Remix', () => doRemix(c), { class: 'btn small' }),
        button('Export WAV', () => openExportDialog(() => getCreation(app.ws, c.id)), { class: 'btn small' }),
        button('Share', () => openShareDialog(c), { class: 'btn small' }),
        button('Delete', async () => {
          const ok = await confirmDialog({ title: `Delete “${renderName(c.name)}”?`, body: 'This removes it from your library. If a lesson step kept it, the step stays complete. This cannot be undone unless you have exported it.', confirmLabel: 'Delete', danger: true });
          if (ok) { update((ws) => deleteCreation(ws, c.id)); announce('Deleted.'); location.hash = '#/library?r=' + Date.now(); }
        }, { class: 'btn small danger', 'data-action': 'delete' })));
  }));
}

export function libraryView(main) {
  const list = app.ws.creations.slice().reverse();
  main.append(h('article', null,
    h('h1', { tabindex: '-1' }, 'My library'),
    h('p', { class: 'small muted' }, `${list.length} creation${list.length === 1 ? '' : 's'}. There is no limit on how many you keep; only this browser’s storage space limits it. Export important work as a backup.`),
    list.length ? libraryList(list) : h('p', null, 'Nothing here yet. ', h('a', { href: '#/create' }, 'Make something'), '.')));
}

function notFound(main, what = 'That creation') {
  main.append(h('article', null, h('h1', { tabindex: '-1' }, 'Not found'), h('p', null, `${what} is not in your library.`), h('a', { href: '#/library' }, 'Go to the library')));
}

export function beatView(id, main) {
  const c = getCreation(app.ws, id);
  if (!c) return notFound(main);
  const status = beginnerViewStatus(c);
  const head = h('header', null, h('nav', { class: 'crumbs', 'aria-label': 'Breadcrumb' }, h('a', { href: '#/create' }, 'Free Create'), ' › 16-step view'),
    h('h1', { tabindex: '-1' }, renderName(c.name)), h('div', { class: 'row' }, ...creationTools(id, { here: 'beat' })));
  if (!status.ok) {
    const lanes = [...DRUM_TRACKS.map((t) => ({ track: t, kind: 'drum', editable: false })), { track: 'bass', kind: 'bass', editable: false }];
    main.append(h('article', null, head,
      h('div', { class: 'note warn', role: 'status' },
        h('p', null, 'This creation has more than the 16-step view can show, so it opens read-only here. Nothing has been changed:'),
        h('ul', null, status.reasons.map((r) => h('li', null, r))),
        h('div', { class: 'row' },
          button('Make a 16-step copy', () => copy16(c), { class: 'btn primary', 'data-action': 'copy16' }),
          h('a', { class: 'btn', href: `#/studio/${id}` }, 'Open the full editor'))),
      h('p', { class: 'small muted' }, 'Preview of the main pattern’s first bar (read-only):'),
      stepGrid({ getCreation: () => getCreation(app.ws, id), apply: () => false, getPatternId: () => getCreation(app.ws, id).main, lanes, stepTicks: SIXTEENTH, percSelect: false })));
    return;
  }
  const doc = libraryDoc(id);
  main.append(h('article', null, head, beatEditor({ doc, crowd: true })));
}

async function copy16(c) {
  const { copy, omitted } = make16StepCopy(c, { random: defaultRandom, existingNames: allNames(app.ws) });
  const ok = await confirmDialog({
    title: 'Make a 16-step copy?',
    body: h('div', null,
      h('p', null, `This makes a NEW creation called “${renderName(copy.name)}” from the first bar of the main pattern. “${renderName(c.name)}” stays exactly as it is.`),
      omitted.length ? h('div', null, h('p', null, 'The copy leaves out:'), h('ul', null, omitted.map((o) => h('li', null, o)))) : h('p', null, 'Nothing is left out.')),
    confirmLabel: 'Make the copy',
  });
  if (!ok) return;
  update((ws) => putCreation(ws, copy));
  location.hash = `#/beat/${copy.id}`;
}

export function studioView(id, main) {
  const c = getCreation(app.ws, id);
  if (!c) return notFound(main);
  const doc = libraryDoc(id);
  main.append(h('article', null,
    h('nav', { class: 'crumbs', 'aria-label': 'Breadcrumb' }, h('a', { href: '#/create' }, 'Free Create'), ' › Full editor'),
    h('h1', { tabindex: '-1' }, renderName(c.name)),
    h('div', { class: 'row' }, ...creationTools(id, { here: 'studio' })),
    fullEditor({ doc, random: defaultRandom })));
}

function listenPanel(c, { shared }) {
  const d = describeCreation(c);
  return h('div', { class: 'listen' },
    h('p', null, `${d.bars} bar${d.bars === 1 ? '' : 's'} at ${c.tempo} BPM · parts: ${d.tracks.map((t) => TRACK_LABELS[t]).join(', ') || 'none'}`),
    h('div', { class: 'row' },
      exampleButton({ label: c.sections.length ? 'Play the song' : 'Play the loop', getCreation: () => c, scope: c.sections.length ? 'arrangement' : 'pattern', loops: c.sections.length ? 1 : 4, key: 'listen-play' }),
      shared ? null : h('a', { class: 'btn', href: beginnerViewStatus(c).ok ? `#/beat/${c.id}` : `#/studio/${c.id}` }, 'Edit')));
}

export function listenView(id, main) {
  const c = getCreation(app.ws, id);
  if (!c) return notFound(main);
  main.append(h('article', null,
    h('nav', { class: 'crumbs', 'aria-label': 'Breadcrumb' }, h('a', { href: '#/library' }, 'Library'), ' › Listen'),
    h('h1', { tabindex: '-1' }, renderName(c.name)),
    listenPanel(c, { shared: false }),
    h('div', { class: 'row' }, ...creationTools(id))));
}

// Shared links: decoded in memory, Listen writes nothing; Remix creates a new creation.
export function sharedView(code, main) {
  const r = decodeCode(code, { accept: ['C'] });
  if (!r.ok) {
    main.append(h('article', null, h('h1', { tabindex: '-1' }, 'Shared creation'),
      h('p', { class: 'note warn', role: 'alert' }, r.message),
      h('label', { class: 'block' }, 'The link’s code (unchanged):', h('textarea', { readonly: true, rows: '3', class: 'code', value: code })),
      h('a', { class: 'btn', href: '#/map' }, 'Go to the map')));
    return;
  }
  const c = r.data;
  main.append(h('article', null,
    h('h1', { tabindex: '-1' }, `Shared: ${renderName(c.name)}`),
    h('p', { class: 'small muted' }, 'Listening to a shared link saves nothing. Remix adds your own copy to your library with a new identity; it never overwrites your creations, progress or settings.'),
    listenPanel(c, { shared: true }),
    h('div', { class: 'row' },
      button('Remix into my library', () => {
        const copy = remix(c, { random: defaultRandom, existingNames: allNames(app.ws) });
        update((ws) => putCreation(ws, copy));
        announce(`Added ${renderName(copy.name)} to your library.`);
        location.hash = beginnerViewStatus(copy).ok ? `#/beat/${copy.id}` : `#/studio/${copy.id}`;
      }, { class: 'btn primary', 'data-action': 'remix-shared' }),
      h('a', { class: 'btn', href: '#/' }, 'Close'))));
}

export { LIMITS, openDialog };

// A small picture of the main pattern's first bar: one row per drum lane plus bass.
function thumb(c) {
  const p = c.patterns.find((x) => x.id === c.main);
  const rows = ['kick', 'snare', 'clap', 'hatC', 'hatO', 'perc', 'bass'];
  const colors = { kick: '#ff8a3d', snare: '#ff6fae', clap: '#ffd166', hatC: '#4fd1c5', hatO: '#67b7ff', perc: '#a7e35a', bass: '#b48cff' };
  const bt = p.meter.num * (4 / p.meter.den) * 96;
  const steps = Math.max(1, Math.round(bt / 24));
  const cells = [];
  rows.forEach((t, r) => {
    for (const e of p.events) {
      if (e.track !== t || e.on >= bt) continue;
      cells.push(s('rect', { x: (e.on / 24) * (64 / steps) + 0.5, y: r * 6 + 1, width: Math.max(2, 64 / steps - 1), height: 4.5, rx: 1, fill: colors[t] }));
    }
  });
  return svg('0 0 64 44', [s('rect', { x: 0, y: 0, width: 64, height: 44, rx: 6, fill: '#262040' }), ...cells], { width: 64, height: 44, class: 'lib-thumb' });
}
