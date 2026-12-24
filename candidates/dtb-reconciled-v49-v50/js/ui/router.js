// Hash router with progression guards and per-view disposal.
import { h, announce } from './dom.js';
import { app } from './app.js';
import { engine } from '../audio/engine.js';
import { cancelSpeech } from './speech.js';
import { markPanelOpened } from './guard.js';
import { createScope, setActiveScope } from './scope.js';
import { homeView } from './views/home.js';
import { machineView } from './views/machine.js';
import { runStep, lessonOverview, stopOverview } from './views/lesson.js';
import { createHub, beatView, studioView, libraryView, listenView, sharedView } from './views/create.js';
import { dataView } from './views/data.js';
import { matchListView, matchRoundView } from './views/match.js';
import { dubView } from './views/dub.js';
import { lagosView } from './views/lagos.js';
import { cardsView } from './views/cards.js';
import { roundById, roundOpen, cleanBest } from '../core/match.js';
import { settingsView, privacyView, aboutView, helpView } from './views/info.js';
import { canEnterStep, furthestStep, chicagoUnlocked } from '../core/progress.js';
import { lessonOf } from '../content/curriculum.js';
import { SHARE_PREFIX } from '../core/codes.js';

let scope = null;
let flash = null;

export function parseHash(hash) {
  const raw = (hash || '').replace(/^#/, '');
  if (raw.startsWith(SHARE_PREFIX)) {
    const code = raw.slice(SHARE_PREFIX.length);
    try { return { share: decodeURIComponent(code) }; } catch { return { share: code }; } // a cut-off link: the share view explains
  }
  const [path, query] = raw.split('?');
  const parts = path.split('/').filter(Boolean);
  return { parts, query: new URLSearchParams(query || '') };
}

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
  const r = parseHash(location.hash);
  try {
    if (r.share !== undefined) return finish(main, () => sharedView(r.share, main));
    const [a, b, c] = r.parts;
    if (!a) return finish(main, () => machineView(main));
    if (a === 'map') return finish(main, () => homeView(main));
    if (a === 'lesson') {
      const l = lessonOf(b);
      if (!l) return redirect('#/map', 'That lesson does not exist.');
      if (!c) return finish(main, () => lessonOverview(b, main, { justFinished: r.query.get('done') === '1' }));
      const ref = `${b}/${c}`;
      const can = canEnterStep(app.ws, ref);
      if (!can.ok) {
        const fallback = canEnterStep(app.ws, furthestStep(app.ws, b)).ok ? `#/lesson/${furthestStep(app.ws, b)}` : '#/map';
        return redirect(fallback, `That step is locked. ${can.reason}`);
      }
      return finish(main, () => runStep(ref, main));
    }
    if (a === 'stop') {
      if (!['bronx', 'havana', 'chicago'].includes(b)) return redirect('#/map', 'That stop does not exist.');
      if (b === 'chicago' && c === 'play') {
        if (!chicagoUnlocked(app.ws)) return redirect('#/stop/chicago', 'The Chicago stop opens after Block Party’s “A and B” step.');
        return finish(main, () => runStep('stop/chicago', main));
      }
      return finish(main, () => stopOverview(b, main));
    }
    if (a === 'dub') return finish(main, () => dubView(main));
    if (a === 'lagos') return finish(main, () => lagosView(main));
    if (a === 'cards') return finish(main, () => cardsView(main));
    if (a === 'match') {
      if (b && !roundById(b)) return redirect('#/match', 'That Groove Match round does not exist.');
      if (b && !roundOpen(b, cleanBest(app.ws.ext && app.ws.ext.match && app.ws.ext.match.best))) return redirect('#/match', 'That round opens after you earn a star in the round before it.');
      return finish(main, () => (b ? matchRoundView(b, main) : matchListView(main)));
    }
    if (a === 'create') return finish(main, () => createHub(main));
    if (a === 'beat' && b) return finish(main, () => beatView(b, main));
    if (a === 'studio' && b) return finish(main, () => studioView(b, main));
    if (a === 'library') return finish(main, () => libraryView(main));
    if (a === 'listen' && b) return finish(main, () => listenView(b, main));
    if (a === 'data') return finish(main, () => dataView(main));
    if (a === 'settings') return finish(main, () => settingsView(main));
    if (a === 'privacy') return finish(main, () => privacyView(main));
    if (a === 'about') return finish(main, () => aboutView(main));
    if (a === 'help') return finish(main, () => helpView(main));
    return redirect('#/', 'That page does not exist.');
  } catch (e) {
    console.error(e);
    main.append(h('p', { class: 'note warn', role: 'alert' }, 'Something went wrong showing this page. Your work is unchanged.'));
    return undefined;
  }
}

// review V5 (Vibe): the tab title follows the page, using the page's own heading (no new
// wording): "Beat machine — Drop the Beat". The page's own title is kept as the base.
let baseTitle = null;
function setPageTitle(h1) {
  try {
    if (baseTitle === null) baseTitle = document.title || "Drop the Beat";
    const text = h1 ? String(h1.textContent || "").replace(/\s+/g, " ").trim() : "";
    document.title = !text || text === baseTitle || baseTitle.startsWith(`${text} — `) ? baseTitle : `${text} — ${baseTitle}`;
  } catch { // nothing to do
  }
}

function finish(main, fn) {
  fn();
  const h1 = main.querySelector('h1');
  setPageTitle(h1);
  window.scrollTo(0, 0);
  if (h1) { h1.setAttribute('tabindex', '-1'); h1.focus({ preventScroll: true }); }
}

export function startRouter(main) {
  window.addEventListener('hashchange', () => resolve(main));
  resolve(main);
}
