// Lesson block renderers. Each block reads/writes its state in ctx.work.b[block.id] or the
// step's working creation (ctx.doc). Completion is never decided here: gates.js evaluates
// the state again when Continue is activated.
import { h, button, announce, fill, add } from './dom.js';
import { exampleButton, transport, audioProblemNote } from './player.js';
import { stepGrid } from './grid.js';
import { melodyGrid, chordBars, createDoc } from './widgets.js';
import { fullEditor } from './editor.js';
import { grooveBlock } from './groove.js';
import { deckBlock } from './deck.js';
import { kicklabBlock, soundcheckBlock, performBlock, bowBlock } from './special.js';
import { CLAIMS, VERIFICATION_LEVELS } from '../content/sources.js';
import { MENTORS } from '../content/lessons.js';
import { portrait, svg, s as pic } from './art.js';
import { buildCreation } from '../core/build.js';
import { getPattern, barChord, describeCreation } from '../core/model.js';
import { runCheck } from '../core/checks.js';
import { keepSource } from '../core/gates.js';
import { laneCells, stepsToCells, compareCells, feedbackText, hintFor } from '../core/scoring.js';
import { recognizeChord, midiName, CHORDS, barTicks, patternTicks } from '../core/music.js';
import { EIGHTH, PPQ, DRUM_TRACKS, PITCHED_TRACKS, TRACK_LABELS } from '../core/constants.js';
import { renderName } from '../core/names.js';
import { engine } from '../audio/engine.js';
import { buildTimeline } from '../core/timeline.js';

export const st = (ctx, block) => {
  ctx.work.b[block.id] = ctx.work.b[block.id] || {};
  return ctx.work.b[block.id];
};

const KIND_BADGE = { fact: 'Documented', disputed: 'Accounts differ', fiction: 'Game story', tip: 'Tip' };

export function claimSources(ids) {
  const list = h('ul', { class: 'sources' });
  for (const id of ids) {
    const c = CLAIMS[id];
    for (const s of c.sources) {
      list.append(h('li', null, h('a', { href: s.url, target: '_blank', rel: 'noopener noreferrer' }, s.title), ` — ${s.publisher} `, h('span', { class: 'tiny muted' }, '(opens another website)')));
    }
  }
  const statuses = [...new Set(ids.map((id) => CLAIMS[id].status))];
  return h('details', { class: 'source-box' }, h('summary', null, 'Sources'), list,
    ...statuses.map((s) => h('p', { class: 'tiny muted', 'data-verification': s }, VERIFICATION_LEVELS[s])));
}

function textBlock(block) {
  if (block.kind === 'heading') return h('h3', { class: 'block-heading' }, block.text);
  if (block.claim) {
    const c = CLAIMS[block.claim];
    return h('div', { class: ['block', 'text', `kind-${c.kind}`] },
      h('span', { class: 'badge' }, KIND_BADGE[c.kind]),
      h('p', { class: 'readable' }, c.text),
      c.note ? h('p', { class: 'small muted readable' }, c.note) : null,
      claimSources([block.claim]));
  }
  return h('div', { class: ['block', 'text', block.kind ? `kind-${block.kind}` : ''] },
    block.kind && KIND_BADGE[block.kind] ? h('span', { class: 'badge' }, KIND_BADGE[block.kind]) : null,
    h('p', { class: 'readable' }, block.text));
}

function mentorBlock(block) {
  const m = MENTORS[block.mentor];
  const art = portrait(block.mentor, 56);
  const av = art ? h('div', { class: 'penny-portrait mentor-portrait', 'data-portrait': block.mentor }, art) : h('div', { class: ['avatar', `lane-${m.color}`], 'aria-hidden': 'true' }, m.glyph);
  return h('div', { class: 'block mentor' }, av,
    h('div', null,
      h('p', { class: 'mentor-name' }, m.name, ' ', h('span', { class: 'badge fiction' }, 'Fictional mentor')),
      h('p', { class: 'readable' }, block.text)));
}

function visualHelp(ctx, done) {
  return () => {
    ctx.work.help = ctx.work.help || 'visual';
    done();
    ctx.changed();
    announce('Marked as viewed with visual help.');
  };
}

