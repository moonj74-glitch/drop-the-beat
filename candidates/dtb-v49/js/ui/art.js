// Original vector art drawn in code: DJ Penny, Knobs and the other mentor portraits (all
// fictional), lesson and stop icons.
// Everything here is decorative (aria-hidden); meaning is always also given in text.
const NS = 'http://www.w3.org/2000/svg';

export function svg(viewBox, children, attrs = {}) {
  const el = document.createElementNS(NS, 'svg');
  el.setAttribute('viewBox', viewBox);
  el.setAttribute('aria-hidden', 'true');
  el.setAttribute('focusable', 'false');
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  for (const c of children) if (c) el.append(c);
  return el;
}

export function s(tag, attrs = {}, ...children) {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') el.setAttribute('class', Array.isArray(v) ? v.filter(Boolean).join(' ') : v);
    else el.setAttribute(k, String(v));
  }
  for (const c of children) if (c) el.append(c);
  return el;
}

// DJ Penny: a fictional cartoon DJ — headphones, cap and a friendly face. No biography implied.
export function pennyArt(size = 64) {
  return svg('0 0 64 64', [
    s('circle', { cx: 32, cy: 32, r: 31, fill: '#2a2147', stroke: 'var(--accent)', 'stroke-width': 2 }),
    s('path', { d: 'M14 52c3-9 10-13 18-13s15 4 18 13', fill: '#4fd1c5' }),
    s('circle', { cx: 32, cy: 28, r: 12, fill: '#c98a5e' }),
    s('path', { d: 'M19 23c1-8 7-12 13-12s12 4 13 12z', fill: '#ff8a3d' }),
    s('rect', { x: 30, y: 19, width: 20, height: 4, rx: 2, fill: '#ff8a3d' }),
    s('path', { d: 'M17 28a15 15 0 0 1 30 0', fill: 'none', stroke: '#1a1022', 'stroke-width': 3 }),
    s('rect', { x: 14, y: 25, width: 6, height: 10, rx: 3, fill: '#ffd166' }),
    s('rect', { x: 44, y: 25, width: 6, height: 10, rx: 3, fill: '#ffd166' }),
    s('circle', { cx: 28, cy: 28, r: 1.6, fill: '#1a1022' }),
    s('circle', { cx: 36, cy: 28, r: 1.6, fill: '#1a1022' }),
    s('path', { d: 'M28 33c2 2 6 2 8 0', fill: 'none', stroke: '#1a1022', 'stroke-width': 1.6, 'stroke-linecap': 'round' }),
  ], { width: size, height: size, class: 'art-penny' });
}

// Knobs: a fictional studio robot — knob eyes, meter mouth, antenna light.
export function knobsArt(size = 64) {
  return svg('0 0 64 64', [
    s('circle', { cx: 32, cy: 32, r: 31, fill: '#16243a', stroke: 'var(--accent-2)', 'stroke-width': 2 }),
    s('path', { d: 'M32 9v6', stroke: '#9fb3c8', 'stroke-width': 2.5, 'stroke-linecap': 'round' }),
    s('circle', { cx: 32, cy: 8, r: 3.2, fill: '#ffb347', class: 'knobs-light' }),
    s('rect', { x: 12, y: 15, width: 40, height: 32, rx: 9, fill: '#7f95ad', stroke: '#c9d6e3', 'stroke-width': 1.5 }),
    s('rect', { x: 8, y: 25, width: 5, height: 12, rx: 2.5, fill: '#5d7189' }),
    s('rect', { x: 51, y: 25, width: 5, height: 12, rx: 2.5, fill: '#5d7189' }),
    s('circle', { cx: 23, cy: 28, r: 6.5, fill: '#1b2738', stroke: '#e8eef5', 'stroke-width': 1.5 }),
    s('circle', { cx: 41, cy: 28, r: 6.5, fill: '#1b2738', stroke: '#e8eef5', 'stroke-width': 1.5 }),
    s('path', { d: 'M23 28l-3-4M41 28l3-4', stroke: '#5ad1e6', 'stroke-width': 2, 'stroke-linecap': 'round' }),
    ...[0, 1, 2, 3, 4].map((i) => s('rect', { x: 21 + i * 4.6, y: 38, width: 3.4, height: 4, rx: 1, fill: i < 3 ? '#7ee08a' : i < 4 ? '#ffd166' : '#ff6b7d' })),
    s('path', { d: 'M18 56c2-6 8-9 14-9s12 3 14 9', fill: '#5d7189' }),
  ], { width: size, height: size, class: 'art-knobs' });
}

