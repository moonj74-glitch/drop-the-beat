// Stray-click guard: a pointer click whose press started before a panel opened is ignored,
// so the tap that opened a step (or dialog) can never answer the next one. Answer controls
// (data-answer) also ignore pointer clicks in a short grace period right after opening.
const GRACE_MS = 300;
let openedAt = 0;
let lastDown = -Infinity;

export function installPointerGuard(root = document) {
  root.addEventListener('pointerdown', (e) => { lastDown = e.timeStamp; }, true);
  root.addEventListener('click', (e) => {
    if (e.detail === 0) return; // keyboard activation
    const stale = lastDown < openedAt;
    const early = e.target instanceof Element && e.target.closest('[data-answer]') && lastDown - openedAt < GRACE_MS && lastDown >= openedAt;
    if (stale || early) {
      e.stopPropagation();
      e.preventDefault();
    }
  }, true);
}

export function markPanelOpened() {
  openedAt = performance.now();
}
