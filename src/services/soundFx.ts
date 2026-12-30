import { getPlatformBridge } from '../platform/bridge';

/** Web Audio API gentle chime synthesizer. Zero audio files. */
export class SoundFXService {
  private ctx: AudioContext | null = null;

  private getContext(): AudioContext | null {
    if (this.ctx) return this.ctx;
    try {
      const Ctor =
        typeof window !== 'undefined'
          ? (window.AudioContext ??
            (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext)
          : undefined;
      if (!Ctor) return null;
      this.ctx = new Ctor();
      return this.ctx;
    } catch {
      return null;
    }
  }

  private tone(freq: number, startOffset: number, duration: number, gainValue = 0.12): void {
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime + startOffset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(gainValue, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      /* audio unavailable */
    }
  }

  playTap(step: number, target: number): void {
    // Soft marimba-like pentatonic step
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0];
    const idx = Math.min(Math.max(step - 1, 0), scale.length - 1);
    const freq = scale[idx] * (target > 20 ? 1 : 1.0);
    this.tone(freq, 0, 0.12, 0.1);
  }

  playItemDone(): void {
    this.tone(659.25, 0, 0.22, 0.12);
    this.tone(783.99, 0.08, 0.22, 0.12);
    this.tone(1046.5, 0.16, 0.32, 0.1);
  }

  playSessionDone(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((freq, index) => this.tone(freq, index * 0.1, 0.34, 0.1));
  }

  vibrate(ms = 15): void {
    const intensity: 'light' | 'medium' | 'success' =
      ms >= 40 ? 'success' : ms >= 25 ? 'medium' : 'light';
    try {
      void getPlatformBridge().hapticTap(intensity);
    } catch {
      /* haptics unavailable */
    }
  }
}

export const soundFx = new SoundFXService();