// Portraits for the other fictional mentors: simple cartoon badges, one look each.
// Appearance only; no biography is implied by any of them.
const face = (cx, cy, skin) => [
  s('circle', { cx, cy, r: 12, fill: skin }),
  s('circle', { cx: cx - 4, cy, r: 1.6, fill: '#1a1022' }),
  s('circle', { cx: cx + 4, cy, r: 1.6, fill: '#1a1022' }),
  s('path', { d: `M${cx - 4} ${cy + 5}c2 2 6 2 8 0`, fill: 'none', stroke: '#1a1022', 'stroke-width': 1.6, 'stroke-linecap': 'round' }),
];
const badge = (ring) => s('circle', { cx: 32, cy: 32, r: 31, fill: '#2a2147', stroke: ring, 'stroke-width': 2 });
const PORTRAITS = {
  penny: (size) => pennyArt(size),
  knobs: (size) => knobsArt(size),
  mae: () => [ // rooftop singer: curly hair puff, note hair clip, scarf
    badge('var(--melody)'),
    s('path', { d: 'M14 54c3-9 10-13 18-13s15 4 18 13', fill: '#ff6fae' }),
    s('circle', { cx: 32, cy: 20, r: 11, fill: '#2b1a12' }), s('circle', { cx: 22, cy: 25, r: 7, fill: '#2b1a12' }), s('circle', { cx: 42, cy: 25, r: 7, fill: '#2b1a12' }),
    ...face(32, 29, '#8d5524'),
    s('path', { d: 'M44 14v6a2 2 0 1 1-1.5-2', fill: 'none', stroke: '#ffd166', 'stroke-width': 2 }),
    s('path', { d: 'M23 42c6 3 12 3 18 0', fill: 'none', stroke: '#7fd0ff', 'stroke-width': 4, 'stroke-linecap': 'round' }),
  ],
  dee: () => [ // laundromat bass fan: bandana, round glasses, bubbles
    badge('var(--bass)'),
    s('path', { d: 'M14 54c3-9 10-13 18-13s15 4 18 13', fill: '#b48cff' }),
    ...face(32, 29, '#f1c27d'),
    s('path', { d: 'M19 25c1-9 7-13 13-13s12 4 13 13z', fill: '#4fd1c5' }), s('path', { d: 'M44 22l6 3-5 2', fill: '#4fd1c5' }),
    s('circle', { cx: 28, cy: 29, r: 3.6, fill: 'none', stroke: '#1a1022', 'stroke-width': 1.4 }), s('circle', { cx: 36, cy: 29, r: 3.6, fill: 'none', stroke: '#1a1022', 'stroke-width': 1.4 }),
    s('circle', { cx: 50, cy: 14, r: 3, fill: 'none', stroke: '#cfe9ff', 'stroke-width': 1.2 }), s('circle', { cx: 55, cy: 22, r: 2, fill: 'none', stroke: '#cfe9ff', 'stroke-width': 1.2 }),
  ],
  ruth: () => [ // train conductor: peaked cap with badge, whistle
    badge('var(--perc)'),
    s('path', { d: 'M14 54c3-9 10-13 18-13s15 4 18 13', fill: '#2f4a7a' }),
    s('circle', { cx: 32, cy: 29, r: 13, fill: '#d9d9d9' }),
    ...face(32, 30, '#e0ac69'),
    s('rect', { x: 19, y: 14, width: 26, height: 9, rx: 3, fill: '#2f4a7a' }), s('rect', { x: 16, y: 21, width: 32, height: 3.5, rx: 1.5, fill: '#1c2f52' }),
    s('circle', { cx: 32, cy: 18, r: 2.4, fill: '#ffd166' }),
    s('path', { d: 'M38 44l6 4', stroke: '#ffd166', 'stroke-width': 2.5, 'stroke-linecap': 'round' }),
  ],
  lina: () => [ // Havana stop guide: wavy hair, scarf, clave sticks pin
    badge('var(--perc)'),
    s('path', { d: 'M14 54c3-9 10-13 18-13s15 4 18 13', fill: '#2a9d8f' }),
    s('path', { d: 'M18 34c-2-14 5-22 14-22s16 8 14 22c-2-6-4-9-7-11-4 3-10 4-16 3-2 2-4 5-5 8z', fill: '#2b1a12' }),
    ...face(32, 30, '#a86b45'),
    s('path', { d: 'M24 43c5 2 11 2 16 0', fill: 'none', stroke: '#ffd166', 'stroke-width': 3, 'stroke-linecap': 'round' }),
    s('path', { d: 'M40 50l6-6M43 52l6-6', stroke: '#c98a5e', 'stroke-width': 2.5, 'stroke-linecap': 'round' }),
  ],
  juno: () => [ // Chicago stop guide: beanie, headphones round the neck
    badge('var(--clap)'),
    s('path', { d: 'M14 54c3-9 10-13 18-13s15 4 18 13', fill: '#ff8a3d' }),
    ...face(32, 29, '#5c3a21'),
    s('path', { d: 'M20 25c0-9 5-13 12-13s12 4 12 13z', fill: '#67b7ff' }), s('rect', { x: 19, y: 22, width: 26, height: 5, rx: 2, fill: '#3d7fd1' }),
    s('circle', { cx: 32, cy: 11, r: 2.6, fill: '#3d7fd1' }),
    s('path', { d: 'M21 44a11 6 0 0 0 22 0', fill: 'none', stroke: '#1a1022', 'stroke-width': 3 }),
    s('rect', { x: 18, y: 41, width: 6, height: 7, rx: 2.5, fill: '#ffd166' }), s('rect', { x: 40, y: 41, width: 6, height: 7, rx: 2.5, fill: '#ffd166' }),
  ],
  pip: () => [ // stage manager: headset and clipboard
    badge('var(--harmony)'),
    s('path', { d: 'M14 54c3-9 10-13 18-13s15 4 18 13', fill: '#3a3a4f' }),
    s('path', { d: 'M20 27c0-10 6-14 12-14s12 4 12 14c-3-4-7-6-12-6s-9 2-12 6z', fill: '#c0392b' }),
    ...face(32, 30, '#ffdbac'),
    s('path', { d: 'M19 29a13 13 0 0 1 26 0', fill: 'none', stroke: '#1a1022', 'stroke-width': 2.5 }),
    s('rect', { x: 16, y: 27, width: 5, height: 8, rx: 2, fill: '#1a1022' }), s('path', { d: 'M19 35c2 4 6 5 9 5', fill: 'none', stroke: '#1a1022', 'stroke-width': 1.8 }),
    s('rect', { x: 40, y: 42, width: 12, height: 15, rx: 2, fill: '#f4f1ff', stroke: '#7ee08a', 'stroke-width': 1.5 }), s('path', { d: 'M43 47h6M43 51h6', stroke: '#3a3a4f', 'stroke-width': 1.4 }),
  ],
};

