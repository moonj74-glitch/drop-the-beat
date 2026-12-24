// Messages that protect a player's work, and the start-up failure screen. Made on the public copy on December 14, 2026
// after the GREV reviews (Z.ai, Vibe); in the source since December 23.
//
// Backup nudge (review P5). Progress lives only in this browser, which can
// clear it, so after a good amount of new work without a downloaded backup the game offers a
// one-tap download. Additive only: it keeps its own marks in ws.ext.backup and changes nothing else.
import { app, onChange, update, inRecovery } from './app.js';
import { h, button } from './dom.js';
import { downloadWorkspace } from './views/data.js';
import { LESSONS } from '../content/curriculum.js';
import { lessonProgress } from '../core/progress.js';
import { encodeCode } from '../core/codes.js';
import { STORAGE_KEYS } from '../core/constants.js';
import { parseStored } from '../storage/store.js';

const BACKUP_DAY_MS = 24 * 60 * 60 * 1000;
const BACKUP_AFTER = Object.freeze({ lessons: 3, creations: 5, days: 14 });
const backupNum = (v) => typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : 0;
function backupExt(ws) {
  const b = ws && ws.ext && ws.ext.backup;
  return b && typeof b === "object" && !Array.isArray(b) ? b : null;
}
export function backupCounts(ws) {
  const steps2 = ws && ws.progress && Array.isArray(ws.progress.steps) ? ws.progress.steps : [];
  let lessons = 0;
  for (const l of LESSONS) {
    try {
      if (lessonProgress(ws, l.id).complete) lessons++;
    } catch { // nothing to do
    }
  }
  return { lessons, steps: steps2.filter((r) => r && r.done).length, creations: ws && Array.isArray(ws.creations) ? ws.creations.length : 0 };
}
export function backupDue(ws, now) {
  const c = backupCounts(ws);
  const b = backupExt(ws);
  if (!b) return c.lessons >= BACKUP_AFTER.lessons || c.creations >= BACKUP_AFTER.creations;
  if (c.lessons - backupNum(b.lessons) >= BACKUP_AFTER.lessons || c.creations - backupNum(b.creations) >= BACKUP_AFTER.creations) return true;
  const at = backupNum(b.at);
  const changed = c.steps !== backupNum(b.steps) || c.creations !== backupNum(b.creations);
  return changed && at > 0 && now - at >= BACKUP_AFTER.days * BACKUP_DAY_MS;
}
export function withBackupMark(ws, now, kind) {
  const c = backupCounts(ws);
  const prev = backupExt(ws);
  const next = { at: now, lessons: c.lessons, steps: c.steps, creations: c.creations };
  if (kind === "export") next.exported = now;
  else if (prev && backupNum(prev.exported)) next.exported = backupNum(prev.exported);
  return { ...ws, ext: { ...ws.ext || {}, backup: next } };
}
export function markBackup(kind) {
  if (app.mode !== "writer" || app.hold || inRecovery() || !app.ws) return;
  update((ws) => withBackupMark(ws, Date.now(), kind), { reward: false });
}
const BACKUP_NOTE = "Keep a backup of your work: browsers can clear saved games. Download your workspace file and keep it somewhere safe. You can load it again on the Save codes page.";
export function installBackupNudge() {
  let shown = false;
  const close = (el) => {
    if (el.contains(document.activeElement)) document.querySelector("main h1")?.focus();
    el.remove();
  };
  const check = () => {
    if (shown || app.mode !== "writer" || app.hold || inRecovery() || !app.ws) return;
    if (!backupDue(app.ws, Date.now())) return;
    shown = true;
    const el = h(
      "aside",
      { class: ["note", "tip", "backup-note"], role: "status", "data-backup-nudge": "" },
      h("p", null, BACKUP_NOTE),
      h(
        "div",
        { class: "row" },
        button("Download my workspace file", () => {
          downloadWorkspace("backup");
          close(el);
        }, { class: "btn small primary", "data-action": "backup-nudge-download" }),
        button("Not now", () => {
          markBackup("dismiss");
          close(el);
        }, { class: "btn small", "data-action": "backup-nudge-dismiss" })
      )
    );
    const main = document.querySelector("main");
    if (main) main.before(el);
    else document.body.append(el);
  };
  onChange((kind) => {
    if (kind === "ws" || kind === "mode" || kind === "save") queueMicrotask(check);
  });
  check();
}

