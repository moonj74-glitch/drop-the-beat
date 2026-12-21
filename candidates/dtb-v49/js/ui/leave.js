// Links between the two pages (Drop the Beat and the Studio). Moving to the other page
// reloads the app, so unsaved edits are flushed first. If they still are not confirmed
// saved, the person decides: stay, or leave and lose them. Saving is never claimed here.
import { h } from './dom.js';
import { app, isDirty, saveNow } from './app.js';
import { confirmDialog } from './dialogs.js';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export async function flushBeforeLeave() {
  for (let i = 0; i < 6 && isDirty(); i++) {
    const st = app.save.status;
    if (app.mode !== 'writer' || app.hold || st === 'unknown' || st === 'conflict') break;
    const r = await saveNow();
    if (r === null && isDirty()) await wait(250); // a save was already running
  }
  return !isDirty();
}

export async function leaveTo(href) {
  if (!isDirty()) { location.href = href; return true; }
  const ok = await flushBeforeLeave();
  if (!ok) {
    const go = await confirmDialog({
      title: 'Leave without saving?',
      body: h('p', null, 'Your latest changes are not saved on this device yet. The other page reloads the app, so leaving now would lose them. Stay here to export or fix saving first.'),
      confirmLabel: 'Leave anyway', cancelLabel: 'Stay here', danger: true,
    });
    if (!go) return false;
  }
  location.href = href;
  return true;
}

export function pageLink(href, label, props = {}) {
  return h('a', {
    href, ...props, 'data-page-link': href,
    on: {
      click: (e) => {
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        if (!isDirty()) return;
        e.preventDefault();
        leaveTo(href);
      },
    },
  }, label);
}