function exampleBlock(block, ctx) {
  const s = st(ctx, block);
  const status = h('span', { class: 'heard-flag', 'aria-live': 'polite' }, s.heard ? '✓ Heard' : '');
  const markHeard = () => { s.heard = true; status.textContent = '✓ Heard'; ctx.changed(); };
  const wrap = h('div', { class: ['block', block.type === 'card' ? 'card' : 'example'] });
  const btn = exampleButton({ label: block.label || 'Play', getCreation: () => block.demo, scope: block.scope || 'pattern', loops: block.loops || 2, onHeard: markHeard, key: `ex-${block.id}` });
  wrap.addEventListener('audiofail', () => { if (!wrap.querySelector('.note.warn')) wrap.append(audioProblemNote(visualHelp(ctx, markHeard))); });
  if (block.type === 'card') {
    wrap.append(
      h('p', { class: 'card-kicker' }, 'Sound Card'),
      h('h3', null, block.title.replace(/^Sound Card: /, '')),
      h('p', { class: 'readable' }, block.text),
      h('div', { class: 'row' }, btn, status),
      claimSources(block.claims));
  } else {
    wrap.append(h('div', { class: 'row' }, btn, status, block.required ? h('span', { class: 'small muted' }, '(listen to continue)') : null));
  }
  return wrap;
}

// Visual help for listening quizzes (review P4): "Show me" draws the example on a small grid,
// for players who cannot hear it (deaf or hard of hearing, or sound off). Using it records the
// step as completed with visual help, the same label the audio-failure path already uses.
const PIC_COLORS = { kick: "#ff8a3d", snare: "#ff6fae", clap: "#ffd166", hatC: "#4fd1c5", hatO: "#67b7ff", perc: "#a7e35a", bass: "#b48cff", melody: "#7fd0ff", harmony: "#7ee08a" };
const WAVE_PICTURES = {
  "dtb.lead.v1": { text: "Wave shape: smooth triangle", d: "M0 8 L7.5 1 L22.5 15 L37.5 1 L52.5 15 L60 8" },
  "dtb.square.v1": { text: "Wave shape: blocky square", d: "M0 15 L0 1 L15 1 L15 15 L30 15 L30 1 L45 1 L45 15 L60 15" },
  "dtb.pluck.v1": { text: "Wave shape: sharp saw that starts big and quickly gets small", d: "M0 8 L0 1 L15 15 L15 3 L30 13 L30 5.5 L45 10.5 L45 7 L60 9" }
};
function quizPattern(c) {
  if (!c || !Array.isArray(c.patterns) || !c.patterns.length) return null;
  return getPattern(c, c.main) || c.patterns[0];
}
function melodySound(c) {
  const p = quizPattern(c);
  if (!p || !p.events.some((e) => e.track === "melody")) return null;
  const t = (c.tracks || []).find((x) => x.id === "melody");
  return t ? t.sound : null;
}
function quizPicture(c, caption, { showWave = false } = {}) {
  const p = quizPattern(c);
  if (!p) return null;
  const total = Math.max(1, patternTicks(p));
  const beat = PPQ * 4 / p.meter.den;
  const bar = barTicks(p.meter);
  const left = 76;
  const W = 330;
  const x = (t) => left + t / total * W;
  const muted = new Set((c.tracks || []).filter((t) => t.mute).map((t) => t.id));
  const events = p.events.filter((e) => !muted.has(e.track));
  const drums = DRUM_TRACKS.filter((tr) => events.some((e) => e.track === tr));
  const pitched = events.filter((e) => PITCHED_TRACKS.includes(e.track) && typeof e.midi === "number");
  const rowH = 16;
  let y = 16;
  const parts = [];
  for (const tr of drums) {
    parts.push(pic("text", { x: 2, y: y + 11, fill: "#b9b0d9", "font-size": 10 }, TRACK_LABELS[tr]));
    for (const e of events) {
      if (e.track !== tr) continue;
      const v = Math.max(1, Math.min(127, e.vel || 100)) / 127;
      const hgt = 5 + 9 * v;
      parts.push(pic("rect", { x: x(e.on) + 0.5, y: y + (rowH - hgt) / 2, width: Math.max(3, e.gate / total * W - 1.5), height: hgt, rx: 1.5, fill: PIC_COLORS[tr], "fill-opacity": (0.35 + 0.65 * v).toFixed(2) }));
    }
    y += rowH;
  }
  if (pitched.length) {
    const lo = Math.min(...pitched.map((e) => e.midi));
    const hi = Math.max(...pitched.map((e) => e.midi));
    const semi = Math.max(3, Math.min(6, 72 / Math.max(1, hi - lo + 1)));
    const areaH = (hi - lo + 1) * semi;
    parts.push(pic("text", { x: 2, y: y + 11, fill: "#b9b0d9", "font-size": 10 }, "Notes"), pic("text", { x: 2, y: y + 23, fill: "#b9b0d9", "font-size": 9 }, "(high = top)"));
    for (const e of pitched) {
      parts.push(pic("rect", { x: x(e.on) + 0.5, y: y + (hi - e.midi) * semi, width: Math.max(3, e.gate / total * W - 1.5), height: Math.max(2.5, semi - 0.8), rx: 1, fill: PIC_COLORS[e.track] }));
    }
    y += Math.max(28, areaH) + 4;
  }
  const lines = [];
  let n = 1;
  for (let t = 0; t < total; t += beat) {
    const isBar = t % bar === 0;
    lines.push(pic("line", { x1: x(t), x2: x(t), y1: 12, y2: y, stroke: isBar ? "#8d84b5" : "#3b3360", "stroke-width": isBar ? 1.5 : 1 }));
    lines.push(pic("text", { x: x(t) + 2, y: 10, fill: "#b9b0d9", "font-size": 9 }, String(isBar ? n = 1 : ++n)));
  }
  const H = y + 4;
  const drawing = svg(`0 0 ${left + W + 4} ${H}`, [pic("rect", { x: 0, y: 0, width: left + W + 4, height: H, rx: 6, fill: "#1d1830" }), ...lines, ...parts], { class: "quiz-pic", width: left + W + 4, height: H });
  const wave = showWave ? WAVE_PICTURES[melodySound(c)] : null;
  return h(
    "figure",
    { class: "quiz-pic-wrap" },
    drawing,
    h(
      "figcaption",
      { class: "small" },
      h("strong", null, caption),
      wave ? h("span", { class: "quiz-wave" }, " ", svg("0 0 60 16", [pic("path", { d: wave.d, fill: "none", stroke: "#7fd0ff", "stroke-width": 2 })], { width: 60, height: 16 }), " ", wave.text) : null
    )
  );
}

