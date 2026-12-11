import * as THREE from './three.module.min.js';
import { grassTex, asphaltTex, paveTex, cobbleTex, dirtTex, concreteTex, woodTex, metalTex, facadeTex, facadeNightTex, furBodyTex, furHeadTex, furPlainTex } from './textures.js';
// Escala las UV de una geometría (para repetir una textura compartida según el tamaño real en metros).
function uvs(geo, sx, sy = sx) { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * sx, uv.getY(i) * sy); return geo; }
const texMat = (map, extra = {}) => new THREE.MeshStandardMaterial({ map, roughness: 0.95, metalness: 0, ...extra });

// ---------- utilidades ----------
export function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const matCache = new Map();
export function mat(color, extra = {}) {
  const k = color + JSON.stringify(extra);
  if (!matCache.has(k)) matCache.set(k, new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, ...extra }));
  return matCache.get(k);
}
function mesh(geo, m, x = 0, y = 0, z = 0, parent) { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); if (parent) parent.add(o); return o; }

// ---------- personajes ----------
export function makeCat(o = {}) {
  const c = { body: 0xf28c28, stripe: 0xc05f16, belly: 0xfff1dc, eye: 0x58b947, scale: 1, ...o };
  const g = new THREE.Group();
  const furOpts = { roughness: 0.88, sheen: 0.7, sheenRoughness: 0.6, sheenColor: new THREE.Color(c.belly) };
  const fur = new THREE.MeshPhysicalMaterial({ map: furPlainTex(c.body), ...furOpts }), dark = new THREE.MeshPhysicalMaterial({ map: furPlainTex(c.stripe), ...furOpts }), belly = new THREE.MeshPhysicalMaterial({ map: furPlainTex(c.belly), ...furOpts });
  const bodyFur = new THREE.MeshPhysicalMaterial({ map: furBodyTex(c), ...furOpts }), headFur = new THREE.MeshPhysicalMaterial({ map: furHeadTex(c), ...furOpts });
  const pink = mat(0xf4a6b5, { roughness: 0.5 }), black = mat(0x111111, { roughness: 0.2 }), white = mat(0xffffff, { roughness: 0.1 }), eyeM = new THREE.MeshPhysicalMaterial({ color: c.eye, roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.05 });
  const rig = new THREE.Group(); g.add(rig);
  const body = mesh(new THREE.SphereGeometry(0.5, 32, 20).rotateX(Math.PI / 2), bodyFur, 0, 0.72, 0, rig); body.scale.set(0.72, 0.68, 1.25); body.castShadow = true;
  const haunch = mesh(new THREE.SphereGeometry(0.3, 16, 12), fur, 0, 0.66, -0.36, rig); haunch.scale.set(1.12, 1, 1.1); haunch.castShadow = true;
  const chest = mesh(new THREE.SphereGeometry(0.4, 20, 14), belly, 0, 0.64, 0.34, rig); chest.scale.set(0.66, 0.66, 0.7);
  const neck = mesh(new THREE.SphereGeometry(0.26, 16, 12), fur, 0, 0.92, 0.46, rig); neck.scale.set(1, 1, 1.1);
  // patas
  const legs = [];
  for (const [x, z] of [[-0.2, 0.42], [0.2, 0.42], [-0.2, -0.42], [0.2, -0.42]]) {
    const pv = new THREE.Group(); pv.position.set(x, 0.62, z); rig.add(pv);
    const leg = mesh(new THREE.CapsuleGeometry(0.085, 0.42, 4, 10), fur, 0, -0.28, 0, pv); leg.castShadow = true;
    mesh(new THREE.SphereGeometry(0.105, 12, 8), belly, 0, -0.57, 0.03, pv).scale.set(1, 0.6, 1.3);
    legs.push(pv);
  }
  // cabeza
  const head = new THREE.Group(); head.position.set(0, 1.08, 0.62); rig.add(head);
  const skull = mesh(new THREE.SphereGeometry(0.36, 32, 22), headFur, 0, 0, 0, head); skull.scale.set(1.08, 0.95, 1); skull.castShadow = true;
  mesh(new THREE.SphereGeometry(0.18, 16, 12), belly, -0.08, -0.12, 0.27, head).scale.set(1, 0.75, 0.8);
  mesh(new THREE.SphereGeometry(0.18, 16, 12), belly, 0.08, -0.12, 0.27, head).scale.set(1, 0.75, 0.8);
  for (const s of [-1, 1]) mesh(new THREE.SphereGeometry(0.16, 14, 10), fur, 0.2 * s, -0.08, 0.1, head).scale.set(0.9, 0.8, 1); // mofletes
  mesh(new THREE.SphereGeometry(0.045, 8, 6), pink, 0, -0.04, 0.37, head);
  const eyes = [];
  for (const x of [-0.14, 0.14]) {
    const e = new THREE.Group(); e.position.set(x, 0.05, 0.28); head.add(e);
    mesh(new THREE.SphereGeometry(0.085, 16, 12), eyeM, 0, 0, 0, e);
    mesh(new THREE.SphereGeometry(0.05, 12, 10), black, 0, 0, 0.05, e).scale.set(0.5, 1.15, 1);
    mesh(new THREE.SphereGeometry(0.02, 8, 6), white, 0.025, 0.03, 0.08, e);
    mesh(new THREE.SphereGeometry(0.009, 6, 4), white, -0.02, -0.025, 0.084, e);
    mesh(new THREE.TorusGeometry(0.083, 0.012, 6, 18, Math.PI), fur, 0, 0.005, 0.02, e).rotation.z = 0; // párpado
    eyes.push(e);
  }
  const ears = [];
  for (const s of [-1, 1]) {
    const ep = new THREE.Group(); ep.position.set(0.19 * s, 0.26, -0.02); head.add(ep);
    const ear = mesh(new THREE.ConeGeometry(0.13, 0.28, 10, 1, true), fur, 0, 0.12, 0, ep); ear.scale.set(1, 1, 0.55); ear.material = fur.clone(); ear.material.side = THREE.DoubleSide;
    const inner = mesh(new THREE.ConeGeometry(0.085, 0.2, 10), pink, 0, 0.09, 0.03, ep); inner.scale.set(1, 1, 0.35);
    ep.rotation.z = -0.25 * s; ears.push(ep);
  }
  // bigotes
  const wh = mat(0xffffff, { roughness: 1 });
  for (const s of [-1, 1]) for (const a of [-0.12, 0.05]) { const w = mesh(new THREE.BoxGeometry(0.3, 0.008, 0.008), wh, 0.2 * s, -0.08 + a * 0.3, 0.33, head); w.rotation.z = a * s; }
  // cola
  const tail = []; let parent = rig; let pos = [0, 0.9, -0.58];
  for (let i = 0; i < 6; i++) {
    const t = new THREE.Group(); t.position.set(...pos); parent.add(t);
    mesh(new THREE.CapsuleGeometry(0.068 - i * 0.005, 0.14, 3, 8), c.stripes === false ? fur : (i === 5 ? dark : (i % 2 ? dark : fur)), 0, 0.1, 0, t);
    t.rotation.x = i === 0 ? -0.9 : 0.18;
    tail.push(t); parent = t; pos = [0, 0.19, 0];
  }
  // collar/cascabel (oculto hasta capítulo 6)
  const bell = new THREE.Group(); bell.position.set(0, -0.22, 0.12); head.add(bell); bell.visible = false;
  const collar = mesh(new THREE.TorusGeometry(0.22, 0.03, 6, 18), mat(0x2b6cb0), 0, 0, 0, bell); collar.rotation.x = Math.PI / 2 + 0.3;
  mesh(new THREE.SphereGeometry(0.06, 10, 8), mat(0xf6c445, { metalness: 0.8, roughness: 0.25 }), 0, -0.05, 0.2, bell);
  g.scale.setScalar(c.scale);
  g.userData = { kind: 'cat', rig, legs, head, ears, eyes, tail, bell, phase: 0, blink: 2 + Math.random() * 3 };
  return g;
}

