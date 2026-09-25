// ==============================================================================
// TENPO SYNTHESIZED AUDIO ENGINE (Web Audio API)
// 100% Procedural synthesis: Zero external audio assets, zero copyright risk.
// ==============================================================================

export type AmbientTrackId =
  | 'brown_noise'
  | 'white_noise'
  | 'rain'
  | 'fireplace'
  | 'coffee_shop'
  | 'night_forest';

export type ChimeSoundId = 'singing_bowl' | 'wooden_block' | 'gentle_bell' | 'silent_flash';

interface ActiveTrackNodes {
  source: AudioNode;
  gain: GainNode;
  filter?: BiquadFilterNode;
  extraNodes?: AudioNode[];
  timerId?: any;
}

class AudioManager {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private tracks: Map<AmbientTrackId, ActiveTrackNodes> = new Map();
  private trackVolumes: Map<AmbientTrackId, number> = new Map();
  private isMuted: boolean = false;
  private masterVolume: number = 0.7;

  constructor() {
    // Initial default track volumes
    const trackIds: AmbientTrackId[] = [
      'brown_noise',
      'white_noise',
      'rain',
      'fireplace',
      'coffee_shop',
      'night_forest',
    ];
    trackIds.forEach((id) => this.trackVolumes.set(id, 0));
  }