function quizBlock(block, ctx) {
  const s = st(ctx, block);
  const wrap = h('fieldset', { class: 'block quiz', 'data-quiz': block.id });
  const feedback = h('p', { class: 'feedback', 'aria-live': 'polite' });
  function render() {
    const kids = [h('legend', null, block.prompt)];
    if (block.play) kids.push(h('div', { class: 'row' }, exampleButton({ label: 'Play', getCreation: () => block.play, loops: 2, key: `qplay-${block.id}` })));
    const shown = [block.play ? { c: block.play, caption: "The example" } : null, ...block.options.map((o) => o.demo ? { c: o.demo, caption: o.label } : null)].filter(Boolean);
    if (shown.length) {
      kids.push(h(
        "div",
        { class: "row" },
        button(s.shown ? "Hide the picture" : "Show me", () => {
          s.shown = !s.shown;
          if (s.shown) {
            ctx.work.help = ctx.work.help || "visual";
            announce("Showing a picture of the sound. This step will be marked as done with visual help.");
          }
          render();
          ctx.changed();
        }, { class: "btn small", key: `qshow-${block.id}`, "data-action": "quiz-show-me", "aria-expanded": s.shown ? "true" : "false" }),
        s.shown ? null : h("span", { class: "small muted" }, "Can’t listen right now? See it instead.")
      ));
      if (s.shown) {
        const waves = new Set(shown.map((x) => melodySound(x.c)).filter(Boolean)).size > 1;
        kids.push(h(
          "div",
          { class: "quiz-pics", "data-quiz-pictures": "" },
          h("p", { class: "small muted" }, "Each line is one beat, and the numbers count the beats in each bar. Bigger, brighter blocks are louder hits. In the notes area, higher blocks are higher notes."),
          ...shown.map((x) => quizPicture(x.c, x.caption, { showWave: waves }))
        ));
      }
    }
    const opts = h('div', { class: 'options' });
    for (const o of block.options) {
      const chosen = s.choice === o.id;
      const cls = ['option', chosen ? 'chosen' : '', chosen && s.correct ? 'correct' : '', chosen && !s.correct ? 'wrong' : ''];
      opts.append(h('div', { class: 'option-row' },
        o.demo ? exampleButton({ label: `Play ${o.label}`, getCreation: () => o.demo, loops: 2, compact: true, key: `qdemo-${block.id}-${o.id}` }) : null,
        h('button', {
          type: 'button', class: cls, 'data-answer': o.id, key: `ans-${block.id}-${o.id}`, 'aria-pressed': chosen ? 'true' : 'false',
          on: { click: () => { s.choice = o.id; s.correct = o.id === block.answer; s.tries = (s.tries || 0) + 1; render(); ctx.changed(); } },
        }, chosen ? (s.correct ? '✓ ' : '✗ ') : '', o.demo ? `Choose ${o.label}` : o.label)));
    }
    kids.push(opts, feedback);
    const active = document.activeElement;
    const key = active && wrap.contains(active) ? active.dataset.key : null;
    wrap.replaceChildren(...kids);
    if (key) { const el = wrap.querySelector(`[data-key="${CSS.escape(key)}"]`); if (el) el.focus(); }
    feedback.textContent = s.choice ? (s.correct ? `Yes! ${block.explain || ''}` : 'Not quite — listen again and try another answer.') : '';
  }
  render();
  return wrap;
}

