// Drop the Beat — entry point.
import { app, boot, onChange, update } from './ui/app.js';
import { toast, announce } from './ui/dom.js';
import { SKINS, newSkins, withLook } from './core/look.js';
import { buildShell, applySettings } from './ui/shell.js';
import { startRouter } from './ui/router.js';
import { installPointerGuard } from './ui/guard.js';
import { engine } from './audio/engine.js';
import { openConflictDialog } from './ui/views/data.js';
import { installEarCare } from './ui/care.js';

async function start() {
  installPointerGuard();
  const { main } = buildShell(document.getElementById('app'));
  // A user action unlocks audio; only Play starts the transport.
  const unlock = () => engine.unlock();
  document.addEventListener('pointerup', unlock, { capture: true });
  document.addEventListener('keydown', unlock, { capture: true });
  await boot();
  applySettings();
  installEarCare();
  let conflictShown = false;
  onChange((kind) => {
    if (kind === 'save' && app.save.status === 'conflict' && !conflictShown) { conflictShown = true; openConflictDialog(); }
    if (app.save.status !== 'conflict') conflictShown = false;
  });
  // Announce each newly earned machine skin once, wherever it was earned.
  onChange(() => queueMicrotask(() => {
    const fresh = app.mode === 'writer' && !app.hold ? newSkins(app.ws) : [];
    if (!fresh.length) return;
    update((ws) => withLook(ws, { seen: fresh }));
    const msg = fresh.map((id) => `New machine skin: ${SKINS.find((s) => s.id === id).title}.`).join(' ');
    for (const id of fresh) toast(`New machine skin: ${SKINS.find((s) => s.id === id).title}. Pick it on the beat machine.`);
    announce(`${msg} Pick it on the beat machine.`); // toasts are aria-hidden
  }));
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', applySettings);
  startRouter(main);
  if (new URLSearchParams(location.search).has('test')) {
    const mods = {
      app, engine,
      app_mod: await import('./ui/app.js'),
      model: await import('./core/model.js'),
      workspace: await import('./core/workspace.js'),
      timeline: await import('./core/timeline.js'),
      wav: await import('./audio/wav.js'),
      graph: await import('./audio/graph.js'),
      build: await import('./core/build.js'),
    };
    window.__dtb = mods;
  }
  // Offline support (network first; see sw.js). Skipped with ?nosw and on file: URLs.
  if ('serviceWorker' in navigator && location.protocol.startsWith('http') && !new URLSearchParams(location.search).has('nosw')) {
    navigator.serviceWorker.register('sw.js').catch(() => { /* offline support is optional */ });
  }
  document.documentElement.dataset.ready = 'true';
}

start();
