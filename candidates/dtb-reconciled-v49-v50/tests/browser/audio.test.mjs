// Audio engine, output protection and WAV export — real Chromium Web Audio.
import test from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, watch, open, go } from './helpers.mjs';

let srv;
let browser;
let page;
let w;
test.before(async () => {
  srv = await startServer();
  browser = await launch();
});
// Do not carry simulated visibility, UI, saves or dialogs into the next case.
test.beforeEach(async () => {
  page = await browser.newPage({ viewport: { width: 1200, height: 900 }, acceptDownloads: true });
  page.setDefaultTimeout(20000);
  w = watch(page);
  await open(page, `${srv.base}?test=1`);
});
test.afterEach(async () => {
  try { assert.deepEqual(w.errors, []); }
  finally { await page.close(); }
});
test.after(async () => { await browser.close(); await srv.close(); });

async function newBeatWith(cells) {
  await go(page, '#/create');
  assert.deepEqual(await page.locator('dialog[open] h2').allTextContents(), [], 'unexpected modal before New beat');
  await page.click('[data-action="new-beat"]');
  await page.locator('.beat-editor').waitFor();
  for (const [t, s] of cells) await page.locator(`.cell[data-track="${t}"][data-step="${s}"]`).click();
}

test('user gesture starts audio; first note is scheduled with a lead, not classed as late', async () => {
  await newBeatWith([['kick', 1], ['kick', 9]]);
  await page.evaluate(() => { window.__dtb.engine.stats.skipped = 0; });
  await page.click('.transport .btn.play');
  await page.waitForTimeout(600);
  const s = await page.evaluate(() => ({ ...window.__dtb.engine.stats, state: window.__dtb.engine.ctx.state }));
  assert.equal(s.state, 'running');
  assert.ok(s.firstNoteLead > 0.05 && s.firstNoteLead < 0.2, `lead ${s.firstNoteLead}`);
  assert.equal(s.skipped, 0);
  await page.click('.transport .btn.play'); // stop
});

test('a main-thread stall skips missed events instead of playing a backlog', async () => {
  await newBeatWith(Array.from({ length: 16 }, (_, i) => ['hatC', i + 1]));
  await page.click('.transport .btn.play');
  await page.waitForTimeout(500);
  const r = await page.evaluate(async () => {
    const eng = window.__dtb.engine;
    const log = [];
    const orig = eng.graph.playEvent;
    eng.graph.playEvent = (ev, when) => { log.push({ when, now: eng.ctx.currentTime }); return orig(ev, when); };
    const skippedBefore = eng.stats.skipped;
    const t0 = performance.now();
    while (performance.now() - t0 < 700) { /* busy: simulate a stall */ }
    await new Promise((res) => setTimeout(res, 400));
    eng.graph.playEvent = orig;
    return { skipped: eng.stats.skipped - skippedBefore, late: log.filter((l) => l.when < l.now).length, n: log.length };
  });
  assert.ok(r.skipped > 0, 'missed events were skipped');
  assert.equal(r.late, 0, 'nothing scheduled in the past');
  await page.click('.transport .btn.play');
});

test('backgrounding pauses with a clear restart position; an unrelated tap does not restart', async () => {
  await newBeatWith([['kick', 1]]);
  await page.click('.transport .btn.play');
  await page.waitForTimeout(3200);
  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  assert.equal(await page.evaluate(() => window.__dtb.engine.state), 'paused');
  assert.match(await page.locator('.transport-status').textContent(), /background.*Resume starts from bar \d/);
  await page.evaluate(() => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'visible' }); document.dispatchEvent(new Event('visibilitychange')); });
  await page.click('main h1');
  await page.waitForTimeout(300);
  assert.equal(await page.evaluate(() => window.__dtb.engine.state), 'paused', 'no automatic restart');
  await page.click('.transport .btn.play');
  await page.waitForTimeout(300);
  assert.equal(await page.evaluate(() => window.__dtb.engine.state), 'playing');
  await page.click('.transport .btn.play');
});

