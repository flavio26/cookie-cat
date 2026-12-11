// Texturas procedurales (se dibujan en canvas al arrancar: la APK no lleva imágenes).
import * as THREE from './three.module.min.js';
function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

let ANISO = 4;
export function setAniso(n) { ANISO = n; }
function canvas(w, h = w) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function tex(cv, rep = [1, 1], srgb = true) {
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t;
}
const hex = (c, a = 1) => `rgba(${(c >> 16) & 255},${(c >> 8) & 255},${c & 255},${a})`;
const shade = (c, k) => { const f = v => Math.max(0, Math.min(255, Math.round(v * k))); return (f((c >> 16) & 255) << 16) | (f((c >> 8) & 255) << 8) | f(c & 255); };
// Ruido de "grano": manchas suaves de varios tamaños, sin costuras (se repiten en los bordes).
function grain(x, w, h, R, n, rMin, rMax, colors, aMin, aMax) {
  for (let i = 0; i < n; i++) {
    const px = R() * w, py = R() * h, r = rMin + R() * (rMax - rMin);
    x.fillStyle = hex(colors[Math.floor(R() * colors.length)], aMin + R() * (aMax - aMin));
    for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { if (px + ox + r < 0 || px + ox - r > w || py + oy + r < 0 || py + oy - r > h) continue; x.beginPath(); x.arc(px + ox, py + oy, r, 0, 7); x.fill(); }
  }
}
const cache = {};
const once = (k, f) => cache[k] || (cache[k] = f());

export const grassTex = (rep) => { const t = once('grass', () => {
  const [c, x] = canvas(256); const R = rng(11);
  x.fillStyle = '#6aa84f'; x.fillRect(0, 0, 256, 256);
  grain(x, 256, 256, R, 260, 8, 26, [0x5b9a42, 0x78b85a, 0x4f8a3a, 0x86c062], 0.25, 0.5);
  for (let i = 0; i < 5000; i++) { const px = R() * 256, py = R() * 256, l = 2 + R() * 5; x.strokeStyle = hex([0x3f7a2e, 0x8fd16a, 0x5c9e44, 0xa4d67c][i % 4], 0.55); x.lineWidth = 1; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (R() - 0.5) * 2, py - l); x.stroke(); }
  grain(x, 256, 256, R, 30, 2, 5, [0x8b7d4e], 0.25, 0.4);
  return c; }); return tex(t, rep); };

export const asphaltTex = (rep) => tex(once('asph', () => {
  const [c, x] = canvas(256); const R = rng(12);
  x.fillStyle = '#4a4e57'; x.fillRect(0, 0, 256, 256);
  grain(x, 256, 256, R, 220, 6, 22, [0x3f434b, 0x555963, 0x464a52], 0.25, 0.45);
  for (let i = 0; i < 9000; i++) { x.fillStyle = hex([0x6b6f78, 0x2e3138, 0x7d8088][i % 3], 0.5); x.fillRect(R() * 256, R() * 256, 1, 1); }
  x.strokeStyle = 'rgba(30,32,36,0.6)'; x.lineWidth = 1.2;
  for (let k = 0; k < 4; k++) { let px = R() * 256, py = R() * 256; x.beginPath(); x.moveTo(px, py); for (let s = 0; s < 8; s++) { px += (R() - 0.5) * 24; py += (R() - 0.3) * 18; x.lineTo(px, py); } x.stroke(); }
  return c; }), rep);

export const paveTex = (rep, base = 0xc9c2b4) => tex(once('pave' + base, () => {
  const [c, x] = canvas(256); const R = rng(13);
  x.fillStyle = hex(base); x.fillRect(0, 0, 256, 256);
  const T = 64;
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.fillStyle = hex(shade(base, 0.92 + R() * 0.14)); x.fillRect(i * T + 2, j * T + 2, T - 4, T - 4); }
  grain(x, 256, 256, R, 300, 1, 4, [shade(base, 0.8), shade(base, 1.1)], 0.2, 0.4);
  x.fillStyle = hex(shade(base, 0.62)); for (let k = 0; k < 4; k++) { x.fillRect(k * T, 0, 2, 256); x.fillRect(0, k * T, 256, 2); }
  return c; }), rep);

