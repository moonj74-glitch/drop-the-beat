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
          on: { change: (e) => { set({ volume: Number(e.target.value) / 100 }); main.querySelector('.vol-label') && null; } } })),
      h('p', { class: 'small muted' }, 'This can lower the game’s output but never raise it above full scale, and playback is limited to a −1 dBFS digital peak. That is a digital limit, not a promise about how loud headphones or speakers will be — keep your device volume comfortable.')),
    h('fieldset', null, h('legend', null, 'Read aloud'),
      speechSupported() ? h('div', null,
        h('label', { class: 'slider' }, h('span', null, `Speed ${s.readRate.toFixed(1)}×`),
          h('input', { type: 'range', min: '0.5', max: '2', step: '0.1', value: String(s.readRate), on: { change: (e) => set({ readRate: Number(e.target.value) }) } })),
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
    h('p', { class: 'note' }, 'Development status: the claims below were checked against search summaries of the listed sources while building. Direct page review was not possible in the build environment and is required before any public release.'),
    h('ol', { class: 'claims' }, rows)));
}
