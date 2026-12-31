import { isSoundFxEnabled } from './soundFx';

export interface MelodyNote {
  /** Note name like 'C4', 'D4', 'E4', 'G4', 'A4', 'C5', or 'R' for rest. */
  note: string;
  /** Duration in beats (e.g., 0.5, 1, 1.5, 2). */
  beats: number;
  /** Optional lyric line index synced with this note. */
  line?: number;
}

export interface SongPlaybackCallbacks {
  onLineChange?: (lineIdx: number) => void;
  onBeat?: (beatIdx: number) => void;
  onProgress?: (ratio: number) => void;
  onComplete?: () => void;
}

const NOTE_FREQS: Record<string, number> = {
  C3: 130.81,
  D3: 146.83,
  E3: 164.81,
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
  B3: 246.94,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  Bb4: 466.16,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
};

let activeStopFn: (() => void) | null = null;
let sharedCtx: AudioContext | null = null;

function ensureAudioCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    if (!sharedCtx) sharedCtx = new Ctx();
    if (sharedCtx.state === 'suspended') {
      void sharedCtx.resume().catch(() => undefined);
    }
    return sharedCtx;
  } catch {
    return null;
  }
}

function scheduleMarimba(
  ctx: AudioContext,
  freq: number,
  when: number,
  durSec: number,
  gainPeak: number
) {
  const osc = ctx.createOscillator();
  const overtone = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq, when);
  overtone.type = 'sine';
  overtone.frequency.setValueAtTime(freq * 2, when);

  const overGain = ctx.createGain();
  overGain.gain.setValueAtTime(0.22, when);

  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.exponentialRampToValueAtTime(gainPeak, when + 0.018);
  gain.gain.exponentialRampToValueAtTime(gainPeak * 0.45, when + Math.min(0.14, durSec * 0.4));
  gain.gain.exponentialRampToValueAtTime(0.0001, when + durSec + 0.08);

  osc.connect(gain);
  overtone.connect(overGain);
  overGain.connect(gain);
  gain.connect(ctx.destination);

  osc.start(when);
  overtone.start(when);
  osc.stop(when + durSec + 0.1);
  overtone.stop(when + durSec + 0.1);
}

function scheduleBass(
  ctx: AudioContext,
  freq: number,
  when: number,
  durSec: number,
  gainPeak: number
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, when);
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.exponentialRampToValueAtTime(gainPeak, when + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + durSec);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(when);
  osc.stop(when + durSec + 0.04);
}

function scheduleShaker(ctx: AudioContext, when: number, accent: boolean) {
  const length = Math.floor(ctx.sampleRate * 0.045);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (length * 0.35));
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.setValueAtTime(accent ? 4200 : 5400, when);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(accent ? 0.045 : 0.022, when);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start(when);
}

export function stopKidsSong(): void {
  if (activeStopFn) {
    const fn = activeStopFn;
    activeStopFn = null;
    fn();
  }
}

export function playKidsSong(
  params: {
    bpm: number;
    melody: MelodyNote[];
    bassNotes: string[];
    tempoScale?: number;
  },
  callbacks: SongPlaybackCallbacks = {}
): () => void {
  stopKidsSong();

  const ctx = ensureAudioCtx();
  const muted = !isSoundFxEnabled();
  const effectiveBpm = Math.max(60, params.bpm * (params.tempoScale ?? 1));
  const secPerBeat = 60 / effectiveBpm;
  const totalBeats = params.melody.reduce((sum, n) => sum + n.beats, 0);
  const totalMs = totalBeats * secPerBeat * 1000;

  let cancelled = false;
  const timers: number[] = [];

  if (ctx && !muted) {
    const startAt = ctx.currentTime + 0.06;
    let cursorBeat = 0;
    for (const item of params.melody) {
      const freq = NOTE_FREQS[item.note];
      const durSec = item.beats * secPerBeat;
      if (freq) {
        scheduleMarimba(ctx, freq, startAt + cursorBeat * secPerBeat, durSec * 0.92, 0.11);
      }
      cursorBeat += item.beats;
    }

    // Play warm bass + gentle shaker accompaniment on each beat
    const wholeBeats = Math.ceil(totalBeats);
    for (let b = 0; b < wholeBeats; b += 1) {
      const when = startAt + b * secPerBeat;
      if (b % 2 === 0 && params.bassNotes.length > 0) {
        const bassKey = params.bassNotes[Math.floor(b / 2) % params.bassNotes.length];
        const bFreq = NOTE_FREQS[bassKey];
        if (bFreq) {
          scheduleBass(ctx, bFreq, when, secPerBeat * 1.75, 0.085);
        }
      }
      scheduleShaker(ctx, when, b % 4 === 0);
    }
  }

  // Schedule UI sync callbacks accurately even if sound effects are muted
  let cursorMs = 0;
  let lastLine = -1;
  for (const item of params.melody) {
    if (typeof item.line === 'number' && item.line !== lastLine) {
      const lineIdx = item.line;
      lastLine = lineIdx;
      const t = window.setTimeout(() => {
        if (!cancelled) callbacks.onLineChange?.(lineIdx);
      }, cursorMs);
      timers.push(t);
    }
    cursorMs += item.beats * secPerBeat * 1000;
  }

  const wholeBeats = Math.ceil(totalBeats);
  for (let b = 0; b < wholeBeats; b += 1) {
    const t = window.setTimeout(() => {
      if (!cancelled) {
        callbacks.onBeat?.(b);
        callbacks.onProgress?.(Math.min(1, b / Math.max(wholeBeats, 1)));
      }
    }, b * secPerBeat * 1000);
    timers.push(t);
  }

  const endTimer = window.setTimeout(() => {
    if (!cancelled) {
      callbacks.onProgress?.(1);
      callbacks.onComplete?.();
      if (activeStopFn === stop) activeStopFn = null;
    }
  }, totalMs + 160);
  timers.push(endTimer);

  const stop = () => {
    cancelled = true;
    timers.forEach((id) => window.clearTimeout(id));
    if (ctx) {
      // Softly suspend/resume on next play to immediately silence scheduled nodes
      const prevCtx = ctx;
      sharedCtx = null;
      void prevCtx.close().catch(() => undefined);
    }
  };

  activeStopFn = stop;
  return stop;
}