export function makeDog() {
  const g = new THREE.Group(); const rig = new THREE.Group(); g.add(rig);
  const fo = { roughness: 0.9, sheen: 0.5, sheenRoughness: 0.7, sheenColor: new THREE.Color(0xd9a066) };
  const fur = new THREE.MeshPhysicalMaterial({ map: furPlainTex(0x8d5524, 9), ...fo }), light = new THREE.MeshPhysicalMaterial({ map: furPlainTex(0xd9a066, 10), ...fo }), black = mat(0x151515, { roughness: 0.25 });
  const body = mesh(new THREE.CapsuleGeometry(0.36, 0.85, 6, 16), fur, 0, 0.98, 0, rig); body.rotation.x = Math.PI / 2; body.scale.set(1, 1, 0.95); body.castShadow = true;
  mesh(new THREE.SphereGeometry(0.3, 16, 12), light, 0, 0.9, 0.5, rig).scale.set(0.9, 0.9, 0.7);
  const legs = [];
  for (const [x, z] of [[-0.22, 0.5], [0.22, 0.5], [-0.22, -0.5], [0.22, -0.5]]) {
    const pv = new THREE.Group(); pv.position.set(x, 0.8, z); rig.add(pv);
    mesh(new THREE.CapsuleGeometry(0.1, 0.55, 4, 10), fur, 0, -0.4, 0, pv).castShadow = true;
    mesh(new THREE.SphereGeometry(0.12, 10, 8), light, 0, -0.76, 0.04, pv).scale.set(1, 0.6, 1.3); legs.push(pv);
  }
  const head = new THREE.Group(); head.position.set(0, 1.45, 0.8); rig.add(head);
  mesh(new THREE.SphereGeometry(0.33, 20, 16), fur, 0, 0, 0, head).scale.set(1, 0.92, 1);
  const snout = mesh(new THREE.CapsuleGeometry(0.16, 0.18, 4, 12), light, 0, -0.1, 0.34, head); snout.rotation.x = Math.PI / 2; snout.scale.set(1.1, 1, 0.9);
  mesh(new THREE.SphereGeometry(0.07, 10, 8), black, 0, -0.02, 0.6, head).scale.set(1.3, 0.9, 1);
  for (const x of [-0.14, 0.14]) { mesh(new THREE.SphereGeometry(0.06, 12, 10), black, x, 0.1, 0.27, head); mesh(new THREE.SphereGeometry(0.018, 6, 4), mat(0xffffff, { roughness: 0.1 }), x + 0.02, 0.12, 0.32, head); }
  for (const x of [-0.14, 0.14]) { const brow = mesh(new THREE.BoxGeometry(0.12, 0.03, 0.05), mat(0x5c3a1e), x, 0.2, 0.28, head); brow.rotation.z = x > 0 ? -0.25 : 0.25; }
  const ears = [];
  for (const s of [-1, 1]) { const ep = new THREE.Group(); ep.position.set(0.28 * s, 0.18, -0.02); head.add(ep); const e = mesh(new THREE.SphereGeometry(0.16, 12, 10), mat(0x5c3a1e, { roughness: 0.95 }), 0, -0.18, 0, ep); e.scale.set(0.45, 1.25, 0.8); ears.push(ep); }
  const collar = mesh(new THREE.TorusGeometry(0.27, 0.045, 8, 20), mat(0xd62828), 0, -0.28, -0.08, head); collar.rotation.x = Math.PI / 2;
  const tail = []; const t = new THREE.Group(); t.position.set(0, 1.2, -0.78); rig.add(t);
  mesh(new THREE.CapsuleGeometry(0.06, 0.45, 3, 8), fur, 0, 0.25, 0, t); t.rotation.x = -0.6; tail.push(t);
  g.userData = { kind: 'dog', rig, legs, head, ears, eyes: [], tail, phase: 0, blink: 99 };
  return g;
}

