// Offline support for Drop the Beat. Network first: whenever the server answers, its
// files are used (and a copy kept); when the network fails, or the server answers with an
// error of its own (500 and up), cached copies are served.
// Only the game's own same-origin files are handled. Nothing is sent anywhere.
const CACHE = 'drop-the-beat-files-v4';

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(['./', 'index.html', 'studio.html'])
    // the built game's files, so either page opens offline after one visit (absent in the source tree)
    .then(() => keep(c, ['app.js', 'studio.js', 'js/bootwatch.js', 'css/app.css', 'css/studio.css', 'assets/icon.svg', 'manifest.webmanifest'])))
    .then(() => self.skipWaiting()));
});

// Best effort: a missing file is skipped, never fails the whole step.
const keep = (cache, urls) => Promise.all(urls.map((u) => cache.add(u).catch(() => {})));

// The page sends the files it loaded before this worker took control (see js/ui/offline.js).
self.addEventListener('message', (e) => {
  const urls = e.data && Array.isArray(e.data.keep) ? e.data.keep : [];
  const own = urls.filter((u) => { try { return new URL(u).origin === self.location.origin; } catch { return false; } });
  e.waitUntil(caches.open(CACHE).then((c) => keep(c, own)));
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
    const saved = async () => {
      const hit = await cache.match(req, { ignoreSearch: req.mode === 'navigate' });
      if (hit || req.mode !== 'navigate') return hit;
      const page = new URL(req.url).pathname.endsWith('studio.html') ? 'studio.html' : 'index.html';
      return cache.match(page);
    };
    try {
      const res = await fetch(req);
      if (res.ok) cache.put(req, res.clone());
      if (res.status >= 500) return (await saved()) || res;
      return res;
    } catch (err) {
      const copy = await saved();
      if (copy) return copy;
      throw err;
    }
  })());
});
