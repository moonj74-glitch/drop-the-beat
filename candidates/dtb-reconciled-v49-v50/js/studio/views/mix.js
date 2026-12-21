// Client missions (#/missions, #/mission/<id>) and Golden Ears (#/ears, #/ears/<kind>).
// The mix being worked on lives only in memory; only finished missions and ear-training
// results are saved (ws.ext.mix = { done: [ids], ears: { kind: { best, step } } }).
import { h, button, announce, toast, fill } from '../../ui/dom.js';
import { app, update } from '../../ui/app.js';
import { exampleButton, transport, audioProblemNote } from '../../ui/player.js';
import { createDoc } from '../../ui/widgets.js';
import { getPattern, getTrack, setTrack } from '../../core/model.js';
import { resolveParams, SOUNDS } from '../../core/sounds.js';
import { TRACK_LABELS } from '../../core/constants.js';
import { MISSIONS, missionById, roughMix, judgeMix, cleanDone } from '../missions.js';
import { EAR_KINDS, kindById, makeQuestion, cleanEars, afterRun, RUN_LENGTH } from '../ears.js';
import { knobsSays } from './home.js';

const mixExt = (ws) => (ws.ext && ws.ext.mix && typeof ws.ext.mix === 'object' && !Array.isArray(ws.ext.mix) ? ws.ext.mix : {});
const withMix = (ws, patch) => ({ ...ws, ext: { ...(ws.ext || {}), mix: { ...mixExt(ws), ...patch } } });
const doneOf = (ws) => cleanDone(mixExt(ws).done);

export function missionsView(main) {
  const done = new Set(doneOf(app.ws));
  main.append(h('article', { class: 'missions' },
    h('h1', { tabindex: '-1' }, 'Client missions'),
    knobsSays('BEEP. Artists bring me rough mixes with a note. Fix the mix on the desk, then check it. I only score what can be measured, and I show you the numbers. How it sounds beyond that is your call.'),
    h('p', { class: 'progress-line', 'data-missions-done': String(done.size) }, `Studio reputation: ${done.size} of ${MISSIONS.length} clients happy.`),
    h('ol', { class: 'session-grid' }, MISSIONS.map((m) => h('li', { class: ['session-card', done.has(m.id) ? 'done' : ''], 'data-mission': m.id },
      h('h2', null, h('a', { href: `#/mission/${m.id}` }, m.artist), done.has(m.id) ? h('span', { class: 'done-mark' }, ' ✓ Happy') : h('span', { class: 'todo-mark muted' }, ' Waiting')),
      h('p', { class: 'small muted' }, `Fictional ${m.role}`),
      h('p', null, `“${m.note}”`)))),
    h('p', { class: 'small muted' }, 'Missions use their own short loop and never change your songs or beats.'),
    h('p', null, h('a', { class: 'btn', href: '#/ears' }, 'Train your ears: Golden Ears'))));
}