export function makeHuman(o = {}) {
  const c = { shirt: 0x3d5a80, pants: 0x293241, skin: 0xf1c27d, hair: 0x4a2c17, scale: 1, scarf: false, skirt: false, ...o };
  const g = new THREE.Group(); const rig = new THREE.Group(); g.add(rig);
  const legs = [];
  for (const x of [-0.17, 0.17]) { const pv = new THREE.Group(); pv.position.set(x, 0.95, 0); rig.add(pv); mesh(new THREE.BoxGeometry(0.24, 0.95, 0.26), mat(c.pants), 0, -0.47, 0, pv).castShadow = true; mesh(new THREE.BoxGeometry(0.26, 0.12, 0.38), mat(0x222222), 0, -0.92, 0.05, pv); legs.push(pv); }
  const torso = mesh(new THREE.BoxGeometry(0.66, 0.8, 0.36), mat(c.shirt), 0, 1.35, 0, rig); torso.castShadow = true;
  if (c.skirt) mesh(new THREE.CylinderGeometry(0.3, 0.45, 0.45, 10), mat(c.shirt), 0, 0.88, 0, rig);
  const arms = [];
  for (const s of [-1, 1]) { const pv = new THREE.Group(); pv.position.set(0.42 * s, 1.68, 0); rig.add(pv); mesh(new THREE.BoxGeometry(0.18, 0.75, 0.2), mat(c.shirt), 0, -0.35, 0, pv); mesh(new THREE.SphereGeometry(0.1, 8, 6), mat(c.skin), 0, -0.76, 0, pv); arms.push(pv); }
  const head = new THREE.Group(); head.position.set(0, 2.03, 0); rig.add(head);
  mesh(new THREE.SphereGeometry(0.28, 16, 12), mat(c.skin), 0, 0, 0, head).castShadow = true;
  const hair = mesh(new THREE.SphereGeometry(0.3, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), mat(c.hair), 0, 0.03, -0.02, head);
  if (c.long) mesh(new THREE.BoxGeometry(0.56, 0.5, 0.2), mat(c.hair), 0, -0.2, -0.18, head);
  for (const x of [-0.1, 0.1]) mesh(new THREE.SphereGeometry(0.035, 6, 6), mat(0x1d1d1d), x, 0.03, 0.26, head);
  mesh(new THREE.BoxGeometry(0.1, 0.025, 0.02), mat(0xc0392b), 0, -0.1, 0.27, head);
  let scarf = null;
  if (c.scarf) { scarf = new THREE.Group(); rig.add(scarf); const r = mesh(new THREE.TorusGeometry(0.22, 0.08, 6, 14), mat(0xd62828), 0, 1.78, 0, scarf); r.rotation.x = Math.PI / 2; mesh(new THREE.BoxGeometry(0.14, 0.45, 0.06), mat(0xd62828), 0.12, 1.55, 0.2, scarf); }
  g.scale.setScalar(c.scale);
  g.userData = { kind: 'human', rig, legs, arms, head, scarf, phase: 0 };
  return g;
}

export function makePigeon() {
  const g = new THREE.Group(); const gray = mat(0x8e9aaf);
  mesh(new THREE.SphereGeometry(0.18, 8, 6), gray, 0, 0.2, 0, g).scale.set(0.8, 0.8, 1.2);
  mesh(new THREE.SphereGeometry(0.1, 8, 6), mat(0x5b6b8c), 0, 0.36, 0.15, g);
  mesh(new THREE.ConeGeometry(0.03, 0.08, 4), mat(0xe0a03a), 0, 0.35, 0.27, g).rotation.x = Math.PI / 2;
  const wings = [];
  for (const s of [-1, 1]) { const w = mesh(new THREE.BoxGeometry(0.25, 0.03, 0.22), gray, 0.12 * s, 0.25, 0, g); wings.push(w); }
  g.userData = { wings };
  return g;
}

export function makeFish(color = 0xf4a261) {
  const g = new THREE.Group();
  const b = mesh(new THREE.SphereGeometry(0.25, 10, 8), mat(color, { emissive: color, emissiveIntensity: 0.25 }), 0, 0, 0, g); b.scale.set(0.5, 0.8, 1.4);
  const t = mesh(new THREE.ConeGeometry(0.2, 0.28, 4), mat(color, { emissive: color, emissiveIntensity: 0.25 }), 0, 0, -0.42, g); t.rotation.x = -Math.PI / 2; t.scale.set(0.3, 1, 1);
  mesh(new THREE.SphereGeometry(0.04, 6, 6), mat(0x111111), 0.11, 0.05, 0.18, g);
  return g;
}

