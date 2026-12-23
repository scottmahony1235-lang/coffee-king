// Everything you hear is synthesised live with Web Audio: no sound files.
const AudioFX = {
  ctx: null, last: {},
  unlock() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {}); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const c = this.ctx = new AC();
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5; comp.attack.value = 0.004; comp.release.value = 0.18;
    this.master = c.createGain(); const lift = c.createGain(), lim = c.createDynamicsCompressor(); lift.gain.value = 2.3; lim.threshold.value = -5; lim.knee.value = 3; lim.ratio.value = 20; lim.attack.value = 0.002; lim.release.value = 0.12; this.master.connect(comp); comp.connect(lift); lift.connect(lim); lim.connect(c.destination);
    this.sfx = c.createGain(); this.sfx.connect(this.master);
    this.music = c.createGain();
    this.musicLP = c.createBiquadFilter(); this.musicLP.type = 'lowpass'; this.musicLP.frequency.value = 9000; this.musicLP.Q.value = 0.3;
    this.music.connect(this.musicLP); this.musicLP.connect(this.master);
    const len = Math.floor(c.sampleRate * 1.9), ir = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
    this.verb = c.createConvolver(); this.verb.buffer = ir;
    const vg = c.createGain(); vg.gain.value = 0.32; this.verb.connect(vg); vg.connect(this.master);
    this.noise = c.createBuffer(1, c.sampleRate, c.sampleRate);
    const nd = this.noise.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    const rl = c.sampleRate * 5, rb = c.createBuffer(1, rl, c.sampleRate), rd = rb.getChannelData(0); for (let i = 0; i < rl; i++) rd[i] = Math.random() * 2 - 1;
    const rs = c.createBufferSource(), rf = c.createBiquadFilter(), rh = c.createBiquadFilter(); this.rain = c.createGain(); this.rain.gain.value = 0; rs.buffer = rb; rs.loop = true; rf.type = 'lowpass'; rf.frequency.value = 2600; rf.Q.value = 0.2; rh.type = 'highpass'; rh.frequency.value = 260; rs.connect(rf); rf.connect(rh); rh.connect(this.rain); this.rain.connect(this.sfx); rs.start();
    this.applyVolumes(); Music.start();
  },
  applyVolumes() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime, s = saveData.settings;
    this.master.gain.setTargetAtTime(saveData.muted ? 0 : 1, t, 0.03);
    this.sfx.gain.setTargetAtTime(s.sfx * s.sfx * 1.3, t, 0.03);
    this.music.gain.setTargetAtTime(Math.pow(s.music, 1.5) * 0.75, t, 0.08);
  },
  gate(key, ms) { const n = performance.now(); if (n - (this.last[key] || 0) < ms) return false; this.last[key] = n; return true; },
  tone(freq, dur, type = 'sine', vol = 0.1, delay = 0, slideTo = null, wet = 0.25) {
    if (saveData.muted || !this.ctx) return;
    const c = this.ctx, t = c.currentTime + delay, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(this.sfx);
    if (wet) { const w = c.createGain(); w.gain.value = wet; g.connect(w); w.connect(this.verb); }
    o.start(t); o.stop(t + dur + 0.05);
  },
  hiss(dur, freq, q = 1, vol = 0.1, delay = 0, type = 'bandpass', slideTo = null) {
    if (saveData.muted || !this.ctx) return;
    const c = this.ctx, t = c.currentTime + delay, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noise; s.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(freq, t);
    if (slideTo) f.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.sfx); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
  },
  bell(freq, dur, vol, delay = 0) { this.tone(freq, dur, 'sine', vol, delay, null, 0.5); this.tone(freq * 2.76, dur * 0.45, 'sine', vol * 0.35, delay, null, 0.5); this.tone(freq * 5.4, dur * 0.2, 'sine', vol * 0.15, delay, null, 0.4); },

  tap() { this.tone(620, 0.05, 'triangle', 0.09, 0, 880, 0.1); this.hiss(0.02, 4200, 1, 0.05); },
  open() { this.tone(340, 0.13, 'sine', 0.1, 0, 680); this.hiss(0.14, 900, 0.8, 0.04, 0, 'bandpass', 2600); },
  close() { this.tone(560, 0.1, 'sine', 0.08, 0, 300); },
  error() { this.tone(210, 0.12, 'triangle', 0.12, 0, 160, 0.05); this.tone(180, 0.14, 'triangle', 0.1, 0.09, 140, 0.05); },
  pop() { this.tone(420, 0.09, 'triangle', 0.12, 0, 820); },
  stack(n = 1) { if (!this.gate('stack', 35)) return; const f = 380 * Math.pow(1.045, Math.min(n, 18)); this.tone(f, 0.075, 'sine', 0.13, 0, f * 1.5, 0.12); this.hiss(0.025, 3200, 2, 0.05); },
  drop(n = 1) { if (!this.gate('drop', 35)) return; const f = 620 * Math.pow(0.975, Math.min(n, 18)); this.tone(f, 0.07, 'triangle', 0.09, 0, f * 0.7, 0.12); this.hiss(0.03, 1800, 2, 0.06); },
  cash(streak = 0) {
    if (!this.gate('cash', 42)) return;
    const scale = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24], f = 720 * Math.pow(2, scale[Math.min(streak, 10)] / 12);
    this.bell(f, 0.16, 0.075); this.hiss(0.035, 6500, 1.5, 0.035); this.sleighBell();
  },
  register() { if (!this.gate('reg', 70)) return; this.hiss(0.05, 2600, 2, 0.07); this.bell(1318, 0.34, 0.07, 0.03); this.bell(1760, 0.4, 0.05, 0.075); },
  perfect() { [1046, 1318, 1568].forEach((f, i) => this.bell(f, 0.3, 0.055, 0.05 * i)); },
  sad() { this.tone(330, 0.2, 'triangle', 0.1, 0, 290); this.tone(247, 0.34, 'triangle', 0.1, 0.17, 190); },
  wipe() { this.hiss(0.13, 1500, 1.2, 0.1, 0, 'bandpass', 3400); this.hiss(0.13, 3000, 1.2, 0.08, 0.13, 'bandpass', 1300); this.tone(1180, 0.14, 'sine', 0.05, 0.2, 1600, 0.4); },
  honk() { if (!this.gate('honk', 900)) return; [[392, 0], [392, 0.15]].forEach(([f, d]) => { this.tone(f, 0.1, 'square', 0.034, d); this.tone(f * 1.26, 0.1, 'square', 0.034, d); }); },
  padTick(pct = 0) { if (!this.gate('pad', 48)) return; this.tone(420 + clamp(pct, 0, 1) * 620, 0.05, 'triangle', 0.075, 0, null, 0.08); },
  trash() { this.hiss(0.12, 700, 0.8, 0.13, 0, 'lowpass', 220); this.tone(150, 0.1, 'triangle', 0.12, 0.05, 80, 0); },
  step() { if (!this.gate('step', 150)) return; this.hiss(0.05, rand(500, 900), 1.2, 0.11); },
  steam() { if (!this.gate('steam', 1400)) return; this.hiss(0.55, 5200, 0.7, 0.03, 0, 'bandpass', 3000); },
  unlockFanfare() { this.tone(98, 0.4, 'sine', 0.26, 0, 49, 0); this.hiss(0.3, 300, 0.5, 0.1, 0, 'lowpass'); [523, 659, 784, 1046, 1318].forEach((f, i) => this.bell(f, 0.42, 0.075, 0.06 + i * 0.065)); this.sleighBell(); },
  lvlUp() { [[392, 494, 587], [523, 659, 784], [784, 988, 1175]].forEach((ch, i) => ch.forEach(f => this.tone(f, i === 2 ? 0.8 : 0.17, 'triangle', 0.07, i * 0.15, null, 0.5))); [1568, 1976, 2349].forEach((f, i) => this.bell(f, 0.5, 0.035, 0.42 + i * 0.07)); this.sleighBell(); },
  rush() { [440, 554, 659, 880].forEach((f, i) => this.tone(f, 0.13, 'sawtooth', 0.07, i * 0.085, null, 0.3)); this.hiss(0.5, 400, 0.8, 0.07, 0, 'bandpass', 4500); },
  doorbell() { if (!this.gate('door', 1500)) return; this.bell(1568, 0.5, 0.028); this.bell(1318, 0.6, 0.026, 0.13); },
  meow() { this.tone(620, 0.16, 'triangle', 0.09, 0, 900, 0.3); this.tone(900, 0.24, 'triangle', 0.08, 0.14, 520, 0.3); },
  rainLevel(k) { if (this.rain && Math.abs(k - (this._rk || 0)) > 0.01) { this._rk = k; this.rain.gain.setTargetAtTime(k * 0.075, this.ctx.currentTime, 0.4); } },
  thunder() { this.hiss(3.2, 150, 0.5, 0.42, 0.2, 'lowpass', 45); this.hiss(2.2, 90, 0.6, 0.34, 1.1, 'lowpass', 40); },
  shutter() { this.hiss(0.03, 3800, 1.5, 0.2); this.hiss(0.05, 2200, 1.5, 0.16, 0.085); this.tone(1400, 0.03, 'square', 0.02, 0, 700, 0); },
  tick() { this.tone(1500, 0.035, 'square', 0.06, 0, 900, 0); this.hiss(0.03, 5000, 2, 0.14); },
  sleighBell() {
    const h = getActiveHoliday(); if (!h || h.id !== 'christmas' || !this.gate('sleigh', 220)) return;
    [3520, 4186, 4699].forEach((f, i) => this.tone(f, 0.12, 'sine', 0.011, i * 0.022, null, 0.5));
  }
};

