class SoundEngine {
  private ctx: AudioContext | null = null;
  public muted = false;

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as {webkitAudioContext?: typeof AudioContext})
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playBeep(freq = 660, duration = 0.08, type: OscillatorType = 'square', gainVal = 0.05) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(gainVal, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  }

  playMicrobitA() {
    this.playBeep(523.25, 0.07, 'square', 0.045);
  }

  playMicrobitB() {
    this.playBeep(783.99, 0.09, 'square', 0.045);
  }

  playScanSuccess() {
    this.playBeep(587.33, 0.06, 'sine', 0.07);
    window.setTimeout(() => this.playBeep(880, 0.11, 'sine', 0.07), 65);
  }

  playWaterSpray() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    // Soft filtered noise burst for gentle drip/mist
    const bufferSize = ctx.sampleRate * 0.28;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1400;
    filter.Q.value = 1.2;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.11, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.28);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();
  }

  playHealChime() {
    this.playBeep(523.25, 0.09, 'triangle', 0.08);
    window.setTimeout(() => this.playBeep(659.25, 0.09, 'triangle', 0.08), 80);
    window.setTimeout(() => this.playBeep(783.99, 0.16, 'triangle', 0.09), 160);
  }

  playAlertTone() {
    this.playBeep(310, 0.14, 'sawtooth', 0.045);
    window.setTimeout(() => this.playBeep(240, 0.18, 'sawtooth', 0.045), 140);
  }

  playDialogueTalk() {
    this.playBeep(440 + Math.random() * 90, 0.04, 'triangle', 0.035);
  }

  playDoorOpen() {
    this.playBeep(392, 0.07, 'triangle', 0.055);
    window.setTimeout(() => this.playBeep(523.25, 0.09, 'triangle', 0.055), 55);
  }

  playPlantTrample() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const bufferSize = Math.floor(ctx.sampleRate * 0.14);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize) * 0.7;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 920;
    filter.Q.value = 1.6;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.14);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();
  }

  playTrafficImpact() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    // Brief car horn + low thud
    this.playBeep(440, 0.16, 'sawtooth', 0.055);
    this.playBeep(554.37, 0.16, 'sawtooth', 0.045);

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(115, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(38, ctx.currentTime + 0.24);
    gain.gain.setValueAtTime(0.22, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.24);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.24);
  }

  playCarCrash(intensity = 1) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const vol = Math.min(1.2, Math.max(0.35, intensity));

    // 1. Metallic crunch noise burst
    const dur = 0.42;
    const bufferSize = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const env = Math.pow(1 - i / bufferSize, 1.55);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1650, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(340, ctx.currentTime + dur);
    filter.Q.value = 0.9;

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.28 * vol, ctx.currentTime);
    nGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start();

    // 2. Heavy chassis impact thud
    const sub = ctx.createOscillator();
    const sGain = ctx.createGain();
    sub.type = 'triangle';
    sub.frequency.setValueAtTime(145, ctx.currentTime);
    sub.frequency.exponentialRampToValueAtTime(34, ctx.currentTime + 0.32);
    sGain.gain.setValueAtTime(0.32 * vol, ctx.currentTime);
    sGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.32);
    sub.connect(sGain);
    sGain.connect(ctx.destination);
    sub.start();
    sub.stop(ctx.currentTime + 0.32);

    // 3. Fender clang + short horn
    this.playBeep(265, 0.14, 'sawtooth', 0.08 * vol);
    window.setTimeout(() => {
      this.playBeep(440, 0.18, 'sawtooth', 0.045 * vol);
      this.playBeep(554.37, 0.18, 'sawtooth', 0.038 * vol);
    }, 95);
  }
}

export const soundFX = new SoundEngine();
