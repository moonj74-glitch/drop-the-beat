# Reconciled candidate: DTBv49 source + Vibe DTBv50 swing/groove changes

Local candidate, not pushed, merged, deployed or released. The candidate's commit is reported in the handoff (a commit cannot contain its own hash).

## Original provenance (unchanged)

- `main` 5209e600c9ba4fef9d092f342c214557538cf511: root DTBv38 runtime, untouched.
- DTBv49 source: `setup/dtb-v49-source` 5af76f6eafda08cebfe2bf73ead7dbe4dbd8da8e, `candidates/dtb-v49/`.
  - Source ZIP SHA-256 82e139b1848721173ae0e93f1b2ff7e4602a6177a96b44e090e5b306c734a34e.
  - App ZIP SHA-256 b38da261b524d448a3b3b683ba3c8e31da27c71a06020d6571f94f5ee391587c.
  - Checkpoint: `candidates/dtb-v49-SOURCE-CHECKPOINT.json`. The folder and checkpoint are unchanged on this branch.
- Coordination: 5d4280d949908e984c95685e00baa7ed527b3158 (`PROJECT-COORDINATION.md`). This branch starts there and leaves the file unchanged.
- Vibe DTBv50 partial: `setup/dtb-v50-vibe` 5f882614ead8ea22edc594ef2330eec224c19948, `candidates/vibe-v50-partial/`.
  - Read from that commit only. Not copied into this branch, not changed.
  - It patches only the built bundle (`package/app.js`, `package/sw.js`).

## What `candidates/dtb-reconciled-v49-v50/` is

It starts as an exact copy of `candidates/dtb-v49/`, made in its own commit. The bounded changes below were traced from Vibe's bundle diff back to the real source.

