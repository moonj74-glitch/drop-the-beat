// New song: choose a mood and a length, preview the mood, then Knobs writes the song.
import { h, button, announce, toast } from '../../ui/dom.js';
import { app, update } from '../../ui/app.js';
import { exampleButton } from '../../ui/player.js';
import { putCreation, allNames } from '../../core/workspace.js';
import { renderName } from '../../core/names.js';
import { defaultRandom } from '../../core/ids.js';
import { generateSong, MOODS, MOOD_IDS, FORMS, FORM_IDS } from '../songgen.js';
import { seededBytes } from '../state.js';
import { knobsSays } from './home.js';

const MOOD_COLOR = { chill: 'hatC', bouncy: 'kick', sunny: 'clap', dreamy: 'bass' };
const previews = {};
const preview = (mood) => (previews[mood] = previews[mood] || generateSong({ mood, form: 'short', random: seededBytes(7 + MOOD_IDS.indexOf(mood)) }));

export function wizardView(main) {
  const state = { mood: 'sunny', form: 'short' };
  const moodGroup = h('div', { class: 'mood-grid', role: 'radiogroup', 'aria-label': 'Mood' });
  const formGroup = h('div', { class: 'seg wrap', role: 'radiogroup', 'aria-label': 'Song length' });
  const summary = h('p', { class: 'small', 'aria-live': 'polite', 'data-summary': '' });

  // Mood cards are built once (so a playing preview keeps its button); render() only
  // updates which one is chosen.
  moodGroup.append(...MOOD_IDS.map((id) => {
    const m = MOODS[id];
    return h('div', { class: ['mood-card', `lane-${MOOD_COLOR[id]}`], 'data-mood': id },
      h('button', { type: 'button', role: 'radio', class: 'mood-pick', 'aria-checked': 'false', key: `mood-${id}`,
        on: { click: () => { state.mood = id; render(); } } },
        h('span', { class: 'mood-name' }, h('span', { class: 'mark' }, '○ '), m.label),
        h('span', { class: 'small' }, m.blurb),
        h('span', { class: 'small muted' }, `${m.tempo} BPM · chords ${m.prog.join(' – ')}`)),
      exampleButton({ label: `Hear ${m.label}`, getCreation: () => preview(id), scope: 'pattern', loops: 1, compact: true, key: `prev-${id}` }));
  }));

  function render() {
    for (const card of moodGroup.querySelectorAll('.mood-card')) {
      const on = card.dataset.mood === state.mood;
      card.classList.toggle('on', on);
      card.querySelector('.mood-pick').setAttribute('aria-checked', on ? 'true' : 'false');
      card.querySelector('.mark').textContent = on ? '● ' : '○ ';
    }
    formGroup.replaceChildren(...FORM_IDS.map((id) => h('button', {
      type: 'button', role: 'radio', class: 'chip', key: `form-${id}`, 'aria-checked': state.form === id ? 'true' : 'false', 'data-form': id,
      on: { click: () => { state.form = id; render(); } },
    }, `${FORMS[id].label}: ${FORMS[id].blurb}`)));
    summary.textContent = `Knobs will write a ${MOODS[state.mood].label.toLowerCase()} ${FORMS[state.form].label.toLowerCase()} at ${MOODS[state.mood].tempo} BPM.`;
  }

  const write = button('Write my song', () => {
    const c = generateSong({ mood: state.mood, form: state.form, random: defaultRandom, existingNames: allNames(app.ws) });
    update((ws) => putCreation(ws, c));
    announce(`Knobs wrote ${renderName(c.name)}.`);
    toast(`♪ ${renderName(c.name)}`);
    location.hash = `#/song/${c.id}`;
  }, { class: 'btn primary big', 'data-action': 'write-song' });

  main.append(h('article', null,
    h('nav', { class: 'crumbs', 'aria-label': 'Breadcrumb' }, h('a', { href: '#/' }, 'Studio'), ' › New song'),
    h('h1', { tabindex: '-1' }, 'New song'),
    knobsSays('BEEP. Pick a mood and a length. I will write drums, bass, chords and a tune. Then the desk is yours: change anything.'),
    h('h2', null, '1. Mood'),
    moodGroup,
    h('h2', null, '2. Length'),
    formGroup,
    h('h2', null, '3. Write it'),
    summary,
    h('div', { class: 'row' }, write, h('span', { class: 'small muted' }, 'It goes into your library as a new song. You can undo any change on the desk.'))));
  render();
}
