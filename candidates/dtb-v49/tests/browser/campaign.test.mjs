// Plays the entire campaign — all six lessons, all 39 steps and the Chicago stop — through the
// real UI with clicks, in headless Chromium. Audio runs (headless audio clock); "heard"
// requirements are satisfied by actually playing. Takes a few minutes.
import test from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, watch, open, go, block } from './helpers.mjs';
import { STEPS, STOP_PAGES } from '../../js/content/lessons.js';
import { LESSONS } from '../../js/content/curriculum.js';
import { CHORDS } from '../../js/core/music.js';

const HEARD = 45000;

async function waitHeard(b) {
  await b.locator('.heard-flag', { hasText: '✓' }).first().waitFor({ timeout: HEARD });
}

async function playWork(b) {
  await b.locator('.transport .btn.play').first().click();
}

async function clickCells(b, track, steps) {
  for (const s of steps) await b.locator(`.cell[data-track="${track}"][data-step="${s}"]`).click();
}

async function solveBlock(page, step, blk) {
  const b = block(page, blk.id);
  switch (blk.type) {
    case 'example':
    case 'card':
      if (!blk.required) return;
      await b.locator('.btn.play').first().click();
      await waitHeard(b);
      return;
    case 'quiz':
      await b.locator(`[data-answer="${blk.answer}"]`).click();
      await b.locator('.option.correct').waitFor();
      return;
    case 'keys':
      for (const n of blk.prompts) {
        await b.locator(`.prompt[data-prompt="${n}"]`).waitFor();
        await page.waitForTimeout(320);
        await b.locator(`.key[data-note="${n}"]`).click();
      }
      await b.locator('.prompt', { hasText: 'All seven' }).waitFor();
      return;
    case 'triads': {
      const keys = { C: [60, 64, 67], F: [65, 69, 72], G: [67, 71, 74], Am: [69, 72, 76] };
      for (const ch of blk.chords) {
        await page.waitForTimeout(320);
        for (const m of keys[ch]) await b.locator(`.key[data-midi="${m}"]`).click();
        await b.locator('.feedback', { hasText: CHORDS[ch].label }).waitFor();
      }
      return;
    }
    case 'grid': {
      const ck = blk.check;
      if (ck.kind === 'cells') for (const l of ck.lanes) { await b.locator(`[data-key="pick-${l.track}"]`).click(); await clickCells(b, l.track, l.steps); }
      if (ck.kind === 'variation') { await clickCells(b, 'perc', [2]); await clickCells(b, 'clap', [16]); }
      if (ck.kind === 'coincide') {
        await b.locator('[data-key="pick-bass"]').click();
        await b.locator('[data-pitch="36"]').click();
        await clickCells(b, 'bass', [1]);
        await b.locator('[data-pitch="43"]').click();
        await clickCells(b, 'bass', [9]);
        // Set pitch mode changes a note without removing it
        await b.locator('[data-key="bassmode-pitch"]').click();
        await clickCells(b, 'bass', [9]);
        await b.locator('[data-pitch="45"]').click();
        await b.locator('.cell[data-track="bass"][data-step="9"][aria-pressed="true"]', { hasText: 'A2' }).waitFor();
      }
      if (ck.kind === 'waltz') {
        await b.locator('[data-key="pick-bass"]').click();
        await clickCells(b, 'bass', [1]);
        await b.locator('[data-key="pick-chord"]').click();
        await clickCells(b, 'chord', [3, 5]);
      }
      if (ck.kind === 'velocityLevels') {
        await b.locator('[data-key="pick-hatC"]').click();
        await b.locator('[data-key="velmode-vel"]').click();
        await clickCells(b, 'hatC', [3]);
      }
      if (ck.kind === 'rootBass') {
        const text = await b.locator('.chord-info').textContent();
        const chords = [...text.matchAll(/bar \d (\w+)/g)].map((m) => m[1]);
        for (let bar = 0; bar < 4; bar++) {
          await b.locator(`[data-key="bar-${bar}"]`).click();
          await b.locator(`[data-pitch="${CHORDS[chords[bar]].bass}"]`).click();
          await clickCells(b, 'bass', [bar * 16 + 1]);
        }
      }
      await b.locator('.soft-check.ok').waitFor();
      await playWork(b);
      await waitHeard(b);
      return;
    }
    case 'melody':
      for (const [st, m] of [[1, 64], [3, 67], [7, 60]]) await b.locator(`.mcell[data-step="${st}"][data-midi="${m}"]`).click();
      await playWork(b);
      await waitHeard(b);
      return;
    case 'chords':
      for (const [bar, ch] of [[1, 'C'], [2, 'F'], [3, 'G'], [4, 'C']]) await b.locator(`[data-bar="${bar}"][data-chord="${ch}"]`).click();
      await playWork(b);
      await waitHeard(b);
      return;
    case 'echo':
      for (const [st, m] of blk.target) await b.locator(`.mcell[data-step="${st}"][data-midi="${m}"]`).click();
      await b.locator('.feedback.ok').waitFor();
      return;
    case 'arrange': {
      await b.locator('[data-action="duplicate-pattern"]').click();
      await b.locator('.cell[data-track="clap"][data-step="16"]').click();
      const patIds = await b.locator('#add-pat option').evaluateAll((os) => os.map((o) => o.value));
      for (const [role, pid] of [['verse', patIds[0]], ['chorus', patIds[1]]]) {
        await b.locator('#add-role').selectOption(role);
        await b.locator('#add-pat').selectOption(pid);
        await b.locator('[data-key="add-sec"]').click();
      }
      await b.locator('[data-key="scope-arrangement"]').click();
      await playWork(b);
      await b.locator('.heard-flag', { hasText: 'Whole arrangement heard' }).waitFor({ timeout: HEARD });
      return;
    }
    case 'song':
    case 'editor':
      if (!blk.check || blk.check.kind !== 'song') return;
      await buildSong(page, b);
      return;
    case 'groove':
      // a free hint highlights a cell and never reduces rewards (stars are still checked below)
      await b.locator(`[data-key="ghint-${blk.id}"]`).click();
      await b.locator('.cell.hint').first().waitFor();
      for (const layer of blk.layers) {
        await b.locator(`.cell[data-track="${layer.track}"][data-step="${layer.steps[0]}"]:not([aria-disabled="true"])`).waitFor();
        await clickCells(b, layer.track, layer.steps);
      }
      await b.locator('.star.on', { hasText: 'Full groove' }).waitFor();
      await b.locator('.star.on', { hasText: 'First layer' }).waitFor();
      if (blk.variation) {
        await b.locator('[data-key="pick-hatC"]').click();
        await clickCells(b, 'hatC', [2]);
        await playWork(b);
        await b.locator('.star.on', { hasText: 'Your variation' }).waitFor({ timeout: HEARD });
      }
      return;
    case 'deck': {
      await b.locator('[data-action="deck-start"]').click();
      await page.waitForTimeout(1200);
      await b.locator('[data-action="deck-cue"]').click();
      await b.locator('.counter', { hasText: 'extended 1 of 2' }).waitFor({ timeout: 15000 });
      await page.waitForTimeout(800);
      await b.locator('[data-action="deck-cue"]').click();
      await b.locator('.counter', { hasText: 'extended 2 of 2' }).waitFor({ timeout: 15000 });
      return;
    }
    case 'kicklab':
      for (const [slot, v, label] of [['short', '0.15', 'Short kick heard'], ['long', '0.9', 'Long kick heard']]) {
        const s = b.locator(`[data-slot="${slot}"]`);
        await s.locator('input[type="range"]').fill(v);
        await s.locator('.btn.play').click();
        await s.locator('p', { hasText: label }).waitFor({ timeout: HEARD });
      }
      await b.locator('[data-key="choice-long"]').check();
      return;
    case 'keep':
      await b.locator('[data-action="keep"]').click();
      await b.locator('[data-action="keep"][aria-pressed="true"]').waitFor();
      return;
    case 'soundcheck':
      await b.locator('.checklist li.todo').first().waitFor({ state: 'detached', timeout: 3000 }).catch(() => {});
      assert.equal(await b.locator('.checklist li.todo').count(), 0, 'studio song passes soundcheck');
      return;
    case 'perform':
      await b.locator('[data-action="perform-auto"]').click();
      await b.locator('.feedback', { hasText: 'Show complete' }).waitFor({ timeout: 60000 });
      return;
    default:
      return;
  }
}

