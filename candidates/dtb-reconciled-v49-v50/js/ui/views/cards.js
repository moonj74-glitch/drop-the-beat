// Sound Cards collection (#/cards): every card you have earned, with its demo and sources.
import { h } from '../dom.js';
import { app } from '../app.js';
import { renderBlock } from '../blocks.js';
import { CARDS, ownedCards } from '../../core/cards.js';
import { goldExt, GOLD_BY } from '../../core/gold.js';

export function cardsView(main) {
  const owned = new Set(ownedCards(app.ws));
  const ctx = { work: { b: {} }, changed: () => {} }; // listening here is for fun; it records nothing
  main.append(h('article', { class: 'cards' },
    h('h1', { tabindex: '-1' }, 'Sound Cards'),
    h('p', { class: 'lede' }, 'Finish a stop to collect its card. Each card has a short, sourced story and a demo played by the game’s own synthesizer.'),
    h('p', { class: 'progress-line', 'data-cards-owned': String(owned.size) }, `${owned.size} of ${CARDS.length} collected.`),
    h('ul', { class: 'card-grid' }, CARDS.map((c) => h('li', { 'data-card': c.id, 'data-owned': owned.has(c.id) ? 'yes' : 'no' },
      owned.has(c.id)
        ? renderBlock({ ...c.block, id: `card-${c.id}` }, ctx)
        : h('div', { class: 'block card locked' },
          h('p', { class: 'card-kicker' }, `Sound Card · ${c.place}`),
          h('h3', null, `🔒 ${c.block.title.replace(/^Sound Card: /, '')}`),
          h('p', { class: 'small muted' }, c.how))))),
    goldSection(),
    h('nav', { class: 'machine-links', 'aria-label': 'More' }, h('a', { class: 'btn', href: '#/map' }, 'Back to Learn'))));
}

// The golden record: a rare surprise, shown here once found. No teaching is behind it.
function goldSection() {
  const g = goldExt(app.ws);
  return h('section', { class: 'gold', 'data-gold': g.found ? 'found' : 'hidden' },
    h('h2', null, 'The golden record'),
    g.found
      ? h('div', { class: 'row' },
        h('span', { class: 'gold-disc', role: 'img', 'aria-label': 'A spinning golden record' }),
        h('p', null, 'You found it! A golden record turns up by chance when you finish something, and by your tenth finish at the latest. It’s yours to keep, and it travels with your save codes.'))
      : h('p', { class: 'small muted' }, `A golden record is hiding somewhere in your finished work. Each lesson step, challenge, Groove Match round, Today’s Beat, Studio job or mission you finish might bring it, and it always turns up by your ${GOLD_BY}th finish. Finishes so far: ${Math.min(g.n, GOLD_BY - 1)}.`));
}