function playNote(midis, seed) {
  const c = buildCreation({ tempo: 120, melody: midis.map((m) => [1, m, 3]) }, { seed: `note/${seed}` });
  if (midis.length > 1) { c.patterns[0].events = midis.map((m) => ({ track: 'harmony', on: 0, gate: 144, vel: 100, midi: m })); }
  try { engine.play({ id: `note-${seed}-${Date.now()}`, loop: false, build: () => buildTimeline(c, { loops: 1 }) }); } catch { /* sound unavailable */ }
}

const WHITE = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const WHITE_SEMIS = [0, 2, 4, 5, 7, 9, 11];

function keyboard({ octaves = 1, base = 60, showLetters, selected = new Set(), onKey, label }) {
  const kb = h('div', { class: 'keyboard', role: 'group', 'aria-label': label });
  for (let o = 0; o < octaves; o++) {
    WHITE.forEach((name, i) => {
      const midi = base + o * 12 + WHITE_SEMIS[i];
      const isSel = selected.has(midi);
      const letterVisible = showLetters || name === 'C';
      kb.append(h('button', {
        type: 'button', class: ['key', isSel ? 'selected' : ''], key: `key-${midi}`, 'data-note': name, 'data-midi': midi, 'data-answer': name,
        'aria-pressed': isSel ? 'true' : 'false',
        'aria-label': letterVisible ? `${name}${octaves > 1 ? o + 4 : ''}` : `White key ${o * 7 + i + 1}${o === 0 && i === 0 ? ' (C)' : ''}`,
        on: { click: () => onKey(midi, name) },
      }, h('span', { class: 'key-letter', 'aria-hidden': 'true' }, letterVisible ? name : '')));
    });
  }
  return kb;
}