async function buildSong(page, b) {
  await b.locator('input[data-key="tempo"]').fill('180');
  await b.locator('[data-action="duplicate-pattern"]').click();
  await b.locator('[data-part="melody"]').click();
  for (const [st, m] of [[1, 67], [3, 69], [5, 72]]) await b.locator(`.mcell[data-step="${st}"][data-midi="${m}"]`).click();
  await b.locator('[data-part="harmony"]').click();
  await b.locator('[data-bar="1"][data-chord="F"]').click();
  // first section (verse A ×4) becomes the intro, then verse, chorus (B) and outro
  await b.locator('.section select').first().selectOption('intro');
  const patIds = await b.locator('#add-pat option').evaluateAll((os) => os.map((o) => o.value));
  for (const [role, pid] of [['verse', patIds[0]], ['chorus', patIds[1]], ['outro', patIds[0]]]) {
    await b.locator('#add-role').selectOption(role);
    await b.locator('#add-pat').selectOption(pid);
    await b.locator('[data-key="add-sec"]').click();
  }
  // verse ×2 → 4 + 2 + 1 + 1 = 8 bars
  await b.locator('.section').nth(1).locator('[aria-label^="More repeats"]').click();
  await b.locator('.soft-check.ok').waitFor();
  await b.locator('[data-key="scope-arrangement"]').click();
  await playWork(b);
  await b.locator('.heard-flag', { hasText: 'Whole arrangement heard' }).waitFor({ timeout: HEARD });
}

