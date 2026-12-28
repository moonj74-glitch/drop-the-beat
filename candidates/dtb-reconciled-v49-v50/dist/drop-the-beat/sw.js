// Built shell: serve a complete, immutable generation. Other requests: network first; if the server answers, its
// files are used (and a copy kept); when the network fails or stalls for 3 seconds, or the server
// answers with an error of its own (500 and up), cached copies are served.
// Only the game's own same-origin files are handled. Nothing is sent anywhere.
const CACHE = 'drop-the-beat-pair-2fe6ad49a69a49d8e365';
const pinned = {"./":"sha256-SAd4PRpl7ISbXtHXlmZZ1eO6AGtS+820mfp9PPOaYy0=","index.html":"sha256-SAd4PRpl7ISbXtHXlmZZ1eO6AGtS+820mfp9PPOaYy0=","studio.html":"sha256-CoPJyugnTsNd4D+LCkwEmF+8K13yM5HoBJ29waVux0Y=","app.js":"sha256-wdX5N3ciyBrw1xHSDXc9lBfpQgtCKVXj4X/Fu05AXPM=","studio.js":"sha256-YvWrquMKOsoFMycw5IaR1NUD4zgQ03u8g//vTlmCQMQ=","css/app.css":"sha256-p/zOIaSJdpBwXsV0/lnh5Y3qV9wPlICAebKt/9lOaUE=","css/studio.css":"sha256-LWBLFxDit8cK4YH0HUtqbsAPjQk5hgu+nW9ofjz+G4g=","js/bootwatch.js":"sha256-J3jjnOKaD0LJPaL4IRFhBlgwHi3onp+1ZhA7Nf/W9ms=","manifest.webmanifest":"sha256-blYc6JM4vxo39M2DfHrCJBd3wCecgYYIb0QZ1az+ibs=","assets/icon.svg":"sha256-psr9Ii2IB1mZBty8tgoGPa8bSi7XWGJm0HtGHR1ZOjA="}; // the standalone builder inserts path -> integrity here
// Keep installed shell files together until the next complete install.
const shell = new Set(['./', 'index.html', 'studio.html', 'app.js', 'studio.js',
  'css/app.css', 'css/studio.css', 'js/bootwatch.js', 'manifest.webmanifest', 'assets/icon.svg'].map(f => new URL(f, self.location.href || self.location.origin).pathname));
const isShell = u => shell.has(new URL(u, self.location.href).pathname);

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    if (pinned) {
      // One batch, including both pages. An HTTP error, truncation or wrong
      // generation aborts the install. No takeover of already open old tabs.
      await c.addAll(Object.entries(pinned).map(([path, integrity]) =>
        new Request(new URL(path, self.location.href), { integrity, cache: 'reload' })));
      return;
    }
    await c.addAll(['./', 'index.html', 'studio.html']);
    // The built game (absent in the source tree): its pages, code and styles must ALL be stored before this version takes
    // over. If one won't come (a weak connection) the install fails, the version before keeps its whole offline copy, and
    // the browser tries again later.
    const page = await (await c.match('index.html')).text();
    const need = ['app.js', 'studio.js', 'css/app.css', 'css/studio.css'], extra = ['js/bootwatch.js', 'assets/icon.svg', 'manifest.webmanifest'];
    if (/<script[^>]+src="app\.js/.test(page)) await c.addAll(need); else await keep(c, need);
    await keep(c, extra);
    await self.skipWaiting();
  })());
});

// Best effort: a missing file is skipped, never fails the whole step.
const keep = (cache, urls) => Promise.all(urls.map((u) => cache.add(u).catch(() => {})));

// The page sends the files it loaded before this worker took control (see js/ui/offline.js).
self.addEventListener('message', (e) => {
  if (pinned) {
    if (e.data === 'dtb-generation') e.ports[0]?.postMessage(CACHE);
    return;
  }
  const urls = e.data && Array.isArray(e.data.keep) ? e.data.keep : [];
  const own = urls.filter((u) => { try { return new URL(u).origin === self.location.origin; } catch { return false; } });
  e.waitUntil(caches.open(CACHE).then((c) => keep(c, own)));
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    if (!pinned) for (const k of await caches.keys()) if (k !== CACHE && k.startsWith('drop-the-beat-')) await caches.delete(k);
    await self.clients.claim();
  })());
});

// Still network first, but if the network has not answered within NET_WAIT_MS and a cached copy exists, the cached
// copy is served, so a stalled connection does not leave a blank screen. The network answer is still stored when it
// arrives, so the next visit gets the fresh file. With nothing cached, the page keeps waiting for the network. (review V9)
const NET_WAIT_MS = 3000;
const LATE = Symbol('late');

async function savedCopy(cache, req) {
  const hit = await cache.match(req, { ignoreSearch: req.mode === 'navigate' });
  if (hit || req.mode !== 'navigate') return hit || null;
  const page = new URL(req.url).pathname.endsWith('studio.html') ? 'studio.html' : 'index.html';
  return (await cache.match(page)) || null;
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  const opened = caches.open(CACHE);
  if (pinned && isShell(req.url)) {
    e.respondWith(opened.then(async c => (await c.match(req, {ignoreSearch:true})) ||
      new Response('Incomplete offline copy. Reconnect and reopen both pages.', {status:503})));
    return;
  }
  const net = fetch(req);
  // keep a copy of every good answer (in the background, so the page is not held up)
  e.waitUntil(net.then((res) => {
    if (!res.ok || isShell(req.url)) return undefined;
    const copy = res.clone();
    return opened.then((cache) => cache.put(req, copy));
  }).catch(() => {}));
  e.respondWith((async () => {
    const cache = await opened;
    let timer;
    const late = new Promise((r) => { timer = setTimeout(r, NET_WAIT_MS, LATE); });
    try {
      const first = await Promise.race([net, late]);
      // Only a missing entry document can use the matching saved page.
      // Never replace a missing script or an unrelated route with HTML.
      const missingEntry = first !== LATE && first.status === 404 && req.mode === 'navigate' &&
        ['./', 'index.html', 'studio.html'].some(f => new URL(f, self.location.href).pathname === new URL(req.url).pathname);
      if (first !== LATE && first.status < 500 && !missingEntry) return first;
      const copy = await savedCopy(cache, req); // the server is slow, or answered with an error of its own
      if (copy) return copy;
      return first === LATE ? await net : first;
    } catch (err) {
      const copy = await savedCopy(cache, req);
      if (copy) return copy;
      throw err;
    } finally {
      clearTimeout(timer);
    }
  })());
});
