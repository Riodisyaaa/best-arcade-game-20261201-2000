// Synthesised sound effects with WebAudio: no audio files, no network.
// Everything is a short oscillator / noise burst shaped by a gain envelope.
export class SoundBank {
  constructor() {
    this.context = null;
    this.enabled = true;
  }

  // Lazily create the AudioContext on the first user gesture (autoplay policy).
  ensureContext() {
    if (!this.context) {
      try {
        const Ctor = window.AudioContext || window.webkitAudioContext;
        if (Ctor) this.context = new Ctor();
      } catch {
        this.context = null;
      }
    }
    if (this.context && this.context.state === 'suspended') {
      this.context.resume().catch(() => {});
    }
    return this.context;
  }

  // One soft sine blip that slides from `fromHz` to `toHz` over `seconds`.
  blip(fromHz, toHz, seconds, volume) {
    const ctx = this.ensureContext();
    if (!ctx || !this.enabled) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(fromHz, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, toHz), now + seconds);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + seconds + 0.02);
  }

  // A short filtered-noise rustle (used for the hurt thud / wing flutter).
  rustle(seconds, volume, cutoffHz) {
    const ctx = this.ensureContext();
    if (!ctx || !this.enabled) return;
    const now = ctx.currentTime;
    const length = Math.max(1, Math.floor(ctx.sampleRate * seconds));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = cutoffHz;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
    source.connect(filter).connect(gain).connect(ctx.destination);
    source.start(now);
  }

  playCatch(combo) {
    // Pitch climbs with the catch combo: risk and streaks sound rewarding.
    const base = 520 + Math.min(combo, 12) * 36;
    this.blip(base, base * 1.6, 0.12, 0.16);
  }

  playNearMiss() {
    this.blip(880, 1560, 0.09, 0.1);
  }

  playHurt() {
    this.blip(220, 55, 0.28, 0.25);
    this.rustle(0.2, 0.18, 700);
  }

  playWave() {
    this.blip(392, 392, 0.09, 0.12);
    setTimeout(() => this.blip(523, 523, 0.12, 0.12), 90);
  }

  playGameOver() {
    this.blip(392, 392, 0.16, 0.14);
    setTimeout(() => this.blip(311, 311, 0.18, 0.14), 160);
    setTimeout(() => this.blip(233, 180, 0.34, 0.16), 340);
  }
}
