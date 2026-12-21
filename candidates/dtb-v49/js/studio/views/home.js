// Studio home, the song list (with "turn a beat into a song") and the sessions board.
import { h, button, announce, toast } from '../../ui/dom.js';
import { app, update } from '../../ui/app.js';
import { knobsArt } from '../../ui/art.js';
import { svg, s } from '../../ui/art.js';
import { exampleButton } from '../../ui/player.js';
import { renderName } from '../../core/names.js';
import { getCreation, putCreation, allNames } from '../../core/workspace.js';
import { asNewCreation, addSection, describeCreation } from '../../core/model.js';
import { defaultRandom } from '../../core/ids.js';
import { generateSong, MOODS } from '../songgen.js';
import { SESSIONS } from '../sessions.js';
import { controlRoom } from '../room.js';
import { metSessions, studioSongs, otherCreations, songLength, seededBytes } from '../state.js';

export function knobsSays(text, { size = 64, tag = 'Fictional robot' } = {}) {
  return h('div', { class: 'knobs-says', 'data-knobs': '' },
    h('div', { class: 'penny-portrait' }, knobsArt(size)),
    h('div', { class: 'bubble' },
      h('p', { class: 'who small' }, h('strong', null, 'Knobs'), ' ', h('span', { class: 'badge' }, tag)),
      h('p', null, text)));
}

let demoSong = null;
const demo = () => (demoSong = demoSong || generateSong({ mood: 'sunny', form: 'short', random: seededBytes(20261101) }));

function songCard(c) {
  const mood = c.ext && c.ext.studio && MOODS[c.ext.studio.mood];
  const d = describeCreation(c);
  return h('li', { class: 'song-card', 'data-song': c.id },
    h('div', { class: 'song-head' },
      h('h3', null, h('a', { href: `#/song/${c.id}` }, renderName(c.name))),
      h('p', { class: 'small muted' }, [mood ? mood.label : 'From a beat', `${c.sections.length} section${c.sections.length === 1 ? '' : 's'}`, `${d.bars} bars`, c.sections.length ? songLength(c) : null, `${c.tempo} BPM`].filter(Boolean).join(' · '))),
    h('div', { class: 'row' },
      h('a', { class: 'btn small primary', href: `#/song/${c.id}` }, 'Open in the desk'),
      exampleButton({ label: c.sections.length ? 'Play' : 'Play loop', getCreation: () => getCreation(app.ws, c.id), scope: c.sections.length ? 'arrangement' : 'pattern', loops: c.sections.length ? 1 : 2, compact: true, key: `play-${c.id}` })));
}

export function studioHome(main) {
  const songs = studioSongs(app.ws);
  const met = metSessions(app.ws);
  main.append(h('article', { class: 'studio-home' },
    h('header', { class: 'studio-hero' },
      h('h1', { tabindex: '-1' }, 'The Studio'),
      h('p', { class: 'lede' }, 'Write whole songs: sections, chords, bass lines, melodies and a proper mix. Drop the Beat is where you build beats. In here, they become songs.')),
    knobsSays('BEEP. Welcome to the Studio. I am Knobs, a made-up robot who looks after the faders. Pick a mood and I will set up the band. Every note stays yours to change.'),
    controlRoom(),
    h('div', { class: 'row' },
      exampleButton({ label: 'Play a demo song', getCreation: demo, scope: 'arrangement', loops: 1, key: 'demo' }),
      h('span', { class: 'small muted' }, 'A short song the Studio writes for you to hear. It is not saved.')),
    h('ul', { class: 'studio-cards' },
      h('li', { class: 'studio-card' }, h('h2', null, 'Write a new song'), h('p', { class: 'small' }, 'Choose a mood and a length. Knobs writes the parts; you change them.'), h('a', { class: 'btn primary', href: '#/new', 'data-action': 'new-song' }, 'New song')),
      h('li', { class: 'studio-card' }, h('h2', null, 'Your songs'), h('p', { class: 'small' }, songs.length ? `${songs.length} song${songs.length === 1 ? '' : 's'} in your library.` : 'No songs yet.'), h('a', { class: 'btn', href: '#/songs' }, 'Open songs')),
      h('li', { class: 'studio-card' }, h('h2', null, 'Studio sessions'), h('p', { class: 'small', 'data-sessions-count': String(met.length) }, `${met.length} of ${SESSIONS.length} done. Small jobs that make a big difference.`), h('a', { class: 'btn', href: '#/sessions' }, 'See sessions')),
      h('li', { class: 'studio-card' }, h('h2', null, 'Bring in a beat'), h('p', { class: 'small' }, 'Turn a beat from Drop the Beat into the start of a song. The beat itself stays as it is.'), h('a', { class: 'btn', href: '#/songs' }, 'Choose a beat'))),
    songs.length ? h('section', null, h('h2', null, 'Recent songs'), h('ul', { class: 'song-list' }, songs.slice(-3).reverse().map(songCard))) : null));
}