export function missionView(id, main) {
  const m = missionById(id); // the router has checked it exists
  const rough = roughMix(m);
  let mine = rough;
  let stamp = 0;
  const doc = createDoc({ get: () => mine, set: (c) => { mine = c; stamp++; } });
  const used = [...new Set(getPattern(rough, rough.main).events.map((e) => e.track))];
  const strips = h('div', { class: 'strips mission-strips', 'data-mission-strips': '' });
  // both are read out by announce(), once
  const results = h('ul', { class: 'mix-results', 'data-mix-results': '' });
  const verdict = h('p', { class: 'stars', 'data-mix-verdict': '' });

  const slider = (label, attrs, onSet) => h('label', { class: 'slider' }, h('span', { class: 'small' }, label),
    h('input', { type: 'range', ...attrs, on: { change: (e) => onSet(Number(e.target.value)) } }));
  function renderStrips() {
    const focused = document.activeElement && strips.contains(document.activeElement) ? document.activeElement.dataset.ctl : null;
    fill(strips, ...used.map((tid) => {
      const t = getTrack(mine, tid);
      const name = TRACK_LABELS[tid];
      const pan = Math.round(t.pan * 100);
      const panTxt = pan === 0 ? 'center' : `${Math.abs(pan)}% ${pan < 0 ? 'left' : 'right'}`;
      const kickLen = tid === 'kick' && SOUNDS[t.sound].params.decay ? resolveParams(t.sound, t.params).decay : null;
      return h('div', { class: ['strip', `lane-${tid}`, t.mute ? 'muted' : ''], 'data-strip': tid },
        h('span', { class: 'strip-name' }, name),
        slider(`Level ${Math.round(t.level * 100)}`, { min: '0', max: '100', step: '1', value: String(Math.round(t.level * 100)), 'data-ctl': `level-${tid}`, 'data-level': tid, 'aria-label': `${name} level`, 'aria-valuetext': `${Math.round(t.level * 100)} percent` },
          (v) => doc.apply((x) => setTrack(x, tid, { level: v / 100 }))),
        slider(`Pan ${panTxt}`, { min: '-100', max: '100', step: '5', value: String(pan), 'data-ctl': `pan-${tid}`, 'data-pan': tid, 'aria-label': `${name} pan`, 'aria-valuetext': panTxt },
          (v) => doc.apply((x) => setTrack(x, tid, { pan: v / 100 }))),
        kickLen !== null ? slider(`Length ${kickLen.toFixed(2)} s`, { min: '0.08', max: '1.5', step: '0.01', value: String(kickLen), 'data-ctl': 'kick-length', 'data-kick-length': '', 'aria-label': 'Kick length in seconds', 'aria-valuetext': `${kickLen.toFixed(2)} seconds` },
          (v) => doc.apply((x) => setTrack(x, 'kick', { params: { decay: v } }))) : null,
        h('button', { type: 'button', class: ['chip', t.mute ? 'active' : ''], 'aria-pressed': t.mute ? 'true' : 'false', 'data-ctl': `mute-${tid}`, 'data-mute': tid, 'aria-label': `Mute ${name}`,
          on: { click: () => doc.apply((x) => setTrack(x, tid, { mute: !t.mute })) } }, t.mute ? 'Muted' : 'Mute'));
    }));
    if (focused) { const el = strips.querySelector(`[data-ctl="${focused}"]`); if (el) el.focus(); } // keyboard users keep their place
  }
  doc.onChange(() => { renderStrips(); fill(results); verdict.textContent = ''; });

  function check() {
    const j = judgeMix(m, mine);
    fill(results, ...j.results.map((r) => h('li', { class: r.ok ? 'ok' : 'warn', 'data-ok': r.ok ? 'yes' : 'no' }, `${r.ok ? '✓' : '✗'} ${r.text}`)));
    verdict.textContent = j.pass ? `${m.artist}: “${m.react}”` : `Not there yet. ${m.tip}`;
    verdict.dataset.pass = j.pass ? 'yes' : 'no';
    if (j.pass && !doneOf(app.ws).includes(m.id)) {
      update((ws) => withMix(ws, { done: [...doneOf(ws), m.id] }));
      toast(`★ ${m.artist} is happy with the mix`);
    }
    announce(`${j.pass ? 'Mix passes.' : 'Mix does not pass yet.'} ${j.results.map((r) => r.text).join(' ')} ${verdict.textContent}`);
  }

  const tr = transport({ label: 'Play my mix', getCreation: () => mine, getPatternId: () => mine.main, editStamp: () => stamp });
  const wrap = h('article', { class: 'mission' });
  wrap.addEventListener('audiofail', () => { if (!wrap.querySelector('[data-nosound]')) verdict.before(h('div', { 'data-nosound': '' }, audioProblemNote(null))); });
  const done = doneOf(app.ws).includes(m.id);
  wrap.append(
    h('nav', { class: 'crumbs', 'aria-label': 'Breadcrumb' }, h('a', { href: '#/missions' }, 'Client missions'), ` › ${m.artist}`),
    h('h1', { tabindex: '-1' }, `Mission: ${m.artist}`),
    h('blockquote', { class: 'client-note', 'data-client-note': '' }, h('p', null, `“${m.note}”`), h('p', { class: 'small muted' }, `${m.artist}, a fictional ${m.role}`)),
    h('p', { class: 'small muted' }, done ? '✓ You already fixed this one. Mix it again any time.' : 'Fix it with the faders, then press Check the mix.'),
    h('div', { class: 'toolbar' }, exampleButton({ label: 'Hear the rough mix', getCreation: () => rough, loops: 2, key: `rough-${m.id}` }), h('span', { class: 'small' }, 'Yours:'), tr),
    h('section', { class: 'panel mixer-panel', 'aria-labelledby': 'mmx-h' }, h('h2', { id: 'mmx-h' }, 'Mixing desk'), strips),
    h('div', { class: 'toolbar' },
      button('Check the mix', check, { class: 'btn primary', 'data-action': 'mix-check' }),
      button('↶ Undo', () => doc.undo(), { class: 'btn' }),
      button('Back to the rough mix', () => doc.apply(() => rough), { class: 'btn', 'data-action': 'mix-reset' })),
    results, verdict,
    h('p', null, h('a', { class: 'btn', href: '#/missions' }, 'All missions')));
  main.append(wrap);
  renderStrips();
}

