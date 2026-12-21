/* Zero-dependency Web Audio synthesizer for NEON VANGUARD */
(function () {
  const SoundEngine = {
    ctx: null,
    master: null,
    noiseBuffer: null,
    muted: false,
    lastHitTime: 0,
    lastPickupTime: 0,

    init() {
      if (this.ctx) {
        if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
        return;
      }
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.34;
      this.master.connect(this.ctx.destination);

      // Shared white noise buffer for explosions, shotgun punch, and dashes
      const sampleRate = this.ctx.sampleRate;
      const length = Math.floor(sampleRate * 1.2);
      this.noiseBuffer = this.ctx.createBuffer(1, length, sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    },

    toggleMute() {
      this.muted = !this.muted;
      if (this.master && this.ctx) {
        this.master.gain.setTargetAtTime(this.muted ? 0 : 0.34, this.ctx.currentTime, 0.02);
      }
      return this.muted;
    },

    _ready() {
      return this.ctx && this.master && !this.muted && this.ctx.state === "running";
    },

    _tone(type, freqStart, freqEnd, duration, gainVal, delay = 0) {
      if (!this._ready()) return;
      const t = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(20, freqStart), t);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t + duration);
      }
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(gainVal, t + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(t);
      osc.stop(t + duration + 0.02);
    },

    _noise(duration, filterType, freqStart, freqEnd, gainVal, delay = 0) {
      if (!this._ready() || !this.noiseBuffer) return;
      const t = this.ctx.currentTime + delay;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = filterType;
      filter.frequency.setValueAtTime(Math.max(40, freqStart), t);
      if (freqEnd !== freqStart) {
        filter.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), t + duration);
      }

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(gainVal, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.master);
      src.start(t);
      src.stop(t + duration + 0.02);
    },

    shootPulse() {
      const jitter = 0.94 + Math.random() * 0.12;
      this._tone("sawtooth", 680 * jitter, 170 * jitter, 0.085, 0.16);
      this._tone("square", 1120 * jitter, 420 * jitter, 0.045, 0.07);
      this._noise(0.035, "highpass", 2400, 900, 0.06);
    },

    shootScatter() {
      const jitter = 0.92 + Math.random() * 0.14;
      this._tone("triangle", 220 * jitter, 52, 0.19, 0.32);
      this._tone("sawtooth", 340 * jitter, 90, 0.12, 0.15);
      this._noise(0.22, "bandpass", 1300, 260, 0.28);
    },

    shootRail() {
      this._tone("sawtooth", 1400, 120, 0.28, 0.24);
      this._tone("sine", 2100, 480, 0.24, 0.18);
      this._tone("triangle", 160, 48, 0.3, 0.28);
      this._noise(0.18, "highpass", 1800, 3800, 0.12);
    },

    shootNova() {
      this._tone("triangle", 320, 88, 0.2, 0.26);
      this._tone("sine", 640, 210, 0.16, 0.14);
      this._noise(0.12, "bandpass", 900, 400, 0.14);
    },

    enemyShot() {
      this._tone("triangle", 520, 230, 0.09, 0.07);
    },

    hit() {
      if (!this._ready()) return;
      const now = this.ctx.currentTime;
      if (now - this.lastHitTime < 0.035) return;
      this.lastHitTime = now;
      this._tone("square", 980 + Math.random() * 180, 320, 0.04, 0.06);
    },

    explode(size = 1) {
      const dur = Math.min(0.65, 0.16 + size * 0.16);
      const gain = Math.min(0.4, 0.14 + size * 0.08);
      this._tone("triangle", 150 / Math.sqrt(size), 34, dur, gain);
      this._noise(dur * 1.05, "lowpass", 1600 / Math.sqrt(size) + 400, 120, gain * 0.9);
      if (size >= 1.8) {
        this._tone("sawtooth", 90, 28, dur * 1.25, 0.25);
        this._noise(dur * 1.3, "lowpass", 800, 80, 0.32, 0.04);
      }
    },

    dash() {
      this._noise(0.18, "bandpass", 420, 2800, 0.2);
      this._tone("sine", 260, 620, 0.14, 0.11);
    },

    emp() {
      this._tone("sine", 820, 48, 0.65, 0.34);
      this._tone("sawtooth", 420, 36, 0.58, 0.22);
      this._noise(0.55, "bandpass", 2800, 160, 0.28);
    },

    reload() {
      this._tone("square", 460, 620, 0.055, 0.07);
      this._tone("square", 620, 860, 0.07, 0.08, 0.09);
    },

    emptyClick() {
      this._tone("square", 260, 140, 0.03, 0.06);
    },

    playerHurt() {
      this._tone("sawtooth", 190, 62, 0.22, 0.28);
      this._noise(0.18, "lowpass", 1100, 200, 0.24);
    },

    pickup(kind = "shard") {
      if (!this._ready()) return;
      const now = this.ctx.currentTime;
      if (kind === "shard" && now - this.lastPickupTime < 0.05) return;
      if (kind === "shard") {
        this.lastPickupTime = now;
        const base = 740 + Math.random() * 240;
        this._tone("sine", base, base * 1.35, 0.07, 0.08);
      } else if (kind === "heal") {
        this._tone("sine", 523.25, 523.25, 0.11, 0.15, 0);
        this._tone("sine", 659.25, 659.25, 0.12, 0.15, 0.07);
        this._tone("sine", 783.99, 1046.5, 0.22, 0.18, 0.14);
      } else if (kind === "overdrive") {
        this._tone("sawtooth", 392, 784, 0.16, 0.14, 0);
        this._tone("sawtooth", 587.33, 1174.66, 0.25, 0.16, 0.09);
      } else {
        this._tone("triangle", 520, 1040, 0.14, 0.15);
      }
    },

    waveStart(isBoss = false) {
      if (isBoss) {
        this._tone("sawtooth", 110, 82, 0.42, 0.22, 0);
        this._tone("sawtooth", 104, 72, 0.55, 0.24, 0.32);
        this._tone("square", 220, 110, 0.65, 0.14, 0.32);
      } else {
        this._tone("triangle", 330, 440, 0.12, 0.13, 0);
        this._tone("triangle", 440, 660, 0.18, 0.15, 0.09);
      }
    },

    waveClear() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => {
        this._tone("triangle", n, n, 0.22, 0.13, i * 0.075);
      });
    },

    weaponSwitch() {
      this._tone("triangle", 520, 720, 0.055, 0.08);
    },

    upgradePick() {
      this._tone("sine", 440, 660, 0.14, 0.14, 0);
      this._tone("sine", 660, 880, 0.18, 0.16, 0.07);
      this._tone("triangle", 880, 1320, 0.28, 0.15, 0.14);
    },

    gameOver() {
      this._tone("sawtooth", 240, 110, 0.35, 0.18, 0);
      this._tone("sawtooth", 180, 72, 0.45, 0.2, 0.2);
      this._tone("triangle", 110, 42, 0.7, 0.24, 0.4);
    }
  };

  window.SoundEngine = SoundEngine;
})();
