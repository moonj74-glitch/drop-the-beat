# Device gate (not yet done)

None of these checks have been run. The build was tested only in headless Chromium (Playwright 1.63, Chromium build 1243) on Linux, which is not Safari. The tests' clicks do generate trusted user activation, but that does not prove real unlocking on iOS.

## Physical iPhone Safari (and home-screen standalone mode)
- [ ] The first tap unlocks audio. Play starts sound with the silent switch both on and off (`audioSession.type = 'playback'` where available).
- [ ] An incoming call, Siri or another app's audio pauses playback. On return the screen shows "Resume starts from bar N", and nothing restarts by itself.
- [ ] Locking the screen or switching apps pauses playback.
- [ ] The visual playhead lines up with the audio on speaker and on wired headphones. Bluetooth latency (AirPods) feels acceptable or is reported.
- [ ] Listening for clicks: bass retriggers, the kick lab's short and long kicks, and chord changes.
- [ ] Levels: no harshness at full listening volume. The −1 dBFS digital limiter does not pump audibly.
- [ ] WAV: Share/Save opens the share sheet. Saving to Files works. Cancelling shows "Share cancelled".
- [ ] Share link opens in Safari and in Messages. Long links are not truncated.
- [ ] Safe areas (notch, home indicator) in portrait and landscape. One part at a time on the phone grid. Dynamic Type and zoom.
- [ ] Two tabs: the second shows Read-only and takes over after the first closes.
- [ ] Storage eviction: Safari may clear script-written storage for sites that go unused, and the game says so. Check the Save codes export and re-import round trip.
- [ ] Read-aloud voice quality, and that it stops when Stop is pressed or the page changes.

## Jason's listening and playtest findings
- [ ] Tempo, tuning and loudness of every synth voice.
- [ ] Deck activity timing window, with timing help off.
- [ ] Clarity of every step's instructions, and how hard each one is.

## The Studio (studio.html)

- [ ] Opens on iPhone Safari; no sound before the first tap; demo song and mood previews play.
- [ ] Writing a song, then reloading, keeps it (and it appears in Drop the Beat's library).
- [ ] Timeline blocks, channel-strip sliders and helpers are comfortable to tap at phone width.
- [ ] Playhead and meters line up with what you hear (listening check, Bluetooth too).
- [ ] Moving between Drop the Beat and the Studio keeps the latest edit (pending save flushed).
- [ ] VoiceOver reads timeline blocks (section, pattern, repeats, bars) and session status.
