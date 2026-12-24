// Modal dialogs with native <dialog>: focus is contained and returns to the opener.
import { h } from './dom.js';
import { markPanelOpened } from './guard.js';

// review V6: browsers without <dialog> (old Safari before 15.4) get a plain fixed
// panel with the same buttons. Only the confirm button confirms; Escape closes as Cancel.
function fallbackDialog(dlg) {
  dlg.open = false;
  dlg.returnValue = "";
  dlg.setAttribute("role", "dialog");
  dlg.setAttribute("aria-modal", "true");
  dlg.showModal = () => {
    dlg.open = true;
    dlg.setAttribute("open", "");
    dlg.classList.add("dialog-fallback");
  };
  dlg.close = (value) => {
    if (!dlg.open) return;
    dlg.open = false;
    dlg.removeAttribute("open");
    if (value !== undefined) dlg.returnValue = String(value);
    dlg.dispatchEvent(new Event("close"));
  };
  dlg.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      dlg.close("");
    }
  });
}

export function openDialog({ title, body, actions, labelledBy, onClose, className }) {
  const opener = document.activeElement;
  const titleId = labelledBy || `dlg-${Math.random().toString(36).slice(2)}`;
  const dlg = h('dialog', { class: ['dialog', className], 'aria-labelledby': titleId });
  if (typeof dlg.showModal !== 'function') fallbackDialog(dlg);
  const close = (value) => {
    if (dlg.open) dlg.close(value === undefined ? '' : String(value));
  };
  const content = h('div', { class: 'dialog-body' },
    h('h2', { id: titleId, tabindex: '-1' }, title),
    ...(Array.isArray(body) ? body : [body]),
    h('div', { class: 'dialog-actions' }, ...(actions ? actions(close) : [h('button', { type: 'button', class: 'btn', on: { click: () => close('ok') } }, 'Close')])));
  dlg.append(content);
  dlg.addEventListener('close', () => {
    dlg.remove();
    if (onClose) onClose(dlg.returnValue);
    if (opener && opener.isConnected && typeof opener.focus === 'function') opener.focus();
  });
  document.body.append(dlg);
  markPanelOpened();
  dlg.showModal();
  const first = dlg.querySelector('[autofocus]') || dlg.querySelector('button, [href], input, select, textarea');
  if (first) first.focus();
  return { dlg, close };
}

export function confirmDialog({ title, body, confirmLabel = 'OK', cancelLabel = 'Cancel', danger = false }) {
  return new Promise((resolve) => {
    let result = false;
    openDialog({
      title,
      body: typeof body === 'string' ? h('p', null, body) : body,
      actions: (close) => [
        h('button', { type: 'button', class: 'btn', autofocus: true, on: { click: () => { result = false; close('cancel'); } } }, cancelLabel),
        h('button', { type: 'button', class: ['btn', danger ? 'danger' : 'primary'], 'data-confirm': 'yes', on: { click: () => { result = true; close('ok'); } } }, confirmLabel),
      ],
      onClose: () => resolve(result),
    });
  });
}

export function infoDialog(title, body) {
  return new Promise((resolve) => openDialog({ title, body: typeof body === 'string' ? h('p', null, body) : body, onClose: resolve }));
}
