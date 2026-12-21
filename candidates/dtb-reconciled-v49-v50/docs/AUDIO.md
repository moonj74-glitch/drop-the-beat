# Audio: scheduling, voices, protection, export

## One timeline, one graph
- `js/core/timeline.js` is the only place note onsets, swing, mutes, solo and monophonic retrigger cuts are computed.
- `js/audio/graph.js` is the only place voices are wired.
- Live playback and offline (WAV) rendering both consume the same timeline and the same graph factory.
- The Studio low cut (`js/core/hpf.js`) is carried on each timeline event as `hpf` (Hz) and wired in the graph as a BiquadFilter `highpass`, Q = 1/√2, between the track level and the pan. It is added per note: the filter is linear, so the sum of filtered notes equals one filter on the track, and live and offline share the same code. Only 40, 80 or 120 Hz ever reaches a node. `bypass` (the desk's Compare) leaves it out; export never passes `bypass`.
- Live and export are identical up to and including the master bus. Tests compare them **before** output protection: the event logs are identical, and samples agree to within 1e-4 when the protected and unprotected graphs render below the ceiling.

## Scheduler (`js/audio/engine.js`)
- A 25 ms timer schedules every event whose time is less than `currentTime + 0.15 s`. Onsets are always on the audio clock.
- The first note is placed `0.12 s` ahead, so it is never classed as late.
- Events closer than 5 ms to "now" are skipped and counted, never played late. A main-thread stall therefore skips notes instead of releasing a burst.
- Visuals read `currentTime − outputLatency` (or `baseLatency`).
- A hidden page, or a context that is suspended or interrupted, pauses playback. The UI shows "Resume starts from bar N". Only Play restarts.
- `navigator.audioSession.type = 'playback'` is set only when the feature exists.

## Swing
- An event at `on % 48 === 24` (one-based even sixteenths 2, 4, 6…) is delayed by `(2 × swing − 1) × one sixteenth`, with swing between 0.50 and 0.75.
- Stored ticks stay on the grid. Swing exists only in the timeline.

## Envelopes (`js/core/sounds.js`, `ENV`)
| Parameter | Value | Use |
|---|---|---|
| attack | 4 ms linear | Pitched voices, click-free start |
| drumAttack | 2 ms | Drums |
| release | Per sound (bass 80 ms, lead 150 ms, keys 250 ms, pad 400 ms) | Exponential to −80 dB, then gain set to 0 |
| retriggerFade | **6 ms** linear | Monophonic bass/melody cut at the next onset |
| stopPad | 5 ms | Oscillator stop after silence |

- The retrigger is a 6 ms crossfade that overlaps the next note's 4 ms attack. It is not "zero overlap".
- Beginner bass notes last one grid step. There is no length menu; other editors keep explicit note durations.
- The browser test measures the largest sample-to-sample step of retriggered sine bass. It stays below 1.6× the sine's own maximum slope.
- Final tuning should come from listening tests on real devices.

## Output protection
- Gain staging: track level (0–1) → [low cut] → master 0.6 → **WaveShaper ceiling** (identity below 0.891 = −1 dBFS sample peak, clamped above, `oversample: 'none'`) → listening gain (≤ 1) → device.
- Measured in Chromium: a deliberately hot mix that peaks above 1.0 without protection comes out at or below 0.8913 with it.
- A high-pass filter can raise peaks a little through phase shift, so it is measured rather than assumed safe. In the browser test, a hot mix with every track cut at 120 Hz peaked at 0.98× the uncut mix, and the protected output still held the ceiling. The low cut sits before the ceiling, and the export over-ceiling check is unchanged.
- This is a digital sample-peak limit only. It makes **no** claim about safe headphone or speaker loudness.

## WAV export (`js/audio/wav.js`)
1. Rendering uses the same timeline (1/2/4/8 loops or the whole arrangement) and the same graph, without protection.
2. Memory and duration are estimated before allocating. If the estimate is over budget the export FAILS, and the creation is kept, never shortened.
3. Non-finite samples cause FAILED.
4. If a tail is still sounding at the end, the render is extended (up to three times). Tails are never cut.
5. A peak above −1 dBFS gives FAILED with a disclosed attenuation, calculated relative to the current export gain (`trim × ceiling/peak × 0.97`). The person can then re-render.
6. The file is encoded as 16-bit PCM with seeded TPDF dither. The **final PCM** peak is checked against the ceiling again.
7. Only READY offers Share/Save, and it needs a fresh tap. Edits mark the render stale.
8. If `navigator.canShare` is unavailable, the download fallback is used. AbortError shows "Share cancelled". Messages say "Handed to your device", never "saved".
