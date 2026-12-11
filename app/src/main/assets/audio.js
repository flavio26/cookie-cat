// Sonido 100% sintetizado (sin archivos): música compuesta por escena (1.2.1), maullidos, ladridos, lluvia.
let ctx = null, master = null, musicGain = null, musicBus = null, sfx = null, rainNode = null, rainGain = null, timer = null;
let moodName = 'title', step = 0, nextT = 0;
// ---------- música compuesta (melodías fijas, acordes, pad, arpegio y percusión suave con reverberación) ----------
// Cada canción: 8 compases de 8 corcheas. null = silencio (la nota anterior se alarga).
const _ = null;
const CH = { C: [48, 60, 64, 67], Am: [45, 57, 60, 64], F: [41, 57, 60, 65], G: [43, 55, 59, 62], Em: [40, 55, 59, 64], Dm: [38, 57, 62, 65], E: [40, 56, 59, 64], Bb: [46, 58, 62, 65], A: [45, 57, 61, 64] };
const SONGS = {
  // menú: nana de caja de música, tranquila
  title: { bpm: 76, lead: 'box', arp: true, drums: 0, vol: 0.9, chords: ['C', 'G', 'Am', 'F', 'C', 'G', 'F', 'C'], mel: [
    [79, _, 76, _, 84, _, 83, 81], [79, _, _, _, 74, _, _, _], [76, _, 72, _, 81, _, 79, 76], [77, _, _, _, _, _, _, _],
    [79, _, 76, _, 84, _, 86, 88], [86, _, 83, _, 79, _, _, _], [81, _, 84, _, 77, _, 81, 79], [84, _, _, _, _, _, _, _]] },
  // paseo alegre por la ciudad
  joy: { bpm: 100, lead: 'flute', arp: true, drums: 1, vol: 0.8, chords: ['C', 'Am', 'F', 'G', 'C', 'Em', 'F', 'G'], mel: [
    [76, 79, 76, 72, 74, 76, 79, _], [81, 79, 76, _, 72, 74, 76, _], [77, 81, 79, 77, 76, 77, 81, _], [79, _, 74, 76, 77, 76, 74, _],
    [76, 79, 84, _, 83, 81, 79, _], [79, 76, 71, _, 76, 79, 83, _], [81, 79, 77, 81, 79, 77, 76, 74], [76, 74, 72, _, _, _, 74, _]] },
  // momentos tristes: piano lento
  sad: { bpm: 64, lead: 'piano', arp: false, drums: 0, vol: 0.9, chords: ['Am', 'F', 'C', 'E', 'Am', 'Dm', 'E', 'Am'], mel: [
    [_, 76, 81, 83, 84, _, 83, 81], [81, _, _, _, 77, _, 79, 81], [79, _, 76, _, _, _, 72, 76], [80, _, _, _, 76, _, _, _],
    [_, 76, 81, 83, 84, _, 86, 84], [81, _, 77, _, _, _, 74, 77], [76, _, 80, _, 83, _, 80, _], [81, _, _, _, _, _, _, _]] },
  // peligro (perro, ladrón): ostinato con pulso
  tense: { bpm: 128, lead: 'pluck', arp: false, drums: 2, vol: 0.75, chords: ['Dm', 'Bb', 'C', 'A', 'Dm', 'Bb', 'C', 'A'], mel: [
    [74, _, 77, 74, 81, _, 77, 74], [74, _, 77, 74, 82, _, 81, 77], [76, _, 79, 76, 84, _, 82, 79], [81, _, _, 79, 77, _, 76, 73],
    [74, _, 77, 74, 81, _, 77, 79], [82, _, 81, 77, 74, _, 77, 82], [84, _, 82, 79, 76, _, 79, 84], [81, _, 73, _, 69, _, _, _]] },
};
const hz = m => 440 * Math.pow(2, (m - 69) / 12);
function env(g, t, a, peak, dur, rel) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.setTargetAtTime(0.0001, t + Math.max(a, dur), rel); }
function osc(type, f, t, end, dest, detune = 0) { const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.detune.value = detune; o.connect(dest); o.start(t); o.stop(end); return o; }
function voice(dest, t, vol, a, dur, rel) { const g = ctx.createGain(); env(g, t, a, vol, dur, rel); g.connect(dest); return g; }
const INST = {
  box(n, t, d, v) { const g = voice(musicBus, t, v * 0.09, 0.005, 0.05, 0.45); osc('sine', hz(n), t, t + 2.5, g); const g2 = voice(musicBus, t, v * 0.025, 0.005, 0.02, 0.15); osc('sine', hz(n) * 4.02, t, t + 1, g2); },
  flute(n, t, d, v) { const g = voice(musicBus, t, v * 0.06, 0.06, d * 0.85, 0.12); const o = osc('triangle', hz(n), t, t + d + 0.8, g); const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = 5.2; lg.gain.value = 5; l.connect(lg); lg.connect(o.detune); l.start(t); l.stop(t + d + 0.8); const g2 = voice(musicBus, t, v * 0.015, 0.06, d * 0.85, 0.12); osc('sine', hz(n) * 2, t, t + d + 0.8, g2); },
  piano(n, t, d, v) { const g = voice(musicBus, t, v * 0.08, 0.008, 0.08, 0.7); osc('triangle', hz(n), t, t + 4, g); const g2 = voice(musicBus, t, v * 0.03, 0.005, 0.03, 0.25); osc('sine', hz(n) * 2, t, t + 2, g2); },
  pluck(n, t, d, v) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 4; f.frequency.setValueAtTime(2600, t); f.frequency.exponentialRampToValueAtTime(500, t + 0.25); const g = voice(musicBus, t, v * 0.05, 0.005, 0.04, 0.12); f.connect(g); osc('square', hz(n), t, t + 1, f); },
};
function pad(notes, t, d, v) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 850; const g = voice(musicBus, t, v * 0.035, 0.6, d - 0.3, 0.5); f.connect(g); for (const n of notes.slice(1)) { osc('triangle', hz(n), t, t + d + 2.5, f, -7); osc('sawtooth', hz(n), t, t + d + 2.5, f, 7); } }
function bass(n, t, d, v) { const g = voice(musicBus, t, v * 0.11, 0.02, d * 0.7, 0.2); osc('sine', hz(n), t, t + d + 1, g); const g2 = voice(musicBus, t, v * 0.02, 0.01, 0.06, 0.1); osc('triangle', hz(n) * 2, t, t + 0.6, g2); }
function shaker(t, v) { const s = ctx.createBufferSource(); s.buffer = noiseBuf; const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 7000; const g = voice(musicBus, t, v * 0.025, 0.003, 0.01, 0.03); s.connect(f); f.connect(g); s.start(t, Math.random(), 0.2); }
function kick(t, v) { const g = voice(musicBus, t, v * 0.16, 0.004, 0.02, 0.09); const o = osc('sine', 110, t, t + 0.4, g); o.frequency.exponentialRampToValueAtTime(42, t + 0.15); }
let noiseBuf = null, revIn = null;
// cada canción suena por su propio bus: al cambiar, el anterior se apaga y se desconecta (sin notas colgadas)
function newBus() { musicBus = ctx.createGain(); musicBus.gain.value = 1; musicBus.connect(musicGain); if (revIn) musicBus.connect(revIn); }
function scheduleMusic() {
  if (!ctx) return;
  const now = ctx.currentTime;
  if (nextT < now) nextT = now + 0.05;
  while (nextT < now + 0.3) {
    const S = SONGS[moodName] || SONGS.title, e = 30 / S.bpm, v = S.vol;
    const bar = Math.floor(step / 8) % 8, slot = step % 8, ch = CH[S.chords[bar]], row = S.mel[bar];
    if (Sound.enabled) {
      if (slot === 0) { pad(ch, nextT, e * 8, v); bass(ch[0], nextT, e * (S.drums === 2 ? 1 : 4), v); }
      if (slot === 4 && S.drums !== 2) bass(ch[0] + (S.bpm < 70 ? 0 : 7), nextT, e * 4, v * 0.8);
      if (S.drums === 2 && slot) bass(ch[0] + (slot % 2 ? 12 : 0), nextT, e, v * 0.7);
      const n = row[slot];
      if (n != null) { let k = 1; while (slot + k < 8 && row[slot + k] == null) k++; INST[S.lead](n, nextT, e * k, v); }
      if (S.arp && slot % 2 === 1) INST.box(ch[1 + ((slot >> 1) % 3)] + 12, nextT, e, v * 0.35);
      if (S.drums === 1) { if (slot % 4 === 0) kick(nextT, v * 0.8); if (slot % 2 === 1) shaker(nextT, v); }
      if (S.drums === 2) { if (slot % 2 === 0) kick(nextT, v); shaker(nextT, v * 0.7); }
    }
    step++; nextT += e;
  }
}
function noise(dur) { const b = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; }
function reverb() { const len = ctx.sampleRate * 2.4, b = ctx.createBuffer(2, len, ctx.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); } const r = ctx.createConvolver(); r.buffer = b; return r; }
function tone(f, t, dur, type = 'sine', vol = 0.1, dest = sfx, glide) {
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t);
  if (glide) glide(o.frequency, t);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.05);
}
export const Sound = {
  enabled: true,
  unlock() {
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
      master = ctx.createGain(); master.gain.value = 0.9; master.connect(ctx.destination);
      musicGain = ctx.createGain(); musicGain.gain.value = 1; musicGain.connect(master);
      try { const rv = reverb(), wet = ctx.createGain(); wet.gain.value = 0.32; rv.connect(wet); wet.connect(musicGain); revIn = rv; } catch {}
      newBus();
      noiseBuf = noise(1.5);
      sfx = ctx.createGain(); sfx.gain.value = 1; sfx.connect(master);
      rainGain = ctx.createGain(); rainGain.gain.value = 0; rainGain.connect(master);
      const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1400; f.connect(rainGain);
      rainNode = ctx.createBufferSource(); rainNode.buffer = noise(2); rainNode.loop = true; rainNode.connect(f); rainNode.start();
      nextT = ctx.currentTime + 0.1; scheduleMusic(); timer = setInterval(scheduleMusic, 90);
    }
    if (ctx.state === 'suspended') ctx.resume();
    this.apply();
  },
  apply() { if (master) master.gain.value = this.enabled ? 0.9 : 0; },
  suspend() { if (ctx) ctx.suspend(); },
  resume() { if (ctx) ctx.resume(); },
  // cambio de canción con fundido suave
  mood(m) {
    if (m === moodName) return; moodName = m; step = 0;
    if (!ctx) return; const t = ctx.currentTime, old = musicBus;
    old.gain.cancelScheduledValues(t); old.gain.setValueAtTime(old.gain.value, t); old.gain.linearRampToValueAtTime(0, t + 0.5); setTimeout(() => { try { old.disconnect(); } catch {} }, 900);
    newBus(); nextT = t + 0.5;
  },
  get song() { return moodName; },
  get debug() { return { ctx: ctx ? ctx.state : null, step, song: moodName, ahead: ctx ? nextT - ctx.currentTime : 0 }; },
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