export const PORTRAIT_IDS = Object.freeze(Object.keys(PORTRAITS));

// Portrait for any mentor id (falls back to null so callers can use a glyph instead).
export function portrait(id, size = 56) {
  const make = PORTRAITS[id];
  if (!make) return null;
  if (id === 'penny' || id === 'knobs') return make(size);
  return svg('0 0 64 64', make(), { width: size, height: size, class: `art-portrait art-${id}` });
}

const STROKE = { fill: 'none', stroke: 'currentColor', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };

export const ICONS = {
  block: () => svg('0 0 48 48', [ // boombox
    s('rect', { x: 5, y: 15, width: 38, height: 24, rx: 4, ...STROKE }),
    s('path', { d: 'M14 15V9h20v6', ...STROKE }),
    s('circle', { cx: 15, cy: 28, r: 6, ...STROKE }),
    s('circle', { cx: 33, cy: 28, r: 6, ...STROKE }),
    s('circle', { cx: 15, cy: 28, r: 1.5, fill: 'currentColor' }),
    s('circle', { cx: 33, cy: 28, r: 1.5, fill: 'currentColor' }),
  ]),
  rooftop: () => svg('0 0 48 48', [ // rooftop with notes
    s('path', { d: 'M4 40h40M8 40V26h14v14M26 40V20h14v20', ...STROKE }),
    s('path', { d: 'M30 10v8a3 3 0 1 1-2-3', ...STROKE }),
    s('path', { d: 'M38 6v8a3 3 0 1 1-2-3M30 10l8-4', ...STROKE }),
  ]),
  laundromat: () => svg('0 0 48 48', [ // washing machine
    s('rect', { x: 9, y: 5, width: 30, height: 38, rx: 4, ...STROKE }),
    s('path', { d: 'M9 14h30', ...STROKE }),
    s('circle', { cx: 24, cy: 29, r: 9, ...STROKE }),
    s('path', { d: 'M18 30c3-3 6 3 12 0', ...STROKE }),
    s('circle', { cx: 15, cy: 10, r: 1.5, fill: 'currentColor' }),
  ]),
  junction: () => svg('0 0 48 48', [ // crossing tracks
    s('path', { d: 'M8 44L20 4M40 44L28 4M12 34h24M15 24h18M17 14h14', ...STROKE }),
  ]),
  studio: () => svg('0 0 48 48', [ // mixing desk knobs
    s('rect', { x: 5, y: 10, width: 38, height: 28, rx: 4, ...STROKE }),
    s('path', { d: 'M14 16v16M24 16v16M34 16v16', ...STROKE }),
    s('rect', { x: 11, y: 20, width: 6, height: 4, rx: 1, fill: 'currentColor' }),
    s('rect', { x: 21, y: 26, width: 6, height: 4, rx: 1, fill: 'currentColor' }),
    s('rect', { x: 31, y: 18, width: 6, height: 4, rx: 1, fill: 'currentColor' }),
  ]),
  festival: () => svg('0 0 48 48', [ // stage with lights
    s('path', { d: 'M4 40h40M8 40V22h32v18M6 22l18-14 18 14', ...STROKE }),
    s('circle', { cx: 16, cy: 30, r: 2, fill: 'currentColor' }),
    s('circle', { cx: 24, cy: 30, r: 2, fill: 'currentColor' }),
    s('circle', { cx: 32, cy: 30, r: 2, fill: 'currentColor' }),
  ]),
  bronx: () => svg('0 0 48 48', [ // two turntables
    s('rect', { x: 3, y: 14, width: 42, height: 22, rx: 3, ...STROKE }),
    s('circle', { cx: 14, cy: 25, r: 7, ...STROKE }),
    s('circle', { cx: 34, cy: 25, r: 7, ...STROKE }),
    s('path', { d: 'M20 18l3-3M40 18l3-3', ...STROKE }),
  ]),
  havana: () => svg('0 0 48 48', [ // two clave sticks
    s('path', { d: 'M8 38L34 12M14 42L40 16', ...STROKE, 'stroke-width': 5 }),
    s('path', { d: 'M38 8l2-2M42 10l2-2M40 4v-2', ...STROKE }),
  ]),
  chicago: () => svg('0 0 48 48', [ // four-on-the-floor bars
    s('path', { d: 'M4 42h40', ...STROKE }),
    ...[8, 18, 28, 38].map((x) => s('rect', { x: x - 3, y: 18, width: 6, height: 24, rx: 2, fill: 'currentColor' })),
    s('path', { d: 'M8 10h32', ...STROKE, 'stroke-dasharray': '2 6' }),
  ]),
};

export function icon(name, size = 44) {
  const make = ICONS[name];
  if (!make) return null;
  const el = make();
  el.setAttribute('width', String(size));
  el.setAttribute('height', String(size));
  el.setAttribute('class', `art-icon art-${name}`);
  return el;
}
