// The Studio control room: original SVG art that reacts only to notes the engine actually
// schedules, at the moment the audio clock reaches them (same rule as the Drop the Beat
// stage). Monitors pulse on the kick, the drum kit through the glass flashes on snare and
// clap, desk lights blink on hats, the bass amp and left meter glow on bass, the keyboard
// and right meter glow on melody and harmony, and the session lamp swings on percussion.
import { svg, s } from '../ui/art.js';
import { engine } from '../audio/engine.js';
import { track } from '../ui/scope.js';

const EFFECT = { kick: 'kick', snare: 'snare', clap: 'snare', hatC: 'hat', hatO: 'hat', perc: 'perc', bass: 'bass', melody: 'tune', harmony: 'tune' };

function meter(x, cls) {
  return s('g', { class: ['cr-vu', cls] },
    s('rect', { x, y: 150, width: 18, height: 56, rx: 3, fill: '#0a111b', stroke: '#2c4060' }),
    ...Array.from({ length: 6 }, (_, i) => s('rect', { x: x + 3, y: 199 - i * 8.5, width: 12, height: 6, rx: 1, class: ['seg', `s${i}`], fill: i < 4 ? '#7ee08a' : i < 5 ? '#ffd166' : '#ff6b7d' })));
}

function buildRoom() {
  const defs = s('defs', {},
    s('linearGradient', { id: 'crWall', x1: 0, y1: 0, x2: 0, y2: 1 },
      s('stop', { offset: '0%', 'stop-color': '#0f1a2a' }), s('stop', { offset: '100%', 'stop-color': '#18273d' })),
    s('linearGradient', { id: 'crGlass', x1: 0, y1: 0, x2: 1, y2: 1 },
      s('stop', { offset: '0%', 'stop-color': '#1d3350' }), s('stop', { offset: '100%', 'stop-color': '#13233a' })),
    s('linearGradient', { id: 'crDesk', x1: 0, y1: 0, x2: 0, y2: 1 },
      s('stop', { offset: '0%', 'stop-color': '#2a3b55' }), s('stop', { offset: '100%', 'stop-color': '#172436' })));
  const wall = s('rect', { x: 0, y: 0, width: 800, height: 220, fill: 'url(#crWall)' });
  // acoustic panels
  const panels = s('g', { fill: '#1c2c44', stroke: '#24385a' },
    ...[[16, 18], [16, 74], [70, 18], [70, 74], [676, 18], [676, 74], [730, 18], [730, 74]].map(([x, y]) => s('rect', { x, y, width: 46, height: 48, rx: 4 })));
  // the live room through the glass
  const glass = s('rect', { x: 210, y: 16, width: 380, height: 104, rx: 8, fill: 'url(#crGlass)', stroke: '#3a5378', 'stroke-width': 3 });
  const glare = s('path', { d: 'M232 22l40 0-60 90h-8zM290 22h14l-60 90h-14z', fill: '#ffffff', opacity: 0.05 });
  const kit = s('g', { class: 'cr-kit' },
    s('circle', { cx: 300, cy: 92, r: 18, fill: '#2b2350', stroke: '#b9b0d9', 'stroke-width': 2, class: 'cr-bassdrum' }),
    s('ellipse', { cx: 268, cy: 82, rx: 12, ry: 5, fill: '#3b3360', stroke: '#b9b0d9', class: 'cr-snare' }),
    s('path', { d: 'M268 87v22M300 110v4', stroke: '#6a7d96', 'stroke-width': 2 }),
    s('ellipse', { cx: 258, cy: 52, rx: 16, ry: 3.5, fill: '#d8b45a', class: 'cr-cymbal a' }),
    s('ellipse', { cx: 338, cy: 48, rx: 18, ry: 3.5, fill: '#d8b45a', class: 'cr-cymbal b' }),
    s('path', { d: 'M258 55v55M338 51v59', stroke: '#6a7d96', 'stroke-width': 1.5 }));
  const amp = s('g', { class: 'cr-amp' },
    s('rect', { x: 382, y: 64, width: 46, height: 48, rx: 4, fill: '#1a1a24', stroke: '#6a7d96' }),
    s('rect', { x: 388, y: 72, width: 34, height: 32, rx: 3, fill: '#2d2d3a', class: 'cr-grille' }),
    s('circle', { cx: 405, cy: 88, r: 10, fill: 'none', stroke: '#b48cff', 'stroke-width': 2, class: 'cr-ampring' }));
  const keys = s('g', { class: 'cr-keys' },
    s('rect', { x: 456, y: 74, width: 104, height: 18, rx: 3, fill: '#1a1a24', stroke: '#6a7d96' }),
    ...Array.from({ length: 12 }, (_, i) => s('rect', { x: 459 + i * 8.2, y: 78, width: 7, height: 12, rx: 1, class: ['key', i % 3 === 0 ? 'lit' : ''], fill: '#e8eef5' })),
    s('path', { d: 'M470 92l-6 20M546 92l6 20', stroke: '#6a7d96', 'stroke-width': 2 }));
  const lamp = s('g', { class: 'cr-lamp' },
    s('rect', { x: 352, y: 124, width: 96, height: 18, rx: 5, fill: '#2a1620', stroke: '#ff6b7d' }),
    s('text', { x: 400, y: 137, 'text-anchor': 'middle', fill: '#ff9aa6', 'font-size': 11, 'font-weight': 700, 'letter-spacing': 1.5, 'font-family': 'system-ui, sans-serif' }, 'IN SESSION'));
  const monitor = (x, cls) => s('g', { class: ['cr-monitor', cls] },
    s('rect', { x, y: 70, width: 58, height: 76, rx: 6, fill: '#121c2b', stroke: '#3a5378' }),
    s('circle', { cx: x + 29, cy: 92, r: 9, class: 'cone', fill: '#24385a', stroke: '#9fb3c8' }),
    s('circle', { cx: x + 29, cy: 124, r: 15, class: 'cone', fill: '#24385a', stroke: '#9fb3c8' }));
  // Knobs at the desk (silhouette from behind)
  const robot = s('g', { class: 'cr-knobs' },
    s('path', { d: 'M400 128v-10', stroke: '#9fb3c8', 'stroke-width': 2 }),
    s('circle', { cx: 400, cy: 116, r: 3, fill: '#ffb347', class: 'cr-antenna' }),
    s('rect', { x: 380, y: 128, width: 40, height: 26, rx: 8, fill: '#5d7189' }),
    s('rect', { x: 374, y: 136, width: 6, height: 10, rx: 3, fill: '#4a5c72' }),
    s('rect', { x: 420, y: 136, width: 6, height: 10, rx: 3, fill: '#4a5c72' }));
  const desk = s('path', { d: 'M90 220l40-70h540l40 70z', fill: 'url(#crDesk)', stroke: '#3a5378', 'stroke-width': 2 });
  const faders = s('g', { class: 'cr-faders' },
    ...Array.from({ length: 16 }, (_, i) => {
      const x = 196 + i * 26;
      return s('g', {},
        s('rect', { x: x + 4, y: 166, width: 3, height: 40, rx: 1.5, fill: '#0a111b' }),
        s('rect', { x, y: 176 + ((i * 7) % 22), width: 11, height: 7, rx: 2, fill: '#c9d6e3' }));
    }));
  const leds = s('g', { class: 'cr-leds' },
    ...Array.from({ length: 16 }, (_, i) => s('circle', { cx: 201 + i * 26, cy: 158, r: 2.6, class: ['led', i % 2 ? 'odd' : 'even'], fill: ['#5ad1e6', '#ffb347', '#7ee08a', '#ff6fae'][i % 4] })));
  return svg('0 0 800 220', [defs, wall, panels, glass, kit, amp, keys, glare, monitor(120, 'left'), monitor(622, 'right'), robot, lamp, desk, faders, leds, meter(150, 'vu-l'), meter(632, 'vu-r')],
    { class: 'room-art', preserveAspectRatio: 'xMidYMid meet' });
}

export function controlRoom() {
  const wrap = document.createElement('figure');
  wrap.className = 'stage room';
  wrap.setAttribute('aria-label', 'Studio control room: monitors, meters, desk lights and the instruments behind the glass react to the notes that are playing');
  wrap.append(buildRoom());
  const counts = { kick: 0, snare: 0, hat: 0, perc: 0, bass: 0, tune: 0 };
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
    const t = setTimeout(() => { wrap.classList.remove(cls); timers.delete(t); }, effect === 'bass' || effect === 'tune' ? 220 : 130);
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
    if (ev && (ev.stopped || ev.paused || ev.ended)) queue = [];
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