| Change | Source file | Origin in the Vibe partial |
|---|---|---|
| Every groove sets its swing (`g.spec.swing \|\| 50`), so Shuffle's 66% no longer leaks into the next groove | `js/ui/views/machine.js` | `package/app.js` groove loader |
| Grooves One drop, Techno, Disco, Afrobeat (`E16` = all 16 steps) | `js/ui/views/machine.js` | `package/app.js` `GROOVES` (`E816`) |
| "🎲 Surprise me": a random groove, never the empty grid (`defaultRandom`, already imported) | `js/ui/views/machine.js` | `package/app.js` select and loader |
| Offline cache name `drop-the-beat-files-v2` → `v3` | `sw.js` | `package/sw.js` |
| Groove list and swing note | `README.md` | `package/README.md` (Vibe's wording not copied) |
| Two browser regressions (swing reset; new grooves and Surprise me) | `tests/browser/machine.test.mjs` | `dev-tests/tests/grooves.spec.js` (behavior) |

Already present in DTBv49 and kept as they were:
- Funk, Trap (half-time), Dembow and Shuffle.
- Shuffle's own swing of 66%.
- Undo of a groove load.

`dist/drop-the-beat/` was rebuilt with the existing `tools/build-standalone.mjs` (esbuild 0.24.0).
- Rebuilding unmodified DTBv49 the same way reproduces its committed `dist/` byte for byte.
- The rebuilt `sw.js`, `studio.js`, `index.html`, `studio.html`, `LICENSES.md` and `START HERE.txt` are identical to Vibe's package.
- `app.js` differs from Vibe's only in bundler-chosen names (`E16`, `id2`) and the escape form of 🎲.

Rebuilt runtime SHA-256:
- `app.js` ced2b7f923de63e550c1b67b49ab7c82052303b5c6f584a77a79f5a672786d15
- `studio.js` 07d654e7acbee00676bc8a84896650656aa6c272ae3e824cc990b574de7bb663 (unchanged from DTBv49)
- `sw.js` 51feee33cba132050e797e8c9514cba986f61b7d1ab02458fbd37b947d83618d
- `index.html` 6eb22200599541a95b889a48f2fdf55b15b29abb89fd22fc103b6c2de4f7d964 (unchanged)

Unchanged:
- App version 0.2.0-test.
- Save format, lessons, Studio, recording and microphone.

## Open item found in the v58 candidate (local commit 30e5bbc)

Shuffle set swing to 66%, but every one of its hits was on an odd step, and swing moves only even steps (`isSwungTick`).
- In a player-path check, its 13 notes were scheduled with 0 swing delays, so it played straight.
- Resolved in the DTBv59 follow-up below, by GPT's decision.

## DTBv59 follow-up: Shuffle demonstrates its 66% swing (local branch `local/dtb-shuffle-swing`, from 30e5bbc)

GPT's exact decision, applied in `js/ui/views/machine.js`: Shuffle's closed hats go from the eight odd steps (`E8`) to all 16 steps (the existing `E16`). Nothing else changes:
- tempo 92, swing 66, kick 1/9/11, snare 5/13;
- the ID, label and sound;
- the timing engine, the grid and the Shuffle challenge;
- the other presets and the shared `E8`.

Saved songs are not migrated. A Shuffle saved before the change keeps its 13 notes (fixture `tests/fixtures/pre-repair-shuffle-v58.json`, captured from the v58 runtime on a fresh profile). Only a newly loaded Shuffle uses the corrected preset, through the same one-edit Undo path.

Side effect, not a code change: with the optional Level 3 "Shuffle" challenge selected, loading the Shuffle preset now meets it. The challenge asks for exactly what the preset holds.

Regressions:
- `tests/browser/machine.test.mjs`: Shuffle timing, through the real select and `buildTimeline`, over two loops at 66% and 50%.
- `tests/browser/storage.test.mjs`: save, reopen, backup export, fresh-profile import, invalid import, and the older save.
- Both fail on unmodified v58: hats 1, 3 … 15 only, and 13 notes instead of 21.

Vibe regressions:
- The historical file, `candidates/vibe-v50-partial/dev-tests/tests/grooves.spec.js` on `setup/dtb-v50-vibe` (SHA-256 2cf7de5b…), is not changed. On this build it fails "cells of shuffle", and also "surprise me" whenever the random pick is Shuffle. Both failures are its intentionally superseded Shuffle expectation.
- `tests/vibe-working/` is the working copy. Only Shuffle's expected `hatC` line changes, from `E82` to `E816`. Run it with `@playwright/test` against `dist/drop-the-beat/` served at http://127.0.0.1:8137.

The offline cache stays `drop-the-beat-files-v3`. That name was never shipped, and `sw.js` is network first, so a new build loads without another bump.

## 0.2.4-test: the December 14 repairs, now in the source (Claude, Opus 5.6, claude-opus-5-6, 2026-12-23)

The public copy (`play-drop-the-beat`, branch `claude/grev-fixes-v1`, 17 commits, its 0.2.1 to 0.2.3 tests) was repaired in its built files after reviews by Z.ai and Vibe. Those repairs were never in this source. They are now, written into the source modules and rebuilt with the pinned builder:

- a listening quiz can be shown as a picture ("Show me"), and is then marked as done with visual help;
- the last change is written at once when the page closes or hides; a stalled connection opens the saved copy after 3 seconds;
- a backup is offered after three lessons or five beats, with plain warnings when the browser cannot save or cannot keep the spare copy;
- a start-up failure gets a plain screen with the saved work to download (`js/ui/safety.js`); `js/bootwatch.js` then stays quiet;
- one filter and pan per track instead of new ones for every note; browsers without stereo panning or the dialog element still work;
- the tempo slider keeps a tempo outside 60 to 180; the crowd panel explains its points; locked rounds say "Locked"; the tab title follows the page.

Kept from this source where both had changed the same thing: a server error page never replaces the saved copy. `tests/browser/december14.test.mjs`: 8 checks, all 8 fail on `e3b29f4`. `lowcut.test.mjs`: its count of filters now expects one per track.

## 0.2.5-test (2026-12-24, Claude, claude-opus-5-6)

What the keyboard reaches no longer stops under the header (18 of 62 stops on the beat machine did, going backward with Shift+Tab). The header's height is measured (`keepClearOf` in `js/ui/dom.js`, used by both shells). Test: `tests/browser/top-bar.cjs` (7 checks; fails on 0.2.4-test).

## Is the live copy in this source? (2026-12-24, Claude, claude-opus-5-6)

The live copy (`play-drop-the-beat` main, 78ff25c, cache `files-v89`) was compared byte for byte with every stored build. Its closest one is `3766702`: `studio.js`, the pages, the styles and the icon are the same or stored; `app.js` differs in one repair only (25 lines), and `sw.js` in its cache name only. That repair, `followOutputLoop` (in a loop, the lit step follows what is heard, not what is already queued), is in no branch under that name. This source does the same for every loop with `prevTimeline` in `js/audio/engine.js` (`tests/unit/playhead.test.mjs`), so nothing is lost when a newer version replaces the live one.
