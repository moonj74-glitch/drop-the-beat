# Drop the Beat — local test build (0.2.12-test)

**0.2.12-test (December 28, 2026).** Four of Perplexity's repairs (job 06), read and joined by Claude, Opus 5.6 (claude-opus-5-6): the saved page opens when the server has lost the entry page for a moment; on tablets sixteen steps stand in two rows of eight full-size keys; choosing what to export with the arrow keys keeps the keyboard there. Lesson words: syncopation, the timbre question, the clave stroke. Not taken: its new way of pairing Game and Studio through updates (it rewrites older versions line by line).

**0.2.11-test (December 28, 2026).** A saved game opens when the browser's storage is completely full. It started empty, with the save hidden (found by Perplexity, job 06). New work still says that it could not be saved. Tests: `tests/browser/fullstart.test.mjs` and two in `storage.test.mjs`. Claude, Opus 5.6 (claude-opus-5-6).

**0.2.10-test (December 28, 2026).** Repairs by Perplexity (job 06, second patch), read and put into this version by Claude, Opus 5.6 (claude-opus-5-6). Turning the phone while working in the grid keeps the row and the keyboard where they were; on a wide screen the editing tools stand above the cells, in the order Tab takes; the header's Menu and save warning follow the same order. Tests: `tests/browser/px06.test.mjs`. Test only: the client mission test in `mix.test.mjs` waits for the mission page before it leaves it.

**0.2.9-test (December 28, 2026, Claude, Opus 5.6, claude-opus-5-6).** Perplexity's review of 0.2.8 (PRG-PX-20261228-06): the keyboard went to the crowd panel before the machine and jumped back, because 0.2.8 had moved the machine for the eye only. The page itself now has the order on screen, the first-time hint included. The Pads heading is there again for a screen reader on a sideways phone. The hint is shorter, so on an upright phone Play is in view on a first visit too. Beats, saves and sounds are as before. Test: `tests/browser/first-screen.test.mjs`.

**0.2.8-test (December 28, 2026, Claude, Opus 5.6, claude-opus-5-6).** Vibe's beginner run (VCC-GAME-08) and the PC seat found that a sideways phone and a computer showed the party picture but no pads and no Play. The machine now comes first on every screen size; a phone held sideways gets one header row with the Menu button. On an upright phone a line says that one sound shows at a time. Layout only: beats, saves and sounds are as before. Test: `tests/browser/first-screen.test.mjs`.

**0.2.7-test (December 26, 2026, Claude, Opus 5.6, claude-opus-5-6).** The code check of December 26 made 19 findings against an older copy of the source; 7 were already repaired here and the other 12 are repaired in this version. A longer pattern can no longer make a song too long to save; an update on a weak connection never takes over with half a game; "Skip to content" goes to the content; Escape on "Keep which version?" returns to the step; Undo in Groove Match goes back to the layer that lost the hit; the kick lab song follows the slider; the Studio desk's meters show the real level. The save format is unchanged. Tests: `tests/unit/paidcheck.test.mjs`, `tests/browser/paidcheck.test.mjs` (every one fails on 0.2.6). Nothing was listened to and no real phone was used.

