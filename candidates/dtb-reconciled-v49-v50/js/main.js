// Drop the Beat — entry point.
import { app, boot, onChange, update } from './ui/app.js';
import { toast, announce, keepFocusIn } from './ui/dom.js';
import { SKINS, newSkins, withLook } from './core/look.js';
import { buildShell, applySettings } from './ui/shell.js';
import { startRouter } from './ui/router.js';
import { installPointerGuard } from './ui/guard.js';
import { engine } from './audio/engine.js';
import { openConflictDialog } from './ui/views/data.js';
import { installEarCare } from './ui/care.js';
import { registerOffline } from './ui/offline.js';
import { installGold } from './ui/gold.js';
import './ui/livestage.js'; // section L part 2: live-stage mode (self-registers; DRAFT wording inside)
import './ui/arrangement.js'; // section L part 3: arrangement progression (self-registers; DRAFT wording inside)
import './ui/audiosetup.js'; // section L part 4: audio interface/latency/monitoring (self-registers; DRAFT wording inside)
import './ui/beatbridge.js'; // section L part 5: beat bridge (self-registers; DRAFT wording inside)
import { installNoSaveWarning, installSpareCopyWarning, installBackupNudge, showStartFailure, onMediaChange } from './ui/safety.js';

async function start() {
  let started = false;
  try {
    installPointerGuard();
    const { main } = buildShell(document.getElementById('app'));
    // A user action unlocks audio; only Play starts the transport.
    const unlock = () => engine.unlock();
    document.addEventListener('pointerup', unlock, { capture: true });
    // Match the earlier first-touch fix on browsers without Pointer Events.
    if (!window.PointerEvent) document.addEventListener('touchend', unlock, { capture: true, passive: true });
    document.addEventListener('keydown', unlock, { capture: true });
    await boot();
    applySettings();
    installEarCare();
    installGold();
    installNoSaveWarning();
    installSpareCopyWarning();
    installBackupNudge();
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
    onMediaChange(matchMedia('(prefers-reduced-motion: reduce)'), applySettings);
    keepFocusIn(main);
    startRouter(main);
    started = true;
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
    registerOffline();
    document.documentElement.dataset.ready = 'true';
  } catch (err) {
    // a start-up failure gets a plain screen with the saved work to download; a later one is only reported
    if (started) console.error(err);
    else showStartFailure(err, 'Drop the Beat');
  }
}

start();
