/**
 * Procedural Web Audio API Sound Engine
 * Starts with speaker ON by default, unlocks cleanly on the visitor's first gesture,
 * and allows explicit one-click muting at any time.
 */

class NightDriveSoundEngine {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;
  private hasStartedAmbient: boolean = false;
  private ambientOsc1: OscillatorNode | null = null;
  private ambientOsc2: OscillatorNode | null = null;
  private ambientGain: GainNode | null = null;

  private ensureContext(): AudioContext | null {
    if (this.ctx) {
      if (this.ctx.state === "suspended") {
        void this.ctx.resume();
      }
      return this.ctx;
    }
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        if (this.ctx.state === "suspended") {
          void this.ctx.resume();
        }
      }
    } catch {
      this.ctx = null;
    }
    return this.ctx;
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  /**
   * Called on the visitor's first pointer/key gesture so browser audio unlocks seamlessly.
   */
  public unlockOnUserGesture(): void {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (ctx && !this.hasStartedAmbient) {
      this.startAmbientPad();
    }
  }

  /**
   * Smoothly modulates midnight engine hum with vehicle speed when unmuted.
   */
  public setEngineSpeed(speedKmh: number): void {
    if (this.isMuted || !this.ctx || !this.ambientOsc1 || !this.ambientOsc2 || !this.ambientGain) {
      return;
    }
    try {
      const now = this.ctx.currentTime;
      const ratio = Math.min(1, Math.max(0, speedKmh / 130));
      this.ambientOsc1.frequency.setTargetAtTime(68 + ratio * 34, now, 0.12);
      this.ambientOsc2.frequency.setTargetAtTime(102 + ratio * 51, now, 0.12);
      this.ambientGain.gain.setTargetAtTime(0.018 + ratio * 0.016, now, 0.15);
    } catch {
      // Ignore audio update error
    }
  }

  private startAmbientPad(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.ambientOsc1) return;

    try {
      const now = ctx.currentTime;
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(220, now);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.018, now + 0.9);

      const osc1 = ctx.createOscillator();
      osc1.type = "sine";
      osc1.frequency.setValueAtTime(68.0, now);

      const osc2 = ctx.createOscillator();
      osc2.type = "triangle";
      osc2.frequency.setValueAtTime(102.0, now);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc1.start(now);
      osc2.start(now);

      this.ambientOsc1 = osc1;
      this.ambientOsc2 = osc2;
      this.ambientGain = gain;
      this.hasStartedAmbient = true;
    } catch {
      // Ignore audio initialization failure
    }
  }

  private stopAmbientPad(): void {
    this.hasStartedAmbient = false;
    if (!this.ctx || !this.ambientOsc1 || !this.ambientOsc2 || !this.ambientGain) return;
    try {
      const now = this.ctx.currentTime;
      const osc1 = this.ambientOsc1;
      const osc2 = this.ambientOsc2;
      const gain = this.ambientGain;

      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(Math.max(gain.gain.value, 0.0001), now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);

      osc1.stop(now + 0.38);
      osc2.stop(now + 0.38);
    } catch {
      // Ignore cleanup error
    } finally {
      this.ambientOsc1 = null;
      this.ambientOsc2 = null;
      this.ambientGain = null;
    }
  }

  public toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    if (!this.isMuted) {
      this.ensureContext();
      this.startAmbientPad();
      this.playBlip(660, 0.045);
    } else {
      this.stopAmbientPad();
    }
    return this.isMuted;
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    if (!muted) {
      this.ensureContext();
      this.startAmbientPad();
    } else {
      this.stopAmbientPad();
    }
  }

  /**
   * Subtle crystalline UI tick
   */
  public playBlip(freq = 640, duration = 0.04): void {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.65, now + duration);

      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + duration + 0.01);
    } catch {
      // Ignore audio error
    }
  }

  /**
   * Soft warning pulse (no harsh siren)
   */
  public playAlert(): void {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "triangle";
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.linearRampToValueAtTime(460, now + 0.14);
      osc.frequency.linearRampToValueAtTime(340, now + 0.28);

      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.38);
    } catch {
      // Ignore audio error
    }
  }

  /**
   * Serene harmonic chime for semantic collapse / milestone verification
   */
  public playQuantumChime(): void {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    try {
      const freqs = [440, 554.37, 659.25, 880]; // A major ambient chord
      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const startTime = ctx.currentTime + idx * 0.065;

        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, startTime);

        gain.gain.setValueAtTime(0.038, startTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.55);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(startTime);
        osc.stop(startTime + 0.6);
      });
    } catch {
      // Ignore audio error
    }
  }

  /**
   * Smooth confirmation swell for SDN mitigation / approval
   */
  public playShieldEngage(): void {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(660, now + 0.24);

      gain.gain.setValueAtTime(0.055, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.38);
    } catch {
      // Ignore audio error
    }
  }

  /**
   * Gentle completion tone
   */
  public playSuccess(): void {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.setValueAtTime(659.25, now + 0.09);

      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.32);
    } catch {
      // Ignore audio error
    }
  }

  /**
   * Bright chime when picking up a tech collectible along the highway
   */
  public playTokenCollect(): void {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const notes = [587.33, 880]; // D5 -> A5
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const start = now + idx * 0.055;
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.045, start);
        gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.28);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.3);
      });
    } catch {
      // Ignore audio error
    }
  }

  /**
   * Warm harmonic triad when discovering a university or project checkpoint
   */
  public playCheckpointUnlock(): void {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const notes = [392.0, 493.88, 587.33, 783.99]; // G major 9 lift
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const start = now + idx * 0.075;
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.04, start);
        gain.gain.exponentialRampToValueAtTime(0.0005, start + 0.6);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.64);
      });
    } catch {
      // Ignore audio error
    }
  }
}

export const soundEngine = new NightDriveSoundEngine();
