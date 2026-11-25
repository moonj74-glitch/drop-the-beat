// Studio low cut (one high-pass per track): old songs sound exactly as before, the filter
// reaches only its own track, live and export agree, peaks stay protected, and the setting
// travels with the song through Undo, reload, a share link and WAV export.
import test from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, watch, open, go } from './helpers.mjs';

let srv;
let browser;
test.before(async () => { srv = await startServer(); browser = await launch(); });
test.after(async () => { await browser.close(); await srv.close(); });

test('audio: off = the old path; the cut lowers rumble on its track only; live = export; peaks measured and protected', async () => {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  page.setDefaultTimeout(15000);
  const w = watch(page);
  await open(page, `${srv.base}?test=1`);
  const r = await page.evaluate(async () => {
    const { build, timeline, graph } = window.__dtb;
    const S = Array.from({ length: 16 }, (_, i) => i + 1);
    const withCut = (c, hpf) => ({ ...c, ext: { studio: { v: 1, mood: 'chill', form: 'short', hpf } } });
    const bassOnly = build.buildCreation({ tempo: 100, bass: [[1, 36], [5, 36], [9, 36], [13, 36]] }, { seed: 'lc/bass' });
    const hatsOnly = build.buildCreation({ tempo: 100, lanes: { hatC: S } }, { seed: 'lc/hats' });
    const mixed = build.buildCreation({ tempo: 100, lanes: { kick: [1, 9], hatC: S }, bass: [[1, 36], [9, 36]] }, { seed: 'lc/mix' });
    const hot = build.buildCreation({ tempo: 120, lanes: { kick: S, snare: S, clap: S, hatC: S, hatO: S, perc: S }, bass: S.map((s) => [s, 36]), levels: { kick: 1, snare: 1, clap: 1, hatC: 1, hatO: 1, perc: 1, bass: 1 } }, { seed: 'lc/hot' });
    async function render(c, { protect = false, trim = 1, bypass = false } = {}) {
      const tl = timeline.buildTimeline(c, { loops: 1, bypass });
      const octx = new OfflineAudioContext(2, Math.ceil((tl.end + 0.1) * 44100), 44100);
      const g = graph.createGraph(octx, { protect, trim, listeningGain: 1 });
      for (const ev of tl.events) g.playEvent(ev, ev.t);
      const b = await octx.startRendering();
      return [b.getChannelData(0), b.getChannelData(1)];
    }
    const stats = (a) => { let peak = 0; let sum = 0; let n = 0; let finite = true; for (const ch of a) for (const v of ch) { if (!Number.isFinite(v)) finite = false; peak = Math.max(peak, Math.abs(v)); sum += v * v; n++; } return { peak, rms: Math.sqrt(sum / n), finite }; };
    const diff = (a, b) => { let d = 0; for (let ch = 0; ch < 2; ch++) for (let i = 0; i < Math.min(a[ch].length, b[ch].length); i++) d = Math.max(d, Math.abs(a[ch][i] - b[ch][i])); return d; };

    const plain = timeline.buildTimeline(mixed, { loops: 1 });
    const emptyMap = timeline.buildTimeline(withCut(mixed, {}), { loops: 1 });
    const bassCut = timeline.buildTimeline(withCut(mixed, { bass: 120 }), { loops: 1 });
    const off = await render(mixed);
    const offEmpty = await render(withCut(mixed, {}));
    const offBad = await render(withCut(mixed, { bass: 60, kick: 'x', hatC: 1e9 }));
    const bass0 = stats(await render(bassOnly));
    const bass120 = stats(await render(withCut(bassOnly, { bass: 120 })));
    const hats0 = stats(await render(hatsOnly));
    const hats120 = stats(await render(withCut(hatsOnly, { hatC: 120 })));
    const otherTrack = diff(await render(hatsOnly), await render(withCut(hatsOnly, { bass: 120 })));
    const bypassed = diff(off, await render(withCut(mixed, { bass: 120, kick: 80 }), { bypass: true }));
    const cutMix = withCut(mixed, { bass: 120, kick: 80 });
    const liveVsExport = diff(await render(cutMix, { protect: false }), await render(cutMix, { protect: true }));
    const cutMixPeak = stats(await render(cutMix)).peak;
    const all = Object.fromEntries(['kick', 'snare', 'clap', 'hatC', 'hatO', 'perc', 'bass'].map((t) => [t, 120]));
    const hotOff = stats(await render(hot));
    const hotCut = stats(await render(withCut(hot, all)));
    const hotCutProtected = stats(await render(withCut(hot, all), { protect: true, trim: 4 }));
    return {
      plainHasHpf: plain.events.some((e) => 'hpf' in e), emptySame: JSON.stringify(plain) === JSON.stringify(emptyMap),
      bassCutTracks: [...new Set(bassCut.events.filter((e) => e.hpf).map((e) => `${e.track}:${e.hpf}`))],
      offSame: diff(off, offEmpty), offBad: diff(off, offBad),
      bassRatio: bass120.rms / bass0.rms, hatsRatio: hats120.rms / hats0.rms, otherTrack, bypassed, liveVsExport, cutMixPeak,
      hotPeakRatio: hotCut.peak / hotOff.peak, hotFinite: hotCut.finite && hotCutProtected.finite, hotProtectedPeak: hotCutProtected.peak, ceiling: Math.pow(10, -1 / 20),
    };
  });
  console.log('low-cut measurements', JSON.stringify(r));
  assert.equal(r.plainHasHpf, false, 'songs without settings build the same events as before');
  assert.equal(r.emptySame, true);
  // two separate offline renders of the same events differ only by float rounding (~1e-7)
  assert.ok(r.offSame < 1e-6, `an empty setting renders the same (${r.offSame})`);
  assert.ok(r.offBad < 1e-6, `invalid settings never reach audio (${r.offBad})`);
  assert.deepEqual(r.bassCutTracks, ['bass:120'], 'only the chosen track');
  assert.ok(r.bassRatio < 0.85, `a 120 Hz cut lowers a low bass; its harmonics above 120 Hz stay (${r.bassRatio})`);
  assert.ok(r.hatsRatio > 0.95, `and leaves bright hats almost untouched (${r.hatsRatio})`);
  assert.equal(r.otherTrack, 0, 'a cut on another track changes nothing here');
  assert.ok(r.bypassed < 1e-6, `Compare (bypass) is the uncut sound (${r.bypassed})`);
  assert.ok(r.liveVsExport < 1e-4, `live and export agree before protection (${r.liveVsExport})`);
  assert.ok(r.cutMixPeak < 0.891, 'the test mix stays below the ceiling');
  assert.equal(r.hotFinite, true, 'no NaN or infinity');
  assert.ok(r.hotProtectedPeak <= r.ceiling + 1e-6, `the live ceiling still holds with every cut on (${r.hotProtectedPeak})`);
  assert.ok(r.hotPeakRatio < 1.5, `peak change from filtering is measured and bounded (${r.hotPeakRatio})`);
  assert.deepEqual(w.errors, []);
  await ctx.close();
});