// Spare-copy warning (review C5, Z.ai): each save also keeps a spare copy. Near the browser's
// storage limit (very large workspaces), the spare copy is dropped so the main save can still
// be written; that used to be mentioned only on the Save codes page. Say it once per visit,
// with a one-tap download. Reads app state only; never changes storage.
export function installSpareCopyWarning() {
  let warned = false;
  onChange((kind) => {
    if (warned || kind !== "save" || app.mode !== "writer" || app.save.backup !== "FAILED") return;
    if (app.save.status !== "saved" && app.save.status !== "dirty" && app.save.status !== "saving") return;
    warned = true;
    const el = h(
      "aside",
      { class: ["note", "warn", "tip", "backup-note"], role: "status", "data-spare-copy-warning": "" },
      h("p", null, "This browser couldn’t keep a spare copy of your save (this can happen when your saved work gets very large). Your main save is still working. Download your workspace file so you have a backup."),
      h(
        "div",
        { class: "row" },
        button("Download my workspace file", () => downloadWorkspace("backup"), { class: "btn small primary", "data-action": "spare-copy-download" }),
        button("Got it", () => {
          if (el.contains(document.activeElement)) document.querySelector("main h1")?.focus();
          el.remove();
        }, { class: "btn small", "data-action": "spare-copy-dismiss" })
      )
    );
    const main = document.querySelector("main");
    if (main) main.before(el);
    else document.body.append(el);
  });
}
// No-save warning (review P8): when this browser cannot save (no Web Locks, or storage blocked),
// say so plainly the first time the player changes something, with a one-tap download.
export function installNoSaveWarning() {
  let warned = false;
  onChange((kind) => {
    if (warned || kind !== "ws" || app.mode !== "memory") return;
    if (app.modeReason !== "no-locks" && app.modeReason !== "storage-blocked") return;
    warned = true;
    const el = h(
      "aside",
      { class: ["note", "warn", "tip", "backup-note"], role: "alert", "data-no-save-warning": app.modeReason },
      h("p", null, "This browser can’t save Drop the Beat. Download your work before you close this page."),
      h(
        "div",
        { class: "row" },
        button("Download my workspace file", () => downloadWorkspace("work"), { class: "btn small primary", "data-action": "no-save-download" }),
        button("Got it", () => {
          if (el.contains(document.activeElement)) document.querySelector("main h1")?.focus();
          el.remove();
        }, { class: "btn small", "data-action": "no-save-dismiss" })
      )
    );
    const main = document.querySelector("main");
    if (main) main.before(el);
    else document.body.append(el);
  });
}
// Start-up failure screen (review P10): if the game cannot start, say so plainly and let the
// player download what this browser has saved. Reads storage only; never writes or removes.
export function showStartFailure(err, gameName) {
  try {
    console.error(err);
  } catch { // nothing to do
  }
  const root = document.getElementById("app") || document.body;
  let saved = null;
  try {
    const keys = STORAGE_KEYS || { primary: "drop-the-beat.save.v1", backup: "drop-the-beat.backup.v1" };
    saved = localStorage.getItem(keys.primary);
    if (saved === null) saved = localStorage.getItem(keys.backup);
  } catch { // nothing to do
    saved = null;
  }
  let text = saved;
  if (saved !== null) {
    try {
      const p = parseStored(saved);
      if (p.status === "ok") text = encodeCode("W", p.ws);
    } catch { // nothing to do
      text = saved;
    }
  }
  const el = (tag, cls, content) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (content) n.textContent = content;
    return n;
  };
  const box = el("div", "boot boot-error");
  box.setAttribute("role", "alert");
  box.append(
    el("h1", null, `${gameName} could not start`),
    el("p", null, "Something went wrong while the game was starting. Your saved work in this browser has not been changed. Try reloading the page.")
  );
  const row = el("p", "row");
  if (text !== null) {
    const dl = el("button", "btn primary", "Download saved data");
    dl.type = "button";
    dl.addEventListener("click", () => {
      try {
        const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
        const a = el("a", "visually-hidden", "download");
        a.href = url;
        a.download = `Drop the Beat saved data ${(new Date()).toISOString().slice(0, 10)}.txt`;
        document.body.appendChild(a);
        a.click();
        setTimeout(() => {
          URL.revokeObjectURL(url);
          a.remove();
        }, 1000);
      } catch { // nothing to do
      }
    });
    row.append(dl, " ");
  }
  const again = el("button", "btn", "Reload");
  again.type = "button";
  again.addEventListener("click", () => location.reload());
  row.append(again);
  box.append(row, el("p", "small muted", text !== null ? "Keep the downloaded file: it is a copy of what this browser has saved, and it can be pasted into Save codes later." : "No saved data was found in this browser."));
  root.replaceChildren(box);
}
export function onMediaChange(mq, fn) {
  if (mq.addEventListener) mq.addEventListener("change", fn);
  else if (mq.addListener) mq.addListener(fn);
}
