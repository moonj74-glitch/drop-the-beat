// Tells the player, once and without interrupting, that the golden record turned up.
import { onChange } from './app.js';
import { toast, announce } from './dom.js';

export const GOLD_NEWS = 'You found the golden record! It’s on the Sound Cards page.';

export function installGold() {
  // update() sends 'gold' only when a roll turns it up, so imports and other tabs stay quiet.
  onChange((kind) => {
    if (kind !== 'gold') return;
    toast(`✨ ${GOLD_NEWS}`);
    announce(GOLD_NEWS);
  });
}
