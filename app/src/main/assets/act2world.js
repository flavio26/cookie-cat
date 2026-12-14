// Geografía del Acto 2 (1.3.0): 4 zonas fuera de la ciudad, puertas, guaridas y estructuras para los poderes.
import * as THREE from './three.module.min.js';
import { mat, rng, makePigeon } from './world.js';
import { cobbleTex, dirtTex, concreteTex, woodTex } from './textures.js';

// Zonas (rectángulos del suelo jugable)
export const ZONES = {
  n: { name: 'Tejados',       x1: -60, x2: 60, z1: 126, z2: 196 },
  e: { name: 'Puerto',        x1: 126, x2: 196, z1: -60, z2: 60 },
  s: { name: 'Alcantarillas', x1: -60, x2: 60, z1: -196, z2: -126 },
  w: { name: 'Bosque',        x1: -196, x2: -126, z1: -60, z2: 60 },
};
// Guaridas: origen (centro de la entrada), F = hacia dentro. Local u (derecha) ∈ [-12,12], v (fondo) ∈ [0,30].
export const LAIRS = {
  palomar:    { zone: 'n', o: [32, 150],   f: [0, 1],  boss: 'palomo',  wall: 0x9c6644, floor: 0xb08968, hazard: 'pigeon', bossSp: 0,
    boxes: [[-4, 4], [4, 4]], plates: [[-8, 7], [8, 7]], ledge: { top: 3.2 }, perches: [[-7, 25, 1.8], [7, 26.5, 1.8], [0, 28.5, 3.2]],
    hz: [[[-10, 14.5], [-2, 14.5], 3], [[-10, 23.5], [10, 23.5], 3.4]], name: 'El palomar', power: 'trepar' },
  faro:       { zone: 'e', o: [150, -44],  f: [1, 0],  boss: 'gaviota', wall: 0xe9ecef, floor: 0xadb5bd, hazard: 'crab', bossSp: 0,
    boxes: [[-5, 3.5], [5, 5]], plates: [[-8, 8], [9, 3]], ledge: { top: 4.5, climb: true }, perches: [[-7, 25, 0], [7, 27, 0], [0, 28.5, 4.5]], column: true,
    hz: [[[-10, 15], [-3, 15], 2.6], [[-10, 24], [10, 24], 3]], name: 'El faro', power: 'nadar' },
  cloaca:     { zone: 's', o: [-32, -150], f: [0, -1], boss: 'reyrata', wall: 0x52796f, floor: 0x354f52, hazard: 'rat', bossSp: 3.8,
    boxes: [[-3, 5], [3, 3]], plates: [[-9, 7], [7, 8]], ledge: { top: 0.6 }, pool: true, perches: [[-6, 25, 0], [6, 27, 0], [0, 28, 0]],
    hz: [[[-10, 15], [-2, 15], 3], [[-10, 23.5], [10, 23.5], 3.2], [[10, 27], [-10, 27], 2.6]], name: 'La cloaca', power: 'luz' },
  madriguera: { zone: 'w', o: [-152, 26],  f: [0, 1],  boss: 'zorrito', wall: 0x6f4e37, floor: 0x5a3e2b, hazard: 'erizo', bossSp: 4.4,
    boxes: [[-4, 3], [0, 6], [5, 4]], plates: [[-8, 8], [3, 8.2], [9, 7]], ledge: { top: 3.2 }, perches: [[-6, 25, 0], [6, 27, 0], [0, 28, 0]],
    hz: [[[-10, 15], [-2, 15], 3], [[-10, 23.5], [10, 23.5], 3.4]], name: 'La madriguera', power: 'planear' },
};
export function L2W(L, u, v) { const [ox, oz] = L.o, [fx, fz] = L.f; return [ox + fz * u + fx * v, oz - fx * u + fz * v]; }
export function rectL(L, u1, u2, v1, v2) { const a = L2W(L, u1, v1), b = L2W(L, u2, v2); return { x1: Math.min(a[0], b[0]), x2: Math.max(a[0], b[0]), z1: Math.min(a[1], b[1]), z2: Math.max(a[1], b[1]) }; }

