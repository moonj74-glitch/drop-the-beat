# Drop the Beat

An offline beat-making game and music course that runs entirely in your web
browser. No account, no internet needed after you have the folder, and nothing
is ever sent anywhere.

## Run it

Open this folder and double-click `index.html`. To write whole songs with
sections, chords, bass, melody and a mix, double-click `studio.html` (or use
"The Studio" link at the top of the game). See `START HERE.txt`.

## What is in it

- **Beat machine** (`#/`): six drum pads (keyboard keys 1–6), a 16-step grid
  with six drum lanes plus bass, tempo 60–180 BPM and swing 50–75%. DJ Penny
  (a fictional DJ) hosts the screen; on the show stage she bounces with the
  beat, kick included. A crowd-energy meter reacts to what you build, "Show
  me" adds a missing idea, and you can hear your last change before/now.
  On phones the header collapses into a "☰ Menu" button and the beat machine
  shows the pads and grid first.
- **Load a groove…**: one pick replaces the beat with a named style — still
  a single edit, so Undo brings your own beat back (swing included). Every
  groove sets its own tempo and swing (50% unless the groove says otherwise),
  so one groove's swing never leaks into the next. "🎲 Surprise me" loads a
  random groove (never "Empty grid").
  - Starter groove, Boom bap, Four on the floor, Half-time, Clave groove,
    Funk, Trap (half-time), Dembow, Shuffle (swung hats, swing 66%), One drop,
    Techno, Disco, Afrobeat, Empty grid
  - Grooves are named by style only.
- **Learn** (`#/map`): a town map with three stops — Bronx 1973, Havana:
  clave, Chicago house — and six lessons with 39 steps in total (Block Party,
  Rooftop Reply, Bass and Harmony, Rhythm Junction, Studio Time, Rooftop
  Festival). Sound Cards link to external historical sources; they are
  referenced, never copied.
- **Free Create** (`#/create`): the full editor — swing, mixer, bass,
  melody, chords and song arrangement.
- **Library**, **Save codes** (`#/data`), **Settings**: your beats and
  progress live in this browser on this computer (localStorage, with a
  backup copy and quarantine for damaged saves). Save codes make a portable
  backup copy of everything.

## The Studio

`studio.html` is a second module of the same game: arrange sections, set
chords per bar, write bass, melody and harmony, and mix levels. It shares the
save with the game.

## Tech notes

- No runtime libraries. All sounds are synthesized at run time (oscillators,
  filters, seeded noise); there are no samples or recordings. See
  `LICENSES.md` for the full asset record.
- System font stack only; icons and art are SVG/CSS drawn for this project.
- A strict Content-Security-Policy (`default-src 'self'`, no `connect-src`
  beyond self) keeps it locked to its own files.
- `sw.js` gives offline support, network first: when the server answers its
  files are used and cached; only on network failure are cached copies served.
- The shipped `app.js` / `studio.js` are bundles of the `js/` sources (built
  with esbuild in development). Tests use the locally installed Playwright and
  are not shipped. Appending `?test` to the URL exposes `window.__dtb` for
  tests.

## Testing status

Automated tests have run in headless Chromium on the build machine only.
Nothing has been run on an iPhone, an iPad, in Safari, by ear, or with a
screen reader.
