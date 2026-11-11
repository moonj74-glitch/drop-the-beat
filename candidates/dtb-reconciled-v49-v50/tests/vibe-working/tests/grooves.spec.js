const { test, expect } = require('@playwright/test');

const SIXTEENTH = 24;
const E82 = [1, 3, 5, 7, 9, 11, 13, 15];
const E816 = Array.from({ length: 16 }, (_, i) => i + 1);
const CLAVE_SON32 = [1, 4, 7, 11, 13];

// Independent copy of the groove table (ids, tempo, swing, lanes), incl. the
// DTBv50 additions, used to verify what the app actually loads.
const GROOVES = [
  { id: 'starter', label: 'Starter groove', tempo: 96, swing: 50, lanes: { kick: [1, 9, 11], snare: [5, 13], hatC: E82 } },
  { id: 'boombap', label: 'Boom bap', tempo: 90, swing: 50, lanes: { kick: [1, 8, 11], snare: [5, 13], hatC: E82 } },
  { id: 'house', label: 'Four on the floor', tempo: 122, swing: 50, lanes: { kick: [1, 5, 9, 13], clap: [5, 13], hatO: [3, 7, 11, 15] } },
  { id: 'halftime', label: 'Half-time', tempo: 140, swing: 50, lanes: { kick: [1, 12], snare: [9], hatC: E82 } },
  { id: 'clave', label: 'Clave groove', tempo: 100, swing: 50, lanes: { perc: CLAVE_SON32, kick: [1, 9], hatC: [3, 7, 11, 15] } },
  { id: 'funk', label: 'Funk', tempo: 100, swing: 50, lanes: { kick: [1, 3, 8, 11], snare: [5, 10, 13], hatC: E816 } },
  { id: 'trap', label: 'Trap (half-time)', tempo: 140, swing: 50, lanes: { kick: [1, 8, 11, 15], snare: [9], hatC: E816, hatO: [7] } },
  { id: 'dembow', label: 'Dembow', tempo: 96, swing: 50, lanes: { kick: [1, 5, 9, 13], snare: [4, 7, 12, 15], hatC: E82 } },
  { id: 'shuffle', label: 'Shuffle (swung hats)', tempo: 92, swing: 66, lanes: { kick: [1, 9, 11], snare: [5, 13], hatC: E816 } },
  { id: 'onedrop', label: 'One drop', tempo: 76, swing: 50, lanes: { kick: [9], snare: [9], hatC: E82 } },
  { id: 'techno', label: 'Techno', tempo: 130, swing: 50, lanes: { kick: [1, 5, 9, 13], hatC: E816, hatO: [3, 7, 11, 15] } },
  { id: 'disco', label: 'Disco', tempo: 116, swing: 50, lanes: { kick: [1, 5, 9, 13], snare: [5, 13], hatC: E82, hatO: [3, 7, 11, 15] } },
  { id: 'afrobeat', label: 'Afrobeat', tempo: 102, swing: 50, lanes: { kick: [1, 6, 9, 14], snare: [5, 13], hatC: E816 } },
  { id: 'empty', label: 'Empty grid', tempo: 96, swing: 50, lanes: {} }
];

const expectedCells = (lanes) =>
  Object.entries(lanes)
    .flatMap(([track, steps]) => steps.map((s) => `${track}@${(s - 1) * SIXTEENTH}`))
    .sort();

async function bootMachine(page) {
  await page.goto('/index.html?test#/');
  await page.waitForFunction(() => document.documentElement.dataset.ready === 'true');
  await expect(page.locator('[data-action="machine-groove"]')).toBeVisible();
}

async function loadGroove(page, id) {
  await page.evaluate((gid) => {
    const sel = document.querySelector('[data-action="machine-groove"]');
    sel.value = gid;
    sel.dispatchEvent(new Event('change', { bubbles: true }));
  }, id);
}

async function readState(page) {
  return page.evaluate(() => {
    const dtb = window.__dtb;
    const ws = dtb.app.ws;
    const ptr = ws.ext && ws.ext.machine && ws.ext.machine.creation;
    const c = ptr ? dtb.workspace.getCreation(ws, ptr) : null;
    if (!c) return null;
    const p = dtb.model.getPattern(c, c.main);
    const sel = document.querySelector('[data-action="machine-groove"]');
    return {
      tempo: c.tempo,
      swing: c.swing,
      cells: p.events.map((e) => `${e.track}@${e.on}`).sort(),
      selValue: sel.value
    };
  });
}