test('repeated route changes dispose voices, callbacks and listeners', async () => {
  await newBeatWith([['kick', 1], ['snare', 5], ['hatC', 3]]);
  const id = await page.evaluate(() => location.hash);
  // Baseline on the screen the loop ends on (the beat machine has its own live players), so
  // only listeners left behind by the 25 visits count.
  await page.evaluate(() => { location.hash = '#/'; });
  await page.waitForTimeout(300);
  const base = await page.evaluate(() => window.__dtb.engine.listeners.size);
  for (let i = 0; i < 25; i++) {
    await page.evaluate((h) => { location.hash = h; }, id);
    await page.waitForTimeout(60);
    await page.click('.transport .btn.play');
    await page.waitForTimeout(80);
    await page.evaluate(() => { location.hash = '#/'; });
    await page.waitForTimeout(60);
  }
  await page.waitForTimeout(800);
  const r = await page.evaluate(() => ({ listeners: window.__dtb.engine.listeners.size, active: window.__dtb.engine.graph.activeCount(), state: window.__dtb.engine.state, timer: window.__dtb.engine.timer }));
  assert.equal(r.state, 'idle');
  assert.equal(r.timer, null);
  assert.equal(r.active, 0);
  assert.ok(r.listeners <= base + 2, `listeners ${base} → ${r.listeners}`);
});

test('output protection holds the −1 dBFS sample-peak ceiling under hot input (measured)', async () => {
  const r = await page.evaluate(async () => {
    const { build, timeline, graph } = window.__dtb;
    const S = Array.from({ length: 16 }, (_, i) => i + 1);
    const c = build.buildCreation({ tempo: 120, lanes: { kick: S, snare: S, clap: S, hatC: S, hatO: S, perc: S }, bass: S.map((s) => [s, 36]), levels: { kick: 1, snare: 1, clap: 1, hatC: 1, hatO: 1, perc: 1, bass: 1 } }, { seed: 'hot' });
    const tl = timeline.buildTimeline(c, { loops: 2 });
    async function render(protect, trim) {
      const ctx = new OfflineAudioContext(2, Math.ceil((tl.end + 0.1) * 44100), 44100);
      const g = graph.createGraph(ctx, { protect, trim, listeningGain: 1 });
      for (const ev of tl.events) g.playEvent(ev, ev.t);
      const b = await ctx.startRendering();
      let peak = 0;
      for (let ch = 0; ch < 2; ch++) for (const v of b.getChannelData(ch)) peak = Math.max(peak, Math.abs(v));
      return peak;
    }
    return { unprotected: await render(false, 4), protectedPeak: await render(true, 4), ceiling: Math.pow(10, -1 / 20) };
  });
  assert.ok(r.unprotected > 1, `hot input really is hot (${r.unprotected})`);
  assert.ok(r.protectedPeak <= r.ceiling + 1e-6, `protected peak ${r.protectedPeak} ≤ ${r.ceiling}`);
});

