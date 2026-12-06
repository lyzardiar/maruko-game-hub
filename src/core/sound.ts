// Lightweight Web Audio API sound effects (zero external audio files needed)

class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.14,
    delay = 0
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playClick(): void {
    this.playTone(540, 0.06, 'triangle', 0.1);
  }

  playCardFlip(): void {
    this.playTone(420, 0.06, 'triangle', 0.12, 0);
    this.playTone(620, 0.07, 'sine', 0.1, 0.03);
  }

  playCollect(count: number): void {
    const notes = count >= 6 ? [523, 659, 784, 1046] : [523, 659, 784];
    notes.forEach((freq, idx) => {
      this.playTone(freq, 0.14, 'triangle', 0.16, idx * 0.07);
    });
  }

  playJokerMagic(): void {
    const notes = [587, 740, 880, 1175, 1480];
    notes.forEach((freq, idx) => {
      this.playTone(freq, 0.16, 'sine', 0.14, idx * 0.055);
    });
  }

  playWin(): void {
    const melody = [
      { f: 523, d: 0.14, t: 0 },
      { f: 659, d: 0.14, t: 0.12 },
      { f: 784, d: 0.14, t: 0.24 },
      { f: 1046, d: 0.35, t: 0.36 },
    ];
    melody.forEach((n) => this.playTone(n.f, n.d, 'triangle', 0.18, n.t));
  }
}

export const soundEngine = new SoundEngine();
