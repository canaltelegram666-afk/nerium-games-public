class SoundController {
  private ctx: AudioContext | null = null;
  public muted = false;

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(freq: number, duration: number, type: OscillatorType = 'sine', volume = 0.06, slideTo?: number) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  playShoot(kind: string) {
    if (kind === 'elf') this.tone(540, 0.07, 'triangle', 0.04, 320);
    else if (kind === 'snowman') this.tone(420, 0.09, 'sine', 0.04, 240);
    else if (kind === 'bell') this.tone(880, 0.14, 'sine', 0.05, 660);
    else if (kind === 'led') this.tone(980, 0.05, 'square', 0.025, 1180);
    else if (kind === 'dog') this.tone(240, 0.11, 'sawtooth', 0.03, 180);
    else this.tone(180, 0.09, 'triangle', 0.05, 110);
  }

  playPlace() {
    this.tone(440, 0.09, 'sine', 0.07, 660);
  }

  playMove() {
    this.tone(520, 0.08, 'triangle', 0.06, 700);
  }

  playError() {
    this.tone(190, 0.13, 'sawtooth', 0.05, 140);
  }

  playCoin() {
    this.tone(988, 0.08, 'sine', 0.05, 1318);
  }

  playCookie() {
    this.tone(523, 0.12, 'triangle', 0.07, 1046);
    setTimeout(() => this.tone(784, 0.18, 'sine', 0.07, 1568), 80);
  }

  playWave() {
    this.tone(392, 0.14, 'triangle', 0.06, 523);
  }

  playVictory() {
    this.tone(523, 0.14, 'triangle', 0.08);
    setTimeout(() => this.tone(659, 0.14, 'triangle', 0.08), 110);
    setTimeout(() => this.tone(784, 0.22, 'triangle', 0.09), 220);
  }

  playDefeat() {
    this.tone(330, 0.18, 'sawtooth', 0.06, 220);
    setTimeout(() => this.tone(220, 0.25, 'sawtooth', 0.06, 140), 160);
  }
}

export const soundFx = new SoundController();
