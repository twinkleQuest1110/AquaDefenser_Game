// ============================================================
//  AQUA GUARDIANS – Web Audio API Sound Engine
//  Pure synthesis — no audio files required.
//  Browser autoplay-policy compliant: context is created and
//  resumed on first user interaction, then lazily reused.
// ============================================================

class AudioEngine {
  constructor() {
    this._ctx      = null;
    this._master   = null;
    this._enabled  = true;
    this._volume   = 0.4;   // master volume 0–1
    this._ready    = false;
  }

  // ── Bootstrap (call once per user gesture) ───────────────
  resume() {
    if (!this._ctx) {
      try {
        this._ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        this._ctx = null;
        return;
      }
      this._master = this._ctx.createGain();
      this._master.gain.value = this._volume;
      this._master.connect(this._ctx.destination);
    }
    if (this._ctx.state === 'suspended') {
      this._ctx.resume().catch(() => {});
    }
    this._ready = true;
  }

  get isReady() { return this._ready && !!this._ctx; }

  setEnabled(val) {
    this._enabled = !!val;
    if (this._master) {
      this._master.gain.setTargetAtTime(
        this._enabled ? this._volume : 0,
        this._ctx.currentTime, 0.05
      );
    }
  }

  setVolume(vol) {
    this._volume = Math.max(0, Math.min(1, vol));
    if (this._master && this._enabled) {
      this._master.gain.setTargetAtTime(this._volume, this._ctx.currentTime, 0.05);
    }
  }

  // ── Low-level synthesiser helpers ────────────────────────

  _now() {
    return this._ctx ? this._ctx.currentTime : 0;
  }

