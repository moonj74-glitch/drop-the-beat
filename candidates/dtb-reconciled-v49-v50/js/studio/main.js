// The Studio — entry point. A separate module from Drop the Beat's beat machine and lessons,
// sharing its sound engine, creation model, library and saves (one workspace, one writer).
import { app, boot, onChange } from '../ui/app.js';
import { applySettings } from '../ui/shell.js';
import { buildStudioShell } from './shell.js';
import { startStudioRouter } from './router.js';
import { installPointerGuard } from '../ui/guard.js';
import { engine } from '../audio/engine.js';
import { openConflictDialog } from '../ui/views/data.js';
import { installEarCare } from '../ui/care.js';

async function start() {
  installPointerGuard();
  document.documentElement.dataset.module = 'studio';
  const { main } = buildStudioShell(document.getElementById('app'));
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
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', applySettings);
  startStudioRouter(main);
  if (new URLSearchParams(location.search).has('test')) {
    window.__dtb = {
      app, engine,
      app_mod: await import('../ui/app.js'),
      model: await import('../core/model.js'),
      workspace: await import('../core/workspace.js'),
      songgen: await import('./songgen.js'),
      sessions: await import('./sessions.js'),
    };
  }
  if ('serviceWorker' in navigator && location.protocol.startsWith('http') && !new URLSearchParams(location.search).has('nosw')) {
    navigator.serviceWorker.register('sw.js').catch(() => { /* offline support is optional */ });
  }
  document.documentElement.dataset.ready = 'true';
}

start();