async function doStep(page, ref, results) {
  const step = STEPS[ref] || STOP_PAGES[ref];
  const h1 = page.locator('main h1');
  await h1.filter({ hasText: step.title }).waitFor({ timeout: 10000 });
  await page.waitForTimeout(350);
  if (ref !== 'festival/bow' && ref !== 'festival/soundcheck') {
    // pressing Continue on the untouched step must be refused, with focus moved to the message
    await page.click('[data-action="continue"]');
    await page.locator('.gate-message:not([hidden])').waitFor();
    assert.equal(await page.evaluate(() => document.activeElement.classList.contains('gate-message')), true, `${ref}: focus moves to the gate message`);
  }
  for (const blk of step.blocks) await solveBlock(page, step, blk);
  await page.click('[data-action="continue"]');
  await page.waitForFunction((title) => { const e = document.querySelector('main h1'); return e && e.textContent !== title; }, step.title, { timeout: 10000 });
  results.push(ref);
}

test('campaign walk: all 39 steps and all three stops through the real UI', { timeout: 30 * 60 * 1000 }, async () => {
  const srv = await startServer();
  const browser = await launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  page.setDefaultTimeout(15000);
  const w = watch(page);
  const done = [];
  try {
    await open(page, `${srv.base}?test=1`);
    // a locked step cannot be reached by URL
    await go(page, '#/lesson/rooftop/names');
    assert.match(await page.locator('.flash').textContent(), /locked/);
    for (const l of LESSONS) {
      if (l.id === 'festival') {
        await go(page, '#/stop/chicago/play');
        await doStep(page, 'stop/chicago', done);
      }
      await go(page, `#/lesson/${l.id}/${l.steps[0]}`);
      for (const sid of l.steps) await doStep(page, `${l.id}/${sid}`, done);
    }
    const state = await page.evaluate(() => {
      const { app } = window.__dtb;
      return { done: app.ws.progress.steps.filter((r) => r.done).length, stops: app.ws.progress.stops.map((s) => [s.id, s.phases, s.stars]), creations: app.ws.creations.length, help: app.ws.progress.steps.filter((r) => r.assisted).map((r) => [r.ref, r.help]) };
    });
    assert.equal(state.done, 39);
    assert.deepEqual(state.stops.map((s) => s[0]).sort(), ['chicago', 'havana']);
    for (const [, phases] of state.stops) assert.deepEqual(phases, { hear: true, build: true, change: true, keep: true });
    // deck timing help and assisted performance are labelled honestly
    assert.deepEqual(state.help.map((h) => h[0]).sort(), ['block/decks', 'festival/show']);
    // the bow page reports completion; Bronx shows all phases on the map
    await go(page, '#/stop/bronx');
    assert.equal(await page.locator('.phases li.done').count(), 4);
    // persistence: saved, survives reload
    await page.locator('#save-status', { hasText: 'Saved on this device' }).waitFor({ timeout: 10000 });
    await page.reload();
    await page.waitForSelector('html[data-ready="true"]');
    const after = await page.evaluate(() => window.__dtb.app.ws.progress.steps.filter((r) => r.done).length);
    assert.equal(after, 39);
    await go(page, '#/map');
    assert.match(await page.locator('.hero').textContent(), /Campaign complete/);
    assert.deepEqual(w.errors, []);
  } finally {
    console.log(`completed ${done.length} activities: ${done.join(', ')}`);
    await browser.close();
    await srv.close();
  }
});
