// Kick lab, soundcheck, performance and the final bow.
import { h, button, announce } from './dom.js';
import { exampleButton, newSourceId } from './player.js';
import { fullEditor } from './editor.js';
import { createDoc } from './widgets.js';
import { buildCreation } from '../core/build.js';
import { setTrack, clone, getPattern } from '../core/model.js';
import { songShape, layerCheck } from '../core/checks.js';
import { buildTimeline } from '../core/timeline.js';
import { renderName } from '../core/names.js';
import { ROLE_LABELS } from '../core/constants.js';
import { engine } from '../audio/engine.js';
import { track } from './scope.js';
import { cancelSpeech } from './speech.js';
import { LESSONS } from '../content/curriculum.js';
import { lessonProgress, stopStatus, campaignComplete } from '../core/progress.js';
import { getStepRecord } from '../core/workspace.js';
import { stage } from './stage.js';

// ---- kick lab -----------------------------------------------------------------------

export function kicklabBlock(block, ctx, s) {
  s.short = s.short || { decay: 0.35, heard: false };
  s.long = s.long || { decay: 0.35, heard: false };
  const wrap = h('div', { class: 'block kicklab' });
  let chosen = null; // which kick the song uses
  const useKick = (k) => ctx.doc.apply((c) => setTrack(c, 'kick', { params: { decay: s[k].decay } }));
  const slot = (key, title, need) => {
    const o = s[key];
    const box = h('div', { class: 'kick-slot', 'data-slot': key });
    function render() {
      const okDecay = key === 'short' ? o.decay <= 0.2 : o.decay >= 0.6;
      const value = h('span', { class: 'value' }, `${o.decay.toFixed(2)} s`);
      let captured = null;
      box.replaceChildren(
        h('h3', null, title),
        h('label', { class: 'slider' }, h('span', null, 'Kick length '), value,
          h('input', { type: 'range', min: '0.08', max: '1.5', step: '0.01', value: String(o.decay), key: `${key}-decay`, 'data-slider': key,
            'aria-valuetext': `${o.decay.toFixed(2)} seconds`,
            on: { input: (e) => { o.decay = Number(e.target.value); o.heard = false; value.textContent = `${o.decay.toFixed(2)} s`; status.textContent = statusText(); ctx.changed(); },
              change: () => { if (chosen === key) useKick(key); } } })), // the song follows the kick it uses
        exampleButton({ label: 'Hear this kick', key: `${key}-hear`, loops: 1,
          getCreation: () => { captured = o.decay; return buildCreation({ tempo: 96, lanes: { kick: [1, 5, 9, 13] }, params: { kick: { decay: o.decay } } }, { seed: `kick/${o.decay}` }); },
          onHeard: () => { if (captured === o.decay) { o.heard = true; status.textContent = statusText(); ctx.changed(); } } }),
        status);
      status.textContent = statusText();
      function statusText() {
        const okNow = key === 'short' ? o.decay <= 0.2 : o.decay >= 0.6;
        if (!okNow) return `Needs ${need}.`;
        return o.heard ? `✓ ${title} heard (${o.decay.toFixed(2)} s).` : 'Now listen to it.';
      }
      void okDecay;
    }
    const status = h('p', { class: 'small', 'aria-live': 'polite' });
    render();
    return box;
  };
  const choice = h('fieldset', { class: 'kick-choice' }, h('legend', null, 'Which kick goes into your studio song?'),
    ...['short', 'long'].map((k) => h('label', { class: 'radio' },
      h('input', { type: 'radio', name: 'kickchoice', value: k, key: `choice-${k}`, checked: chosen === k, on: { change: () => { chosen = k; useKick(k); announce(`The ${k} kick will be used in your song.`); } } }),
      ` The ${k} kick`)));
  wrap.append(h('div', { class: 'kick-slots' }, slot('short', 'Short kick', 'a length of 0.20 seconds or less'), slot('long', 'Long kick', 'a length of 0.60 seconds or more')), choice);
  return wrap;
}

// ---- soundcheck -----------------------------------------------------------------------