export function makeCar(color) {
  const g = new THREE.Group();
  mesh(new THREE.BoxGeometry(2, 0.8, 4), mat(color, { roughness: 0.4 }), 0, 0.75, 0, g).castShadow = true;
  mesh(new THREE.BoxGeometry(1.7, 0.7, 2.1), mat(0xbde0fe, { roughness: 0.1 }), 0, 1.45, -0.2, g);
  for (const [x, z] of [[-1, 1.3], [1, 1.3], [-1, -1.3], [1, -1.3]]) { const w = mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.3, 12), mat(0x222222), x, 0.38, z, g); w.rotation.z = Math.PI / 2; }
  for (const x of [-0.65, 0.65]) mesh(new THREE.BoxGeometry(0.35, 0.2, 0.05), mat(0xfff3b0, { emissive: 0xfff3b0, emissiveIntensity: 0.8 }), x, 0.85, 2.01, g);
  return g;
}

// Animación genérica (cuadrúpedos y humanos)
export function animate(o, dt, speed, st = {}) {
  const u = o.userData; const t = performance.now() / 1000;
  const moving = speed > 0.15;
  u.phase += dt * (moving ? 3 + speed * 1.6 : 0);
  const sw = moving ? Math.min(1, speed / 3) : 0;
  if (u.kind === 'human') {
    u.legs[0].rotation.x = Math.sin(u.phase) * 0.6 * sw; u.legs[1].rotation.x = -Math.sin(u.phase) * 0.6 * sw;
    u.arms[0].rotation.x = -Math.sin(u.phase) * 0.5 * sw + (st.wave ? 0 : 0); u.arms[1].rotation.x = Math.sin(u.phase) * 0.5 * sw;
    if (st.wave) { u.arms[1].rotation.z = 2.6 + Math.sin(t * 8) * 0.3; u.arms[1].rotation.x = 0; } else u.arms[1].rotation.z = 0;
    u.rig.position.y = moving ? Math.abs(Math.sin(u.phase)) * 0.06 : Math.sin(t * 2) * 0.01;
    if (st.sit) { u.legs[0].rotation.x = u.legs[1].rotation.x = -1.5; u.rig.position.y = -0.45; }
    return;
  }
  const L = u.legs; const a = Math.sin(u.phase) * 0.75 * sw;
  L[0].rotation.x = a; L[3].rotation.x = a; L[1].rotation.x = -a; L[2].rotation.x = -a;
  if (st.air) { L[0].rotation.x = L[1].rotation.x = -0.9; L[2].rotation.x = L[3].rotation.x = 0.9; }
  u.rig.position.y = moving && !st.air ? Math.abs(Math.sin(u.phase)) * 0.06 : 0;
  u.rig.rotation.x = st.air ? -0.15 : 0;
  // sentado / tumbado
  if (st.lie) { for (const l of L) l.rotation.x = l === L[0] || l === L[1] ? -1.4 : 1.4; u.rig.position.y = -0.5; }
  else if (st.sit && !moving) { L[2].rotation.x = L[3].rotation.x = -1.2; u.rig.rotation.x = -0.45; u.rig.position.y = -0.18; }
  // cola
  const tw = u.kind === 'dog' ? (st.happy ? 12 : 4) : (moving ? 5 : 1.8);
  u.tail.forEach((s, i) => { s.rotation.z = Math.sin(t * tw - i * 0.6) * (u.kind === 'dog' ? 0.6 : 0.18 + (st.happy ? 0.12 : 0)); if (st.sad && i > 0) s.rotation.x = -0.25; else if (i > 0) s.rotation.x = 0.18 + (moving ? -0.12 : 0); });
  // orejas
  const droop = st.sad ? 1 : 0;
  u.ears.forEach((e, i) => { const s = i ? 1 : -1; if (u.kind === 'cat') { e.rotation.z = (-0.25 - droop * 0.9) * s + Math.sin(t * 0.7 + i) * 0.03; e.rotation.x = -droop * 0.4; } else e.rotation.z = Math.sin(u.phase) * 0.2 * s; });
  // cabeza
  u.head.rotation.x = (st.sad ? 0.3 : 0) + (moving ? Math.sin(u.phase * 2) * 0.04 : Math.sin(t * 0.8) * 0.04);
  u.head.rotation.y = moving ? 0 : Math.sin(t * 0.5) * 0.25;
  // parpadeo
  u.blink -= dt; const closed = u.blink < 0.12 || st.lie;
  u.eyes.forEach(e => e.scale.y = closed ? 0.1 : 1);
  if (u.blink < 0) u.blink = 2 + Math.random() * 4;
}

// ---------- ciudad ----------

