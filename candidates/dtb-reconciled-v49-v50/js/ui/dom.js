// Tiny DOM helpers. All text goes in through textContent; imported data is never parsed as HTML.

export function h(tag, props, ...children) {
  const el = document.createElement(tag);
  if (props) {
    for (const [k, v] of Object.entries(props)) {
      if (v === undefined || v === null || v === false) continue;
      if (k === 'class') el.className = Array.isArray(v) ? v.filter(Boolean).join(' ') : v;
      else if (k === 'text') el.textContent = v;
      else if (k === 'on') for (const [ev, fn] of Object.entries(v)) el.addEventListener(ev, fn);
      else if (k === 'dataset') for (const [dk, dv] of Object.entries(v)) el.dataset[dk] = dv;
      else if (k === 'style') for (const [sk, sv] of Object.entries(v)) el.style.setProperty(sk, sv);
      else if (k === 'key') el.dataset.key = v;
      else if (k === 'ref') v(el);
      else if (k === 'value') el.value = v;
      else if (k === 'checked') el.checked = !!v;
      else if (k === 'disabled') el.disabled = !!v;
      else if (k === 'selected') el.selected = !!v;
      else if (v === true) el.setAttribute(k, '');
      else el.setAttribute(k, String(v));
    }
  }
  append(el, children);
  return el;
}

function append(el, children) {
  for (const c of children) {
    if (c === null || c === undefined || c === false) continue;
    if (Array.isArray(c)) append(el, c);
    else if (c instanceof Node) el.appendChild(c);
    else el.appendChild(document.createTextNode(String(c)));
  }
}

// replaceChildren/append that skip null, undefined and false (the native calls would
// otherwise render them as the visible text "null" or "undefined").
export function fill(el, ...children) {
  el.replaceChildren(...children.filter((c) => c !== null && c !== undefined && c !== false));
  return el;
}
export function add(el, ...children) {
  el.append(...children.filter((c) => c !== null && c !== undefined && c !== false));
  return el;
}

export function clear(el) {
  while (el.firstChild) el.removeChild(el.firstChild);
  return el;
}

// Re-render a region while keeping keyboard focus on the element with the same data-key.
export function rerender(container, build) {
  const active = document.activeElement;
  const key = active && container.contains(active) ? active.dataset.key : null;
  clear(container);
  const out = build();
  if (out) append(container, [out]);
  if (key) {
    const el = container.querySelector(`[data-key="${CSS.escape(key)}"]`);
    if (el) el.focus({ preventScroll: true });
  }
}

// A click or change that rebuilds part of `root` would drop keyboard focus to the page body.
// Put it back on the rebuilt control with the same data-key (no-op if focus went elsewhere).
export function keepFocusIn(root) {
  const back = (e) => {
    const from = e.target && e.target.closest ? e.target.closest('[data-key]') : null;
    if (!from || from.isConnected || (document.activeElement && document.activeElement !== document.body)) return;
    const el = root.querySelector(`[data-key="${CSS.escape(from.dataset.key)}"]`);
    if (el && !el.disabled) el.focus({ preventScroll: true });
  };
  root.addEventListener('click', back);
  root.addEventListener('change', back);
}

let liveRegion = null;
let pending = [];
// Messages announced together (e.g. "challenge met" and a reward in the same edit) are read
// together; otherwise the last one would replace the others before a screen reader heard them.
export function announce(msg) {
  if (!liveRegion) liveRegion = document.getElementById('announcer');
  if (!liveRegion) return;
  pending.push(msg);
  if (pending.length > 1) return;
  liveRegion.textContent = '';
  setTimeout(() => { liveRegion.textContent = pending.join(' '); pending = []; }, 30);
}

export function button(label, onClick, props = {}) {
  return h('button', { type: 'button', ...props, on: { click: onClick, ...(props.on || {}) } }, label);
}

export function icon(name) {
  // decorative glyphs; meaning is always also given in text
  const glyph = { play: '▶', stop: '■', pause: '❚❚', undo: '↶', check: '✓', lock: '🔒', star: '★', starEmpty: '☆', hint: '?', speak: '🔊', back: '←' }[name] || '';
  return h('span', { class: 'icon', 'aria-hidden': 'true' }, glyph);
}

export function downloadText(filename, text) {
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  downloadBlob(filename, blob);
}

export function downloadBlob(filename, blob) {
  const url = URL.createObjectURL(blob);
  const a = h('a', { href: url, download: filename, class: 'visually-hidden' }, 'download');
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 1000);
}

// Brief visual confirmation (also announced separately where it matters). Never used to
// report saving: the save status line owns that.
export function toast(message) {
  let host = document.getElementById('toasts');
  if (!host) {
    host = h('div', { id: 'toasts', class: 'toasts', 'aria-hidden': 'true' });
    document.body.append(host);
  }
  const t = h('div', { class: 'toast' }, message);
  host.append(t);
  setTimeout(() => t.classList.add('out'), 1800);
  setTimeout(() => t.remove(), 2300);
}

/** The header stays on screen, so whatever the keyboard reaches must stop below it, not under it. Its height changes with the
 *  window and the text size, so it is measured. (0.2.5-test) */
export function keepClearOf(header) {
  const set = () => {
    const stays = getComputedStyle(header).position === 'sticky';
    document.documentElement.style.scrollPaddingTop = stays ? `${header.offsetHeight + 8}px` : '';
  };
  if (window.ResizeObserver) new ResizeObserver(set).observe(header);
  window.addEventListener('resize', set);
  set();
}