test('desk: set a low cut, Undo, keep it through reload, a share link and WAV export; Compare is never saved', async () => {
  const ctx = await browser.newContext({ viewport: { width: 1200, height: 900 } });
  const page = await ctx.newPage();
  page.setDefaultTimeout(15000);
  const w = watch(page);
  await open(page, `${srv.base}studio.html?test=1`);
  await go(page, '#/new');
  await page.click('[data-mood="sunny"] .mood-pick');
  await page.click('[data-form="short"]');
  await page.click('[data-action="write-song"]');
  await page.waitForSelector('[data-desk]');
  const id = await page.evaluate(() => location.hash.split('/')[2]);
  const ext = () => page.evaluate((x) => window.__dtb.app.ws.creations.find((c) => c.id === x).ext.studio, id);
  const tags = await ext();
  assert.equal(await page.locator('[data-hpf="bass"]').inputValue(), '0', 'off by default');
  await page.focus('[data-hpf="bass"]');
  await page.selectOption('[data-hpf="bass"]', '80');
  assert.deepEqual(await ext(), { ...tags, hpf: { bass: 80 } }, 'saved with the song, tags kept');
  assert.equal(await page.evaluate(() => document.activeElement.dataset.hpf), 'bass', 'focus stays on the control');
  await page.click('[data-action="undo"]');
  assert.deepEqual(await ext(), tags, 'Undo removes it');
  await page.selectOption('[data-hpf="bass"]', '120');
  await page.click('[data-action="hpf-bypass"]');
  assert.equal(await page.locator('[data-action="hpf-bypass"]').getAttribute('aria-pressed'), 'true');
  assert.deepEqual(await ext(), { ...tags, hpf: { bass: 120 } }, 'Compare saves nothing');
  await page.waitForFunction(() => document.querySelector('#save-status').dataset.save === 'saved', null, { timeout: 8000 });
  await page.reload();
  await page.waitForSelector('[data-desk]');
  assert.equal(await page.locator('[data-hpf="bass"]').inputValue(), '120', 'kept after reload');
  assert.equal(await page.locator('[data-action="hpf-bypass"]').getAttribute('aria-pressed'), 'false', 'Compare starts off');

  // WAV export renders the cut: the same song exports differently with and without it
  const wav = await page.evaluate(async (x) => {
    const c = window.__dtb.app.ws.creations.find((s) => s.id === x);
    const { hpf, ...rest } = c.ext.studio;
    const { exportWav } = await import('./js/audio/wav.js');
    const a = await exportWav(c, { scope: 'pattern', loops: 1 });
    const b = await exportWav({ ...c, ext: { ...c.ext, studio: rest } }, { scope: 'pattern', loops: 1 });
    if (a.state !== 'READY' || b.state !== 'READY') return { a: a.state, b: b.state };
    const ua = new Uint8Array(await a.blob.arrayBuffer());
    const ub = new Uint8Array(await b.blob.arrayBuffer());
    return { a: a.state, b: b.state, differ: ua.length !== ub.length || ua.some((v, i) => v !== ub[i]) };
  }, id);
  assert.equal(wav.a, 'READY', JSON.stringify(wav));
  assert.equal(wav.b, 'READY');
  assert.equal(wav.differ, true, 'the exported file includes the low cut');

  // a share link brings it to a fresh device
  await page.goto(`${srv.base}index.html?test=1#/library`);
  await page.waitForSelector('html[data-ready="true"]');
  const link = await page.evaluate(async (x) => {
    const { shareFragment } = await import('./js/core/codes.js');
    return location.origin + location.pathname + '?test=1' + shareFragment(window.__dtb.app.ws.creations.find((c) => c.id === x));
  }, id);
  const ctx2 = await browser.newContext({ viewport: { width: 1200, height: 900 } });
  const p2 = await ctx2.newPage();
  p2.setDefaultTimeout(15000);
  await open(p2, link);
  await p2.locator('main h1', { hasText: 'Shared:' }).waitFor();
  await p2.click('[data-action="remix-shared"]');
  await p2.waitForTimeout(500);
  assert.deepEqual(await p2.evaluate(() => window.__dtb.app.ws.creations[0].ext.studio), { ...tags, hpf: { bass: 120 } });
  assert.deepEqual(w.errors, []);
  await ctx2.close();
  await ctx.close();
});