function keysBlock(block, ctx) {
  const s = st(ctx, block);
  s.index = s.index || 0;
  const wrap = h('div', { class: 'block keys' });
  let showLetters = false;
  const feedback = h('p', { class: 'feedback', 'aria-live': 'polite' });
  function render(msg) {
    const done = s.index >= block.prompts.length;
    s.done = done;
    const prompt = done ? 'All seven found!' : `Tap ${block.prompts[s.index]}`;
    const active = document.activeElement;
    const key = active && wrap.contains(active) ? active.dataset.key : null;
    wrap.replaceChildren(
      h('p', { class: 'prompt', 'data-prompt': done ? '' : block.prompts[s.index] }, prompt, h('span', { class: 'small muted' }, `  (${Math.min(s.index, block.prompts.length)} of ${block.prompts.length})`)),
      keyboard({ showLetters, label: 'Keyboard, C to B', onKey: (midi, name) => {
        playNote([midi], midi);
        if (s.index >= block.prompts.length) return;
        if (name === block.prompts[s.index]) { s.index++; render(`Yes, that’s ${name}.`); ctx.changed(); }
        else render(`That’s ${name}. Try again — find ${block.prompts[s.index]}.`);
      } }),
      h('label', { class: 'inline small' }, h('input', { type: 'checkbox', checked: showLetters, key: 'show-letters', on: { change: (e) => { showLetters = e.target.checked; render(); } } }), ' Show all letters (hint)'),
      feedback);
    feedback.textContent = msg || '';
    if (key) { const el = wrap.querySelector(`[data-key="${CSS.escape(key)}"]`); if (el) el.focus(); }
  }
  render();
  return wrap;
}

function triadsBlock(block, ctx) {
  const s = st(ctx, block);
  s.built = s.built || {};
  let selected = new Set();
  let hint = false;
  const wrap = h('div', { class: 'block triads' });
  const feedback = h('p', { class: 'feedback', 'aria-live': 'polite' });
  const current = () => block.chords.find((ch) => !s.built[ch]);
  function render(msg) {
    const target = current();
    const active = document.activeElement;
    const key = active && wrap.contains(active) ? active.dataset.key : null;
    fill(wrap,
      h('ol', { class: 'targets' }, block.chords.map((ch) => h('li', { class: s.built[ch] ? 'done' : ch === target ? 'current' : '' }, `${CHORDS[ch].label} (${ch})`, s.built[ch] ? ' ✓' : ch === target ? ' ← build this' : ''))),
      target ? h('p', { class: 'prompt', 'data-prompt': target }, `Build ${CHORDS[target].label}: tap three keys.`) : h('p', { class: 'prompt' }, 'All four chords built!'),
      keyboard({ octaves: 2, showLetters: true, selected, label: 'Keyboard, two octaves', onKey: (midi) => {
        if (selected.has(midi)) selected.delete(midi); else selected.add(midi);
        playNote([midi], midi);
        const t = current();
        if (t && selected.size === 3 && recognizeChord([...selected]) === t) {
          s.built[t] = true;
          const notes = [...selected];
          selected = new Set();
          setTimeout(() => playNote(notes, `chord-${t}`), 150);
          render(`Yes! That’s ${CHORDS[t].label}.`);
          ctx.changed();
          return;
        }
        render(selected.size > 3 ? 'A triad has exactly three notes — tap one to remove it.' : '');
      } }),
      h('div', { class: 'row' },
        button('Hear my notes', () => selected.size && playNote([...selected], `sel-${[...selected].join('-')}`), { class: 'btn small', key: 'hear-sel' }),
        button('Clear', () => { selected = new Set(); render(); }, { class: 'btn small', key: 'clear-sel' }),
        target ? button(hint ? 'Hide hint' : 'Hint', () => { hint = !hint; render(); }, { class: 'btn small', key: 'hint' }) : null),
      hint && target ? h('p', { class: 'small' }, `${CHORDS[target].label} uses ${CHORDS[target].pcs.map((pc) => midiName(60 + pc).replace(/\d/, '')).join(', ')}.`) : null,
      feedback);
    feedback.textContent = msg || '';
    if (key) { const el = wrap.querySelector(`[data-key="${CSS.escape(key)}"]`); if (el) el.focus(); }
  }
  render();
  return wrap;
}

function workTransport(ctx, scopeFn) {
  return transport({
    label: 'Play your work',
    getCreation: () => ctx.work.creation,
    getPatternId: () => ctx.work.creation.main,
    scope: scopeFn,
    editStamp: () => ctx.work.stamp,
    onHeard: () => { ctx.work.heardStamp = ctx.work.stamp; ctx.work.heardScope = scopeFn ? scopeFn() : 'pattern'; ctx.changed(); },
  });
}