const Music = {
  timer: null, step: 0, next: 0, motif: null,
  // prog: four chords as semitones above the root; lead: timbre of the melody
  styles: [
    { bpm: 78, root: 57, prog: [[0, 3, 7, 10, 14], [5, 8, 12, 15, 19], [10, 14, 17, 21], [3, 7, 10, 14]], lead: 'ep', swing: 0.2 },
    { bpm: 92, root: 60, prog: [[0, 4, 7, 11], [9, 12, 16, 19], [5, 9, 12, 16], [7, 11, 14, 17]], lead: 'vibe', swing: 0.12 },
    { bpm: 84, root: 55, prog: [[0, 4, 7, 9], [5, 9, 12, 14], [2, 5, 9, 12], [7, 11, 14, 17]], lead: 'pluck', swing: 0.24 },
    { bpm: 96, root: 58, prog: [[0, 4, 7, 10], [5, 9, 12, 15], [0, 4, 7, 10], [7, 11, 14, 17]], lead: 'ep', swing: 0.3 },
    { bpm: 74, root: 62, prog: [[0, 4, 7, 11, 14], [4, 7, 11, 14], [9, 12, 16, 19], [2, 5, 9, 12]], lead: 'vibe', swing: 0.15 },
    { bpm: 72, root: 57, prog: [[0, 3, 7, 14], [8, 12, 15, 19], [3, 7, 10, 14], [10, 14, 17]], lead: 'pluck', swing: 0.1 },
    { bpm: 100, root: 60, prog: [[0, 4, 7, 9], [5, 9, 12, 16], [7, 11, 14, 17], [0, 4, 7, 12]], lead: 'pluck', swing: 0.08 },
    { bpm: 90, root: 63, prog: [[0, 4, 7, 11, 14], [9, 12, 16, 19], [2, 5, 9, 12], [7, 10, 14, 17]], lead: 'vibe', swing: 0.14 }
  ],
  start() { if (this.timer) return; this.next = AudioFX.ctx.currentTime + 0.15; this.newMotif(); this.timer = setInterval(() => this.pump(), 60); },
  newMotif() {
    const pent = [0, 3, 5, 7, 10, 12, 15], mk = () => Array.from({ length: 16 }, (_, i) => Math.random() < (i % 4 === 0 ? 0.5 : i % 2 === 0 ? 0.32 : 0.1) ? pick(pent) : null);
    const a = mk(), b = mk(); this.motif = [a, a, b, a];
  },
  pump() {
    const c = AudioFX.ctx; if (!c || c.state !== 'running') return;
    if (saveData.muted || saveData.settings.music < 0.01 || document.hidden) { this.next = c.currentTime + 0.1; return; }
    if (this.next < c.currentTime) this.next = c.currentTime + 0.05;
    const night = getDayPhase().night;
    AudioFX.musicLP.frequency.setTargetAtTime(paused ? 900 : 9500 - night * 5200, c.currentTime, 0.35);
    while (this.next < c.currentTime + 0.25) { this.play(this.next); }
  },
  play(t) {
    const st = this.styles[SHOP_LOOKS[saveData.currentShop].music], s16 = 60 / (st.bpm * (rushActive ? 1.18 : 1)) / 4;
    const i = this.step % 16, bar = Math.floor(this.step / 16), chord = st.prog[bar % 4], sw = i % 2 ? s16 * st.swing : 0, at = t + sw;
    const quiet = !started;
    if (i === 0 || (i === 10 && bar % 2)) chord.forEach((n, k) => this.ep(this.hz(st.root + n), at + k * 0.012, i === 0 ? s16 * 9 : s16 * 5, 0.05));
    if (i === 0 || i === 7 || (i === 10 && !(bar % 2)) || i === 14 && bar % 4 === 3) this.bass(this.hz(st.root - 24 + chord[0] + (i === 7 ? 7 : 0)), at, s16 * (i === 0 ? 5 : 2.4), 0.2);
    if (!quiet) {
      if (i === 0 || i === 10 || (rushActive && i % 4 === 0)) this.kick(at, 0.34);
      if (i === 4 || i === 12) this.snare(at, 0.12);
      if (i % 2 === 0 || rushActive) this.hat(at, (i % 4 === 2 ? 0.05 : 0.028) * (0.8 + Math.random() * 0.4));
    }
    const sec = Math.floor(bar / 4) % 4, note = this.motif[bar % 4][i];
    if (note !== null && sec !== 3 && (sec !== 0 || i % 4 === 0)) this.lead(st.lead, this.hz(st.root + 12 + note + (st.prog[bar % 4][1] - st.prog[bar % 4][0] === 4 && note === 3 ? 1 : 0)), at, 0.055);
    this.next += s16; this.step++;
    if (this.step % 256 === 0) this.newMotif();
  },
  hz: n => 440 * Math.pow(2, (n - 69) / 12),
  env(t, a, d, v, wet = 0.35) {
    const c = AudioFX.ctx, g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
    g.connect(AudioFX.music); if (wet) { const w = c.createGain(); w.gain.value = wet * saveData.settings.music; g.connect(w); w.connect(AudioFX.verb); } return g;
  },
  osc(type, f, t, d, out) { const o = AudioFX.ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.connect(out); o.start(t); o.stop(t + d + 0.1); return o; },
  ep(f, t, d, v) {
    const c = AudioFX.ctx, g = this.env(t, 0.012, d, v), car = this.osc('sine', f, t, d, g), mg = c.createGain();
    mg.gain.setValueAtTime(f * 1.4, t); mg.gain.exponentialRampToValueAtTime(f * 0.12, t + d * 0.5); mg.connect(car.frequency); this.osc('sine', f * 2, t, d, mg);
  },
  lead(kind, f, t, v) {
    if (kind === 'ep') return this.ep(f, t, 0.7, v);
    if (kind === 'vibe') { const g = this.env(t, 0.004, 0.9, v, 0.6); this.osc('sine', f, t, 0.9, g); const g2 = this.env(t, 0.002, 0.22, v * 0.5, 0.4); this.osc('sine', f * 4, t, 0.25, g2); return; }
    const g = this.env(t, 0.003, 0.42, v * 1.1, 0.5), lp = AudioFX.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(f * 7, t); lp.frequency.exponentialRampToValueAtTime(f * 1.4, t + 0.3); lp.connect(g); this.osc('triangle', f, t, 0.42, lp); this.osc('sawtooth', f * 1.003, t, 0.12, lp);
  },
  bass(f, t, d, v) { const g = this.env(t, 0.012, d, v, 0); this.osc('sine', f, t, d, g); const g2 = this.env(t, 0.008, d * 0.5, v * 0.25, 0); this.osc('triangle', f * 2, t, d * 0.5, g2); },
  kick(t, v) { const g = this.env(t, 0.003, 0.2, v, 0), o = this.osc('sine', 120, t, 0.2, g); o.frequency.exponentialRampToValueAtTime(42, t + 0.12); },
  nz(t, d, v, type, f, q) { const c = AudioFX.ctx, s = c.createBufferSource(), b = c.createBiquadFilter(), g = this.env(t, 0.002, d, v, 0.12); s.buffer = AudioFX.noise; b.type = type; b.frequency.value = f; b.Q.value = q; s.connect(b); b.connect(g); s.start(t, Math.random() * 0.7); s.stop(t + d + 0.05); },
  snare(t, v) { this.nz(t, 0.13, v, 'bandpass', 1900, 0.7); const g = this.env(t, 0.002, 0.08, v * 0.7, 0); this.osc('triangle', 185, t, 0.08, g); },
  hat(t, v) { this.nz(t, 0.035, v, 'highpass', 7800, 0.5); }
};
