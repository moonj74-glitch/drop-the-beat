// Builds dist/drop-the-beat/: the whole app (Drop the Beat + the Studio) as plain files that
// open straight from a folder (double-click index.html) as well as from any web server.
// ES modules can't load from file:// pages, so each page's modules are bundled into one
// classic script. The source in js/ stays the real code; this only packages it.
// npm ci installs the pinned native binary through esbuild's platform resolver.
// ESBUILD can override it with an explicit executable; never invoke a shell.
import { buildSync } from 'esbuild';
import { createHash } from 'node:crypto';
import { Script } from 'node:vm';
import { APP_VERSION } from '../js/core/constants.js';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
if (APP_VERSION !== pkg.version) throw new Error('Source and package version differ');
const parent = path.join(ROOT, 'dist');
const target = path.join(parent, 'drop-the-beat');
fs.mkdirSync(parent, {recursive: true});
const work = fs.mkdtempSync(path.join(parent, '.stage-'));
const OUT = path.join(work, 'candidate');
const previous = path.join(work, 'previous');
const digest = f => createHash('sha256').update(fs.readFileSync(f)).digest('hex');
function inventory(dir) {
  return Object.fromEntries(fs.readdirSync(dir, {recursive:true}).sort()
    .filter(f => fs.statSync(path.join(dir, f)).isFile())
    .map(f => [f.split(path.sep).join('/'), digest(path.join(dir,f))]));
}
try {
  fs.mkdirSync(OUT);
  for (const [entry, out] of [['js/main.js', 'app.js'], ['js/studio/main.js', 'studio.js']]) {
    const outfile = path.join(OUT, out);
    if (process.env.ESBUILD) {
      execFileSync(process.env.ESBUILD, [entry, '--bundle', '--format=iife', '--target=es2020',
        '--legal-comments=none', '--outfile=' + outfile], {cwd: ROOT, stdio: 'inherit'});
    } else {
      buildSync({ absWorkingDir: ROOT, entryPoints:[entry], bundle:true, format:'iife',
        target:'es2020', legalComments:'none', outfile });
    }
    const code = fs.readFileSync(outfile, 'utf8');
    new Script(code, {filename: out});
    if (!code.includes('APP_VERSION = ' + JSON.stringify(APP_VERSION))) throw new Error(out + ': wrong version');
  }
  const copy = (rel) => fs.cpSync(path.join(ROOT, rel), path.join(OUT, rel), { recursive: true });
  for (const rel of ['css', 'assets', 'manifest.webmanifest', 'sw.js', 'LICENSES.md', 'js/bootwatch.js']) copy(rel);
  const integrity = f => 'sha256-' + createHash('sha256').update(f).digest('base64');
  // Frozen SHA-256 for the deployed 31ebf42 and owner 7f7951b applications.
  const legacy = {
    7: {'app.js':'lN8/nLQ98mUxTUWft8M8T7yJtXB1ZiOB76QIPVIBl9s=', 'studio.js':'ggo4p6VDUUDL1WzcNWCjrJU0zOAwepyHllnh3fGhY78=', 'css/app.css':'1vaPG5VakNwEKUxpP7nitQHW9JvTfNg71m+bQId1M/4=', 'css/studio.css':'LWBLFxDit8cK4YH0HUtqbsAPjQk5hgu+nW9ofjz+G4g='},
    8: {'app.js':'nO/Vr1tnPWOzHwBE/YANFR7Pxdsg8OUBISpdMhGFbK0=', 'studio.js':'4SeqiiVqqqlxF2IWaSueaTH/joLhsn0sFlUv/fALxEc=', 'css/app.css':'OvajCB9GnL6bbrSZVX5WaxU/jZhyOEM12TPZNLtbMfE=', 'css/studio.css':'LWBLFxDit8cK4YH0HUtqbsAPjQk5hgu+nW9ofjz+G4g='}
  };
  const repairs = JSON.parse(fs.readFileSync(path.join(ROOT,'tools/legacy-repair.json'),'utf8'));
  const gen = 'drop-the-beat-pair-' + createHash('sha256').update(JSON.stringify(inventory(OUT)))
    .update(JSON.stringify(repairs))
    .update(fs.readFileSync(fileURLToPath(import.meta.url)))
    .update(fs.readFileSync(path.join(ROOT,'tools/start-pair.js')))
    .update(fs.readFileSync(path.join(ROOT,'index.html'))).update(fs.readFileSync(path.join(ROOT,'studio.html'))).digest('hex').slice(0,20);
  const gate = fs.readFileSync(path.join(ROOT,'tools/start-pair.js'),'utf8').replace('GENERATION',gen)
    .replace('LEGACY',()=>JSON.stringify(legacy)).replace('REPAIRS',()=>JSON.stringify(repairs));
  for (const [page, script] of [['index.html', 'app.js'], ['studio.html', 'studio.js']]) {
    let html = fs.readFileSync(path.join(ROOT, page), 'utf8');
    const tag = page === 'index.html' ? '<script type="module" src="js/main.js"></script>' : '<script type="module" src="js/studio/main.js"></script>';
    if (!html.includes(tag)) throw new Error(`${page}: module script tag not found`);
    const hashes = name => [...new Set(Object.values(legacy).map(v=>"'sha256-"+v[name]+"'"))].join(' ');
    html = html.replace(tag,'').replace(/<link rel="stylesheet"[^>]+>/g,'')
      .replace("script-src 'self'", "script-src 'self' '"+integrity(gate)+"' "+hashes(script))
      .replace("style-src 'self'", "style-src 'self' "+hashes('css/app.css')+' '+hashes('css/studio.css'))
      .replace('</body>',()=>'<script>'+gate+'</script></body>');
    fs.writeFileSync(path.join(OUT, page), html);
  }
  const pins = Object.fromEntries(['./','index.html','studio.html','app.js','studio.js','css/app.css','css/studio.css','js/bootwatch.js','manifest.webmanifest','assets/icon.svg']
    .map(f => [f, integrity(fs.readFileSync(path.join(OUT,f==='./'?'index.html':f)))]));
  const worker = path.join(OUT,'sw.js');
  fs.writeFileSync(worker,fs.readFileSync(worker,'utf8').replace('drop-the-beat-files-v8',gen)
    .replace('const pinned = null;', 'const pinned = '+JSON.stringify(pins)+';'));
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

  fs.writeFileSync(path.join(OUT,'build.json'), JSON.stringify({version:APP_VERSION,
    source:inventory(path.join(ROOT,'js')), files:inventory(OUT)},null,2)+'\n');
  if (process.argv.includes('--verify')) {
    if (JSON.stringify(inventory(OUT)) !== JSON.stringify(inventory(target)))
      throw new Error('Standalone files do not match the current source');
    console.log('Verified both bundles and all assets', APP_VERSION);
  } else {
    // Both moves stay on the same volume. The previous build survives a failed swap.
    if (fs.existsSync(target)) fs.renameSync(target,previous);
    try { fs.renameSync(OUT,target); }
    catch (error) {
      if (fs.existsSync(previous) && !fs.existsSync(target)) fs.renameSync(previous,target);
      throw error;
    }
    console.log('Built',target,APP_VERSION);
    if (fs.existsSync(previous)) console.log('Previous build retained at',previous);
  }
} finally {
  if (!fs.existsSync(previous)) fs.rmSync(work,{recursive:true,force:true});
}