function softCheck(block, ctx) {
  const el = h('p', { class: 'soft-check small', 'aria-live': 'polite' });
  const update = () => {
    if (!block.check) { el.textContent = ''; return; }
    const r = runCheck(block.check, ctx.work.creation, { baseCells: ctx.work.baseCells });
    el.textContent = r.ok ? '✓ Looks good. ' + (block.listen ? 'Listen to a full loop to finish.' : '') : r.message;
    el.classList.toggle('ok', r.ok);
  };
  update();
  return { el, update };
}

function gridBlock(block, ctx) {
  const wrap = h('div', { class: 'block work grid-block' });
  wrap.addEventListener('audiofail', () => { if (!wrap.querySelector('.note.warn')) wrap.append(audioProblemNote(visualHelp(ctx, () => { ctx.work.heardStamp = ctx.work.stamp; }))); });
  const tr = workTransport(ctx);
  const lanes = block.lanes.map((l) => (typeof l === 'string' ? { track: l, kind: 'drum' } : l));
  const grid = stepGrid({ getCreation: () => ctx.work.creation, apply: ctx.doc.apply, getPatternId: () => ctx.work.creation.main, lanes, stepTicks: block.stepTicks, bassPitches: block.bassPitches, velocity: block.velocity, transportId: tr._id, chordLabel: 'Chords' });
  const sc = softCheck(block, ctx);
  const chordInfo = h('p', { class: 'small chord-info' });
  const undo = button('Undo', () => ctx.doc.undo(), { class: 'btn', key: `undo-${block.id}` });
  const heard = h('span', { class: 'heard-flag', 'aria-live': 'polite' });
  const refresh = () => {
    grid.refresh();
    sc.update();
    undo.disabled = !ctx.doc.canUndo();
    heard.textContent = ctx.work.heardStamp === ctx.work.stamp ? '✓ Heard since your last change' : '';
    if (block.showChords) {
      const p = getPattern(ctx.work.creation, ctx.work.creation.main);
      chordInfo.textContent = 'Chords: ' + Array.from({ length: p.bars }, (_, b) => `bar ${b + 1} ${barChord(p, b).name || '—'}`).join(' · ');
    }
  };
  ctx.onChange(refresh);
  add(wrap, h('div', { class: 'toolbar' }, tr, undo, heard), block.showChords ? chordInfo : null, grid, sc.el);
  refresh();
  return wrap;
}

function melodyBlock(block, ctx) {
  const wrap = h('div', { class: 'block work' });
  const tr = workTransport(ctx);
  const grid = melodyGrid({ getCreation: () => ctx.work.creation, apply: ctx.doc.apply, getPatternId: () => ctx.work.creation.main, stepTicks: EIGHTH, transportId: tr._id });
  const sc = softCheck(block, ctx);
  const undo = button('Undo', () => ctx.doc.undo(), { class: 'btn', key: `undo-${block.id}` });
  const heard = h('span', { class: 'heard-flag', 'aria-live': 'polite' });
  ctx.onChange(() => { grid.refresh(); sc.update(); undo.disabled = !ctx.doc.canUndo(); heard.textContent = ctx.work.heardStamp === ctx.work.stamp ? '✓ Heard since your last change' : ''; });
  wrap.addEventListener('audiofail', () => { if (!wrap.querySelector('.note.warn')) wrap.append(audioProblemNote(visualHelp(ctx, () => { ctx.work.heardStamp = ctx.work.stamp; }))); });
  wrap.append(h('div', { class: 'toolbar' }, tr, undo, heard), grid, sc.el);
  undo.disabled = true;
  return wrap;
}

