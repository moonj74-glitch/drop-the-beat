// Studio shell: its own header, navigation and footer, sharing Drop the Beat's save status.
import { h, button, keepClearOf } from '../ui/dom.js';
import { navToggle } from '../ui/navtoggle.js';
import { app, onChange, retrySave, reconcile } from '../ui/app.js';
import { saveStatusText } from '../ui/shell.js';
import { pageLink } from '../ui/leave.js';
import { svg, s } from '../ui/art.js';

const NAV = [['#/', 'Studio'], ['#/new', 'New song'], ['#/songs', 'Songs'], ['#/sessions', 'Sessions'], ['#/missions', 'Missions'], ['#/ears', 'Golden Ears'], ['#/data', 'Save codes'], ['#/settings', 'Settings']];

function logo() {
  return svg('0 0 32 32', [
    s('rect', { x: 2, y: 2, width: 28, height: 28, rx: 7, fill: 'var(--panel-2)', stroke: 'var(--accent)', 'stroke-width': 2 }),
    s('path', { d: 'M10 8v16M16 8v16M22 8v16', stroke: 'var(--muted)', 'stroke-width': 1.5, 'stroke-linecap': 'round' }),
    s('rect', { x: 7, y: 17, width: 6, height: 4, rx: 1.2, fill: 'var(--accent)' }),
    s('rect', { x: 13, y: 10, width: 6, height: 4, rx: 1.2, fill: 'var(--accent-2)' }),
    s('rect', { x: 19, y: 14, width: 6, height: 4, rx: 1.2, fill: 'var(--accent)' }),
  ], { width: 28, height: 28 });
}

export function buildStudioShell(root) {
  const status = h('div', { class: 'save-status', id: 'save-status', role: 'status', 'aria-live': 'polite', 'data-save': '' });
  const actions = h('span', { class: 'save-actions' });
  const header = h('header', { class: 'app-header' },
    h('a', { class: 'skip', href: '#main', on: { click: (e) => { e.preventDefault(); main.focus(); main.scrollIntoView(); } } }, 'Skip to content'),
    h('a', { class: 'brand', href: '#/', 'aria-label': 'The Studio — home' }, logo(), h('span', null, 'The Studio')),
    h('nav', { class: 'main-nav', 'aria-label': 'Main' },
      NAV.map(([href, label]) => h('a', { href, 'data-nav': href }, label)),
      pageLink('index.html', '← Drop the Beat', { class: 'cross-link', 'data-cross': 'dtb' })),
    h('div', { class: 'status-wrap' }, status, actions));
  const nav = header.querySelector('.main-nav');
  header.insertBefore(navToggle(header, nav), nav);
  const main = h('main', { id: 'main', tabindex: '-1' });
  const footer = h('footer', { class: 'app-footer' },
    pageLink('index.html#/help', 'How to play'), ' · ', h('a', { href: '#/privacy' }, 'Privacy'), ' · ', pageLink('index.html#/about', 'About and sources'), ' · ',
    h('span', { class: 'small muted' }, 'Local test build. The Studio has no microphone or recording features.'));
  root.replaceChildren(header, main, footer, h('div', { id: 'announcer', class: 'visually-hidden', 'aria-live': 'polite' }));
  keepClearOf(header);

  const render = () => {
    const st = saveStatusText();
    status.textContent = st.text;
    status.className = `save-status ${st.cls}`;
    status.dataset.save = app.mode === 'writer' ? app.save.status : app.mode;
    const kids = [];
    if (app.save.status === 'not-written') kids.push(button('Retry', () => retrySave(), { class: 'btn tiny' }));
    if (app.save.status === 'unknown') kids.push(button('Check again', () => reconcile(), { class: 'btn tiny' }));
    if (app.save.status === 'unknown' || app.save.status === 'conflict' || app.mode !== 'writer' || app.save.status === 'not-written' || app.hold) kids.push(h('a', { class: 'btn tiny', href: '#/data' }, 'Export / fix'));
    actions.replaceChildren(...kids);
    for (const a of header.querySelectorAll('[data-nav]')) {
      const here = location.hash || '#/';
      const on = a.dataset.nav === '#/' ? here === '#/' || here === '#' : here.startsWith(a.dataset.nav) || (a.dataset.nav === '#/songs' && here.startsWith('#/song/')) || (a.dataset.nav === '#/missions' && here.startsWith('#/mission/'));
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    }
  };
  onChange(render);
  window.addEventListener('hashchange', render);
  render();
  return { main, render };
}
