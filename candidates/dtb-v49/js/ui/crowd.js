// A compact crowd panel for any 16-step beat editor: energy meter, what the crowd hears, what
// the last edit changed (in DJ Penny's words), a next idea, and before/now listening.
// Reads only the creation (js/core/vibe.js); it never edits anything.
import { h, fill, button, announce } from './dom.js';
import { exampleButton } from './player.js';
import { readGroove, describeChange, nextIdea, applyIdea, ideaId } from '../core/vibe.js';

const LABEL = { pulse: 'Steady kick', four: 'Four on the floor', backbeat: 'Backbeat', drive: 'Driving hats', offhats: 'Off-beat hats', synco: 'Syncopation', bassLock: 'Bass locked to kick', swing: 'Swing', perc: 'Percussion' };

export function crowdPanel({ getCreation, apply, keyPrefix = 'crowd', host = 'DJ Penny' }) {
  let lastReading = null;
  let lastCreation = null;
  let prevCreation = null;
  const bar = h('span', { class: 'crowd-fill' });
  const meter = h('div', { class: 'crowd-meter', role: 'meter', 'aria-label': 'Crowd energy', 'aria-valuemin': '0', 'aria-valuemax': '100' }, bar);
  const mood = h('p', { class: 'crowd-mood' });
  const say = h('p', { class: 'crowd-say', 'aria-live': 'polite', 'data-crowd-say': '' });
  const has = h('ul', { class: 'crowd-has', 'aria-label': 'What the crowd hears' });
  const ideaText = h('span', { 'data-crowd-idea': '' });
  const showMe = apply ? button('Show me', () => { if (apply((c) => applyIdea(c))) announce('Added. Undo takes it back.'); },
    { class: 'btn tiny', 'data-action': 'show-me', title: 'Adds this idea to your beat. Undo takes it back.' }) : null;
  const idea = h('p', { class: 'small muted crowd-idea' }, ideaText, ' ', showMe);
  const compare = h('div', { class: 'row small-gap crowd-compare', 'data-compare': '', hidden: true },
    h('span', { class: 'small' }, 'Your last change:'),
    exampleButton({ label: 'Hear before', getCreation: () => prevCreation || getCreation(), loops: 2, compact: true, key: `${keyPrefix}-before` }),
    exampleButton({ label: 'Hear now', getCreation, loops: 2, compact: true, key: `${keyPrefix}-now` }));
  const root = h('section', { class: 'crowd', 'aria-label': 'Crowd', 'data-crowd': '' },
    h('h2', { class: 'hw-label' }, 'Crowd'), meter, mood, say, has, compare, idea);
  root.refresh = () => {
    const c = getCreation();
    if (lastCreation && lastCreation !== c) { prevCreation = lastCreation; compare.hidden = false; }
    lastCreation = c;
    const r = readGroove(c);
    bar.style.width = `${r.energy}%`;
    meter.setAttribute('aria-valuenow', String(r.energy));
    meter.setAttribute('aria-valuetext', `${r.energy} out of 100: ${r.mood}`);
    meter.dataset.energy = String(r.energy);
    mood.textContent = `${r.mood} (energy ${r.energy}/100)`;
    if (lastReading) { const s = describeChange(lastReading, r); if (s) say.textContent = `${host}: ${s}`; }
    else say.textContent = `${host}: Change a step and watch the crowd react to what you put in the beat.`;
    fill(has, ...r.list.map((id) => h('li', null, '✓ ', LABEL[id])));
    ideaText.textContent = nextIdea(r);
    if (showMe) showMe.hidden = !ideaId(r);
    lastReading = r;
  };
  root.refresh();
  return root;
}
