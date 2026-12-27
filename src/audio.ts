/**
 * Cozy, ASMR-inspired procedural audio & relaxing pentatonic kalimba music engine
 * tailored to Colony Flow!'s warm, therapeutic wooden-marimba soundscape.
 */

const PENTATONIC_HZ = [
  349.23, // F4
  392.0,  // G4
  440.0,  // A4
  523.25, // C5
  587.33, // D5
  698.46, // F5
  783.99, // G5
  880.0,  // A5
  1046.5, // C6
];

// Gentle F major cozy chord progression (Hz)
const CHORDS: number[][] = [
  [174.61, 220.0, 261.63, 329.63], // Fmaj7
  [146.83, 220.0, 261.63, 349.23], // Dm7
  [233.08, 293.66, 349.23, 440.0], // Bbmaj7
  [196.0, 261.63, 329.63, 392.0],  // C6/G
];

const MELODY_PATTERN: (number | null)[] = [
  0, null, 2, 3, null, 4, 3, null,
  5, null, 4, 2, null, 3, 1, null,
  2, null, 3, 5, null, 6, 5, null,
  4, null, 2, 0, null, 1, 2, null,
];

export class ColonyAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private musicGain: GainNode | null = null;

  private sfxEnabled = true;
  private musicEnabled = true;
  private hapticsEnabled = true;

  private musicTimer: number | null = null;
  private musicStep = 0;

  private lastPopMs = 0;
  private popStreak = 0;
  private lastNestMs = 0;

  public configure(sfx: boolean, music: boolean, haptics: boolean): void {
    this.sfxEnabled = sfx;
    this.musicEnabled = music;
    this.hapticsEnabled = haptics;

    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(sfx ? 0.72 : 0, this.ctx.currentTime, 0.03);
    }
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(music ? 0.24 : 0, this.ctx.currentTime, 0.12);
    }
    if (music && this.ctx && this.ctx.state === 'running') {
      this.startMusicLoop();
    } else if (!music) {
      this.stopMusicLoop();
    }
  }

  public unlock(): void {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();

      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.knee.value = 18;
      comp.ratio.value = 4;
      comp.attack.value = 0.005;
      comp.release.value = 0.15;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.9;

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.sfxEnabled ? 0.72 : 0;

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.musicEnabled ? 0.24 : 0;

      this.sfxGain.connect(this.masterGain);
      this.musicGain.connect(this.masterGain);
      this.masterGain.connect(comp);
      comp.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    if (this.musicEnabled) {
      this.startMusicLoop();
    }
  }

  public setDocumentVisible(visible: boolean): void {
    if (!this.ctx) return;
    if (!visible) {
      this.stopMusicLoop();
      if (this.ctx.state === 'running') {
        this.ctx.suspend().catch(() => {});
      }
    } else {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      if (this.musicEnabled) {
        this.startMusicLoop();
      }
    }
  }

  public vibrate(pattern: number | number[]): void {
    if (!this.hapticsEnabled) return;
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(pattern);
      } catch {
        // Ignore unsupported environments
      }
    }
  }

  private startMusicLoop(): void {
    if (this.musicTimer !== null) return;
    const stepMs = 420; // ~71.4 BPM eighth-note cozy pulse
    const tick = () => {
      if (!this.musicEnabled || !this.ctx || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;

      // Soft warm Rhodes pad on start of every 8-step bar
      if (this.musicStep % 8 === 0) {
        const chordIdx = Math.floor(this.musicStep / 8) % CHORDS.length;
        this.playWarmPadChord(CHORDS[chordIdx], now, 3.2);
      }

      // Delicate kalimba / wooden marimba melody note
      const noteIdx = MELODY_PATTERN[this.musicStep % MELODY_PATTERN.length];
      if (noteIdx !== null) {
        const freq = PENTATONIC_HZ[noteIdx] * (Math.random() < 0.12 ? 2 : 1);
        this.playKalimbaNote(freq, now, 0.16, 1.05);
      }

      this.musicStep = (this.musicStep + 1) % 32;
    };

    tick();
    this.musicTimer = window.setInterval(tick, stepMs);
  }

  private stopMusicLoop(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private playWarmPadChord(freqs: number[], startTime: number, duration: number): void {
    if (!this.ctx || !this.musicGain) return;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 680;
    filter.connect(this.musicGain);

    for (const freq of freqs) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, startTime);

      g.gain.setValueAtTime(0.0001, startTime);
      g.gain.linearRampToValueAtTime(0.065, startTime + 0.45);
      g.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      osc.connect(g);
      g.connect(filter);
      osc.start(startTime);
      osc.stop(startTime + duration + 0.05);
    }
  }

  private playKalimbaNote(freq: number, startTime: number, volume: number, decay: number): void {
    if (!this.ctx || !this.musicGain) return;
    const osc = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    const g2 = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2.98, startTime);

    g.gain.setValueAtTime(0.0001, startTime);
    g.gain.linearRampToValueAtTime(volume, startTime + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, startTime + decay);

    g2.gain.setValueAtTime(0.0001, startTime);
    g2.gain.linearRampToValueAtTime(volume * 0.14, startTime + 0.006);
    g2.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.09);

    osc.connect(g);
    overtone.connect(g2);
    g.connect(this.musicGain);
    g2.connect(this.musicGain);

    osc.start(startTime);
    overtone.start(startTime);
    osc.stop(startTime + decay + 0.03);
    overtone.stop(startTime + 0.12);
  }

  /** Tactile wooden box tap & slide into waiting slot */
  public playBoxTap(isLinked = false): void {
    this.vibrate(10);
    if (!this.sfxEnabled || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(isLinked ? 310 : 360, now);
    osc.frequency.exponentialRampToValueAtTime(isLinked ? 560 : 590, now + 0.065);

    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.28, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.13);

    if (isLinked) {
      const osc2 = this.ctx.createOscillator();
      const g2 = this.ctx.createGain();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(523.25, now + 0.045);
      osc2.frequency.exponentialRampToValueAtTime(698.46, now + 0.11);
      g2.gain.setValueAtTime(0.001, now + 0.045);
      g2.gain.linearRampToValueAtTime(0.18, now + 0.055);
      g2.gain.exponentialRampToValueAtTime(0.0001, now + 0.17);
      osc2.connect(g2);
      g2.connect(this.sfxGain);
      osc2.start(now + 0.045);
      osc2.stop(now + 0.19);
    }
  }

  /** Satisfying ASMR marimba-bubble pop when an ant plucks a pixel cube */
  public playHarvestPop(): void {
    if (!this.sfxEnabled || !this.ctx || !this.sfxGain) return;
    const ms = performance.now();
    if (ms - this.lastPopMs < 58) return;
    if (ms - this.lastPopMs > 420) {
      this.popStreak = 0;
    } else {
      this.popStreak = (this.popStreak + 1) % PENTATONIC_HZ.length;
    }
    this.lastPopMs = ms;

    const now = this.ctx.currentTime;
    const baseFreq = PENTATONIC_HZ[this.popStreak] * (0.985 + Math.random() * 0.03);

    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq * 0.78, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.15, now + 0.042);

    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.17, now + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.085);

    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.095);
  }

  /** Quiet soft burrow bloop when an ant delivers a cube into the nest hole */
  public playNestDrop(): void {
    if (!this.sfxEnabled || !this.ctx || !this.sfxGain) return;
    const ms = performance.now();
    if (ms - this.lastNestMs < 85) return;
    this.lastNestMs = ms;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(160, now + 0.05);

    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.07, now + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);

    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.075);
  }

  /** Bright 2-note chime when a waiting slot box counts down to 0 and pops */
  public playBoxComplete(): void {
    this.vibrate([12, 24, 12]);
    if (!this.sfxEnabled || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const notes = [523.25, 783.99];
    notes.forEach((f, idx) => {
      const t = now + idx * 0.065;
      const osc = this.ctx!.createOscillator();
      const g = this.ctx!.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.24, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
      osc.connect(g);
      g.connect(this.sfxGain!);
      osc.start(t);
      osc.stop(t + 0.3);
    });
  }

  /** Shimmering arpeggio when a Mystery '?' box or board tile reveals its color */
  public playMysteryReveal(): void {
    if (!this.sfxEnabled || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    [587.33, 783.99, 1046.5].forEach((f, idx) => {
      const t = now + idx * 0.045;
      const osc = this.ctx!.createOscillator();
      const g = this.ctx!.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.14, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      osc.connect(g);
      g.connect(this.sfxGain!);
      osc.start(t);
      osc.stop(t + 0.24);
    });
  }

  /** Crisp sparkling bell + click when collecting a key and unlocking a padlock */
  public playKeyUnlock(): void {
    this.vibrate([14, 30, 18]);
    if (!this.sfxEnabled || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    [880, 1174.66, 1567.98].forEach((f, idx) => {
      const t = now + idx * 0.055;
      const osc = this.ctx!.createOscillator();
      const g = this.ctx!.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.2, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);
      osc.connect(g);
      g.connect(this.sfxGain!);
      osc.start(t);
      osc.stop(t + 0.36);
    });
  }

  /** Soft muted wood bump when tapping a locked box or full slots */
  public playBump(): void {
    this.vibrate(25);
    if (!this.sfxEnabled || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(175, now);
    osc.frequency.exponentialRampToValueAtTime(105, now + 0.11);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.24, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  /** Booster activation SFX */
  public playBooster(type: 'extraSlot' | 'shuffle' | 'claw' | 'vacuum'): void {
    this.vibrate([15, 25, 15]);
    if (!this.sfxEnabled || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;

    if (type === 'extraSlot') {
      [440, 587.33, 880].forEach((f, i) => {
        const t = now + i * 0.06;
        const osc = this.ctx!.createOscillator();
        const g = this.ctx!.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.22, t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
        osc.connect(g);
        g.connect(this.sfxGain!);
        osc.start(t);
        osc.stop(t + 0.27);
      });
    } else if (type === 'shuffle') {
      for (let i = 0; i < 6; i++) {
        const t = now + i * 0.042;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(340 + i * 75, t);
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.16, t + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.075);
        osc.connect(g);
        g.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 0.085);
      }
    } else if (type === 'claw') {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(260, now);
      osc.frequency.linearRampToValueAtTime(520, now + 0.18);
      osc.frequency.linearRampToValueAtTime(660, now + 0.3);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.22, now + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.36);
    } else if (type === 'vacuum') {
      // Filtered airy suction whoosh + rising sparkle
      const bufferSize = Math.floor(this.ctx.sampleRate * 0.45);
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * 0.6;
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(320, now);
      bp.frequency.exponentialRampToValueAtTime(1600, now + 0.38);
      bp.Q.value = 2.4;

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.32, now + 0.12);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);

      noise.connect(bp);
      bp.connect(g);
      g.connect(this.sfxGain);
      noise.start(now);
      noise.stop(now + 0.46);
    }
  }

  /** Joyful cozy victory fanfare */
  public playWin(): void {
    this.vibrate([20, 40, 20, 40, 45]);
    if (!this.sfxEnabled || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const notes = [349.23, 440.0, 523.25, 698.46, 880.0, 1046.5];
    notes.forEach((f, idx) => {
      const t = now + idx * 0.085;
      const osc = this.ctx!.createOscillator();
      const g = this.ctx!.createGain();
      osc.type = idx >= 4 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.24, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + (idx === notes.length - 1 ? 0.9 : 0.35));
      osc.connect(g);
      g.connect(this.sfxGain!);
      osc.start(t);
      osc.stop(t + 0.95);
    });
  }

  /** Gentle sympathetic descending chime on jam / slots full */
  public playLose(): void {
    this.vibrate([40, 40, 60]);
    if (!this.sfxEnabled || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    [392.0, 349.23, 293.66].forEach((f, idx) => {
      const t = now + idx * 0.14;
      const osc = this.ctx!.createOscillator();
      const g = this.ctx!.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.2, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);
      osc.connect(g);
      g.connect(this.sfxGain!);
      osc.start(t);
      osc.stop(t + 0.42);
    });
  }
}
