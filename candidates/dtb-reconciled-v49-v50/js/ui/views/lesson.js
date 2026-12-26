// Lesson runner, lesson overviews and stop pages.
import { h, button, announce } from '../dom.js';
import { app, update } from '../app.js';
import { renderBlock, blockSpeech } from '../blocks.js';
import { createDoc } from '../widgets.js';
import { openDialog } from '../dialogs.js';
import { speak, cancelSpeech, speechSupported, isSpeaking, onSpeechChange } from '../speech.js';
import { track } from '../scope.js';
import { stepDef, MENTORS } from '../../content/lessons.js';
import { lessonOf, LESSONS } from '../../content/curriculum.js';
import { evaluateStep, newWork } from '../../core/gates.js';
import { applyCompletion } from '../../core/completion.js';
import { canEnterStep, nextStepRef, stepIndex, lessonLock, lessonProgress, furthestStep, stopStatus, chicagoUnlocked } from '../../core/progress.js';
import { getDraft, putDraft, isStepDone, getStepRecord } from '../../core/workspace.js';
import { clone, allNamesSafe } from './util.js';
import { defaultRandom } from '../../core/ids.js';
import { engine } from '../../audio/engine.js';
import { icon } from '../art.js';
import { toast } from '../dom.js';

function initWork(step, replay) {
  let creation = null;
  if (step.work) {
    const ctx = { random: defaultRandom, names: allNamesSafe() };
    if (step.work.from === 'draft') {
      const d = getDraft(app.ws, step.lesson);
      creation = d ? clone(d) : step.work.start ? step.work.start(ctx) : null;
    } else creation = step.work.start(ctx);
  }
  return newWork(creation);
}

