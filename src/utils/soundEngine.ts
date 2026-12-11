class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private isMuted: boolean = false;
  private musicMuted: boolean = false;
  private masterVolume: number = 0.85;
  private musicVolume: number = 0.75;

  private ambienceStarted: boolean = false;
  private jungleGain: GainNode | null = null;
  private caveGain: GainNode | null = null;
  private dripCooldown: number = 0;

  private musicStepTimer: number = 0;
  private musicStep: number = 0;

  private ensureBuses(ctx: AudioContext) {
    if (!this.masterGain) {
      this.masterGain = ctx.createGain();
      this.masterGain.gain.value = this.isMuted ? 0 : this.masterVolume;
      this.masterGain.connect(ctx.destination);
    }
    if (!this.musicGain) {
      this.musicGain = ctx.createGain();
      this.musicGain.gain.value = this.musicMuted ? 0 : this.musicVolume;
      this.musicGain.connect(this.masterGain);
    }
  }

  private getMasterBus(ctx: AudioContext): AudioNode {
    this.ensureBuses(ctx);
    return this.masterGain!;
  }

  private getMusicBus(ctx: AudioContext): AudioNode {
    this.ensureBuses(ctx);
    return this.musicGain!;
  }

  private initContext(): AudioContext | null {
    if (this.isMuted) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx) {
      this.ensureBuses(this.ctx);
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
    }
    return this.ctx;
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (this.ctx) {
      const now = this.ctx.currentTime;
      if (this.masterGain) {
        this.masterGain.gain.setTargetAtTime(muted ? 0 : this.masterVolume, now, 0.04);
      }
      if (muted) {
        if (this.jungleGain) this.jungleGain.gain.setTargetAtTime(0, now, 0.08);
        if (this.caveGain) this.caveGain.gain.setTargetAtTime(0, now, 0.08);
      }
    }
  }

  public setMusicMuted(muted: boolean) {
    this.musicMuted = muted;
    if (this.ctx && this.musicGain) {
      this.musicGain.gain.setTargetAtTime(muted ? 0 : this.musicVolume, this.ctx.currentTime, 0.04);
    }
  }

  public setMasterVolume(vol: number) {
    this.masterVolume = Math.max(0, Math.min(1, vol));
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(
        this.isMuted ? 0 : this.masterVolume,
        this.ctx.currentTime,
        0.03
      );
    }
  }

  public setMusicVolume(vol: number) {
    this.musicVolume = Math.max(0, Math.min(1, vol));
    if (this.ctx && this.musicGain) {
      this.musicGain.gain.setTargetAtTime(
        this.musicMuted ? 0 : this.musicVolume,
        this.ctx.currentTime,
        0.03
      );
    }
  }

  public suspend() {
    if (this.ctx && this.ctx.state === 'running') {
      void this.ctx.suspend();
    }
  }

  public resume() {
    if (this.ctx && !this.isMuted && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
  }

  public startAmbience() {
    const ctx = this.initContext();
    if (!ctx || this.ambienceStarted) return;

    const dur = 3.0;
    const bufferSize = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.025 * white) / 1.025;
      data[i] = lastOut * 2.4;
    }

    const jungleSrc = ctx.createBufferSource();
    jungleSrc.buffer = buffer;
    jungleSrc.loop = true;

    const jungleFilter = ctx.createBiquadFilter();
    jungleFilter.type = 'bandpass';
    jungleFilter.frequency.value = 820;
    jungleFilter.Q.value = 0.85;

    const jungleGain = ctx.createGain();
    jungleGain.gain.value = 0;

    jungleSrc.connect(jungleFilter);
    jungleFilter.connect(jungleGain);
    jungleGain.connect(this.getMasterBus(ctx));
    jungleSrc.start();

    const caveSrc = ctx.createBufferSource();
    caveSrc.buffer = buffer;
    caveSrc.loop = true;

    const caveFilter = ctx.createBiquadFilter();
    caveFilter.type = 'lowpass';
    caveFilter.frequency.value = 165;

    const caveGain = ctx.createGain();
    caveGain.gain.value = 0;

    caveSrc.connect(caveFilter);
    caveFilter.connect(caveGain);
    caveGain.connect(this.getMasterBus(ctx));
    caveSrc.start();

    this.jungleGain = jungleGain;
    this.caveGain = caveGain;
    this.ambienceStarted = true;
  }

  public updateAmbience(active: boolean, caveFactor: number, dt = 0.016) {
    if (!this.ctx || !this.ambienceStarted || !this.jungleGain || !this.caveGain) return;
    const now = this.ctx.currentTime;

    if (!active || this.isMuted) {
      this.jungleGain.gain.setTargetAtTime(0, now, 0.12);
      this.caveGain.gain.setTargetAtTime(0, now, 0.12);
      return;
    }

    const cf = Math.max(0, Math.min(1, caveFactor));
    this.jungleGain.gain.setTargetAtTime(0.036 * (1 - cf), now, 0.25);
    this.caveGain.gain.setTargetAtTime(0.052 * cf, now, 0.25);

    if (cf > 0.55) {
      this.dripCooldown -= dt;
      if (this.dripCooldown <= 0) {
        this.dripCooldown = 2.2 + Math.random() * 3.4;
        this.playCaveDrip();
      }
    }
  }

  public updateMusic(
    active: boolean,
    mode: 'jungle' | 'cave' | 'intense',
    dt: number
  ) {
    if (!active || this.isMuted || this.musicMuted) {
      this.musicStepTimer = 0;
      return;
    }
    const ctx = this.initContext();
    if (!ctx) return;

    const stepInterval = mode === 'intense' ? 0.145 : mode === 'cave' ? 0.24 : 0.185;
    this.musicStepTimer += dt;
    if (this.musicStepTimer < stepInterval) return;
    this.musicStepTimer -= stepInterval;

    const step = this.musicStep % 32;
    this.musicStep = (this.musicStep + 1) % 32;
    const now = ctx.currentTime;

    // 1. Percussão (Bumbo + Conga + Chocalho leve)
    const isKick =
      mode === 'intense'
        ? step % 4 === 0 || step % 8 === 6
        : step % 4 === 0 || step === 14 || step === 30;
    if (isKick) {
      const drumOsc = ctx.createOscillator();
      const drumGain = ctx.createGain();
      drumOsc.type = 'sine';
      drumOsc.frequency.setValueAtTime(mode === 'intense' ? 120 : 102, now);
      drumOsc.frequency.exponentialRampToValueAtTime(40, now + 0.11);
      drumGain.gain.setValueAtTime(mode === 'cave' ? 0.045 : 0.068, now);
      drumGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      drumOsc.connect(drumGain);
      drumGain.connect(this.getMusicBus(ctx));
      drumOsc.start(now);
      drumOsc.stop(now + 0.12);
    }

    if (mode !== 'cave' && (step % 4 === 2 || step === 11 || step === 27)) {
      const congaOsc = ctx.createOscillator();
      const congaGain = ctx.createGain();
      congaOsc.type = 'triangle';
      congaOsc.frequency.setValueAtTime(step % 8 === 2 ? 240 : 285, now);
      congaOsc.frequency.exponentialRampToValueAtTime(145, now + 0.06);
      congaGain.gain.setValueAtTime(0.032, now);
      congaGain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      congaOsc.connect(congaGain);
      congaGain.connect(this.getMusicBus(ctx));
      congaOsc.start(now);
      congaOsc.stop(now + 0.07);
    }

    // 2. Baixo aventuresco (32 passos)
    const jungleBass: Record<number, number> = {
      0: 146.83, 3: 146.83, 4: 174.61, 6: 220.0,
      8: 146.83, 11: 196.0, 12: 174.61, 14: 130.81,
      16: 146.83, 19: 146.83, 20: 233.08, 22: 220.0,
      24: 196.0, 26: 174.61, 28: 164.81, 30: 130.81,
    };
    const caveBass: Record<number, number> = {
      0: 98.0, 6: 116.54, 8: 98.0, 14: 130.81,
      16: 98.0, 22: 110.0, 24: 87.31, 30: 110.0,
    };
    const intenseBass: Record<number, number> = {
      0: 146.83, 2: 146.83, 4: 174.61, 6: 164.81,
      8: 146.83, 10: 146.83, 12: 220.0, 14: 196.0,
      16: 146.83, 18: 146.83, 20: 233.08, 22: 220.0,
      24: 196.0, 26: 174.61, 28: 164.81, 30: 146.83,
    };
    const bassFreq =
      mode === 'cave'
        ? caveBass[step]
        : mode === 'intense'
          ? intenseBass[step]
          : jungleBass[step];
    if (bassFreq) {
      const bOsc = ctx.createOscillator();
      const bGain = ctx.createGain();
      bOsc.type = 'triangle';
      bOsc.frequency.setValueAtTime(bassFreq, now);
      bGain.gain.setValueAtTime(mode === 'cave' ? 0.036 : 0.044, now);
      bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      bOsc.connect(bGain);
      bGain.connect(this.getMusicBus(ctx));
      bOsc.start(now);
      bOsc.stop(now + 0.16);
    }

    // 3. Melodia principal (Marimba / Cristal de Caverna / Tensão)
    const jungleLead: Record<number, number> = {
      0: 293.66, 2: 349.23, 4: 440.0, 7: 392.0,
      10: 349.23, 12: 329.63, 14: 293.66,
      16: 293.66, 18: 349.23, 20: 466.16, 22: 440.0,
      24: 523.25, 26: 440.0, 28: 392.0, 30: 329.63,
    };
    const caveLead: Record<number, number> = {
      2: 587.33, 5: 698.46, 10: 880.0, 14: 659.25,
      18: 587.33, 21: 659.25, 26: 783.99, 29: 554.37,
    };
    const intenseLead: Record<number, number> = {
      0: 440.0, 3: 523.25, 4: 587.33, 7: 523.25,
      8: 440.0, 11: 466.16, 12: 587.33, 15: 659.25,
      16: 440.0, 19: 523.25, 20: 698.46, 23: 659.25,
      24: 587.33, 27: 523.25, 28: 440.0, 30: 392.0,
    };
    const leadFreq =
      mode === 'cave'
        ? caveLead[step]
        : mode === 'intense'
          ? intenseLead[step]
          : jungleLead[step];
    if (leadFreq) {
      const mOsc = ctx.createOscillator();
      const mGain = ctx.createGain();
      mOsc.type = mode === 'intense' ? 'triangle' : 'sine';
      mOsc.frequency.setValueAtTime(leadFreq, now);
      mGain.gain.setValueAtTime(mode === 'cave' ? 0.022 : 0.03, now);
      mGain.gain.exponentialRampToValueAtTime(0.001, now + (mode === 'cave' ? 0.28 : 0.16));
      mOsc.connect(mGain);
      mGain.connect(this.getMusicBus(ctx));
      mOsc.start(now);
      mOsc.stop(now + (mode === 'cave' ? 0.28 : 0.16));
    }
  }

  private playCaveDrip() {
    const ctx = this.initContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const baseFreq = 950 + Math.random() * 480;
    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.45, now + 0.06);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.035, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(gain);
    gain.connect(this.getMasterBus(ctx));
    osc.start(now);
    osc.stop(now + 0.14);
  }

  public playFootstep(inCave: boolean) {
    const ctx = this.initContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = 0.055;
    const bufferSize = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = inCave ? 'lowpass' : 'bandpass';
    filter.frequency.value = inCave ? 320 : 620;
    filter.Q.value = 1.2;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(inCave ? 0.075 : 0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.005, now + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.getMasterBus(ctx));
    src.start(now);
  }

  public playLadderStep() {
    const ctx = this.initContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(210 + Math.random() * 35, now);
    osc.frequency.exponentialRampToValueAtTime(115, now + 0.045);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.005, now + 0.05);
    osc.connect(gain);
    gain.connect(this.getMasterBus(ctx));
    osc.start(now);
    osc.stop(now + 0.05);
  }

  public playSplash() {
    const ctx = this.initContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = 0.28;
    const bufferSize = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 1.4);
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(950, now);
    filter.frequency.exponentialRampToValueAtTime(340, now + dur);
    filter.Q.value = 1.5;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.005, now + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.getMasterBus(ctx));
    src.start(now);
  }

  public playCheckpoint() {
    const ctx = this.initContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [440, 659.25].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t0 = now + idx * 0.07;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.13, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.22);
      osc.connect(gain);
      gain.connect(this.getMasterBus(ctx));
      osc.start(t0);
      osc.stop(t0 + 0.22);
    });
  }

  public playHeal() {
    const ctx = this.initContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 880].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t0 = now + idx * 0.06;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.15, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.22);
      osc.connect(gain);
      gain.connect(this.getMasterBus(ctx));
      osc.start(t0);
      osc.stop(t0 + 0.22);
    });
  }

  public playThunder() {
    const ctx = this.initContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = 1.1;
    const bufferSize = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < bufferSize; i++) {
      const w = Math.random() * 2 - 1;
      last = (last + 0.06 * w) / 1.06;
      data[i] = last * 3.2 * Math.pow(1 - i / bufferSize, 1.2);
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(220, now);
    filter.frequency.exponentialRampToValueAtTime(65, now + dur);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.005, now + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.getMasterBus(ctx));
    src.start(now);
  }

  public playJump() {
    const ctx = this.initContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(170, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.16);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.18);
    osc.connect(gain);
    gain.connect(this.getMasterBus(ctx));
    osc.start(now);
    osc.stop(now + 0.18);
  }

  public playVineSwing() {
    const ctx = this.initContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const bufferSize = Math.floor(ctx.sampleRate * 0.32);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(280, now);
    filter.frequency.exponentialRampToValueAtTime(880, now + 0.14);
    filter.frequency.exponentialRampToValueAtTime(240, now + 0.32);
    filter.Q.value = 3.2;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.26, now + 0.14);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.32);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.getMasterBus(ctx));
    noise.start(now);

    // Jingle curto de balanço, no estilo dos arcades de plataforma dos anos 80
    const vineNotes = [587.33, 739.99, 880.0, 739.99];
    vineNotes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const nGain = ctx.createGain();
      osc.type = 'triangle';
      const t0 = now + idx * 0.07;
      osc.frequency.setValueAtTime(freq, t0);
      nGain.gain.setValueAtTime(0.095, t0);
      nGain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.12);
      osc.connect(nGain);
      nGain.connect(this.getMasterBus(ctx));
      osc.start(t0);
      osc.stop(t0 + 0.12);
    });
  }

  public playCrocSnap() {
    const ctx = this.initContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(135, now);
    osc.frequency.exponentialRampToValueAtTime(36, now + 0.12);
    gain.gain.setValueAtTime(0.25, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.14);
    osc.connect(gain);
    gain.connect(this.getMasterBus(ctx));
    osc.start(now);
    osc.stop(now + 0.14);
  }

  public playTreasure() {
    const ctx = this.initContext();
    if (!ctx) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    const now = ctx.currentTime;
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.065);
      gain.gain.setValueAtTime(0.18, now + idx * 0.065);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.065 + 0.24);
      osc.connect(gain);
      gain.connect(this.getMasterBus(ctx));
      osc.start(now + idx * 0.065);
      osc.stop(now + idx * 0.065 + 0.24);
    });
  }

  public playDamage() {
    const ctx = this.initContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(115, now);
    osc.frequency.linearRampToValueAtTime(42, now + 0.28);
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
    osc.connect(gain);
    gain.connect(this.getMasterBus(ctx));
    osc.start(now);
    osc.stop(now + 0.3);
  }

  public playVictory() {
    const ctx = this.initContext();
    if (!ctx) return;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];
    const now = ctx.currentTime;
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t0 = now + idx * 0.085;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.16, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.36);
      osc.connect(gain);
      gain.connect(this.getMasterBus(ctx));
      osc.start(t0);
      osc.stop(t0 + 0.36);
    });
  }

  public playGameOver() {
    const ctx = this.initContext();
    if (!ctx) return;
    const notes = [392.0, 349.23, 311.13, 261.63];
    const now = ctx.currentTime;
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      const t0 = now + idx * 0.16;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.11, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.32);
      osc.connect(gain);
      gain.connect(this.getMasterBus(ctx));
      osc.start(t0);
      osc.stop(t0 + 0.32);
    });
  }

  public playIdolPickup() {
    const ctx = this.initContext();
    if (!ctx) return;
    const notes = [587.33, 739.99, 880.0, 1174.66, 1479.98];
    const now = ctx.currentTime;
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t0 = now + idx * 0.06;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.17, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.3);
      osc.connect(gain);
      gain.connect(this.getMasterBus(ctx));
      osc.start(t0);
      osc.stop(t0 + 0.3);
    });
  }

  public playPortalOpen() {
    const ctx = this.initContext();
    if (!ctx) return;
    const notes = [392.0, 493.88, 587.33, 783.99, 987.77];
    const now = ctx.currentTime;
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t0 = now + idx * 0.075;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.16, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.36);
      osc.connect(gain);
      gain.connect(this.getMasterBus(ctx));
      osc.start(t0);
      osc.stop(t0 + 0.36);
    });
  }

  public playCrumble() {
    const ctx = this.initContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = 0.26;
    const bufferSize = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(380, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.005, now + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.getMasterBus(ctx));
    src.start(now);
  }

  public playBoulderRumble() {
    const ctx = this.initContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = 0.45;
    const bufferSize = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < bufferSize; i++) {
      const w = Math.random() * 2 - 1;
      last = (last + 0.05 * w) / 1.05;
      data[i] = last * 3.0 * Math.pow(1 - i / bufferSize, 0.7);
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(160, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.005, now + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.getMasterBus(ctx));
    src.start(now);
  }

  public playPowerUp() {
    const ctx = this.initContext();
    if (!ctx) return;
    const notes = [440, 554.37, 659.25, 880];
    const now = ctx.currentTime;
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t0 = now + idx * 0.045;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.15, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.18);
      osc.connect(gain);
      gain.connect(this.getMasterBus(ctx));
      osc.start(t0);
      osc.stop(t0 + 0.18);
    });
  }

  public playShieldBreak() {
    const ctx = this.initContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.24);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.005, now + 0.26);
    osc.connect(gain);
    gain.connect(this.getMasterBus(ctx));
    osc.start(now);
    osc.stop(now + 0.26);
  }

  public playBossHit() {
    const ctx = this.initContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(210, now);
    osc.frequency.exponentialRampToValueAtTime(75, now + 0.18);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.005, now + 0.2);
    osc.connect(gain);
    gain.connect(this.getMasterBus(ctx));
    osc.start(now);
    osc.stop(now + 0.2);
  }

  public playBossDefeat() {
    const ctx = this.initContext();
    if (!ctx) return;
    const notes = [261.63, 392.0, 523.25, 659.25, 783.99, 1046.5];
    const now = ctx.currentTime;
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t0 = now + idx * 0.065;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.18, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.34);
      osc.connect(gain);
      gain.connect(this.getMasterBus(ctx));
      osc.start(t0);
      osc.stop(t0 + 0.34);
    });
  }

  public playStartFanfare() {
    const ctx = this.initContext();
    if (!ctx) return;
    const notes = [440.0, 554.37, 659.25, 880.0];
    const now = ctx.currentTime;
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t0 = now + idx * 0.065;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.14, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.24);
      osc.connect(gain);
      gain.connect(this.getMasterBus(ctx));
      osc.start(t0);
      osc.stop(t0 + 0.24);
    });
  }

  public playSecretWallBreak() {
    const ctx = this.initContext();
    if (!ctx) return;
    this.playCrumble();
    const notes = [523.25, 659.25, 783.99, 1046.5];
    const now = ctx.currentTime;
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t0 = now + 0.08 + idx * 0.055;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.16, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.26);
      osc.connect(gain);
      gain.connect(this.getMasterBus(ctx));
      osc.start(t0);
      osc.stop(t0 + 0.26);
    });
  }

  public playClockTick() {
    const ctx = this.initContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(1180, now);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.035);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
    osc.connect(gain);
    gain.connect(this.getMasterBus(ctx));
    osc.start(now);
    osc.stop(now + 0.045);
  }
}

export const soundEngine = new SoundEngine();
