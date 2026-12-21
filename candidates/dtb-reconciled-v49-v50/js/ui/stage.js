// The courtyard stage: original SVG art that reacts only to notes the engine actually
// schedules, at the moment the audio clock reaches them. Stopped, paused or skipped notes
// never animate. Reduced motion swaps movement for brief colour changes (CSS).
import { svg, s } from './art.js';
import { engine } from '../audio/engine.js';
import { track } from './scope.js';

const EFFECT = { kick: 'kick', snare: 'clap', clap: 'clap', hatC: 'hat', hatO: 'hat', perc: 'perc', bass: 'bass', melody: 'tune', harmony: 'tune' };

function buildScene() {
  const defs = s('defs', {},
    s('linearGradient', { id: 'sky', x1: 0, y1: 0, x2: 0, y2: 1 },
      s('stop', { offset: '0%', 'stop-color': '#221a3d' }), s('stop', { offset: '100%', 'stop-color': '#3a2350' })),
    s('radialGradient', { id: 'floorGlow', cx: '50%', cy: '0%', r: '80%' },
      s('stop', { offset: '0%', 'stop-color': '#b48cff', 'stop-opacity': '0.9' }), s('stop', { offset: '100%', 'stop-color': '#b48cff', 'stop-opacity': '0' })));
  const sky = s('rect', { x: 0, y: 0, width: 800, height: 220, fill: 'url(#sky)' });
  const moon = s('circle', { cx: 700, cy: 38, r: 16, fill: '#f4f1ff', opacity: 0.85 });
  // College Town skyline backdrop (decorative only)
  const skyline = s('g', { fill: '#191330' },
    s('rect', { x: 0, y: 70, width: 70, height: 90 }), s('rect', { x: 60, y: 50, width: 50, height: 110 }),
    s('path', { d: 'M110 160V60l30-24 30 24v100z' }), s('rect', { x: 180, y: 80, width: 60, height: 80 }),
    s('rect', { x: 560, y: 66, width: 64, height: 94 }), s('path', { d: 'M620 160V74h40v-20h20v20h40v86z' }), s('rect', { x: 730, y: 90, width: 70, height: 70 }));
  const windows = s('g', { fill: '#ffd166', opacity: 0.45 },
    ...[[72, 64], [88, 80], [128, 74], [146, 92], [196, 96], [572, 82], [596, 104], [640, 90], [688, 102], [748, 104]].map(([x, y]) => s('rect', { x, y, width: 6, height: 8, rx: 1 })));
  // string lights across the courtyard (react to hats)
  const wire = s('path', { d: 'M0 30 Q 200 70 400 34 T 800 30', fill: 'none', stroke: '#5b4d86', 'stroke-width': 2 });
  const bulbs = s('g', { class: 'st-lights' }, ...Array.from({ length: 21 }, (_, i) => {
    const x = 20 + i * 38;
    const y = 30 + Math.sin((x / 800) * Math.PI * 2) * 14 + (x < 400 ? 16 * Math.sin((x / 400) * Math.PI) : 0);
    return s('circle', { cx: x, cy: y + 6, r: 5, class: ['bulb', i % 2 ? 'odd' : 'even'], fill: ['#ff8a3d', '#4fd1c5', '#ffd166', '#ff6fae'][i % 4] });
  }));
  const floor = s('rect', { x: 0, y: 160, width: 800, height: 60, fill: '#140f24' });
  const floorGlow = s('ellipse', { cx: 400, cy: 168, rx: 330, ry: 40, fill: 'url(#floorGlow)', class: 'st-floor' });
  const stageDeck = s('rect', { x: 250, y: 120, width: 300, height: 40, rx: 6, fill: '#2b2350', stroke: '#5b4d86' });
  const booth = s('g', {},
    s('rect', { x: 330, y: 96, width: 140, height: 28, rx: 6, fill: '#3a2f66', stroke: '#7b6bb3' }),
    s('circle', { cx: 365, cy: 108, r: 9, fill: '#1a1430', stroke: '#b9b0d9' }),
    s('circle', { cx: 435, cy: 108, r: 9, fill: '#1a1430', stroke: '#b9b0d9' }),
    s('rect', { x: 392, y: 102, width: 16, height: 12, rx: 2, fill: '#ff8a3d', class: 'st-tune' }));
  // DJ Penny silhouette behind the booth
  const dj = s('g', { class: 'st-dj' },
    s('circle', { cx: 400, cy: 78, r: 11, fill: '#c98a5e' }),
    s('path', { d: 'M389 74c1-8 6-11 11-11s10 3 11 11z', fill: '#ff8a3d' }),
    s('path', { d: 'M388 79a12 12 0 0 1 24 0', fill: 'none', stroke: '#1a1022', 'stroke-width': 3 }),
    s('path', { d: 'M384 100c2-8 8-12 16-12s14 4 16 12z', fill: '#4fd1c5' }));
  const speaker = (x, cls) => s('g', { class: ['st-speaker', cls] },
    s('rect', { x, y: 70, width: 70, height: 90, rx: 6, fill: '#221b3d', stroke: '#5b4d86' }),
    s('circle', { cx: x + 35, cy: 98, r: 14, class: 'cone', fill: '#3b3360', stroke: '#b9b0d9' }),
    s('circle', { cx: x + 35, cy: 136, r: 16, class: 'cone', fill: '#3b3360', stroke: '#b9b0d9' }));
  const sign = s('g', { class: 'st-sign' },
    s('rect', { x: 60, y: 120, width: 110, height: 30, rx: 6, fill: '#2b2350', stroke: '#a7e35a' }),
    s('text', { x: 115, y: 141, 'text-anchor': 'middle', fill: '#a7e35a', 'font-size': 14, 'font-weight': 700, 'font-family': 'system-ui, sans-serif' }, 'COURTYARD'));
  const crowd = s('g', { class: 'st-crowd' }, ...Array.from({ length: 9 }, (_, i) => {
    const x = 150 + i * 62;
    const col = ['#7fd0ff', '#ff6fae', '#ffd166', '#7ee08a', '#b48cff'][i % 5];
    return s('g', { class: 'fan' },
      s('circle', { cx: x, cy: 182, r: 9, fill: col }),
      s('path', { d: `M${x - 12} 220c0-14 5-22 12-22s12 8 12 22z`, fill: col, opacity: 0.85 }),
      s('path', { class: 'arms', d: `M${x - 12} 204l-8-10M${x + 12} 204l8-10`, stroke: col, 'stroke-width': 4, 'stroke-linecap': 'round' }));
  }));
  return svg('0 0 800 220', [defs, sky, moon, skyline, windows, wire, bulbs, floor, floorGlow, stageDeck, dj, booth, speaker(170, 'left'), speaker(560, 'right'), sign, crowd], { class: 'stage-art', preserveAspectRatio: 'xMidYMid meet' });
}