export function soundcheckBlock(block, ctx, s) {
  const wrap = h('div', { class: 'block soundcheck' });
  const ws = ctx.ws();
  const studioRec = getStepRecord(ws, 'studio/soundtrack');
  const candidates = ws.creations.slice().reverse();
  if (!s.creation) {
    const first = (studioRec && candidates.find((c) => c.id === studioRec.creation)) || candidates.find((c) => c.sections.length) || null;
    if (first) { s.sourceId = first.id; s.creation = clone(first); }
  }
  const listEl = h('ul', { class: 'checklist', 'aria-live': 'polite' });
  const edWrap = h('div');
  function renderChecklist() {
    if (!s.creation) { listEl.replaceChildren(h('li', null, 'Choose a song first.')); return; }
    const shape = songShape(s.creation);
    const layers = layerCheck(s.creation, ['drums', 'bass', 'melody', 'harmony']);
    listEl.replaceChildren(...[...shape.items, ...layers].map((it) => h('li', { class: it.ok ? 'ok' : 'todo', 'data-check': it.id }, it.ok ? '✓ ' : '✗ ', it.text)));
  }
  function mountEditor() {
    if (!s.creation) { edWrap.replaceChildren(); return; }
    const doc = createDoc({ get: () => s.creation, set: (c) => { s.creation = c; } });
    doc.onChange(() => { renderChecklist(); ctx.changed(); });
    edWrap.replaceChildren(h('details', { class: 'fix', open: !songShape(s.creation).ok || layerCheck(s.creation, ['drums', 'bass', 'melody', 'harmony']).some((l) => !l.ok) },
      h('summary', null, 'Fix it here'), h('p', { class: 'small muted' }, 'Changes made here are saved to this song when you continue.'),
      fullEditor({ doc, random: ctx.random })));
  }
  const select = h('select', { key: 'sc-select', 'data-action': 'choose-song', on: { change: (e) => {
    const c = ctx.ws().creations.find((x) => x.id === e.target.value);
    if (c) { s.sourceId = c.id; s.creation = clone(c); renderChecklist(); mountEditor(); ctx.changed(); }
  } } },
  h('option', { value: '' }, candidates.length ? 'Choose a song…' : 'No creations yet'),
  ...candidates.map((c) => h('option', { value: c.id, selected: c.id === s.sourceId }, `${renderName(c.name)}${studioRec && studioRec.creation === c.id ? ' (your studio song)' : ''}`)));
  wrap.append(...[h('label', { class: 'block-label' }, 'Song: ', select), h('h3', null, 'Checklist'), listEl,
    s.creation ? exampleButton({ label: 'Play the whole song', getCreation: () => s.creation, scope: 'arrangement', loops: 1, key: 'sc-play' }) : null, edWrap].filter(Boolean));
  renderChecklist();
  mountEditor();
  return wrap;
}

// ---- performance ----------------------------------------------------------------------

