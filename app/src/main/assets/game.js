import * as THREE from './three.module.min.js';
import { buildWorld, makeCat, makeDog, makeHuman, makePigeon, makeFish, makeCar, animate, mat, rng } from './world.js';
import { MISSIONS as MISSIONS1, SPEAKERS, P } from './story.js';
import { Sound } from './audio.js';
import { setAniso } from './textures.js';
import { initExtras } from './extras.js';
import { MISSIONS2, SPEAKERS2 } from './story2.js';
import { buildAct2World } from './act2world.js';
import { initAct2, questMesh, HUB_NPCS } from './act2.js';
const MISSIONS = MISSIONS1.concat(MISSIONS2); Object.assign(SPEAKERS, SPEAKERS2);

const $ = id => document.getElementById(id);
const SAVE_KEY = 'cookie.save.v1';
const lowEnd = (navigator.hardwareConcurrency || 4) <= 4;

// ---------- render ----------
const renderer = new THREE.WebGLRenderer({ canvas: $('c'), antialias: (devicePixelRatio || 1) < 2, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, lowEnd ? 1.25 : 1.6));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
setAniso(Math.min(8, renderer.capabilities.getMaxAnisotropy()));
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x9fd8ff, 40, 150);
const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 400);
const hemi = new THREE.HemisphereLight(0xffffff, 0x8d7b68, 0.9); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 1.6); sun.castShadow = true;
sun.shadow.mapSize.set(lowEnd ? 1024 : 2048, lowEnd ? 1024 : 2048);
Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 120 }); sun.shadow.bias = -0.0005;
scene.add(sun, sun.target);
function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w / h < 1.2 ? 72 : 60; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();

const world = buildWorld(scene);
if (lowEnd) world.grass.mesh.count = Math.floor(world.grass.full * 0.6);
// calidad adaptativa: si va lento, primero menos hierba, luego sin sombras
let quality = 2;
function degrade() {
  if (quality === 2) { quality = 1; world.grass.mesh.count = Math.floor(world.grass.full * 0.35); }
  else if (quality === 1) { quality = 0; renderer.shadowMap.enabled = false; sun.castShadow = false; scene.traverse(o => { if (o.material) [].concat(o.material).forEach(m => m.needsUpdate = true); }); }
}
const COL = world.colliders;
const W2 = buildAct2World(scene, COL);