export function earsView(main) {
  const ears = cleanEars(mixExt(app.ws).ears);
  main.append(h('article', { class: 'ears' },
    h('h1', { tabindex: '-1' }, 'Golden Ears'),
    knobsSays('BEEP. Engineers train their ears like players train their hands. Five quick questions a run. Do well and the next run gets harder; miss a lot and it gets easier. Keep the volume comfortable.'),
    h('ol', { class: 'session-grid' }, EAR_KINDS.map((k) => {
      const r = ears[k.id];
      return h('li', { class: 'session-card', 'data-ears-kind': k.id },
        h('h2', null, h('a', { href: `#/ears/${k.id}` }, k.title)),
        h('p', null, k.how),
        h('p', { class: 'small muted', 'data-ears-best': k.id }, r ? `Best: ${r.best} of ${RUN_LENGTH}. Level ${r.step + 1} of ${k.steps.length} (${k.steps[r.step]} ${k.unit}).` : `Not tried yet. Starts at ${k.steps[0]} ${k.unit}.`));
    })),
    h('p', null, h('a', { class: 'btn', href: '#/missions' }, 'Client missions'))));
}

export function earsRunView(kindId, main) {
  const k = kindById(kindId);
  const step = (cleanEars(mixExt(app.ws).ears)[k.id] || { step: 0 }).step;
  let n = 0;
  let score = 0;
  const body = h('div', { 'data-ears-run': k.id });
  const wrap = h('article', { class: 'ears' },
    h('nav', { class: 'crumbs', 'aria-label': 'Breadcrumb' }, h('a', { href: '#/ears' }, 'Golden Ears'), ` › ${k.title}`),
    h('h1', { tabindex: '-1' }, `Golden Ears: ${k.title}`),
    h('p', { class: 'lede' }, `${k.how} Level ${step + 1} of ${k.steps.length}: ${k.steps[step]} ${k.unit}.`),
    body);
  wrap.addEventListener('audiofail', () => { if (!wrap.querySelector('[data-nosound]')) body.before(h('div', { 'data-nosound': '' }, audioProblemNote(null), h('p', { class: 'small' }, 'Golden Ears needs sound, so answers open once the clips play.'))); });

  function ask() {
    const q = makeQuestion(k.id, step, Math.random, n);
    const heard = new Set();
    let answered = false; // one answer per question, even after listening again
    const feedback = h('p', { class: 'stars', 'data-ears-feedback': '' }); // read out by announce(), once
    const choices = q.choices.map(([id, label]) => button(label, () => answer(id), { class: 'btn', 'data-answer': id, disabled: true }));
    const gate = h('p', { class: 'small muted', 'data-ears-heard': 'no' }, q.clips.length > 1 ? `Hear ${q.clips.map(([l]) => l).join(' and ')} to the end, then answer.` : 'Hear it to the end, then answer.');
    const clips = q.clips.map(([label, c], i) => exampleButton({ label: `Hear ${label}`, getCreation: () => c, loops: 1, key: `ears-${n}-${i}`,
      onHeard: () => { heard.add(i); if (heard.size === q.clips.length && !answered) { choices.forEach((b) => { b.disabled = false; }); gate.dataset.earsHeard = 'yes'; gate.textContent = 'Now answer. You can listen again first.'; } } }));
    function answer(id) {
      if (answered) return;
      answered = true;
      const right = id === q.answer;
      if (right) score++;
      choices.forEach((b) => { b.disabled = true; });
      feedback.textContent = `${right ? '✓ Right!' : '✗ Not quite.'} ${q.why}`;
      feedback.dataset.right = right ? 'yes' : 'no';
      announce(feedback.textContent);
      n++;
      const next = n < RUN_LENGTH ? button('Next question', ask, { class: 'btn primary', 'data-action': 'ears-next' }) : finishBtn();
      body.append(next);
      next.focus(); // the answer button just clicked is now disabled
    }
    const qLine = h('p', { 'data-ears-q': String(n + 1), tabindex: '-1' }, `Question ${n + 1} of ${RUN_LENGTH}`);
    fill(body, qLine, h('div', { class: 'toolbar' }, ...clips), gate,
      h('div', { class: 'row', role: 'group', 'aria-label': 'Your answer' }, ...choices), feedback);
    if (n > 0) qLine.focus(); // keyboard users keep their place between questions
  }
  const finishBtn = () => button('See my score', finish, { class: 'btn primary', 'data-action': 'ears-finish' });
  function finish() {
    update((ws) => withMix(ws, { ears: afterRun(mixExt(ws).ears, k.id, score) }));
    const next = cleanEars(mixExt(app.ws).ears)[k.id].step;
    const msg = `${score} of ${RUN_LENGTH} right.${next > step ? ' Next run is harder.' : next < step ? ' Next run is a little easier.' : ''}`;
    const scoreLine = h('p', { class: 'stars', 'data-ears-score': String(score), tabindex: '-1' }, msg);
    fill(body, scoreLine,
      h('div', { class: 'toolbar' }, h('a', { class: 'btn primary', href: `#/ears/${k.id}?again=${Date.now()}` }, 'Another run'), h('a', { class: 'btn', href: '#/ears' }, 'All Golden Ears')));
    scoreLine.focus();
    announce(msg);
  }
  main.append(wrap);
  ask();
}
