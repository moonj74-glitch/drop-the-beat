// Live-stage mode (L part 2): the fullscreen + projection toggles that js/ui/livestage.js
// injects into the performance view (festival/show), and their cleanup on view close.
// The module is loaded dynamically (self-registers on import), so this suite needs no
// repo wiring; the parent adds one import line in js/main.js.
import test from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, watch, open, go } from './helpers.mjs';

let srv;
let browser;
test.before(async () => { srv = await startServer(); browser = await launch(); });
test.after(async () => { await browser.close(); await srv.close(); });

// Synthesise the progress + festival draft that unlock festival/show, load the
// live-stage module, and navigate to the performance view.
async function reachShow(page) {
  await page.evaluate(async () => {
    const { app_mod, build } = window.__dtb;
    const { LESSONS } = await import('/js/content/curriculum.js');
    const steps = [];
    for (const l of LESSONS) {
      if (l.id === 'festival') { steps.push({ ref: 'festival/soundcheck', done: true, assisted: false }); break; }
      for (const s of l.steps) steps.push({ ref: `${l.id}/${s}`, done: true, assisted: false });
    }
    const song = build.buildCreation({
      tempo: 96,
      patterns: {
        A: { lanes: { kick: [1, 5, 9, 13], snare: [5, 13], hatC: [1, 3, 5, 7, 9, 11, 13, 15] }, bass: [[1, 36, 2], [11, 43, 2]] },
        B: { lanes: { kick: [1, 5, 9, 13], clap: [5, 13] }, bass: [[1, 41, 2], [9, 43, 2]], melody: [[1, 67, 1], [5, 69, 1]] },
      },
      main: 'A',
      sections: [['A', 2, 'intro'], ['A', 4, 'verse'], ['B', 4, 'chorus'], ['A', 2, 'outro']],
    }, { seed: 'livestage/show' });
    app_mod.update((ws) => ({
      ...ws,
      progress: {
        ...ws.progress,
        steps: [...ws.progress.steps.filter((r) => !steps.some((d) => d.ref === r.ref)), ...steps],
        stops: [...ws.progress.stops.filter((r) => r.id !== 'chicago'),
          { id: 'chicago', phases: { hear: true, build: true, change: true, keep: true }, stars: { part: true, full: true, variation: true } }],
        drafts: [...ws.progress.drafts.filter((d) => d.lesson !== 'festival'), { lesson: 'festival', creation: song }],
      },
    }));
  });
  await page.evaluate(() => import('/js/ui/livestage.js')); // self-registers on import
  await go(page, '#/lesson/festival/show');
  await page.waitForSelector('.block.perform [data-livestage="fullscreen"]');
}