// cielo nocturno
const starGeo = new THREE.BufferGeometry(); const sp = []; const SR = rng(7);
for (let i = 0; i < 700; i++) { const th = SR() * Math.PI * 2, ph = SR() * Math.PI * 0.45; sp.push(Math.cos(th) * Math.sin(ph) * 300, Math.cos(ph) * 300, Math.sin(th) * Math.sin(ph) * 300); }
starGeo.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 1.4, fog: false, transparent: true, opacity: 0 })); scene.add(stars);
const bigStar = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex('#fff6c8'), fog: false, transparent: true, opacity: 0, depthWrite: false })); bigStar.scale.set(18, 18, 1); bigStar.position.set(-120, 160, -200); scene.add(bigStar);
const moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex('#dfe9ff'), fog: false, transparent: true, opacity: 0, depthWrite: false })); moon.scale.set(40, 40, 1); moon.position.set(150, 140, 120); scene.add(moon);
function glowTex(c) { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d'); const g = x.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, c); g.addColorStop(0.25, c); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(cv); }
function heartTex(color) { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d'); x.fillStyle = color; x.beginPath(); x.moveTo(32, 56); x.bezierCurveTo(-8, 30, 12, 0, 32, 18); x.bezierCurveTo(52, 0, 72, 30, 32, 56); x.fill(); return new THREE.CanvasTexture(cv); }

// lluvia
const RAIN_N = lowEnd ? 1200 : 2200;
const rainGeo = new THREE.BufferGeometry(); const rp = new Float32Array(RAIN_N * 6);
rainGeo.setAttribute('position', new THREE.BufferAttribute(rp, 3));
const rain = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({ color: 0xaecbe8, transparent: true, opacity: 0.55 })); rain.frustumCulled = false; rain.visible = false; scene.add(rain);
for (let i = 0; i < RAIN_N; i++) { rp[i * 6] = rp[i * 6 + 3] = (Math.random() - 0.5) * 50; rp[i * 6 + 1] = Math.random() * 25; rp[i * 6 + 4] = rp[i * 6 + 1] + 0.6; rp[i * 6 + 2] = rp[i * 6 + 5] = (Math.random() - 0.5) * 50; }

// ---------- ambientes ----------
const ENV = {
  day:    { sky: 0x9fd8ff, fog: [45, 160], sun: 1.7, sunC: 0xfff4e0, hemi: 0.95, win: 0, stars: 0, lamp: 0.2, sunPos: [40, 60, 25] },
  sunset: { sky: 0xf4a07a, fog: [35, 140], sun: 1.2, sunC: 0xffb37a, hemi: 0.7, win: 0.4, stars: 0.15, lamp: 0.8, sunPos: [-60, 25, 30] },
  night:  { sky: 0x0d1530, fog: [25, 110], sun: 0.35, sunC: 0x9fb6ff, hemi: 0.35, win: 1, stars: 1, lamp: 1.4, sunPos: [50, 70, 40] },
  storm:  { sky: 0x4b5563, fog: [18, 80], sun: 0.45, sunC: 0xc9d3e0, hemi: 0.55, win: 0.6, stars: 0, lamp: 1, sunPos: [30, 70, 20] },
};
let envCur = { ...ENV.day }, envTarget = ENV.day, envName = 'day';
const tmpC = new THREE.Color(), tmpC2 = new THREE.Color();
function setEnv(name, rainOn) { envName = name; envTarget = ENV[name]; rain.visible = !!rainOn; Sound.setRain(!!rainOn); }
let lightning = 4, flashT = 0;
function updateEnv(dt) {
  const k = Math.min(1, dt * 1.2), E = envTarget;
  tmpC.set(envCur.sky); tmpC.lerp(tmpC2.set(E.sky), k); envCur.sky = tmpC.getHex();
  tmpC.set(envCur.sunC); tmpC.lerp(tmpC2.set(E.sunC), k); envCur.sunC = tmpC.getHex();
  for (const p of ['sun', 'hemi', 'win', 'stars', 'lamp']) envCur[p] += (E[p] - envCur[p]) * k;
  envCur.fog = [envCur.fog[0] + (E.fog[0] - envCur.fog[0]) * k, envCur.fog[1] + (E.fog[1] - envCur.fog[1]) * k];
  envCur.sunPos = envCur.sunPos.map((v, i) => v + (E.sunPos[i] - v) * k);
  let flash = 0;
  if (rain.visible && envName === 'storm') { lightning -= dt; if (lightning < 0) { lightning = 6 + Math.random() * 9; flashT = 0.35; Sound.thunder(); } }
  if (flashT > 0) { flashT -= dt; flash = flashT > 0.2 || (flashT < 0.12 && flashT > 0.06) ? 1.6 : 0; }
  scene.background = (scene.background || new THREE.Color()).set(envCur.sky);
  if (flash) scene.background.offsetHSL(0, 0, 0.3);
  scene.fog.color.set(envCur.sky); scene.fog.near = envCur.fog[0]; scene.fog.far = envCur.fog[1];
  sun.intensity = envCur.sun + flash; sun.color.set(envCur.sunC); hemi.intensity = envCur.hemi + flash * 0.5;
  for (const m of world.windowMats) m.emissiveIntensity = envCur.win * 0.9;
  world.lampMat.emissiveIntensity = envCur.lamp;
  stars.material.opacity = envCur.stars; moon.material.opacity = envCur.stars * 0.9;
  bigStar.material.opacity = save.star ? envCur.stars * (0.85 + Math.sin(performance.now() / 400) * 0.15) : 0;
}

// ---------- personajes ----------
const cookie = makeCat(); scene.add(cookie);
const cat = { p: new THREE.Vector3(P.start[0], 0, P.start[1]), vy: 0, ground: true, yaw: Math.PI, speed: 0, coyote: 0, hurt: 0 };
const npcs = {};
function addNpc(id, obj, extra = {}) { obj.visible = false; scene.add(obj); npcs[id] = { id, obj, p: new THREE.Vector3(), mode: 'idle', yaw: 0, speed: 0, ...extra }; }
addNpc('bigotes', makeCat({ body: 0x8a8f98, stripe: 0x4a4e57, belly: 0xd9d9d9, eye: 0xf6c445, scale: 1.08 }));
addNpc('luna', makeCat({ body: 0xf5f5f5, stripe: 0xcfcfcf, belly: 0xffffff, eye: 0x4ea8de, scale: 0.6, stripes: false }));
addNpc('mluna', makeCat({ body: 0xf0f0f0, stripe: 0xbdbdbd, belly: 0xffffff, eye: 0x4ea8de, scale: 0.98, stripes: false }));
addNpc('lucia', makeHuman({ shirt: 0xf28482, pants: 0x264653, hair: 0x6b3e26, scale: 0.72, scarf: true, skirt: true, long: true }));
addNpc('mama', makeHuman({ shirt: 0x4f8a8b, pants: 0x3a3a3a, hair: 0x6b3e26, long: true, skirt: true }));
addNpc('papa', makeHuman({ shirt: 0x3d5a80, pants: 0x2b2d42, hair: 0x2b1d14, scale: 1.05 }));
addNpc('pesc', makeHuman({ shirt: 0xf1faee, pants: 0x2a9d8f, hair: 0x222222 }));
addNpc('bruto', makeDog());
addNpc('abuela', makeHuman({ shirt: 0x9b5de5, pants: 0x4a4e69, hair: 0xdddddd, long: true, skirt: true, scale: 0.92 }));
{ const gull = makePigeon(); gull.children.forEach(m => { if (m.material && m.material.color.getHex() === 0x8e9aaf) m.material = mat(0xf5f7fa); }); gull.scale.setScalar(2.4); addNpc('gaviota', gull, { bird: true }); }
// Acto 2
{ const pal = makePigeon(); pal.scale.setScalar(3.2); addNpc('palomo', pal, { bird: true }); }
addNpc('garra', makeCat({ body: 0x4a4e57, stripe: 0x2b2d33, belly: 0x8d8f94, eye: 0xf6c445, scale: 1.12 }));
addNpc('farero', makeHuman({ shirt: 0x1d3557, pants: 0x3a3a3a, hair: 0xeeeeee, scale: 0.95 }));
{ const r = makeCat({ body: 0x7d7d7d, stripe: 0x5a5a5a, belly: 0xbdbdbd, eye: 0xff2d2d, scale: 0.5, stripes: false }); addNpc('reyrata', r); }
addNpc('zorrito', makeCat({ body: 0xe76f51, stripe: 0xc4553a, belly: 0xfff1e6, eye: 0x3a2a1a, scale: 0.55, stripes: false }));
addNpc('mzorra', makeCat({ body: 0xd9653b, stripe: 0xb5502e, belly: 0xfff1e6, eye: 0x3a2a1a, scale: 0.95, stripes: false }));
const MI = id => MISSIONS.findIndex(m => m.id === id);
let A = null;
const OLD_IDS = ['prologo', 'barriga', 'bigotes', 'luna', 'banco', 'bufanda', 'adios', 'tormenta', 'camino'];
const curId = () => (MISSIONS[mi] || {}).id;

// paseantes
const walkers = []; const WR = rng(99);
for (let i = 0; i < 9; i++) {
  const h = makeHuman({ shirt: [0xe63946, 0x457b9d, 0x2a9d8f, 0xf4a261, 0x6d597a, 0x588157][i % 6], pants: [0x1d3557, 0x333333, 0x6c584c][i % 3], hair: [0x2b1d14, 0x6b3e26, 0xd4a373, 0x111111][i % 4], long: i % 2 === 0, skirt: i % 3 === 0 });
  scene.add(h); const vertical = i % 2 === 0; const off = (i % 4 < 2 ? 6.6 : -6.6);
  walkers.push({ obj: h, vertical, off, s: -60 + WR() * 120, dir: WR() < 0.5 ? 1 : -1, sp: 1.3 + WR() * 0.6, talk: 0 });
}
// palomas
const pigeons = [];
for (let i = 0; i < 12; i++) { const g = makePigeon(); scene.add(g); const a = i / 12 * Math.PI * 2, r = 6 + (i % 3) * 2.5; pigeons.push({ obj: g, home: [Math.cos(a) * r, Math.sin(a) * r], fly: 0, vy: 0, t: Math.random() * 5 }); }
// coches (carretera de circunvalación)
const cars = [0xe63946, 0x1d3557, 0xffb703, 0x2a9d8f].map((c, i) => { const o = makeCar(c); scene.add(o); return { obj: o, s: i * 156, sp: 7 + i }; });
function ringPos(s) { const L = 156, tot = L * 4, u = ((s % tot) + tot) % tot, side = Math.floor(u / L), t = u - side * L, a = 78; switch (side) { case 0: return [-a + t, -a + 2.2, Math.PI / 2]; case 1: return [a - 2.2, -a + t, 0]; case 2: return [a - t, a - 2.2, -Math.PI / 2]; default: return [-a + 2.2, a - t, Math.PI]; } }

// pescaditos coleccionables
const fishes = []; const FR = rng(42);
function free(x, z) { return !COL.some(c => x > c.x1 - 0.6 && x < c.x2 + 0.6 && z > c.z1 - 0.6 && z < c.z2 + 0.6); }
while (fishes.length < 40) {
  let x, z; const k = FR();
  if (k < 0.45) { const lines = [0, 80, -80]; const l = lines[Math.floor(FR() * 3)]; const o = (FR() < 0.5 ? 1 : -1) * (l ? 5.2 : 6.4); const t = -118 + FR() * 236; if (FR() < 0.5) { x = l + o; z = t; } else { x = t; z = l + o; } }
  else { const zones = [[-70, -14, -70, -14], [14, 66, 14, 66], [14, 66, -66, -14], [-46, -34, 6, 76], [-16, 16, -16, 16], [88, 122, -122, -90]]; const zz = zones[Math.floor(FR() * zones.length)]; x = zz[0] + FR() * (zz[1] - zz[0]); z = zz[2] + FR() * (zz[3] - zz[2]); }
  if (!free(x, z) || Math.hypot(x, z) < 4) continue;
  const f = makeFish(0x8ecae6); f.position.set(x, 0.6, z); scene.add(f); fishes.push({ id: fishes.length, obj: f, x, z });
}
// partículas (corazones / confeti)
const parts = [];
const heartMat = new THREE.SpriteMaterial({ map: heartTex('#ff4d6d'), transparent: true, depthWrite: false });
function burst(kind, at, n = 14) {
  for (let i = 0; i < n; i++) {
    let o;
    if (kind === 'confetti') { o = new THREE.Mesh(new THREE.PlaneGeometry(0.25, 0.15), new THREE.MeshBasicMaterial({ color: [0xff4d6d, 0xffd166, 0x06d6a0, 0x118ab2, 0xc77dff][i % 5], side: THREE.DoubleSide })); o.position.set(at.x + (Math.random() - 0.5) * 8, at.y + 6 + Math.random() * 4, at.z + (Math.random() - 0.5) * 8); }
    else { o = new THREE.Sprite(heartMat.clone()); o.scale.setScalar(0.5 + Math.random() * 0.4); o.position.set(at.x + (Math.random() - 0.5) * 1.5, at.y + 1 + Math.random(), at.z + (Math.random() - 0.5) * 1.5); }
    scene.add(o); parts.push({ o, kind, life: kind === 'confetti' ? 5 : 2.2, v: new THREE.Vector3((Math.random() - 0.5) * (kind === 'confetti' ? 1 : 0.8), kind === 'confetti' ? -1.5 : 1.5 + Math.random(), (Math.random() - 0.5) * 0.8), r: Math.random() * 6 });
  }
}
function updateParts(dt) {
  for (let i = parts.length - 1; i >= 0; i--) { const q = parts[i]; q.life -= dt; q.o.position.addScaledVector(q.v, dt); if (q.kind === 'confetti') { q.o.rotation.x += q.r * dt; q.o.rotation.y += dt * 3; } else q.o.material.opacity = Math.min(1, q.life); if (q.life <= 0) { scene.remove(q.o); parts.splice(i, 1); } }
}

// marcador de objetivo
const beacon = new THREE.Group(); scene.add(beacon);
const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 30, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide, fog: false })); beam.position.y = 15; beacon.add(beam);
const ring = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.12, 8, 30), new THREE.MeshBasicMaterial({ color: 0xffd166 })); ring.rotation.x = Math.PI / 2; ring.position.y = 0.15; beacon.add(ring);
// objetos de misión
const questItems = [];
function posterTex() { const cv = document.createElement('canvas'); cv.width = 128; cv.height = 160; const x = cv.getContext('2d'); x.fillStyle = '#fffdf3'; x.fillRect(0, 0, 128, 160); x.fillStyle = '#d62828'; x.font = 'bold 15px sans-serif'; x.textAlign = 'center'; x.fillText('¿HAS VISTO', 64, 22); x.fillText('A COOKIE?', 64, 40); x.fillStyle = '#f28c28'; x.beginPath(); x.arc(64, 90, 30, 0, 7); x.fill(); x.beginPath(); x.moveTo(38, 75); x.lineTo(44, 50); x.lineTo(56, 64); x.moveTo(90, 75); x.lineTo(84, 50); x.lineTo(72, 64); x.fill(); x.fillStyle = '#222'; x.fillRect(52, 84, 6, 8); x.fillRect(70, 84, 6, 8); x.font = '12px sans-serif'; x.fillText('Le queremos en casa', 64, 140); x.fillText('— Lucía ♥', 64, 155); return new THREE.CanvasTexture(cv); }
function makeQuestItem(kind, x, z, y) {
  const qm = questMesh(kind); if (qm) { qm.position.set(x, y || 0, z); scene.add(qm); return { obj: qm, kind, x, z, y: y || 0, got: false }; }
  const g = new THREE.Group();
  if (kind === 'fishq') { const f = makeFish(0xffb703); f.scale.setScalar(1.5); f.position.y = 0.7; g.add(f); }
  else if (kind === 'scarf') { const s = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.12, 6, 14), mat(0xd62828, { emissive: 0xd62828, emissiveIntensity: 0.3 })); s.position.y = 0.4; g.add(s); const t = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.7, 0.08), mat(0xd62828)); t.position.set(0.3, 0.2, 0); t.rotation.z = 0.5; g.add(t); }
  else if (kind === 'yarn') { const y = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 10), mat(0xd62828, { emissive: 0xd62828, emissiveIntensity: 0.25, roughness: 0.9 })); y.position.y = 0.4; g.add(y); for (let i = 0; i < 3; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.025, 4, 16), mat(0x9d0208)); r.position.y = 0.4; r.rotation.set(i, i * 1.3, 0); g.add(r); } }
  else if (kind === 'collar') { const c = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.08, 6, 16), mat(0x1d70d6, { emissive: 0x1d70d6, emissiveIntensity: 0.3 })); c.position.y = 0.5; g.add(c); const tag = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.04, 12), mat(0xffd166, { metalness: 0.6, roughness: 0.3, emissive: 0x8a6d00, emissiveIntensity: 0.3 })); tag.rotation.x = Math.PI / 2; tag.position.set(0, 0.06, 0.02); g.add(tag); }
  else if (kind === 'flower') { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.7, 5), mat(0x2d6a4f)); st.position.y = 0.35; g.add(st); for (let i = 0; i < 6; i++) { const pe = new THREE.Mesh(new THREE.SphereGeometry(0.12, 6, 5), mat([0xff8fab, 0xffd6e0, 0xc77dff][i % 3], { emissive: 0xff8fab, emissiveIntensity: 0.25 })); pe.position.set(Math.cos(i) * 0.16, 0.75, Math.sin(i) * 0.16); g.add(pe); } const ce = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 5), mat(0xffd166)); ce.position.y = 0.76; g.add(ce); }
  else { const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.6, 6), mat(0x555555)); pole.position.y = 1.3; g.add(pole); const pp = new THREE.Mesh(new THREE.PlaneGeometry(1, 1.25), new THREE.MeshStandardMaterial({ map: posterTex(), side: THREE.DoubleSide, emissive: 0xffffff, emissiveIntensity: 0.15 })); pp.position.set(0, 1.5, 0.08); g.add(pp); }
  g.position.set(x, y || 0, z); scene.add(g); return { obj: g, kind, x, z, y: y || 0, got: false };
}
function clearQuestItems() { for (const q of questItems) scene.remove(q.obj); questItems.length = 0; }

