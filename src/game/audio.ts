/**
 * Procedural Web Audio API Sound and Looping Chiptune Music Engine
 * Zero external assets required. 100% synthesized in real time.
 */

export type MusicMode = 'chiptune' | 'arcade-heartbeat' | 'off';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  
  private isMuted: boolean = false;
  private sfxVolume: number = 0.7;
  private musicVolume: number = 0.5;
  private musicMode: MusicMode = 'chiptune';

  // Thrust rumble oscillator reference
  private thrustOsc: OscillatorNode | null = null;
  private thrustGain: GainNode | null = null;
  private isThrusting: boolean = false;

  // UFO loop sound
  private ufoOsc: OscillatorNode | null = null;
  private ufoGain: GainNode | null = null;
  private isUFOSounding: boolean = false;

  // Chiptune loop scheduler
  private isMusicPlaying: boolean = false;
  private tempoBpm: number = 118;
  private step: number = 0;
  private timerId: number | null = null;

  // Heartbeat pulse state for classic mode
  private heartbeatLow: boolean = false;

  constructor() {
    // Initialized lazily on first user interaction
  }

  public init() {
    if (this.ctx) return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : 1, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.setValueAtTime(this.sfxVolume, this.ctx.currentTime);
      this.sfxGain.connect(this.masterGain);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.setValueAtTime(this.musicVolume, this.ctx.currentTime);
      this.musicGain.connect(this.masterGain);

      // Start music if intended
      if (this.musicMode !== 'off') {
        this.startMusic();
      }
    } catch {
      // AudioContext not supported
    }
  }

  public resume() {
    if (!this.ctx) {
      this.init();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 1, this.ctx.currentTime, 0.05);
    }
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  public setMusicMode(mode: MusicMode) {
    this.musicMode = mode;
    if (mode === 'off') {
      this.stopMusic();
    } else {
      if (!this.isMusicPlaying) {
        this.startMusic();
      }
    }
  }

  public getMusicMode(): MusicMode {
    return this.musicMode;
  }

  public setMusicVolume(val: number) {
    this.musicVolume = Math.max(0, Math.min(1, val));
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(this.musicVolume, this.ctx.currentTime, 0.05);
    }
  }

  public setSfxVolume(val: number) {
    this.sfxVolume = Math.max(0, Math.min(1, val));
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(this.sfxVolume, this.ctx.currentTime, 0.05);
    }
  }

  public getVolumes() {
    return {
      sfx: this.sfxVolume,
      music: this.musicVolume,
      muted: this.isMuted,
      musicMode: this.musicMode,
    };
  }

  /**
   * Adjust tempo based on remaining threat level
   * (e.g. fewer asteroids left = higher tempo for classic tension)
   */
  public setThreatLevel(ratio: number) {
    // ratio: 0.0 (calm) to 1.0 (intense)
    const baseBpm = 110;
    const maxBpm = 160;
    this.tempoBpm = baseBpm + (maxBpm - baseBpm) * Math.max(0, Math.min(1, ratio));
  }

  // --- SOUND EFFECTS ---

  public playLaser(variant: 'normal' | 'spread' | 'rapid' = 'normal') {
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = variant === 'spread' ? 'sawtooth' : 'square';
    
    const startFreq = variant === 'rapid' ? 950 : variant === 'spread' ? 750 : 880;
    const endFreq = 90;
    const duration = variant === 'rapid' ? 0.08 : 0.12;

    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);

    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + duration);
  }

  public playUFOShoot() {
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(1400, now);
    osc.frequency.exponentialRampToValueAtTime(200, now + 0.18);

    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.18);
  }

  public playExplosion(size: 'small' | 'medium' | 'large') {
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const duration = size === 'large' ? 0.7 : size === 'medium' ? 0.45 : 0.25;

    // White noise buffer for crisp explosion rumble
    const bufferSize = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    // Filter
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    const cutoff = size === 'large' ? 450 : size === 'medium' ? 750 : 1200;
    filter.frequency.setValueAtTime(cutoff, now);
    filter.frequency.exponentialRampToValueAtTime(60, now + duration);

    // Deep sub-bass thump
    const subOsc = this.ctx.createOscillator();
    subOsc.type = 'triangle';
    subOsc.frequency.setValueAtTime(size === 'large' ? 140 : 180, now);
    subOsc.frequency.exponentialRampToValueAtTime(30, now + duration);

    const subGain = this.ctx.createGain();
    subGain.gain.setValueAtTime(size === 'large' ? 0.4 : 0.25, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    const noiseGain = this.ctx.createGain();
    const noiseVol = size === 'large' ? 0.45 : size === 'medium' ? 0.35 : 0.25;
    noiseGain.gain.setValueAtTime(noiseVol, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(this.sfxGain);

    subOsc.connect(subGain);
    subGain.connect(this.sfxGain);

    noise.start(now);
    subOsc.start(now);
    noise.stop(now + duration);
    subOsc.stop(now + duration);
  }

  public setThrust(active: boolean) {
    if (!this.ctx || !this.sfxGain) return;
    if (this.isThrusting === active) return;
    this.isThrusting = active;

    const now = this.ctx.currentTime;
    if (active) {
      if (!this.thrustOsc) {
        this.thrustOsc = this.ctx.createOscillator();
        this.thrustOsc.type = 'sawtooth';
        this.thrustOsc.frequency.setValueAtTime(65, now);

        // Lowpass filter for hum
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(120, now);

        this.thrustGain = this.ctx.createGain();
        this.thrustGain.gain.setValueAtTime(0.001, now);
        this.thrustGain.gain.exponentialRampToValueAtTime(0.18, now + 0.08);

        this.thrustOsc.connect(filter);
        filter.connect(this.thrustGain);
        this.thrustGain.connect(this.sfxGain);

        this.thrustOsc.start();
      } else if (this.thrustGain) {
        this.thrustGain.gain.cancelScheduledValues(now);
        this.thrustGain.gain.setTargetAtTime(0.18, now, 0.05);
      }
    } else {
      if (this.thrustGain) {
        this.thrustGain.gain.cancelScheduledValues(now);
        this.thrustGain.gain.setTargetAtTime(0.0001, now, 0.05);
      }
    }
  }

  public playHyperspace() {
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(1800, now + 0.25);
    osc.frequency.exponentialRampToValueAtTime(80, now + 0.45);

    gain.gain.setValueAtTime(0.35, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.45);
  }

  public setUFOSound(active: boolean, isSmall: boolean = false) {
    if (!this.ctx || !this.sfxGain) return;
    if (this.isUFOSounding === active) return;
    this.isUFOSounding = active;

    const now = this.ctx.currentTime;
    if (active) {
      if (!this.ufoOsc) {
        this.ufoOsc = this.ctx.createOscillator();
        this.ufoOsc.type = 'triangle';
        this.ufoOsc.frequency.setValueAtTime(isSmall ? 700 : 380, now);

        // LFO for wavering warble
        const lfo = this.ctx.createOscillator();
        lfo.type = 'sine';
        lfo.frequency.setValueAtTime(isSmall ? 8 : 4.5, now);

        const lfoGain = this.ctx.createGain();
        lfoGain.gain.setValueAtTime(isSmall ? 180 : 90, now);

        lfo.connect(this.ufoOsc.frequency);
        lfo.start();

        this.ufoGain = this.ctx.createGain();
        this.ufoGain.gain.setValueAtTime(0.001, now);
        this.ufoGain.gain.exponentialRampToValueAtTime(0.14, now + 0.1);

        this.ufoOsc.connect(this.ufoGain);
        this.ufoGain.connect(this.sfxGain);

        this.ufoOsc.start();
      }
    } else {
      if (this.ufoGain) {
        this.ufoGain.gain.setTargetAtTime(0.0001, now, 0.08);
        setTimeout(() => {
          if (this.ufoOsc && !this.isUFOSounding) {
            try {
              this.ufoOsc.stop();
              this.ufoOsc.disconnect();
            } catch {}
            this.ufoOsc = null;
            this.ufoGain = null;
          }
        }, 150);
      }
    }
  }

  public playPowerUp() {
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const notes = [440, 554.37, 659.25, 880]; // A Major arpeggio
    notes.forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      const start = now + idx * 0.06;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.2, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.14);

      osc.connect(gain);
      gain.connect(this.sfxGain!);

      osc.start(start);
      osc.stop(start + 0.14);
    });
  }

  public playExtraLife() {
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C E G C
    notes.forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      const start = now + idx * 0.08;

      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.18, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.2);

      osc.connect(gain);
      gain.connect(this.sfxGain!);

      osc.start(start);
      osc.stop(start + 0.2);
    });
  }

  public playShieldHit() {
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(700, now + 0.1);

    gain.gain.setValueAtTime(0.25, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.15);
  }

  // --- MUSIC LOOP ENGINE ---

  public startMusic() {
    if (this.isMusicPlaying) return;
    this.isMusicPlaying = true;
    this.step = 0;
    this.scheduleNextBeat();
  }

  public stopMusic() {
    this.isMusicPlaying = false;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  private scheduleNextBeat = () => {
    if (!this.isMusicPlaying || !this.ctx || !this.musicGain || this.musicMode === 'off') {
      return;
    }

    if (this.musicMode === 'arcade-heartbeat') {
      this.playHeartbeatStep();
      // Calculate interval based on tempo
      const intervalMs = (60 / this.tempoBpm) * 500;
      this.timerId = window.setTimeout(this.scheduleNextBeat, intervalMs);
    } else {
      // 16-step chiptune bar
      this.playChiptuneStep(this.step % 16);
      this.step++;
      const stepDuration = (60 / this.tempoBpm) / 4 * 1000;
      this.timerId = window.setTimeout(this.scheduleNextBeat, stepDuration);
    }
  };

  /**
   * Classic Atari Asteroids two-tone thumping heartbeat
   * Low pitch -> High pitch -> repeats, accelerating with intensity
   */
  private playHeartbeatStep() {
    if (!this.ctx || !this.musicGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    this.heartbeatLow = !this.heartbeatLow;
    const freq = this.heartbeatLow ? 105 : 95;

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.8, now + 0.12);

    gain.gain.setValueAtTime(0.35, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

    osc.connect(gain);
    gain.connect(this.musicGain);

    osc.start(now);
    osc.stop(now + 0.14);
  }

  /**
   * 16-step Synthwave / 8-bit Chiptune loop with bassline, arpeggio melody, and beat
   */
  private playChiptuneStep(stepIndex: number) {
    if (!this.ctx || !this.musicGain) return;
    const now = this.ctx.currentTime;

    // Bassline (Driving 8th notes)
    // Progression: Am -> F -> C -> G
    const chordIndex = Math.floor((this.step / 16) % 4);
    const bassRoots = [110, 87.31, 130.81, 98]; // A2, F2, C3, G2
    const currentRoot = bassRoots[chordIndex];

    if (stepIndex % 2 === 0) {
      const bassOsc = this.ctx.createOscillator();
      const bassGain = this.ctx.createGain();
      bassOsc.type = 'sawtooth';
      
      // Octave bounce on off-beats
      const freq = (stepIndex % 4 === 2) ? currentRoot * 2 : currentRoot;
      bassOsc.frequency.setValueAtTime(freq, now);

      bassGain.gain.setValueAtTime(0.18, now);
      bassGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(450, now);

      bassOsc.connect(filter);
      filter.connect(bassGain);
      bassGain.connect(this.musicGain);

      bassOsc.start(now);
      bassOsc.stop(now + 0.12);
    }

    // Lead Arpeggio (Square wave, sparkling 16th notes)
    // Triads: Am [A, C, E], F [F, A, C], C [C, E, G], G [G, B, D]
    const chords = [
      [440, 523.25, 659.25, 880], // Am
      [349.23, 440, 523.25, 698.46], // F
      [523.25, 659.25, 783.99, 1046.5], // C
      [392, 493.88, 587.33, 783.99], // G
    ];
    const arpeggioNotes = chords[chordIndex];
    const noteFreq = arpeggioNotes[stepIndex % 4];

    const leadOsc = this.ctx.createOscillator();
    const leadGain = this.ctx.createGain();
    leadOsc.type = 'square';
    leadOsc.frequency.setValueAtTime(noteFreq, now);

    leadGain.gain.setValueAtTime(0.08, now);
    leadGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    leadOsc.connect(leadGain);
    leadGain.connect(this.musicGain);

    leadOsc.start(now);
    leadOsc.stop(now + 0.08);

    // Kick on steps 0, 8 (4/4 beat)
    if (stepIndex === 0 || stepIndex === 8) {
      const kickOsc = this.ctx.createOscillator();
      const kickGain = this.ctx.createGain();
      kickOsc.type = 'sine';
      kickOsc.frequency.setValueAtTime(140, now);
      kickOsc.frequency.exponentialRampToValueAtTime(35, now + 0.09);

      kickGain.gain.setValueAtTime(0.3, now);
      kickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

      kickOsc.connect(kickGain);
      kickGain.connect(this.musicGain);

      kickOsc.start(now);
      kickOsc.stop(now + 0.09);
    }

    // Snare/Hat on steps 4, 12
    if (stepIndex === 4 || stepIndex === 12) {
      const bufferSize = Math.floor(this.ctx.sampleRate * 0.07);
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const snare = this.ctx.createBufferSource();
      snare.buffer = buffer;

      const snareFilter = this.ctx.createBiquadFilter();
      snareFilter.type = 'highpass';
      snareFilter.frequency.setValueAtTime(1500, now);

      const snareGain = this.ctx.createGain();
      snareGain.gain.setValueAtTime(0.12, now);
      snareGain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);

      snare.connect(snareFilter);
      snareFilter.connect(snareGain);
      snareGain.connect(this.musicGain);

      snare.start(now);
      snare.stop(now + 0.07);
    }
  }
}

export const soundEngine = new SoundEngine();
