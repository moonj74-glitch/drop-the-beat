// Single-writer election with the Web Locks API (same-origin, exclusive).
// The lock is held for the life of the tab. No lock stealing: a stolen holder cannot be
// stopped mid-task reliably, so a second tab waits read-only until the first one closes.
export const LOCK_NAME = 'drop-the-beat.writer';

export function acquireWriterLock({ onLaterAcquired } = {}, locks = globalThis.navigator && globalThis.navigator.locks) {
  if (!locks || typeof locks.request !== 'function') return Promise.resolve({ mode: 'no-locks' });
  return new Promise((resolve) => {
    let settled = false;
    locks
      .request(LOCK_NAME, { ifAvailable: true }, (lock) => {
        if (!lock) {
          settled = true;
          resolve({ mode: 'busy' });
          // Wait for the other tab to close, then hand the lock to this tab.
          locks
            .request(LOCK_NAME, () => {
              if (onLaterAcquired) onLaterAcquired();
              return new Promise(() => {});
            })
            .catch(() => {});
          return undefined;
        }
        settled = true;
        resolve({ mode: 'writer' });
        return new Promise(() => {}); // hold until the tab closes
      })
      .catch(() => {
        if (!settled) resolve({ mode: 'no-locks' });
      });
  });
}