export function runStep(ref, main, { onDone } = {}) {
  const step = stepDef(ref);
  const isStop = ref.startsWith('stop/');
  const replay = isStop ? stopStatus(app.ws, step.stopId).phases.keep : isStepDone(app.ws, ref);
  const work = initWork(step, replay);
  const subs = new Set();
  const ctx = {
    step, work, replay, random: defaultRandom,
    ws: () => app.ws,
    settings: () => app.ws.settings,
    changed() { for (const fn of subs) { try { fn(); } catch (e) { console.error(e); } } },
    onChange(fn) { subs.add(fn); },
  };
  const autosaveDraft = !replay && step.work && step.work.from === 'draft' && !isStop;
  ctx.doc = createDoc({
    get: () => work.creation,
    set: (c) => {
      work.creation = c;
      work.stamp++;
      if (autosaveDraft) update((ws) => putDraft(ws, step.lesson, c));
    },
  });
  ctx.doc.onChange(() => ctx.changed());

  const lesson = isStop ? null : lessonOf(step.lesson);
  const idx = isStop ? 0 : stepIndex(ref);
  const gateMsg = h('div', { class: 'gate-message', role: 'alert', tabindex: '-1', hidden: true });
  const blocksEl = h('div', { class: 'blocks' });
  const blockEls = new Map();
  for (const block of step.blocks) {
    const el = renderBlock(block, ctx);
    el.dataset.blockId = block.id;
    blockEls.set(block.id, el);
    blocksEl.append(el);
  }

  const speakBtn = speechSupported() ? button('Read aloud', () => {
    if (isSpeaking()) { cancelSpeech(); return; }
    engine.stop();
    speak([step.title, ...step.blocks.map(blockSpeech).filter(Boolean)], { rate: app.ws.settings.readRate });
  }, { class: 'btn small', key: 'speak', 'data-action': 'read-aloud' }) : null;
  if (speakBtn) track(onSpeechChange((on) => { speakBtn.textContent = on ? 'Stop reading' : 'Read aloud'; }));

  const continueBtn = button(isStop ? 'Finish this stop' : nextStepRef(ref) ? 'Continue' : 'Finish lesson', () => attempt(), { class: 'btn primary big', 'data-action': 'continue', key: 'continue' });

  async function attempt() {
    const r = evaluateStep(step, work);
    if (!r.ok) {
      gateMsg.hidden = false;
      gateMsg.textContent = r.message;
      for (const el of blockEls.values()) el.classList.remove('needs-attention');
      const target = blockEls.get(r.blockId);
      if (target) target.classList.add('needs-attention');
      gateMsg.focus();
      return;
    }
    gateMsg.hidden = true;
    for (const el of blockEls.values()) el.classList.remove('needs-attention');
    let keepNew = true;
    if (replay) {
      keepNew = await new Promise((resolve) => {
        let choice = null; // closed without choosing (Escape): back to the step, with the new work still there
        openDialog({
          title: 'Keep which version?',
          body: h('p', null, 'You replayed this step. Keep your new work, or keep what you had before? Keep Earlier leaves your saved progress and creations exactly as they were.'),
          actions: (close) => [
            button('Keep Earlier', () => { choice = false; close('earlier'); }, { class: 'btn', 'data-choice': 'earlier' }),
            button('Keep New', () => { choice = true; close('new'); }, { class: 'btn primary', 'data-choice': 'new' }),
          ],
          onClose: () => resolve(choice),
        });
      });
      if (keepNew === null) { continueBtn.focus(); return; }
    }
    if (keepNew) update((ws) => applyCompletion(ws, step, work, { random: defaultRandom }));
    engine.stop();
    announce(replay ? (keepNew ? 'Kept your new version.' : 'Kept your earlier version.') : 'Step complete.');
    if (keepNew) toast(isStop ? 'Stop complete! ★' : replay ? 'Kept your new version.' : `Step complete: ${step.title} ✓`);
    if (onDone) onDone();
    const next = isStop ? null : nextStepRef(ref);
    location.hash = next && canEnterStep(app.ws, next).ok ? `#/lesson/${next}` : isStop ? '#/map' : `#/lesson/${step.lesson}?done=1`;
  }

  const header = h('header', { class: 'step-head' },
    h('nav', { class: 'crumbs', 'aria-label': 'Breadcrumb' },
      h('a', { href: '#/map' }, 'Map'), ' › ',
      isStop ? h('span', null, 'Stops') : h('a', { href: `#/lesson/${step.lesson}` }, lesson.title),
      isStop ? null : h('span', null, ` › Step ${idx + 1} of ${lesson.steps.length}`)),
    isStop ? null : h('ol', { class: 'step-dots', 'aria-label': `Lesson progress: step ${idx + 1} of ${lesson.steps.length}` },
      lesson.steps.map((sid, i) => {
        const done = isStepDone(app.ws, `${step.lesson}/${sid}`);
        return h('li', { class: ['dot', done ? 'done' : '', i === idx ? 'here' : ''], 'aria-hidden': 'true' }, done ? '✓' : String(i + 1));
      })),
    h('div', { class: 'step-title' }, h('span', { class: 'lesson-icon small', 'aria-hidden': 'true' }, icon(isStop ? step.stopId : step.lesson, 30)), h('h1', { tabindex: '-1' }, step.title)),
    h('div', { class: 'row' }, speakBtn,
      step.stop ? h('span', { class: 'badge stop' }, `Part of the ${{ bronx: 'Bronx, 1973', havana: 'Havana: clave', chicago: 'Chicago house' }[step.stop.id]} stop · ${step.stop.phase}`) : null),
    replay ? h('p', { class: 'note' }, 'Replay mode: you are working on a temporary copy. When you finish, you choose Keep New or Keep Earlier — nothing changes until then.') : null);

  main.append(h('article', { class: 'step' }, header, blocksEl, h('div', { class: 'step-foot' }, gateMsg, continueBtn,
    h('p', { class: 'small muted' }, 'Continue checks your work each time you press it. Finishing a step and saving it are separate: the save status at the top shows whether it is stored on this device.'))));
}

export function lessonOverview(lessonId, main, { justFinished } = {}) {
  const lesson = lessonOf(lessonId);
  const lock = lessonLock(app.ws, lessonId);
  const prog = lessonProgress(app.ws, lessonId);
  const next = furthestStep(app.ws, lessonId);
  const list = h('ol', { class: 'step-list' });
  lesson.steps.forEach((sid, i) => {
    const ref = `${lessonId}/${sid}`;
    const s = stepDef(ref);
    const can = canEnterStep(app.ws, ref);
    const rec = getStepRecord(app.ws, ref);
    list.append(h('li', { class: rec && rec.done ? 'done' : can.ok ? 'open' : 'locked' },
      can.ok ? h('a', { href: `#/lesson/${ref}` }, `${i + 1}. ${s.title}`) : h('span', null, `${i + 1}. ${s.title}`),
      rec && rec.done ? h('span', { class: 'small' }, ` ✓ done${rec.assisted ? ` (with ${rec.help === 'timing' ? 'timing help' : rec.help === 'auto-performance' ? 'assisted performance' : 'visual help'})` : ''} — replay any time`) : can.ok ? h('span', { class: 'small' }, ' ← next') : h('span', { class: 'small muted' }, ' (locked)')));
  });
  main.append(h('article', null,
    h('nav', { class: 'crumbs', 'aria-label': 'Breadcrumb' }, h('a', { href: '#/map' }, 'Map'), ` › ${lesson.title}`),
    h('h1', { tabindex: '-1' }, lesson.title),
    justFinished && prog.complete ? h('p', { class: 'note ok', role: 'status' }, `${lesson.title} complete! ${lessonId === 'block' ? 'The Chicago house stop is open on the map.' : ''}`) : null,
    lock.unlocked ? null : h('p', { class: 'note warn' }, lock.reason),
    h('p', null, `${prog.done} of ${prog.total} steps done.`),
    list,
    lock.unlocked && !prog.complete ? h('a', { class: 'btn primary', href: `#/lesson/${next}` }, prog.done ? 'Continue' : 'Start') : null,
    nextLessonLink(lessonId)));
}