test('live and export agree before protection: same events, timing, gains, pans and voice parameters', async () => {
  await newBeatWith([['kick', 1], ['snare', 5], ['hatC', 3], ['hatO', 15], ['perc', 7]]);
  await page.locator('.cell[data-track="bass"][data-step="1"]').click();
  await page.locator('.cell[data-track="bass"][data-step="2"]').click();
  const r = await page.evaluate(async () => {
    const { engine, app, timeline, graph, model } = window.__dtb;
    let c = app.ws.creations.at(-1);
    c = model.setTrack(c, 'hatC', { pan: -0.5, level: 0.4 });
    c = model.setSwing(c, 62);
    const log = [];
    const orig = engine.graph.playEvent;
    engine.graph.playEvent = (ev, when) => { log.push({ when, ev }); return orig(ev, when); };
    await engine.play({ id: 'agree', loop: true, build: () => timeline.buildTimeline(c, { loops: 1, continueLoop: true }) });
    const start = engine.cycleStart;
    await new Promise((res) => setTimeout(res, 2600));
    engine.stop();
    engine.graph.playEvent = orig;
    const live = log.filter((l) => l.when - start < 2.4 - 1e-6).map((l) => ({ t: +(l.when - start).toFixed(9), sound: l.ev.sound, gain: l.ev.gain, pan: l.ev.pan, params: JSON.stringify(l.ev.params), cut: l.ev.cutAt === undefined ? null : +(l.ev.cutAt).toFixed(9), midi: l.ev.midi ?? null }));
    const exp = timeline.buildTimeline(c, { loops: 2 }).events.filter((e) => e.t < 2.4 - 1e-6).map((e) => ({ t: +e.t.toFixed(9), sound: e.sound, gain: e.gain, pan: e.pan, params: JSON.stringify(e.params), cut: e.cutAt === undefined ? null : +(e.cutAt).toFixed(9), midi: e.midi ?? null }));
    // sample-level: the protected graph is transparent below the ceiling
    const tl = timeline.buildTimeline(c, { loops: 1 });
    async function render(protect) {
      const ctx = new OfflineAudioContext(2, Math.ceil((tl.end + 0.1) * 44100), 44100);
      const g = graph.createGraph(ctx, { protect, listeningGain: 1 });
      for (const ev of tl.events) g.playEvent(ev, ev.t);
      return ctx.startRendering();
    }
    const a = await render(false);
    const b = await render(true);
    let diff = 0;
    let peak = 0;
    for (let ch = 0; ch < 2; ch++) { const x = a.getChannelData(ch); const y = b.getChannelData(ch); for (let i = 0; i < x.length; i++) { diff = Math.max(diff, Math.abs(x[i] - y[i])); peak = Math.max(peak, Math.abs(x[i])); } }
    return { live, exp, diff, peak };
  });
  assert.deepEqual(r.live, r.exp);
  assert.ok(r.peak < 0.891);
  assert.ok(r.diff < 1e-4, `pre-ceiling difference ${r.diff}`);
});

test('bass retriggers are click-free; all samples finite; release tails are kept', async () => {
  const r = await page.evaluate(async () => {
    const { build, timeline, graph } = window.__dtb;
    const c = build.buildCreation({ tempo: 120, bass: [[1, 36], [2, 43], [3, 36], [4, 45], [5, 36]], sounds: { bass: 'dtb.sub.v1' } }, { seed: 'retrig' });
    const tl = timeline.buildTimeline(c, { loops: 1 });
    const ctx = new OfflineAudioContext(1, Math.ceil((tl.end + 0.1) * 44100), 44100);
    const g = graph.createGraph(ctx, {});
    for (const ev of tl.events) g.playEvent(ev, ev.t);
    const x = (await ctx.startRendering()).getChannelData(0);
    let finite = true;
    let maxStep = 0;
    for (let i = 1; i < x.length; i++) { if (!Number.isFinite(x[i])) finite = false; maxStep = Math.max(maxStep, Math.abs(x[i] - x[i - 1])); }
    // a sine at its peak level changes by at most 2π·f/sr·A per sample; anything far above is a click
    const peak = Math.max(...Array.from(x, Math.abs));
    const sineSlope = 2 * Math.PI * 110 / 44100 * peak;
    const lastNoteEnd = tl.events.at(-1).t + tl.events.at(-1).dur;
    let tailEnergy = 0;
    for (let i = Math.floor(lastNoteEnd * 44100); i < Math.floor((lastNoteEnd + 0.05) * 44100); i++) tailEnergy = Math.max(tailEnergy, Math.abs(x[i]));
    return { finite, maxStep, sineSlope, tail: tl.tail, tailEnergy, endSample: Math.abs(x[x.length - 1]) };
  });
  assert.equal(r.finite, true);
  assert.ok(r.maxStep < r.sineSlope * 1.6, `max sample step ${r.maxStep} vs sine slope ${r.sineSlope}`);
  assert.ok(r.tailEnergy > 1e-3, 'release tail is present after the last note');
  assert.ok(r.endSample < 1e-4, 'render ends after the tail decays');
});

