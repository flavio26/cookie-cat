// Acto 2 (1.3.0): poderes nuevos, vidas de gato, guaridas, coleccionables, tablón, amistad, eventos y diario.
import * as THREE from './three.module.min.js';
import { LAIRS, ZONES, L2W } from './act2world.js';
import { NEIGHBORS } from './side.js';
import { makePigeon, mat } from './world.js';

export const POWERS2 = [
  { id: 'trepar',  name: 'Trepar',          icon: '🌿', text: 'Camina contra una pared con hiedra para subir por ella.' },
  { id: 'nadar',   name: 'Nadar',           icon: '🌊', text: 'Puedes cruzar el agua tranquila nadando (más despacio, sin saltar).' },
  { id: 'luz',     name: 'Cascabel de luz', icon: '🔔', text: 'Ilumina las alcantarillas y el bosque oscuro.' },
  { id: 'planear', name: 'Planear',         icon: '🍃', text: 'Mantén SALTAR pulsado en el aire para planear.' },
];
// [x, z, y, requisito, zona]
export const HUELLAS = [
  [-50, 185, 10, 'trepar', 'n'], [-40, 166, 6.2, '', 'n'], [-24, 146, 4, '', 'n'],
  [150, 50, 3.2, '', 'e'], [190, 40, 0, 'nadar', 'e'], [194, -10, 0, 'nadar', 'e'], [192, -56, 0, '', 'e'],
  [40, -170, 7, 'trepar', 's'], [-50, -160, 3.2, '', 's'], [0, -142, 0, 'nadar', 's'], [-55, -192, 0, 'luz', 's'], [10, -194, 2.4, '', 's'],
  [-192, 10, 8, 'planear', 'w'], [-164.5, 0, 5.4, '', 'w'], [-193, -40, 0, 'planear', 'w'], [-193, 35, 0, 'planear', 'w'], [-150, -40, 0, 'luz', 'w'],
  [-64, -64, 8, 'trepar', 'c'], [14, -14, 6, 'trepar', 'c'], [-64, -53, 5.5, 'trepar', 'c'],
];
const LP = (id, u, v) => L2W(LAIRS[id], u, v);
// [x, z, y, requisito, zona, pie de foto]
export const FOTOS = [
  [20, 190, 0, '', 'n', 'Bigotes de joven, presumiendo de bigote en un tejado.'],
  [-42, 150, 5.4, '', 'n', 'Bigotes dormido al sol entre dos chimeneas.'],
  [186, 50, 0, 'nadar', 'e', 'Bigotes mirando los barcos, soñando con viajar.'],
  [178, 25, 1.4, '', 'e', 'Bigotes robando una sardina (¡y sin arrepentirse!).'],
  [-40, -190, 0, 'luz', 's', 'Bigotes con su cascabel nuevo, todo orgulloso.'],
  [55, -143, 0, 'nadar', 's', 'Bigotes empapado: el día que se cayó al canal.'],
  [-194, -55, 0, 'planear', 'w', 'Bigotes persiguiendo mariposas en el bosque.'],
  [-143, -55, 0, 'luz', 'w', 'Bigotes contando estrellas en un claro del bosque.'],
  [...LP('palomar', -10, 28), 0, 'palomar', 'n', 'Bigotes y el Palomo Jefe, de jóvenes, ¡eran amigos!'],
  [...LP('faro', 10, 28), 0, 'faro', 'e', 'Bigotes en lo alto del faro, con la luz detrás.'],
  [...LP('cloaca', -10, 28), 0, 'cloaca', 's', 'Bigotes jugando a las cartas con el Rey Rata.'],
  [...LP('madriguera', 10, 28), 0, 'madriguera', 'w', 'Bigotes cuidando de una zorrita: Mamá Zorra de pequeña.'],
];
const GIFTS = {
  rosa: '¡Eres mi cliente favorito! Toma: la sardina de oro de la pescadería.',
  pablo: '¡Eres mi mejor amigo! Te regalo mi canica de la suerte.',
  hans: 'Wunderbar! Te doy una postal de mi pueblo. ¡Ven a verme algún día!',
  pilar: 'Ay, Cookie, me alegras los días. Toma una manta tejida por mí.',
  andres: 'Te nombro cartero honorario del barrio. ¡Toma tu insignia!',
  merlin: 'Un gato tan bueno merece magia: este cristal brilla cuando alguien te quiere.',
  lola: '¡Mi hámster y yo te queremos mucho! Toma, un cascabel de colores.',
};
const ZN = { c: 'la ciudad', n: 'los Tejados', e: 'el Puerto', s: 'las Alcantarillas', w: 'el Bosque' };
const SPOTS = { c: [-70, 70, -70, 70], n: [-55, 55, 130, 192], e: [137, 164, -55, 55], s: [-55, 55, -192, -150], w: [-160, -130, -55, 55] };
const TOPS = [[-40, 166, 6.2, 'n'], [-42, 150, 5.4, 'n'], [-24, 146, 4, 'n'], [150, 50, 3.2, 'e'], [-50, -160, 3.2, 's'], [-164.5, 0, 5.4, 'w'], [14, -14, 6, 'c'], [-64, -64, 8, 'c']];
export const HUB_NPCS = { pesc: [44, 19.5], garra: [146, 12], farero: [152, 30], palomo: [-24, 146, 4], reyrata: [-29, -148.5], zorrito: [-191, 5], mzorra: [-192, 0] };
const HUB_ZONE = { pesc: 'c', garra: 'e', farero: 'e', palomo: 'n', reyrata: 's', zorrito: 'w', mzorra: 'w' };
const RACE = [[150, 30], [162, 50], [160, 0], [150, -22], [146, 12]];