function nextLessonLink(lessonId) {
  const i = LESSONS.findIndex((l) => l.id === lessonId);
  const nxt = LESSONS[i + 1];
  if (!nxt || !lessonProgress(app.ws, lessonId).complete) return null;
  const lock = lessonLock(app.ws, nxt.id);
  return lock.unlocked ? h('p', null, h('a', { class: 'btn', href: `#/lesson/${nxt.id}` }, `Next: ${nxt.title}`)) : h('p', { class: 'small muted' }, lock.reason);
}

export function stopOverview(stopId, main) {
  const st = stopStatus(app.ws, stopId);
  const phase = (name, ok, link) => h('li', { class: ok ? 'done' : '' }, ok ? '✓ ' : '○ ', link ? h('a', { href: link }, name) : name);
  const star = (on, label) => h('span', { class: ['star', on ? 'on' : ''] }, on ? '★ ' : '☆ ', label, ' ');
  const stars = h('p', { class: 'stars' }, star(st.stars.part, 'First layer'), star(st.stars.full, 'Full groove'), star(st.stars.variation, 'Variation'));
  let body;
  if (stopId === 'bronx') {
    body = [
      h('p', null, 'Block Party is the Bronx stop: finishing its steps fills in every phase below. Each phase links to its step.'),
      h('ol', { class: 'phases' }, phase('Hear — Welcome to the block party', st.phases.hear, '#/lesson/block/start'), phase('Build — Backbeat Groove Match', st.phases.build, '#/lesson/block/backbeat'), phase('Change — Make it yours', st.phases.change, '#/lesson/block/variation'), phase('Keep — Keep your Block Party beat', st.phases.keep, '#/lesson/block/soundtrack')),
      stars,
    ];
  } else if (stopId === 'havana') {
    const open = st.unlocked;
    body = [
      h('p', null, 'The Havana stop lives inside Rhythm Junction’s Syncopation and Other groupings steps. Once that lesson is open, each phase links to its step; your progress is the same here and in the lesson.'),
      open ? null : h('p', { class: 'note warn' }, lessonLock(app.ws, 'junction').reason),
      h('ol', { class: 'phases' }, phase('Hear — clave Sound Card', st.phases.hear, open ? '#/lesson/junction/sync' : null), phase('Build — clave Groove Match', st.phases.build, open ? '#/lesson/junction/sync' : null), phase('Change — 2-3, rumba and your variation', st.phases.change, open ? '#/lesson/junction/beyond' : null), phase('Keep — keep your clave groove', st.phases.keep, open ? '#/lesson/junction/beyond' : null)),
      stars,
    ];
  } else {
    body = [
      h('p', null, 'A practice stop that uses Block Party’s pattern tools: four-on-the-floor kick, offbeat hats, a clap — then your own variation. It is part of finishing the game: the Rooftop Festival needs it.'),
      chicagoUnlocked(app.ws) ? null : h('p', { class: 'note warn' }, 'Opens after Block Party’s “A and B” step.'),
      h('ol', { class: 'phases' }, phase('Hear', st.phases.hear), phase('Build', st.phases.build), phase('Change', st.phases.change), phase('Keep', st.phases.keep)),
      stars,
      chicagoUnlocked(app.ws) ? h('a', { class: 'btn primary', href: '#/stop/chicago/play' }, st.phases.keep ? 'Replay the Chicago stop' : 'Start the Chicago stop') : null,
    ];
  }
  main.append(h('article', null,
    h('nav', { class: 'crumbs', 'aria-label': 'Breadcrumb' }, h('a', { href: '#/map' }, 'Map'), ' › Stops'),
    h('h1', { tabindex: '-1' }, { bronx: 'Bronx, 1973', havana: 'Havana: clave', chicago: 'Chicago house' }[stopId]),
    ...body));
}

export { MENTORS };
