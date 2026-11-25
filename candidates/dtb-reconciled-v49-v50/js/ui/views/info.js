// Settings, privacy and credits.
import { h, button } from '../dom.js';
import { app, update } from '../app.js';
import { speak, cancelSpeech, speechSupported } from '../speech.js';
import { engine } from '../../audio/engine.js';
import { APP_VERSION, SCHEMA_VERSION } from '../../core/constants.js';
import { CLAIMS, VERIFICATION_LEVELS } from '../../content/sources.js';
import { applySettings } from '../shell.js';

export function settingsView(main) {
  const s = app.ws.settings;
  const set = (patch) => {
    update((ws) => ({ ...ws, settings: { ...ws.settings, ...patch } }));
    applySettings();
    if (patch.volume !== undefined) engine.setListeningGain(patch.volume);
  };
  // keep a slider's visible label and spoken value in step with it
  const sayValue = (input, label, spoken) => { input.previousElementSibling.textContent = label; input.setAttribute('aria-valuetext', spoken); };
  const radio = (name, value, label, current, patch) => h('label', { class: 'radio' },
    h('input', { type: 'radio', name, value: String(value), checked: current === value, on: { change: () => set(patch) } }), ` ${label}`);
  main.append(h('article', null,
    h('h1', { tabindex: '-1' }, 'Settings'),
    h('fieldset', null, h('legend', null, 'Motion'),
      radio('rm', 'system', 'Follow my device setting', s.reducedMotion, { reducedMotion: 'system' }),
      radio('rm', 'on', 'Reduce motion', s.reducedMotion, { reducedMotion: 'on' }),
      radio('rm', 'off', 'Allow motion', s.reducedMotion, { reducedMotion: 'off' })),
    h('fieldset', null, h('legend', null, 'Layout'),
      h('label', { class: 'radio' }, h('input', { type: 'checkbox', checked: s.leftHanded, 'data-setting': 'leftHanded', on: { change: (e) => set({ leftHanded: e.target.checked }) } }), ' Left-handed layout (controls on the left)')),
    h('fieldset', null, h('legend', null, 'Text size'),
      ...[100, 125, 150, 175, 200].map((v) => radio('ts', v, `${v}%`, s.textSize, { textSize: v })),
      h('p', { class: 'small muted' }, 'Browser zoom works too.')),
    h('fieldset', null, h('legend', null, 'Listening volume'),
      h('label', { class: 'slider' }, h('span', null, `Volume ${Math.round(s.volume * 100)}%`),
        h('input', { type: 'range', min: '0', max: '100', value: String(Math.round(s.volume * 100)), 'aria-valuetext': `${Math.round(s.volume * 100)} percent`,
          on: { change: (e) => { set({ volume: Number(e.target.value) / 100 }); sayValue(e.target, `Volume ${e.target.value}%`, `${e.target.value} percent`); } } })),
      h('p', { class: 'small muted' }, 'This can lower the game’s output but never raise it above full scale, and playback is limited to a −1 dBFS digital peak. That is a digital limit, not a promise about how loud headphones or speakers will be — keep your device volume comfortable.'),
      h('p', { class: 'small muted', 'data-silent-note': '' }, 'No sound on an iPhone? On some iPhones the ring/silent switch can mute the game. Turn silent mode off, then turn the volume up slowly.')),
    h('fieldset', null, h('legend', null, 'Read aloud'),
      speechSupported() ? h('div', null,
        h('label', { class: 'slider' }, h('span', null, `Speed ${s.readRate.toFixed(1)}×`),
          h('input', { type: 'range', min: '0.5', max: '2', step: '0.1', value: String(s.readRate), 'aria-valuetext': `${s.readRate.toFixed(1)} times`,
            on: { change: (e) => { const r = Number(e.target.value); set({ readRate: r }); sayValue(e.target, `Speed ${r.toFixed(1)}×`, `${r.toFixed(1)} times`); } } })),
        h('div', { class: 'row' },
          button('Test read-aloud', () => speak(['This is how lessons are read aloud. Press Stop reading at any time.'], { rate: app.ws.settings.readRate }), { class: 'btn small' }),
          button('Stop', () => cancelSpeech(), { class: 'btn small' })))
        : h('p', null, 'Read-aloud is not available in this browser.')),
    h('fieldset', null, h('legend', null, 'Deck timing help'),
      h('label', { class: 'radio' }, h('input', { type: 'checkbox', checked: s.deckAssist, on: { change: (e) => set({ deckAssist: e.target.checked }) } }), ' Start the deck activity with timing help on'))));
}