test('live-stage: projection and fullscreen toggles in the performance view, cleaned up on leave', async () => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  page.setDefaultTimeout(15000);
  const w = watch(page);
  await open(page, `${srv.base}?test=1`);

  // Before the module loads, the performance view has no live-stage controls.
  await page.evaluate(async () => {
    const { app_mod, build } = window.__dtb;
    const { LESSONS } = await import('/js/content/curriculum.js');
    const steps = [];
    for (const l of LESSONS) {
      if (l.id === 'festival') { steps.push({ ref: 'festival/soundcheck', done: true, assisted: false }); break; }
      for (const s of l.steps) steps.push({ ref: `${l.id}/${s}`, done: true, assisted: false });
    }
    const song = build.buildCreation({ tempo: 96, lanes: { kick: [1, 5, 9, 13] }, sections: [['main', 4, 'verse']] }, { seed: 'livestage/before' });
    app_mod.update((ws) => ({
      ...ws,
      progress: {
        ...ws.progress,
        steps: [...ws.progress.steps.filter((r) => !steps.some((d) => d.ref === r.ref)), ...steps],
        stops: [...ws.progress.stops.filter((r) => r.id !== 'chicago'),
          { id: 'chicago', phases: { hear: true, build: true, change: true, keep: true }, stars: { part: true, full: true, variation: true } }],
        drafts: [...ws.progress.drafts.filter((d) => d.lesson !== 'festival'), { lesson: 'festival', creation: song }],
      },
    }));
  });
  await go(page, '#/lesson/festival/show');
  await page.waitForSelector('.block.perform .toolbar');
  assert.equal(await page.locator('[data-livestage="fullscreen"]').count(), 0, 'no controls before the module loads');
  assert.equal(await page.locator('[data-livestage="projection"]').count(), 0);

  // Load the module and re-enter the view: controls appear inside the performance toolbar.
  await page.evaluate(() => import('/js/ui/livestage.js'));
  await go(page, '#/');
  await reachShow(page);
  const view = page.locator('.block.perform');
  const fsBtn = page.locator('.block.perform .toolbar [data-livestage="fullscreen"]');
  const projBtn = page.locator('.block.perform .toolbar [data-livestage="projection"]');
  assert.equal(await fsBtn.count(), 1, 'fullscreen toggle injected into the toolbar');
  assert.equal(await projBtn.count(), 1, 'projection toggle injected into the toolbar');
  assert.equal(await view.evaluate((el) => el.classList.contains('dtb-projection')), false, 'projection off by default');

  // Projection on: class + computed style change, non-essential chrome hidden.
  const sizeBefore = await page.locator('.block.perform .now-playing').evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  const noteDisplayBefore = await page.locator('.block.perform > p.small.muted').evaluate((el) => getComputedStyle(el).display);
  assert.notEqual(noteDisplayBefore, 'none', 'footer note visible before projection');
  await projBtn.click();
  assert.equal(await view.evaluate((el) => el.classList.contains('dtb-projection')), true, 'projection class added');
  assert.equal(await projBtn.getAttribute('aria-pressed'), 'true');
  const sizeAfter = await page.locator('.block.perform .now-playing').evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  assert.ok(sizeAfter > sizeBefore, `projection enlarges the now-playing line (${sizeBefore} -> ${sizeAfter})`);
  assert.equal(await page.locator('.block.perform > p.small.muted').evaluate((el) => getComputedStyle(el).display), 'none', 'non-essential chrome hidden');

  // Projection off: class and styles revert exactly.
  await projBtn.click();
  assert.equal(await view.evaluate((el) => el.classList.contains('dtb-projection')), false, 'projection class removed');
  assert.equal(await projBtn.getAttribute('aria-pressed'), 'false');
  const sizeBack = await page.locator('.block.perform .now-playing').evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  assert.equal(sizeBack, sizeBefore, 'type size restored');
  assert.equal(await page.locator('.block.perform > p.small.muted').evaluate((el) => getComputedStyle(el).display), noteDisplayBefore, 'footer note restored');

  // Fullscreen: either the real fullscreen state or the graceful fallback label.
  await fsBtn.click();
  await page.waitForTimeout(400);
  const fs = await page.evaluate(() => ({
    active: !!document.fullscreenElement,
    label: document.querySelector('[data-livestage="fullscreen"]').textContent,
    disabled: document.querySelector('[data-livestage="fullscreen"]').disabled,
    status: document.querySelector('.block.perform .livestage-status').textContent,
  }));
  if (fs.active) {
    assert.equal(fs.label, 'Exit fullscreen', 'label flips in fullscreen');
    assert.equal(await fsBtn.getAttribute('aria-pressed'), 'true');
    await fsBtn.click();
    await page.waitForTimeout(400);
    assert.equal(await page.evaluate(() => !!document.fullscreenElement), false, 'toggle exits fullscreen');
    assert.equal(await fsBtn.textContent(), 'Fullscreen', 'label restored');
  } else {
    // Graceful fallback: unsupported browser (disabled + note) or a blocked request (note).
    assert.ok(fs.disabled || fs.status.length > 0, `fallback shown (label "${fs.label}", status "${fs.status}")`);
    assert.ok(['Fullscreen unavailable', 'Fullscreen'].includes(fs.label), `label is a known state: ${fs.label}`);
  }

  // Leaving the performance view removes every trace; normal views are unaffected.
  await projBtn.click(); // projection on, to prove teardown removes it
  assert.equal(await view.evaluate((el) => el.classList.contains('dtb-projection')), true);
  await go(page, '#/');
  await page.waitForSelector('.hw-unit');
  await page.waitForTimeout(200);
  assert.equal(await page.locator('[data-livestage="fullscreen"]').count(), 0, 'controls removed with the view');
  assert.equal(await page.locator('[data-livestage="projection"]').count(), 0);
  assert.equal(await page.locator('.dtb-projection').count(), 0, 'projection class gone');
  assert.equal(await page.evaluate(() => !!document.fullscreenElement), false, 'fullscreen released on leave');
  await go(page, '#/map');
  assert.equal(await page.locator('[data-livestage="fullscreen"]').count(), 0, 'other views never get the controls');
  assert.equal(await page.locator('.dtb-projection').count(), 0);
  assert.deepEqual(w.errors, [], 'no page errors');
  await ctx.close();
});
