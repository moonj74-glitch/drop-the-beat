// Read-aloud: browser speech synthesis in ~160-character chunks, cancellable at any time.
export const CHUNK = 160;

export function chunkText(text, size = CHUNK) {
  const clean = String(text).replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  const sentences = clean.match(/[^.!?]+[.!?]+["”’)]*\s*|[^.!?]+$/g) || [clean];
  const out = [];
  let cur = '';
  const push = () => { if (cur.trim()) out.push(cur.trim()); cur = ''; };
  for (const s of sentences) {
    if ((cur + s).length <= size) { cur += s; continue; }
    push();
    if (s.length <= size) { cur = s; continue; }
    // split a long sentence at word boundaries
    let piece = '';
    for (const word of s.split(' ')) {
      if ((piece + ' ' + word).trim().length > size) {
        if (piece) out.push(piece.trim());
        let w = word;
        while (w.length > size) { out.push(w.slice(0, size)); w = w.slice(size); }
        piece = w;
      } else piece = (piece + ' ' + word).trim();
    }
    cur = piece + ' ';
  }
  push();
  return out;
}

let queue = [];
let speaking = false;
const listeners = new Set();

export const speechSupported = () => typeof window !== 'undefined' && 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance === 'function';

export function onSpeechChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
function emit() { for (const fn of listeners) fn(speaking); }

export function speak(texts, { rate = 1 } = {}) {
  cancelSpeech();
  if (!speechSupported()) return false;
  queue = texts.flatMap((t) => chunkText(t));
  speaking = queue.length > 0;
  emit();
  const next = () => {
    if (!speaking || !queue.length) { speaking = false; emit(); return; }
    const u = new SpeechSynthesisUtterance(queue.shift());
    u.rate = rate;
    u.onend = next;
    u.onerror = () => { speaking = false; queue = []; emit(); };
    window.speechSynthesis.speak(u);
  };
  next();
  return true;
}

export function cancelSpeech() {
  const was = speaking;
  queue = [];
  speaking = false;
  if (speechSupported()) window.speechSynthesis.cancel();
  if (was) emit();
}

export const isSpeaking = () => speaking;