**First screen: the beat machine** (`#/`), hosted by DJ Penny (fictional). It has six live drum pads (tap, click, Enter/Space, or keys 1–6), a 16-step loop grid with an editable starter groove, Play, Stop, Tempo, Undo and Clear.
- The page never plays sound on load. The first pad or Play tap turns audio on.
- The starter groove stays in memory until the first edit. That edit saves it once to the library and records it as the machine's beat (`ext.machine.creation`), so repeat visits create no duplicates.
- A beat that has grown beyond 16 steps is never flattened. The machine offers the full editor instead.
- Lessons and the map moved to `#/map` ("Learn"). The Learn screen opens with a drawn town map of the six lesson places along one road: open places are lit and can be tapped, finished ones wear a star, locked ones are dimmed with a padlock, and "You are here" marks the next lesson. The lesson cards below carry the same links in text, so the map is a picture for pointer users and adds no tab stops.
- Also on the beat machine:
  - a courtyard stage (original SVG art) whose speakers, lights, crowd, sign and floor react only to notes the engine actually schedules, at the moment they sound
  - ready-made grooves, loaded as one undoable edit: Starter, Boom bap, Four on the floor, Half-time, Clave, Funk, Trap (half-time), Dembow, Shuffle (closed hats on all 16 steps and swing 66%, so every even-step hat lands a little late), One drop, Techno, Disco, Afrobeat and an empty grid. Every groove sets its own tempo and swing (50% unless the groove says otherwise), so Shuffle's swing never leaks into the next groove. "🎲 Surprise me" loads a random groove, never the empty grid. They are named only by style; no history is claimed for them.
  - a swing control. Swing moves only the in-between steps (2, 4, 6 …), so when swing is up but no hit sits on one of them, a short note under the slider says so. Free Create and the Studio's song desk show the same note.
  - Export WAV and Share link
  - DJ Penny's challenge levels: 24 optional challenges across Level 1 Warm-up, Level 2 Groove builder and Level 3 Producer
    - Each is checked live and counts only when an edit meets it.
    - Met challenges are remembered in `ext.machine.met`. Meeting 6 in a level unlocks the next.
    - They never affect the lessons.
  - the Space bar plays and stops the loop (unless focus is on a control)
  - the look of a hardware drum machine ("DROP-16"): a name plate with a power light, a green LCD (BPM, step meter, current step), rubber pads, and step keys in colour bands of four with an LED each and printed step numbers. A light runs across the keys as the loop plays. On phones each instrument becomes a 4×4 pad of keys. Lessons, Free Create and the Studio use the same keys.
  - the crowd panel (`js/core/vibe.js`): the crowd reacts to what the beat actually contains. It names features (steady kick, four on the floor, backbeat, driving or off-beat hats, syncopation, bass locked to the kick, swing, percussion) and shows a 0–100 energy meter. After each edit DJ Penny says what changed and why it matters, and suggests one next idea. The stage crowd jumps higher on the kick as energy rises. After an edit, "Hear before" and "Hear now" play the beat as it was and as it is, so you can compare the change by ear. "Perform it for the crowd" plays the loop twice; at the end the crowd responds (a few claps, applause, big cheer or encore) to what was actually played, and the best show is remembered (`ext.machine.bestShow`) so there is a reason to change something and perform again. Free Create's 16-step beat view has the same crowd panel (`js/ui/crowd.js`) with before/now listening. "Show me" beside the next idea adds that idea's missing hits to the beat as one edit, which Undo takes back. In the Studio, the song desk's Drums editor has the crowd too: it hears the section being edited, and Knobs does the talking. This is a response to the pattern, not a grade: a wall of every step on every lane lowers the energy.
  - a dismissable first-visit quick-start tip
  - DJ Penny on the stage bobs on each kick and leans on each clap (still with reduced motion)