test('WAV export: 1/2/4/8 loops and full arrangements, final 16-bit PCM checked against the ceiling, nothing cut', async () => {
  const r = await page.evaluate(async () => {
    const { build, timeline, wav } = window.__dtb;
    const c = build.buildCreation({ tempo: 120, lanes: { kick: [1, 9], snare: [5, 13], hatC: [1, 3, 5, 7, 9, 11, 13, 15] }, chords: ['C'], sounds: { harmony: 'dtb.pad.v1' } }, { seed: 'exp' });
    const out = {};
    for (const n of [1, 2, 4, 8]) {
      const res = await wav.exportWav(c, { scope: 'pattern', loops: n });
      const music = timeline.buildTimeline(c, { loops: n });
      out[n] = { state: res.state, seconds: res.seconds, music: music.musicEnd, end: music.end, pcmPeak: res.pcmPeak, bytes: res.bytes };
    }
    const song = build.buildCreation({ tempo: 140, patterns: { A: { lanes: { kick: [1, 9] } }, W: { meter: [3, 4], lanes: { kick: [1] } } }, main: 'A', sections: [['A', 3, 'intro'], ['W', 2, 'verse'], ['A', 1, 'outro']] }, { seed: 'exp-song' });
    const rs = await wav.exportWav(song, { scope: 'arrangement' });
    const ms = timeline.buildTimeline(song, { scope: 'arrangement' }).musicEnd;
    return { out, song: { state: rs.state, seconds: rs.seconds, music: ms } };
  });
  for (const n of [1, 2, 4, 8]) {
    const o = r.out[n];
    assert.equal(o.state, 'READY');
    assert.ok(Math.abs(o.music - n * 2) < 1e-9);
    assert.ok(o.seconds >= o.end, `loop ${n}: file ${o.seconds}s covers music + tail ${o.end}s`);
    assert.ok(o.pcmPeak <= Math.pow(10, -1 / 20));
    assert.equal(o.bytes, 44 + Math.round(o.seconds * 44100) * 4);
  }
  assert.equal(r.song.state, 'READY');
  assert.ok(r.song.seconds >= r.song.music);
});

test('WAV export: over-ceiling mixes FAIL with a disclosed relative attenuation, re-render passes; oversized exports are refused, not shortened', async () => {
  const r = await page.evaluate(async () => {
    const { build, wav } = window.__dtb;
    const S = Array.from({ length: 16 }, (_, i) => i + 1);
    const c = build.buildCreation({ tempo: 120, lanes: { kick: S, snare: S, clap: S, hatO: S }, levels: { kick: 1, snare: 1, clap: 1, hatO: 1 } }, { seed: 'loud' });
    // start from a raised existing export gain (3×) so the mix is certainly over the ceiling
    const first = await wav.exportWav(c, { loops: 1, trim: 3 });
    const second = first.state === 'FAILED' ? await wav.exportWav(c, { loops: 1, trim: first.suggestedTrim }) : null;
    const huge = await wav.exportWav(c, { loops: 8, budget: 1000 });
    return { first: { state: first.state, reason: first.reason, peak: first.peak, trim: first.suggestedTrim }, second: second && { state: second.state, pcmPeak: second.pcmPeak, trim: second.trim }, huge: { state: huge.state, reason: huge.reason, message: huge.message } };
  });
  assert.equal(r.first.state, 'FAILED');
  assert.equal(r.first.reason, 'over-ceiling');
  assert.ok(Math.abs(r.first.trim - 3 * (0.8912509381337456 / r.first.peak) * 0.97) < 1e-9, 'attenuation is relative to the existing gain');
  assert.equal(r.second.state, 'READY');
  assert.ok(r.second.pcmPeak <= 0.8912509381337456);
  assert.equal(r.huge.state, 'FAILED');
  assert.equal(r.huge.reason, 'too-large');
  assert.match(r.huge.message, /nothing was shortened/);
});

