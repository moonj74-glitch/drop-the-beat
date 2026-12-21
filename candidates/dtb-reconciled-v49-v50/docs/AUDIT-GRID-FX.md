# Audit: 32-step and triplet grids, Studio EQ, compression and reverb (GPT DTBv86 #4)

Read-only audit, 2026-11-25. Nothing here is built. Line numbers are as of this commit.

## A. 32-step and triplet grids

- **Timing is already fine enough.**
  - Events are whole-number ticks with `PPQ = 96` (`js/core/constants.js:20`).
  - A 32nd note is 12 ticks, a triplet 16th is 16 ticks and a triplet 8th is 32 ticks, so every position is exact.
  - The model already takes the step size as a parameter (`js/core/model.js:76-103`).
- **Schema v1 already accepts it.**
  - The check is only that `on` and `gate` are whole numbers inside the pattern (`js/core/schema.js:141-142`). There is no step-size rule, so old saves are untouched.
  - The real limit is size: at most 1000 events per pattern, and a byte limit set at twice the measured fixture size (`js/core/limits.js:20-44`). A dense 32-step pattern would eat most of that margin.
  - Raising these limits would make older builds reject newer saves.
- **Swing assumes 16ths.**
  - Only ticks where `on % 48 === 24` are delayed (`js/core/timeline.js:18`).
  - Triplets would never swing.
  - With 32nds, a fully swung 16th lands on the 32nd after it and flams.
- **Editor.** `stepGrid` works out its cell count from `stepTicks`, but several things are tied to 16:
  - Every caller passes `SIXTEENTH`.
  - The machine's "step N of 16" readout and `% 16` (`js/ui/views/machine.js:223`).
  - CSS that groups steps in 4s (`css/app.css:429-431`).
  - The 4-column phone layout (`js/ui/grid.js:202`). 24 steps don't fall into beats of 4, and 32 columns would overflow.
- **Hidden notes.** A 16-step grid skips events that aren't on it (`js/core/model.js:79`), so a triplet note would be invisible and impossible to edit there.
- **Export, scheduler and codes have no 16-step assumption.** WAV renders the timeline. There is no MIDI export.
- **Lessons, Groove Match, challenges and today prompts are written in 16ths.** Notes off that grid only ever count as "extra", so nothing breaks, but no lesson can ask for triplets.

**Smallest first outcome:** a 16 / 32 / triplet choice for the Studio desk's Drums editor only.
- Choose the grid from the notes already there, so nothing is hidden.
- Save nothing, or only a `ws.ext.studio` preference.
- Leave lessons, Groove Match and the beat machine on 16.
- Touches: `js/studio/views/desk.js`, the phone columns in `js/ui/grid.js`, and `css/app.css`, plus tests.
- Risks: swing flams on 32nds (turn swing off or disable it on that grid), and notes hidden when switching back to 16.

## B. Studio EQ, compression and reverb

- **How the sound is wired now.**
  - Each note goes level → pan → master (`js/audio/graph.js:45-52`). There are no lasting per-track buses.
  - Live sound then passes through the −1 dBFS ceiling and a listening gain.
  - Export has no ceiling and fails as "over-ceiling" instead (`js/audio/wav.js:111-123`).
- **Where settings would be saved.**
  - Track settings are closed under v1 (`js/core/schema.js:99-111`), so effect settings need `ext`.
  - `creation.ext.studio` already holds the song tags, travels in share codes and reaches WAV export.
  - `ws.ext.studio` would do none of those without extra plumbing.
  - The standing rule says new data goes in `ws.ext` only, so whether `creation.ext` is allowed is GPT's (and Jason's) call.
- **Live and export must match.**
  - `renderTimeline` builds the same graph in an `OfflineAudioContext` (`js/audio/wav.js:21-28`), so every effect must be added in both places.
  - A browser test requires live and export to agree within 1e-4 (`tests/browser/audio.test.mjs:125-161`).
- **Reverb tails.**
  - The timeline ignores tails (`js/core/timeline.js:95-100`).
  - Export extends the render by at most 3 × 1 s, then fails with "tail".
- **Hearing safety.**
  - Every effect must sit before the ceiling.
  - Compressor make-up gain and reverb build-up are the main risks to loudness.
- **Tests that already pin this behaviour:** ceiling (`audio.test.mjs:104-123`), live = export (125-161), export (190-232), pads go through the protected graph (`machine.test.mjs:67`), studio ext merge (`tests/unit/studio.test.mjs:111`).

**Smallest first outcome:** a cut-only low-cut filter per Studio track.
- It cannot raise peaks much and has no tail, so it is the safest first effect.
- Settings go in `creation.ext.studio.eq`, which is valid under v1 and travels with the song.
- Carry them on the timeline so live and export read from one place.
- Touches: `js/audio/graph.js`, `js/core/timeline.js`, `js/audio/engine.js`, `js/audio/wav.js` and `js/studio/views/desk.js`, plus an extended live = export test.
- Do compression and reverb later, once live and export are proven to match.

The event-count and byte figures above are estimates, not measured.
