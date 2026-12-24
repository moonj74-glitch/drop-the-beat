// Home: the campaign map, stops and Free Create entry.
import { h } from '../dom.js';
import { app } from '../app.js';
import { LESSONS } from '../../content/curriculum.js';
import { lessonProgress, lessonLock, furthestStep, stopStatus, campaignComplete, totalDone } from '../../core/progress.js';
import { MENTORS } from '../../content/lessons.js';
import { icon, portrait } from '../art.js';
import { townMap } from '../townmap.js';
import { dubDone } from '../../core/dub.js';
import { lagosDone } from '../../core/lagos.js';
import { CARDS, ownedCards } from '../../core/cards.js';

const LESSON_INFO = {
  block: { mentor: 'penny', blurb: 'Pulse, subdivisions, backbeat, A/B arrangement, the extended break and two decks. (Bronx, 1973 stop.)' },
  rooftop: { mentor: 'mae', blurb: 'Up and down, note names, intervals, echo phrases and your own melodic answer.' },
  laundromat: { mentor: 'dee', blurb: 'Bass with the kick, C/F/G/Am triads, chord changes, home, progressions and root bass.' },
  junction: { mentor: 'ruth', blurb: '3/4 vs 4/4, the waltz, oom-pah-pah, syncopation, clave and other groupings. (Havana stop.)' },
  studio: { mentor: 'knobs', blurb: 'Timbre, drum machines, the kick lab, dynamics and an 8–32-bar song.' },
  festival: { mentor: 'pip', blurb: 'Soundcheck, perform your song and take a bow.' },
};

export function homeView(main) {
  const ws = app.ws;
  const firstOpen = LESSONS.find((l) => lessonLock(ws, l.id).unlocked && !lessonProgress(ws, l.id).complete);
  const cards = LESSONS.map((l, i) => {
    const lock = lessonLock(ws, l.id);
    const p = lessonProgress(ws, l.id);
    const m = MENTORS[LESSON_INFO[l.id].mentor];
    return h('li', { class: ['lesson-card', lock.unlocked ? '' : 'locked', p.complete ? 'complete' : '', `lane-${m.color}`], 'data-lesson': l.id },
      h('div', { class: 'lesson-icon', 'aria-hidden': 'true' }, icon(l.id, 44)),
      h('div', { class: 'lesson-text' },
        h('h3', null, lock.unlocked ? h('a', { href: `#/lesson/${l.id}` }, `${i + 1}. ${l.title}`) : `${i + 1}. ${l.title}`),
        h('p', { class: 'small' }, LESSON_INFO[l.id].blurb),
        h('p', { class: 'small host-line', 'data-host': LESSON_INFO[l.id].mentor }, portrait(LESSON_INFO[l.id].mentor, 28), h('span', null, `Host: ${m.name} (fictional)`)),
        h('p', { class: 'small progress-line' }, p.complete ? `✓ Complete (${p.total} steps)` : lock.unlocked ? `${p.done} of ${p.total} steps` : `🔒 ${lock.reason}`)));
  });
  const stopCard = (id, title, href, blurb, opens) => {
    const st = stopStatus(ws, id);
    const phases = ['hear', 'build', 'change', 'keep'];
    const stars = Object.values(st.stars).filter(Boolean).length;
    return h('li', { class: ['stop-card', st.unlocked ? '' : 'locked'], 'data-stop': id },
      h('div', { class: 'stop-head' }, h('span', { class: 'lesson-icon', 'aria-hidden': 'true' }, icon(id, 40)), h('h3', null, h('a', { href }, title))),
      h('p', { class: 'small' }, blurb),
      st.unlocked ? null : h('p', { class: 'small progress-line' }, `🔒 ${opens}`),
      h('p', { class: 'phase-dots', role: 'img', 'aria-label': `Phases: ${phases.filter((p) => st.phases[p]).length} of 4 done` },
        ...phases.map((p) => h('span', { class: ['dot', st.phases[p] ? 'on' : ''] }, `${st.phases[p] ? '●' : '○'} ${p[0].toUpperCase() + p.slice(1)} `))),
      h('p', { class: 'small', role: 'img', 'aria-label': `${stars} of 3 stars` }, '★'.repeat(stars) + '☆'.repeat(3 - stars)));
  };
  const complete = campaignComplete(ws);
  main.append(
    h('section', { class: 'hero' },
      h('h1', { tabindex: '-1' }, 'Learn: lessons and stops'),
      h('p', { class: 'lede' }, 'Build beats, learn how music works, and visit three places where rhythms changed the world.'),
      h('div', { class: 'row' },
        firstOpen ? h('a', { class: 'btn primary big', href: `#/lesson/${furthestStep(ws, firstOpen.id)}`, 'data-action': 'continue-campaign' }, totalDone(ws) ? `Continue: ${firstOpen.title}` : 'Start Block Party') : null,
        h('a', { class: 'btn big', href: '#/create' }, 'Free Create'),
        h('a', { class: 'btn', href: '#/library' }, 'My library'),
        h('a', { class: 'btn', href: '#/cards', 'data-link': 'cards' }, `Sound Cards (${ownedCards(ws).length} of ${CARDS.length})`)),
      h('figure', { class: 'town-map-wrap', 'aria-label': 'Map of the Drop the Beat neighbourhood: the six lessons along one road. The lesson list below has the same links.' }, townMap(ws, firstOpen ? firstOpen.id : null)),
      complete ? h('p', { class: 'note ok' }, '★ Campaign complete! Everything is replayable, and Free Create is all yours.') : null,
      app.legacyKeys.length ? h('p', { class: 'note small' }, 'Earlier Riff City data was found in this browser. Drop the Beat does not read, change or remove it.') : null),
    h('section', { 'aria-labelledby': 'lessons-h' },
      h('h2', { id: 'lessons-h' }, 'Lessons'),
      h('ol', { class: 'lesson-cards' }, cards)),
    h('section', { 'aria-labelledby': 'stops-h' },
      h('h2', { id: 'stops-h' }, 'Historical stops'),
      h('ul', { class: 'stop-cards' },
        stopCard('bronx', 'Bronx, 1973', '#/stop/bronx', 'Loops, bars, BPM and extending the break — inside Block Party.'),
        stopCard('havana', 'Havana: clave', '#/stop/havana', 'Son and rumba clave, 3-2 and 2-3 — inside Rhythm Junction.', lessonLock(ws, 'junction').reason),
        stopCard('chicago', 'Chicago house', '#/stop/chicago', 'Four on the floor, offbeat hats and your own variation.', 'Opens after Block Party’s “A and B” step.'))),
    h('section', { 'aria-labelledby': 'bonus-h' },
      h('h2', { id: 'bonus-h' }, 'Bonus'),
      h('ul', { class: 'stop-cards' }, h('li', { class: ['stop-card', dubDone(ws) ? 'done' : ''], 'data-bonus-stop': 'dub' },
        h('h3', null, h('a', { href: '#/dub' }, 'Kingston, 1970s: dub'), dubDone(ws) ? ' ★' : ''),
        h('p', { class: 'small' }, 'Arrange by taking things away: drop parts in and out and throw echoes. Open any time.')),
      h('li', { class: ['stop-card', lagosDone(ws) ? 'done' : ''], 'data-bonus-stop': 'lagos' },
        h('h3', null, h('a', { href: '#/lagos' }, 'Lagos: call and response'), lagosDone(ws) ? ' ★' : ''),
        h('p', { class: 'small' }, 'A bell calls and claps answer. Practise the answer, rebuild both by ear, then make your own. Open any time.')))));
}