export function privacyView(main) {
  main.append(h('article', { class: 'readable' },
    h('h1', { tabindex: '-1' }, 'Privacy'),
    h('p', null, 'Drop the Beat has no accounts, no sign-in, no ads, no analytics or tracking, no embedded content from other sites, and it never uses your camera or microphone.'),
    h('h2', null, 'Loading the game'),
    h('p', null, 'Your browser downloads the game’s files from the web address you opened, like any website. That server can see ordinary web requests (for example your IP address and which files were fetched). All of the game’s code, sounds and pictures come from that same place; nothing is loaded from other services. Your browser keeps a copy of the game’s own files so it can still open when you are offline; that copy stays in this browser.'),
    h('h2', null, 'Your creations, progress and settings'),
    h('p', null, 'They are stored only in this browser on this device. The game does not send them anywhere. Browser storage is not permanent — clearing site data or private browsing can remove it — so use Save codes to keep a backup.'),
    h('h2', null, 'When you choose to share'),
    h('p', null, 'If you share a link, it contains the one creation you picked (inside the part of the link after “#”, which browsers do not send to the server when the link is opened). If you share or download a WAV file or a code, it goes wherever you send it. Sharing only happens when you press a share, copy or download button.'),
    h('h2', null, 'Links to sources'),
    h('p', null, 'Sound Cards list sources with links. Opening one takes you to another website, which has its own privacy practices.'),
    h('h2', null, 'Earlier Riff City data'),
    h('p', null, 'If this browser holds earlier Riff City data, Drop the Beat only notices that it exists. It never reads its contents, changes it or removes it.')));
}

export function aboutView(main) {
  const rows = Object.entries(CLAIMS).map(([id, c]) => h('li', null,
    h('p', null, h('strong', null, `${id} (${c.kind === 'disputed' ? 'accounts differ' : 'documented'}): `), c.text),
    c.note ? h('p', { class: 'small muted' }, c.note) : null,
    h('ul', { class: 'small' }, c.sources.map((s) => h('li', null, h('a', { href: s.url, target: '_blank', rel: 'noopener noreferrer' }, s.title), ` — ${s.publisher}`))),
    h('p', { class: 'tiny muted' }, VERIFICATION_LEVELS[c.status])));
  main.append(h('article', { class: 'readable' },
    h('h1', { tabindex: '-1' }, 'About and sources'),
    h('p', null, `Drop the Beat ${APP_VERSION} (save format version ${SCHEMA_VERSION}). Local test build — not published.`),
    h('h2', null, 'Art and sound'),
    h('p', null, 'All sounds are synthesized live by the game’s own code — there are no samples or recordings. All pictures are drawn with code and simple shapes made for this game. Mentors are fictional characters. See LICENSES.md in the project.'),
    h('h2', null, 'Historical claims and sources'),
    h('p', { class: 'note' }, 'Development status: most claims below were checked against search summaries of the listed sources while building, and need direct page review before any public release. The Kingston claims (K1 to K3) and the Lagos claims (L1, L2) were checked by reading the source pages.'),
    h('ol', { class: 'claims' }, rows)));
}