export function performBlock(block, ctx, s) {
  const wrap = h('div', { class: 'block perform' });
  const song = ctx.work.creation;
  if (!song || !song.sections.length) {
    wrap.append(h('p', { class: 'note warn' }, 'No song is ready yet. Go back to the soundcheck step first.'));
    return wrap;
  }
  const sections = song.sections;
  const id = newSourceId('show');
  let plan = [];
  let cued = false;
  let mode = null;
  let visualTimer = null;
  let visualIndex = -1;
  const now = h('p', { class: 'now-playing', 'aria-live': 'polite' });
  const setlist = h('ol', { class: 'setlist' });
  const fb = h('p', { class: 'feedback', 'aria-live': 'polite' });
  const sectionTL = (i) => buildTimeline({ ...song, sections: [sections[i]] }, { scope: 'arrangement' });

  const source = {
    id,
    loop: true,
    build(cycle) {
      if (cycle === 0) { plan = [0]; return sectionTL(0); }
      const prev = plan[cycle - 1];
      let next = prev;
      if ((cued || mode === 'auto') && prev < sections.length - 1) { next = prev + 1; cued = false; }
      else if (prev === sections.length - 1) next = -1; // the show is over
      plan[cycle] = next;
      return next === -1 ? { ...sectionTL(prev), events: [] } : sectionTL(next);
    },
  };

  function finish(m) {
    s.done = true;
    s.mode = m;
    if (m === 'auto') ctx.work.help = 'auto-performance';
    if (m === 'visual') ctx.work.help = 'visual';
    fb.textContent = m === 'live' ? 'What a show! The crowd goes wild.' : m === 'auto' ? 'Show complete (assisted performance).' : 'Run-through complete (visual, no sound).';
    announce(fb.textContent);
    ctx.changed();
    render();
  }

  function render(current = -1) {
    setlist.replaceChildren(...sections.map((sec, i) => h('li', { class: [i === current ? 'live' : '', (i < current || (current < 0 && s.done)) ? 'done' : ''] },
      `${ROLE_LABELS[sec.role]} — pattern ×${sec.repeats}`)));
    if (current >= 0) {
      const next = sections[current + 1];
      now.textContent = `Now: ${ROLE_LABELS[sections[current].role]} (section ${current + 1} of ${sections.length}).${next ? ` Next: ${ROLE_LABELS[next.role]}${cued ? ' — cued.' : '.'}` : ' This is the last section.'}`;
    } else now.textContent = s.done ? `Performed (${s.mode === 'live' ? 'live' : s.mode === 'auto' ? 'assisted performance' : 'visual run-through'}).` : 'Ready when you are.';
    cueBtn.disabled = !(mode === 'live' && engine.isPlaying(id));
  }

  async function startAudio(m) {
    cancelSpeech();
    stopVisual();
    mode = m;
    cued = false;
    try {
      const ok = await engine.play(source);
      if (!ok) fb.textContent = 'Sound could not start. Try again, or use the visual run-through.';
    } catch { fb.textContent = 'Sound is not available here. The visual run-through still counts.'; }
    render(0);
  }
  function stopVisual() { if (visualTimer) clearInterval(visualTimer); visualTimer = null; }

  const liveBtn = button('Perform it live', () => startAudio('live'), { class: 'btn primary', key: 'perf-live', 'data-action': 'perform-live' });
  const cueBtn = button('Launch next section', () => { cued = true; render(plan[engine.cycle] ?? 0); fb.textContent = 'Cued — it starts when this section ends.'; }, { class: 'btn', key: 'perf-cue', 'data-action': 'perform-cue' });
  const autoBtn = button('Assisted performance (sections advance by themselves)', () => startAudio('auto'), { class: 'btn', key: 'perf-auto', 'data-action': 'perform-auto' });
  const visBtn = button('Visual run-through (no sound)', () => {
    engine.stop();
    stopVisual();
    mode = 'visual';
    visualIndex = 0;
    render(0);
    visualTimer = setInterval(() => {
      visualIndex++;
      if (visualIndex >= sections.length) { stopVisual(); finish('visual'); return; }
      render(visualIndex);
    }, 1200);
  }, { class: 'btn', key: 'perf-visual', 'data-action': 'perform-visual' });
  const stopBtn = button('Stop', () => { engine.stop(); stopVisual(); mode = null; render(); }, { class: 'btn small', key: 'perf-stop' });

  track(engine.on((eng, ev) => {
    if (ev && ev.id === id && ev.cycle !== undefined) {
      const cur = plan[ev.cycle];
      if (cur === -1) { engine.stop(); finish(mode === 'auto' ? 'auto' : 'live'); return; }
      render(cur);
    }
    if (ev && ev.stopped) render();
  }));
  track(stopVisual);

  const showStage = stage();
  wrap.append(showStage, h('div', { class: 'toolbar wrap' }, liveBtn, cueBtn, autoBtn, visBtn, stopBtn), now, setlist, fb,
    h('p', { class: 'small muted' }, `Performing “${renderName(song.name)}”. Assisted and visual performances are labelled honestly in your progress; they never cost you anything.`));
  render();
  return wrap;
}

// ---- bow --------------------------------------------------------------------------------

export function bowBlock(block, ctx) {
  const ws = ctx.ws();
  const lessons = LESSONS.map((l) => {
    const p = lessonProgress(ws, l.id);
    return h('li', null, `${l.title}: ${p.done} of ${p.total} steps${p.complete ? ' ✓' : ''}`);
  });
  const stopLine = (id, title) => {
    const st = stopStatus(ws, id);
    const ph = Object.values(st.phases).filter(Boolean).length;
    const stars = Object.values(st.stars).filter(Boolean).length;
    return h('li', null, `${title}: ${ph} of 4 phases, ${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}`);
  };
  const helped = ws.progress.steps.filter((r) => r.assisted);
  const done = campaignComplete({ ...ws, progress: { ...ws.progress, steps: [...ws.progress.steps.filter((r) => r.ref !== 'festival/bow'), { ref: 'festival/bow', done: true, assisted: false }] } });
  return h('div', { class: 'block bow' },
    h('p', { class: 'big' }, done ? 'Take a bow! You’ve finished the Drop the Beat campaign.' : 'Take a bow!'),
    h('h3', null, 'Lessons'), h('ul', null, lessons),
    h('h3', null, 'Historical stops'), h('ul', null, stopLine('bronx', 'Bronx, 1973'), stopLine('havana', 'Havana: clave'), stopLine('chicago', 'Chicago house')),
    helped.length ? h('p', { class: 'small' }, `${helped.length} step${helped.length === 1 ? ' was' : 's were'} completed with help (timing help, assisted performance or visual help). That’s labelled, not penalised.`) : null,
    h('p', null, 'Free Create is always open: make beats and songs, remix, export WAVs.'),
    h('a', { class: 'btn', href: '#/create' }, 'Go to Free Create'));
}

export { getPattern };