function canvasTex(draw, w = 128, h = 128) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d')); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; }
const pawTexG = canvasTex(x => { x.fillStyle = '#ffd166'; x.beginPath(); x.ellipse(64, 80, 30, 26, 0, 0, 7); x.fill(); for (const [a, b] of [[30, 44], [52, 30], [76, 30], [98, 44]]) { x.beginPath(); x.ellipse(a, b, 11, 14, 0, 0, 7); x.fill(); } });
const pawTexD = canvasTex(x => { x.fillStyle = '#5c4033'; x.beginPath(); x.ellipse(64, 80, 30, 26, 0, 0, 7); x.fill(); for (const [a, b] of [[30, 44], [52, 30], [76, 30], [98, 44]]) { x.beginPath(); x.ellipse(a, b, 11, 14, 0, 0, 7); x.fill(); } });
const photoTex = canvasTex(x => {
  x.fillStyle = '#fffdf3'; x.fillRect(0, 0, 128, 150); x.fillStyle = '#9fd8ff'; x.fillRect(10, 10, 108, 100);
  x.fillStyle = '#8a8f98'; x.beginPath(); x.arc(64, 68, 30, 0, 7); x.fill(); x.beginPath(); x.moveTo(38, 54); x.lineTo(42, 28); x.lineTo(56, 44); x.moveTo(90, 54); x.lineTo(86, 28); x.lineTo(72, 44); x.fill();
  x.fillStyle = '#f6c445'; x.fillRect(50, 62, 8, 7); x.fillRect(70, 62, 8, 7); x.strokeStyle = '#eee'; x.lineWidth = 2; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(64 + s * 8, 78); x.lineTo(64 + s * 30, 74); x.stroke(); }
  x.fillStyle = '#d62828'; x.font = 'bold 16px sans-serif'; x.textAlign = 'center'; x.fillText('Bigotes ⭐', 64, 136);
}, 128, 150);
export function pawMesh(gold) {
  const g = new THREE.Group();
  const m = new THREE.MeshStandardMaterial({ map: gold ? pawTexG : pawTexD, transparent: true, side: THREE.DoubleSide, emissive: gold ? 0xffb703 : 0x000000, emissiveIntensity: gold ? 0.6 : 0, emissiveMap: gold ? pawTexG : null, depthWrite: false });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(gold ? 1 : 0.9, gold ? 1 : 0.9), m); p.rotation.x = -Math.PI / 2; p.position.y = 0.06; g.add(p);
  if (gold) { const s = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), m); s.position.y = 0.8; g.add(s); g.userData.spin = s; }
  return g;
}
function photoMesh() {
  const g = new THREE.Group(); const fr = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.95, 0.06), mat(0x8d5524)); fr.position.y = 0.9; g.add(fr);
  const pic = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.8), new THREE.MeshStandardMaterial({ map: photoTex, emissive: 0xffffff, emissiveMap: photoTex, emissiveIntensity: 0.35 }));
  pic.position.set(0, 0.9, 0.035); g.add(pic); const b = pic.clone(); b.rotation.y = Math.PI; b.position.z = -0.035; g.add(b); g.userData.spin = g; return g;
}
export function questMesh(kind) {
  const g = new THREE.Group();
  if (kind === 'paw') { const p = pawMesh(false); g.add(p); const glow = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.62, 20), new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.7, side: THREE.DoubleSide })); glow.rotation.x = -Math.PI / 2; glow.position.y = 0.07; g.add(glow); return g; }
  if (kind === 'toy') { const k = ['ball', 'bear', 'doll'][Math.floor(Math.random() * 3)];
    if (k === 'ball') { const b = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 10), mat(0xe63946, { emissive: 0xe63946, emissiveIntensity: 0.3 })); b.position.y = 0.4; g.add(b); const s = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.04, 6, 18), mat(0xffffff)); s.position.y = 0.4; g.add(s); }
    else { const c = k === 'bear' ? 0xa0522d : 0xffafcc; const b = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), mat(c, { emissive: c, emissiveIntensity: 0.25 })); b.position.y = 0.35; g.add(b); const h = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), mat(c)); h.position.y = 0.72; g.add(h); for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), mat(c)); e.position.set(s * 0.15, 0.88, 0); g.add(e); } }
    return g; }
  if (kind === 'parcel') { const b = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.45, 0.5), mat(0xc68b59, { emissive: 0x5a3e2b, emissiveIntensity: 0.3 })); b.position.y = 0.3; g.add(b); const r = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.47, 0.1), mat(0xd62828)); r.position.y = 0.3; g.add(r); return g; }
  if (kind === 'flag') { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.8, 6), mat(0xdddddd)); p.position.y = 1.4; g.add(p); const f = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.65), new THREE.MeshStandardMaterial({ color: 0x80ed99, emissive: 0x2d6a4f, emissiveIntensity: 0.5, side: THREE.DoubleSide })); f.position.set(0.5, 2.4, 0); g.add(f); return g; }
  return null;
}
function keyMesh() {
  const g = new THREE.Group(), m = mat(0xffd166, { metalness: 0.7, roughness: 0.3, emissive: 0x8a6d00, emissiveIntensity: 0.6 });
  const r = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.07, 8, 16), m); r.position.y = 0.75; g.add(r);
  const s = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.6, 0.1), m); s.position.y = 0.3; g.add(s);
  for (const y of [0.08, 0.2]) { const t = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.08, 0.08), m); t.position.set(0.12, y, 0); g.add(t); }
  return g;
}
function hazMesh(kind) {
  if (kind === 'pigeon') { const p = makePigeon(); p.scale.setScalar(1.8); return p; }
  const g = new THREE.Group();
  if (kind === 'crab') { const b = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 8), mat(0xe85d04)); b.scale.y = 0.55; b.position.y = 0.3; g.add(b); for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), mat(0xdc2f02)); c.position.set(s * 0.55, 0.35, 0.25); g.add(c); const e = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 4), mat(0x111111)); e.position.set(s * 0.15, 0.6, 0.3); g.add(e); } }
  else if (kind === 'rat') { const m = mat(0x6c757d, { roughness: 0.9 }); const b = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 8), m); b.scale.set(0.8, 0.7, 1.4); b.position.y = 0.26; g.add(b); const h = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), m); h.position.set(0, 0.32, 0.45); g.add(h); for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 4), mat(0xff0000, { emissive: 0xff0000, emissiveIntensity: 0.8 })); e.position.set(s * 0.08, 0.4, 0.6); g.add(e); } const t = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.01, 0.7, 5), mat(0xf4a6b5)); t.rotation.x = 1.3; t.position.set(0, 0.2, -0.65); g.add(t); }
  else { const b = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 8), mat(0x6f4e37, { roughness: 1 })); b.scale.y = 0.7; b.position.y = 0.3; g.add(b); for (let i = 0; i < 18; i++) { const sp = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.35, 4), mat(0x3e2723)); const a = i * 2.4, e = 0.3 + (i % 3) * 0.35; sp.position.set(Math.cos(a) * 0.36 * Math.cos(e), 0.3 + Math.sin(e) * 0.3, Math.sin(a) * 0.36 * Math.cos(e)); sp.lookAt(sp.position.x * 3, sp.position.y * 3 - 0.3, sp.position.z * 3); sp.rotateX(Math.PI / 2); g.add(sp); } const n = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 4), mat(0x111111)); n.position.set(0, 0.3, 0.45); g.add(n); }
  return g;
}
function beaconMesh(color) {
  const g = new THREE.Group(); const bm = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 24, 14, 1, true), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide, fog: false })); bm.position.y = 12; g.add(bm);
  const rr = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.1, 8, 26), new THREE.MeshBasicMaterial({ color })); rr.rotation.x = Math.PI / 2; rr.position.y = 0.15; g.add(rr); g.visible = false; return g;
}

