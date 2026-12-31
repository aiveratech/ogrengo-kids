const SOUND_FX_STORAGE_KEY = 'ogrengo_sound_fx_enabled_v1';

let audioCtx: AudioContext | null = null;
const listeners = new Set<(enabled: boolean) => void>();

export function isSoundFxEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const raw = window.localStorage.getItem(SOUND_FX_STORAGE_KEY);
    if (raw === null) return true;
    return raw !== 'false';
  } catch {
    return true;
  }
}

export function setSoundFxEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SOUND_FX_STORAGE_KEY, String(enabled));
  } catch {
    // ignore storage quota errors
  }
  for (const listener of listeners) {
    try {
      listener(enabled);
    } catch {
      // ignore subscriber errors
    }
  }
}

export function subscribeSoundFx(listener: (enabled: boolean) => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!isSoundFxEnabled()) return null;
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtx) {
      audioCtx = new Ctx();
    }
    if (audioCtx.state === 'suspended') {
      void audioCtx.resume().catch(() => undefined);
    }
    return audioCtx;
  } catch {
    return null;
  }
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  gainPeak: number,
  type: OscillatorType = 'sine'
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime + startOffset);
  gain.gain.setValueAtTime(0.0001, ctx.currentTime + startOffset);
  gain.gain.exponentialRampToValueAtTime(gainPeak, ctx.currentTime + startOffset + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + startOffset + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime + startOffset);
  osc.stop(ctx.currentTime + startOffset + duration + 0.02);
}

/** Gentle marimba-like tap feedback for cards & phonics tiles. */
export function playTapSound(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  playTone(ctx, 520, 0, 0.08, 0.05, 'triangle');
}

/** Warm ascending two-note chime when a child answers correctly. */
export function playCorrectSound(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  playTone(ctx, 523.25, 0, 0.14, 0.08, 'triangle'); // C5
  playTone(ctx, 659.25, 0.08, 0.18, 0.09, 'triangle'); // E5
  playTone(ctx, 783.99, 0.16, 0.24, 0.08, 'sine'); // G5
}

/** Soft, encouraging low boop (never harsh) when retrying. */
export function playRetrySound(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  playTone(ctx, 310, 0, 0.14, 0.05, 'sine');
  playTone(ctx, 255, 0.1, 0.16, 0.04, 'sine');
}

/** Cheerful short celebration arpeggio for finishing stories, games, or missions. */
export function playCelebrationSound(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  playTone(ctx, 523.25, 0, 0.16, 0.09, 'triangle'); // C5
  playTone(ctx, 659.25, 0.09, 0.16, 0.09, 'triangle'); // E5
  playTone(ctx, 783.99, 0.18, 0.18, 0.09, 'triangle'); // G5
  playTone(ctx, 1046.5, 0.28, 0.42, 0.1, 'sine'); // C6
}
