// Synthetic self-check for sw.js: no device, no network, no browser claims.
// Verifies the precache list covers every local file the game loads.
// Run: node tests/sw-precache-check.js   (exit 0 = pass)
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');

let failures = 0;
const check = (ok, msg) => { if (!ok) { failures++; console.error('FAIL:', msg); } else { console.log('ok:', msg); } };

// Pull the PRECACHE array out of sw.js.
const m = sw.match(/const PRECACHE = \[([\s\S]*?)\];/);
check(!!m, 'sw.js defines a PRECACHE list');
const precache = m ? [...m[1].matchAll(/'([^']+)'/g)].map(x => x[1]) : [];

// Every file on disk under js/, css/, assets/ plus the pages must be precached.
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap(e =>
  e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]);
const onDisk = ['index.html', 'studio.html', 'manifest.webmanifest',
  ...walk(path.join(root, 'js')), ...walk(path.join(root, 'css')), ...walk(path.join(root, 'assets'))]
  .map(p => path.relative(root, p).split(path.sep).join('/'));

for (const f of onDisk) {
  const entry = f === 'index.html' || f === 'studio.html' || f.startsWith('js/') || f.startsWith('css/') || f.startsWith('assets/') || f === 'manifest.webmanifest' ? f : null;
  if (entry && !precache.includes(entry) && !(entry === 'index.html' || entry === 'studio.html')) check(false, `${entry} exists on disk but is not precached`);
}
for (const p of precache) check(fs.existsSync(path.join(root, p)), `precache entry exists on disk: ${p}`);

// Pages referenced by the HTML must be precached too.
for (const page of ['index.html', 'studio.html']) {
  const html = fs.readFileSync(path.join(root, page), 'utf8');
  for (const ref of [...html.matchAll(/(?:src|href)="([^"#]+)"/g)].map(x => x[1])) {
    if (ref.startsWith('http') || ref.startsWith('data:')) continue;
    check(precache.includes(ref), `${page} references ${ref}, which is precached`);
  }
}

// The cache name must be versioned so old caches are dropped on activate.
check(/const CACHE = 'drop-the-beat-files-v\d+'/.test(sw), 'CACHE name is versioned');
check(/k !== CACHE && k\.startsWith\('drop-the-beat-'\)/.test(sw), 'activate deletes older drop-the-beat caches');

if (failures) { console.error(`${failures} check(s) failed`); process.exit(1); }
console.log(`All precache checks passed (${precache.length} entries).`);
