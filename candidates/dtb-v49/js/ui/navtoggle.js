// Phones: the main menu folds behind one "Menu" button so the first screen shows the game,
// not three rows of links. On wider screens the button is hidden and the menu always shows.
import { h } from './dom.js';

export function navToggle(header, nav) {
  nav.id = nav.id || 'main-nav';
  const btn = h('button', { type: 'button', class: 'btn nav-toggle', 'aria-expanded': 'false', 'aria-controls': nav.id, 'data-action': 'menu' }, '☰ Menu');
  const set = (open) => {
    header.classList.toggle('nav-open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.textContent = open ? '✕ Close' : '☰ Menu';
  };
  btn.addEventListener('click', () => set(!header.classList.contains('nav-open')));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
  header.addEventListener('keydown', (e) => { if (e.key === 'Escape' && header.classList.contains('nav-open')) { set(false); btn.focus(); } });
  window.addEventListener('hashchange', () => set(false));
  return btn;
}