// ---------- guardado ----------
const DEFAULT_SAVE = () => ({ mi: 0, fish: [], star: false, bell: false, done: false, pos: null, sound: true });
let save = load();
function load() { try { const s = Object.assign(DEFAULT_SAVE(), JSON.parse(localStorage.getItem(SAVE_KEY) || '{}')); delete s.extra; delete s.extraDone; return s; } catch { return DEFAULT_SAVE(); } }
function persist() { if (state !== 'title') save.pos = [cat.p.x, cat.p.y, cat.p.z]; try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch {} }
function applyFish() { for (const f of fishes) f.obj.visible = !save.fish.includes(f.id); $('fishN').textContent = save.fish.length; if (X) X.refresh(); }

// ---------- estado ----------
let X = null;
let state = 'title', mi = 0, si = 0, step = null, stepData = {}, dogOn = false;
let focusNpc = null, focusYaw = null, starLook = 0;

// ---------- entrada ----------
const input = { x: 0, y: 0, jump: false, jumpHeld: false, keys: {} };
let joyId = null, joyO = [0, 0], camId = null, camLast = [0, 0], camIdle = 0;
let camYaw = Math.PI, camPitch = 0.32;
const camDist = 7.5;
const joyBase = $('joy'), joyKnob = $('knob');
const stage = $('touch');
stage.addEventListener('pointerdown', e => {
  Sound.unlock();
  if (state !== 'play') return;
  if (e.clientX < innerWidth * 0.45 && joyId === null) { joyId = e.pointerId; joyO = [e.clientX, e.clientY]; joyBase.style.left = e.clientX + 'px'; joyBase.style.top = e.clientY + 'px'; joyBase.classList.add('on'); joyKnob.style.transform = 'translate(-50%,-50%)'; }
  else if (camId === null) { camId = e.pointerId; camLast = [e.clientX, e.clientY]; }
  try { stage.setPointerCapture(e.pointerId); } catch {}
});
stage.addEventListener('pointermove', e => {
  if (e.pointerId === joyId) { let dx = e.clientX - joyO[0], dy = e.clientY - joyO[1]; const m = Math.hypot(dx, dy), R = 55; if (m > R) { dx *= R / m; dy *= R / m; } input.x = dx / R; input.y = dy / R; joyKnob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`; }
  else if (e.pointerId === camId) { camYaw -= (e.clientX - camLast[0]) * 0.006; camPitch = Math.max(0.08, Math.min(0.9, camPitch + (e.clientY - camLast[1]) * 0.004)); camLast = [e.clientX, e.clientY]; camIdle = 0; }
});
const endPtr = e => { if (e.pointerId === joyId) { joyId = null; input.x = input.y = 0; joyBase.classList.remove('on'); } if (e.pointerId === camId) camId = null; };
stage.addEventListener('pointerup', endPtr); stage.addEventListener('pointercancel', endPtr);
const holdBtn = (id, fn) => { const b = $(id); b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); Sound.unlock(); b.classList.add('down'); fn(); }); const up = () => b.classList.remove('down'); b.addEventListener('pointerup', up); b.addEventListener('pointerleave', up); };
holdBtn('btnJump', () => { input.jump = true; input.jumpHeld = true; });
{ const bj = $('btnJump'), rel = () => { input.jumpHeld = false; }; bj.addEventListener('pointerup', rel); bj.addEventListener('pointerleave', rel); bj.addEventListener('pointercancel', rel); }
holdBtn('btnMeow', () => meow());
addEventListener('keydown', e => { input.keys[e.code] = true; if (state === 'dialog' && (e.code === 'Enter' || e.code === 'Space')) { nextLine(); return; } if (e.code === 'Space') { input.jump = true; input.jumpHeld = true; } if (e.code === 'KeyE') meow(); if (e.code === 'KeyJ' && A) { if (state === 'ward') X.closeWard(); else A.openDiary(); } });
$('btnDiary').addEventListener('pointerdown', e => { e.stopPropagation(); }); $('btnDiary').onclick = () => { Sound.unlock(); if (A) A.openDiary(); };
holdBtn('btnTurbo', () => X.turbo());
holdBtn('btnSniff', () => X.sniff());
$('btnWard').addEventListener('pointerdown', e => { e.stopPropagation(); }); $('btnWard').onclick = () => { Sound.unlock(); X.openWard(); };
addEventListener('keydown', e => { if (e.code === 'KeyQ') X.turbo(); if (e.code === 'KeyF') X.sniff(); if (e.code === 'KeyR') { if (state === 'ward') X.closeWard(); else X.openWard(); } });
addEventListener('keyup', e => { input.keys[e.code] = false; if (e.code === 'Space') input.jumpHeld = false; });

// ---------- física ----------
const RAD = 0.42;
function blocked(x, z, y) { for (const c of COL) if (c.top > y + 0.45 && x + RAD > c.x1 && x - RAD < c.x2 && z + RAD > c.z1 && z - RAD < c.z2) return true; return false; }
function groundAt(x, z, y) { let g = 0; for (const c of COL) if (c.top <= y + 0.45 && c.top > g && x + 0.2 > c.x1 && x - 0.2 < c.x2 && z + 0.2 > c.z1 && z - 0.2 < c.z2) g = c.top; return g; }
function moveCat(dt) {
  let ix = input.x, iy = input.y;
  if (input.keys.KeyW || input.keys.ArrowUp) iy = -1; if (input.keys.KeyS || input.keys.ArrowDown) iy = 1;
  if (input.keys.KeyA || input.keys.ArrowLeft) ix = -1; if (input.keys.KeyD || input.keys.ArrowRight) ix = 1;
  const m = Math.min(1, Math.hypot(ix, iy));
  const fx = Math.sin(camYaw), fz = Math.cos(camYaw);
  // adelante = (fx,fz); derecha de cámara = (-fz, fx)
  let dx = fx * -iy + -fz * ix, dz = fz * -iy + fx * ix;
  const dl = Math.hypot(dx, dz) || 1; dx /= dl; dz /= dl;
  const target = m > 0.08 ? m * 7.2 * X.speedMul() * (A ? A.speedMul() : 1) : 0;
  cat.speed += (target - cat.speed) * Math.min(1, dt * 8);
  if (m > 0.08) { const want = Math.atan2(dx, dz); let d = want - cat.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); cat.yaw += d * Math.min(1, dt * 12); }
  const vx = Math.sin(cat.yaw) * cat.speed, vz = Math.cos(cat.yaw) * cat.speed;
  const nx = cat.p.x + vx * dt; if (!blocked(nx, cat.p.z, cat.p.y)) cat.p.x = nx; else if (A && A.push(nx, cat.p.z, cat.p.y, vx * dt, 0) && !blocked(nx, cat.p.z, cat.p.y)) cat.p.x = nx; else if (A) A.climb(nx, cat.p.z, cat.p.y);
  const nz = cat.p.z + vz * dt; if (!blocked(cat.p.x, nz, cat.p.y)) cat.p.z = nz; else if (A && A.push(cat.p.x, nz, cat.p.y, 0, vz * dt) && !blocked(cat.p.x, nz, cat.p.y)) cat.p.z = nz; else if (A) A.climb(cat.p.x, nz, cat.p.y);
  const g = groundAt(cat.p.x, cat.p.z, cat.p.y);
  cat.coyote = cat.ground ? 0.12 : cat.coyote - dt;
  if (A && A.swimming()) input.jump = false;
  if (input.jump && cat.coyote > 0) { cat.vy = 8.4; cat.ground = false; cat.coyote = 0; Sound.jump(); }
  else if (input.jump && !cat.ground && X.jumpAir()) { cat.vy = Math.max(cat.vy + 4, 8); Sound.jump(); }
  input.jump = false;
  if (cat.p.y > g + 0.01 || cat.vy > 0) { cat.vy -= 22 * dt; if (A) cat.vy = A.glide(cat.vy); cat.p.y += cat.vy * dt; cat.ground = false; if (cat.p.y <= g) { cat.p.y = g; cat.vy = 0; cat.ground = true; } }
  else { cat.p.y = g; cat.vy = 0; cat.ground = true; }
  if (blocked(cat.p.x, cat.p.z, cat.p.y)) cat.p.y += 0.05; // nunca atascado dentro de algo
  if (cat.ground) X.landed();
  if (A) A.move(dt);
  // la cámara se recoloca detrás del gato poco a poco cuando anda (más fácil de jugar)
  if (m > 0.08 && camId === null) { camIdle += dt; if (camIdle > 0.6) { let d = cat.yaw - camYaw; d = Math.atan2(Math.sin(d), Math.cos(d)); camYaw += d * dt * 0.9 * m; } } else if (m <= 0.08) camIdle = 0;
}

// ---------- cámara ----------
const camPos = new THREE.Vector3(0, 10, -10), camLook = new THREE.Vector3(), tv = new THREE.Vector3(), wantV = new THREE.Vector3();
function updateCamera(dt, focus) {
  let dist = focus ? 5.2 : camDist; const pitch = focus ? 0.22 : camPitch;
  const yaw = focus && focusYaw !== null ? focusYaw : camYaw;
  const center = focus || tv.set(cat.p.x, cat.p.y + 1, cat.p.z);
  for (let d = 1; d <= dist; d += 0.5) { const x = center.x - Math.sin(yaw) * Math.cos(pitch) * d, z = center.z - Math.cos(yaw) * Math.cos(pitch) * d, y = center.y + Math.sin(pitch) * d + 0.6; if (COL.some(c => c.top > y && x > c.x1 - 0.3 && x < c.x2 + 0.3 && z > c.z1 - 0.3 && z < c.z2 + 0.3)) { dist = Math.max(1.5, d - 0.6); break; } }
  wantV.set(center.x - Math.sin(yaw) * Math.cos(pitch) * dist, center.y + Math.sin(pitch) * dist + 0.6, center.z - Math.cos(yaw) * Math.cos(pitch) * dist);
  camPos.lerp(wantV, Math.min(1, dt * (focus ? 3 : 8))); camLook.lerp(center, Math.min(1, dt * 10));
  camera.position.copy(camPos); camera.lookAt(camLook);
}
function placeSun(x, z) { sun.position.set(x + envCur.sunPos[0], envCur.sunPos[1], z + envCur.sunPos[2]); sun.target.position.set(x, 0, z); }

// ---------- misiones ----------
function startMission(i) {
  runId++; mi = i; si = -1; dogOn = false; dialogCb = null; clearQuestItems();
  $('dialog').classList.remove('on'); clearInterval(typing); typing = null; focusNpc = null; focusYaw = null; starLook = 0;
  for (const n of Object.values(npcs)) { n.mode = 'idle'; n.lie = false; n.extSp = 0; }
  if (A) A.onMission();
  if (i >= MISSIONS.length) { hubRoam(); return; }
  save.mi = i; save.mid = MISSIONS[i].id; persist();
  $('mTitle').textContent = MISSIONS[i].title; $('mObj').textContent = '';
  Sound.mood(MISSIONS[i].mood);
  nextStep();
}
function nextStep() {
  si++; const steps = MISSIONS[mi].steps;
  if (si >= steps.length) { startMission(mi + 1); return; }
  step = steps[si]; stepData = {};
  const s = step;
  switch (s.type) {
    case 'env': setEnv(s.time, s.rain); return nextStep();
    case 'place': for (const [id, n] of Object.entries(npcs)) { const p = s.npcs[id]; n.obj.visible = !!p; if (p) { n.p.set(p[0], p[2] || 0, p[1]); n.mode = 'idle'; n.obj.position.copy(n.p); } } return nextStep();
    case 'cat': cat.p.set(s.pos[0], 0, s.pos[1]); cat.vy = 0; return nextStep();
    case 'dog': dogOn = s.on; if (s.on) X.cancel(); Sound.mood(s.on ? 'tense' : MISSIONS[mi].mood); return nextStep();
    case 'toast': toast(s.text); return nextStep();
    case 'chapter': showChapter(s.title, s.sub); return;
    case 'dialog': startDialog(s.lines); return;
    case 'fade': fadeOut(() => nextStep()); return;
    case 'effect': runEffect(s.name); return;
    case 'end': showEnd(); return;
    case 'collect': for (const it of s.items) questItems.push(makeQuestItem(s.kind, it[0], it[1], it[2])); setObjective(s.text + ` (0/${s.items.length})`); state = 'play'; return;
    case 'follow': { const n = npcs[s.npc]; n.mode = 'path'; n.path = s.path.slice(); setObjective(s.text); state = 'play'; return; }
    default: if (A && A.step(s)) return; setObjective(s.text); state = 'play';
  }
}
function setObjectiveQuiet(t) { const o = $('mObj'); if (o.textContent !== t) o.textContent = t; }
function setObjective(t) { $('mObj').textContent = t; const m = $('mission'); m.classList.remove('flash'); void m.offsetWidth; m.classList.add('flash'); }
function targetPos() {
  if (state !== 'play') return null;
  if (!step) return A ? A.target() : null;
  const s = step;
  if (s.type === 'goto') return [s.pos[0], s.pos[1]];
  if (s.type === 'lair') return A ? A.target() : null;
  if (s.type === 'talk' || s.type === 'follow') { const n = npcs[s.npc]; return [n.p.x, n.p.z]; }
  if (s.type === 'escort') { const n = npcs[s.npc]; return n.mode === 'follow' ? s.to : [n.p.x, n.p.z]; }
  if (s.type === 'collect') { let best = null, bd = 1e9; for (const q of questItems) if (!q.got) { const d = Math.hypot(q.x - cat.p.x, q.z - cat.p.z); if (d < bd) { bd = d; best = [q.x, q.z, q.y]; } } return best; }
  return A ? A.target() : null;
}
function checkStep() {
  const s = step; if (!s || state !== 'play') return;
  const d2 = (x, z) => Math.hypot(x - cat.p.x, z - cat.p.z);
  if (s.type === 'goto' && d2(s.pos[0], s.pos[1]) < s.r) return nextStep();
  if (s.type === 'talk') { const n = npcs[s.npc]; if (d2(n.p.x, n.p.z) < 2.8) return nextStep(); }
  if (s.type === 'follow') { const n = npcs[s.npc]; if (n.mode === 'idle' && d2(n.p.x, n.p.z) < 6) return nextStep(); }
  if (s.type === 'escort') {
    const n = npcs[s.npc];
    if (n.mode !== 'follow' && d2(n.p.x, n.p.z) < 3) { n.mode = 'follow'; Sound.meow(1.6); toast(s.msg || '¡' + SPEAKERS[s.npc].name + ' te sigue! 🐾'); }
    if (n.mode === 'follow' && Math.hypot(n.p.x - s.to[0], n.p.z - s.to[1]) < s.r) { n.mode = 'idle'; return nextStep(); }
  }
  if (s.type === 'collect') {
    let got = 0;
    for (const q of questItems) { if (!q.got && d2(q.x, q.z) < 1.5 && Math.abs(cat.p.y - q.y) < 1.3) { q.got = true; q.obj.visible = false; Sound.pickup(true); burst('hearts', q.obj.position, 4); } if (q.got) got++; }
    $('mObj').textContent = s.text + ` (${got}/${questItems.length})`;
    if (got === questItems.length) { clearQuestItems(); return nextStep(); }
  }
}

// ---------- NPCs y ambiente ----------
function updateNpcs(dt) {
  for (const n of Object.values(npcs)) {
    if (!n.obj.visible) continue;
    let sp = 0; const toCat = Math.hypot(cat.p.x - n.p.x, cat.p.z - n.p.z);
    const turn = y => { let d = y - n.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); n.yaw += d * Math.min(1, dt * 8); };
    const go = (x, z, speed) => { const dx = x - n.p.x, dz = z - n.p.z, d = Math.hypot(dx, dz); if (d < 0.05) return d; const st = Math.min(d, speed * dt); n.p.x += dx / d * st; n.p.z += dz / d * st; turn(Math.atan2(dx, dz)); sp = speed; return d; };
    const lookCat = () => turn(Math.atan2(cat.p.x - n.p.x, cat.p.z - n.p.z));
    const inDialog = state === 'dialog' || state === 'card';
    if (n.mode === 'ext') sp = n.extSp || 0;
    else if (inDialog) { if (focusNpc === n || toCat < 6) lookCat(); }
    else if (n.mode === 'path') {
      if (toCat > 9) lookCat();
      else { const t = n.path[0]; if (go(t[0], t[1], n.bird ? 5.5 : 3.4) < 0.3) { n.path.shift(); if (!n.path.length) n.mode = 'idle'; } }
    } else if (n.mode === 'follow') {
      if (toCat > 2.2) go(cat.p.x, cat.p.z, Math.min(8, 2 + toCat * 1.2)); else lookCat();
      if (toCat > 25) n.p.set(cat.p.x - Math.sin(cat.yaw) * 2, 0, cat.p.z - Math.cos(cat.yaw) * 2);
    } else if (n.id === 'bruto' && n.scared > 0) {
      n.scared -= dt; const ax = n.p.x - cat.p.x, az = n.p.z - cat.p.z, l = Math.hypot(ax, az) || 1;
      if (l < 14) go(n.p.x + ax / l * 3, n.p.z + az / l * 3, 5.5); else lookCat();
    } else if (n.id === 'bruto' && dogOn) {
      const home = P.yard; const homeD = Math.hypot(cat.p.x - home[0], cat.p.z - home[1]);
      if (toCat < 13 && homeD < 34 && cat.p.y < 0.6 && cat.hurt <= 0 && state === 'play') { go(cat.p.x, cat.p.z, 5.1); if (Math.random() < dt * 1.5) Sound.bark(); if (toCat < 1.3) caught(); }
      else if (cat.p.y >= 0.6 && toCat < 8) { lookCat(); if (Math.random() < dt * 0.8) Sound.bark(); }
      else go(home[0], home[1], 2.5);
    } else if (toCat < 7) lookCat();
    const atBench = n.id === 'lucia' && Math.hypot(n.p.x - P.bench[0], n.p.z - P.bench[1]) < 0.6;
    if (atBench) n.yaw = 0;
    n.obj.position.copy(n.p); n.obj.rotation.y = n.yaw;
    if (n.bird) { const tt = performance.now() / 1000; n.obj.position.y = n.p.y + (sp > 0 ? (n.mode === 'ext' ? 0.3 : 1.4) + Math.sin(tt * 4) * 0.25 : 0); n.obj.userData.wings.forEach((w, i) => w.rotation.z = sp > 0 ? Math.sin(tt * 22) * 0.9 * (i ? 1 : -1) : 0); continue; }
    animate(n.obj, dt, sp, {
      sit: atBench || (n.id === 'bigotes' && curId() === 'adios' && !n.lie), lie: n.lie,
      sad: n.id === 'luna' && curId() === 'luna' && n.mode !== 'follow' && si < 6,
      happy: n.id === 'bruto' && !dogOn && mi >= MI('camino') && !(curId() === 'bruto_hogar' && si < 9),
      wave: (n.id === 'lucia' || n.id === 'papa') && toCat < 5 && !atBench,
    });
  }
}
function caught() {
  cat.hurt = 2; Sound.meow(0.6); toast('¡Bruto te ha pillado! Prueba por otro lado 🐶'); if (A) A.loseLife();
  fadeOut(() => { cat.p.set(36, 0, -9); cat.vy = 0; npcs.bruto.p.set(P.yard[0], 0, P.yard[1]); });
}

function updateAmbient(dt) {
  const t = performance.now() / 1000;
  for (const w of walkers) {
    w.s += w.dir * w.sp * dt; if (w.s > 70 || w.s < -70) w.dir *= -1;
    const x = w.vertical ? w.off : w.s, z = w.vertical ? w.s : w.off;
    w.obj.position.set(x, 0, z); w.obj.rotation.y = w.vertical ? (w.dir > 0 ? 0 : Math.PI) : (w.dir > 0 ? Math.PI / 2 : -Math.PI / 2);
    animate(w.obj, dt, w.sp, {}); w.talk -= dt;
  }
  for (const p of pigeons) {
    const [hx, hz] = p.home; const d = Math.hypot(cat.p.x - p.obj.position.x, cat.p.z - p.obj.position.z);
    if (p.fly <= 0 && d < 2.8 && state === 'play') { p.fly = 9; p.vy = 4; p.dir = Math.random() * 6.28; Sound.flap(); }
    if (p.fly > 0) { p.fly -= dt; p.obj.position.y += p.vy * dt; p.obj.position.x += Math.cos(p.dir) * 4 * dt; p.obj.position.z += Math.sin(p.dir) * 4 * dt; p.obj.userData.wings.forEach((w, i) => w.rotation.z = Math.sin(t * 30) * 0.8 * (i ? 1 : -1)); if (p.fly <= 0) p.obj.position.set(hx, 0, hz); }
    else { p.t += dt; p.obj.position.set(hx + Math.sin(p.t * 0.3) * 0.8, 0, hz + Math.cos(p.t * 0.25) * 0.8); p.obj.rotation.y = p.t * 0.3; p.obj.rotation.x = Math.sin(p.t * 5) > 0.7 ? 0.5 : 0; p.obj.userData.wings.forEach(w => w.rotation.z = 0); }
  }
  for (const c of cars) {
    c.s += c.sp * dt; const [x, z, r] = ringPos(c.s); c.obj.position.set(x, 0, z); c.obj.rotation.y = r;
    if (state === 'play' && cat.hurt <= 0 && cat.p.y < 1.5 && Math.hypot(cat.p.x - x, cat.p.z - z) < 2.3) {
      cat.hurt = 1.5; const ax = cat.p.x - x, az = cat.p.z - z, l = Math.hypot(ax, az) || 1; const px = cat.p.x + ax / l * 3, pz = cat.p.z + az / l * 3;
      if (!blocked(px, pz, 0)) { cat.p.x = px; cat.p.z = pz; } cat.vy = 6; cat.ground = false; Sound.honk(); toast('¡Piii! ¡Cuidado con los coches!');
    }
  }
  if (cat.hurt > 0) cat.hurt -= dt;
  for (const f of fishes) if (f.obj.visible) {
    f.obj.rotation.y = t * 2 + f.id; f.obj.position.y = 0.6 + Math.sin(t * 3 + f.id) * 0.12;
    if (state === 'play' && Math.hypot(f.x - cat.p.x, f.z - cat.p.z) < 1.3 && cat.p.y < 1.6) {
      f.obj.visible = false; save.fish.push(f.id); applyFish(); Sound.pickup(); const fb = $('fishBox'); fb.classList.remove('pop'); void fb.offsetWidth; fb.classList.add('pop');
      if (save.fish.length === fishes.length) toast('¡Has encontrado los 40 pescaditos! 🏆'); else if (save.fish.length % 10 === 0) toast(`¡${save.fish.length} pescaditos! Sigue explorando 🐟`);
      persist();
    }
  }
  for (const q of questItems) if (!q.got && q.kind !== 'poster') { q.obj.rotation.y = t * 2; q.obj.position.y = q.y + Math.sin(t * 3) * 0.1; }
  world.water.position.y = 0.78 + Math.sin(t * 2) * 0.01;
  const tp = targetPos(); beacon.visible = !!tp;
  if (tp) { beacon.position.set(tp[0], tp[2] || 0, tp[1]); ring.scale.setScalar(1 + Math.sin(t * 4) * 0.12); }
  const comp = $('compass');
  if (tp && state !== 'title') { const dx = tp[0] - cat.p.x, dz = tp[1] - cat.p.z; const ang = Math.atan2(dx, dz) - camYaw; comp.style.display = 'flex'; $('arrow').style.transform = `rotate(${-ang}rad)`; $('dist').textContent = Math.round(Math.hypot(dx, dz)) + ' m'; } else comp.style.display = 'none';
  if (rain.visible) { const a = rain.geometry.attributes.position.array; for (let i = 0; i < RAIN_N; i++) { let y = a[i * 6 + 1] - 22 * dt; if (y < 0) { y = 25; a[i * 6] = a[i * 6 + 3] = cat.p.x + (Math.random() - 0.5) * 50; a[i * 6 + 2] = a[i * 6 + 5] = cat.p.z + (Math.random() - 0.5) * 50; } a[i * 6 + 1] = y; a[i * 6 + 4] = y + 0.6; } rain.geometry.attributes.position.needsUpdate = true; }
}

function meow() {
  if (state !== 'play') return; Sound.meow(1); X.onMeow(); if (A) A.onMeow();
  for (const p of pigeons) if (p.fly <= 0 && Math.hypot(cat.p.x - p.obj.position.x, cat.p.z - p.obj.position.z) < 9) { p.fly = 9; p.vy = 4; p.dir = Math.random() * 6.28; }
  const near = walkers.find(w => w.obj.position.distanceTo(cat.p) < 6 && w.talk <= 0);
  if (near) { near.talk = 6; toast(['¡Ay, qué gatito más mono!', '¡Hola, bonito!', '¡Qué naranja eres!', 'Pobrecito, ¿tendrás hambre?', '¡Mira, mamá, un gato!'][Math.floor(Math.random() * 5)]); }
  bubble('¡Miau!');
}

// ---------- diálogos, capítulos, efectos ----------
let lines = [], li = 0, typing = null, dialogCb = null;
function startDialog(ls, cb) { lines = ls; dialogCb = cb || null; li = 0; state = 'dialog'; $('dialog').classList.add('on'); joyId = null; input.x = input.y = 0; joyBase.classList.remove('on'); showLine(); }
function showLine() {
  const [who, text] = lines[li]; const S = SPEAKERS[who];
  $('dFace').textContent = S.face; $('dFace').style.background = S.color; $('dName').textContent = S.name; $('dName').style.display = S.name ? '' : 'none';
  $('dialog').classList.toggle('narr', who === 'narr');
  const el = $('dText'); el.textContent = ''; let i = 0; clearInterval(typing);
  typing = setInterval(() => { i += 2; el.textContent = text.slice(0, i); if (i >= text.length) { clearInterval(typing); typing = null; } }, 22);
  if (who === 'cookie') Sound.meow(text.includes('MIAAAAU') ? 0.8 : 1.15); else if (who === 'bruto') Sound.bark(); else if (who === 'bigotes' || who === 'luna' || who === 'mluna') Sound.meow(who === 'luna' ? 1.6 : 0.75); else Sound.blip();
  const n = npcs[who] || G.talkers[who]; focusNpc = n && n.obj.visible && n.obj.position.distanceTo(cat.p) < 16 ? n : null;
  if (focusNpc) { const dx = focusNpc.p.x - cat.p.x, dz = focusNpc.p.z - cat.p.z; cat.yaw = Math.atan2(dx, dz); focusYaw = Math.atan2(dx, dz) + Math.PI / 2.4; }
  else focusYaw = null;
}
function nextLine() {
  if (state !== 'dialog') return;
  if (typing) { clearInterval(typing); typing = null; $('dText').textContent = lines[li][1]; return; }
  li++; if (li >= lines.length) { $('dialog').classList.remove('on'); focusNpc = null; focusYaw = null; state = 'play'; const cb = dialogCb; dialogCb = null; if (cb) cb(); else nextStep(); } else showLine();
}
$('dialog').addEventListener('pointerdown', e => { e.stopPropagation(); Sound.unlock(); nextLine(); });
function showChapter(t, s) { state = 'card'; $('chT').textContent = t; $('chS').textContent = s; const c = $('chapter'); c.classList.add('on'); Sound.chime(); setTimeout(() => { c.classList.remove('on'); setTimeout(() => { if (state === 'card') { state = 'play'; nextStep(); } }, 500); }, 2600); }
let runId = 0;
function fadeOut(cb) { const prev = state, rid = runId; state = 'fade'; const f = $('fade'); f.classList.add('on'); setTimeout(() => { if (rid !== runId) { f.classList.remove('on'); return; } state = 'play'; cb && cb(); persist(); setTimeout(() => f.classList.remove('on'), 150); }, 1100); }
function runEffect(name) {
  state = 'card';
  const done = ms => setTimeout(() => { if (state === 'card') { state = 'play'; nextStep(); } }, ms);
  if (name === 'hearts') { burst('hearts', cat.p, 16); Sound.joy(); done(1800); }
  else if (name === 'confetti') { burst('confetti', cat.p, 120); burst('hearts', cat.p, 20); Sound.joy(); done(3000); }
  else if (name === 'star') { save.star = true; save.bell = true; cookie.userData.bell.visible = true; npcs.bigotes.lie = true; persist(); Sound.sadChime(); starLook = 3.5; done(3600); }
  else done(10);
}
let toastT = null;
function toast(t) { const el = $('toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 2600); }
function bubble(t) { const b = $('bubble'); b.textContent = t; b.classList.add('on'); setTimeout(() => b.classList.remove('on'), 900); }
function showEnd() { state = 'end'; save.done = true; persist(); $('endFish').textContent = `Pescaditos encontrados: ${save.fish.length}/40`; $('end').classList.add('on'); Sound.mood('joy'); }
function hubRoam() {
  mi = MISSIONS.length; step = null; state = 'play'; setEnv('day', false); save.mi = mi; save.mid = 'hub'; save.done = true; persist();
  const show = { lucia: [104, -94], mama: [102, -93], papa: [107, -93], bruto: P.yard, luna: [-34, -28], mluna: [-32, -30], ...HUB_NPCS };
  for (const [id, n] of Object.entries(npcs)) { const p = show[id]; n.obj.visible = !!p; n.mode = 'idle'; n.extSp = 0; if (p) { n.p.set(p[0], p[2] || 0, p[1]); n.obj.position.copy(n.p); } }
  $('mTitle').textContent = 'Cookie, el héroe del barrio 🦸'; $('mObj').textContent = '📔 Sigue la flecha o abre tu Diario'; Sound.mood('joy');
  if (A) A.onHub();
}
function freeRoam() {
  mi = MISSIONS.length; step = null; state = 'play'; setEnv('day', false); save.mi = mi; save.mid = 'free'; persist();
  for (const [id, n] of Object.entries(npcs)) { n.obj.visible = ['lucia', 'mama', 'papa', 'bruto', 'luna', 'mluna'].includes(id); n.mode = 'idle'; }
  npcs.lucia.p.set(104, 0, -94); npcs.mama.p.set(102, 0, -93); npcs.papa.p.set(107, 0, -93); npcs.bruto.p.set(P.yard[0], 0, P.yard[1]); npcs.luna.p.set(-34, 0, -28); npcs.mluna.p.set(-32, 0, -30);
  $('mTitle').textContent = 'Modo libre: Cookie ya tiene hogar 🏡'; $('mObj').textContent = 'Explora la ciudad y encuentra todos los pescaditos'; Sound.mood('joy');
}
$('endFree').onclick = () => { $('end').classList.remove('on'); state = 'play'; startMission(MI('a2_inicio')); };
$('endNew').onclick = () => { $('end').classList.remove('on'); askNew(() => { $('end').classList.add('on'); }); };

// ---------- menú ----------
function hideTitle() { $('title').classList.remove('on'); $('hud').classList.add('on'); }
function newGame() {
  // partida desde cero: se borra todo el progreso (historia, pescaditos, golosinas, ropa, rescates); solo se respeta el ajuste de sonido
  const snd = save.sound; save = DEFAULT_SAVE(); save.sound = snd; try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch {}
  X.reset(); if (A) A.reset(); $('end').classList.remove('on'); $('pause').classList.remove('on');
  cookie.userData.bell.visible = false; npcs.bigotes.lie = false; applyFish(); setEnv('day', false);
  cat.p.set(P.start[0], 0, P.start[1]); cat.vy = 0; cat.speed = 0; cat.yaw = Math.PI; camYaw = Math.PI; camPos.set(cat.p.x, 6, cat.p.z + 8);
  state = 'play'; hideTitle(); $('btnCont').style.display = ''; startMission(0);
}
// confirmación dentro del juego (el confirm() del navegador no funciona dentro de la app)
function askNew(onNo) {
  if (!(save.mi > 0 || save.done || save.fish.length)) { newGame(); return; }
  $('ask').classList.add('on');
  $('askYes').onclick = () => { Sound.unlock(); $('ask').classList.remove('on'); newGame(); };
  $('askNo').onclick = () => { Sound.blip(); $('ask').classList.remove('on'); if (onNo) onNo(); };
}
function continueGame() { hideTitle(); applyFish(); if (A) A.refresh(); const sm = savedMission(); cookie.userData.bell.visible = save.bell || sm > MI('adios'); state = 'play'; if (save.pos) cat.p.set(...save.pos); else cat.p.set(P.start[0], 0, P.start[1]); camPos.set(cat.p.x, 6, cat.p.z - 8); camYaw = 0; startMission(sm); }
function savedMission() { if (save.mid === 'free') return MI('a2_inicio'); if (save.mid === 'hub') return MISSIONS.length; if (save.mid && MI(save.mid) >= 0) return MI(save.mid); const old = OLD_IDS[save.mi]; return old ? MI(old) : (save.mi >= OLD_IDS.length ? MISSIONS.length : 0); }
$('btnNew').onclick = () => { Sound.unlock(); askNew(); };
$('btnCont').onclick = () => { Sound.unlock(); continueGame(); };
if (save.mi > 0 || save.done || save.mid) $('btnCont').style.display = '';
const sndBtns = [$('btnSound'), $('pSound')];
function refreshSound() { Sound.enabled = save.sound; Sound.apply(); sndBtns.forEach(b => b.textContent = save.sound ? '🔊 Sonido: Sí' : '🔇 Sonido: No'); }
sndBtns.forEach(b => b.onclick = () => { save.sound = !save.sound; refreshSound(); try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch {} Sound.unlock(); });
refreshSound();
let pausedFrom = null;
function pause() { if (['title', 'pause', 'end'].includes(state)) return; pausedFrom = state; state = 'pause'; $('pause').classList.add('on'); Sound.suspend(); }
function resume() { if (state !== 'pause') return; state = pausedFrom || 'play'; $('pause').classList.remove('on'); Sound.resume(); }
$('btnPause').onclick = pause; $('pResume').onclick = resume;
$('pRestart').onclick = () => { $('pause').classList.remove('on'); $('dialog').classList.remove('on'); clearInterval(typing); typing = null; state = 'play'; Sound.resume(); if (mi < MISSIONS.length) startMission(mi); };
$('pTitle').onclick = () => { $('pause').classList.remove('on'); $('dialog').classList.remove('on'); persist(); state = 'title'; $('hud').classList.remove('on'); $('title').classList.add('on'); $('btnCont').style.display = ''; Sound.resume(); Sound.mood('title'); };
addEventListener('cookie-pause', () => { persist(); pause(); });
addEventListener('cookie-back', e => { if ($('ask').classList.contains('on')) { e.preventDefault(); $('askNo').click(); return; } if (state === 'title') return; e.preventDefault(); if (state === 'ward') { X.closeWard(); return; } if (state === 'pause') resume(); else pause(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { persist(); pause(); } });
setInterval(() => { if (state === 'play') persist(); }, 5000);

// ---------- contenido secundario (1.2.0) ----------
const G = {
  scene, cat, cookie, Sound, mat, makeHuman, makeCat, makeDog, animate, makeQuestItem, burst, toast, persist,
  save: () => save, mi: () => mi, mid: () => save.mid, MI, state: () => state, setState: v => { state = v; }, camYaw: () => camYaw, dogOn: () => dogOn,
  stepType: () => step && step.type, SPEAKERS, talkers: {}, npcs, fishes, isFree: (x, z) => !blocked(x, z, 0), trees: world.trees, startDialog,
  COL, nextStep, setObjective, setObjectiveQuiet, setEnv, input, MISSIONS, nMissions: () => MISSIONS.length, onMeet: id => { if (A) A.onMeet(id); },
};
X = initExtras(G);
A = initAct2(G, X, W2);

// ---------- bucle ----------
let last = performance.now(), frames = 0, fpsT = 0, fps = 60, titleA = 0;
function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
  frames++; fpsT += dt;
  if (fpsT > 2) { fps = frames / fpsT; frames = 0; fpsT = 0; if (fps < 26 && state === 'play') degrade(); }
  world.grass.uniforms.uTime.value = now / 1000;
  if (state === 'pause') return;
  updateEnv(dt);
  if (A) A.post(dt);
  if (state === 'title') {
    titleA += dt * 0.08;
    cookie.position.set(0, 0.8, 4); cookie.rotation.y = Math.sin(titleA * 2) * 0.6; animate(cookie, dt, 0, { sit: true, happy: true });
    camera.position.set(Math.sin(titleA) * 26, 12, Math.cos(titleA) * 26); camera.lookAt(0, 2, 0); placeSun(0, 0);
    updateAmbient(dt); renderer.render(scene, camera); return;
  }
  if (state === 'play') { moveCat(dt); checkStep(); } else cat.speed *= 0.8;
  cookie.position.copy(cat.p); cookie.position.y += A.visY(); cookie.rotation.y = cat.yaw;
  const sad = mi < MISSIONS.length && MISSIONS[mi].mood === 'sad' && !(mi === 0 && si >= 8);
  animate(cookie, dt, state === 'play' ? cat.speed : 0, { air: !cat.ground, sad, happy: state === 'card', sit: state === 'dialog' || state === 'card' });
  updateNpcs(dt); updateAmbient(dt); updateParts(dt);
  if (state === 'play' || state === 'dialog' || state === 'ward') { X.update(dt); A.update(dt); }
  let focus = null;
  if (state === 'dialog' && focusNpc) focus = tv.set((cat.p.x + focusNpc.p.x) / 2, 1.2, (cat.p.z + focusNpc.p.z) / 2);
  else if (state === 'dialog' || state === 'card') focus = tv.set(cat.p.x, cat.p.y + 0.9, cat.p.z);
  if (starLook > 0) { starLook -= dt; camLook.lerp(tv.set(bigStar.position.x * 0.15 + cat.p.x, 30, bigStar.position.z * 0.15 + cat.p.z), dt * 1.5); camera.position.copy(camPos); camera.lookAt(camLook); }
  else updateCamera(dt, focus);
  placeSun(cat.p.x, cat.p.z);
  renderer.render(scene, camera);
}
Sound.mood('title');
requestAnimationFrame(loop);
$('loading').remove();

// gancho para pruebas automáticas (no afecta al juego)
window.__cookie = {
  get state() { return { state, mi, si, step: step && step.type, cat: [cat.p.x, cat.p.y, cat.p.z], fish: save.fish.length, fps, npcs: Object.fromEntries(Object.entries(npcs).map(([k, n]) => [k, { vis: n.obj.visible, p: [n.p.x, n.p.z], mode: n.mode }])), target: targetPos(), quest: questItems.map(q => [q.x, q.z, q.y, q.got]), escortNpc: step && step.npc, mid: curId() }; },
  teleport(x, z, y = 0) { cat.p.set(x, y, z); cat.vy = 0; },
  next: () => nextLine(), input, COL, extras: X, act2: A, missions: () => MISSIONS.length, askNew, sound: Sound, setState: v => { state = v; }, newGame, startMission, missionIndex: MI, isFree: (x, z) => !blocked(x, z, 0), save: () => save, setYaw: v => { camYaw = v; },
};
