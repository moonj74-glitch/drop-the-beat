// A plain (non-module) script, so it still runs when the game's own code cannot load. If the
// page is not ready after a while, or a script fails while starting, it says so and offers a
// reload instead of leaving "Loading…" on screen. It disappears if the game then starts.
(function () {
  var SLOW_MS = 20000;
  var root = document.documentElement;
  var note = null;
  var failText = 'Drop the Beat could not finish loading. Reloading the page usually fixes this.';
  var slowText = 'Drop the Beat is taking longer than usual to load. You can keep waiting or reload.';
  var ready = function () { return root.dataset.ready === 'true'; };

  function btn(label, action, onClick) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn';
    b.dataset.boot = action;
    b.textContent = label;
    b.addEventListener('click', onClick);
    return b;
  }

  // Only the game's offline copy of its files goes; saves live in this browser's storage and stay.
  function freshReload() {
    var jobs = [];
    if ('serviceWorker' in navigator) {
      jobs.push(navigator.serviceWorker.getRegistrations().then(function (regs) {
        return Promise.all(regs.map(function (r) { return r.unregister(); }));
      }));
    }
    if (window.caches) {
      jobs.push(caches.keys().then(function (keys) {
        return Promise.all(keys.filter(function (k) { return k.indexOf('drop-the-beat-') === 0; }).map(function (k) { return caches.delete(k); }));
      }));
    }
    Promise.all(jobs).catch(function () {}).then(function () { location.reload(); });
  }

  function show(failed) {
    if (ready()) return;
    if (note) { if (failed) note.querySelector('p').textContent = failText; return; }
    note = document.createElement('div');
    note.className = 'bootfail';
    note.setAttribute('role', 'alert');
    var p = document.createElement('p');
    p.textContent = failed ? failText : slowText;
    var keep = document.createElement('p');
    keep.className = 'small';
    keep.textContent = 'Your saved beats and songs are kept in this browser and are not affected.';
    note.append(p, keep, btn('Reload', 'reload', function () { location.reload(); }));
    if (location.protocol.indexOf('http') === 0) note.append(' ', btn('Reload without the offline copy', 'fresh', freshReload));
    document.body.prepend(note);
  }

  var timer = setTimeout(function () { show(false); }, SLOW_MS);
  // Capture phase also sees a script file that failed to download.
  window.addEventListener('error', function (e) {
    if (!ready() && (e instanceof ErrorEvent || (e.target && e.target.tagName === 'SCRIPT'))) show(true);
  }, true);
  window.addEventListener('unhandledrejection', function () { if (!ready()) show(true); });
  new MutationObserver(function (_, obs) {
    if (!ready()) return;
    clearTimeout(timer);
    if (note) { note.remove(); note = null; }
    obs.disconnect();
  }).observe(root, { attributes: true, attributeFilter: ['data-ready'] });
})();