test('groove select lists placeholder, surprise and every groove', async ({ page }) => {
  await bootMachine(page);
  const values = await page.evaluate(() =>
    [...document.querySelector('[data-action="machine-groove"]').options].map((o) => o.value)
  );
  expect(values).toEqual(['', 'surprise', ...GROOVES.map((g) => g.id)]);
  const labels = await page.evaluate(() =>
    [...document.querySelector('[data-action="machine-groove"]').options].map((o) => o.textContent)
  );
  expect(labels[1]).toContain('Surprise me');
  for (const g of GROOVES) expect(labels).toContain(g.label);
});

test('every groove loads with its exact tempo, swing and cells, and the select resets', async ({ page }) => {
  await bootMachine(page);
  for (const g of GROOVES) {
    await loadGroove(page, g.id);
    const state = await readState(page);
    expect(state, `groove ${g.id} loaded`).not.toBeNull();
    expect(state.tempo, `tempo of ${g.id}`).toBe(g.tempo);
    expect(state.swing, `swing of ${g.id}`).toBe(g.swing);
    expect(state.cells, `cells of ${g.id}`).toEqual(expectedCells(g.lanes));
    expect(state.selValue, `select reset after ${g.id}`).toBe('');
  }
});

test('loading a groove is one edit: Undo restores cells, tempo and swing', async ({ page }) => {
  await bootMachine(page);
  await loadGroove(page, 'starter');
  const starter = await readState(page);
  await loadGroove(page, 'techno'); // different cells, tempo 130
  const techno = await readState(page);
  expect(techno.cells).not.toEqual(starter.cells);
  expect(techno.tempo).toBe(130);
  await loadGroove(page, 'shuffle'); // swing 66
  const shuffled = await readState(page);
  expect(shuffled.swing).toBe(66);
  expect(shuffled.tempo).toBe(92);
  await page.click('[data-action="machine-undo"]'); // back to techno, swing included
  const after1 = await readState(page);
  expect(after1.cells).toEqual(techno.cells);
  expect(after1.tempo).toBe(130);
  expect(after1.swing).toBe(50);
  await page.click('[data-action="machine-undo"]'); // back to starter
  const after2 = await readState(page);
  expect(after2.cells).toEqual(starter.cells);
  expect(after2.tempo).toBe(starter.tempo);
  expect(after2.swing).toBe(starter.swing);
});

test('swing does not leak between grooves (shuffle then another groove resets to 50)', async ({ page }) => {
  await bootMachine(page);
  await loadGroove(page, 'shuffle');
  expect((await readState(page)).swing).toBe(66);
  for (const id of ['starter', 'boombap', 'techno', 'onedrop', 'empty']) {
    await loadGroove(page, id);
    const state = await readState(page);
    expect(state.swing, `swing after loading ${id} post-shuffle`).toBe(50);
  }
});

test('surprise me loads a real, non-empty groove and resets the select', async ({ page }) => {
  await bootMachine(page);
  const ids = GROOVES.filter((g) => g.id !== 'empty').map((g) => g.id);
  for (let i = 0; i < 12; i++) {
    await loadGroove(page, 'surprise');
    const state = await readState(page);
    expect(state).not.toBeNull();
    expect(state.selValue).toBe('');
    const match = GROOVES.find(
      (g) => g.tempo === state.tempo && g.swing === state.swing &&
        JSON.stringify(expectedCells(g.lanes)) === JSON.stringify(state.cells)
    );
    expect(match, `surprise pick #${i} matches a known groove`).toBeTruthy();
    expect(ids).toContain(match.id);
  }
});

test('machine screen shows pads, grid, tempo, swing, undo and clear', async ({ page }) => {
  await bootMachine(page);
  await expect(page.locator('[data-pad="kick"]')).toBeVisible();
  await expect(page.locator('[data-pad="perc"]')).toBeVisible();
  await expect(page.locator('[data-action="machine-tempo"]')).toBeVisible();
  await expect(page.locator('[data-action="machine-swing"]')).toBeVisible();
  await expect(page.locator('[data-action="machine-undo"]')).toBeVisible();
  await expect(page.locator('[data-action="machine-clear"]')).toBeVisible();
  const gridCells = await page.locator('[data-action="machine-groove"]').count();
  expect(gridCells).toBe(1);
});

test('studio module boots', async ({ page }) => {
  await page.goto('/studio.html?test');
  await page.waitForFunction(() => document.documentElement.dataset.ready === 'true');
  await expect(page).toHaveTitle(/Studio/);
});