export const cobbleTex = (rep) => tex(once('cobble', () => {
  const [c, x] = canvas(256); const R = rng(14);
  x.fillStyle = '#8f8778'; x.fillRect(0, 0, 256, 256);
  const S = 32;
  for (let j = 0; j < 8; j++) for (let i = -1; i < 9; i++) {
    const cx = i * S + (j % 2) * S / 2 + S / 2, cy = j * S + S / 2, col = [0xd8cdb6, 0xc9bda4, 0xe3d9c4, 0xbfb29a][Math.floor(R() * 4)];
    const g = x.createRadialGradient(cx - 4, cy - 5, 2, cx, cy, S * 0.55); g.addColorStop(0, hex(shade(col, 1.08))); g.addColorStop(1, hex(shade(col, 0.82)));
    x.fillStyle = g; x.beginPath(); x.ellipse(cx, cy, S * 0.46, S * 0.42, R() * 0.4, 0, 7); x.fill();
  }
  grain(x, 256, 256, R, 300, 1, 3, [0x6e675b, 0xfff8e8], 0.15, 0.3);
  return c; }), rep);

export const dirtTex = (rep) => tex(once('dirt', () => {
  const [c, x] = canvas(256); const R = rng(15);
  x.fillStyle = '#cdb98f'; x.fillRect(0, 0, 256, 256);
  grain(x, 256, 256, R, 260, 4, 18, [0xbfa878, 0xd9c79f, 0xb59c6b], 0.3, 0.5);
  grain(x, 256, 256, R, 500, 1, 2.5, [0x8c7a55, 0xf0e4c8, 0x9a9388], 0.5, 0.8);
  return c; }), rep);

export const concreteTex = (rep) => tex(once('conc', () => {
  const [c, x] = canvas(256); const R = rng(16);
  x.fillStyle = '#a39e93'; x.fillRect(0, 0, 256, 256);
  grain(x, 256, 256, R, 220, 6, 30, [0x958f83, 0xb0aba0, 0x8a857a], 0.2, 0.4);
  grain(x, 256, 256, R, 40, 4, 14, [0x6f6a60], 0.15, 0.3);
  x.fillStyle = 'rgba(80,76,70,0.5)'; x.fillRect(0, 127, 256, 2); x.fillRect(127, 0, 2, 256);
  return c; }), rep);

export const woodTex = () => tex(once('wood', () => {
  const [c, x] = canvas(128); const R = rng(17);
  for (let j = 0; j < 4; j++) { x.fillStyle = hex([0xc8a165, 0xbf955a, 0xd1ab70, 0xb88d52][j]); x.fillRect(0, j * 32, 128, 32); x.fillStyle = 'rgba(90,60,25,0.8)'; x.fillRect(0, j * 32, 128, 2); }
  for (let i = 0; i < 120; i++) { x.strokeStyle = hex(0x8d6e3f, 0.25); x.beginPath(); const y = R() * 128; x.moveTo(0, y); x.bezierCurveTo(40, y + (R() - 0.5) * 4, 80, y + (R() - 0.5) * 4, 128, y); x.stroke(); }
  x.fillStyle = 'rgba(70,45,20,0.9)'; for (let j = 0; j < 4; j++) for (const px of [8, 120]) { x.beginPath(); x.arc(px, j * 32 + 16, 2, 0, 7); x.fill(); }
  return c; }));

export const metalTex = () => tex(once('metal', () => {
  const [c, x] = canvas(128); const R = rng(18);
  for (let i = 0; i < 128; i++) { const v = 0.85 + 0.25 * Math.sin(i / 128 * Math.PI * 16); x.fillStyle = hex(shade(0x8d99ae, v)); x.fillRect(i, 0, 1, 128); }
  grain(x, 128, 128, R, 40, 3, 12, [0x7a5c3e], 0.08, 0.2);
  return c; }), [3, 1]);

