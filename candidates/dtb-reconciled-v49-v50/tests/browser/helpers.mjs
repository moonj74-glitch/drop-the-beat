// Shared browser-test helpers: local server (root + subpath) and Chromium via Playwright.
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { createServer } from '../../tools/serve.mjs';

const require = createRequire(import.meta.url);
export const { chromium } = require('playwright');

export async function startServer() {
  const server = createServer({ subpath: '/sub/path/' });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;
  return { server, base: `http://localhost:${port}/`, sub: `http://localhost:${port}/sub/path/`, close: () => new Promise((r) => server.close(r)) };
}

export async function launch() {
  // Chromium cancels even a plain text download if the destination contains "..".
  const temp = resolve(tmpdir());
  return chromium.launch({ env: { ...process.env, TMPDIR: temp, TEMP: temp, TMP: temp } });
}

export function watch(page) {
  const errors = [];
  const requests = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text()}`); });
  page.on('request', (r) => requests.push(r.url()));
  page.on('response', (r) => { if (r.status() >= 400) errors.push(`HTTP ${r.status()} ${r.url()}`); });
  return { errors, requests };
}

// Guard against a subtle DOM bug: append()/replaceChildren() turn null or undefined into
// the visible text "null"/"undefined". Any such call is reported as a console error.
async function guardNullChildren(page) {
  if (page.__nullGuard) return;
  page.__nullGuard = true;
  await page.addInitScript(() => {
    for (const proto of [Element.prototype, DocumentFragment.prototype]) {
      for (const name of ['append', 'prepend', 'replaceChildren']) {
        const orig = proto[name];
        proto[name] = function guarded(...args) {
          if (args.some((a) => a === null || a === undefined)) console.error(`null/undefined passed to ${name}`);
          return orig.apply(this, args);
        };
      }
    }
  });
}

export async function open(page, url) {
  await guardNullChildren(page);
  await page.goto(url);
  await page.waitForSelector('html[data-ready="true"]', { timeout: 15000 });
}

export async function go(page, hash) {
  await page.evaluate((h) => { location.hash = h; }, hash);
  await page.waitForTimeout(400); // also clears the stray-click guard window
}

export const block = (page, id) => page.locator(`[data-block-id="${id}"]`);