export function buildWorld(scene) {
  const R = rng(1234);
  const colliders = []; // {x1,x2,z1,z2,top}
  const addBox = (x, z, w, d, h, m, y0 = 0, collide = true) => {
    const o = mesh(new THREE.BoxGeometry(w, h, d), m, x, y0 + h / 2, z, scene); o.castShadow = o.receiveShadow = true;
    if (collide) colliders.push({ x1: x - w / 2, x2: x + w / 2, z1: z - d / 2, z2: z + d / 2, top: y0 + h });
    return o;
  };
  const windowMats = [];
  // Suelo
  const ground = mesh(uvs(new THREE.PlaneGeometry(260, 260), 65), texMat(paveTex()), 0, 0, 0, scene); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
  const grassOut = mesh(uvs(new THREE.PlaneGeometry(400, 400), 60), texMat(grassTex()), 0, -0.02, 0, scene); grassOut.rotation.x = -Math.PI / 2;
  const asphalt = texMat(asphaltTex(), { roughness: 0.9 }), line = mat(0xf1f1f1, { roughness: 0.7 });
  const roadsX = [0, -80, 80], roadW = [10, 8, 8];
  roadsX.forEach((c, i) => {
    for (const vertical of [true, false]) {
      const rw = vertical ? roadW[i] : 260, rh = vertical ? 260 : roadW[i];
      const p = mesh(uvs(new THREE.PlaneGeometry(rw, rh), rw / 6, rh / 6), asphalt, vertical ? c : 0, 0.02, vertical ? 0 : c, scene); p.rotation.x = -Math.PI / 2; p.receiveShadow = true;
      for (let k = -125; k < 125; k += 6) { const l = mesh(new THREE.PlaneGeometry(vertical ? 0.25 : 2.5, vertical ? 2.5 : 0.25), line, vertical ? c : k, 0.03, vertical ? k : c, scene); l.rotation.x = -Math.PI / 2; }
    }
  });
  // pasos de cebra
  for (const [x, z, rot] of [[0, 16, 0], [0, -16, 0], [16, 0, 1], [-16, 0, 1]]) for (let k = -4; k <= 4; k += 1.4) { const s = mesh(new THREE.PlaneGeometry(rot ? 2.4 : 0.8, rot ? 0.8 : 2.4), line, x + (rot ? 0 : k), 0.035, z + (rot ? k : 0), scene); s.rotation.x = -Math.PI / 2; }

  const excl = [
    { x1: -18, x2: 18, z1: -18, z2: 18 },   // plaza
    { x1: -72, x2: -12, z1: -72, z2: -12 }, // parque
    { x1: -47, x2: -33, z1: 4, z2: 78 },    // callejón
    { x1: 12, x2: 68, z1: 12, z2: 68 },     // mercado
    { x1: 12, x2: 68, z1: -68, z2: -12 },   // almacén Bruto
    { x1: 86, x2: 124, z1: -124, z2: -86 }, // casa Lucía
  ];
  const hit = (a, b) => a.x1 < b.x2 && a.x2 > b.x1 && a.z1 < b.z2 && a.z2 > b.z1;
  const palette = [0xe9c46a, 0xf4a261, 0xe76f51, 0x8ab17d, 0xa8dadc, 0xf1faee, 0xcdb4db, 0xffc8dd, 0xbde0fe, 0xd4a373, 0xfaedcd];
  const blocks = [[-126, -84], [-76, -5], [5, 76], [84, 126]];
  for (const [bx1, bx2] of blocks) for (const [bz1, bz2] of blocks) {
    const outer = Math.abs(bx1) > 80 || Math.abs(bz1) > 80 || Math.abs(bx2) > 80 || Math.abs(bz2) > 80;
    const edges = [];
    const ins = 1.8;
    // filas norte/sur y este/oeste
    for (const side of ['n', 's', 'w', 'e']) {
      const along = side === 'n' || side === 's';
      const start = along ? bx1 + ins : bz1 + ins + 12, end = along ? bx2 - ins : bz2 - ins - 12;
      let p = start;
      while (p < end - 5) {
        const w = Math.min(end - p, outer ? 8 + R() * 4 : 8 + R() * 7), d = outer ? 8 + R() * 2 : 9 + R() * 3, h = outer ? 4 + R() * 3 : 8 + R() * 18;
        let x, z, bw, bd;
        if (along) { x = p + w / 2; z = side === 'n' ? bz1 + ins + d / 2 : bz2 - ins - d / 2; bw = w; bd = d; }
        else { z = p + w / 2; x = side === 'w' ? bx1 + ins + d / 2 : bx2 - ins - d / 2; bw = d; bd = w; }
        p += w + 0.4;
        const rect = { x1: x - bw / 2, x2: x + bw / 2, z1: z - bd / 2, z2: z + bd / 2 };
        if (excl.some(e => hit(rect, e)) || R() < 0.1) continue;
        if (Math.abs(x) > 124 || Math.abs(z) > 124) continue;
        edges.push([x, z, bw, bd, h]);
      }
    }
    for (const [x, z, w, d, h] of edges) {
      const col = palette[Math.floor(R() * palette.length)];
      const seed = 500 + windowMats.length; const brick = (seed * 7919) % 4 === 0; // sin R(): no desplaza la secuencia (árboles, etc.)
      const m = new THREE.MeshStandardMaterial({ map: facadeTex(brick ? 0xb5651d : col, seed, brick), roughness: 0.92, emissiveMap: facadeNightTex(seed), emissive: 0xffffff, emissiveIntensity: 0 });
      windowMats.push(m);
      const geo = new THREE.BoxGeometry(w, h, d);
      // escala UV para que las ventanas tengan tamaño real (~3 m)
      const uv = geo.attributes.uv; const n = geo.attributes.normal;
      for (let i = 0; i < uv.count; i++) {
        const nx = Math.abs(n.getX(i)), ny = Math.abs(n.getY(i));
        const sx = ny > 0.5 ? 0 : (nx > 0.5 ? d : w) / 3.2, sy = ny > 0.5 ? 0 : h / 3.2;
        uv.setXY(i, uv.getX(i) * sx, uv.getY(i) * sy);
      }
      const b = mesh(geo, [m, m, mat(0x6d6875), mat(0x6d6875), m, m], x, h / 2, z, scene);
      b.castShadow = b.receiveShadow = true;
      colliders.push({ x1: x - w / 2, x2: x + w / 2, z1: z - d / 2, z2: z + d / 2, top: h });
      if (outer) { const roof = mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.75, 3, 4), mat(0xb5523b), x, h + 1.5, z, scene); roof.rotation.y = Math.PI / 4; roof.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d)); roof.castShadow = true; }
    }
  }
  // farolas
  const lamps = [];
  const lampMat = mat(0xfff1c1, { emissive: 0xffd27a, emissiveIntensity: 0.2 });
  for (let k = -110; k <= 110; k += 22) for (const [x, z] of [[7, k], [-7, k], [k, 7], [k, -7]]) {
    if (Math.abs(k) < 20) continue;
    mesh(new THREE.CylinderGeometry(0.08, 0.1, 4.5, 6), mat(0x333333), x, 2.25, z, scene);
    lamps.push(mesh(new THREE.SphereGeometry(0.3, 8, 6), lampMat, x, 4.6, z, scene));
    colliders.push({ x1: x - 0.15, x2: x + 0.15, z1: z - 0.15, z2: z + 0.15, top: 4.5 });
  }

  // ---- Plaza y fuente ----
  const plaza = mesh(uvs(new THREE.CircleGeometry(17, 40), 16), texMat(cobbleTex()), 0, 0.04, 0, scene); plaza.rotation.x = -Math.PI / 2; plaza.receiveShadow = true;
  const fb = mesh(new THREE.CylinderGeometry(3.4, 3.6, 0.8, 24), mat(0xcfc6b5), 0, 0.4, 0, scene); fb.castShadow = fb.receiveShadow = true;
  const water = mesh(new THREE.CylinderGeometry(3.0, 3.0, 0.1, 24), mat(0x4fa3d1, { roughness: 0.1, transparent: true, opacity: 0.85 }), 0, 0.78, 0, scene);
  mesh(new THREE.CylinderGeometry(0.4, 0.6, 2.4, 10), mat(0xcfc6b5), 0, 1.2, 0, scene);
  mesh(new THREE.CylinderGeometry(1.3, 0.9, 0.3, 16), mat(0xcfc6b5), 0, 2.4, 0, scene);
  colliders.push({ x1: -3.2, x2: 3.2, z1: -3.2, z2: 3.2, top: 0.8 }, { x1: -0.5, x2: 0.5, z1: -0.5, z2: 0.5, top: 2.6 });
  const bench = (x, z, ry) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); mesh(new THREE.BoxGeometry(2.4, 0.12, 0.7), mat(0x9c6644), 0, 0.55, 0, g).castShadow = true; mesh(new THREE.BoxGeometry(2.4, 0.6, 0.1), mat(0x9c6644), 0, 0.9, -0.32, g); for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(0.1, 0.55, 0.6), mat(0x333333), s, 0.27, 0, g); const c = Math.abs(Math.sin(ry)) > 0.5; colliders.push(c ? { x1: x - 0.4, x2: x + 0.4, z1: z - 1.2, z2: z + 1.2, top: 0.6 } : { x1: x - 1.2, x2: x + 1.2, z1: z - 0.4, z2: z + 0.4, top: 0.6 }); };
  bench(10, 0, -Math.PI / 2); bench(-10, 0, Math.PI / 2); bench(0, -10, 0);
  // ---- Parque ----
  const grass = mesh(uvs(new THREE.PlaneGeometry(60, 60), 10), texMat(grassTex()), -42, 0.045, -42, scene); grass.rotation.x = -Math.PI / 2; grass.receiveShadow = true;
  const dirt = texMat(dirtTex());
  const path = mesh(uvs(new THREE.PlaneGeometry(4, 58), 1, 14.5), dirt, -30, 0.05, -42, scene); path.rotation.x = -Math.PI / 2;
  const path2 = mesh(uvs(new THREE.PlaneGeometry(58, 4), 14.5, 1), dirt, -42, 0.05, -30, scene); path2.rotation.x = -Math.PI / 2;
  const trees = [];
  const tree = (x, z, s = 1, col = 0x4f9d4a) => {
    trees.push([x, z, s]);
    mesh(new THREE.CylinderGeometry(0.25 * s, 0.35 * s, 3 * s, 7), mat(0x7a5230), x, 1.5 * s, z, scene).castShadow = true;
    const c = mesh(new THREE.IcosahedronGeometry(1.8 * s, 0), mat(col, { flatShading: true }), x, 3.6 * s, z, scene); c.castShadow = true;
    mesh(new THREE.IcosahedronGeometry(1.3 * s, 0), mat(col + 0x101005, { flatShading: true }), x + 0.8 * s, 4.3 * s, z + 0.3, scene).castShadow = true;
    colliders.push({ x1: x - 0.35 * s, x2: x + 0.35 * s, z1: z - 0.35 * s, z2: z + 0.35 * s, top: 3 * s });
  };
  for (let i = 0; i < 26; i++) { const x = -68 + R() * 54, z = -68 + R() * 54; if (Math.abs(x + 30) < 4 || Math.abs(z + 30) < 4 || Math.hypot(x + 48, z + 22) < 9 || Math.hypot(x + 55, z + 52) < 7 || Math.hypot(x + 30, z + 48) < 4) continue; tree(x, z, 0.8 + R() * 0.5, [0x4f9d4a, 0x6aa84f, 0x3d8b3d][i % 3]); }
  tree(-55, -55, 2.1, 0x5a8f3a); // árbol viejo
  const pond = mesh(new THREE.CircleGeometry(6, 28), mat(0x3a86c8, { roughness: 0.1 }), -48, 0.06, -22, scene); pond.rotation.x = -Math.PI / 2;
  const rim = mesh(new THREE.TorusGeometry(6, 0.3, 6, 28), mat(0x9e9e9e), -48, 0.1, -22, scene); rim.rotation.x = -Math.PI / 2;
  colliders.push({ x1: -53, x2: -43, z1: -27, z2: -17, top: 3 });
  bench(-30, -49.5, 0); bench(-40, -30, Math.PI / 2);
  for (let i = 0; i < 40; i++) { const f = mesh(new THREE.SphereGeometry(0.15, 5, 4), mat([0xff6b6b, 0xffd93d, 0xffffff, 0xc77dff][i % 4]), -68 + R() * 54, 0.15, -68 + R() * 54, scene); }
  // ---- Callejón ----
  addBox(-40, 50, 1.2, 1, 0.9, texMat(woodTex())); // caja de Cookie
  for (const [x, z] of [[-44, 40], [-36, 58], [-44, 64], [-36, 36]]) { addBox(x, z, 1.2, 1.2, 1.4, mat(0x2d6a4f)); }
  const awn = mesh(new THREE.BoxGeometry(5, 0.15, 3.5), mat(0xd62828), -35.8, 3.2, 24, scene); awn.rotation.z = 0.15; awn.castShadow = true;
  for (let i = 0; i < 5; i++) mesh(new THREE.BoxGeometry(0.98, 0.17, 3.52), mat(0xffffff), -37.8 + i * 1, 3.2 + (i - 2) * -0.15, 24, scene).visible = i % 2 === 0;
  for (const z of [22.4, 25.6]) { mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.2, 5), mat(0x555555), -38, 1.6, z, scene); }
  // ---- Mercado ----
  const stall = (x, z, col, label) => {
    addBox(x, z, 4, 2, 1, mat(0x9c6644));
    for (const s of [-1.8, 1.8]) mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.6, 5), mat(0x555555), x + s, 1.3, z + 0.9, scene);
    const a = mesh(new THREE.BoxGeometry(4.4, 0.15, 3), mat(col), x, 2.7, z + 0.3, scene); a.rotation.x = -0.2; a.castShadow = true;
    for (let i = 0; i < 6; i++) mesh(new THREE.SphereGeometry(0.2, 6, 5), mat(label[i % label.length]), x - 1.5 + i * 0.6, 1.2, z, scene);
  };
  stall(44, 22, 0x2a9d8f, [0x8ecae6, 0xe5e5e5]); stall(30, 22, 0xe76f51, [0xe63946, 0xffb703]); stall(56, 30, 0xf4a261, [0x80b918, 0xffd166]); stall(24, 38, 0x6a4c93, [0x9d4edd, 0xff006e]); stall(40, 50, 0x264653, [0xfb8500, 0x8ac926]); stall(56, 50, 0xe9c46a, [0xd00000, 0xffba08]);
  for (const [x, z] of [[34, 30], [50, 40], [28, 52]]) addBox(x, z, 1, 1, 0.8, mat(0xb08968));
  // ---- Almacén de Bruto ----
  const yardFloor = mesh(uvs(new THREE.PlaneGeometry(54, 54), 9), texMat(concreteTex()), 40, 0.045, -40, scene); yardFloor.rotation.x = -Math.PI / 2; yardFloor.receiveShadow = true;
  addBox(30, -34, 2, 2, 1.6, mat(0xb5523b)); // caseta perro
  const dh = mesh(new THREE.ConeGeometry(1.7, 1, 4), mat(0x6b2d1c), 30, 2.1, -34, scene); dh.rotation.y = Math.PI / 4;
  addBox(58, -58, 12, 12, 4.4, texMat(metalTex(), { roughness: 0.6, metalness: 0.3 })); // almacén (tejado)
  mesh(new THREE.BoxGeometry(12.4, 0.3, 12.4), mat(0x5c677d), 58, 4.5, -58, scene);
  // escalera de cajas hasta el tejado (pegadas entre sí y al almacén)
  const crates = [[46.2, -54.5, 1.1, 2.2], [48.3, -54.5, 2.2, 2.2], [50.75, -54.5, 3.3, 2.6]];
  const crateM = texMat(woodTex());
  for (const [x, z, h, w] of crates) { addBox(x, z, w, 2.6, h, crateM); mesh(new THREE.BoxGeometry(w + 0.02, 0.12, 2.62), mat(0x8d6e3f), x, h - 0.3, z, scene); }
  for (const [x, z] of [[24, -50], [40, -20], [62, -26]]) addBox(x, z, 2, 2, 1.2, crateM);
  // ---- Casa de Lucía ----
  const hg = mesh(uvs(new THREE.PlaneGeometry(38, 38), 6.3), texMat(grassTex()), 105, 0.045, -105, scene); hg.rotation.x = -Math.PI / 2; hg.receiveShadow = true;
  addBox(105, -106, 14, 11, 6, texMat(concreteTex(), { color: 0xffd98a })); // fachada de estuco
  const roof = mesh(new THREE.ConeGeometry(10.5, 4, 4), mat(0xd1495b), 105, 8, -106, scene); roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, 0.8); roof.castShadow = true;
  mesh(new THREE.BoxGeometry(1.6, 2.6, 0.1), mat(0x7f4f24), 105, 1.3, -100.45, scene);
  for (const x of [100, 110]) mesh(new THREE.BoxGeometry(1.8, 1.4, 0.1), mat(0xbde0fe, { emissive: 0xffd27a, emissiveIntensity: 0.3 }), x, 3, -100.45, scene);
  mesh(uvs(new THREE.PlaneGeometry(2, 9), 1, 4), texMat(cobbleTex()), 105, 0.06, -95, scene).rotation.x = -Math.PI / 2;
  for (let x = 90; x <= 120; x += 1.5) if (Math.abs(x - 105) > 2) addBox(x, -88, 0.15, 0.15, 1, mat(0xffffff));
  tree(94, -110, 1.2); tree(117, -112, 1); 
  // límites invisibles
  for (const [x1, x2, z1, z2] of [[-140, -126, -140, 140], [126, 140, -140, 140], [-140, 140, -140, -126], [-140, 140, 126, 140]]) colliders.push({ x1, x2, z1, z2, top: 99 });
  const grassBlades = makeGrass(scene, [
    { x1: -71, x2: -13, z1: -71, z2: -13, skip: (x, z) => Math.abs(x + 30) < 2.4 || Math.abs(z + 30) < 2.4 || Math.hypot(x + 48, z + 22) < 6.6 || Math.hypot(x + 30, z + 49.5) < 2 },
    { x1: 86.5, x2: 123.5, z1: -123.5, z2: -88.5, skip: (x, z) => (Math.abs(x - 105) < 1.4 && z > -100.6) || (Math.abs(x - 105) < 7.3 && Math.abs(z + 106) < 5.8) },
  ]);
  return { colliders, windowMats, lampMat, water, grass: grassBlades, trees };
}