function chordsBlock(block, ctx) {
  const wrap = h('div', { class: 'block work' });
  const tr = workTransport(ctx);
  const bars = chordBars({ getCreation: () => ctx.work.creation, apply: ctx.doc.apply, getPatternId: () => ctx.work.creation.main });
  const sc = softCheck(block, ctx);
  const undo = button('Undo', () => ctx.doc.undo(), { class: 'btn', key: `undo-${block.id}` });
  const heard = h('span', { class: 'heard-flag', 'aria-live': 'polite' });
  ctx.onChange(() => { bars.refresh(); sc.update(); undo.disabled = !ctx.doc.canUndo(); heard.textContent = ctx.work.heardStamp === ctx.work.stamp ? '✓ Heard since your last change' : ''; });
  wrap.addEventListener('audiofail', () => { if (!wrap.querySelector('.note.warn')) wrap.append(audioProblemNote(visualHelp(ctx, () => { ctx.work.heardStamp = ctx.work.stamp; }))); });
  wrap.append(h('div', { class: 'toolbar' }, tr, undo, heard), bars, sc.el);
  undo.disabled = true;
  return wrap;
}

function editorBlock(block, ctx) {
  const wrap = h('div', { class: 'block work editor-block' });
  const sc = softCheck(block, ctx);
  const ed = fullEditor({
    doc: ctx.doc,
    random: ctx.random,
    features: { parts: block.parts || ['drums', 'bass', 'melody', 'harmony'], mixer: true },
    onHeard: (scope) => { ctx.work.heardStamp = ctx.work.stamp; ctx.work.heardScope = scope; ctx.changed(); },
  });
  const heard = h('p', { class: 'heard-flag small', 'aria-live': 'polite' });
  ctx.onChange(() => {
    sc.update();
    heard.textContent = ctx.work.heardStamp === ctx.work.stamp ? (ctx.work.heardScope === 'arrangement' ? '✓ Whole arrangement heard since your last change' : '✓ Loop heard since your last change') : '';
  });
  wrap.addEventListener('audiofail', () => { if (!wrap.querySelector('.note.warn')) wrap.append(audioProblemNote(visualHelp(ctx, () => { ctx.work.heardStamp = ctx.work.stamp; ctx.work.heardScope = 'arrangement'; }))); });
  wrap.append(ed, sc.el, heard);
  return wrap;
}

function echoBlock(block, ctx) {
  const s = st(ctx, block);
  if (!s.creation) s.creation = buildCreation({ tempo: block.tempo || 90, lanes: { hatC: [1, 5, 9, 13] }, levels: { hatC: 0.25 } }, { random: ctx.random, existingNames: [] });
  const target = buildCreation({ tempo: block.tempo || 90, melody: block.target, lanes: { hatC: [1, 5, 9, 13] }, levels: { hatC: 0.25 } }, { seed: `echo/${block.id}` });
  let hint = null;
  const doc = createDoc({ get: () => s.creation, set: (c) => { s.creation = c; s.stamp = (s.stamp || 0) + 1; hint = null; } });
  const wrap = h('div', { class: 'block echo' });
  const tr = transport({ label: `${block.label}: play mine`, getCreation: () => s.creation, getPatternId: () => s.creation.main, editStamp: doc.stamp });
  const grid = melodyGrid({ getCreation: () => s.creation, apply: doc.apply, getPatternId: () => s.creation.main, stepTicks: EIGHTH, transportId: tr._id, hint: () => hint, label: block.label });
  const fb = h('p', { class: 'feedback', 'aria-live': 'polite' });
  const targetCells = stepsToCells(block.target.map((x) => x[0]), block.target.map((x) => x[1]));
  const update = () => {
    const cmp = compareCells(targetCells, laneCells(getPattern(s.creation, s.creation.main), 'melody', EIGHTH, { pitched: true }));
    s.exact = cmp.exact;
    fb.textContent = feedbackText(cmp, { pitched: true });
    fb.classList.toggle('ok', cmp.exact);
    grid.refresh();
    ctx.changed();
  };
  doc.onChange(update);
  const hintBtn = button('Hint (free)', () => {
    const hnt = hintFor(targetCells, laneCells(getPattern(s.creation, s.creation.main), 'melody', EIGHTH, { pitched: true }));
    if (!hnt) return;
    const [stepStr, midiStr] = hnt.cell.split(':');
    hint = { step: Number(stepStr), midi: Number(midiStr) };
    fb.textContent = hnt.kind === 'missing' ? `Hint: a note is missing at step ${stepStr} (${midiName(Number(midiStr))}). It’s highlighted.` : `Hint: the highlighted note at step ${stepStr} isn’t in the phrase.`;
    grid.refresh();
  }, { class: 'btn small', key: `hint-${block.id}` });
  wrap.append(
    h('h3', null, block.label),
    h('div', { class: 'toolbar' }, exampleButton({ label: `Hear ${block.label}`, getCreation: () => target, loops: 2, key: `target-${block.id}` }), tr, hintBtn,
      button('Undo', () => doc.undo(), { class: 'btn small', key: `undo-${block.id}` })),
    grid, fb);
  update();
  return wrap;
}

