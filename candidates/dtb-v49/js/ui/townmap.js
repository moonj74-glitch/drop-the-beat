// The College Town map on the Learn screen: original SVG art of the six lesson places along
// one road. Open places are lit and can be tapped; finished ones wear a star; locked ones are
// dimmed with a padlock; "You are here" marks the next lesson. The lesson cards below carry
// the same links in text, so the map is a picture for pointer users (aria-hidden, no tab stops).
import { svg, s } from './art.js';
import { lessonProgress, lessonLock } from '../core/progress.js';

const SPOTS = [
  { id: 'block', x: 90, y: 200, color: '#ff8a3d', label: 'Block Party' },
  { id: 'rooftop', x: 225, y: 120, color: '#7fd0ff', label: 'Rooftop' },
  { id: 'laundromat', x: 360, y: 205, color: '#b48cff', label: 'Laundromat' },
  { id: 'junction', x: 495, y: 115, color: '#a7e35a', label: 'Rhythm Junction' },
  { id: 'studio', x: 630, y: 200, color: '#4fd1c5', label: 'Studio' },
  { id: 'festival', x: 745, y: 105, color: '#ffd166', label: 'Festival' },
];

function building(id, color) {
  const dark = '#1d1830';
  switch (id) {
    case 'block': return [ // courtyard with speakers and string lights
      s('rect', { x: -38, y: -30, width: 76, height: 40, rx: 6, fill: '#2b2350', stroke: color, 'stroke-width': 2 }),
      s('rect', { x: -32, y: -24, width: 14, height: 30, rx: 3, fill: dark }), s('rect', { x: 18, y: -24, width: 14, height: 30, rx: 3, fill: dark }),
      s('circle', { cx: -25, cy: -14, r: 4, fill: color }), s('circle', { cx: 25, cy: -14, r: 4, fill: color }),
      s('path', { d: 'M-38 -36 Q 0 -22 38 -36', fill: 'none', stroke: '#ffd166', 'stroke-width': 2, 'stroke-dasharray': '2 5' })];
    case 'rooftop': return [ // building with a rooftop garden
      s('rect', { x: -28, y: -44, width: 56, height: 54, rx: 4, fill: '#2b2350', stroke: color, 'stroke-width': 2 }),
      ...[-16, 0, 16].flatMap((x) => [s('rect', { x: x - 5, y: -32, width: 10, height: 10, rx: 2, fill: '#ffd166', opacity: 0.7 }), s('rect', { x: x - 5, y: -14, width: 10, height: 10, rx: 2, fill: '#ffd166', opacity: 0.45 })]),
      s('path', { d: 'M-24 -44 q6 -10 12 0 q6 -10 12 0 q6 -10 12 0 q6 -10 12 0', fill: '#7ee08a' })];
    case 'laundromat': return [ // shop front with round washer windows
      s('rect', { x: -36, y: -34, width: 72, height: 44, rx: 5, fill: '#2b2350', stroke: color, 'stroke-width': 2 }),
      s('rect', { x: -36, y: -42, width: 72, height: 10, rx: 3, fill: color }),
      ...[-20, 0, 20].map((x) => s('circle', { cx: x, cy: -12, r: 7, fill: '#3b3360', stroke: '#cfe9ff', 'stroke-width': 2 }))];
    case 'junction': return [ // little station with a clock and track
      s('rect', { x: -32, y: -34, width: 64, height: 44, rx: 4, fill: '#2b2350', stroke: color, 'stroke-width': 2 }),
      s('path', { d: 'M-38 -34 L0 -52 L38 -34 Z', fill: color }),
      s('circle', { cx: 0, cy: -16, r: 9, fill: '#f4f1ff' }), s('path', { d: 'M0 -16 V-22 M0 -16 H5', stroke: dark, 'stroke-width': 2 }),
      s('path', { d: 'M-44 14 H44 M-40 18 V10 M-24 18 V10 M-8 18 V10 M8 18 V10 M24 18 V10 M40 18 V10', stroke: '#8a83a8', 'stroke-width': 2 })];
    case 'studio': return [ // studio with an ON AIR style lamp and a fader panel
      s('rect', { x: -34, y: -36, width: 68, height: 46, rx: 6, fill: '#2b2350', stroke: color, 'stroke-width': 2 }),
      s('rect', { x: -14, y: -46, width: 28, height: 9, rx: 3, fill: '#ff6b7d' }),
      ...[-18, -6, 6, 18].map((x, i) => s('rect', { x: x - 2, y: -26 + (i % 2) * 8, width: 4, height: 18, rx: 2, fill: '#c9d6e3' }))];
    default: return [ // festival stage with a canopy and lights
      s('path', { d: 'M-42 10 V-26 H42 V10 Z', fill: '#2b2350', stroke: color, 'stroke-width': 2 }),
      s('path', { d: 'M-46 -26 L0 -50 L46 -26 Z', fill: color }),
      ...[-28, -14, 0, 14, 28].map((x, i) => s('circle', { cx: x, cy: -18, r: 3, fill: ['#ff6fae', '#7fd0ff', '#ffd166', '#7ee08a', '#b48cff'][i] }))];
  }
}