- On phones (760 px wide or less) the header links fold into a "☰ Menu" button, in Drop the Beat and the Studio alike; it closes after a link, on Escape and on any page change. On the beat machine the pads and the loop grid come first, then the crowd and the challenges, then the machine skins (0.2.7-test: the locked skins had slipped above the pads).
- **Groove Match** (`#/match`, in the main menu; `js/core/match.js`, `js/ui/views/match.js`): 12 ear-training rounds in three levels (Warm-up ears, Groove detective, Master ears). Hear the target to the end (Check stays off until it has played; a failed or stopped playback never counts), rebuild it on the grid, and Check: each lane says how many hits are in place, missing or extra. An exact match earns 3 stars; each "Show <lane>" hint fills that one lane and costs a star (exact never drops below 1); close tries earn 1–2. Start over and Undo cannot erase a hint. Unlimited retries. The attempt is never saved as a beat; only the best stars per round are kept (`ext.match.best`), and a round opens when the one before it has a star.
- **Today’s Beat** (`js/core/today.js`; box above the challenges on the beat machine): one of 14 prompts, picked from the player’s local date with no server; every prompt comes round once before any repeats. It counts when an edit makes the beat meet it (the beat on arrival never counts). Only the last day made and a running total are saved (`ext.today = { last, total }`), so there is no streak and missing a day costs nothing.
- **Kingston dub, a bonus stop** (`js/core/dub.js`, `js/ui/views/dub.js`, `#/dub`, card under the stops on Learn): hear an original one-drop riddim (4 bars, 80 BPM: drums, bass, offbeat skank, melody), then dub it on a parts-by-bars board with an echo throw (the snare repeating every dotted eighth, each repeat quieter). Goals: one bar of just drums and bass, a part that drops out and comes back, and an echo throw; it finishes only after the dub is heard to the end. Three short history notes (K1–K3) are page-verified against UNESCO, Samuel Charters (*A Language of Song*, 2009, pp. 222–223) and CU Boulder CAAAS, with no single inventor or first date claimed. It sits outside the curriculum: the 6 lessons, 39 steps and 3 stops are unchanged. Only `ext.dub = { done: true }` is saved.
- **Lagos call and response, a bonus activity** (`js/core/lagos.js`, `js/ui/views/lagos.js`, `#/lagos`, card under Kingston on Learn): a cowbell plays a call on steps 1, 3, 4 and 7 and claps answer on 10, 11, 13 and 15, at 104 BPM. Hear the call; practise the answer alone (heard to the end first, a free "Show me the answer", no stars); once the practice answer matches, rebuild both layers by ear with Groove Match scoring (1–3 stars, each layer shown costs a star); after a star, change the pattern any way and play it to the end. The variation only has to differ from the original and have a hit in it; it is never marked wrong. Two history notes (L1–L2) are page-verified against NPR; call and response is taught as plain text, not a history claim, and the pattern is the game's own, one idea and not all of Afrobeat. It is not a fourth stop: the 6 lessons, 39 steps and 3 stops are unchanged. Only `ext.lagos = { best, done }` is saved.
- **Sound Cards collection** (`js/core/cards.js`, `#/cards`, button on Learn): five cards. The four lesson cards (the break, clave, four on the floor, drum-machine sounds) are the same blocks the lessons show, not copies; the Kingston dub card (claims K2, K3) is new. A card is collected by finishing its stop (Bronx, Havana, Chicago, the Kingston bonus stop) or, for drum machines, the Studio Time step. Ownership is worked out from progress and never stored.
- **Machine skins** (`js/core/look.js`; picker under the challenges on the beat machine): Classic plus six skins earned through play: Sunset (finish Block Party), Neon night (meet 6 challenges), Deep blue (an encore, energy 75+, when performing), Gold record (3 stars on every Warm-up ears round), Cassette (18 Groove Match stars), Studio chrome (all 24 challenges). Ownership is worked out from saved progress, never stored, so it survives Save Codes and restores. Only the chosen skin (`ext.look.skin`) and the skins already announced (`ext.look.seen`, so each is toasted once) are saved. A skin recolours the machine body and lane lights only; step keys keep dark faces.
- How to play (`#/help`, linked in every footer, including the Studio): a plain guide to every part of the app.
- Elsewhere:
  - The same stage appears in Groove Match activities and the festival show.
  - Lessons show a step-progress row and a completion toast. The map and lesson headers have illustrated icons, and the library shows a thumbnail of each beat.
- Offline: `sw.js` is network first. After one visit, the game opens without a connection; whenever the server answers, its files are used. Add `?nosw` to the URL to skip it.

**The Studio** (`studio.html`) is a separate module, built at Jason's request on 2026-11-01. It looks like Drop the Beat but does a different job: it writes whole songs instead of beat loops. Knobs, the fictional studio robot from Studio Time, hosts it.
- **New song:** choose a mood (Chill, Bouncy, Sunny, Dreamy) and a length (16 or 32 bars). Knobs writes drums, bass, chords and a melody in sections (intro, verse, chorus, bridge, outro). Every note uses the shared editors' rows, chords and grids, so all of it can be changed.
- **Song desk:**
  - a timeline of sections with a live playhead; select, repeat, move, add (copy, same or empty pattern) and remove sections, and give a shared section its own copy of the pattern
  - a section editor for drums, bass, chords and melody, with Knobs' helpers: chord progressions, a bass line from the chords, and melody suggestions (each a single undoable edit)
  - channel strips with level, pan, mute, solo, sound and meters
  - a control-room scene that reacts only to notes that actually play
  - Export WAV and Share link
