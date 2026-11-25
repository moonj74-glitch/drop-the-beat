// Tells the player, once and without interrupting, that the golden record turned up.
import { app, onChange } from './app.js';
import { toast, announce } from './dom.js';
import { goldFound } from '../core/gold.js';

export const GOLD_NEWS = 'You found the golden record! It’s on the Sound Cards page.';

export function installGold() {
  let found = goldFound(app.ws);
  onChange((kind) => {
    if (kind !== 'ws' || found || !goldFound(app.ws)) return;
    found = true;
    toast(`✨ ${GOLD_NEWS}`);
    announce(GOLD_NEWS);
  });
}