export function townMap(ws, firstOpenId) {
  const road = s('path', { d: 'M40 240 C 140 230, 160 140, 225 150 S 330 240, 360 235 S 470 140, 495 145 S 600 235, 630 230 S 720 130, 770 130',
    fill: 'none', stroke: '#3b3360', 'stroke-width': 16, 'stroke-linecap': 'round' });
  const dash = s('path', { d: 'M40 240 C 140 230, 160 140, 225 150 S 330 240, 360 235 S 470 140, 495 145 S 600 235, 630 230 S 720 130, 770 130',
    fill: 'none', stroke: '#8a83a8', 'stroke-width': 2, 'stroke-dasharray': '8 10' });
  const sky = [
    s('rect', { x: 0, y: 0, width: 820, height: 280, rx: 16, fill: '#191330' }),
    ...Array.from({ length: 26 }, (_, i) => s('circle', { cx: (i * 97) % 810 + 5, cy: (i * 53) % 70 + 8, r: i % 3 ? 1.2 : 1.8, fill: '#f4f1ff', opacity: 0.5 })),
    s('circle', { cx: 780, cy: 34, r: 14, fill: '#f4f1ff', opacity: 0.85 }),
    s('path', { d: 'M0 280 V250 H60 V232 H110 V258 H180 V240 H260 V262 H340 V246 H420 V264 H520 V244 H600 V262 H700 V238 H820 V280 Z', fill: '#140f24' }),
  ];
  const spots = SPOTS.map((sp) => {
    const lock = lessonLock(ws, sp.id);
    const prog = lessonProgress(ws, sp.id);
    const here = sp.id === firstOpenId;
    const g = s('g', { class: ['tm-spot', lock.unlocked ? 'open' : 'locked', prog.complete ? 'done' : '', here ? 'here' : ''], transform: `translate(${sp.x} ${sp.y})`, 'data-map-spot': sp.id });
    g.append(s('ellipse', { cx: 0, cy: 12, rx: 46, ry: 8, fill: '#000', opacity: 0.35 }), ...building(sp.id, sp.color));
    const w = sp.label.length * 7.6 + 16;
    g.append(s('rect', { x: -w / 2, y: 21, width: w, height: 19, rx: 9.5, fill: '#14111f', opacity: 0.9, stroke: lock.unlocked ? sp.color : '#3b3360' }));
    g.append(s('text', { x: 0, y: 34, 'text-anchor': 'middle', fill: lock.unlocked ? '#f4f1ff' : '#b9b0d9', 'font-size': 13, 'font-weight': 700, 'font-family': 'system-ui, sans-serif' }, sp.label));
    if (prog.complete) g.append(s('text', { x: 34, y: -36, 'text-anchor': 'middle', 'font-size': 20, fill: '#ffd166' }, '★'));
    if (!lock.unlocked) g.append(s('text', { x: 0, y: -2, 'text-anchor': 'middle', 'font-size': 20 }, '🔒'));
    if (here) g.append(s('g', { class: 'tm-here' }, s('rect', { x: -40, y: -78, width: 80, height: 20, rx: 10, fill: '#ff8a3d' }),
      s('text', { x: 0, y: -64, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 800, fill: '#1a1022', 'font-family': 'system-ui, sans-serif' }, 'YOU ARE HERE')));
    if (!lock.unlocked) return g;
    const a = s('a', { href: `#/lesson/${sp.id}`, tabindex: '-1', 'aria-hidden': 'true' });
    a.append(g);
    return a;
  });
  return svg('0 0 820 280', [...sky, road, dash, ...spots], { class: 'town-map', 'data-town-map': '', preserveAspectRatio: 'xMidYMid meet' });
}