// Fachada: revoco con grano, ventanas con marco, alféizar y persiana; o ladrillo visto.
export function facadeTex(base, seed, brick) {
  const [c, x] = canvas(128); const R = rng(seed);
  x.fillStyle = hex(base); x.fillRect(0, 0, 128, 128);
  if (brick) { for (let j = 0; j < 16; j++) for (let i = -1; i < 9; i++) { x.fillStyle = hex(shade(base, 0.85 + R() * 0.25)); x.fillRect(i * 16 + (j % 2) * 8 + 1, j * 8 + 1, 14, 6); } }
  else grain(x, 128, 128, R, 120, 2, 8, [shade(base, 0.9), shade(base, 1.07)], 0.3, 0.5);
  x.fillStyle = 'rgba(0,0,0,0.12)'; x.fillRect(0, 124, 128, 4);
  const shutter = [0x2d6a4f, 0x7f4f24, 0x3d5a80, 0xf1faee][Math.floor(R() * 4)];
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
    const wx = 18 + i * 64, wy = 18 + j * 64, ww = 28, wh = 34;
    x.fillStyle = '#f4f1ea'; x.fillRect(wx - 3, wy - 3, ww + 6, wh + 6);
    const g = x.createLinearGradient(wx, wy, wx + ww, wy + wh); g.addColorStop(0, '#cfe6f7'); g.addColorStop(0.5, '#86b3d6'); g.addColorStop(1, '#5d87ab');
    x.fillStyle = g; x.fillRect(wx, wy, ww, wh);
    x.fillStyle = '#f4f1ea'; x.fillRect(wx + ww / 2 - 1, wy, 2, wh); x.fillRect(wx, wy + wh * 0.4, ww, 2);
    x.fillStyle = 'rgba(255,255,255,0.35)'; x.beginPath(); x.moveTo(wx + 2, wy + wh - 4); x.lineTo(wx + 10, wy + 2); x.lineTo(wx + 15, wy + 2); x.lineTo(wx + 6, wy + wh - 4); x.fill();
    x.fillStyle = '#d8d2c4'; x.fillRect(wx - 6, wy + wh + 3, ww + 12, 4);
    if (R() < 0.6) { x.fillStyle = hex(shutter); x.fillRect(wx - 12, wy - 3, 8, wh + 6); x.fillRect(wx + ww + 4, wy - 3, 8, wh + 6); x.fillStyle = 'rgba(0,0,0,0.25)'; for (let k = 0; k < wh + 6; k += 4) { x.fillRect(wx - 12, wy - 3 + k, 8, 1); x.fillRect(wx + ww + 4, wy - 3 + k, 8, 1); } }
    if (R() < 0.3) { for (let k = 0; k < 5; k++) { x.fillStyle = hex([0xe63946, 0xff8fab, 0xffd166][k % 3]); x.beginPath(); x.arc(wx + 3 + k * 5.5, wy + wh + 1, 2.4, 0, 7); x.fill(); } }
  }
  return tex(c);
}
export function facadeNightTex(seed) {
  const [c, x] = canvas(128); const R = rng(seed + 999);
  x.fillStyle = '#000'; x.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) if (R() < 0.6) { const g = x.createRadialGradient(32 + i * 64, 35 + j * 64, 2, 32 + i * 64, 35 + j * 64, 22); g.addColorStop(0, '#ffe3a3'); g.addColorStop(1, '#c98a2e'); x.fillStyle = g; x.fillRect(18 + i * 64, 18 + j * 64, 28, 34); }
  return tex(c);
}