- **Studio sessions:** eight optional jobs: wide mix, drum fill, walking bass, drop it out, big finish, lead up front, find the swing, radio length. Each counts only when an edit makes it pass. Songs Knobs writes never pass one by themselves. Met sessions are kept in `ext.studio.met`.
- **Bring in a beat:** a copy of any Drop the Beat creation becomes a new song; the beat is unchanged.
- **Client missions** (`js/studio/missions.js`, `#/missions`): five fictional artists bring a rough 2-bar mix with a note (buried bass, harsh hats, a narrow mix with the bass off center, kick and bass fighting, a melody lost behind the chords). The player fixes it with level, pan, mute and kick length, then checks it. Only technical criteria are scored and every line shows its numbers (for example "Closed hat vs snare: −4.7 dB (aim: −3.0 dB or lower)"); muting or silencing a part never passes. The mix lives in memory; finished missions are kept in `ext.mix.done`.
- **Golden Ears** (`js/studio/ears.js`, `#/ears`): runs of five questions, three kinds (which is louder, 3/2/1 dB; where the hats are panned, 80/50/25%; which part got louder, 6/4/2.5 dB). Answers open only after the clips are heard to the end. A run of 4+ moves that kind a level harder, 2 or fewer a level easier. Only `ext.mix.ears[kind] = { best, step }` is kept. Not built yet from the Studio Mode pitch: compression, reverb sends, other EQ, ranks and offline-render analysis.
- **Low cut** (`js/core/hpf.js`, desk channel strips): one optional high-pass filter per track, Off by default, at 40, 80 or 120 Hz. It is a fixed 12 dB/octave Butterworth (no resonance, boost or make-up gain). The setting is saved with the song in `creation.ext.studio.hpf`, so it travels through saves, song codes, share links and WAV export; anything that is not one of those choices is ignored. **Compare: low cuts off** plays the song without any low cut from the next loop; like Solo it is never saved. Songs without the setting sound exactly as before. Older builds keep the setting in the song (it is ordinary extension data) but play and export without it; this is from reading the code, not tested against an older build.
- **Hearing safety** (`js/core/care.js`, `js/ui/care.js`, both pages): besides the −1 dBFS limiter and the 80% default volume, the first time sound plays a headphones-and-volume tip appears once (`ext.care = { tip: true }`), and after 45 minutes of sound actually playing in one visit a gentle "give your ears a break" note appears. Both are dismissible and never pause or block play.
- **Saves:** one workspace and one save system with Drop the Beat. Songs are ordinary creations tagged `ext.studio` and also appear in the Drop the Beat library ("Open in the Studio"). Links between the two pages flush pending saves first. If saving cannot be confirmed, you're asked before leaving; nothing is claimed as saved.
- **No microphone, no recording.** Share links opened in the Studio go to Drop the Beat's shared view.

All mentors now have original cartoon portraits (appearance only; no biographies). Lesson cards show each fictional host.

One connected game: six lessons (39 steps), three historical stops, Free Create, a library, WAV export and share links, all on one engine, creation model and progression system. Recording, microphone and the Recording Booth are **held** and not part of this build. Nothing has been published.

## Play it (double-click version)

`dist/drop-the-beat/` is the whole app, Drop the Beat and the Studio, as plain files. Open the folder and double-click `index.html`; no server and no internet are needed. `START HERE.txt` in that folder says the same in plain words. The folder can also be put on any static web host as it is.

It is built from the source in `js/` by `npm run build` (`tools/build-standalone.mjs`). That step bundles each page's modules into one classic script (`app.js`, `studio.js`), because browsers won't load ES modules from a file:// page. It needs esbuild, a build-time tool that is never shipped: `ESBUILD=/path/to/esbuild npm run build`. `tests/browser/standalone.test.mjs` opens the built folder over file:// and checks play, save, reload and the Studio link. It is skipped if the build hasn't been made.

## Run it

```sh
node tools/serve.mjs 8080          # http://localhost:8080/  and  http://localhost:8080/sub/path/
                                   # the Studio: http://localhost:8080/studio.html
```

Any static HTTP server works, at the root or at a subpath, because all URLs are relative. `file://` is not supported because ES modules need HTTP. There are no runtime dependencies and no CDN.

## Test it

```sh
node --test tests/unit/*.test.mjs                                          # pure modules + storage (Node 22)
node --test --test-timeout=1800000 --test-concurrency=1 tests/browser/*.test.mjs   # Playwright + Chromium
node tests/fixtures/make-fixtures.mjs                                      # regenerate the limits fixture
```

`tests/browser/campaign.test.mjs` plays all 39 steps and the Chicago stop through the real UI. It takes about 3 minutes.

## Layout

| Path | Contents |
|---|---|
| `js/core/` | Pure modules: schema validation, strict JSON, model ops, **the** timeline generator, scoring, gates, completion, save codes, limits |
| `js/storage/` | localStorage adapter, Web Locks single-writer election, the commit/reconcile store |
| `js/audio/` | Engine (unlock, lookahead scheduler, transport), **the** graph/voice factory, voices, WAV export |
| `js/ui/` | DOM helpers, editors, lesson blocks, views, router, shell |
| `js/content/` | Curriculum ids, lesson content, claim-to-source register |
| `js/studio/` | The Studio module: song writer, sessions (pure), control room, shell, router and views |
| `docs/` | `AUDIO.md` (tuning, protection), `LIMITS.md`, `SOURCES.md` (verification status), `STORAGE.md` |

Device checks that still need a real iPhone are listed in `docs/DEVICE-CHECKLIST.md`.