export function initAct2(G, X, W) {
  const A = {}, { scene, cat, Sound } = G, $ = id => document.getElementById(id);
  const D = () => { const s = G.save(); s.x2 = Object.assign({ gates: [], powers: [], lives: 3, maxLives: 3, huellas: [], fotos: [], hearts: {}, heartT: {}, gifts: [], board: 0, events: { market: 0, marketDay: '', race: 0, storm: 0 }, lairs: [], got: [], secret: false, hubSeen: false }, s.x2 || {}); return s.x2; };
  const on = () => G.mi() >= G.MI('a2_inicio');
  const hub = () => G.mi() >= G.nMissions();
  const has = p => D().powers.includes(p);
  const near2 = (x, z) => Math.hypot(x - cat.p.x, z - cat.p.z);
  const inR = (r, x, z, m = 0) => x > r.x1 - m && x < r.x2 + m && z > r.z1 - m && z < r.z2 + m;
  const zoneOf = (x, z) => { for (const [id, Z] of Object.entries(ZONES)) if (inR(Z, x, z, 2)) return id; return 'c'; };
  const reachZone = z => { const d = D(); if (z === 'c') return true; if (!d.gates.includes(z)) return false; if (z === 'e') return has('trepar'); if (z === 's') return has('nadar'); return true; };
  const reach = (zone, req) => reachZone(zone) && (!req || (LAIRS[req] ? D().lairs.includes(req) : has(req)));
  let hintT = 0, hintMsg = ''; const hint = (msg, cd = 3) => { if (hintT > 0 && hintMsg === msg) return; hintT = cd; hintMsg = msg; G.toast(msg); };
  const pop = id => { const b = $(id); if (!b) return; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); };

  // ---------- puertas ----------
  function applyGates() { const d = D(); for (const [id, g] of Object.entries(W.gates)) { const open = d.gates.includes(id); g.open = open; g.bars.visible = !open; g.c.top = open ? -1 : 99; } }
  function openGate(id) { const d = D(); if (!d.gates.includes(id)) { d.gates.push(id); G.toast(`🚪 ¡Se ha abierto la puerta de ${ZN[id]}!`); Sound.chime(); } applyGates(); G.persist(); }

  // ---------- guaridas: objetos ----------
  const setWall = (w, open, lr) => { w.c.top = open ? -1 : lr.H; if (w.o) w.o.visible = !open; };
  const allBoxes = [];
  for (const lr of Object.values(W.lairs)) {
    lr.key = keyMesh(); lr.key.position.set(lr.keyPos[0], lr.keyPos[2], lr.keyPos[1]); lr.key.visible = false; scene.add(lr.key);
    for (const b of lr.boxes) allBoxes.push({ b, lr });
  }
  function setPlate(p, onp) { p.on = onp; p.o.material.color.set(onp ? 0x06d6a0 : 0xd62828); p.o.material.emissive.set(onp ? 0x05543f : 0x550000); }
  function placeBox(b, x, z) { b.c.x1 = x - 0.7; b.c.x2 = x + 0.7; b.c.z1 = z - 0.7; b.c.z2 = z + 0.7; b.o.position.set(x, 0.65, z); }
  function resetBoxes(lr) { for (const b of lr.boxes) placeBox(b, b.home[0], b.home[1]); for (const p of lr.plates) setPlate(p, false); }
  function applyLairs() {
    const d = D();
    for (const [id, lr] of Object.entries(W.lairs)) {
      const done = d.lairs.includes(id), act = L && L.id === id;
      if (!act) { setWall(lr.door, done, lr); setWall(lr.lock, done, lr); lr.keyhole.visible = !done; lr.key.visible = false; for (const p of lr.plates) setPlate(p, done); }
    }
    if (W.lamp) W.lamp.material.emissiveIntensity = d.lairs.includes('faro') ? 2.4 : 0;
  }
  function boxFree(b, x, z, lr) {
    const r = { x1: x - 0.7, x2: x + 0.7, z1: z - 0.7, z2: z + 0.7 };
    if (!inR(lr.room, x, z, -0.75)) return false;
    for (const c of G.COL) { if (c === b.c || c.top <= 0.05) continue; if (r.x2 > c.x1 && r.x1 < c.x2 && r.z2 > c.z1 && r.z1 < c.z2) return false; }
    return true;
  }
  const RAD = 0.42;
  A.push = (x, z, y, dx, dz) => {
    for (const { b, lr } of allBoxes) {
      const c = b.c; if (!(c.top > y + 0.45 && x + RAD > c.x1 && x - RAD < c.x2 && z + RAD > c.z1 && z - RAD < c.z2)) continue;
      const cx = (c.x1 + c.x2) / 2 + dx, cz = (c.z1 + c.z2) / 2 + dz;
      if (boxFree(b, cx, cz, lr)) { placeBox(b, cx, cz); if (Math.random() < 0.05) Sound.blip(); return true; }
      return false;
    }
    return false;
  };

  // ---------- poderes y vidas ----------
  function grantPower(id) { const d = D(); if (!d.powers.includes(id)) d.powers.push(id); G.persist(); }
  function refreshLives(p) { const d = D(), el = $('lives'); if (!el) return; el.textContent = `❤️ ${d.lives}/${d.maxLives}`; if (p) pop('lives'); }
  function addMaxLife(key) {
    const d = D(); if (d.got.includes(key)) return false; d.got.push(key);
    d.maxLives = Math.min(9, d.maxLives + 1); d.lives = d.maxLives; refreshLives(true); G.persist();
    G.toast(`❤️ ¡+1 vida de gato! Ahora tienes ${d.maxLives}/9`); Sound.joy(); return true;
  }
  A.loseLife = () => {
    if (!on()) return false; const d = D(); d.lives--; Sound.meow(0.6);
    if (d.lives <= 0) { d.lives = d.maxLives; refreshLives(true); G.toast('😿 Sin vidas... ¡pero los gatos siempre vuelven! ❤️ ' + d.maxLives); G.persist(); return true; }
    refreshLives(true); G.persist(); return false;
  };

  // ---------- física (ganchos desde moveCat) ----------
  let swimming = false, gliding = false, lastDry = [cat.p.x, cat.p.z, 0];
  const climbable = (c, y) => (c.climb && has('trepar')) || (swimming && c.top <= 1.5 && c.top > y + 0.45);
  A.climb = (x, z, y) => {
    for (const c of G.COL) {
      if (!(c.top > y + 0.45 && x + RAD > c.x1 && x - RAD < c.x2 && z + RAD > c.z1 && z - RAD < c.z2)) continue;
      if (climbable(c, y)) { cat.vy = Math.max(cat.vy, swimming ? 5.5 : 4.6); cat.ground = false; return true; }
      if (c.climb && on()) hint('🌿 Esta pared tiene hiedra. Algún día podrás trepar por ella...', 5);
      return false;
    }
    return false;
  };
  A.glide = vy => { gliding = false; if (!has('planear') || cat.ground || !G.input.jumpHeld || vy > -1.6) return vy; gliding = true; return -1.6; };
  A.swimming = () => swimming;
  A.speedMul = () => swimming ? 0.65 : gliding ? 1.3 : 1;
  A.visY = () => swimming ? -0.32 : 0;
  A.move = dt => {
    const x = cat.p.x, z = cat.p.z, low = cat.p.y < 0.3;
    const rap = low && W.rapids.some(r => inR(r, x, z)), wat = low && W.waters.some(r => inR(r, x, z));
    if (rap) { cat.p.set(lastDry[0], lastDry[2], lastDry[1]); cat.vy = 0; swimming = false; hint('🌊 ¡El río bravo te arrastra! Crúzalo por el aire.', 4); return; }
    if (wat && !has('nadar')) { cat.p.set(lastDry[0], lastDry[2], lastDry[1]); cat.vy = 0; swimming = false; hint('🌊 Aún no sabes nadar. ¡Busca a alguien que te enseñe!', 4); return; }
    swimming = wat;
    if (cat.ground && !wat && !W.waters.concat(W.rapids).some(r => inR(r, x, z, 0.9))) { lastDry[0] = x; lastDry[1] = z; lastDry[2] = cat.p.y; }
  };

  // ---------- oscuridad (alcantarillas y bosque) ----------
  const lamp = new THREE.PointLight(0xffe8a3, 0, 16, 1.4); scene.add(lamp);
  const darkC = new THREE.Color(0x05070d); let dark = 0, pctT = 0, wasTitle = false;
  A.dark = () => dark;
  A.post = dt => {
    if (G.state() === 'title') { dark = 0; lamp.intensity = 0; pctT -= dt; if (!wasTitle) { wasTitle = true; pctT = 0; } if (pctT <= 0) { pctT = 1; const el = $('pct'); if (el) { const d = G.save().x2; el.style.display = d ? '' : 'none'; if (d) el.textContent = `⭐ Completado: ${A.pct()}%`; } } return; }
    wasTitle = false;
    const z = zoneOf(cat.p.x, cat.p.z), want = on() && (z === 's' || z === 'w') ? 1 : 0;
    dark += (want - dark) * Math.min(1, dt * 2);
    if (dark > 0.01) {
      const f = G.scene.fog, lit = has('luz'), nn = lit ? 7 : 1.5, ff = lit ? 34 : 13;
      f.near += (nn - f.near) * dark; f.far += (ff - f.far) * dark; f.color.lerp(darkC, dark); if (G.scene.background) G.scene.background.lerp(darkC, dark);
    }
    lamp.intensity = has('luz') ? dark * 3 : 0; lamp.position.set(cat.p.x, cat.p.y + 1.6, cat.p.z);
  };

  // ---------- coleccionables: huellas doradas y fotos de Bigotes ----------
  const huellas = HUELLAS.map(([x, z, y, req, zone], i) => { const o = pawMesh(true); o.position.set(x, y, z); o.visible = false; scene.add(o); return { i, x, z, y, req, zone, o }; });
  const fotos = FOTOS.map(([x, z, y, req, zone, cap], i) => { const o = photoMesh(); o.position.set(x, y, z); o.visible = false; scene.add(o); return { i, x, z, y, req, zone, cap, o }; });
  function applyCollect() { const d = D(), v = on(); for (const h of huellas) h.o.visible = v && !d.huellas.includes(h.i); for (const f of fotos) f.o.visible = v && !d.fotos.includes(f.i); }
  function secretEnding() {
    const d = D(); if (d.secret) return; d.secret = true; G.persist();
    G.startDialog([
      ['narr', 'Cookie juntó las 12 fotos de Bigotes. Al ponerlas en fila, formaban un camino... hasta el árbol viejo del parque.'],
      ['bigotes', '¡Miau! Vaya, vaya, naranjito. Has encontrado todos mis recuerdos.'],
      ['cookie', '¿Bigotes? ¿Eres tú de verdad?'],
      ['bigotes', 'Los gatos tenemos siete vidas... y una más para visitar a los amigos. Estoy orgulloso de ti.'],
      ['bigotes', 'Cuida del barrio. Y cuando mires la estrella, guíñale un ojo, que yo te veo.'],
      ['narr', '⭐ Final secreto: "Las siete vidas de Bigotes". ¡Enhorabuena!'],
    ], () => { addMaxLife('secret'); G.burst('confetti', cat.p, 100); Sound.joy(); });
  }
  function updateCollect(t) {
    const d = D();
    for (const h of huellas) { if (!h.o.visible) continue; h.o.userData.spin.rotation.y = t * 2; h.o.userData.spin.position.y = 0.8 + Math.sin(t * 3 + h.i) * 0.1;
      if (G.state() === 'play' && near2(h.x, h.z) < 1.3 && Math.abs(cat.p.y - h.y) < 1.3) { d.huellas.push(h.i); h.o.visible = false; Sound.pickup(true); G.burst('hearts', h.o.position, 5); X.addTreats(2);
        G.toast(`🐾 Huella dorada ${d.huellas.length}/20 · +2 🍣`); if (d.huellas.length >= 20) addMaxLife('huellas'); G.persist(); } }
    for (const f of fotos) { if (!f.o.visible) continue; f.o.rotation.y = t * 1.2 + f.i;
      if (G.state() === 'play' && near2(f.x, f.z) < 1.4 && Math.abs(cat.p.y - f.y) < 1.4) { d.fotos.push(f.i); f.o.visible = false; Sound.chime(); G.burst('hearts', f.o.position, 6);
        G.toast(`📷 Foto de Bigotes ${d.fotos.length}/12: ${f.cap}`); G.persist(); if (d.fotos.length >= 12) setTimeout(() => { if (G.state() === 'play') secretEnding(); else pendingSecret = true; }, 2800); } }
    if (pendingSecret && G.state() === 'play') { pendingSecret = false; secretEnding(); }
  }
  let pendingSecret = false;

  // ---------- guaridas: partida ----------
  let L = null;
  function lairHurt() {
    if (L.inv > 0) return; L.inv = 1.6; G.burst('hearts', cat.p, 3);
    const restart = A.loseLife();
    if (restart) { G.toast('😿 ¡Sin vidas! La guarida vuelve a empezar.'); startLair(L.id, true); return; }
    const [x, z] = L.lr.cp[L.cp]; cat.p.set(x, 0, z); cat.vy = 0; hint('¡Ay! Has perdido una vida de gato ❤️', 1);
  }
  function startLair(id, again) {
    const old = L; if (old) clearLair();
    const lr = W.lairs[id], Lc = lr.L;
    L = { id, lr, Lc, phase: 'plates', cp: 0, hits: 0, inv: 0, haz: [], boss: G.npcs[Lc.boss], perch: 0, hop: null, hopT: 6, t: 0 };
    resetBoxes(lr); setWall(lr.door, false, lr); setWall(lr.lock, false, lr); lr.keyhole.visible = true;
    lr.key.visible = true; lr.key.position.set(lr.keyPos[0], lr.keyPos[2], lr.keyPos[1]);
    for (const [a, b, sp] of Lc.hz) { const o = hazMesh(Lc.hazard); scene.add(o); const pa = L2W(Lc, a[0], a[1]), pb = L2W(Lc, b[0], b[1]); L.haz.push({ o, a: pa, b: pb, sp, k: Math.random(), dir: 1 }); }
    const B = L.boss; if (B) { B.obj.visible = true; B.mode = 'ext'; B.extSp = 0; const p = lr.perches[0]; B.p.set(p[0], p[2], p[1]); }
    if (again) { const [x, z] = lr.cp[0]; cat.p.set(x, 0, z); cat.vy = 0; }
    applyLairs(); G.setObjective('🏰 ' + Lc.name + ': empuja las cajas sobre los botones rojos');
  }
  function clearLair() { if (!L) return; for (const h of L.haz) scene.remove(h.o); if (L.boss) { L.boss.mode = 'idle'; L.boss.extSp = 0; } L.lr.key.visible = false; L = null; applyLairs(); }
  function winLair() {
    const d = D(), id = L.id, lr = L.lr; if (!d.lairs.includes(id)) d.lairs.push(id);
    const B = L.boss; const [bx, bz] = L2W(lr.L, 0, 26.5), [cx, cz] = L2W(lr.L, 0, 24);
    for (const h of L.haz) scene.remove(h.o); L.haz = []; L.lr.key.visible = false; L = null;
    if (B) { B.mode = 'idle'; B.extSp = 0; B.p.set(bx, 0, bz); }
    cat.p.set(cx, 0, cz); cat.vy = 0; applyLairs(); G.persist(); Sound.joy(); G.burst('confetti', cat.p, 60);
    G.nextStep();
  }
  const lockPos = lr => L2W(lr.L, 0, 19.5);
  function lairTarget() {
    if (!L) return null; const lr = L.lr;
    if (!inR(lr.room, cat.p.x, cat.p.z)) { const [x, z] = L2W(lr.L, 0, 1); return [x, z]; }
    if (L.phase === 'plates') { let b = null, bd = 1e9; for (const p of lr.plates) if (!p.on) { const dd = near2(p.x, p.z); if (dd < bd) { bd = dd; b = [p.x, p.z]; } } return b; }
    if (L.phase === 'key') return [lr.keyPos[0], lr.keyPos[1], lr.keyPos[2]];
    if (L.phase === 'lock') return lockPos(lr);
    if (L.phase === 'boss' && L.boss) return [L.boss.p.x, L.boss.p.z, L.boss.p.y];
    return null;
  }
  const PH_TXT = { plates: 'empuja las cajas sobre los botones rojos (🔄 = recolocar)', key: 'coge la llave dorada', lock: 'abre la cerradura con la llave', boss: '' };
  function bossText() { const Lc = L.Lc, sp = G.SPEAKERS[Lc.boss], nm = sp ? sp.name : 'el jefe'; return Lc.bossSp ? `¡Atrapa a ${nm}! (${L.hits}/3)` : `Sube a donde se posa ${nm} (${L.hits}/3)`; }
  function hopTo(k) { const B = L.boss, p = L.lr.perches[k]; L.hop = { from: [B.p.x, B.p.y, B.p.z], to: [p[0], p[2], p[1]], t: 0 }; L.perch = k; B.extSp = 3; Sound.flap(); }
  function updateLair(dt) {
    const lr = L.lr, Lc = L.Lc, t = performance.now() / 1000; L.inv -= dt; L.t += dt;
    if (G.state() !== 'play') return;
    for (const h of L.haz) {
      const len = Math.hypot(h.b[0] - h.a[0], h.b[1] - h.a[1]) || 1; h.k += h.dir * h.sp * dt / len; if (h.k > 1) { h.k = 1; h.dir = -1; } if (h.k < 0) { h.k = 0; h.dir = 1; }
      const x = h.a[0] + (h.b[0] - h.a[0]) * h.k, z = h.a[1] + (h.b[1] - h.a[1]) * h.k; h.o.position.set(x, Lc.hazard === 'pigeon' ? 0.15 + Math.abs(Math.sin(t * 6)) * 0.3 : 0, z); h.o.rotation.y = Math.atan2((h.b[0] - h.a[0]) * h.dir, (h.b[1] - h.a[1]) * h.dir);
      if (h.o.userData.wings) h.o.userData.wings.forEach((w, i) => w.rotation.z = Math.sin(t * 22) * 0.8 * (i ? 1 : -1));
      if (near2(x, z) < 0.95 && cat.p.y < 1) lairHurt();
    }
    const inv = (x, z) => inR(lr.room, x, z);
    if (!inv(cat.p.x, cat.p.z)) return;
    const [, v] = (() => { const [ox, oz] = Lc.o, [fx, fz] = Lc.f, dx = cat.p.x - ox, dz = cat.p.z - oz; return [dx * fz - dz * fx, dx * fx + dz * fz]; })();
    L.cp = v > 21 && L.phase === 'boss' ? 2 : v > 11 && L.phase !== 'plates' ? 1 : 0;
    if (near2(lr.reset.x, lr.reset.z) < 0.9 && cat.p.y < 0.5 && L.phase === 'plates' && L.t > 1) { if (!L.resetDone) { resetBoxes(lr); Sound.blip(); G.toast('🔄 Cajas recolocadas'); } L.resetDone = true; } else L.resetDone = false;
    let txt = PH_TXT[L.phase];
    if (L.phase === 'plates') {
      let n = 0; for (const p of lr.plates) { const onp = lr.boxes.some(b => Math.hypot((b.c.x1 + b.c.x2) / 2 - p.x, (b.c.z1 + b.c.z2) / 2 - p.z) < 1.0); if (onp !== p.on) { setPlate(p, onp); if (onp) Sound.pickup(); } if (onp) n++; }
      txt += ` (${n}/${lr.plates.length})`;
      if (n === lr.plates.length) { L.phase = 'key'; setWall(lr.door, true, lr); Sound.chime(); G.toast('🚪 ¡La puerta se ha abierto!'); }
    } else if (L.phase === 'key') {
      lr.key.rotation.y = t * 2; lr.key.position.y = lr.keyPos[2] + 0.2 + Math.sin(t * 3) * 0.1;
      if (near2(lr.keyPos[0], lr.keyPos[1]) < 1.4 && Math.abs(cat.p.y - lr.keyPos[2]) < 1.2) { L.phase = 'lock'; lr.key.visible = false; Sound.pickup(true); G.toast('🔑 ¡Tienes la llave!'); }
    } else if (L.phase === 'lock') {
      const [x, z] = lockPos(lr); if (near2(x, z) < 2.2) { L.phase = 'boss'; setWall(lr.lock, true, lr); lr.keyhole.visible = false; Sound.chime(); G.toast('🔓 ¡Abierto! Ahora, el jefe de la guarida.'); L.hopT = 4; }
    } else if (L.phase === 'boss') {
      const B = L.boss; txt = bossText();
      if (B && !Lc.bossSp) {
        if (L.hop) { const h = L.hop; h.t += dt / 0.7; const k = Math.min(1, h.t); B.p.set(h.from[0] + (h.to[0] - h.from[0]) * k, h.from[1] + (h.to[1] - h.from[1]) * k + Math.sin(k * Math.PI) * 2.2, h.from[2] + (h.to[2] - h.from[2]) * k); B.yaw = Math.atan2(h.to[0] - h.from[0], h.to[2] - h.from[2]); if (k >= 1) { L.hop = null; B.extSp = 0; } }
        else {
          B.yaw = Math.atan2(cat.p.x - B.p.x, cat.p.z - B.p.z); L.hopT -= dt;
          const p = lr.perches[L.perch];
          if (near2(p[0], p[1]) < 1.45 && Math.abs(cat.p.y - p[2]) < 1) { L.hits++; Sound.meow(1.3); G.burst('hearts', B.p, 4); if (L.hits >= 3) return winLair(); G.toast(`¡Te pillé! (${L.hits}/3)`); hopTo((L.perch + 1 + Math.floor(Math.random() * (lr.perches.length - 1))) % lr.perches.length); L.hopT = 5 + Math.random() * 3; }
          else if (L.hopT <= 0) { hopTo((L.perch + 1 + Math.floor(Math.random() * (lr.perches.length - 1))) % lr.perches.length); L.hopT = 5 + Math.random() * 3; }
        }
      } else if (B) {
        const d = near2(B.p.x, B.p.z);
        if (d < 1.15 && cat.p.y < 1.2 && L.inv <= 0) {
          L.hits++; L.inv = 0.8; Sound.meow(1.3); G.burst('hearts', B.p, 4); if (L.hits >= 3) return winLair(); G.toast(`¡Te pillé! (${L.hits}/3)`);
          let far = 0, fd = -1; lr.perches.forEach((p, k) => { const dd = near2(p[0], p[1]); if (dd > fd) { fd = dd; far = k; } }); const p = lr.perches[far]; B.p.set(p[0], 0, p[1]); B.extSp = 0;
        } else if (d < 7) {
          let ax = B.p.x - cat.p.x, az = B.p.z - cat.p.z; const l = Math.hypot(ax, az) || 1; ax /= l; az /= l;
          const sp = Lc.bossSp * (d < 3 ? 1 : 0.8), tryMove = (mx, mz) => { const nx = B.p.x + mx * sp * dt, nz = B.p.z + mz * sp * dt; const [, vv] = (() => { const [ox, oz] = Lc.o, [fx, fz] = Lc.f, dx = nx - ox, dz = nz - oz; return [0, dx * fx + dz * fz]; })(); const uu = (() => { const [ox, oz] = Lc.o, [fx, fz] = Lc.f; return (nx - ox) * fz - (nz - oz) * fx; })(); if (vv < 21.8 || vv > 29.3 || Math.abs(uu) > 11.3) return false; B.p.x = nx; B.p.z = nz; B.yaw = Math.atan2(mx, mz); return true; };
          if (!tryMove(ax, az) && !tryMove(-az, ax) && !tryMove(az, -ax)) { /* acorralado */ }
          B.extSp = sp;
        } else { B.extSp = 0; B.yaw = Math.atan2(cat.p.x - B.p.x, cat.p.z - B.p.z); }
      }
    }
    if (txt) G.setObjectiveQuiet('🏰 ' + Lc.name + ': ' + txt);
  }

  // ---------- pasos nuevos de la historia ----------
  A.step = s => {
    if (s.type === 'gate') { openGate(s.id); G.nextStep(); return true; }
    if (s.type === 'power') {
      grantPower(s.id); const p = POWERS2.find(q => q.id === s.id); Sound.joy(); G.burst('hearts', cat.p, 10);
      G.startDialog([['narr', `✨ ¡Nuevo poder: ${p.icon} ${p.name}! ${p.text}`]], () => G.nextStep()); return true;
    }
    if (s.type === 'life') { addMaxLife('m:' + G.mid()); G.nextStep(); return true; }
    if (s.type === 'lair') { if (D().lairs.includes(s.id)) { G.nextStep(); return true; } G.setState('play'); startLair(s.id); return true; }
    return false;
  };
  A.onMission = () => { clearLair(); endEvent(false, true); };

  // ---------- amistad ----------
  function addHeart(id, force) {
    const d = D(), nb = NEIGHBORS.find(n => n.id === id); if (!nb) return;
    const h = d.hearts[id] || 0; if (h >= 5) return;
    const now = Date.now(); if (!force && now - (d.heartT[id] || 0) < 60000) return;
    d.heartT[id] = now; d.hearts[id] = h + 1;
    G.toast(`💖 Amistad con ${nb.name}: ${'♥'.repeat(h + 1)}${'♡'.repeat(4 - h)}`);
    if (h + 1 >= 5 && !d.gifts.includes(id)) { d.gifts.push(id); X.addTreats(15); setTimeout(() => G.toast(`🎁 ${nb.name}: «${GIFTS[id]}» +15 🍣`), 2700); Sound.joy(); }
    G.persist();
  }
  A.onMeet = id => { if (on()) addHeart(id); };

  // ---------- HUD secundario 2 (tablón y eventos) ----------
  const beacon2 = beaconMesh(0x80ed99); scene.add(beacon2);
  let bq = null, ev = null; // bq = encargo del tablón, ev = evento
  const objs = [];
  const spawn = (kind, x, z, y = 0) => { let o = questMesh(kind); if (!o) { const q = G.makeQuestItem(kind, x, z, y); o = q.obj; } else { o.position.set(x, y, z); scene.add(o); } objs.push(o); return o; };
  const clearObjs = () => { for (const o of objs) scene.remove(o); objs.length = 0; };
  function spot(zone) {
    const r = SPOTS[zone];
    for (let k = 0; k < 200; k++) { const x = r[0] + Math.random() * (r[1] - r[0]), z = r[2] + Math.random() * (r[3] - r[2]);
      if (!G.isFree(x, z) || Object.values(W.lairs).some(l => inR(l.room, x, z, 1.5)) || W.waters.concat(W.rapids).some(w => inR(w, x, z, 1))) continue;
      if (Math.hypot(x - W.board[0], z - W.board[1]) < 4) continue; return [x, z]; }
    return [W.board[0] + 3, W.board[1] + 3];
  }
  function hud2() {
    const box = $('side2'); if (!box) return; const tp = (bq || ev) ? (bq ? bqTarget() : evTarget()) : null;
    if (!tp || G.state() === 'title') { box.classList.remove('on'); beacon2.visible = false; return; }
    box.classList.add('on'); const dx = tp[0] - cat.p.x, dz = tp[1] - cat.p.z, ang = Math.atan2(dx, dz) - G.camYaw();
    $('s2Title').textContent = bq ? '📋 ' + bq.title : ev.title;
    const tm = ev && ev.t != null ? ` · ⏱ ${Math.max(0, Math.ceil(ev.t))} s` : '';
    $('s2Text').textContent = (bq ? bq.text() : ev.text()) + tm + ` · ${Math.round(Math.hypot(dx, dz))} m`;
    $('s2Arrow').style.transform = `rotate(${-ang}rad)`; beacon2.visible = true; beacon2.position.set(tp[0], tp[2] || 0, tp[1]);
  }

  // ---------- tablón de la plaza ----------
  const zonesOk = () => ['c', 'n', 'e', 's', 'w'].filter(reachZone);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  function startBoard(kind) {
    if (bq || ev || L) return false; const d = D();
    const kinds = ['sardinas', 'paquete', 'alto', 'flores'].concat(hub() ? ['recado'] : []);
    kind = kind || pick(kinds.filter(k => k !== d.lastBoard)); d.lastBoard = kind;
    const reward = 4 + Math.floor(Math.random() * 3);
    if (kind === 'sardinas') { const z = pick(zonesOk()); const items = []; for (let i = 0; i < 4; i++) { const [x, zz] = spot(z); items.push({ x, z: zz, y: 0, o: spawn('fishq', x, zz), got: false }); }
      bq = { kind, reward, title: 'Sardinas perdidas', items, text: () => `Recoge las sardinas en ${ZN[z]} (${items.filter(i => i.got).length}/4)` }; }
    else if (kind === 'paquete') { const nb = pick(NEIGHBORS); bq = { kind, reward, title: 'Un paquete para ' + nb.name, nb: nb.id, text: () => `Lleva el paquete a ${nb.name}` };
      const o = questMesh('parcel'); o.scale.setScalar(0.7); o.position.set(0, 0.55, -0.35); G.cookie.add(o); bq.carry = o; }
    else if (kind === 'alto') { const tops = TOPS.filter(t => reachZone(t[3]) && (t[3] !== 'c' || has('trepar'))); const tp = pick(tops.length ? tops : [[-24, 146, 4, 'n']]);
      bq = { kind, reward, title: 'Un pescado en las alturas', items: [{ x: tp[0], z: tp[1], y: tp[2], o: spawn('fishq', tp[0], tp[1], tp[2]), got: false }], text: () => `Un pájaro dejó un pescado en lo alto, en ${ZN[tp[3]]}` }; }
    else if (kind === 'flores') { const items = []; for (let i = 0; i < 3; i++) { const [x, z] = spot('c'); items.push({ x, z, y: 0, o: spawn('flower', x, z), got: false }); }
      bq = { kind, reward, title: 'Flores para la plaza', items, back: true, text: () => items.every(i => i.got) ? 'Vuelve al tablón con las flores' : `Recoge flores por la ciudad (${items.filter(i => i.got).length}/3)` }; }
    else { const ids = Object.keys(HUB_NPCS).filter(id => reachZone(HUB_ZONE[id]) && G.npcs[id] && G.npcs[id].obj.visible); const id = pick(ids.length ? ids : ['pesc']); const sp = G.SPEAKERS[id];
      bq = { kind: 'recado', reward, title: 'Un recado', npc: id, text: () => `Lleva un mensaje a ${sp ? sp.name : id}` }; }
    Sound.chime(); G.toast('📋 Nuevo encargo del tablón: ' + bq.title); return true;
  }
  function bqTarget() {
    if (!bq) return null;
    if (bq.items) { const left = bq.items.filter(i => !i.got); if (left.length) { let b = null, bd = 1e9; for (const i of left) { const dd = near2(i.x, i.z); if (dd < bd) { bd = dd; b = [i.x, i.z, i.y]; } } return b; } return [W.board[0], W.board[1]]; }
    if (bq.nb) { const n = X.neighbors[bq.nb]; return [n.p.x, n.p.z]; }
    if (bq.npc) { const n = G.npcs[bq.npc]; return [n.p.x, n.p.z, n.p.y]; }
    return null;
  }
  function finishBoard() {
    const d = D(); d.board++; let r = bq.reward; const bonus = d.board % 5 === 0 ? 5 : 0; X.addTreats(r + bonus);
    G.toast(`✅ Encargo del tablón: +${r} 🍣${bonus ? ` · ¡Bonus +${bonus} por ${d.board} encargos!` : ''}`); G.burst('confetti', cat.p, 40); Sound.joy();
    if (bq.nb) addHeart(bq.nb, true); dropBoard(); G.persist();
  }
  function dropBoard() { if (!bq) return; if (bq.carry) G.cookie.remove(bq.carry); clearObjs(); bq = null; }
  let boardIn = false;
  function updateBoard(t) {
    const nearB = near2(W.board[0], W.board[1]) < 2.4 && cat.p.y < 1;
    if (nearB && !boardIn && G.state() === 'play') { if (!bq && !ev && !L) startBoard(); else if (bq && bq.back && bq.items.every(i => i.got)) finishBoard(); else if (bq) G.toast('📋 Termina primero: ' + bq.title); }
    boardIn = nearB;
    if (!bq) return;
    if (bq.items) for (const i of bq.items) { if (i.got) continue; i.o.rotation.y = t * 2; if (near2(i.x, i.z) < 1.5 && Math.abs(cat.p.y - i.y) < 1.3) { i.got = true; i.o.visible = false; Sound.pickup(true); } }
    if (bq.items && !bq.back && bq.items.every(i => i.got)) return finishBoard();
    if (bq.nb) { const n = X.neighbors[bq.nb]; if (n && n.obj.visible && near2(n.p.x, n.p.z) < 2.6) return finishBoard(); }
    if (bq.npc) { const n = G.npcs[bq.npc]; if (n && near2(n.p.x, n.p.z) < 2.8 && Math.abs(cat.p.y - n.p.y) < 1.5) return finishBoard(); }
  }

  // ---------- eventos (sólo con la historia terminada) ----------
  const today = () => new Date().toISOString().slice(0, 10);
  const marketReady = () => { const e = D().events; return e.marketDay !== today() && (e.market === 0 || [0, 6].includes(new Date().getDay())); };
  let stormT = 200;
  function startEvent(kind) {
    if (ev || L) return false; if (bq) dropBoard();
    if (kind === 'market') { const items = []; for (let i = 0; i < 6; i++) { let x, z; for (let k = 0; k < 50; k++) { x = 28 + Math.random() * 26; z = 14 + Math.random() * 30; if (G.isFree(x, z)) break; } items.push({ x, z, o: spawn('fishq', x, z), got: false }); }
      ev = { kind, title: '🐟 Mercado del sábado', t: 60, items, text: () => `¡Atrapa los peces que saltan del puesto! (${items.filter(i => i.got).length}/6)` }; Sound.mood('tense'); }
    else if (kind === 'race') { const g = G.npcs.garra; g.mode = 'ext'; g.obj.visible = true; g.p.set(146, 0, 12); const flags = RACE.map(([x, z]) => spawn('flag', x, z));
      ev = { kind, title: '🏁 Carrera contra Garra', t: null, gi: 0, pi: 0, flags, text: () => `Pasa por las banderas antes que Garra (tú ${ev.pi}/${RACE.length} · Garra ${ev.gi}/${RACE.length})` }; G.toast('😾 Garra: «¡A ver si me ganas, naranjito! ¡YA!»'); Sound.mood('tense'); }
    else if (kind === 'storm') { G.setEnv('storm', true); const kits = []; for (let i = 0; i < 3; i++) { const [x, z] = spot('c'); const o = G.makeCat({ body: [0x9e9e9e, 0xf5f5f5, 0x3a3a3a][i], stripe: 0x6c6c6c, belly: 0xffffff, eye: 0x7bd389, scale: 0.4, stripes: i === 0 }); o.position.set(x, 0, z); scene.add(o); objs.push(o); kits.push({ x, z, o, got: false }); }
      ev = { kind, title: '⛈️ Noche de tormenta', t: 150, items: kits, text: () => `Rescata a los gatitos perdidos (${kits.filter(k => k.got).length}/3)` }; G.toast('⛈️ ¡Tormenta! Hay gatitos perdidos bajo la lluvia.'); Sound.mood('sad'); }
    else return false;
    return true;
  }
  function endEvent(win, silent) {
    if (!ev) return; const d = D(), e = ev; ev = null; clearObjs();
    if (e.kind === 'storm') G.setEnv('day', false);
    if (e.kind === 'race') { const g = G.npcs.garra; g.mode = 'idle'; g.extSp = 0; g.p.set(HUB_NPCS.garra[0], 0, HUB_NPCS.garra[1]); }
    if (e.kind === 'market') d.events.marketDay = today();
    if (silent) return; Sound.mood('joy');
    if (win) { d.events[e.kind]++; const r = { market: 10, race: 8, storm: 12 }[e.kind]; X.addTreats(r); G.toast(`🎉 ¡${e.title.slice(2).trim()} superado! +${r} 🍣`); G.burst('confetti', cat.p, 80); Sound.joy(); }
    else G.toast(e.kind === 'race' ? '😾 Garra: «¡Ja! Otra vez será, naranjito.»' : '⏱ Se acabó el tiempo. ¡La próxima vez!');
    G.persist();
  }
  function evTarget() {
    if (!ev) return null;
    if (ev.items) { let b = null, bd = 1e9; for (const i of ev.items) if (!i.got) { const dd = near2(i.x, i.z); if (dd < bd) { bd = dd; b = [i.x, i.z]; } } return b; }
    if (ev.kind === 'race') return RACE[ev.pi] || null;
    return null;
  }
  A.onMeow = () => {
    if (!hub() || ev || L || G.state() !== 'play') return;
    const p = G.npcs.pesc, g = G.npcs.garra;
    if (p && p.obj.visible && near2(p.p.x, p.p.z) < 4) { if (marketReady()) startEvent('market'); else G.toast('🧔 Pescadero: «El mercado especial es los sábados y domingos. ¡Vuelve el finde!»'); return; }
    if (g && g.obj.visible && near2(g.p.x, g.p.z) < 4) startEvent('race');
  };
  function updateEvent(dt, t) {
    if (!ev) { if (hub() && G.state() === 'play' && !L && !bq) { stormT -= dt; if (stormT <= 0) { stormT = 420; startEvent('storm'); } } return; }
    if (G.state() !== 'play') return;
    if (ev.t != null) { ev.t -= dt; if (ev.t <= 0) return endEvent(false); }
    if (ev.kind === 'market') { for (const i of ev.items) { if (i.got) continue; i.o.position.y = Math.abs(Math.sin(t * 3 + i.x)) * 1.2; if (near2(i.x, i.z) < 1.5) { i.got = true; i.o.visible = false; Sound.pickup(); } } if (ev.items.every(i => i.got)) endEvent(true); }
    else if (ev.kind === 'storm') { for (const k of ev.items) { if (k.got) continue; G.animate(k.o, dt, 0, { sad: true, sit: true }); if (near2(k.x, k.z) < 1.4) { k.got = true; Sound.meow(1.8); G.burst('hearts', k.o.position, 6); k.o.visible = false; G.toast('🐱 ¡Gatito a salvo!'); } } if (ev.items.every(i => i.got)) endEvent(true); }
    else if (ev.kind === 'race') {
      const g = G.npcs.garra, f = RACE[ev.pi]; if (f && near2(f[0], f[1]) < 2.4) { ev.flags[ev.pi].visible = false; ev.pi++; Sound.pickup(); if (ev.pi >= RACE.length) return endEvent(true); }
      const gt = RACE[ev.gi]; if (gt) { const dx = gt[0] - g.p.x, dz = gt[1] - g.p.z, dd = Math.hypot(dx, dz); const st = Math.min(dd, 6.2 * dt); g.p.x += dx / (dd || 1) * st; g.p.z += dz / (dd || 1) * st; g.yaw = Math.atan2(dx, dz); g.extSp = 6.2; if (dd < 0.5) { ev.gi++; if (ev.gi >= RACE.length) return endEvent(false); } }
    }
  }

  // ---------- porcentaje y pendientes ----------
  function parts() {
    const d = D(), s = G.save(), N = G.nMissions(), x = (s.x || {}); const quests = Object.keys(x.quests || {}).length;
    const heartSum = NEIGHBORS.reduce((a, n) => a + Math.min(5, d.hearts[n.id] || 0), 0), ev = d.events;
    return [
      ['📖 Historia', Math.min(1, G.mi() / N), 30], ['🐾 Huellas doradas', d.huellas.length / 20, 15], ['📷 Fotos de Bigotes', d.fotos.length / 12, 15],
      ['✨ Poderes', d.powers.length / 4, 5], ['❤️ Vidas de gato', (d.maxLives - 3) / 6, 5], ['💖 Amistad', heartSum / (NEIGHBORS.length * 5), 10],
      ['🐟 Pescaditos', (s.fish || []).length / 40, 5], ['📜 Encargos de vecinos', Math.min(1, quests / 10), 5], ['📋 Tablón', Math.min(1, d.board / 10), 5],
      ['🎉 Eventos', ((ev.market ? 1 : 0) + (ev.race ? 1 : 0) + (ev.storm ? 1 : 0)) / 3, 5],
    ];
  }
  A.pct = () => Math.floor(parts().reduce((a, [, f, w]) => a + Math.min(1, f) * w, 0) + 1e-6);
  function pending() {
    const d = D(), out = [];
    if (!hub()) out.push('📖 Termina la historia del Acto 2');
    for (const p of POWERS2) if (!has(p.id)) out.push(`✨ Consigue el poder ${p.icon} ${p.name}`);
    const hz = {}; for (const h of huellas) if (!d.huellas.includes(h.i)) hz[h.zone] = (hz[h.zone] || 0) + 1;
    for (const [z, n] of Object.entries(hz)) out.push(`🐾 ${n} huella${n > 1 ? 's' : ''} dorada${n > 1 ? 's' : ''} en ${ZN[z]}`);
    const fz = {}; for (const f of fotos) if (!d.fotos.includes(f.i)) fz[f.zone] = (fz[f.zone] || 0) + 1;
    for (const [z, n] of Object.entries(fz)) out.push(`📷 ${n} foto${n > 1 ? 's' : ''} de Bigotes en ${ZN[z]}`);
    for (const n of NEIGHBORS) if ((d.hearts[n.id] || 0) < 5) out.push(`💖 Visita a ${n.name} (${d.hearts[n.id] || 0}/5)`);
    if (d.board < 10) out.push(`📋 Haz encargos del tablón (${d.board}/10)`);
    if (!d.events.market) out.push('🐟 Maúlla al pescadero un sábado o domingo (mercado)');
    if (!d.events.race) out.push('🏁 Maúlla a Garra en el puerto para echar una carrera');
    if (!d.events.storm) out.push('⛈️ Espera una noche de tormenta y rescata gatitos');
    const fish = (G.save().fish || []).length; if (fish < 40) out.push(`🐟 Pescaditos de la ciudad (${fish}/40)`);
    return out;
  }
  A.pending = pending;
  let tgtName = '';
  A.target = () => {
    if (L) { tgtName = L.Lc.name; return lairTarget(); }
    if (!hub() || G.state() !== 'play') return null;
    const d = D(); let b = null, bd = 1e9;
    for (const h of huellas) if (!d.huellas.includes(h.i) && reach(h.zone, h.req)) { const dd = near2(h.x, h.z); if (dd < bd) { bd = dd; b = [h.x, h.z, h.y]; tgtName = `huella dorada en ${ZN[h.zone]}`; } }
    for (const f of fotos) if (!d.fotos.includes(f.i) && reach(f.zone, f.req)) { const dd = near2(f.x, f.z); if (dd < bd) { bd = dd; b = [f.x, f.z, f.y]; tgtName = `foto de Bigotes en ${ZN[f.zone]}`; } }
    if (b) return b;
    tgtName = 'el tablón de la plaza'; return [W.board[0], W.board[1]];
  };

  // ---------- diario ----------
  A.openDiary = () => {
    if (G.state() !== 'play' || !on()) return false;
    const d = D(), N = G.nMissions(), a2 = G.MI('a2_inicio'), done = Math.max(0, Math.min(12, G.mi() - a2));
    let h = `<div class="wHead"><b>📔 Diario de Cookie</b><span>⭐ ${A.pct()}%</span></div>`;
    h += `<div class="wSlot">📖 Historia</div><div class="wStats" style="text-align:left;margin:4px 0">${hub() ? '¡Acto 2 completado! Eres el héroe del barrio 🦸' : `Acto 2: ${done}/12 capítulos · ${G.MISSIONS[G.mi()] ? G.MISSIONS[G.mi()].title : ''}`}</div>`;
    h += `<div class="wSlot">✨ Poderes del Acto 2 · ❤️ Vidas ${d.lives}/${d.maxLives} (máx. 9)</div><div class="wPow">`;
    for (const p of POWERS2) { const ok = has(p.id); h += `<div class="${ok ? 'ok' : 'no'}"><i>${p.icon}</i><b>${p.name}</b><small>${ok ? p.text : '🔒 Sigue la historia'}</small></div>`; }
    h += `</div><div class="wSlot">🐾 Huellas doradas ${d.huellas.length}/20 · 📷 Fotos de Bigotes ${d.fotos.length}/12</div><div class="wGrid">`;
    for (const z of ['c', 'n', 'e', 's', 'w']) { const hh = huellas.filter(x => x.zone === z), ff = fotos.filter(x => x.zone === z); const ok = reachZone(z);
      h += `<div class="wItem ${ok ? 'own' : 'lock'}"><i>${{ c: '🏙️', n: '🏠', e: '⚓', s: '🕳️', w: '🌲' }[z]}</i><b>${ZN[z][0].toUpperCase() + ZN[z].slice(1)}</b><small>🐾 ${hh.filter(x => d.huellas.includes(x.i)).length}/${hh.length} · 📷 ${ff.filter(x => d.fotos.includes(x.i)).length}/${ff.length}${ok ? '' : ' · 🔒'}</small></div>`; }
    h += `</div><div class="wSlot">📷 Álbum de Bigotes</div><div class="wGrid">`;
    for (const f of fotos) { const ok = d.fotos.includes(f.i); h += `<div class="wItem ${ok ? 'on' : 'lock'}"><i>${ok ? '🖼️' : '❔'}</i><small>${ok ? f.cap : '???'}</small></div>`; }
    h += `</div>${d.secret ? '<div class="wStats">⭐ Final secreto desbloqueado</div>' : '<div class="wStats">Junta las 12 fotos para ver un final secreto ⭐</div>'}`;
    h += `<div class="wSlot">💖 Amistad</div><div class="wGrid">`;
    for (const n of NEIGHBORS) { const k = Math.min(5, d.hearts[n.id] || 0); h += `<div class="wItem ${k >= 5 ? 'on' : 'own'}"><i>${n.face}</i><b>${n.name}</b><small>${'♥'.repeat(k)}${'♡'.repeat(5 - k)}${d.gifts.includes(n.id) ? ' 🎁' : ''}</small></div>`; }
    const e = d.events; h += `</div><div class="wStats">📋 Tablón: ${d.board} encargos · 🐟 Mercado: ${e.market} · 🏁 Carreras ganadas: ${e.race} · ⛈️ Tormentas: ${e.storm}</div>`;
    const pe = pending(); h += `<div class="wSlot">📝 Te queda por hacer</div><div class="wStats" style="text-align:left">${pe.length ? pe.slice(0, 8).map(x => '• ' + x).join('<br>') : '¡Lo has hecho TODO! 🏆 El tablón y los eventos siguen para siempre.'}</div>`;
    if (bq) h += `<button id="dDrop" class="btn" style="background:#ef476f;color:#fff;margin-bottom:10px">Abandonar encargo del tablón</button>`;
    h += `<button id="wClose" class="btn">Cerrar</button>`;
    G.setState('ward'); const w = $('ward'); w.innerHTML = h; w.classList.add('on'); w.scrollTop = 0;
    $('wClose').onclick = X.closeWard; if ($('dDrop')) $('dDrop').onclick = () => { dropBoard(); X.closeWard(); G.toast('Encargo abandonado'); };
    return true;
  };

  // ---------- bucle ----------
  let hubT = 0;
  A.update = dt => {
    const st = G.state(), act = on() && st !== 'title', t = performance.now() / 1000; hintT -= dt;
    const bd = $('btnDiary'); if (bd) bd.style.display = act ? '' : 'none';
    const lv = $('lives'); if (lv) lv.style.display = act ? '' : 'none';
    if (!act) { hud2(); return; }
    updateCollect(t);
    if (L) updateLair(dt);
    updateBoard(t); updateEvent(dt, t);
    if (hub() && st === 'play') { hubT -= dt; if (hubT <= 0) { hubT = 0.5; A.target(); $('mObj').textContent = `📔 ${A.pct()}% · La flecha te lleva a: ${tgtName}`; } }
    hud2();
  };
  A.onHub = () => { const d = D(); applyGates(); applyLairs(); applyCollect(); refreshLives(); if (!d.hubSeen) { d.hubSeen = true; G.persist(); setTimeout(() => G.toast('📔 Abre tu Diario para ver todo lo que te queda. ¡La flecha siempre te guía!'), 1500); } };
  A.refresh = () => { applyGates(); applyLairs(); applyCollect(); refreshLives(); };
  A.reset = () => { clearLair(); endEvent(false, true); dropBoard(); stormT = 200; for (const lr of Object.values(W.lairs)) resetBoxes(lr); A.refresh(); };
  A.inZone = (x, z) => zoneOf(x, z);

  // ganchos de prueba
  A.solveLair = () => { if (!L) return false; L.phase = 'boss'; L.hits = 2; setWall(L.lr.door, true, L.lr); setWall(L.lr.lock, true, L.lr); L.hits = 3; winLair(); return true; };
  A.lairPhase = ph => { if (!L) return null; if (ph) { L.phase = ph; if (ph !== 'plates') setWall(L.lr.door, true, L.lr); if (ph === 'boss') setWall(L.lr.lock, true, L.lr); } return L.phase; };
  A.lair = () => L && { id: L.id, phase: L.phase, hits: L.hits, cp: L.cp, boss: L.boss && [L.boss.p.x, L.boss.p.z, L.boss.p.y], perch: L.perch, hop: !!L.hop, inv: L.inv, perches: L.lr.perches, boxes: L.lr.boxes.map(b => [(b.c.x1 + b.c.x2) / 2, (b.c.z1 + b.c.z2) / 2]), plates: L.lr.plates.map(p => [p.x, p.z, p.on]), key: L.lr.keyPos, lock: lockPos(L.lr), reset: [L.lr.reset.x, L.lr.reset.z], haz: L.haz.map(h => [h.o.position.x, h.o.position.z]) };
  A.grant = id => { grantPower(id); };
  A.openGate = openGate; A.startEvent = startEvent; A.startBoard = startBoard; A.addHeart = addHeart; A.dropBoard = dropBoard; A.endEvent = endEvent;
  A.board = () => bq && { kind: bq.kind, title: bq.title, target: bqTarget(), nb: bq.nb, npc: bq.npc, items: bq.items && bq.items.map(i => [i.x, i.z, i.y, i.got]) };
  A.event = () => ev && { kind: ev.kind, t: ev.t, target: evTarget(), pi: ev.pi, gi: ev.gi, items: ev.items && ev.items.map(i => [i.x, i.z, i.got]) };
  A.state = () => ({ x2: JSON.parse(JSON.stringify(D())), pct: A.pct(), swimming, gliding, dark, lair: A.lair(), board: A.board(), event: A.event(), pending: pending() });
  A.huellas = huellas.map(h => [h.x, h.z, h.y, h.req, h.zone]); A.fotos = fotos.map(f => [f.x, f.z, f.y, f.req, f.zone]);
  A.setStormT = v => { stormT = v; };
  A.refresh();
  return A;
}
