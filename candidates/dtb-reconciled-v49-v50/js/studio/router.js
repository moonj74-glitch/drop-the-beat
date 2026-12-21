// Studio hash router. Same disposal rules as Drop the Beat's router: every route change
// stops playback and speech and disposes the previous view.
import { h, announce } from '../ui/dom.js';
import { engine } from '../audio/engine.js';
import { cancelSpeech } from '../ui/speech.js';
import { markPanelOpened } from '../ui/guard.js';
import { createScope, setActiveScope } from '../ui/scope.js';
import { pageLink } from '../ui/leave.js';
import { dataView } from '../ui/views/data.js';
import { settingsView, privacyView } from '../ui/views/info.js';
import { SHARE_PREFIX } from '../core/codes.js';
import { studioHome, songsView, sessionsView } from './views/home.js';
import { wizardView } from './views/wizard.js';
import { deskView } from './views/desk.js';
import { missionsView, missionView, earsView, earsRunView } from './views/mix.js';
import { missionById } from './missions.js';
import { kindById } from './ears.js';

let scope = null;
let flash = null;

function redirect(to, message) {
  flash = message;
  location.replace(to);
}

export function resolve(main) {
  if (scope) scope.dispose();
  engine.stop();
  cancelSpeech();
  markPanelOpened();
  scope = createScope();
  setActiveScope(scope);
  main.replaceChildren();
  if (flash) {
    main.append(h('p', { class: 'note warn flash', role: 'status' }, flash));
    announce(flash); // a status that arrives already filled in is often not read out
    flash = null;
  }
  const raw = (location.hash || '').replace(/^#/, '');
  // Share links always open in Drop the Beat, which shows shared creations.
  if (raw.startsWith(SHARE_PREFIX)) { location.replace(`index.html#${raw}`); return undefined; }
  const parts = raw.split('?')[0].split('/').filter(Boolean);
  const [a, b] = parts;
  try {
    if (!a) return finish(main, () => studioHome(main));
    if (a === 'new') return finish(main, () => wizardView(main));
    if (a === 'songs') return finish(main, () => songsView(main));
    if (a === 'sessions') return finish(main, () => sessionsView(main));
    if (a === 'song' && b) return finish(main, () => deskView(b, main));
    if (a === 'missions') return finish(main, () => missionsView(main));
    if (a === 'mission' && b) { if (!missionById(b)) { redirect('#/missions', 'That mission does not exist.'); return undefined; } return finish(main, () => missionView(b, main)); }
    if (a === 'ears' && !b) return finish(main, () => earsView(main));
    if (a === 'ears') { if (!kindById(b)) { redirect('#/ears', 'That Golden Ears round does not exist.'); return undefined; } return finish(main, () => earsRunView(b, main)); }
    if (a === 'data') return finish(main, () => dataView(main));
    if (a === 'settings') return finish(main, () => settingsView(main));
    if (a === 'privacy') return finish(main, () => privacyView(main));
    return finish(main, () => main.append(h('article', null,
      h('h1', { tabindex: '-1' }, 'Not in the Studio'),
      h('p', null, 'That page is part of Drop the Beat, not the Studio.'),
      h('p', null, pageLink(`index.html#/${parts.join('/')}`, 'Open it in Drop the Beat', { class: 'btn' }), ' ', h('a', { class: 'btn', href: '#/' }, 'Back to the Studio')))));
  } catch (e) {
    console.error(e);
    main.append(h('p', { class: 'note warn', role: 'alert' }, 'Something went wrong showing this page. Your work is unchanged.'));
    return undefined;
  }
}

function finish(main, fn) {
  fn();
  const h1 = main.querySelector('h1');
  window.scrollTo(0, 0);
  if (h1) { h1.setAttribute('tabindex', '-1'); h1.focus({ preventScroll: true }); }
}

export function startStudioRouter(main) {
  window.addEventListener('hashchange', () => resolve(main));
  resolve(main);
}

export { redirect };
