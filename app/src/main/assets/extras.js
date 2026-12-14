// Motor del contenido secundario (1.2.0+): ropa, vecinos, encargos, rescates, caza y poderes.
import * as THREE from './three.module.min.js';
import { COSMETICS, POWERS, NEIGHBORS, QUESTS, RESCUES } from './side.js';

const $ = id => document.getElementById(id);
const COS = Object.fromEntries(COSMETICS.map(c => [c.id, c]));

export function initExtras(G) {
  const { scene, cat, cookie, Sound, mat } = G;
  const X = {};
  // ---------- guardado ----------
  const S = () => { const s = G.save(); s.x = Object.assign({ treats: 0, owned: [], equip: {}, gifts: {}, quests: {}, rescues: 0, powers: [], hunted: 0 }, s.x || {}); return s.x; };
  const prog = () => (G.save().done || G.mid() === 'free') ? 999 : G.mi();
  const after = id => prog() > G.MI(id);
  const has = p => after(POWERS.find(q => q.id === p).after);
  const owns = id => S().owned.includes(id) || (id === 'bufanda' && after('bufanda'));
  function give(id) { const x = S(); if (!owns(id)) { x.owned.push(id); G.toast(`¡Nuevo en el armario: ${COS[id].icon} ${COS[id].name}!`); } }
  function addTreats(n) { S().treats += n; refreshTreats(); const b = $('treatBox'); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); }
  function refreshTreats() { $('treatN').textContent = S().treats; }
  X.refresh = () => { refreshTreats(); applyEquip(); };

  // ---------- ropa sobre Cookie ----------
  const U = cookie.userData, head = U.head, rig = U.rig;
  const M = (c, o = {}) => mat(c, o);
  const add = (geo, m, x, y, z, parent) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; parent.add(o); return o; };
  const wear = {};
  const grp = (id, parent) => { const g = new THREE.Group(); g.visible = false; parent.add(g); wear[id] = g; return g; };
  const dome = (r, c) => new THREE.Mesh(new THREE.SphereGeometry(r, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), M(c, { roughness: 0.8 }));
  { const g = grp('gorra', head); const d = dome(0.3, 0xd62828); d.position.y = 0.17; d.scale.set(1.05, 0.75, 1.05); g.add(d); add(new THREE.BoxGeometry(0.34, 0.03, 0.24), M(0xb71c1c), 0, 0.18, 0.34, g); add(new THREE.SphereGeometry(0.035, 8, 6), M(0xffffff), 0, 0.4, 0, g); }
  { const g = grp('mago', head); add(new THREE.CylinderGeometry(0.36, 0.36, 0.03, 24), M(0x3c096c), 0, 0.24, 0, g); add(new THREE.ConeGeometry(0.24, 0.62, 20), M(0x5a189a), 0, 0.55, -0.03, g).rotation.x = -0.15; for (const [x, y] of [[0.1, 0.45], [-0.08, 0.6], [0.03, 0.75]]) add(new THREE.SphereGeometry(0.035, 8, 6), M(0xffd166, { emissive: 0xffd166, emissiveIntensity: 0.6 }), x, y, 0.15 - y * 0.12, g); }
  { const g = grp('pirata', head); const d = dome(0.31, 0x111111); d.position.y = 0.15; d.scale.set(1.05, 0.7, 1.05); g.add(d); add(new THREE.SphereGeometry(0.05, 8, 6), M(0xffffff), 0, 0.27, 0.27, g); for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.05, 0.18, 0.04), M(0x111111), s * 0.04, 0.12, -0.33, g).rotation.z = s * 0.4; }
  { const g = grp('aureola', head); add(new THREE.TorusGeometry(0.22, 0.03, 8, 28), M(0xffe066, { emissive: 0xffd166, emissiveIntensity: 1 }), 0, 0.66, -0.02, g).rotation.x = Math.PI / 2; }
  { const g = grp('lana', head); const d = dome(0.32, 0x118ab2); d.position.y = 0.13; d.scale.set(1.05, 0.95, 1.05); g.add(d); add(new THREE.TorusGeometry(0.3, 0.05, 8, 24), M(0xf1faee), 0, 0.15, 0, g).rotation.x = Math.PI / 2; add(new THREE.SphereGeometry(0.09, 10, 8), M(0xf1faee), 0, 0.47, 0, g); }
  { const g = grp('corona', head); const gold = M(0xffc300, { metalness: 0.85, roughness: 0.25 }); add(new THREE.CylinderGeometry(0.2, 0.22, 0.14, 10, 1, true), gold, 0, 0.36, 0, g).material.side = THREE.DoubleSide; for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; add(new THREE.ConeGeometry(0.05, 0.13, 6), gold, Math.sin(a) * 0.19, 0.49, Math.cos(a) * 0.19, g); add(new THREE.SphereGeometry(0.025, 6, 5), M(0xe63946, { emissive: 0xe63946, emissiveIntensity: 0.4 }), Math.sin(a) * 0.21, 0.36, Math.cos(a) * 0.21, g); } }
  const glasses = (id, lens, frame) => { const g = grp(id, head); for (const x of [-0.14, 0.14]) { const l = add(new THREE.CylinderGeometry(0.1, 0.1, 0.02, 18), M(lens, { roughness: 0.1, metalness: 0.3 }), x, 0.05, 0.37, g); l.rotation.x = Math.PI / 2; add(new THREE.TorusGeometry(0.1, 0.014, 6, 18), M(frame), x, 0.05, 0.38, g); } add(new THREE.BoxGeometry(0.09, 0.02, 0.02), M(frame), 0, 0.07, 0.39, g); for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.02, 0.02, 0.3), M(frame), s * 0.25, 0.06, 0.24, g); };
  glasses('gafas', 0x1b1b1b, 0x111111); glasses('corazon', 0xff4d8d, 0xd6006f);
  { const g = grp('lazo', rig); const pk = M(0xff8fab); for (const s of [-1, 1]) add(new THREE.ConeGeometry(0.1, 0.2, 10), pk, s * 0.11, 0.86, 0.7, g).rotation.z = s * Math.PI / 2; add(new THREE.SphereGeometry(0.055, 10, 8), M(0xff5d8f), 0, 0.86, 0.71, g); }
  { const g = grp('bandana', rig); const bl = M(0x1d70d6, { roughness: 0.9 }); add(new THREE.TorusGeometry(0.25, 0.04, 6, 20), bl, 0, 0.9, 0.48, g).rotation.x = Math.PI / 2 - 0.5; const t = add(new THREE.ConeGeometry(0.17, 0.28, 3), bl, 0, 0.72, 0.62, g); t.rotation.x = Math.PI; t.scale.z = 0.3; }
  { const g = grp('bufanda', rig); const rd = M(0xd62828, { roughness: 0.95 }); add(new THREE.TorusGeometry(0.25, 0.075, 8, 22), rd, 0, 0.9, 0.48, g).rotation.x = Math.PI / 2 - 0.5; add(new THREE.BoxGeometry(0.13, 0.34, 0.06), rd, 0.14, 0.72, 0.62, g).rotation.z = 0.2; }
  { const g = grp('pajarita', rig); const bk = M(0x222244); for (const s of [-1, 1]) add(new THREE.ConeGeometry(0.07, 0.15, 8), bk, s * 0.08, 0.8, 0.69, g).rotation.z = -s * Math.PI / 2; add(new THREE.SphereGeometry(0.04, 8, 6), bk, 0, 0.8, 0.7, g); }
  let cape = null;
  { const g = grp('capa', rig); cape = new THREE.Group(); cape.position.set(0, 1.1, 0.4); g.add(cape); const geo = new THREE.PlaneGeometry(0.72, 1.05, 1, 4); geo.translate(0, -0.52, 0); const c = new THREE.Mesh(geo, M(0xc1121f, { side: THREE.DoubleSide, roughness: 0.7 })); c.castShadow = true; cape.add(c); cape.rotation.x = 1.42; add(new THREE.TorusGeometry(0.24, 0.03, 6, 18), M(0xffd166, { metalness: 0.6 }), 0, 0.93, 0.47, g).rotation.x = Math.PI / 2 - 0.5; }
  { const g = grp('mochila', rig); add(new THREE.BoxGeometry(0.42, 0.26, 0.36), M(0x8d5524, { roughness: 0.85 }), 0, 1.13, -0.08, g); add(new THREE.BoxGeometry(0.3, 0.12, 0.05), M(0x6f4518), 0, 1.1, 0.12, g); add(new THREE.BoxGeometry(0.44, 0.04, 0.05), M(0x3e2a14), 0, 1.0, 0.22, g); }
  function applyEquip() { const e = S().equip; for (const [id, g] of Object.entries(wear)) g.visible = Object.values(e).includes(id) && owns(id); }
  X.equip = id => { const c = COS[id]; if (!c || !owns(id)) return false; const e = S().equip; if (e[c.slot] === id) delete e[c.slot]; else e[c.slot] = id; applyEquip(); G.persist(); return true; };
  X.buy = id => { const c = COS[id]; if (!c || !c.price || owns(id) || S().treats < c.price) return false; S().treats -= c.price; S().owned.push(id); refreshTreats(); X.equip(id); Sound.joy(); return true; };

  // ---------- utilidades 3D ----------
  function signTex(txt, bg) { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d'); x.fillStyle = bg; x.beginPath(); x.arc(64, 64, 54, 0, 7); x.fill(); x.lineWidth = 6; x.strokeStyle = '#fff'; x.stroke(); x.font = 'bold 66px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText(txt, 64, 70); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; }
  const SIGN = { gift: signTex('🎁', '#e63946'), quest: signTex('!', '#f28c28'), back: signTex('?', '#2a9d8f'), help: signTex('🆘', '#d62828') };
  const sprite = (tex, s = 1) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true })); sp.scale.set(s, s, 1); sp.renderOrder = 5; return sp; };
  function makeItem(kind) {
    if (['fishq', 'scarf', 'yarn', 'collar', 'flower'].includes(kind)) return null;
    const g = new THREE.Group();
    if (kind === 'ball') { const b = add(new THREE.SphereGeometry(0.3, 16, 12), M(0xffbe0b, { roughness: 0.4 }), 0, 0.35, 0, g); add(new THREE.TorusGeometry(0.3, 0.03, 6, 20), M(0xe63946), 0, 0.35, 0, g); b.castShadow = true; }
    else if (kind === 'letter') { add(new THREE.BoxGeometry(0.55, 0.36, 0.03), M(0xfdf0d5, { emissive: 0xfdf0d5, emissiveIntensity: 0.2 }), 0, 0.5, 0, g); add(new THREE.BoxGeometry(0.12, 0.12, 0.04), M(0xd62828), 0.15, 0.56, 0.01, g); }
    else if (kind === 'glasses') { for (const x of [-0.12, 0.12]) add(new THREE.TorusGeometry(0.1, 0.02, 6, 16), M(0x6d4c41), x, 0.3, 0, g); add(new THREE.BoxGeometry(0.06, 0.02, 0.02), M(0x6d4c41), 0, 0.3, 0, g); }
    else if (kind === 'star') { const st = add(new THREE.OctahedronGeometry(0.3, 0), M(0xffe066, { emissive: 0xffd166, emissiveIntensity: 0.9 }), 0, 0.5, 0, g); st.scale.set(1, 1.3, 0.5); }
    else if (kind === 'flag') { add(new THREE.CylinderGeometry(0.05, 0.05, 2.4, 6), M(0xeeeeee), 0, 1.2, 0, g); add(new THREE.BoxGeometry(0.8, 0.5, 0.03), M(0xff006e, { emissive: 0xff006e, emissiveIntensity: 0.3 }), 0.4, 2.1, 0, g); add(new THREE.TorusGeometry(1.4, 0.08, 6, 28), M(0xff006e, { emissive: 0xff006e, emissiveIntensity: 0.4 }), 0, 0.1, 0, g).rotation.x = Math.PI / 2; }
    return g;
  }
  function spawnItem(kind, x, z, y = 0) { const o = makeItem(kind); if (!o) { const q = G.makeQuestItem(kind, x, z, y); return q.obj; } o.position.set(x, y, z); scene.add(o); return o; }
  function makeMouse(color = 0x8d8d8d) { const g = new THREE.Group(); const m = M(color, { roughness: 0.9 }); add(new THREE.SphereGeometry(0.16, 12, 10), m, 0, 0.14, 0, g).scale.set(0.8, 0.75, 1.3); add(new THREE.SphereGeometry(0.1, 10, 8), m, 0, 0.18, 0.2, g); for (const s of [-1, 1]) add(new THREE.SphereGeometry(0.055, 8, 6), M(0xf4a6b5), s * 0.06, 0.27, 0.18, g).scale.z = 0.4; add(new THREE.SphereGeometry(0.02, 6, 4), M(0x111111), 0, 0.17, 0.3, g); const t = add(new THREE.CylinderGeometry(0.015, 0.008, 0.36, 5), M(0xf4a6b5), 0, 0.1, -0.33, g); t.rotation.x = 1.3; return g; }
  function makeButterfly() { const g = new THREE.Group(); const col = [0xff9f1c, 0x4cc9f0, 0xf72585, 0xffd166][Math.floor(Math.random() * 4)]; const wm = new THREE.MeshStandardMaterial({ color: col, side: THREE.DoubleSide, emissive: col, emissiveIntensity: 0.35 }); const wings = []; for (const s of [-1, 1]) { const p = new THREE.Group(); g.add(p); const w = new THREE.Mesh(new THREE.CircleGeometry(0.16, 10), wm); w.position.x = s * 0.15; w.scale.set(1, 1.3, 1); w.rotation.x = -Math.PI / 2; p.add(w); wings.push(p); } add(new THREE.CapsuleGeometry(0.025, 0.16, 3, 6), M(0x222222), 0, 0, 0, g).rotation.x = Math.PI / 2; g.userData.wings = wings; return g; }
  const near2 = (x, z) => Math.hypot(x - cat.p.x, z - cat.p.z);
  const freeSpot = (x, z) => G.isFree(x, z);
  function nearFree(x, z) { for (let r = 0; r < 6; r += 1) for (let a = 0; a < 8; a++) { const px = x + Math.cos(a * 0.785) * r * 1.5, pz = z + Math.sin(a * 0.785) * r * 1.5; if (freeSpot(px, pz)) return [px, pz]; } return [x, z]; }

  // ---------- HUD secundario (encargo / rescate) ----------
  const sideBeacon = new THREE.Group(); scene.add(sideBeacon); sideBeacon.visible = false;
  { const bm = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 24, 14, 1, true), new THREE.MeshBasicMaterial({ color: 0x4cc9f0, transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide, fog: false })); bm.position.y = 12; sideBeacon.add(bm); const rr = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.1, 8, 26), new THREE.MeshBasicMaterial({ color: 0x4cc9f0 })); rr.rotation.x = Math.PI / 2; rr.position.y = 0.15; sideBeacon.add(rr); }
  let active = null; // { kind: 'quest'|'rescue', ... }
  X.active = () => active && { kind: active.kind, id: active.id, step: active.step && active.step.type, phase: active.phase, target: sideTarget(), t: active.t };
  function sideTarget() {
    if (!active) return null;
    if (active.kind === 'quest') {
      const s = active.step; if (!s) return null;
      if (s.type === 'collect') { let b = null, bd = 1e9; for (const it of active.items) if (!it.got) { const d = near2(it.x, it.z); if (d < bd) { bd = d; b = [it.x, it.z, it.y]; } } return b; }
      if (s.type === 'goto') return [s.pos[0], s.pos[1]];
      if (s.type === 'race') return active.points[active.pi] ? [active.points[active.pi][0], active.points[active.pi][1]] : null;
      if (s.type === 'chase') return active.pet ? [active.pet.p.x, active.pet.p.z] : null;
      if (s.type === 'return') { const n = neighbors[active.giver]; return [n.p.x, n.p.z]; }
    }
    if (active.kind === 'rescue') { const r = active; if (r.phase === 'reach') return [r.reachAt[0], r.reachAt[1], r.reachAt[2] || 0]; return r.home ? [r.home[0], r.home[1], r.homeY || 0] : null; }
    return null;
  }
  function sideText() {
    if (!active) return '';
    if (active.kind === 'quest') { const s = active.step; let t = s.text; if (s.type === 'collect') t += ` (${active.items.filter(i => i.got).length}/${active.items.length})`; if (s.type === 'race') t += ` (${active.pi}/${active.points.length})`; return t; }
    const r = active; return r.phase === 'reach' ? r.text + (r.kind === 'box' || r.kind === 'pond' ? (r.meows ? ` · maúlla (${r.meows}/3)` : ' · acércate y maúlla') : '') : r.kind === 'nest' ? 'Sube el pollito a su nido (salta junto al árbol)' : 'Llévalo a casa';
  }
  function updateHud() {
    const box = $('side'); const tp = sideTarget();
    if (!active || !tp || G.state() === 'title') { box.classList.remove('on'); sideBeacon.visible = false; return; }
    box.classList.add('on'); box.classList.toggle('sos', active.kind === 'rescue');
    $('sTitle').textContent = active.kind === 'quest' ? '📜 ' + active.q.title : '🆘 ¡Rescate!';
    const dx = tp[0] - cat.p.x, dz = tp[1] - cat.p.z, ang = Math.atan2(dx, dz) - G.camYaw();
    const tm = active.t != null ? ` · ⏱ ${Math.max(0, Math.ceil(active.t))} s` : '';
    $('sText').textContent = sideText() + tm + ` · ${Math.round(Math.hypot(dx, dz))} m`;
    $('sArrow').style.transform = `rotate(${-ang}rad)`;
    sideBeacon.visible = true; sideBeacon.position.set(tp[0], tp[2] || 0, tp[1]);
  }

  // ---------- vecinos ----------
  const neighbors = {};
  for (const d of NEIGHBORS) {
    const obj = G.makeHuman(d.look); obj.visible = false; scene.add(obj);
    const sign = sprite(SIGN.gift, 0.9); sign.position.y = 2.6 * (d.look.scale || 1) + 0.3; obj.add(sign); sign.scale.multiplyScalar(1 / (d.look.scale || 1));
    const n = { d, obj, sign, p: new THREE.Vector3(d.pos[0], 0, d.pos[1]), yaw: 0, inside: false, cool: 0 };
    obj.position.copy(n.p); neighbors[d.id] = n;
    G.SPEAKERS[d.id] = { name: d.name, face: d.face, color: d.color }; G.talkers[d.id] = n;
  }
  const giftReady = n => { const g = n.d.gift; if (!g) return false; if (g.item) return !owns(g.item); const last = S().gifts[n.d.id] || 0; return Date.now() - last > g.repeat * 1000; };
  const nextQuest = n => (n.d.quests || []).find(id => !S().quests[id]);
  const sideAllowed = () => G.state() === 'play' && after('bigotes') && !G.dogOn() && !['escort', 'follow'].includes(G.stepType());
  function meet(n) {
    if (G.onMeet) G.onMeet(n.d.id);
    const x = S();
    if (giftReady(n)) {
      const g = n.d.gift;
      G.startDialog([[n.d.id, g.line]], () => { if (g.item) { give(g.item); x.equip[COS[g.item].slot] = g.item; applyEquip(); } else { x.gifts[n.d.id] = Date.now(); addTreats(g.treats); G.toast(`+${g.treats} 🍣 golosinas`); } G.burst('hearts', cat.p, 6); Sound.joy(); G.persist(); });
      return;
    }
    if (active && active.kind === 'quest' && active.giver === n.d.id) {
      if (active.step.type === 'return') return finishQuest();
      G.toast(active.step.text + ' 🐾'); return;
    }
    const qid = nextQuest(n);
    if (!qid || !after('bigotes')) return;
    if (active) { G.toast(active.kind === 'rescue' ? '¡Primero termina el rescate!' : 'Termina primero tu encargo'); return; }
    if (!sideAllowed()) return;
    const q = QUESTS[qid];
    G.startDialog(q.intro, () => startQuest(qid, n.d.id));
  }
  function updateNeighbors(dt) {
    const vis = after('barriga') && G.state() !== 'title';
    for (const n of Object.values(neighbors)) {
      n.obj.visible = vis; if (!vis) continue;
      const d = near2(n.p.x, n.p.z);
      const want = d < 8 ? Math.atan2(cat.p.x - n.p.x, cat.p.z - n.p.z) : n.d.id.length; let dy = want - n.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); n.yaw += dy * Math.min(1, dt * 4); n.obj.rotation.y = n.yaw;
      G.animate(n.obj, dt, 0, { wave: d < 5 && (giftReady(n) || (!active && nextQuest(n) && after('bigotes'))) });
      let tex = null;
      if (giftReady(n)) tex = SIGN.gift;
      else if (active && active.kind === 'quest' && active.giver === n.d.id && active.step.type === 'return') tex = SIGN.back;
      else if (!active && nextQuest(n) && after('bigotes')) tex = SIGN.quest;
      n.sign.visible = !!tex; if (tex && n.sign.material.map !== tex) n.sign.material.map = tex;
      n.sign.position.y = (2.6 + Math.sin(performance.now() / 300) * 0.08);
      n.cool -= dt;
      const inside = d < 2.4 && Math.abs(cat.p.y) < 1.2;
      if (inside && !n.inside && n.cool <= 0 && G.state() === 'play') { n.cool = 3; meet(n); }
      n.inside = inside;
    }
  }

  // ---------- encargos ----------
  function startQuest(id, giver) {
    const q = QUESTS[id]; active = { kind: 'quest', id, q, giver, si: -1, items: [], t: null };
    Sound.chime(); G.toast('📜 Nuevo encargo: ' + q.title); nextQStep();
  }
  function clearQ() { if (!active) return; for (const it of active.items || []) scene.remove(it.obj); for (const f of active.flags || []) scene.remove(f); if (active.pet) scene.remove(active.pet.obj); active.items = []; active.flags = []; }
  function nextQStep() {
    clearQ(); active.si++; const s = active.step = active.q.steps[active.si];
    if (!s) return finishQuest();
    active.t = s.time != null ? s.time : null;
    if (s.type === 'collect') active.items = s.items.map(([x, z, y]) => ({ x, z, y: y || 0, got: false, obj: spawnItem(s.kind, x, z, y || 0) }));
    if (s.type === 'race') { active.points = s.points; active.pi = 0; active.flags = s.points.map(([x, z]) => { const f = makeItem('flag'); f.position.set(x, 0, z); scene.add(f); return f; }); }
    if (s.type === 'chase') { const o = makeMouse(0xd4a373); o.scale.setScalar(1.2); scene.add(o); active.pet = { obj: o, p: new THREE.Vector3(s.from[0], 0, s.from[1]), yaw: 0, got: false, zone: [-47, -33, 6, 76] }; }
  }
  function failQuest(msg) { G.toast(msg); Sound.sadChime(); clearQ(); active = null; }
  function finishQuest() {
    const a = active, q = a.q; clearQ(); active = null;
    G.startDialog(q.outro, () => {
      S().quests[a.id] = 1; if (q.reward.treats) addTreats(q.reward.treats); if (q.reward.item) give(q.reward.item);
      G.toast(`✅ Encargo completado: +${q.reward.treats} 🍣`); G.burst('confetti', cat.p, 40); Sound.joy(); G.persist();
    });
  }
  function updateQuest(dt) {
    const a = active, s = a.step; if (!s || G.state() !== 'play') return;
    const t = performance.now() / 1000;
    if (a.t != null) { a.t -= dt; if (a.t <= 0) return failQuest(`⏱ ¡Se acabó el tiempo! Habla otra vez con ${neighbors[a.giver].d.name} para reintentarlo.`); }
    if (s.type === 'collect') {
      for (const it of a.items) { if (it.got) continue; it.obj.rotation.y = t * 2; it.obj.position.y = it.y + Math.sin(t * 3) * 0.1;
        if (near2(it.x, it.z) < 1.5 && Math.abs(cat.p.y - it.y) < 1.3) { it.got = true; it.obj.visible = false; Sound.pickup(true); G.burst('hearts', it.obj.position, 4); } }
      if (a.items.every(i => i.got)) nextQStep();
    } else if (s.type === 'goto') { if (near2(s.pos[0], s.pos[1]) < s.r) nextQStep(); }
    else if (s.type === 'race') {
      a.flags.forEach((f, i) => { f.visible = i >= a.pi; f.children[1].visible = i === a.pi; });
      const p = a.points[a.pi]; if (p && near2(p[0], p[1]) < 2.6) { a.pi++; Sound.pickup(true); if (a.pi >= a.points.length) nextQStep(); }
    } else if (s.type === 'chase') {
      const pet = a.pet; moveCritter(pet, dt, 6.2, 5);
      if (near2(pet.p.x, pet.p.z) < 0.95 && cat.p.y < 0.6) { Sound.meow(1.7); G.toast('¡Bolita atrapada! 🐹'); nextQStep(); }
    }
  }
  // movimiento de bichos que huyen (ratones, hámster, mariposas no)
  function moveCritter(c, dt, flee, wander) {
    const d = near2(c.p.x, c.p.z); let sp = 0;
    if (d < flee) { c.yaw = Math.atan2(c.p.x - cat.p.x, c.p.z - cat.p.z) + Math.sin(performance.now() / 400 + c.p.x) * 0.6; sp = wander; }
    else { c.wt = (c.wt || 0) - dt; if (c.wt <= 0) { c.wt = 1 + Math.random() * 2; c.yaw += (Math.random() - 0.5) * 2.5; c.idle = Math.random() < 0.4; } sp = c.idle ? 0 : 1.2; }
    if (sp) { const nx = c.p.x + Math.sin(c.yaw) * sp * dt, nz = c.p.z + Math.cos(c.yaw) * sp * dt;
      if (G.isFree(nx, nz) && (!c.zone || (nx > c.zone[0] && nx < c.zone[1] && nz > c.zone[2] && nz < c.zone[3]))) { c.p.x = nx; c.p.z = nz; } else c.yaw += Math.PI * (0.6 + Math.random() * 0.8); }
    c.obj.position.set(c.p.x, 0, c.p.z); c.obj.rotation.y = c.yaw; c.obj.position.y = sp ? Math.abs(Math.sin(performance.now() / 50)) * 0.03 : 0;
  }

  // ---------- rescates ----------
  const KCOL = [{ body: 0x9e9e9e, stripe: 0x616161, belly: 0xeeeeee }, { body: 0x3b3b3b, stripe: 0x1f1f1f, belly: 0xdddddd }, { body: 0xf5deb3, stripe: 0xc8a165, belly: 0xffffff }, { body: 0xf28c28, stripe: 0xc05f16, belly: 0xfff1dc }];
  const kitten = (s = 0.42) => G.makeCat({ ...KCOL[Math.floor(Math.random() * KCOL.length)], eye: 0x4ea8de, scale: s });
  let rescueTimer = 45; const leftovers = [];
  function pickTree() { const ts = G.trees.filter(([x, z]) => { const d = near2(x, z); return d > 12 && d < 75; }); const L = ts.length ? ts : G.trees; return L[Math.floor(Math.random() * L.length)]; }
  function spawnRescue(i) {
    const R = RESCUES[i != null ? i : Math.floor(Math.random() * RESCUES.length)];
    const r = { kind: 'rescue', id: R.kind, rk: R.kind, text: R.text, phase: 'reach', t: 150, objs: [], meows: 0 };
    const put = (o, x, y, z) => { o.position.set(x, y, z); scene.add(o); r.objs.push(o); return o; };
    if (R.kind === 'tree' || R.kind === 'nest') {
      const [tx, tz, s] = pickTree(); r.tree = [tx, tz, s];
      const by = 1.85 * s; put(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 1.2, 6), M(0x7a5230)), tx + 0.5, by - 0.05, tz).rotation.z = Math.PI / 2;
      if (R.kind === 'tree') { const k = kitten(); r.pet = { obj: put(k, tx + 0.75, by, tz), p: new THREE.Vector3(tx + 0.75, by, tz), yaw: 0 }; r.reachAt = [tx + 0.75, tz, by]; const h = nearFree(tx + 5, tz + 2); r.home = h; r.mom = put(G.makeCat({ ...KCOL[0], eye: 0x4ea8de, scale: 0.95 }), h[0], 0, h[1]); }
      else { const nest = put(new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.12, 6, 14), M(0x8d6e3f, { roughness: 1 })), tx + 0.8, by + 0.05, tz); nest.rotation.x = Math.PI / 2; const c = nearFree(tx + 3, tz + 1.5); const chick = new THREE.Group(); add(new THREE.SphereGeometry(0.16, 12, 10), M(0xffd60a, { roughness: 0.9 }), 0, 0.16, 0, chick); add(new THREE.ConeGeometry(0.04, 0.08, 6), M(0xf77f00), 0, 0.18, 0.16, chick).rotation.x = Math.PI / 2; r.pet = { obj: put(chick, c[0], 0, c[1]), p: new THREE.Vector3(c[0], 0, c[1]), yaw: 0 }; r.reachAt = [c[0], c[1]]; r.home = [tx + 0.8, tz]; r.homeY = by; }
    } else {
      const [ax, az] = R.at;
      if (R.kind === 'box') { const bx = put(new THREE.Group(), ax, 0, az); add(new THREE.BoxGeometry(0.9, 0.7, 0.9), M(0xc8a165, { roughness: 1 }), 0, 0.35, 0, bx); r.lid = add(new THREE.BoxGeometry(0.95, 0.06, 0.95), M(0xb08950), 0, 0.73, 0, bx); const k = kitten(); k.visible = false; r.pet = { obj: put(k, ax, 0, az), p: new THREE.Vector3(ax, 0, az), yaw: 0 }; r.reachAt = [ax, az]; }
      if (R.kind === 'puppy') { const d = G.makeDog(); d.scale.setScalar(0.45); r.pet = { obj: put(d, ax, 0, az), p: new THREE.Vector3(ax, 0, az), yaw: 0 }; r.reachAt = [ax, az]; }
      if (R.kind === 'pond') { put(new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.05, 16), M(0x52b788)), ax, 0.8, az); const k = kitten(); r.pet = { obj: put(k, ax, 0.82, az), p: new THREE.Vector3(ax, 0.82, az), yaw: 0 }; r.reachAt = [R.shore[0], R.shore[1]]; r.shore = R.shore; }
      r.home = R.home;
      if (R.kind === 'puppy') r.mom = put(G.makeHuman({ shirt: 0x06d6a0, pants: 0x073b4c, hair: 0x3d2817, long: true }), R.home[0], 0, R.home[1]);
      else r.mom = put(G.makeCat({ ...KCOL[1], eye: 0x4ea8de, scale: 0.95 }), R.home[0], 0, R.home[1]);
    }
    if (r.mom) { r.mom.visible = false; }
    active = r; Sound.meow(1.8); G.toast('🆘 ¡Rescate! ' + R.text); return r;
  }
  function endRescue(ok) {
    const r = active; active = null; rescueTimer = 70 + Math.random() * 50;
    if (ok) {
      const x = S(); x.rescues++; addTreats(3); G.burst('hearts', r.pet.obj.position, 14); Sound.joy();
      G.toast(`💖 ¡Rescatado! +3 🍣 (rescates: ${x.rescues})`);
      if (x.rescues >= 3) give('capa'); if (x.rescues >= 8) give('corona'); G.persist();
      leftovers.push({ objs: r.objs, t: 5 });
    } else { G.toast('Otro vecino lo ha rescatado. ¡La próxima vez! 🐾'); r.objs.forEach(o => scene.remove(o)); }
  }
  function updateRescue(dt) {
    const r = active, pet = r.pet, play = G.state() === 'play';
    if (play) { r.t -= dt; if (r.t <= 0) return endRescue(false); }
    const d = near2(pet.p.x, pet.p.z); let sp = 0;
    if (r.phase === 'reach' && play) {
      if (r.rk === 'tree' && d < 1.7 && cat.p.y > 0.8) { r.phase = 'follow'; Sound.meow(1.8); G.toast('¡Lo tienes! Llévalo con su mamá 🐱'); }
      if (r.rk === 'nest' && d < 1.3 && cat.p.y < 1) { r.phase = 'carry'; Sound.flap(); G.toast('Llévalo al nido: salta junto al árbol 🐣'); }
      if (r.rk === 'puppy' && d < 1.8) { r.phase = 'follow'; Sound.bark(); G.toast('¡El perrito te sigue! 🐶'); }
      if ((r.rk === 'box' && r.meows >= 3) || (r.rk === 'pond' && r.meows >= 1)) {
        r.phase = 'follow'; pet.obj.visible = true; Sound.meow(1.8);
        if (r.lid) { r.lid.position.set(0.6, 0.1, 0.4); r.lid.rotation.z = 1.2; }
        if (r.rk === 'pond') { pet.p.set(r.shore[0] - 0.6, 0, r.shore[1]); G.burst('hearts', pet.p, 5); }
        G.toast('¡Libre! Llévalo con su mamá 🐱');
      }
      if (r.phase !== 'reach' && r.mom) r.mom.visible = true;
    } else if (r.phase === 'follow') {
      if (d > 1.8) { const sp2 = Math.min(8, 2 + d * 1.2), dx = cat.p.x - pet.p.x, dz = cat.p.z - pet.p.z; pet.p.x += dx / d * sp2 * dt; pet.p.z += dz / d * sp2 * dt; pet.yaw = Math.atan2(dx, dz); sp = sp2; }
      pet.p.y = Math.max(0, pet.p.y - dt * 6);
      if (d > 25) pet.p.set(cat.p.x - Math.sin(cat.yaw) * 2, 0, cat.p.z - Math.cos(cat.yaw) * 2);
      if (Math.hypot(pet.p.x - r.home[0], pet.p.z - r.home[1]) < 2.8 || (Math.hypot(cat.p.x - r.home[0], cat.p.z - r.home[1]) < 2.5 && d < 4)) return endRescue(true);
    } else if (r.phase === 'carry') {
      pet.p.set(cat.p.x + Math.sin(cat.yaw) * 0.55, cat.p.y + 1.45, cat.p.z + Math.cos(cat.yaw) * 0.55);
      if (Math.hypot(cat.p.x - r.home[0], cat.p.z - r.home[1]) < 1.9 && cat.p.y > 0.8) { pet.p.set(r.home[0], r.homeY + 0.1, r.home[1]); pet.obj.position.copy(pet.p); return endRescue(true); }
    }
    pet.obj.position.copy(pet.p); pet.obj.rotation.y = pet.yaw;
    if (pet.obj.userData.rig) G.animate(pet.obj, dt, sp, { sad: r.phase === 'reach', sit: r.phase === 'reach' && r.rk !== 'puppy' });
    if (r.mom && r.mom.visible) { r.mom.rotation.y = Math.atan2(pet.p.x - r.mom.position.x, pet.p.z - r.mom.position.z); if (r.mom.userData.rig) G.animate(r.mom, dt, 0, { wave: true }); }
  }
  X.onMeow = () => {
    let roar = false;
    if (has('rugido') && pw.roarCd <= 0) { const b = G.npcs.bruto; if (b && b.obj.visible && near2(b.p.x, b.p.z) < 11) { b.scared = 4; pw.roarCd = 6; roar = true; G.toast('¡¡MIAAAU!! Bruto se asusta 🙀'); } }
    if (active && active.kind === 'rescue' && active.phase === 'reach' && (active.rk === 'box' || active.rk === 'pond')) {
      const at = active.rk === 'pond' ? active.shore : active.reachAt; if (near2(at[0], at[1]) < (active.rk === 'pond' ? 4.5 : 3.5)) { active.meows++; Sound.meow(1.9); }
    }
    return roar;
  };

  // ---------- poderes ----------
  const pw = { roarCd: 0, turbo: 0, turboCd: 0, sniff: 0, sniffCd: 0, dj: false };
  X.has = has;
  X.speedMul = () => pw.turbo > 0 ? 1.65 : 1;
  X.turbo = () => { if (!has('turbo') || pw.turboCd > 0 || G.state() !== 'play') return false; pw.turbo = 3; pw.turboCd = 9; Sound.jump(); G.toast('⚡ ¡Turbo!'); return true; };
  // doble salto: lo llama moveCat cuando se pulsa saltar en el aire
  X.jumpAir = () => { if (!has('doble') || pw.dj) return false; pw.dj = true; G.burst('hearts', cat.p, 3); return true; };
  X.landed = () => { pw.dj = false; };
  const sniffMarks = [];
  const sniffTex = signTex('👃', '#7b2cbf');
  X.sniff = () => {
    if (!has('olfato') || pw.sniffCd > 0 || G.state() !== 'play') return false;
    pw.sniff = 8; pw.sniffCd = 14; Sound.chime(); let n = 0;
    const mark = (o, y) => { const s = sprite(sniffTex, 0.8); s.userData.follow = o; s.userData.y = y; scene.add(s); sniffMarks.push(s); n++; };
    for (const f of G.fishes) if (f.obj.visible && near2(f.x, f.z) < 45) mark(f.obj, 1.2);
    for (const c of critters) if (c.obj.visible && near2(c.p.x, c.p.z) < 45) mark(c.obj, c.fly ? 0.9 : 1.1);
    G.toast(n ? `👃 Hueles ${n} cosas cerca…` : '👃 Aquí no huele a nada. Prueba en otro sitio.'); return true;
  };
  function clearSniff() { for (const s of sniffMarks) scene.remove(s); sniffMarks.length = 0; }
  // aviso al desbloquear poderes
  function checkPowers() {
    const x = S();
    for (const p of POWERS) if (has(p.id) && !x.powers.includes(p.id)) {
      x.powers.push(p.id);
      if (G.state() === 'play' || G.state() === 'dialog') setTimeout(() => G.toast(`${p.icon} ¡Nuevo poder: ${p.name}! ${p.text}`), 600 + x.powers.length * 300);
      G.persist();
    }
    $('btnTurbo').style.display = has('turbo') ? '' : 'none';
    $('btnSniff').style.display = has('olfato') ? '' : 'none';
    $('btnWard').style.display = after('barriga') ? '' : 'none';
  }

  // ---------- caza: ratones y mariposas ----------
  const critters = [];
  const MZ = [[-66, -18, -66, -18], [-66, -18, -66, -18], [-66, -18, -66, -18], [-46, -34, 8, 74], [-46, -34, 8, 74], [18, 62, -62, -18], [18, 62, -62, -18], [-14, 14, -14, 14]];
  const BZ = [[-40, -45], [-22, -58], [-62, -38], [-50, -25], [30, -30], [-30, -60]];
  const zoneSpot = z => { for (let k = 0; k < 30; k++) { const x = z[0] + Math.random() * (z[1] - z[0]), y = z[2] + Math.random() * (z[3] - z[2]); if (freeSpot(x, y)) return [x, y]; } return nearFree((z[0] + z[1]) / 2, (z[2] + z[3]) / 2); };
  for (const z of MZ) { const o = makeMouse(); o.visible = false; scene.add(o); const [x, y] = zoneSpot(z); critters.push({ obj: o, p: new THREE.Vector3(x, 0, y), yaw: Math.random() * 6, zone: z, wait: 0 }); }
  for (const c of BZ) { const o = makeButterfly(); o.visible = false; scene.add(o); critters.push({ obj: o, fly: true, c, p: new THREE.Vector3(c[0], 1.3, c[1]), a: Math.random() * 6, wait: 0 }); }
  function updateHunt(dt) {
    const on = has('caza') && G.state() !== 'title';
    const t = performance.now() / 1000;
    for (const c of critters) {
      if (!on) { c.obj.visible = false; continue; }
      if (c.wait > 0) { c.wait -= dt; c.obj.visible = false; if (c.wait <= 0) { if (c.fly) c.a = Math.random() * 6; else { const [x, y] = zoneSpot(c.zone); c.p.set(x, 0, y); } } continue; }
      c.obj.visible = true;
      const d = near2(c.p.x, c.p.z);
      if (c.fly) {
        const flee = d < 3 ? 1.8 : 0.6; c.a += dt * flee * 0.5;
        const r = 2.5 + Math.sin(c.a * 1.7) * 1.2;
        c.p.set(c.c[0] + Math.cos(c.a) * r, 1.15 + Math.sin(t * 2 + c.a * 3) * 0.35, c.c[1] + Math.sin(c.a) * r);
        c.obj.position.copy(c.p); c.obj.rotation.y = -c.a;
        const fl = Math.sin(t * 25) * 0.9; c.obj.userData.wings[0].rotation.z = fl; c.obj.userData.wings[1].rotation.z = -fl;
        if (G.state() === 'play' && d < 1.25 && cat.p.y > 0.45) catchCritter(c, '🦋 ¡Mariposa!');
      } else {
        moveCritter(c, dt, 4.5, 4.2);
        if (G.state() === 'play' && d < 0.95 && cat.p.y < 0.6) catchCritter(c, '🐭 ¡Ratón cazado!');
      }
    }
  }
  function catchCritter(c, msg) {
    c.wait = 35 + Math.random() * 25; c.obj.visible = false; const x = S(); x.hunted++;
    addTreats(1); Sound.pickup(true); G.burst('hearts', c.obj.position, 4);
    G.toast(`${msg} +1 🍣 (total: ${x.hunted})`); G.persist();
  }

  // ---------- armario ----------
  const SLOTS = [['head', '🎩 Cabeza'], ['face', '🕶️ Cara'], ['neck', '🎀 Cuello'], ['back', '🦸 Espalda']];
  let wardFrom = null;
  function renderWard() {
    const x = S(), e = x.equip; let h = `<div class="wHead"><b>👕 Armario de Cookie</b><span>🍣 ${x.treats} golosinas</span></div>`;
    for (const [slot, label] of SLOTS) {
      h += `<div class="wSlot">${label}</div><div class="wGrid">`;
      for (const c of COSMETICS.filter(c => c.slot === slot)) {
        const own = owns(c.id), on = e[slot] === c.id && own;
        let sub = own ? (on ? 'Puesto ✔' : 'Ponérmelo') : c.price ? `Comprar 🍣 ${c.price}` : '🔒 ' + c.how;
        const cls = own ? (on ? 'on' : 'own') : c.price ? (x.treats >= c.price ? 'buy' : 'buy poor') : 'lock';
        h += `<button class="wItem ${cls}" data-id="${c.id}"><i>${c.icon}</i><b>${c.name}</b><small>${sub}</small></button>`;
      }
      h += '</div>';
    }
    h += '<div class="wSlot">✨ Poderes</div><div class="wPow">';
    for (const p of POWERS) { const ok = has(p.id); h += `<div class="${ok ? 'ok' : 'no'}"><i>${p.icon}</i><b>${p.name}</b><small>${ok ? p.text : '🔒 Sigue la historia para desbloquearlo'}</small></div>`; }
    h += `</div><div class="wStats">💖 Rescates: ${x.rescues} · 🐭 Cazados: ${x.hunted} · 📜 Encargos: ${Object.keys(x.quests).length}/${Object.keys(QUESTS).length}</div><button id="wClose" class="btn">Cerrar</button>`;
    $('ward').innerHTML = h;
    $('wClose').onclick = X.closeWard;
    for (const b of $('ward').querySelectorAll('.wItem')) b.onclick = () => { const id = b.dataset.id; if (owns(id)) X.equip(id); else if (COS[id].price) { if (!X.buy(id)) G.toast('Te faltan golosinas 🍣. Rescata, caza o haz encargos.'); } else G.toast('🔒 ' + COS[id].how); renderWard(); };
  }
  X.openWard = () => { const st = G.state(); if (st !== 'play') return false; wardFrom = st; G.setState('ward'); renderWard(); $('ward').classList.add('on'); return true; };
  X.closeWard = () => { $('ward').classList.remove('on'); if (G.state() === 'ward') G.setState(wardFrom || 'play'); wardFrom = null; };

  // ---------- bucle ----------
  X.update = dt => {
    const st = G.state();
    checkPowers(); updateNeighbors(dt); updateHunt(dt);
    if (active) { if (active.kind === 'quest') updateQuest(dt); else if (active) updateRescue(dt); }
    else if (st === 'play' && sideAllowed()) { rescueTimer -= dt; if (rescueTimer <= 0) spawnRescue(); }
    for (let i = leftovers.length - 1; i >= 0; i--) { const L = leftovers[i]; L.t -= dt; if (L.t <= 0) { L.objs.forEach(o => scene.remove(o)); leftovers.splice(i, 1); } }
    if (cape) { const sp = Math.min(1, cat.speed / 7); cape.rotation.x = 1.42 + sp * 0.28 + Math.sin(performance.now() / 160) * 0.08 * (0.3 + sp); }
    if (st === 'play') { pw.roarCd -= dt; pw.turboCd -= dt; pw.sniffCd -= dt; pw.turbo -= dt; pw.sniff -= dt; }
    if (pw.sniff <= 0 && sniffMarks.length) clearSniff();
    for (const s of sniffMarks) { const o = s.userData.follow; s.visible = o.visible; s.position.set(o.position.x, o.position.y + s.userData.y + Math.sin(performance.now() / 250) * 0.1, o.position.z); }
    $('btnTurbo').classList.toggle('cd', pw.turboCd > 0); $('btnSniff').classList.toggle('cd', pw.sniffCd > 0);
    updateHud();
  };
  // si la historia principal necesita la escena (perro, escolta…), se cancela lo secundario sin castigo
  X.cancel = () => { if (!active) return; if (active.kind === 'quest') clearQ(); else active.objs.forEach(o => scene.remove(o)); active = null; };

  // partida nueva: se limpia todo lo secundario que esté en marcha
  X.reset = () => { X.cancel(); X.closeWard(); clearSniff(); for (const L of leftovers) L.objs.forEach(o => scene.remove(o)); leftovers.length = 0; rescueTimer = 45; Object.assign(pw, { roarCd: 0, turbo: 0, turboCd: 0, sniff: 0, sniffCd: 0, dj: false }); X.refresh(); };

  // ---------- ganchos para pruebas ----------
  X.spawnRescue = i => spawnRescue(i);
  X.startQuest = (id, giver) => startQuest(id, giver || NEIGHBORS.find(n => (n.quests || []).includes(id)).id);
  X.give = give; X.addTreats = addTreats; X.neighbors = neighbors; X.critters = critters;
  X.state = () => ({ x: JSON.parse(JSON.stringify(S())), active: X.active(), rescueTimer, critters: critters.filter(c => c.obj.visible).map(c => [c.p.x, c.p.z, c.p.y, !!c.fly]), neighbors: Object.fromEntries(Object.values(neighbors).map(n => [n.d.id, { vis: n.obj.visible, p: [n.p.x, n.p.z] }])), pw: { ...pw } });
  X.setRescueTimer = v => { rescueTimer = v; };
  X.refresh();
  return X;
}
