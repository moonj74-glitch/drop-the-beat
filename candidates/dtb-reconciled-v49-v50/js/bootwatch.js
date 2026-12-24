// A plain (non-module) script, so it still runs when the game's own code cannot load. If the
// page is not ready after 15 s, or a script fails while starting, it says so and offers a
// Reload instead of leaving "Loading…" on screen. It disappears if the game then starts.
// It never reloads by itself and never touches saves, the offline copy or its service worker:
// the worker fetches from the network first, so one Reload while online gets the current files.
(function () {
  var SLOW_MS = 15000;
  var root = document.documentElement;
  var note = null;
  var failText = 'Drop the Beat could not finish loading. Your saved music has not been changed.';
  var slowText = 'Still loading. Your saved music has not been changed.';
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

  function show(failed) {
    if (ready() || document.querySelector('.boot-error')) return; // the game has said it could not start (js/ui/safety.js)
    if (note) { if (failed) note.querySelector('p').textContent = failText; return; }
    note = document.createElement('div');
    note.className = 'bootfail';
    note.setAttribute('role', 'alert');
    var p = document.createElement('p');
    p.textContent = failed ? failText : slowText;
    var keep = document.createElement('p');
    keep.className = 'small';
    keep.textContent = 'Press Reload to try again. Offline? The game opens without a connection only after one visit online, so reconnect and press Reload.';
    note.append(p, keep, btn('Reload', 'reload', function () { location.reload(); }));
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