// How to play: a plain guide to every part of the app.
export function helpView(main) {
  const sec = (title, ...lines) => h('section', { class: 'help-sec' }, h('h2', null, title), ...lines.map((l) => h('p', null, l)));
  main.append(h('article', { class: 'help', 'data-help': '' },
    h('h1', { tabindex: '-1' }, 'How to play'),
    h('p', { class: 'lede' }, 'Drop the Beat is a drum machine, a set of music lessons and a song studio in one. Nothing here is graded except the lesson steps, and you can always undo.'),
    sec('The beat machine (first screen)',
      'Tap the pads (or press keys 1 to 6) to hear each drum. Pads only play sounds; they never change your beat.',
      'Tap the step keys to build a 16-step loop. Each row is one instrument; each key is a sixteenth of a bar. Lit keys play. Press Play (or the Space bar) and watch the light run across the keys.',
      'Load a groove to start from a famous pattern, change the tempo and swing, and use Undo whenever you like.'),
    sec('The crowd',
      'The crowd listens to your beat. The meter shows their energy, and DJ Penny tells you what your last change did: "That\'s a backbeat!" Energy is the crowd\'s reaction, not a score; filling every key makes noise, not a party.',
      'Hear before and Hear now play your beat as it was and as it is, so you can compare by ear. Show me adds DJ Penny\'s next idea to your beat; Undo takes it back.',
      'Perform it for the crowd plays your loop twice and the crowd responds at the end. Your best show is remembered.'),
    sec('Challenges',
      'DJ Penny\'s challenges sit under the beat machine: 24 in three levels. A challenge counts when one of your edits meets it. Meet six in a level to open the next.'),
    sec('Today’s Beat',
      'On the beat machine, above DJ Penny’s challenges, there is one small prompt for today, picked from your device’s date (for example only three sounds, or 90 BPM with swing). Edit your beat to make it. A new prompt comes each day. There is no streak: skipping a day costs nothing.'),
    sec('Client missions (Studio)',
      'In the Studio menu, Missions: a made-up artist brings a rough mix with a note, such as the hats are too loud or the kick and bass are fighting. Fix it with the level, pan, mute and kick length controls, then press Check the mix. Only things that can be measured are scored, and each line shows the numbers. Muting a part is never the fix. Missions use their own short loop and never change your songs.'),
    sec('Golden Ears (Studio)',
      'Ear training in five quick questions: which clip is louder, where the hats are panned, and which part got louder. Answers open once you have heard the clips to the end. Do well and the next run gets harder; miss a lot and it gets easier. Only your best score and level are kept. Keep the volume comfortable.'),
    sec('Kingston dub (bonus stop)',
      'On the Learn page, under the stops. Hear an original one-drop riddim, then dub it at the mixing desk: switch drums, bass, the offbeat skank and the melody in and out bar by bar, and throw an echo on the snare. Strip a bar to drums and bass, drop a part and bring it back, and throw an echo, then play your dub to the end. It never changes your lessons or saved beats.'),
    sec('Lagos call and response (bonus)',
      'On the Learn page, under Kingston. A bell plays a short call and claps answer in the space after it. Hear the answer and practise it on the grid (no stars), then rebuild both layers by ear for up to 3 stars; showing a layer costs a star. Last, change the pattern any way you like and play it to the end. Your variation is never marked wrong. It never changes your lessons or saved beats.'),
    sec('Sound Cards',
      'Finish a stop to collect its Sound Card: the break (Bronx), clave (Havana), four on the floor (Chicago), drum-machine sounds (Studio Time) and dub (the Kingston bonus stop). Open them from Learn with the Sound Cards button. Each card has a short sourced story and a demo made by the game’s own synthesizer. Your collection is worked out from your progress, so it comes back with a Save Code.'),
    sec('Machine skins',
      'Under the challenges you can change how the drum machine looks. Classic is yours from the start; six more skins are earned by playing (finishing Block Party, meeting challenges, an encore from the crowd, Groove Match stars). Locked skins say how to earn them.'),
    sec('Groove Match',
      'Groove Match (in the menu) trains your ears. Hear a groove to the end, rebuild it on the grid, then press Check: each lane tells you what is in place, missing or extra. An exact match earns 3 stars. Stuck? Show one lane, for one star less. Earn a star to open the next round; try any round as often as you like.'),
    sec('Learn',
      'Six lessons teach rhythm, melody, bass, chords, sound and songs, step by step. Three stops visit the Bronx, Havana and Chicago, places where rhythms changed music. The guides there are made-up characters; the history is checked against sources (see About and sources).'),
    sec('Free Create and the Library',
      'Free Create makes new beats and songs. Every creation goes into your Library, where you can listen, remix, export a WAV sound file or make a share link.'),
    sec('The Studio',
      'The Studio (link at the top) writes whole songs with Knobs, a made-up studio robot. Pick a mood and a length, then change anything: sections on the timeline, drums, bass, chords and melody, and the mixing desk. Studio sessions are eight small jobs that make a big difference.'),
    sec('Keeping your work',
      'Your work saves on this device by itself; the line at the top says when it is saved. Make a Save code now and then (Save codes page) and keep it somewhere safe: it brings everything back on any device.'),
    h('p', null, h('a', { class: 'btn primary', href: '#/' }, 'Back to the beat machine'))));
}