  // Ensure AudioContext is initialized and unlocked on user gesture
  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : this.masterVolume, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    return this.ctx;
  }

  public initOnGesture(): void {
    if (typeof window === 'undefined') return;
    this.ensureContext();
  }

  // Set Master Volume (0.0 to 1.0)
  public setMasterVolume(vol: number): void {
    this.masterVolume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx) {
      const target = this.isMuted ? 0 : this.masterVolume;
      this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.05);
    }
  }

  // Toggle Mute All
  public setMuteAll(muted: boolean): void {
    this.isMuted = muted;
    if (this.masterGain && this.ctx) {
      const target = this.isMuted ? 0 : this.masterVolume;
      this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.05);
    }
  }

  // Set individual track volume (0.0 to 1.0)
  public setTrackVolume(id: AmbientTrackId, volume: number): void {
    const vol = Math.max(0, Math.min(1, volume));
    this.trackVolumes.set(id, vol);

    if (vol <= 0.01) {
      this.stopTrack(id);
      return;
    }

    if (!this.tracks.has(id)) {
      this.startTrack(id);
    }

    const active = this.tracks.get(id);
    if (active && this.ctx) {
      active.gain.gain.setTargetAtTime(vol, this.ctx.currentTime, 0.05);
    }
  }

  public getTrackVolume(id: AmbientTrackId): number {
    return this.trackVolumes.get(id) ?? 0;
  }

  // Start specific synthesized ambient track
  private startTrack(id: AmbientTrackId): void {
    const ctx = this.ensureContext();
    if (!this.masterGain) return;

    if (this.tracks.has(id)) {
      this.stopTrack(id);
    }

    const trackGain = ctx.createGain();
    const currentVol = this.trackVolumes.get(id) || 0;
    trackGain.gain.setValueAtTime(currentVol, ctx.currentTime);
    trackGain.connect(this.masterGain);

    switch (id) {
      case 'white_noise':
        this.startWhiteNoise(ctx, trackGain, id);
        break;
      case 'brown_noise':
        this.startBrownNoise(ctx, trackGain, id);
        break;
      case 'rain':
        this.startRain(ctx, trackGain, id);
        break;
      case 'fireplace':
        this.startFireplace(ctx, trackGain, id);
        break;
      case 'coffee_shop':
        this.startCoffeeShop(ctx, trackGain, id);
        break;
      case 'night_forest':
        this.startNightForest(ctx, trackGain, id);
        break;
    }
  }

  // Stop track and cleanly disconnect nodes
  public stopTrack(id: AmbientTrackId): void {
    const active = this.tracks.get(id);
    if (!active) return;

    if (active.timerId) {
      clearInterval(active.timerId);
    }

    try {
      if ((active.source as any).stop) {
        (active.source as any).stop();
      }
      active.source.disconnect();
      active.gain.disconnect();
      if (active.filter) active.filter.disconnect();
      if (active.extraNodes) {
        active.extraNodes.forEach((node) => {
          try {
            if ((node as any).stop) (node as any).stop();
            node.disconnect();
          } catch {}
        });
      }
    } catch (err) {
      // Clean disconnect
    }

    this.tracks.delete(id);
  }

  // --- PROCEDURAL GENERATORS ---

  private startWhiteNoise(ctx: AudioContext, gainNode: GainNode, id: AmbientTrackId) {
    const bufferSize = 2 * ctx.sampleRate;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const whiteNoise = ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;
    whiteNoise.loop = true;

    // Gentle high-shelf to reduce harshness
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(8000, ctx.currentTime);

    whiteNoise.connect(filter);
    filter.connect(gainNode);
    whiteNoise.start(0);

    this.tracks.set(id, { source: whiteNoise, gain: gainNode, filter });
  }

  private startBrownNoise(ctx: AudioContext, gainNode: GainNode, id: AmbientTrackId) {
    const bufferSize = 2 * ctx.sampleRate;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      output[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = output[i];
      output[i] *= 3.5; // Gain compensation
    }

    const brownNoise = ctx.createBufferSource();
    brownNoise.buffer = noiseBuffer;
    brownNoise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(600, ctx.currentTime);

    brownNoise.connect(filter);
    filter.connect(gainNode);
    brownNoise.start(0);

    this.tracks.set(id, { source: brownNoise, gain: gainNode, filter });
  }

  private startRain(ctx: AudioContext, gainNode: GainNode, id: AmbientTrackId) {
    const bufferSize = 3 * ctx.sampleRate;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;

    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      output[i] = (b0 + b1 + b2) * 0.5;
    }

    const rainSource = ctx.createBufferSource();
    rainSource.buffer = noiseBuffer;
    rainSource.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, ctx.currentTime);

    rainSource.connect(filter);
    filter.connect(gainNode);
    rainSource.start(0);

    this.tracks.set(id, { source: rainSource, gain: gainNode, filter });
  }

  private startFireplace(ctx: AudioContext, gainNode: GainNode, id: AmbientTrackId) {
    // 1. Warm brown noise bed
    const bufferSize = 2 * ctx.sampleRate;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      output[i] = (lastOut + 0.03 * white) / 1.03;
      lastOut = output[i];
    }
    const rumbleSource = ctx.createBufferSource();
    rumbleSource.buffer = noiseBuffer;
    rumbleSource.loop = true;

    const rumbleFilter = ctx.createBiquadFilter();
    rumbleFilter.type = 'lowpass';
    rumbleFilter.frequency.setValueAtTime(320, ctx.currentTime);

    rumbleSource.connect(rumbleFilter);
    rumbleFilter.connect(gainNode);
    rumbleSource.start(0);

    // 2. Randomized wood crackles & pops
    const timerId = setInterval(() => {
      if (!this.ctx || this.trackVolumes.get(id) === 0) return;
      if (Math.random() < 0.45) {
        const popOsc = this.ctx.createOscillator();
        const popGain = this.ctx.createGain();
        popOsc.type = 'triangle';
        popOsc.frequency.setValueAtTime(200 + Math.random() * 800, this.ctx.currentTime);
        popOsc.frequency.exponentialRampToValueAtTime(40, this.ctx.currentTime + 0.04);

        popGain.gain.setValueAtTime(0.3 * Math.random(), this.ctx.currentTime);
        popGain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.035);

        popOsc.connect(popGain);
        popGain.connect(gainNode);
        popOsc.start(this.ctx.currentTime);
        popOsc.stop(this.ctx.currentTime + 0.04);
      }
    }, 120);

    this.tracks.set(id, {
      source: rumbleSource,
      gain: gainNode,
      filter: rumbleFilter,
      timerId,
    });
  }

  private startCoffeeShop(ctx: AudioContext, gainNode: GainNode, id: AmbientTrackId) {
    const bufferSize = 4 * ctx.sampleRate;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const murmur = ctx.createBufferSource();
    murmur.buffer = noiseBuffer;
    murmur.loop = true;

    // Modulated band-pass filter to sound like distant chatter
    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.setValueAtTime(650, ctx.currentTime);
    bandpass.Q.setValueAtTime(2.5, ctx.currentTime);

    murmur.connect(bandpass);
    bandpass.connect(gainNode);
    murmur.start(0);

    this.tracks.set(id, { source: murmur, gain: gainNode, filter: bandpass });
  }

  private startNightForest(ctx: AudioContext, gainNode: GainNode, id: AmbientTrackId) {
    // 1. Gentle night wind breeze
    const bufferSize = 3 * ctx.sampleRate;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const windSource = ctx.createBufferSource();
    windSource.buffer = noiseBuffer;
    windSource.loop = true;

    const windFilter = ctx.createBiquadFilter();
    windFilter.type = 'lowpass';
    windFilter.frequency.setValueAtTime(450, ctx.currentTime);

    windSource.connect(windFilter);
    windFilter.connect(gainNode);
    windSource.start(0);

    // 2. Synthesized cricket chirps
    const timerId = setInterval(() => {
      if (!this.ctx || this.trackVolumes.get(id) === 0) return;
      if (Math.random() < 0.6) {
        const cricket = this.ctx.createOscillator();
        const cricketGain = this.ctx.createGain();
        cricket.type = 'sine';
        cricket.frequency.setValueAtTime(4600 + Math.random() * 300, this.ctx.currentTime);

        cricketGain.gain.setValueAtTime(0.04, this.ctx.currentTime);
        cricketGain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.12);

        cricket.connect(cricketGain);
        cricketGain.connect(gainNode);
        cricket.start(this.ctx.currentTime);
        cricket.stop(this.ctx.currentTime + 0.13);
      }
    }, 400);

    this.tracks.set(id, {
      source: windSource,
      gain: gainNode,
      filter: windFilter,
      timerId,
    });
  }

  // --- SYNTHESIZED CHIMES (End of Session) ---

  public playChime(chimeId: ChimeSoundId, onFlashVisual?: () => void): void {
    if (chimeId === 'silent_flash') {
      if (onFlashVisual) onFlashVisual();
      return;
    }

    const ctx = this.ensureContext();
    const now = ctx.currentTime;

    switch (chimeId) {
      case 'singing_bowl': {
        // Multi-harmonic singing bowl with warm decay
        const freqs = [310, 620, 930, 1550];
        const amps = [0.4, 0.25, 0.12, 0.05];

        freqs.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now);

          gain.gain.setValueAtTime(amps[idx], now);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.8);

          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 4.0);
        });
        break;
      }

      case 'wooden_block': {
        // Fast pitch-dropped percussive wood resonator
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.exponentialRampToValueAtTime(220, now + 0.15);

        gain.gain.setValueAtTime(0.5, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.2);
        break;
      }

      case 'gentle_bell': {
        // Two chime notes (E5 & B5)
        const notes = [659.25, 987.77];
        notes.forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const noteStart = now + i * 0.18;
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, noteStart);

          gain.gain.setValueAtTime(0.35, noteStart);
          gain.gain.exponentialRampToValueAtTime(0.0001, noteStart + 2.4);

          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(noteStart);
          osc.stop(noteStart + 2.5);
        });
        break;
      }
    }
  }
}

// Export Singleton Instance
export const audioManager = typeof window !== 'undefined' ? new AudioManager() : ({} as AudioManager);
