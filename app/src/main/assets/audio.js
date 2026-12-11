// Sonido 100% sintetizado (sin archivos): música por estado de ánimo, maullidos, ladridos, lluvia.
let ctx = null, master = null, musicGain = null, sfx = null, rainNode = null, rainGain = null, timer = null;
let moodName = 'title', beat = 0;
const SCALES = {
  title: { notes: [60, 64, 67, 72, 69, 67, 64, 62], bass: [48, 45, 41, 43], tempo: 0.42, wave: 'triangle', vol: 0.05 },
  joy:   { notes: [72, 76, 79, 76, 74, 77, 81, 79, 76, 72, 74, 71], bass: [48, 53, 55, 48], tempo: 0.3, wave: 'triangle', vol: 0.045 },
  sad:   { notes: [69, 72, 76, 74, 72, 71, 69, 64], bass: [45, 41, 48, 43], tempo: 0.62, wave: 'sine', vol: 0.05 },
  tense: { notes: [57, 60, 57, 63, 57, 60, 64, 63], bass: [45, 45, 44, 44], tempo: 0.2, wave: 'square', vol: 0.022 },
};
const hz = m => 440 * Math.pow(2, (m - 69) / 12);
function tone(f, t, dur, type = 'sine', vol = 0.1, dest = sfx, glide) {
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t);
  if (glide) glide(o.frequency, t);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.05);
}
function noise(dur) { const b = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; }
function tick() {
  if (!ctx || !Sound.enabled) return;
  const S = SCALES[moodName] || SCALES.title; const t = ctx.currentTime + 0.05;
  const n = S.notes[beat % S.notes.length];
  if (moodName !== 'sad' || beat % 2 === 0) tone(hz(n), t, S.tempo * 1.8, S.wave, S.vol, musicGain);
  if (beat % 4 === 0) tone(hz(S.bass[(beat / 4) % S.bass.length]), t, S.tempo * 4, 'sine', S.vol * 1.4, musicGain);
  beat++;
  clearTimeout(timer); timer = setTimeout(tick, S.tempo * 1000);
}
export const Sound = {
  enabled: true,
  unlock() {
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
      master = ctx.createGain(); master.gain.value = 0.9; master.connect(ctx.destination);
      musicGain = ctx.createGain(); musicGain.gain.value = 1; musicGain.connect(master);
      sfx = ctx.createGain(); sfx.gain.value = 1; sfx.connect(master);
      rainGain = ctx.createGain(); rainGain.gain.value = 0; rainGain.connect(master);
      const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1400; f.connect(rainGain);
      rainNode = ctx.createBufferSource(); rainNode.buffer = noise(2); rainNode.loop = true; rainNode.connect(f); rainNode.start();
      tick();
    }
    if (ctx.state === 'suspended') ctx.resume();
    this.apply();
  },
  apply() { if (master) master.gain.value = this.enabled ? 0.9 : 0; },
  suspend() { if (ctx) ctx.suspend(); },
  resume() { if (ctx) ctx.resume(); },
  mood(m) { if (m === moodName) return; moodName = m; beat = 0; if (ctx) { clearTimeout(timer); tick(); } },
  setRain(on) { this._rain = on; if (rainGain) rainGain.gain.setTargetAtTime(on ? 0.09 : 0, ctx.currentTime, 0.8); },
  meow(p = 1) {
    if (!ctx || !this.enabled) return; const t = ctx.currentTime;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 2; f.frequency.setValueAtTime(900 * p, t); f.frequency.linearRampToValueAtTime(1800 * p, t + 0.15); f.frequency.linearRampToValueAtTime(700 * p, t + 0.45); f.connect(sfx);
    tone(520 * p, t, 0.5, 'sawtooth', 0.12, f, (fr, t0) => { fr.linearRampToValueAtTime(760 * p, t0 + 0.14); fr.linearRampToValueAtTime(430 * p, t0 + 0.48); });
  },
  bark() { if (!ctx || !this.enabled) return; const t = ctx.currentTime; tone(220, t, 0.16, 'square', 0.08, sfx, (f, t0) => f.exponentialRampToValueAtTime(110, t0 + 0.15)); tone(240, t + 0.2, 0.14, 'square', 0.07, sfx, (f, t0) => f.exponentialRampToValueAtTime(120, t0 + 0.13)); },
  jump() { if (!ctx || !this.enabled) return; tone(400, ctx.currentTime, 0.15, 'sine', 0.05, sfx, (f, t0) => f.exponentialRampToValueAtTime(800, t0 + 0.12)); },
  pickup(big) { if (!ctx || !this.enabled) return; const t = ctx.currentTime; [0, 4, 7, big ? 12 : 7].forEach((s, i) => tone(hz(79 + s), t + i * 0.06, 0.2, 'triangle', 0.07)); },
  blip() { if (!ctx || !this.enabled) return; tone(hz(74), ctx.currentTime, 0.07, 'triangle', 0.04); },
  chime() { if (!ctx || !this.enabled) return; const t = ctx.currentTime; [72, 76, 79, 84].forEach((n, i) => tone(hz(n), t + i * 0.12, 1.2, 'sine', 0.06)); },
  joy() { if (!ctx || !this.enabled) return; const t = ctx.currentTime; [72, 76, 79, 84, 88].forEach((n, i) => tone(hz(n), t + i * 0.09, 0.5, 'triangle', 0.07)); },
  sadChime() { if (!ctx || !this.enabled) return; const t = ctx.currentTime; [81, 76, 72, 69].forEach((n, i) => tone(hz(n), t + i * 0.5, 2.2, 'sine', 0.06)); },
  honk() { if (!ctx || !this.enabled) return; const t = ctx.currentTime; tone(330, t, 0.25, 'square', 0.06); tone(415, t, 0.25, 'square', 0.05); },
  flap() { if (!ctx || !this.enabled) return; const s = ctx.createBufferSource(); s.buffer = noise(0.25); const g = ctx.createGain(); g.gain.value = 0.05; const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 2000; s.connect(f); f.connect(g); g.connect(sfx); s.start(); },
  thunder() { if (!ctx || !this.enabled) return; const t = ctx.currentTime; const s = ctx.createBufferSource(); s.buffer = noise(2.5); const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.35, t + 0.25); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.4); const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 220; s.connect(f); f.connect(g); g.connect(sfx); s.start(t + 0.2); },
};
