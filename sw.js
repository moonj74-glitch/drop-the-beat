// Offline support for Drop the Beat. Network first: whenever the server answers, its
// files are used (and a copy kept); only when the network fails are cached copies served.
// Only the game's own same-origin files are handled. Nothing is sent anywhere.
const CACHE = 'drop-the-beat-files-v3';

// Precache the whole shell: pages, styles, manifest, icon and every ES module.
// Without this, a first visit that later goes offline could not load the game,
// because only the HTML was cached at install time.
const PRECACHE = [
  './', 'index.html', 'studio.html', 'manifest.webmanifest',
  'assets/icon.svg', 'css/app.css', 'css/studio.css',
  'js/main.js',
  'js/audio/engine.js', 'js/audio/graph.js', 'js/audio/voices.js', 'js/audio/wav.js',
  'js/content/curriculum.js', 'js/content/lessons.js', 'js/content/sources.js',
  'js/core/build.js', 'js/core/challenges.js', 'js/core/checks.js', 'js/core/codes.js',
  'js/core/completion.js', 'js/core/constants.js', 'js/core/gates.js', 'js/core/ids.js',
  'js/core/limits.js', 'js/core/model.js', 'js/core/music.js', 'js/core/names.js',
  'js/core/progress.js', 'js/core/schema.js', 'js/core/scoring.js', 'js/core/sounds.js',
  'js/core/strict-json.js', 'js/core/timeline.js', 'js/core/workspace.js',
  'js/storage/adapter.js', 'js/storage/lock.js', 'js/storage/store.js',
  'js/studio/main.js', 'js/studio/room.js', 'js/studio/router.js', 'js/studio/sessions.js',
  'js/studio/shell.js', 'js/studio/songgen.js', 'js/studio/state.js',
  'js/studio/views/desk.js', 'js/studio/views/home.js', 'js/studio/views/wizard.js',
  'js/ui/app.js', 'js/ui/art.js', 'js/ui/blocks.js', 'js/ui/deck.js', 'js/ui/dialogs.js',
  'js/ui/dom.js', 'js/ui/editor.js', 'js/ui/exporter.js', 'js/ui/grid.js', 'js/ui/groove.js',
  'js/ui/guard.js', 'js/ui/leave.js', 'js/ui/player.js', 'js/ui/router.js', 'js/ui/scope.js',
  'js/ui/shell.js', 'js/ui/special.js', 'js/ui/speech.js', 'js/ui/stage.js',
  'js/ui/views/create.js', 'js/ui/views/data.js', 'js/ui/views/home.js',
  'js/ui/views/info.js', 'js/ui/views/lesson.js', 'js/ui/views/machine.js', 'js/ui/views/util.js',
  'js/ui/widgets.js',
];

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    // Cache each file on its own: one missing file must not abort the whole install.
    await Promise.all(PRECACHE.map(async (url) => {
      try { await c.add(url); } catch (err) { console.warn('precache skipped', url, err); }
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE && k.startsWith('drop-the-beat-')) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const res = await fetch(req);
      if (res.ok) cache.put(req, res.clone());
      return res;
    } catch (err) {
      const hit = await cache.match(req, { ignoreSearch: req.mode === 'navigate' });
      if (hit) return hit;
      if (req.mode === 'navigate') {
        const page = new URL(req.url).pathname.endsWith('studio.html') ? 'studio.html' : 'index.html';
        const shell = await cache.match(page);
        if (shell) return shell;
      }
      throw err;
    }
  })());
});
