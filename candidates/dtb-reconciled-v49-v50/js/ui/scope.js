// Per-view disposal. The router opens a scope for each view; widgets register cleanups.
let active = null;

export function createScope() {
  const fns = new Set();
  const controller = new AbortController();
  return {
    signal: controller.signal,
    add(fn) { fns.add(fn); return fn; },
    dispose() {
      controller.abort();
      for (const fn of fns) { try { fn(); } catch (e) { console.error(e); } }
      fns.clear();
    },
  };
}

export function setActiveScope(s) { active = s; }
export function track(fn) { if (active && fn) active.add(fn); return fn; }
export function viewSignal() { return active ? active.signal : undefined; }
