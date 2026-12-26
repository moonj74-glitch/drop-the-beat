// App shell: header, navigation, the always-visible save status and settings application.
import { h, button, keepClearOf } from './dom.js';
import { navToggle } from './navtoggle.js';
import { app, onChange, isDirty, retrySave, reconcile } from './app.js';
import { pageLink } from './leave.js';

const NAV = [['#/', 'Beat machine'], ['#/map', 'Learn'], ['#/match', 'Groove Match'], ['#/create', 'Free Create'], ['#/library', 'Library'], ['#/data', 'Save codes'], ['#/settings', 'Settings']];

export function applySettings() {
  if (!app.ws) return;
  const s = app.ws.settings;
  const root = document.documentElement;
  root.style.setProperty('--text-scale', String(s.textSize / 100));
  root.dataset.motion = s.reducedMotion === 'system' ? (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'reduce' : 'full') : s.reducedMotion === 'on' ? 'reduce' : 'full';
  root.dataset.hand = s.leftHanded ? 'left' : 'right';
}

export function saveStatusText() {
  if (app.mode === 'read-only') return { cls: 'warn', text: 'Read-only: open in another tab — not saving here' };
  if (app.mode === 'memory') return { cls: 'warn', text: 'Not saving — changes are lost on reload unless exported' };
  if (app.mode === 'starting') return { cls: '', text: 'Starting…' };
  if (app.hold) return { cls: 'warn', text: 'Saving paused: damaged data needs a decision' };
  switch (app.save.status) {
    case 'saving': return { cls: '', text: 'Saving…' };
    case 'dirty': return { cls: '', text: 'Saving soon…' };
    case 'saved': return isDirty() ? { cls: '', text: 'Saving soon…' } : { cls: 'ok', text: 'Saved on this device' };
    case 'not-written': return { cls: 'warn', text: app.save.reason === 'quota' ? 'Not saved: browser storage is full' : 'Not saved' };
    case 'unknown': return { cls: 'warn', text: 'Save status unknown' };
    case 'conflict': return { cls: 'warn', text: 'Save needs a decision' };
    case 'idle': return isDirty() ? { cls: '', text: 'Saving soon…' } : { cls: '', text: 'Nothing to save yet' };
    default: return { cls: '', text: '' };
  }
}

export function buildShell(root) {
  const status = h('div', { class: 'save-status', id: 'save-status', role: 'status', 'aria-live': 'polite', 'data-save': '' });
  const actions = h('span', { class: 'save-actions' });
  const header = h('header', { class: 'app-header' },
    h('a', { class: 'skip', href: '#main', on: { click: (e) => { e.preventDefault(); main.focus(); main.scrollIntoView(); } } }, 'Skip to content'),
    h('a', { class: 'brand', href: '#/', 'aria-label': 'Drop the Beat — beat machine' }, logo(), h('span', null, 'Drop the Beat')),
    h('nav', { class: 'main-nav', 'aria-label': 'Main' }, NAV.map(([href, label]) => h('a', { href, 'data-nav': href }, label)),
      pageLink('studio.html', 'The Studio →', { class: 'cross-link', 'data-cross': 'studio' })),
    h('div', { class: 'status-wrap' }, status, actions));
  const nav = header.querySelector('.main-nav');
  header.insertBefore(navToggle(header, nav), nav);
  const main = h('main', { id: 'main', tabindex: '-1' });
  const footer = h('footer', { class: 'app-footer' },
    h('a', { href: '#/help', 'data-help-link': '' }, 'How to play'), ' · ', h('a', { href: '#/privacy' }, 'Privacy'), ' · ', h('a', { href: '#/about' }, 'About and sources'), ' · ',
    h('span', { class: 'small muted' }, 'Local test build. Recording features are not part of this build.'));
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
      const on = a.dataset.nav === '#/' ? here === '#/' || here === '#' : here.startsWith(a.dataset.nav);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    }
  };
  onChange(render);
  window.addEventListener('hashchange', render);
  render();
  return { main, render };
}

function logo() {
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 32 32');
  svg.setAttribute('width', '28');
  svg.setAttribute('height', '28');
  svg.setAttribute('aria-hidden', 'true');
  const parts = [
    ['circle', { cx: 16, cy: 16, r: 15, fill: 'var(--panel-2)', stroke: 'var(--accent)', 'stroke-width': 2 }],
    ['circle', { cx: 16, cy: 16, r: 9, fill: 'none', stroke: 'var(--muted)', 'stroke-width': 1 }],
    ['circle', { cx: 16, cy: 16, r: 3, fill: 'var(--accent)' }],
    ['rect', { x: 23, y: 4, width: 3, height: 12, rx: 1.5, fill: 'var(--accent-2)', transform: 'rotate(25 24 10)' }],
  ];
  for (const [tag, attrs] of parts) {
    const el = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
    svg.append(el);
  }
  return svg;
}