export function stage() {
  const wrap = document.createElement('figure');
  wrap.className = 'stage';
  wrap.setAttribute('aria-label', 'Courtyard stage: lights, speakers and crowd react to the notes that are playing');
  const scene = buildScene();
  wrap.append(scene);
  const counts = { kick: 0, clap: 0, hat: 0, perc: 0, bass: 0, tune: 0 };
  let queue = [];
  let raf = null;
  const timers = new Set();

  function fire(effect) {
    counts[effect]++;
    wrap.dataset[effect] = String(counts[effect]);
    const cls = `fx-${effect}`;
    if (effect === 'hat') wrap.classList.toggle('hat-alt');
    wrap.classList.remove(cls);
    void wrap.getBoundingClientRect();
    wrap.classList.add(cls);
    const t = setTimeout(() => { wrap.classList.remove(cls); timers.delete(t); }, effect === 'bass' ? 220 : 130);
    timers.add(t);
  }
  function loop() {
    raf = null;
    const ctx = engine.ctx;
    if (!ctx) { queue = []; return; }
    const now = ctx.currentTime - ((ctx.outputLatency || 0) || (ctx.baseLatency || 0));
    const due = queue.filter((q) => q.when <= now);
    queue = queue.filter((q) => q.when > now);
    for (const q of due) fire(q.effect);
    if (queue.length) raf = requestAnimationFrame(loop);
  }
  track(engine.onNote((ev, when) => {
    const effect = EFFECT[ev.track];
    if (!effect) return;
    queue.push({ when, effect });
    if (raf === null) raf = requestAnimationFrame(loop);
  }));
  track(engine.on((eng, ev) => {
    if (ev && (ev.stopped || ev.paused || ev.ended)) queue = []; // notes that will not sound never animate
  }));
  track(() => { if (raf) cancelAnimationFrame(raf); for (const t of timers) clearTimeout(t); queue = []; });

  wrap.celebrate = () => {
    wrap.classList.remove('fx-celebrate');
    void wrap.getBoundingClientRect();
    wrap.classList.add('fx-celebrate');
    const t = setTimeout(() => wrap.classList.remove('fx-celebrate'), 1200);
    timers.add(t);
  };
  wrap.counts = counts;
  return wrap;
}
