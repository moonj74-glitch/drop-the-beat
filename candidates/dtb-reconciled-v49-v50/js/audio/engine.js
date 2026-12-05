// Live audio: unlock, transport and the audio-clock lookahead scheduler.
// Timers only replenish the schedule; every onset is placed on the AudioContext clock.
// Visuals read the audio clock (see position()). Missed events after a stall are skipped,
// never played late as a burst.
import { createGraph } from './graph.js';
import { barAt } from '../core/timeline.js';

export const SCHED = Object.freeze({
  tickMs: 25,
  lookahead: 0.15, // seconds scheduled ahead of the audio clock
  startLead: 0.12, // first note is placed this far ahead so it is never classed as late
  minLead: 0.005, // events closer than this to "now" are skipped (counted)
});

export class AudioEngine {
  constructor({ listeningGain = 0.8 } = {}) {
    this.ctx = null;
    this.graph = null;
    this.listeningGain = listeningGain;
    this.state = 'idle'; // idle | starting | playing | paused
    this.source = null;
    this.timer = null;
    this.listeners = new Set();
    this.stats = { scheduled: 0, skipped: 0, cycles: 0, firstNoteLead: null };
    this.pauseInfo = null; // { reason, bar }
    this.unlocked = false;
    this._onVisibility = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden' && (this.state === 'playing' || this.state === 'starting')) this.pause('background');
    };
    if (typeof document !== 'undefined') document.addEventListener('visibilitychange', this._onVisibility);
  }

  supported() {
    return typeof window !== 'undefined' && !!(window.AudioContext || window.webkitAudioContext);
  }

  _ensureContext() {
    if (this.ctx) return this.ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AC({ latencyHint: 'interactive' });
    this.graph = createGraph(this.ctx, { protect: true, listeningGain: this.listeningGain });
    this.ctx.onstatechange = () => {
      if (this.state === 'playing' && this.ctx.state !== 'running') this.pause('interrupted');
      this._emit();
    };
    return this.ctx;
  }

  // Call from a user gesture. Unlocks audio; never starts the transport.
  unlock() {
    if (!this.supported()) return false;
    try {
      if (typeof navigator !== 'undefined' && navigator.audioSession && 'type' in navigator.audioSession) {
        navigator.audioSession.type = 'playback';
      }
    } catch { /* capability not available */ }
    const ctx = this._ensureContext();
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    if (!this.unlocked) {
      const b = ctx.createBuffer(1, 1, ctx.sampleRate);
      const s = ctx.createBufferSource();
      s.buffer = b;
      s.connect(ctx.destination);
      s.start();
      this.unlocked = true;
    }
    return true;
  }

  // Live pad audition: one sound now, through the same graph (track level, pan, master,
  // −1 dBFS ceiling, listening volume). Must follow a user action. Never records anything
  // and never touches the transport or the loop.
  audition(ev) {
    if (!this.supported()) return false;
    this.unlock();
    const ctx = this.ctx;
    this.graph.playEvent(ev, ctx.currentTime + 0.005);
    this._noteOut(ev, ctx.currentTime + 0.005);
    this.stats.auditions = (this.stats.auditions || 0) + 1;
    this.stats.lastAudition = ev.sound;
    return true;
  }

  setListeningGain(v) {
    this.listeningGain = Math.min(1, Math.max(0, v));
    if (this.graph) this.graph.setListeningGain(this.listeningGain);
  }

  on(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  // Note events for visuals: (event, audio-clock time it will sound). Only notes that are
  // actually scheduled are reported, so muted, skipped or stopped notes never show up.
  onNote(fn) {
    this.noteListeners = this.noteListeners || new Set();
    this.noteListeners.add(fn);
    return () => this.noteListeners.delete(fn);
  }
  _noteOut(ev, at) {
    if (!this.noteListeners) return;
    for (const fn of this.noteListeners) { try { fn(ev, at); } catch (e) { console.error(e); } }
  }
  _emit(extra) {
    for (const fn of this.listeners) {
      try { fn(this, extra); } catch (e) { console.error(e); }
    }
  }

  /**
   * source: { build(cycleIndex) → timeline, loop: boolean, id }
   * Starts at bar `fromBar` (used when resuming after a pause). Must follow a user action.
   */
  async play(source, { fromBar = 0 } = {}) {
    if (!this.supported()) throw new Error('Audio is not available in this browser.');
    this.unlock();
    this._halt();
    this.source = source;
    const token = (this._playToken = (this._playToken || 0) + 1);
    this.state = 'starting';
    this.pauseInfo = null;
    this._emit();
    const ctx = this.ctx;
    if (ctx.state !== 'running') {
      try { await ctx.resume(); } catch { /* reported below */ }
    }
    // a newer play, a stop or a pause (e.g. the tab was hidden) came while resuming
    if (token !== this._playToken || this.state !== 'starting') return false;
    if (ctx.state !== 'running') {
      this.state = 'idle';
      this._emit({ error: 'Audio could not start. Tap Play again.' });
      return false;
    }
    this.cycle = 0;
    this.prevTimeline = null;
    this.timeline = source.build(0);
    const barStart = fromBar > 0 && this.timeline.bars[fromBar] ? this.timeline.bars[fromBar].t : 0;
    this.cycleStart = ctx.currentTime + SCHED.startLead - barStart;
    this.ptr = 0;
    while (this.ptr < this.timeline.events.length && this.timeline.events[this.ptr].t < barStart - 1e-9) this.ptr++;
    this.stats.firstNoteLead = null;
    this._pendingCycle = null;
    this._endedMusic = false;
    this.state = 'playing';
    this._tick();
    this.timer = setInterval(() => this._tick(), SCHED.tickMs);
    this._emit();
    return true;
  }

  _tick() {
    if (this.state !== 'playing') return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const horizon = now + SCHED.lookahead;
    const src = this.source;
    let guard = 0;
    while (guard++ < 10000) {
      const tl = this.timeline;
      if (this.ptr < tl.events.length) {
        const ev = tl.events[this.ptr];
        const at = this.cycleStart + ev.t;
        if (at >= horizon) break;
        this.ptr++;
        if (at < now + SCHED.minLead) {
          this.stats.skipped++;
          continue;
        }
        if (this.stats.firstNoteLead === null) this.stats.firstNoteLead = at - now;
        this.graph.playEvent(ev, at);
        this._noteOut(ev, at);
        this.stats.scheduled++;
        continue;
      }
      // all events of this cycle scheduled
      const cycleEnd = this.cycleStart + tl.musicEnd;
      if (src.loop) {
        if (cycleEnd >= horizon) break;
        this.cycle++;
        this.stats.cycles++;
        this.prevTimeline = tl;
        this.cycleStart = cycleEnd;
        this.timeline = src.build(this.cycle);
        this.ptr = 0;
        this._pendingCycle = { cycle: this.cycle, at: cycleEnd, id: src.id };
        continue;
      }
      if (now >= this.cycleStart + tl.musicEnd && !this._endedMusic) {
        this._endedMusic = true;
        this._emit({ musicEnded: true, id: src.id });
      }
      if (now >= this.cycleStart + tl.end) {
        this._halt();
        this.state = 'idle';
        this.source = null;
        this._emit({ ended: true, id: src.id });
      }
      break;
    }
    // Report a completed cycle once the audio clock has actually reached its boundary.
    if (this._pendingCycle && now >= this._pendingCycle.at) {
      const pc = this._pendingCycle;
      this._pendingCycle = null;
      this._emit({ cycle: pc.cycle, id: pc.id });
    }
  }

  _halt() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    if (this.graph && this.ctx) this.graph.stopAll(this.ctx.currentTime);
  }

  // Audio-clock position for visuals (compensates reported output latency when available).
  position() {
    if (!this.ctx || this.state !== 'playing' || !this.timeline) return null;
    const lat = (this.ctx.outputLatency || 0) || (this.ctx.baseLatency || 0);
    const t = this.ctx.currentTime - lat - this.cycleStart;
    if (t < 0) {
      // The next loop is scheduled ahead but the last one is still sounding: playheads show where
      // that one is. bar, cycle and waiting stay as before (pause and the deck cue read them).
      const prev = this.prevTimeline;
      if (prev && t + prev.musicEnd >= 0) return { t: t + prev.musicEnd, bar: this.timeline.bars[0], cycle: this.cycle, timeline: prev, waiting: true };
      return { t: 0, bar: this.timeline.bars[0], cycle: this.cycle, timeline: this.timeline, waiting: true };
    }
    return { t, bar: barAt(this.timeline, t), cycle: this.cycle, timeline: this.timeline };
  }

  pause(reason = 'user') {
    if (this.state !== 'playing' && this.state !== 'starting') return;
    const pos = this.position();
    const bar = pos && pos.bar ? pos.bar.index : 0;
    this._halt();
    this.state = 'paused';
    this.pauseInfo = { reason, bar };
    this._emit({ paused: true });
  }

  async resume() {
    if (this.state !== 'paused' || !this.source) return false;
    const bar = this.pauseInfo ? this.pauseInfo.bar : 0;
    return this.play(this.source, { fromBar: bar });
  }

  stop() {
    this._halt();
    this.state = 'idle';
    this.source = null;
    this.pauseInfo = null;
    this._emit({ stopped: true });
  }

  isPlaying(id) {
    return (this.state === 'playing' || this.state === 'starting') && (!id || (this.source && this.source.id === id));
  }
}

export const engine = new AudioEngine();
