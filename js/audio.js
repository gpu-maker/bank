export class AudioFX {
  constructor() { this.enabled = true; this.ctx = null; }

  setEnabled(value) { this.enabled = value; }

  play(type = "shot") {
    if (!this.enabled) return;
    try {
      this.ctx ||= new (window.AudioContext || window.webkitAudioContext)();
      if (this.ctx.state === "suspended") this.ctx.resume();
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const now = this.ctx.currentTime;
      osc.connect(gain); gain.connect(this.ctx.destination);
      const settings = type === "shot" ? [95, 42, .09, .13] :
        type === "hit" ? [420, 180, .11, .08] :
        type === "reload" ? [620, 300, .18, .055] : [280, 620, .24, .08];
      osc.type = type === "shot" ? "sawtooth" : "triangle";
      osc.frequency.setValueAtTime(settings[0], now);
      osc.frequency.exponentialRampToValueAtTime(settings[1], now + settings[2]);
      gain.gain.setValueAtTime(settings[3], now);
      gain.gain.exponentialRampToValueAtTime(.001, now + settings[2]);
      osc.start(now); osc.stop(now + settings[2]);
    } catch { /* Audio is optional. */ }
  }
}