  /** Oscillator envelope: type, freq, startT, dur, peakGain */
  _osc(type, freq, startT, dur, peakGain, endGain = 0.0001) {
    if (!this.isReady || !this._enabled) return;
    try {
      const osc  = this._ctx.createOscillator();
      const gain = this._ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, startT);
      gain.gain.setValueAtTime(0.0001, startT);
      gain.gain.linearRampToValueAtTime(peakGain, startT + 0.012);
      gain.gain.exponentialRampToValueAtTime(
        Math.max(endGain, 0.0001), startT + Math.max(dur, 0.03)
      );
      osc.connect(gain);
      gain.connect(this._master);
      osc.start(startT);
      osc.stop(startT + dur + 0.06);
    } catch { /* ignore if context closed */ }
  }

  /** Frequency sweep (pitch bend) */
  _sweep(type, freqStart, freqEnd, startT, dur, peakGain) {
    if (!this.isReady || !this._enabled) return;
    try {
      const osc  = this._ctx.createOscillator();
      const gain = this._ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, startT);
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(freqEnd, 0.1), startT + dur
      );
      gain.gain.setValueAtTime(0.0001, startT);
      gain.gain.linearRampToValueAtTime(peakGain, startT + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, startT + dur);
      osc.connect(gain);
      gain.connect(this._master);
      osc.start(startT);
      osc.stop(startT + dur + 0.06);
    } catch { /* ignore */ }
  }

  /** White-noise burst with optional high-pass filter */
  _noise(startT, dur, peakGain, hpFreq = 300) {
    if (!this.isReady || !this._enabled) return;
    try {
      const sr  = this._ctx.sampleRate;
      const len = Math.ceil(sr * Math.min(dur, 0.6));
      const buf = this._ctx.createBuffer(1, len, sr);
      const d   = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;

      const src = this._ctx.createBufferSource();
      src.buffer = buf;

      const flt = this._ctx.createBiquadFilter();
      flt.type            = 'highpass';
      flt.frequency.value = hpFreq;

      const gain = this._ctx.createGain();
      gain.gain.setValueAtTime(peakGain, startT);
      gain.gain.exponentialRampToValueAtTime(0.0001, startT + dur);

      src.connect(flt);
      flt.connect(gain);
      gain.connect(this._master);
      src.start(startT);
      src.stop(startT + dur + 0.06);
    } catch { /* ignore */ }
  }

  // ── Game Sound Effects ────────────────────────────────────

  /** Coral Shooter fires */
  playCoral() {
    const t = this._now();
    this._osc('sine',     800, t,        0.08, 0.25);
    this._osc('sine',     600, t + 0.03, 0.05, 0.12);
  }

  /** Bubble Blaster fires */
  playBubble() {
    const t = this._now();
    this._sweep('sine', 400, 200, t, 0.12, 0.3);
    this._noise(t + 0.02, 0.07, 0.07, 500);
  }

  /** Electric Turret fires */
  playElectric() {
    const t = this._now();
    this._noise(t, 0.05, 0.4, 2000);
    this._osc('sawtooth', 220, t, 0.07, 0.18);
  }

  /** Harpoon Launcher fires */
  playHarpoon() {
    const t = this._now();
    this._osc('sawtooth', 120, t,       0.14, 0.4);
    this._osc('square',    80, t,       0.07, 0.3);
    this._noise(t, 0.08, 0.3, 200);
  }

  /** Enemy takes a hit */
  playHit() {
    const t = this._now();
    this._noise(t, 0.055, 0.15, 900);
    this._osc('square', 150, t, 0.055, 0.08);
  }

  /** Regular enemy dies */
  playEnemyDeath() {
    const t = this._now();
    this._sweep('sine', 400, 150, t, 0.12, 0.3);
    this._noise(t, 0.1, 0.22, 300);
  }

  /** Boss enemy dies — big dramatic boom */
  playBossDeath() {
    const t = this._now();
    this._osc('sawtooth', 80,  t,        0.5,  0.0001);
    this._osc('square',   50,  t + 0.05, 0.4,  0.0001);
    this._noise(t, 0.5, 0.6, 40);
    this._sweep('sine', 250, 60, t + 0.1, 0.5, 0.3);
  }

  /** Coin earned */
  playCoin() {
    const t = this._now();
    this._osc('sine', 1200, t,        0.07, 0.14);
    this._osc('sine', 1600, t + 0.045, 0.05, 0.1);
  }

  /** Tower placed */
  playTowerPlace() {
    const t = this._now();
    this._osc('sine', 600, t,        0.09, 0.22);
    this._osc('sine', 900, t + 0.06, 0.07, 0.18);
  }

  /** Tower upgraded — ascending arpeggio */
  playUpgrade() {
    const t = this._now();
    [523, 659, 784, 1047].forEach((freq, i) => {
      this._osc('sine', freq, t + i * 0.07, 0.11, 0.28);
    });
  }

  /** Wave begins */
  playWaveStart() {
    const t = this._now();
    this._osc('sawtooth', 110, t,       0.28, 0.28);
    this._osc('sawtooth', 165, t + 0.1, 0.22, 0.28);
    this._osc('sawtooth', 220, t + 0.2, 0.18, 0.28);
  }

  /** Wave cleared — fanfare */
  playWaveComplete() {
    const t = this._now();
    [523, 659, 784, 1047].forEach((freq, i) => {
      this._osc('sine', freq, t + i * 0.1, 0.14, 0.28);
    });
  }

  /** Ocean Core hit by an enemy */
  playCoreHit() {
    const t = this._now();
    this._osc('sine',  60, t, 0.45, 0.5);
    this._osc('sine', 100, t, 0.3,  0.3);
    this._noise(t, 0.2, 0.4, 20);
  }

  /** All waves failed — game over */
  playGameOver() {
    const t = this._now();
    [440, 350, 280, 200].forEach((freq, i) => {
      this._osc('sawtooth', freq, t + i * 0.22, 0.28, 0.28);
    });
  }

  /** All 10 waves survived — victory fanfare */
  playVictory() {
    const t = this._now();
    [523, 659, 784, 659, 1047].forEach((freq, i) => {
      this._osc('sine', freq,     t + i * 0.14, 0.17, 0.28);
      this._osc('sine', freq * 2, t + i * 0.14, 0.055, 0.1);
    });
  }

  /** Bubble blaster area explosion */
  playSplash() {
    const t = this._now();
    this._noise(t, 0.15, 0.32, 150);
    this._osc('sine', 180, t, 0.1, 0.3);
  }

  /** UI button click */
  playClick() {
    const t = this._now();
    this._osc('sine', 900, t, 0.035, 0.1);
  }

  /** Soft UI hover / confirm */
  playConfirm() {
    const t = this._now();
    this._osc('sine', 660, t,        0.06, 0.1);
    this._osc('sine', 880, t + 0.05, 0.05, 0.08);
  }
}

// ── Module-level singleton ───────────────────────────────────
export const audioEngine = new AudioEngine();