// Share capabilities are stubbed explicitly in every case, so results do not depend on
// whether this browser exposes Web Share, and nothing is ever sent to another app or person.
async function stubShare(mode) {
  await page.evaluate((m) => {
    window.__shareCalls = 0;
    const define = (name, value) => Object.defineProperty(navigator, name, { value, configurable: true, writable: true });
    if (m === 'unsupported') { define('canShare', undefined); define('share', undefined); return; }
    define('canShare', () => true);
    define('share', () => {
      window.__shareCalls++;
      if (m === 'success') return Promise.resolve();
      if (m === 'cancel') return Promise.reject(Object.assign(new Error('cancel'), { name: 'AbortError' }));
      return Promise.reject(Object.assign(new Error('denied'), { name: 'NotAllowedError' }));
    });
  }, mode);
}

async function expectNoDownload(action) {
  let downloaded = false;
  const on = () => { downloaded = true; };
  page.on('download', on);
  await action();
  await page.waitForTimeout(500);
  page.off('download', on);
  return downloaded;
}

test('export dialog: explicit share capabilities — unsupported → download, success, cancel without download, failure with working Download WAV, explicit download, stale renders blocked', async () => {
  await newBeatWith([['kick', 1], ['snare', 5]]);
  await page.click('[data-action="export"]');
  await page.click('[data-action="render"]');
  await page.locator('[data-export-state="READY"]').waitFor();
  const status = page.locator('[data-share-status]');

  await stubShare('unsupported');
  let dl = page.waitForEvent('download');
  await page.click('[data-action="share"]');
  assert.match((await dl).suggestedFilename(), /\.wav$/);
  await status.filter({ hasText: 'downloads' }).waitFor();

  await stubShare('success');
  assert.equal(await expectNoDownload(() => page.click('[data-action="share"]')), false);
  await status.filter({ hasText: 'Handed to your device.' }).waitFor();
  assert.equal(await page.evaluate(() => window.__shareCalls), 1);

  await stubShare('cancel');
  assert.equal(await expectNoDownload(() => page.click('[data-action="share"]')), false, 'cancel never silently downloads');
  await status.filter({ hasText: 'Share cancelled.' }).waitFor();
  await page.locator('[data-export-state="READY"]').waitFor();

  await stubShare('fail');
  assert.equal(await expectNoDownload(() => page.click('[data-action="share"]')), false);
  await status.filter({ hasText: 'Use Download WAV instead' }).waitFor();
  dl = page.waitForEvent('download');
  await page.click('[data-action="download"]');
  assert.match((await dl).suggestedFilename(), /\.wav$/);
  await status.filter({ hasText: 'downloads' }).waitFor();

  // edit while READY is shown → stale; neither share nor download is offered until re-rendered
  await page.evaluate(() => {
    const { app, app_mod, model } = window.__dtb;
    const c = app.ws.creations.at(-1);
    app_mod.update((ws) => ({ ...ws, creations: ws.creations.map((x) => (x.id === c.id ? model.toggleStep(x, x.main, 'kick', 4, 24) : x)) }));
  });
  await page.locator('[data-export-state="STALE"]').waitFor();
  assert.equal(await page.locator('[data-action="share"]').count(), 0);
  assert.equal(await page.locator('[data-action="download"]').count(), 0);
  await page.click('[data-action="render"]');
  await page.locator('[data-export-state="READY"]').waitFor();
  await page.keyboard.press('Escape');
  assert.deepEqual(w.errors, []);
});