function startFromBeat(src) {
  let copy = asNewCreation(src, { random: defaultRandom, existingNames: allNames(app.ws), origin: { kind: 'free' } });
  copy = { ...copy, ext: { ...(copy.ext || {}), studio: { v: 1, from: 'beat' } } };
  if (!copy.sections.length) copy = addSection(copy, { pattern: copy.main, role: 'verse', repeats: 2, random: defaultRandom }).creation;
  update((ws) => putCreation(ws, copy));
  announce(`Started the song ${renderName(copy.name)}.`);
  toast(`New song: ${renderName(copy.name)}`);
  location.hash = `#/song/${copy.id}`;
}

export function songsView(main) {
  const songs = studioSongs(app.ws);
  const beats = otherCreations(app.ws);
  main.append(h('article', null,
    h('h1', { tabindex: '-1' }, 'Songs'),
    songs.length
      ? h('ul', { class: 'song-list' }, songs.slice().reverse().map(songCard))
      : h('p', null, 'No songs yet. ', h('a', { href: '#/new' }, 'Write your first one'), ' or start from a beat below.'),
    h('section', { class: 'from-beat', 'data-from-beat': '' },
      h('h2', null, 'Turn a beat into a song'),
      h('p', { class: 'small muted' }, 'This makes a NEW song from a copy of the beat. The beat in your Drop the Beat library is not changed.'),
      beats.length
        ? h('ul', { class: 'song-list' }, beats.slice().reverse().map((c) => h('li', { class: 'song-card beat', 'data-beat': c.id },
          h('div', { class: 'song-head' }, h('h3', null, renderName(c.name)), h('p', { class: 'small muted' }, `${describeCreation(c).bars} bar${describeCreation(c).bars === 1 ? '' : 's'} · ${c.tempo} BPM`)),
          button('Start a song from this beat', () => startFromBeat(getCreation(app.ws, c.id)), { class: 'btn small', 'data-action': 'from-beat' }))))
        : h('p', { class: 'small' }, 'Your Drop the Beat library has no beats yet.'))));
}

function proBadge() {
  return svg('0 0 120 120', [
    s('circle', { cx: 60, cy: 60, r: 56, fill: '#2a2147', stroke: '#ffd166', 'stroke-width': 4 }),
    s('circle', { cx: 60, cy: 60, r: 44, fill: 'none', stroke: '#ffd166', 'stroke-width': 1.5, 'stroke-dasharray': '3 5' }),
    s('rect', { x: 56, y: 26, width: 8, height: 68, rx: 4, fill: '#0a111b' }),
    s('rect', { x: 44, y: 38, width: 32, height: 14, rx: 4, fill: '#ffd166' }),
    s('path', { d: 'M38 84h44', stroke: '#ffd166', 'stroke-width': 3, 'stroke-linecap': 'round' }),
  ], { width: 96, height: 96, class: 'pro-badge' });
}

export function sessionsView(main) {
  const met = new Set(metSessions(app.ws));
  const all = met.size === SESSIONS.length;
  main.append(h('article', null,
    h('h1', { tabindex: '-1' }, 'Studio sessions'),
    knobsSays('BEEP. These are jobs I leave for you. Each one counts when one of your edits makes it happen, in any song on the desk. The songs I write never do them for you.'),
    h('p', { class: 'progress-line', 'data-sessions-done': String(met.size) }, `${met.size} of ${SESSIONS.length} sessions done.`),
    all ? h('div', { class: 'note ok pro', role: 'status' }, proBadge(), h('p', null, h('strong', null, 'Gold fader earned. '), 'You finished every Studio session.')) : null,
    h('ol', { class: 'session-grid' }, SESSIONS.map((ss, i) => h('li', { class: ['session-card', met.has(ss.id) ? 'done' : ''], 'data-session': ss.id },
      h('h2', null, `${i + 1}. ${ss.title}`, met.has(ss.id) ? h('span', { class: 'done-mark' }, ' ✓ Done') : h('span', { class: 'todo-mark muted' }, ' Not yet')),
      h('p', null, ss.ask),
      h('p', { class: 'small muted' }, `Knobs: “${ss.knobs}”`)))),
    h('p', null, studioSongs(app.ws).length ? h('a', { class: 'btn primary', href: '#/songs' }, 'Open a song to work on') : h('a', { class: 'btn primary', href: '#/new' }, 'Write a song to work on'))));
}
