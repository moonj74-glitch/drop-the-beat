// Offline rendering and WAV export. States: RENDERING · READY · FAILED.
import { createGraph } from './graph.js';
import { buildTimeline } from '../core/timeline.js';
import { RENDER } from '../core/limits.js';
import { CEILING } from '../core/constants.js';
import { mulberry32 } from '../core/ids.js';

export function estimateRender(timeline, sampleRate = RENDER.sampleRate, extraSeconds = 0) {
  const seconds = timeline.end + 0.1 + extraSeconds;
  const frames = Math.ceil(seconds * sampleRate);
  const floatBytes = frames * RENDER.channels * 4;
  const wavBytes = frames * RENDER.channels * 2 + 44;
  return { seconds, frames, floatBytes, wavBytes, totalBytes: floatBytes + wavBytes };
}

export function renderBudget() {
  const mem = typeof navigator !== 'undefined' ? navigator.deviceMemory : undefined;
  return mem && mem < 4 ? RENDER.lowMemoryBudgetBytes : RENDER.defaultBudgetBytes;
}

export async function renderTimeline(timeline, { sampleRate = RENDER.sampleRate, trim = 1, protect = false, extraSeconds = 0, log = null } = {}) {
  const length = Math.ceil((timeline.end + 0.1 + extraSeconds) * sampleRate);
  const OAC = globalThis.OfflineAudioContext || globalThis.webkitOfflineAudioContext;
  const ctx = new OAC(RENDER.channels, length, sampleRate);
  const graph = createGraph(ctx, { protect, trim, log });
  for (const ev of timeline.events) graph.playEvent(ev, ev.t);
  const buf = await ctx.startRendering();
  return { channels: [buf.getChannelData(0), buf.getChannelData(1)], sampleRate, length };
}

export function analyse(render) {
  let peak = 0;
  let finite = true;
  let lastLoud = -1;
  for (const ch of render.channels) {
    for (let i = 0; i < ch.length; i++) {
      const v = ch[i];
      if (!Number.isFinite(v)) { finite = false; continue; }
      const a = v < 0 ? -v : v;
      if (a > peak) peak = a;
      if (a > RENDER.silenceThreshold && i > lastLoud) lastLoud = i;
    }
  }
  return { peak, finite, lastLoudFrame: lastLoud };
}

// 16-bit PCM with seeded TPDF dither (±1 LSB), so results are reproducible.
export function encodeWav(render, { seed = 0x5eed } = {}) {
  const { channels, sampleRate } = render;
  const frames = channels[0].length;
  const nch = channels.length;
  const dataBytes = frames * nch * 2;
  const buf = new ArrayBuffer(44 + dataBytes);
  const v = new DataView(buf);
  const w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  w(0, 'RIFF'); v.setUint32(4, 36 + dataBytes, true); w(8, 'WAVE');
  w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, nch, true);
  v.setUint32(24, sampleRate, true); v.setUint32(28, sampleRate * nch * 2, true); v.setUint16(32, nch * 2, true); v.setUint16(34, 16, true);
  w(36, 'data'); v.setUint32(40, dataBytes, true);
  const rnd = mulberry32(seed);
  let o = 44;
  let maxInt = 0;
  for (let i = 0; i < frames; i++) {
    for (let c = 0; c < nch; c++) {
      const x = channels[c][i];
      const dither = rnd() - rnd(); // TPDF in (−1, 1) LSB
      let s = Math.round(x * 32767 + dither);
      if (s > 32767) s = 32767; else if (s < -32768) s = -32768;
      const a = s < 0 ? -s : s;
      if (a > maxInt) maxInt = a;
      v.setInt16(o, s, true);
      o += 2;
    }
  }
  return { buffer: buf, pcmPeak: maxInt / 32768 };
}

export const dbfs = (x) => (x > 0 ? 20 * Math.log10(x) : -Infinity);

/**
 * Render a creation to WAV.
 * opts.scope 'pattern' (with loops 1/2/4/8) or 'arrangement'; opts.trim (relative export
 * gain, default 1). Returns { state: 'READY', … } or { state: 'FAILED', reason, … }.
 */
export async function exportWav(creation, { scope = 'pattern', loops = 1, trim = 1, budget = renderBudget(), onProgress } = {}) {
  const timeline = buildTimeline(creation, { scope, loops });
  if (!timeline.events.length) return { state: 'FAILED', reason: 'empty', message: 'There are no audible notes to export.' };
  let extra = 0;
  for (let attempt = 0; attempt <= RENDER.tailExtendAttempts; attempt++) {
    const est = estimateRender(timeline, RENDER.sampleRate, extra);
    if (est.seconds > RENDER.maxSeconds + RENDER.tailExtendSeconds * RENDER.tailExtendAttempts || est.totalBytes > budget) {
      return {
        state: 'FAILED', reason: 'too-large', estimate: est,
        message: `This export needs about ${Math.ceil(est.totalBytes / 1048576)} MB of memory (${Math.round(est.seconds)} seconds of audio), which is more than this device can safely use. Your creation is kept unchanged; nothing was shortened.`,
      };
    }
    if (onProgress) onProgress({ attempt, seconds: est.seconds });
    let render;
    try {
      render = await renderTimeline(timeline, { trim, extraSeconds: extra });
    } catch (e) {
      return { state: 'FAILED', reason: 'render-error', message: `The browser could not render this audio (${e && e.message}). Your creation is unchanged.` };
    }
    const a = analyse(render);
    if (!a.finite) return { state: 'FAILED', reason: 'nonfinite', message: 'The render produced invalid samples, so it was rejected.' };
    const guardFrames = Math.ceil(RENDER.tailGuardSeconds * render.sampleRate);
    if (a.lastLoudFrame >= render.length - guardFrames) {
      extra += RENDER.tailExtendSeconds; // a tail is still sounding: render longer, never cut it
      continue;
    }
    if (a.peak > CEILING) {
      const suggestedTrim = trim * (CEILING / a.peak) * 0.97;
      return {
        state: 'FAILED', reason: 'over-ceiling', peak: a.peak, peakDb: dbfs(a.peak), trim, suggestedTrim,
        reduceDb: dbfs(suggestedTrim / trim),
        message: `This mix peaks at ${dbfs(a.peak).toFixed(1)} dBFS, above the −1 dBFS limit.`,
      };
    }
    const wav = encodeWav(render);
    if (wav.pcmPeak > CEILING) {
      const suggestedTrim = trim * (CEILING / wav.pcmPeak) * 0.97;
      return { state: 'FAILED', reason: 'over-ceiling', peak: wav.pcmPeak, peakDb: dbfs(wav.pcmPeak), trim, suggestedTrim, reduceDb: dbfs(suggestedTrim / trim), message: 'After conversion to 16-bit, the file would peak above −1 dBFS.' };
    }
    return {
      state: 'READY',
      blob: new Blob([wav.buffer], { type: 'audio/wav' }),
      bytes: wav.buffer.byteLength,
      seconds: render.length / render.sampleRate,
      musicSeconds: timeline.musicEnd,
      peak: a.peak, pcmPeak: wav.pcmPeak, peakDb: dbfs(wav.pcmPeak), trim, revision: creation.revision,
      tailExtendedBy: extra,
    };
  }
  return { state: 'FAILED', reason: 'tail', message: 'A sound kept ringing past the end of the render, so the export was stopped rather than cut short.' };
}