function ivyTex() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d'); const R = rng(77);
  x.fillStyle = '#7a6a58'; x.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 260; i++) { x.fillStyle = ['#2d6a4f', '#40916c', '#52b788', '#1b4332'][i % 4]; x.beginPath(); x.ellipse(R() * 128, R() * 128, 4 + R() * 4, 3 + R() * 3, R() * 3, 0, 7); x.fill(); }
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
}
function signTex(text, bg = '#8d6e63') {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 96; const x = cv.getContext('2d');
  x.fillStyle = bg; x.fillRect(0, 0, 256, 96); x.strokeStyle = '#3e2723'; x.lineWidth = 8; x.strokeRect(4, 4, 248, 88);
  x.fillStyle = '#fff8e1'; x.font = 'bold 34px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 128, 50);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function buildAct2World(scene, COL) {
  const W = { waters: [], rapids: [], gates: {}, lairs: {}, lamp: null, zones: ZONES };
  const ivyMat = new THREE.MeshStandardMaterial({ map: ivyTex(), roughness: 0.95 });
  const mesh = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; scene.add(o); return o; };
  const box = (x, z, w, d, h, m, opt = {}) => {
    const y0 = opt.y0 || 0; let mm = m;
    if (opt.climb) { const im = ivyMat.clone(); im.map = ivyMat.map.clone(); im.map.needsUpdate = true; im.map.repeat.set(Math.max(w, d) / 3, h / 3); mm = im; }
    const o = opt.noMesh ? null : mesh(new THREE.BoxGeometry(w, h, d), mm, x, y0 + h / 2, z);
    let c = null; if (opt.collide !== false) { c = { x1: x - w / 2, x2: x + w / 2, z1: z - d / 2, z2: z + d / 2, top: y0 + h }; if (opt.climb) c.climb = true; COL.push(c); }
    return { o, c };
  };
  const rect = (r, h, m, opt) => box((r.x1 + r.x2) / 2, (r.z1 + r.z2) / 2, r.x2 - r.x1, r.z2 - r.z1, h, m, opt);
  const plane = (x1, x2, z1, z2, m, y = 0.012) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(x2 - x1, z2 - z1), m); o.rotation.x = -Math.PI / 2; o.position.set((x1 + x2) / 2, y, (z1 + z2) / 2); o.receiveShadow = true; scene.add(o); return o; };
  const texM = (t, rx, rz, extra = {}) => { const tt = t.clone(); tt.wrapS = tt.wrapT = THREE.RepeatWrapping; tt.repeat.set(rx, rz); tt.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: tt, roughness: 0.95, ...extra }); };
  const waterMat = new THREE.MeshStandardMaterial({ color: 0x2f7fb8, roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.88 });
  const water = (x1, x2, z1, z2, kind = 'swim') => { const m = kind === 'rapids' ? new THREE.MeshStandardMaterial({ color: 0x1d4e6b, roughness: 0.3, emissive: 0x0a2233, emissiveIntensity: 0.4 }) : waterMat; const o = plane(x1, x2, z1, z2, m, 0.05); const r = { x1, x2, z1, z2, kind, o }; (kind === 'rapids' ? W.rapids : W.waters).push(r); return r; };
  const tree = (x, z, s, dark) => { mesh(new THREE.CylinderGeometry(0.25 * s, 0.35 * s, 2.4 * s, 7), mat(0x5d4037), x, 1.2 * s, z); const c = mesh(new THREE.ConeGeometry(1.6 * s, 3.6 * s, 8), mat(dark ? 0x1b4332 : 0x2d6a4f), x, 3.6 * s, z); c.castShadow = true; COL.push({ x1: x - 0.35 * s, x2: x + 0.35 * s, z1: z - 0.35 * s, z2: z + 0.35 * s, top: 4 * s }); };
  const hedge = mat(0x355e3b, { roughness: 1 });

  // ---------- límites: la ciudad con 4 huecos (puertas) + vallas de cada zona ----------
  for (let i = COL.length - 1; i >= 0; i--) { const c = COL[i]; if (c.top === 99 && (Math.abs(c.x1) === 140 || Math.abs(c.z1) === 140) && (c.x2 - c.x1 >= 280 || c.z2 - c.z1 >= 280)) COL.splice(i, 1); }
  const B = 99;
  for (const [a, b] of [[-140, -5], [5, 140]]) { COL.push({ x1: -140, x2: -126, z1: a, z2: b, top: B }, { x1: 126, x2: 140, z1: a, z2: b, top: B }, { x1: a, x2: b, z1: -140, z2: -126, top: B }, { x1: a, x2: b, z1: 126, z2: 140, top: B }); }
  for (const id of ['n', 'e', 's', 'w']) {
    const Z = ZONES[id], vert = id === 'n' || id === 's', sg = id === 'n' || id === 'e' ? 1 : -1;
    // vallas: dos laterales y fondo
    if (vert) { const za = Math.min(Z.z1, Z.z2), zb = Math.max(Z.z1, Z.z2); for (const x of [-61, 61]) { COL.push({ x1: x - 1, x2: x + 1, z1: za - 2, z2: zb + 2, top: B }); mesh(new THREE.BoxGeometry(2, 3, zb - za), hedge, x, 1.5, (za + zb) / 2); } const zf = sg > 0 ? 197 : -197; COL.push({ x1: -62, x2: 62, z1: zf - 1, z2: zf + 1, top: B }); mesh(new THREE.BoxGeometry(124, 3, 2), hedge, 0, 1.5, zf); }
    else { const xa = Math.min(Z.x1, Z.x2), xb = Math.max(Z.x1, Z.x2); for (const z of [-61, 61]) { COL.push({ x1: xa - 2, x2: xb + 2, z1: z - 1, z2: z + 1, top: B }); mesh(new THREE.BoxGeometry(xb - xa, 3, 2), hedge, (xa + xb) / 2, 1.5, z); } const xf = sg > 0 ? 197 : -197; COL.push({ x1: xf - 1, x2: xf + 1, z1: -62, z2: 62, top: B }); mesh(new THREE.BoxGeometry(2, 3, 124), hedge, xf, 1.5, 0); }
    // puerta (cerrada hasta que la historia la abre)
    const g = new THREE.Group(); scene.add(g); const gm = mat(0x6d4c41), bm = mat(0x3a3a3a, { metalness: 0.6, roughness: 0.4 });
    const gx = vert ? 0 : sg * 128, gz = vert ? sg * 128 : 0;
    for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(1.2, 6, 1.2), gm); p.position.set(vert ? s * 5.6 : 0, 3, vert ? 0 : s * 5.6); p.castShadow = true; g.add(p); }
    const top = new THREE.Mesh(new THREE.BoxGeometry(vert ? 12.4 : 1.2, 1, vert ? 1.2 : 12.4), gm); top.position.y = 6.2; g.add(top);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.6), new THREE.MeshBasicMaterial({ map: signTex(Z.name), side: THREE.DoubleSide })); sign.position.y = 7.6; if (!vert) sign.rotation.y = Math.PI / 2; g.add(sign);
    const bars = new THREE.Group(); g.add(bars);
    for (let k = -4.5; k <= 4.5; k += 1) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 5.6, 5), bm); b.position.set(vert ? k : 0, 2.8, vert ? 0 : k); bars.add(b); }
    g.position.set(gx, 0, gz);
    const gc = vert ? { x1: -5, x2: 5, z1: gz - 0.8, z2: gz + 0.8, top: B } : { x1: gx - 0.8, x2: gx + 0.8, z1: -5, z2: 5, top: B }; COL.push(gc);
    W.gates[id] = { bars, c: gc, open: false };
  }

  // ---------- TEJADOS (norte) ----------
  plane(-60, 60, 126, 196, texM(cobbleTex(), 30, 18));
  const crate = texM(woodTex(), 1, 1);
  box(-10, 140, 1.6, 1.6, 1.2, crate);
  const roofCols = [0xe9c46a, 0xf4a261, 0xe76f51, 0x8ab17d, 0xa8dadc, 0xcdb4db];
  W.roofs = [[-16, 144, 6, 6, 2.6], [-24, 146, 6, 6, 4], [-32, 150, 6, 6, 5.4], [-42, 150, 6, 6, 5.4], [-50, 158, 6, 8, 3], [-40, 166, 8, 6, 6.2]];
  W.roofs.forEach(([x, z, w, d, h], i) => { box(x, z, w, d, h, mat(roofCols[i % 6])); mesh(new THREE.BoxGeometry(w + 0.3, 0.2, d + 0.3), mat(0x8d5b4c), x, h + 0.1, z).receiveShadow = true; });
  for (const [x, z, w, d, h, c] of [[8, 190, 10, 8, 6, 0xf1faee], [-4, 178, 8, 8, 4.5, 0xffc8dd], [52, 188, 12, 10, 7, 0xbde0fe], [-14, 190, 6, 6, 5, 0xe9c46a], [52, 140, 10, 8, 5, 0xd4a373]]) { box(x, z, w, d, h, mat(c)); const r = mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.75, 3, 4), mat(0xb5523b), x, h + 1.5, z); r.rotation.y = Math.PI / 4; r.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d)); }
  box(-50, 185, 4, 4, 10, null, { climb: true });
  box(-26, 186, 3, 3, 7, mat(0x9e9e9e));
  W.pigeonsDeco = []; for (const [x, z, y] of [[-16, 145, 2.8], [-24, 147, 4.2], [-42, 151, 5.6], [-49, 157, 3.2], [-15, 143, 2.8]]) { const p = makePigeon(); p.position.set(x, y, z); scene.add(p); W.pigeonsDeco.push(p); }

  // ---------- PUERTO (este) ----------
  plane(126, 166, -60, 60, texM(woodTex(), 20, 60));
  plane(166, 196, -60, -28, texM(concreteTex(), 8, 8));
  box(134.6, 0, 1.2, 120, 4.5, null, { climb: true });
  water(166, 196, -28, 60);
  box(178, 20, 24, 3, 0.5, crate);
  for (const [x, z, c] of [[178, 25, 0xe63946], [176, 15, 0x457b9d]]) { box(x, z, 3, 6, 1.4, mat(c)); mesh(new THREE.CylinderGeometry(0.08, 0.08, 4, 6), mat(0xeeeeee), x, 3.4, z); }
  box(150, 50, 3, 3, 3.2, mat(0xf4a261));
  for (const [x, z] of [[140, 30], [142, 32], [156, 10], [158, 12], [144, -20]]) box(x, z, 1.4, 1.4, 1.1, crate);
  // faro (decorado detrás de la guarida) con su lámpara
  { mesh(new THREE.CylinderGeometry(2.4, 3, 18, 16), mat(0xf8f9fa), 186, 9, -44); for (let k = 0; k < 3; k++) mesh(new THREE.CylinderGeometry(2.55 - k * 0.15, 2.65 - k * 0.15, 1.6, 16), mat(0xd62828), 186, 3 + k * 5, -44); COL.push({ x1: 183, x2: 189, z1: -47, z2: -41, top: 18 });
    W.lamp = mesh(new THREE.SphereGeometry(1.6, 16, 12), new THREE.MeshStandardMaterial({ color: 0xfff3b0, emissive: 0xffd166, emissiveIntensity: 0 }), 186, 19.2, -44); }

  // ---------- ALCANTARILLAS (sur) ----------
  plane(-60, 60, -196, -126, texM(concreteTex(), 25, 15, { color: 0x8a9a95 }));
  water(-60, 60, -146, -138);
  box(40, -170, 3, 3, 7, null, { climb: true });
  box(-50, -160, 2.4, 2.4, 3.2, mat(0x6c757d));
  for (const [x, z] of [[-20, -190], [10, -194], [50, -194]]) { const p = mesh(new THREE.CylinderGeometry(1.2, 1.2, 6, 12), mat(0x495057, { metalness: 0.5, roughness: 0.5 }), x, 3, z); p.rotation.z = Math.PI / 2; COL.push({ x1: x - 3, x2: x + 3, z1: z - 1.2, z2: z + 1.2, top: 2.4 }); }

  // ---------- BOSQUE (oeste) ----------
  plane(-196, -126, -60, 60, texM(dirtTex(), 18, 30, { color: 0x6b7f4f }));
  water(-188, -166, -60, 60, 'rapids');
  box(-154, 0, 2.4, 2.4, 1.4, mat(0x6d4c41)); box(-157.6, 0, 2.4, 2.4, 2.8, mat(0x6d4c41)); box(-161.2, 0, 2.4, 2.4, 4.2, mat(0x6d4c41));
  box(-164.5, 0, 3, 4, 5.4, mat(0x5d4037));
  box(-192, 10, 3, 3, 8, null, { climb: true });
  { const den = mesh(new THREE.SphereGeometry(2.4, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat(0x5a3e2b), -194, 0, 0); den.scale.y = 0.8; COL.push({ x1: -196, x2: -192, z1: -2, z2: 2, top: 1.9 }); }
  { const R = rng(321); const ex = [[-166, -139, 24, 58], [-168, -150, -4, 4], [-189, -165, -61, 61], [-140, -126, -6, 6]]; const keep = [[-140, -6], [-147, -16], [-152, 6], [-140, -50], [-160, -30], [-193, -40], [-150, -40], [-193, 35], [-152, 22], [-192, 2]];
    let n = 0; while (n < 70) { const x = -195 + R() * 68, z = -58 + R() * 116, s = 0.9 + R() * 0.8; if (ex.some(e => x > e[0] - 1.5 && x < e[1] + 1.5 && z > e[2] - 1.5 && z < e[3] + 1.5) || keep.some(k => Math.hypot(k[0] - x, k[1] - z) < 3.5)) continue; tree(x, z, s, true); n++; } }

  // ---------- estructuras en la ciudad (poderes nuevos) ----------
  box(-64, -64, 4, 4, 8, null, { climb: true });
  box(-64, -53, 3, 3, 5.5, mat(0x9e9e9e));
  box(14, -14, 2, 2, 6, null, { climb: true });
  { const g = new THREE.Group(); g.position.set(-14, 0, -11); scene.add(g); for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.2, 0.2), mat(0x5d4037)); p.position.set(s * 1.1, 1.1, 0); g.add(p); }
    const bd = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.5, 0.12), mat(0x8d6e63)); bd.position.y = 1.9; g.add(bd);
    const fr = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 0.9), new THREE.MeshBasicMaterial({ map: signTex('📋 TABLÓN', '#6d4c41') })); fr.position.set(0, 2.15, 0.07); g.add(fr);
    const fr2 = fr.clone(); fr2.rotation.y = Math.PI; fr2.position.z = -0.07; g.add(fr2);
    for (const [x, y, c] of [[-0.8, 1.5, 0xfff3b0], [0.1, 1.45, 0xffc8dd], [0.8, 1.55, 0xbde0fe]]) { const n = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.4), mat(c)); n.position.set(x, y, 0.07); g.add(n); }
    COL.push({ x1: -15.4, x2: -12.6, z1: -11.2, z2: -10.8, top: 2.6 }); W.board = [-14, -9.6]; W.boardObj = g; }

  // ---------- guaridas ----------
  for (const [id, L] of Object.entries(LAIRS)) {
    const wm = mat(L.wall, { roughness: 0.95 }), H = 8.5;
    const wall = (u1, u2, v1, v2, h = H, opt = {}) => rect(rectL(L, u1, u2, v1, v2), h, opt.climb ? null : wm, opt);
    const fl = rectL(L, -12, 12, 0, 30); plane(fl.x1, fl.x2, fl.z1, fl.z2, mat(L.floor, { roughness: 1 }), 0.02);
    wall(-13, -12, -1, 31); wall(12, 13, -1, 31); wall(-13, 13, 30, 31); wall(-13, -2, -1, 0); wall(2, 13, -1, 0);
    wall(-12, -1.5, 10, 11); wall(1.5, 12, 10, 11); wall(-12, -1.5, 20, 21); wall(1.5, 12, 20, 21);
    { const s = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.6), new THREE.MeshBasicMaterial({ map: signTex(L.name, '#4e342e'), side: THREE.DoubleSide })); const [sx, sz] = L2W(L, 0, -1.2); s.position.set(sx, 6, sz); s.rotation.y = Math.atan2(L.f[0], L.f[1]); scene.add(s); }
    const lr = { L, id };
    lr.H = H; lr.door = wall(-1.5, 1.5, 10, 11, H, {}); lr.door.o.material = mat(0x8d5524); lr.lock = wall(-1.5, 1.5, 20, 21, H, {}); lr.lock.o.material = mat(0xb08d57, { metalness: 0.4, roughness: 0.5 });
    { const kh = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.2, 12), mat(0xffd166, { emissive: 0x8a6d00, emissiveIntensity: 0.5 })); const [x, z] = L2W(L, 0, 19.8); kh.position.set(x, 2, z); kh.rotation.x = Math.PI / 2; kh.rotation.z = Math.atan2(L.f[0], L.f[1]); scene.add(kh); lr.keyhole = kh; }
    // repisa de la llave (y piscina en la cloaca)
    if (L.pool) { const r = rectL(L, 2.5, 12, 11, 20); water(r.x1, r.x2, r.z1, r.z2); }
    const [lx, lz] = L2W(L, 8, 16); lr.ledge = box(lx, lz, 3, 3, L.ledge.top, L.ledge.climb ? null : mat(0x8d99ae), { climb: !!L.ledge.climb });
    lr.keyPos = [lx, lz, L.ledge.top];
    // postes o columna para el jefe
    lr.perches = L.perches.map(([u, v, y]) => { const [x, z] = L2W(L, u, v); if (y > 0) box(x, z, 1.6, 1.6, y, L.column && y > 4 ? null : mat(0x7f5539), { climb: L.column && y > 4 }); return [x, z, y]; });
    // botones (placas) y cajas
    lr.plates = L.plates.map(([u, v]) => { const [x, z] = L2W(L, u, v); const o = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.1, 18), mat(0xd62828, { emissive: 0x550000, emissiveIntensity: 0.4 })); o.position.set(x, 0.06, z); scene.add(o); return { x, z, o, on: false }; });
    { const [x, z] = L2W(L, -2.6, 1.3); const o = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.1, 18), mat(0x4cc9f0, { emissive: 0x0077b6, emissiveIntensity: 0.5 })); o.position.set(x, 0.06, z); scene.add(o); lr.reset = { x, z, o }; }
    lr.boxes = L.boxes.map(([u, v]) => { const [x, z] = L2W(L, u, v); const b = box(x, z, 1.4, 1.4, 1.3, crate); b.c.box = true; b.home = [x, z]; return b; });
    lr.cp = [L2W(L, 0, 1.5), L2W(L, 0, 12), L2W(L, 0, 22)];
    lr.room = rectL(L, -12, 12, 0, 30);
    W.lairs[id] = lr;
  }
  return W;
}