// Briznas de hierba 3D (instanciadas) con balanceo por viento en el shader.
export function makeGrass(scene, areas) {
  const blade = new THREE.BufferGeometry();
  const pos = [], col = [];
  for (let k = 0; k < 5; k++) { // un mechón = 5 briznas triangulares en abanico
    const a = k / 5 * Math.PI + 0.3, w = 0.035, h = 0.26 + (k % 3) * 0.07, lean = 0.06 * (k % 2 ? 1 : -1);
    const cx = Math.cos(a) * w, cz = Math.sin(a) * w, ox = Math.cos(a + 1.3) * 0.04, oz = Math.sin(a + 1.3) * 0.04;
    pos.push(ox - cx, 0, oz - cz, ox + cx, 0, oz + cz, ox + lean * Math.cos(a + 1.57), h, oz + lean * Math.sin(a + 1.57));
    col.push(0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 1.25, 1.25, 1.1);
  }
  blade.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  blade.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  blade.computeVertexNormals();
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  const uniforms = { uTime: { value: 0 } };
  m.onBeforeCompile = sh => {
    sh.uniforms.uTime = uniforms.uTime;
    sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
        vec2 wp = instanceMatrix[3].xz;
        float sway = sin(uTime * 1.8 + wp.x * 0.35 + wp.y * 0.22) * 0.5 + sin(uTime * 3.1 + wp.x * 0.9) * 0.2;
        transformed.x += sway * 0.09 * position.y * 3.0;
        transformed.z += sway * 0.05 * position.y * 3.0;
      #endif`);
    // normales hacia arriba: la hierba se ilumina como el suelo y no parpadea
    sh.vertexShader = sh.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3(0.0, 1.0, 0.0);');
    // en el fragment también: DoubleSide invierte la normal en la cara trasera y la oscurece
    sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);');
  };
  const R = rng(77); const pts = [];
  const dens = 3.2; // mechones por m²
  for (const A of areas) {
    const n = Math.floor((A.x2 - A.x1) * (A.z2 - A.z1) * dens);
    for (let i = 0; i < n; i++) { const x = A.x1 + R() * (A.x2 - A.x1), z = A.z1 + R() * (A.z2 - A.z1); if (!A.skip(x, z)) pts.push([x, z]); }
  }
  for (let i = pts.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [pts[i], pts[j]] = [pts[j], pts[i]]; } // barajar: reducir count quita mechones repartidos
  const im = new THREE.InstancedMesh(blade, m, pts.length);
  const d = new THREE.Object3D(), c = new THREE.Color();
  pts.forEach(([x, z], i) => {
    d.position.set(x, 0.05, z); d.rotation.y = R() * Math.PI * 2; d.scale.setScalar(0.8 + R() * 0.8); d.updateMatrix(); im.setMatrixAt(i, d.matrix);
    c.setHSL(0.26 + R() * 0.06, 0.45 + R() * 0.2, 0.33 + R() * 0.12); im.setColorAt(i, c);
  });
  im.receiveShadow = false; im.frustumCulled = false; scene.add(im);
  return { mesh: im, uniforms, full: pts.length };
}