function keepBlock(block, ctx) {
  const s = st(ctx, block);
  const wrap = h('div', { class: 'block keep' });
  function render() {
    const src = keepSource(block, ctx.work);
    const r = runCheck(block.check, src);
    const d = src ? describeCreation(src) : null;
    fill(wrap,
      h('h3', null, 'Keep it'),
      d ? h('p', { class: 'small' }, `${d.bars} bar${d.bars === 1 ? '' : 's'}${d.sections ? ` in ${d.sections} section${d.sections === 1 ? '' : 's'}` : ''}; parts: ${d.tracks.length ? d.tracks.join(', ') : 'none yet'}.`) : null,
      r.ok ? null : h('p', { class: 'note warn small' }, r.message),
      h('button', {
        type: 'button', class: ['btn', s.keep ? 'active' : 'primary'], key: `keep-${block.id}`, 'aria-pressed': s.keep ? 'true' : 'false', 'data-action': 'keep',
        on: { click: () => { s.keep = !s.keep; render(); ctx.changed(); } },
      }, s.keep ? `✓ ${block.label}` : block.label),
      h('p', { class: 'small muted' }, s.keep
        ? (ctx.replay ? 'It will replace your earlier kept version only if you choose Keep New at the end of this replay.' : 'It goes into your library when you finish this step. The save status at the top tells you when it is stored on this device.')
        : 'Tap to keep it. It gets a generated name.'));
  }
  ctx.onChange(render);
  render();
  return wrap;
}

function noteBlock(block) {
  return h('p', { class: 'block note' }, block.text);
}

export function renderBlock(block, ctx) {
  switch (block.type) {
    case 'text': return textBlock(block);
    case 'mentor': return mentorBlock(block);
    case 'card':
    case 'example': return exampleBlock(block, ctx);
    case 'quiz': return quizBlock(block, ctx);
    case 'keys': return keysBlock(block, ctx);
    case 'triads': return triadsBlock(block, ctx);
    case 'grid': return gridBlock(block, ctx);
    case 'melody': return melodyBlock(block, ctx);
    case 'chords': return chordsBlock(block, ctx);
    case 'arrange':
    case 'editor':
    case 'song': return editorBlock(block, ctx);
    case 'echo': return echoBlock(block, ctx);
    case 'groove': return grooveBlock(block, ctx, st(ctx, block));
    case 'deck': return deckBlock(block, ctx, st(ctx, block));
    case 'kicklab': return kicklabBlock(block, ctx, st(ctx, block));
    case 'soundcheck': return soundcheckBlock(block, ctx, st(ctx, block));
    case 'perform': return performBlock(block, ctx, st(ctx, block));
    case 'keep': return keepBlock(block, ctx);
    case 'note': return noteBlock(block);
    case 'bow': return bowBlock(block, ctx);
    default: return h('p', null, `Unknown block ${block.type}`);
  }
}

// Text for read-aloud.
export function blockSpeech(block) {
  if (block.type === 'text') return block.claim ? CLAIMS[block.claim].text : block.text;
  if (block.type === 'mentor') return `${MENTORS[block.mentor].name}, a fictional mentor, says: ${block.text}`;
  if (block.type === 'card') return `Sound card. ${block.title}. ${block.text}`;
  if (block.type === 'quiz') return `Question: ${block.prompt} Options: ${block.options.map((o) => o.label).join(', ')}.`;
  if (block.type === 'note') return block.text;
  return '';
}

export { renderName };
