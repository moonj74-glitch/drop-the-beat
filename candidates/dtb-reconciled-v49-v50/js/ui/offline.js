// Offline support (network first; see sw.js). Skipped with ?nosw and on file: URLs.
// On the first visit the page loads before the worker controls it, so the page hands the
// worker the files it already loaded; the next visit then works without a connection.
export function registerOffline() {
  if (!('serviceWorker' in navigator) || !location.protocol.startsWith('http') || new URLSearchParams(location.search).has('nosw')) return;
  navigator.serviceWorker.register('sw.js')
    .then(() => navigator.serviceWorker.ready)
    .then((reg) => reg.active && reg.active.postMessage({ keep: performance.getEntriesByType('resource').map((r) => r.name) }))
    .catch(() => { /* offline support is optional */ });
}