test('audio: a cut track rings out cleanly, with no click and the same result every render', async () => {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  page.setDefaultTimeout(15000);
  const w = watch(page);
  await open(page, `${srv.base}?test=1`);
  const r = await page.evaluate(async () => {
    const { build, timeline, graph } = window.__dtb;
    // retriggered low bass: each note is cut by the next, the case most likely to click
    const c = build.buildCreation({ tempo: 120, bass: [[1, 29], [2, 31], [3, 29], [4, 33], [5, 29], [9, 31], [10, 29]] }, { seed: 'lc/tail' });
    const cut = { ...c, ext: { studio: { v: 1, hpf: { bass: 40 } } } };
    async function render(x) {
      const tl = timeline.buildTimeline(x, { loops: 2 });
      const octx = new OfflineAudioContext(1, Math.ceil((tl.end + 0.3) * 44100), 44100);
      const g = graph.createGraph(octx, {});
      for (const ev of tl.events) g.playEvent(ev, ev.t);
      return (await octx.startRendering()).getChannelData(0);
    }
    const maxStep = (a) => { let m = 0; for (let i = 1; i < a.length; i++) m = Math.max(m, Math.abs(a[i] - a[i - 1])); return m; };
    const a = await render(cut);
    const b = await render(cut);
    let same = 0;
    for (let i = 0; i < a.length; i++) same = Math.max(same, Math.abs(a[i] - b[i]));
    return { same, stepCut: maxStep(a), stepOff: maxStep(await render(c)), finite: a.every(Number.isFinite) };
  });
  console.log('low-cut tail', JSON.stringify(r));
  assert.ok(r.same < 1e-6, `two renders agree (${r.same})`);
  assert.equal(r.finite, true);
  assert.ok(r.stepCut <= r.stepOff * 1.6, `no click from the filter: largest step ${r.stepCut} vs ${r.stepOff} uncut`);
  assert.deepEqual(w.errors, []);
  await ctx.close();
});
