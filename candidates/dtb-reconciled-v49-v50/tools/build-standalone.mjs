// Builds dist/drop-the-beat/: the whole app (Drop the Beat + the Studio) as plain files that
// open straight from a folder (double-click index.html) as well as from any web server.
// ES modules can't load from file:// pages, so each page's modules are bundled into one
// classic script. The source in js/ stays the real code; this only packages it.
// Needs esbuild (a build-time tool only, never shipped). Resolution order:
//   ESBUILD=/path/to/esbuild env var  ->  ./node_modules/.bin/esbuild  ->  esbuild on PATH.
// The build is NON-DESTRUCTIVE: it bundles into an isolated temp dir, validates the output
// (both bundles non-empty, version parity with package.json, HTML tags rewritten), and only
// then swaps the temp dir into place of dist/. A failed build leaves the existing dist/ untouched.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
// Stage OUTSIDE dist/: removing dist/ would delete a staging dir nested inside it.
const STAGE = path.join(ROOT, `.dist-staging-${process.pid}-${Date.now()}`);
const OUT = path.join(STAGE, 'drop-the-beat');

function resolveEsbuild() {
  const candidates = [];
  if (process.env.ESBUILD) candidates.push(process.env.ESBUILD);
  const bin = process.platform === 'win32' ? 'esbuild.cmd' : 'esbuild';
  candidates.push(path.join(ROOT, 'node_modules', '.bin', bin));
  candidates.push('esbuild');
  for (const c of candidates) {
    if (c === 'esbuild' || fs.existsSync(c)) return c;
  }
  throw new Error('esbuild not found: set ESBUILD=/path/to/esbuild, run npm install, or add it to PATH');
}
const ESBUILD = resolveEsbuild();
// Windows ships esbuild as esbuild.cmd, which execFileSync cannot spawn without a shell.
const SPAWN_OPTS = { stdio: 'inherit', shell: process.platform === 'win32' && ESBUILD.endsWith('.cmd') };

function readAppVersion() {
  const src = fs.readFileSync(path.join(ROOT, 'js/core/constants.js'), 'utf8');
  const m = src.match(/APP_VERSION\s*=\s*'([^']+)'/);
  if (!m) throw new Error('APP_VERSION not found in js/core/constants.js');
  return m[1];
}

try {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  const appVersion = readAppVersion();
  if (pkg.version !== appVersion) {
    throw new Error(`version mismatch: package.json ${pkg.version} != js/core/constants.js APP_VERSION ${appVersion}`);
  }

  fs.mkdirSync(OUT, { recursive: true });
  for (const [entry, out] of [['js/main.js', 'app.js'], ['js/studio/main.js', 'studio.js']]) {
    execFileSync(ESBUILD, [path.join(ROOT, entry), '--bundle', '--format=iife', '--target=es2020', '--legal-comments=none', `--outfile=${path.join(OUT, out)}`], SPAWN_OPTS);
  }
  const copy = (rel) => fs.cpSync(path.join(ROOT, rel), path.join(OUT, rel), { recursive: true });
  for (const rel of ['css', 'assets', 'manifest.webmanifest', 'sw.js', 'LICENSES.md', 'js/bootwatch.js']) copy(rel);
  for (const [page, script] of [['index.html', 'app.js'], ['studio.html', 'studio.js']]) {
    let html = fs.readFileSync(path.join(ROOT, page), 'utf8');
    const tag = page === 'index.html' ? '<script type="module" src="js/main.js"></script>' : '<script type="module" src="js/studio/main.js"></script>';
    if (!html.includes(tag)) throw new Error(`${page}: module script tag not found`);
    html = html.replace(tag, `<script src="${script}" defer></script>`);
    fs.writeFileSync(path.join(OUT, page), html);
  }
  fs.writeFileSync(path.join(OUT, 'START HERE.txt'), [
    'Drop the Beat (with the Studio)',
    '',
    'To play: open this folder and double-click index.html. It opens in your web browser.',
    'The Studio: double-click studio.html, or use "The Studio" link at the top of the game.',
    '',
    'Your beats and progress are saved in that browser on this computer. Use "Save codes" in',
    'the game to make a backup copy, and keep the folder where it is (moving it to a new place',
    'starts a fresh save in some browsers; a save code brings your work back).',
    '',
    'Nothing is sent anywhere. No account, no internet needed after you have the folder.',
    '',
  ].join('\r\n'));

  // Validate the staged output before it may replace dist/.
  for (const f of ['app.js', 'studio.js', 'index.html', 'studio.html', 'START HERE.txt']) {
    const p = path.join(OUT, f);
    if (!fs.existsSync(p) || fs.statSync(p).size === 0) throw new Error(`staged output missing or empty: ${f}`);
  }
  for (const f of ['app.js', 'studio.js']) {
    const bundle = fs.readFileSync(path.join(OUT, f), 'utf8');
    if (!new RegExp(`APP_VERSION\\s*=\\s*["']${appVersion.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["']`).test(bundle)) {
      throw new Error(`staged ${f} does not contain APP_VERSION ${appVersion} (source/bundle version drift)`);
    }
  }
  for (const page of ['index.html', 'studio.html']) {
    const html = fs.readFileSync(path.join(OUT, page), 'utf8');
    if (html.includes('type="module"')) throw new Error(`staged ${page} still has a module script tag`);
  }

  // Atomic-ish swap: remove old dist only after the staged build validated.
  fs.rmSync(DIST, { recursive: true, force: true });
  fs.renameSync(STAGE, DIST);
  console.log('Built', path.join(DIST, 'drop-the-beat'), `(APP_VERSION ${appVersion})`);
} catch (err) {
  // Never leave a half-built dist: clean the staging dir, keep any previous dist/ intact.
  fs.rmSync(STAGE, { recursive: true, force: true });
  console.error(`Build failed; existing dist/ left untouched. ${err.message}`);
  process.exit(1);
}