// Pelaje atigrado para una esfera con el eje de la columna en Z (geometría rotada).
// u (x del canvas) da la vuelta alrededor del cuerpo: 0.75 = lomo, 0.25 = barriga. v (y) = de la cabeza a la cola.
export function furBodyTex(o) {
  const [c, x] = canvas(256, 128); const R = rng(o.seed || 5);
  x.fillStyle = hex(o.body); x.fillRect(0, 0, 256, 128);
  const g = x.createLinearGradient(0, 0, 256, 0);
  g.addColorStop(0, hex(o.body, 0)); g.addColorStop(0.12, hex(o.belly, 0.7)); g.addColorStop(0.25, hex(o.belly, 1)); g.addColorStop(0.38, hex(o.belly, 0.7)); g.addColorStop(0.5, hex(o.body, 0)); g.addColorStop(1, hex(o.body, 0));
  x.fillStyle = g; x.fillRect(0, 0, 256, 128);
  if (o.stripes !== false) {
    for (let k = 0; k < 9; k++) {
      const vy = 18 + k * 11.5 + (R() - 0.5) * 3;
      for (let px = 0; px < 256; px += 2) {
        const d = Math.abs(px / 256 - 0.75); const a = Math.max(0, 1 - d / 0.33) ** 1.4;
        if (a <= 0.02) continue;
        const wob = Math.sin(px * 0.09 + k * 1.7) * 2.2 + Math.sin(px * 0.23 + k) * 1.0;
        x.fillStyle = hex(o.stripe, 0.85 * a); x.fillRect(px, vy + wob, 2, 3.5 * a + 1.2);
      }
    }
    x.fillStyle = hex(o.stripe, 0.6); x.fillRect(188, 0, 8, 128);
  }
  for (let i = 0; i < 6000; i++) { const px = R() * 256, py = R() * 128; x.strokeStyle = hex(R() < 0.5 ? shade(o.body, 1.18) : shade(o.body, 0.78), 0.35); x.beginPath(); x.moveTo(px, py); x.lineTo(px + (R() - 0.5), py + 2 + R() * 2); x.stroke(); }
  const t = tex(c); return t;
}
// Pelaje para cabeza (esfera normal: u=0.25 = cara, v=0 = coronilla), con la "M" de los atigrados.
export function furHeadTex(o) {
  const [c, x] = canvas(256, 128); const R = rng((o.seed || 5) + 1);
  x.fillStyle = hex(o.body); x.fillRect(0, 0, 256, 128);
  if (o.stripes !== false) {
    x.strokeStyle = hex(o.stripe, 0.85); x.lineWidth = 3; x.lineCap = 'round';
    for (const dx of [-10, 0, 10]) { x.beginPath(); x.moveTo(64 + dx, 8); x.quadraticCurveTo(64 + dx * 1.3, 22, 64 + dx * 0.8, 36); x.stroke(); }
    for (const s of [-1, 1]) for (const k of [0, 1]) { x.beginPath(); x.moveTo(64 + s * (30 + k * 6), 56 + k * 8); x.quadraticCurveTo(64 + s * (42 + k * 8), 52 + k * 8, 64 + s * (52 + k * 8), 58 + k * 8); x.stroke(); }
    for (let k = 0; k < 5; k++) { x.lineWidth = 2.5; x.beginPath(); x.moveTo(140 + k * 16, 6); x.lineTo(146 + k * 16, 40); x.stroke(); }
  }
  for (let i = 0; i < 4000; i++) { const px = R() * 256, py = R() * 128; x.strokeStyle = hex(R() < 0.5 ? shade(o.body, 1.18) : shade(o.body, 0.78), 0.3); x.beginPath(); x.moveTo(px, py); x.lineTo(px + (R() - 0.5), py + 1.5 + R() * 1.5); x.stroke(); }
  return tex(c);
}
// Pelaje simple (patas, cola) con grano.
export function furPlainTex(color, seed = 3) {
  return tex(once('fp' + color, () => {
    const [c, x] = canvas(64); const R = rng(seed); x.fillStyle = hex(color); x.fillRect(0, 0, 64, 64);
    for (let i = 0; i < 900; i++) { const px = R() * 64, py = R() * 64; x.strokeStyle = hex(R() < 0.5 ? shade(color, 1.2) : shade(color, 0.75), 0.35); x.beginPath(); x.moveTo(px, py); x.lineTo(px, py + 2); x.stroke(); }
    return c; }));
}
