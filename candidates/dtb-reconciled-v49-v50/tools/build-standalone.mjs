// Builds dist/drop-the-beat/: the whole app (Drop the Beat + the Studio) as plain files that
// open straight from a folder (double-click index.html) as well as from any web server.
// ES modules can't load from file:// pages, so each page's modules are bundled into one
// classic script. The source in js/ stays the real code; this only packages it.
// Needs esbuild (a build-time tool only, never shipped): ESBUILD=/path/to/esbuild node tools/build-standalone.mjs
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'dist', 'drop-the-beat');
const ESBUILD = process.env.ESBUILD || 'esbuild';

fs.rmSync(path.join(ROOT, 'dist'), { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
for (const [entry, out] of [['js/main.js', 'app.js'], ['js/studio/main.js', 'studio.js']]) {
  execFileSync(ESBUILD, [path.join(ROOT, entry), '--bundle', '--format=iife', '--target=es2020', '--legal-comments=none', `--outfile=${path.join(OUT, out)}`], { stdio: 'inherit' });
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
console.log('Built', OUT);
