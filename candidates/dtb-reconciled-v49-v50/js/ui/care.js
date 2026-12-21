// Hearing-safety notes for both pages. Neither one blocks, pauses or stops the music.
import { engine } from '../audio/engine.js';
import { app, update } from './app.js';
import { h, button } from './dom.js';
import { tipSeen, withTipSeen, listenClock, BREAK_AFTER_MS } from '../core/care.js';

const TIP = 'Headphones tip: start with your device volume low, then turn it up slowly until it feels comfortable. The game’s own volume is in Settings.';
const BREAK = 'You have been listening for a while. Give your ears a short break whenever you like. Your music will be right here.';

function note(kind, text) {
  document.querySelector('.care-note')?.remove();
  const el = h('aside', { class: ['note', 'care-note'], role: 'status', 'data-care': kind },
    h('p', null, text), button('Got it', () => { if (el.contains(document.activeElement)) document.querySelector('main h1')?.focus(); el.remove(); }, { class: 'btn small', 'data-action': 'care-dismiss' }));
  const main = document.querySelector('main');
  if (main) main.before(el); else document.body.append(el); // in the page flow, so it never covers a control
}

export function installEarCare() {
  const clock = listenClock();
  let tipShown = false;
  let breakShown = false;
  let timer = null;
  const check = () => {
    if (breakShown || clock.ms() < BREAK_AFTER_MS) return;
    breakShown = true; // once per visit
    note('break', BREAK);
  };
  engine.on(() => {
    const playing = engine.state === 'playing';
    clock.set(playing);
    if (playing && !tipShown && !tipSeen(app.ws)) {
      tipShown = true;
      note('tip', TIP);
      if (app.mode === 'writer' && !app.hold) update(withTipSeen);
    }
    clearInterval(timer);
    timer = playing && !breakShown ? setInterval(check, 60 * 1000) : null;
    check();
  });
}
