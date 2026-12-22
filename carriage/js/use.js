// Carriage: everything on the train you can use. train.js notes, as it builds each car, its windows, doorways,
// seats, lamps and things (c.wins, c.doorways, c.seats, c.lamps, c.items); this makes each of them usable
// with E: doors that slide back into the wall (shut until you open them), a blind at every window, a seat
// in every chair, lamps that switch, taps that run, showers, a sauna and a steam room, the gym's machines,
// your own bed to sleep in, the dining car's menu and the bar's cocktails (use-food.js), chess, cards and
// shuffleboard and the piano (use-games.js). Paper things to read and choose from are in use-ui.js.
import * as THREE from '../vendor/three.module.js';
import { CX, LEN, XW } from './train.js';
import { makeUI, esc } from './use-ui.js';
import { makeFood, DINNER, BAR, CABINET } from './use-food.js';
import { makeGames } from './use-games.js';

const DH = 2.0;
const smooth = (k) => k * k * (3 - 2 * k);

// ---------- little sounds, made on the spot ----------
function makeFx(A) {
  const loops = {};
  function play(kind) {
    const s = A.snd(); if (!s) return;
    const a = s.a, t = a.currentTime, out = a.createGain(); out.connect(s.master);
    const tone = (f, d, vol, type = 'sine', f2, at = 0) => { const o = a.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t + at); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + at + d); const e = a.createGain(); e.gain.setValueAtTime(0.0001, t + at); e.gain.exponentialRampToValueAtTime(vol, t + at + 0.004); e.gain.exponentialRampToValueAtTime(0.0001, t + at + d); o.connect(e).connect(out); o.start(t + at); o.stop(t + at + d + 0.05); };
    const hiss = (d, f, vol, q = 1, at = 0, att = 0.004, type = 'bandpass') => { const n = a.createBufferSource(); n.buffer = s.noise; const b = a.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; const e = a.createGain(); e.gain.setValueAtTime(0.0001, t + at); e.gain.exponentialRampToValueAtTime(vol, t + at + att); e.gain.exponentialRampToValueAtTime(0.0001, t + at + d); n.connect(b).connect(e).connect(out); n.start(t + at, Math.random() * 3); n.stop(t + at + d + 0.05); };
    switch (kind) {
      case 'door': hiss(0.55, 380, 0.32, 0.6, 0, 0.12); hiss(0.05, 1700, 0.3, 3, 0.5); tone(150, 0.08, 0.12, 'triangle', null, 0.5); break;
      case 'switch': hiss(0.04, 1800, 0.6, 3); hiss(0.03, 900, 0.3, 2, 0.03); break;
      case 'blind': hiss(0.5, 900, 0.25, 0.6, 0, 0.05); hiss(0.08, 2000, 0.3, 2, 0.45); break;
      case 'window': hiss(0.7, 500, 0.3, 0.7, 0, 0.1); tone(90, 0.15, 0.25, 'sine', 60, 0.65); break;
      case 'tap': hiss(2.6, 3000, 0.1, 0.5, 0, 0.12); hiss(2.6, 900, 0.06, 0.6, 0, 0.12); break;
      case 'flush': hiss(2.4, 500, 0.45, 0.5, 0, 0.08, 'lowpass'); hiss(1.6, 2200, 0.12, 0.7, 0.3, 0.1); tone(70, 0.3, 0.2, 'sine', 50); break;
      case 'ding': tone(1568, 1.3, 0.1); tone(2093, 1.1, 0.04); break;
      case 'bell': tone(2637, 1.7, 0.14); tone(3951, 0.9, 0.04); break;
      case 'knock': for (const at of [0, 0.24, 0.46]) { tone(120, 0.14, 0.5, 'sine', 70, at); hiss(0.05, 420, 0.35, 1, at); } break;
      case 'clink': tone(3100, 0.3, 0.05); tone(4700, 0.18, 0.03); break;
      case 'sip': hiss(0.3, 650, 0.1, 1.4, 0, 0.06); break;
      case 'chew': hiss(0.07, 1100, 0.09, 2); hiss(0.07, 900, 0.09, 2, 0.2); break;
      case 'clack': tone(880, 0.04, 0.18, 'triangle'); hiss(0.03, 2600, 0.22, 3); break;
      case 'cards': for (let i = 0; i < 6; i++) hiss(0.04, 3200, 0.14, 2, i * 0.05); break;
      case 'tick': hiss(0.02, 4200, 0.25, 3); break;
      case 'dice': for (let i = 0; i < 6; i++) { tone(700 + Math.random() * 500, 0.03, 0.12, 'triangle', null, i * 0.06 + Math.random() * 0.02); hiss(0.03, 2400, 0.15, 4, i * 0.06); } break;
      case 'slide': hiss(1.4, 260, 0.22, 0.6, 0, 0.02); break;
      case 'hammer': hiss(0.02, 1800, 0.05, 1); break;
      case 'loyly': hiss(1.8, 2600, 0.38, 0.4, 0, 0.01); hiss(1.2, 700, 0.2, 0.5, 0.05, 0.02); break;
      case 'locker': hiss(0.06, 1500, 0.4, 4); tone(620, 0.25, 0.07, 'triangle'); break;
      case 'kettle': hiss(3.2, 3600, 0.05, 2, 0, 2.6); tone(1200, 0.05, 0.1, 'square', null, 3.1); break;
      case 'pour': hiss(1.0, 1100, 0.14, 1.2, 0, 0.05); break;
      case 'paper': hiss(0.3, 2600, 0.12, 0.6); break;
      case 'fire': for (let i = 0; i < 9; i++) hiss(0.03, 1500 + Math.random() * 2500, 0.2 + Math.random() * 0.2, 3, Math.random() * 1.2); hiss(1.2, 300, 0.15, 0.6, 0, 0.1); break;
      case 'thud': tone(85, 0.22, 0.45, 'sine', 55); break;
      case 'gas': hiss(0.4, 1800, 0.12, 0.6, 0, 0.05); tone(1400, 0.02, 0.1, 'square'); break;
      case 'cold': hiss(1.0, 900, 0.12, 0.5, 0, 0.1); hiss(0.05, 1500, 0.3, 3, 0.9); break;
      case 'pen': for (let i = 0; i < 5; i++) hiss(0.08, 5000, 0.04, 2, i * 0.12); break;
    }
  }
  // a steady noise that can be turned up and down: machines, the draught at an open window, the steam room
  function loop(name, vol, freq = 600, q = 0.7) {
    const s = A.snd(); if (!s) return;
    let L = loops[name];
    if (!L) { if (vol < 0.001) return; const a = s.a, n = a.createBufferSource(); n.buffer = s.noise; n.loop = true; const f = a.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = q; const g = a.createGain(); g.gain.value = 0; n.connect(f).connect(g).connect(s.master); n.start(); L = loops[name] = { f, g }; }
    const t = s.a.currentTime; L.g.gain.setTargetAtTime(vol, t, 0.12); L.f.frequency.setTargetAtTime(freq, t, 0.12);
  }
  return { play, loop };
}

// a few boxes baked into one geometry (a door leaf is three meshes, not twenty)
function mergeBoxes(parts) {
  const gs = parts.map(([w, h, d, x, y, z]) => new THREE.BoxGeometry(w, h, d).translate(x, y, z));
  let nv = 0, ni = 0; for (const g of gs) { nv += g.attributes.position.count; ni += g.index.count; }
  const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), U = new Float32Array(nv * 2), I = new Uint32Array(ni);
  let vo = 0, io = 0;
  for (const g of gs) { P.set(g.attributes.position.array, vo * 3); N.set(g.attributes.normal.array, vo * 3); U.set(g.attributes.uv.array, vo * 2); for (let i = 0; i < g.index.count; i++) I[io++] = g.index.array[i] + vo; vo += g.attributes.position.count; }
  const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.BufferAttribute(P, 3)); m.setAttribute('normal', new THREE.BufferAttribute(N, 3)); m.setAttribute('uv', new THREE.BufferAttribute(U, 2)); m.setIndex(new THREE.BufferAttribute(I, 1)); m.computeBoundingSphere();
  return m;
}

export function buildUse(scene, train, room, A) {
  const RM = room.M;
  A.M = RM;
  const ui = makeUI(), fx = makeFx(A);
  const food = makeFood({ scene, cam: A.cam, ui, fx, A });
  const games = makeGames({ scene, ui, fx, A });
  const acts = [], G = {}, cars = {};
  const hitMat = new THREE.MeshBasicMaterial({ visible: false }), unit = new THREE.BoxGeometry(1, 1, 1);
  for (const car of train.cars) { cars[car.k] = car; const g = new THREE.Group(); g.name = 'use' + car.k; scene.add(g); G[car.k] = g; }
  // an invisible box you can aim at; size in its own axes, turned by ry
  function hitBox(k, x, y, z, sx, sy, sz, ry = 0) { const m = new THREE.Mesh(unit, hitMat); m.position.set(x, y, z); m.scale.set(Math.max(sx, 0.02), Math.max(sy, 0.02), Math.max(sz, 0.02)); m.rotation.y = ry; G[k].add(m); return m; }
  function act(obj, label, use, reach = 1.9, extra = {}) { const a = { obj, reach, label, use, occl: true, ...extra }; acts.push(a); return a; }
  const sitting = () => A.P.mode === 'sit';
  const free = () => !food.held;
  const say = (a, b) => A.toast(a, b);
  const nightNow = () => { const h = A.getHours(); return h >= 19.5 || h < 6; };

  // ---------- walls, for telling whether a thing is round a corner from you ----------
  const walls = {};
  for (const car of train.cars) walls[car.k] = car.solids.filter(([a, b, c, d]) => Math.min(c - a, d - b) <= 0.17 && Math.max(c - a, d - b) >= 0.1).map(([a, b, c, d]) => {
    const thinX = c - a < d - b, e = 0.016; return thinX ? [a + e, b, c - e, d] : [a, b + e, c, d - e]; });
  function crosses(x0, z0, x1, z1, [a, b, c, d]) {          // does the segment pass through the box (slab test)?
    let t0 = 0, t1 = 1; const dx = x1 - x0, dz = z1 - z0;
    for (const [p, q, lo, hi] of [[x0, dx, a, c], [z0, dz, b, d]]) {
      if (Math.abs(q) < 1e-9) { if (p < lo || p > hi) return false; continue; }
      let u0 = (lo - p) / q, u1 = (hi - p) / q; if (u0 > u1) [u0, u1] = [u1, u0];
      t0 = Math.max(t0, u0); t1 = Math.min(t1, u1); if (t0 > t1) return false;
    }
    return true;
  }
  function occluded(pt) {
    const c = A.cam.position;
    for (const k in G) { if (!G[k].visible) continue; for (const w of walls[k]) if (crosses(c.x, c.z, pt.x, pt.z, w)) return true; }
    for (const d of doors) if (d.k < 0.5 && d.vis() && crosses(c.x, c.z, pt.x, pt.z, d.box)) return true;
    return false;
  }

  // ---------- doors: every doorway has a leaf that slides back into the wall; shut until you open it ----------
  const doors = [], leafCache = new Map();
  const frostMat = new THREE.MeshStandardMaterial({ color: 0xe8e4da, roughness: 0.35, emissive: 0x9a8a70, emissiveIntensity: 0.25 });
  function leafGeo(w) {
    const key = w.toFixed(3); if (leafCache.has(key)) return leafCache.get(key);
    const pw = Math.min(0.42, w - 0.3), T = 0.03;
    const g = {
      wood: mergeBoxes([[w + 0.02, DH - 0.01, T, 0, DH / 2, 0]]),
      frost: mergeBoxes([[pw, 0.7, T + 0.004, 0, 1.35, 0]]),
      brass: mergeBoxes([[pw + 0.04, 0.02, T + 0.008, 0, 1.71, 0], [pw + 0.04, 0.02, T + 0.008, 0, 0.99, 0], [0.02, 0.74, T + 0.008, -pw / 2 - 0.01, 1.35, 0], [0.02, 0.74, T + 0.008, pw / 2 + 0.01, 1.35, 0],
        [w - 0.08, 0.15, T + 0.006, 0, 0.1, 0], [0.025, 0.22, T + 0.008, -w / 2 + 0.07, 1.0, 0], [0.025, 0.22, T + 0.008, w / 2 - 0.07, 1.0, 0]]),
    };
    leafCache.set(key, g); return g;
  }
  function addDoor(k, o) {
    // o: { cx, cz (the doorway's middle), along: 'z' or 'x' (which way the wall runs), w, dir (+1/-1 into the pocket; 0: slides over the wall's face), mat }
    const lg = leafGeo(o.w), grp = new THREE.Group();
    for (const [geo, mat] of [[lg.wood, o.mat], [lg.frost, frostMat], [lg.brass, RM.mBrass]]) { const m = new THREE.Mesh(geo, mat); m.receiveShadow = true; m.castShadow = false; grp.add(m); }
    const ry = o.along === 'z' ? Math.PI / 2 : 0;
    grp.rotation.y = ry; G[k].add(grp);
    const sv = o.along === 'z' ? [0, -(o.dir || 1)] : [o.dir || 1, 0];          // the way it slides open
    const nv = o.along === 'z' ? [-0.085, 0] : [0, 0.085];                        // off the wall's face, if there's no pocket
    const half = o.w / 2;
    const box = o.along === 'z' ? [o.cx - 0.04, o.cz - half, o.cx + 0.04, o.cz + half] : [o.cx - half, o.cz - 0.04, o.cx + half, o.cz + 0.04];
    const hit = hitBox(k, o.cx, DH / 2, o.cz, o.w, DH, 0.12, ry);
    const d = { k: 0, open: false, grp, hit, box, car: k, vis: () => G[k].visible, ...o, sv, nv };
    doors.push(d);
    act(hit, () => (d.open ? 'close the door' : 'open the door'), () => { d.open = !d.open; fx.play('door'); }, 2.0);
    placeDoor(d);
    return d;
  }
  function placeDoor(d) {
    const e = smooth(d.k), s = (d.w + 0.02) * e, off = d.dir ? 0 : Math.min(1, e * 6);
    d.grp.position.set(d.cx + d.sv[0] * s + d.nv[0] * off, 0, d.cz + d.sv[1] * s + d.nv[1] * off);
    // open, you take hold of its edge where it stands back in the doorway; shut, the whole leaf
    const open = d.k > 0.5, hw = open ? 0.2 : d.w, c = open ? (d.w / 2 - 0.1) : 0;
    d.hit.position.set(d.cx + d.sv[0] * c, DH / 2, d.cz + d.sv[1] * c); d.hit.scale.x = hw;
  }
  const doorMat = (car) => (car.st.wall.map ? car.st.wall : car.st.trim);       // (the staff cars' painted walls get oak doors)
  let pocketless = 0;
  for (const car of train.cars) for (const dw of car.doorways) {
    const w = dw.d1 - dw.d0, mid = (dw.d0 + dw.d1) / 2;
    if (!dw.dir) pocketless++;
    if (dw.axis === 'z') addDoor(car.k, { cx: dw.at, cz: car.zf - mid, along: 'z', w, dir: dw.dir, mat: doorMat(car) });
    else addDoor(car.k, { cx: mid, cz: car.zf - dw.at, along: 'x', w, dir: dw.dir, mat: doorMat(car) });
  }
  // your own suite: the compartment's back doorway (to the ensuite and your bedroom) gets a door too
  addDoor(16, { cx: 0.175, cz: -2.64, along: 'x', w: 0.75, dir: -1, mat: RM.mWalnut });

  // ---------- blinds: one at every window, lowered from the top ----------
  const blinds = [];
  const blindGeo = new THREE.PlaneGeometry(1, 1).translate(0, -0.5, 0), pullGeo = new THREE.CylinderGeometry(0.008, 0.008, 1, 8).rotateZ(Math.PI / 2);
  const drafts = [];
  for (const car of train.cars) {
    const list = car.wins.filter((w) => !w.door).map((w) => ({ x: w.x + w.side * 0.02, z: car.zf - (w.u0 + w.u1) / 2, len: w.u1 - w.u0, s: w.s, t: w.t, ry: w.side > 0 ? -Math.PI / 2 : Math.PI / 2, hx: w.x - w.side * 0.006 }));
    if (car.k === 18) list.push({ x: CX, z: car.zf - LEN - 0.02, len: 2.2, s: 0.78, t: 1.95, ry: 0, hz: car.zf - LEN + 0.006 });
    if (!list.length) continue;
    const bm = new THREE.InstancedMesh(blindGeo, RM.mBlind, list.length), pm = new THREE.InstancedMesh(pullGeo, RM.mBrass, list.length);
    bm.castShadow = true; bm.receiveShadow = true; bm.frustumCulled = pm.frustumCulled = false; G[car.k].add(bm, pm);
    list.forEach((w, i) => {
      const b = { ...w, k: 0, down: false, i, bm, pm, dirty: true };
      blinds.push(b);
      const h = new THREE.Mesh(new THREE.PlaneGeometry(w.len, w.t - w.s), hitMat);
      h.position.set(w.hz !== undefined ? w.x : w.hx, (w.s + w.t) / 2, w.hz !== undefined ? w.hz : w.z); h.rotation.y = w.ry; G[car.k].add(h);
      act(h, () => (b.down ? 'raise the blind' : 'lower the blind'), () => { b.down = !b.down; fx.play('blind'); }, 2.3);
    });
    // the vestibules' outside doors: the window in each lets down, the door itself stays locked while you're moving
    for (const w of car.wins.filter((x) => x.door)) {
      const z = car.zf - (w.u0 + w.u1) / 2, len = w.u1 - w.u0, ry = w.side > 0 ? -Math.PI / 2 : Math.PI / 2;
      const d = { k: 0, open: false, glass: w.glass, drops: w.drops, y0: w.glass.position.y, drop: (w.t - w.s) * 0.85, x: w.x, z, car: car.k };
      drafts.push(d);
      const hw = new THREE.Mesh(new THREE.PlaneGeometry(len, w.t - w.s), hitMat); hw.position.set(w.x - w.side * 0.006, (w.s + w.t) / 2, z); hw.rotation.y = ry; G[car.k].add(hw);
      act(hw, () => (d.open ? 'put the window up' : 'let the window down'), () => { d.open = !d.open; fx.play('window'); }, 2.2);
      const hd = new THREE.Mesh(new THREE.PlaneGeometry(len + 0.2, w.s - 0.1), hitMat); hd.position.set(w.x - w.side * 0.006, (w.s + 0.1) / 2, z); hd.rotation.y = ry; G[car.k].add(hd);
      act(hd, () => 'open the door', () => { fx.play('thud'); say('Locked.', 'The outside doors stay locked while the train is moving.'); }, 2.0);
    }
  }
  const tm = new THREE.Matrix4(), tq = new THREE.Quaternion(), tv = new THREE.Vector3(), ts = new THREE.Vector3(), te = new THREE.Euler();
  function placeBlind(b) {
    const h = Math.max(0.001, b.k * (b.t - b.s - 0.01));
    tq.setFromEuler(te.set(0, b.ry, 0));
    tm.compose(tv.set(b.x, b.t, b.z), tq, ts.set(b.len - 0.02, h, 1)); b.bm.setMatrixAt(b.i, tm); b.bm.instanceMatrix.needsUpdate = true;
    tm.compose(tv.set(b.x, b.t - h, b.z), tq, ts.set(b.len - 0.04, 1, 1)); b.pm.setMatrixAt(b.i, tm); b.pm.instanceMatrix.needsUpdate = true;
  }
  for (const b of blinds) placeBlind(b);

  // ---------- seats ----------
  const SEAT = { armchair: 'sit in the armchair', sofa: 'sit on the sofa', chair: 'sit down', stool: 'sit at the bar', bench: 'sit on the bench', bunk: 'sit on the bunk',
    piano: 'sit at the piano', rower: 'take a turn on the rowing machine', bike: 'get on the bike', treadmill: 'step onto the treadmill', weightBench: 'sit at the weights',
    mat: 'stretch out on the mat', massage: 'lie face down on the treatment table', sauna: 'sit on the bench', steam: 'sit on the tiled bench', lounger: 'lie back on the lounger' };
  const allSeats = [];
  for (const car of train.cars) for (const s of car.seats) {
    allSeats.push(s);
    const [w, h, d] = s.box, m = hitBox(car.k, s.near.x, Math.max(s.near.y, h / 2), s.near.z, w, h, d, s.face);
    act(m, () => (sitting() || (A.taken && A.taken(s)) ? null : SEAT[s.kind] || 'sit down'), () => A.sitDown(s), 1.9);
  }

  // ---------- lamps that switch ----------
  for (const car of train.cars) for (const L of car.lamps) {
    L.on = true; L.e0 = L.shade.material.emissiveIntensity;
    const m = hitBox(car.k, L.x, L.y, L.z, L.r * 2, L.r * 1.6, L.r * 2);
    act(m, () => (L.on ? 'switch the lamp off' : 'switch the lamp on'), () => { L.on = !L.on; L.shade.material.emissiveIntensity = L.on ? L.e0 : 0.02; L.fix.k = L.on ? L.fix.k0 : 0; fx.play('switch'); }, 1.8);
  }

  // ---------- surfaces: things are set down on them, and the dining car's tables and the bar take orders ----------
  const surfaces = [];
  function seatedNear(x, z, r) { return sitting() && A.P.seat && Math.hypot(A.P.seat.eye.x - x, A.P.seat.eye.z - z) < r; }
  function addSurface(k, s) {
    surfaces.push(s);
    const m = hitBox(k, (s.x0 + s.x1) / 2, s.y - 0.012, (s.z0 + s.z1) / 2, s.x1 - s.x0, 0.04, s.z1 - s.z0);
    let hitPt = null;
    act(m, () => {
      if (food.held) return `put the ${food.heldName()} down`;
      if (s.dine && seatedNear((s.x0 + s.x1) / 2, (s.z0 + s.z1) / 2, 1.15)) return 'read the menu';
      if (s.bar) return 'order a drink';
      return null;
    }, () => {
      if (food.held) { const p = hitPt ? hitPt.clone() : new THREE.Vector3((s.x0 + s.x1) / 2, 0, (s.z0 + s.z1) / 2); p.x = Math.min(s.x1 - 0.06, Math.max(s.x0 + 0.06, p.x)); p.z = Math.min(s.z1 - 0.06, Math.max(s.z0 + 0.06, p.z)); p.y = s.y + 0.001; food.putDown(p); return; }
      if (s.dine) dineMenu(s); else if (s.bar) barMenu(s);
    }, 1.9, { pick: (h) => { hitPt = h.point; } });
  }
  for (const car of train.cars) for (const it of car.items) {
    if (it.type === 'table') { const sw = Math.abs(Math.sin(it.face || 0)) > 0.5, hx = (sw ? it.d : it.w) / 2, hz = (sw ? it.w : it.d) / 2;
      addSurface(car.k, { x0: it.x - hx, x1: it.x + hx, z0: it.z - hz, z1: it.z + hz, y: it.h + (it.cloth ? 0.01 : 0), dine: car.k === 9 && it.cloth }); }
    if (it.type === 'bar') addSurface(car.k, { x0: it.x - it.box[0] / 2, x1: it.x + it.box[0] / 2, z0: it.z - it.box[2] / 2, z1: it.z + it.box[2] / 2, y: it.top, bar: true });
  }
  { const T = room.TABLE; addSurface(16, { x0: T.x0, x1: T.x1, z0: -T.z, z1: T.z, y: T.y }); }      // the compartment's own table
  function placeBefore(height) {      // the spot in front of you on the table
    const P = A.P, s = P.seat, yaw = s ? s.yaw : P.yaw, ex = s ? s.eye.x : P.x, ez = s ? s.eye.z : P.z;
    const fwd = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw)), right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
    return { pos: new THREE.Vector3(ex, height, ez).addScaledVector(fwd, 0.42), right };
  }
  function dineMenu(s) {
    const h = new Date(), dinner = nightNow() || A.getHours() >= 17;
    food.menu('Dining car', dinner ? 'dinner is served' : 'luncheon is served', DINNER, (it) => { const { pos, right } = placeBefore(s.y + 0.001); clampTo(pos, s); food.serve(it, pos, right); },
      'Order as many courses as you like; they come to your place.');
  }
  function barMenu(s) {
    food.menu('The bar', 'mixed while you wait', BAR, (it) => {
      const P = A.P, ex = P.seat ? P.seat.eye.x : P.x, ez = P.seat ? P.seat.eye.z : P.z;
      const pos = new THREE.Vector3(s.x0 + 0.12, s.y + 0.001, Math.min(s.z1 - 0.1, Math.max(s.z0 + 0.1, ez)));
      food.serve(it, pos, new THREE.Vector3(0, 0, 1), 'on the bar in front of you');
    }, 'Pick a glass up to carry it; F to sip.');
  }
  function clampTo(p, s) { p.x = Math.min(s.x1 - 0.08, Math.max(s.x0 + 0.08, p.x)); p.z = Math.min(s.z1 - 0.08, Math.max(s.z0 + 0.08, p.z)); }

  // ---------- showers ----------
  const showers = [];
  for (const car of train.cars) for (const it of car.items) if (it.type === 'shower') {
    const sh = { on: false, steam: 0, car: car.k, glass: it.glass.material, head: new THREE.Vector3(it.head.x, it.head.y, car.zf - it.head.u) };
    showers.push(sh);
    const m = hitBox(car.k, it.mixer.x, it.mixer.y, car.zf - it.mixer.u, 0.1, 0.16, 0.16);
    act(m, () => (sh.on ? 'turn the shower off' : 'turn the shower on'), () => { sh.on = !sh.on; fx.play('switch'); }, 2.2);
  }
  const NS = 360, streakGeo = new THREE.CylinderGeometry(0.0012, 0.0012, 0.09, 3, 1, true);
  const streaks = new THREE.InstancedMesh(streakGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color(0.9, 0.95, 1.0), transparent: true, opacity: 0.35, depthWrite: false }), NS);
  streaks.frustumCulled = false; streaks.visible = false; scene.add(streaks);
  const drops = Array.from({ length: NS }, () => ({ x: 0, y: -1, z: 0, vy: 0 }));
  let streakAt = null;

  // ---------- taps and other short-lived things ----------
  const taps = [];
  const waterMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.85, 0.92, 1.0), transparent: true, opacity: 0.28, depthWrite: false });
  function tapAt(k, it) {
    const f = it.face || 0, sx = Math.sin(f), sz = Math.cos(f), lz = -0.12;
    const x = it.x + sx * lz, z = it.z - 0 + sz * lz;
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.003, 0.08, 6), waterMat); m.position.set(x, 0.88, z); m.visible = false; G[k].add(m);
    const tp = { m, t: 0 }; taps.push(tp); return tp;
  }
  const steamTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  function puffs(n, k) { const out = []; for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: steamTex, transparent: true, opacity: 0, depthWrite: false })); s.scale.setScalar(0.5 + Math.random() * 0.5); s.userData.v = Math.random(); G[k].add(s); out.push(s); } return out; }

  // ---------- the sauna, the steam room, the fire ----------
  let sauna = null, steamRoom = null, fire = null;
  const roomBox = (car, r) => [r[0], car.zf - r[3], r[2], car.zf - r[1]];
  const inside = (b) => b && A.P.x > b[0] && A.P.x < b[2] && A.P.z > b[1] && A.P.z < b[3];

  // ---------- your bed and others' ----------
  const isMine = (car, it) => car.k === 16 && it.u > 8.46 && it.u < 11.5;
  let sleep = null;
  function bedSeat(car, it, lying) {
    const fx_ = Math.sin(it.face), fz = Math.cos(it.face);
    if (lying) { const d = it.len / 2 - 0.35, o = 0.34; return { kind: 'bed', name: 'bed', eye: new THREE.Vector3(it.x - fx_ * d + fz * o, 0.84, it.z - fz * d - fx_ * o),      // your half (June sleeps on the other)
       yaw: it.face + Math.PI, pitch: 0.75, near: new THREE.Vector3(it.x, 0.5, it.z), lie: true, stand: { x: it.x + fx_ * (it.len / 2 + 0.45), z: it.z + fz * (it.len / 2 + 0.45) } }; }
    const d = it.len / 2 - 0.22;
    return { kind: 'bedEnd', name: 'bed', eye: new THREE.Vector3(it.x + fx_ * d, 1.02, it.z + fz * d), yaw: it.face + Math.PI, pitch: -0.1, near: new THREE.Vector3(it.x, 0.5, it.z), stand: { x: it.x + fx_ * (it.len / 2 + 0.4), z: it.z + fz * (it.len / 2 + 0.4) } };
  }
  function goToSleep(seat) {
    const night = nightNow();
    A.sitDown(seat); sleep = { t: 0, phase: 'down', night };
  }

  // ---------- the gym: what you're doing on the machine you're on ----------
  let gym = null;
  const dumbbells = (() => { const g = new THREE.Group(), steel = RM.mChrome, rub = new THREE.MeshStandardMaterial({ color: 0x1a1a1b, roughness: 0.9 });
    for (const s of [-1, 1]) { const d = new THREE.Group(); const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 8), steel); bar.rotation.z = Math.PI / 2; d.add(bar); for (const e of [-1, 1]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.035, 14), rub); w.rotation.z = Math.PI / 2; w.position.x = e * 0.07; d.add(w); } d.userData.s = s; g.add(d); }
    g.visible = false; scene.add(g); return g; })();

  // ---------- the rest: one act per thing, by its type ----------
  const postcards = (() => { try { return JSON.parse(localStorage.getItem('carriage_postcards')) || []; } catch (e) { return []; } })();
  function postcard() {
    const n = postcards.length;
    const html = `<h2>Carriage</h2><div class="sub">a postcard from the train · the morning post goes from the next big station</div>
      <textarea placeholder="Dear …" spellcheck="false"></textarea>
      <div class="btns"><span class="btn" data-act="ok">Post it</span><span class="btn" data-act="close">Put it away</span>${n ? '<span class="btn" data-act="last">Read the last one</span>' : ''}</div>
      <div class="note">${n ? `You've written ${n} on this journey.` : 'The pen is a good one.'}</div><div class="keys">type · Ctrl+Enter to post · Tab to put it away</div>`;
    ui.show({ html, text: true, onAct: (a) => {
      if (a === 'close') ui.close();
      else if (a === 'last') { const p = postcards[postcards.length - 1]; ui.close(); setTimeout(() => ui.show({ html: `<h2>Your last postcard</h2><div class="sub">${esc(new Date(p.at).toDateString())}</div><div style="white-space:pre-wrap;font-style:italic;font-size:17px;line-height:1.5">${esc(p.text)}</div><div class="btns"><span class="btn" data-act="close">Put it down</span></div>`, onAct: () => ui.close() }), 10); }
      else if (a === 'ok') { const t = ui.panel.querySelector('textarea').value.trim(); if (!t) { say('It\'s blank.', 'write something first'); return; }
        postcards.push({ text: t, at: Date.now() }); try { localStorage.setItem('carriage_postcards', JSON.stringify(postcards)); } catch (e) { /* full */ }
        ui.close(); fx.play('pen'); say('Posted.', 'You leave it on the desk for the morning post.'); }
    } });
  }
  const lines = {
    generator: (it) => [`${it.name}: 415 volts, 50 cycles.`, 'Oil pressure steady. It hums like it means it.'],
    tank: (it) => (it.name === 'WATER' ? ['A dull note, two-thirds of the way down.', 'About six thousand litres left: showers for everyone.'] : ['A dead, full sound.', 'Enough fuel to reach the coast and back.']),
    wardrobe: () => ['Crew uniforms on hangers.', 'A white jacket, pressed; shoes polished to a mirror.'],
    pots: () => ['Stock, simmering since the morning.', 'Bones, onions, a bay leaf. It smells wonderful.'],
    backBar: () => ['Gin, rye, an Islay malt, three vermouths, Campari, cognac.', 'Sit at the bar, or stand at it, to order.'],
    gameShelf: () => ['Mah-jong, dominoes, a cribbage board, three packs of cards.', 'And a box of matches for the poker.'],
    towels: () => ['A warm towel, folded over your arm.', 'They come off a heated rail.'],
  };
  const itemActs = {
    generator: (k, it) => ['read the dials', () => { fx.play('tick'); say(...lines.generator(it)); }],
    tank: (k, it) => ['rap on the tank', () => { fx.play('thud'); say(...lines.tank(it)); }],
    luggage: (k, it) => [it.x < 0 ? 'look for your trunk' : 'look through the luggage', () => { fx.play('thud');
      if (it.x < 0) say('Your trunk is here, labelled SUITE 16A.', 'Everything just as you packed it.'); else say('Suitcases, hatboxes, a set of golf clubs.', 'None of them yours.'); }],
    loadingDoor: () => ['open the loading door', () => { fx.play('thud'); say('Bolted, as it should be.', 'The line is going by at a hundred and ten.'); }],
    locoDoor: () => ['knock on the locomotive door', () => { fx.play('knock'); say('No answer.', 'The driver has the whole line to watch.'); }],
    wardrobe: () => ['open the locker', () => { fx.play('locker'); say(...lines.wardrobe()); }],
    kettle: () => ['make a cup of tea', () => { if (!free()) { say('Your hands are full.'); return; } fx.play('kettle'); say('The kettle goes on.', 'a moment…'); setTimeout(() => { if (free()) { food.give(['A cup of tea', '', 'cup', { col: 0x8a5a2a }]); say('A cup of tea.', 'strong, with milk; F to sip'); } }, 3300); }],
    washer: (k, it) => { it.on = 0; return [() => (it.on > 0 ? 'the wash is on' : 'run a wash'), () => { if (it.on > 0) { say('Still going.', 'Forty minutes, it says.'); return; } it.on = 40; fx.play('switch'); say('The drum turns over.', 'Forty minutes.'); }]; },
    towels: () => ['take a towel', () => { fx.play('paper'); say(...lines.towels()); }],
    range: (k, it) => { it.lit = false;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.012, 6, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.3, 0.6, 3.0) })); ring.rotation.x = Math.PI / 2; ring.position.set(it.x - 0.14, 0.925, it.z - 0.25); ring.visible = false; G[k].add(ring); it.ring = ring;
      return [() => (it.lit ? 'turn the burner off' : 'light a burner'), () => { it.lit = !it.lit; ring.visible = it.lit; fx.play('gas'); }]; },
    pots: () => ['lift a lid', () => { fx.play('clink'); say(...lines.pots()); }],
    coldStore: () => ['open the cold store', () => { fx.play('cold'); if (free()) { food.give(['An apple', '', 'apple']); say('A breath of cold air.', 'You help yourself to an apple. F to eat it.'); } else say('A breath of cold air.', 'Crates of lemons, a side of salmon, the cream for the brûlées.'); }],
    backBar: () => ['look over the bottles', () => say(...lines.backBar())],
    fireplace: (k, it) => { fire = { it, k, heat: 0, flames: [] };
      const fm = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.0, 1.2, 0.3), transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending });
      for (let i = 0; i < 7; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.16, 8), fm); f.position.set(it.x - 0.06, 0.25, it.z - 0.28 + i * 0.09); f.userData.p = Math.random() * 6; G[k].add(f); fire.flames.push(f); }
      return ['stoke the fire', () => { fire.heat = 1; fx.play('fire'); say('The fire takes.', 'Warmth on your shins.'); }]; },
    cardTable: () => ['lay out a game of patience', () => games.patience()],
    cabinet: () => ['pour yourself a drink', () => { if (!free()) { say('Your hands are full.'); return; } food.menu('The drinks cabinet', 'help yourself', CABINET, (it) => { fx.play('pour'); food.give(it); say(`A glass of ${food.lower(it[0])}.`, 'F to sip'); }); }],
    poker: () => ['deal a hand of poker', () => games.poker()],
    chess: () => ['play chess', () => games.chess()],
    backgammon: () => ['roll the dice', () => games.dice()],
    jigsaw: () => ['fit a piece of the jigsaw', () => games.jigsaw()],
    gameShelf: () => ['look through the games', () => say(...lines.gameShelf())],
    shuffle: (k, it) => { it.zf = it.z + (it.u - it.u0); return ['play shuffleboard', () => games.shuffleStart(it)]; },
    weights: (k, it) => ['lift the dumbbells', () => { const b = cars[k].seats.find((s) => s.kind === 'weightBench'); if (b) A.sitDown(b); }],
    locker: (k, it) => ['open the locker', () => { fx.play('locker'); if (it.n === 3) say('Locker 3: yours.', 'A robe, a towel and your swimming things.'); else say(`Locker ${it.n}: empty.`, 'The key is in the lock.'); }],
    reception: () => ['ring the bell', () => { fx.play('bell'); say('No one comes.', 'The spa looks after itself at this hour. Help yourself.'); }],
    sauna: (k, it) => { sauna = { box: roomBox(cars[k], it.room), heat: 0.7, puffs: puffs(10, k), stove: new THREE.Vector3(it.x, 0.65, it.z), k };
      return ['throw a ladle of water on the stones', () => { sauna.heat = Math.min(1.6, sauna.heat + 0.35); fx.play('loyly'); for (const p of sauna.puffs) { p.position.copy(sauna.stove); p.userData.life = 1 + Math.random(); } }]; },
    steam: (k, it) => { steamRoom = { box: roomBox(cars[k], it.room), level: 1, puffs: puffs(14, k), k, it };
      return [() => (steamRoom.level > 0.7 ? 'turn the steam down' : 'turn the steam up'), () => { steamRoom.level = steamRoom.level > 0.7 ? 0.45 : 1; fx.play('gas'); }]; },
    decanter: () => ['pour a glass from the decanter', () => { if (!free()) { say('Your hands are full.'); return; } fx.play('pour'); food.give(['A glass of whisky', '', 'rocks', { col: 0xa8661c, abv: 1 }]); say('A glass of whisky.', 'F to sip'); }],
    desk: () => ['write a postcard', () => postcard()],
    basin: (k, it) => { const tp = tapAt(k, it); return ['run the tap', () => { tp.t = 3; fx.play('tap'); }]; },
    toilet: () => ['flush', () => fx.play('flush')],
    bed: (k, it) => { const car = cars[k], mine = isMine(car, it);
      return [() => (sitting() ? null : mine ? (nightNow() ? 'go to bed' : 'lie down for a nap') : 'sit on the end of the bed'),
        () => { if (mine) goToSleep(bedSeat(car, it, true)); else A.sitDown(bedSeat(car, it, false)); }]; },
  };
  for (const car of train.cars) for (const it of car.items) {
    const f = itemActs[it.type]; if (!f) continue;
    const [label, use] = f(car.k, it);
    let m;
    if (it.type === 'bed') { const sw = Math.abs(Math.sin(it.face)) > 0.5; m = hitBox(car.k, it.x, 0.35, it.z, sw ? it.len : it.w + 0.1, 0.7, sw ? it.w + 0.1 : it.len); }
    else if (it.type === 'basin') { m = hitBox(car.k, it.x, 0.88, it.z, (it.w || 0.5) * 0.8, 0.14, 0.3, it.face || 0); }
    else if (it.type === 'toilet') { m = hitBox(car.k, it.x, 0.5, it.z, 0.42, 0.5, 0.62, it.face || 0); }
    else if (it.box) m = hitBox(car.k, it.x, it.y, it.z, it.box[0], it.box[1], it.box[2]);
    else continue;
    act(m, typeof label === 'function' ? label : () => label, use, it.type === 'luggage' || it.type === 'tank' ? 2.2 : 1.9);
  }
  const washers = train.cars.flatMap((c) => c.items.filter((i) => i.type === 'washer'));

  // ---------- keys, mouse ----------
  const down = new Set();
  let help = '', lastSeat = null;
  const seatKind = () => (sitting() && A.P.seat ? A.P.seat.kind : null);
  function key(e) {
    if (sleep) { e.preventDefault(); return true; }
    if (ui.open) { ui.key(e); A.help(); return true; }
    if (games.shuffling) { const r = games.shuffleKey(e, true); if (r) { e.preventDefault(); if (!games.shuffling) A.help(); } return r; }
    if (seatKind() === 'piano' && A.P.sit >= 1 && games.pianoKey(e, true)) { e.preventDefault(); return true; }
    if (e.code === 'KeyF' && food.held && !e.repeat) { food.sip(); return true; }
    if (gym) { if (e.code === 'KeyW' || e.code === 'KeyS' || e.code === 'ArrowUp' || e.code === 'ArrowDown') { down.add(e.code === 'ArrowUp' ? 'KeyW' : e.code === 'ArrowDown' ? 'KeyS' : e.code); e.preventDefault(); return true; } }
    return false;
  }
  function keyUp(e) {
    down.delete(e.code); if (e.code === 'ArrowUp') down.delete('KeyW'); if (e.code === 'ArrowDown') down.delete('KeyS');
    if (games.shuffling) games.shuffleKey(e, false);
    if (seatKind() === 'piano') games.pianoKey(e, false);
  }
  function mouse(e) { if (sleep) return true; return ui.mouse(e) || games.shuffleMouse(e); }
  const busy = () => !!(ui.open || games.shuffling || sleep);

  // ---------- each frame ----------
  const ex = new THREE.Vector3();
  function update(dt, t, o) {
    const P = A.P;
    for (const k in G) G[k].visible = train.visible(+k);
    food.group.visible = true;
    for (const d of doors) { if (!d.vis() && !d.open && d.k === 0) continue; const want = d.open ? 1 : 0; if (d.k !== want) { d.k += Math.sign(want - d.k) * Math.min(Math.abs(want - d.k), dt * 2.4); placeDoor(d); } }
    for (const b of blinds) { const want = b.down ? 1 : 0; if (b.k !== want) { b.k += Math.sign(want - b.k) * Math.min(Math.abs(want - b.k), dt * 1.6); placeBlind(b); } }
    let draught = 0;
    for (const d of drafts) { const want = d.open ? 1 : 0; if (d.k !== want) { d.k += Math.sign(want - d.k) * Math.min(Math.abs(want - d.k), dt * 1.2); const y = d.y0 - smooth(d.k) * d.drop; d.glass.position.y = y; d.drops.position.y = y; }
      if (d.k > 0 && G[d.car].visible) { const dd = Math.hypot(P.x - d.x, P.z - d.z); draught += d.k / (1 + dd * dd * 0.6); } }
    fx.loop('draught', Math.min(0.32, draught * 0.22 * Math.min(1, o.speed / 30)), 520, 0.4);
    // showers: the water falls from the nearest one that's running
    let near = null, nd = 99;
    for (const sh of showers) { sh.steam += ((sh.on ? 1 : 0) - sh.steam) * dt * (sh.on ? 0.06 : 0.04); sh.glass.opacity = 0.14 + sh.steam * 0.5; sh.glass.roughness = 0.05 + sh.steam * 0.6;
      if (sh.on && G[sh.car].visible) { const dd = Math.hypot(P.x - sh.head.x, P.z - sh.head.z); if (dd < nd) { nd = dd; near = sh; } } }
    streakAt = near; streaks.visible = !!near;
    if (near) { for (let i = 0; i < NS; i++) { const d = drops[i];
      if (d.y < 0.07 || d.sh !== near) { const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * 0.1; d.sh = near; d.x = near.head.x + Math.cos(a) * r; d.z = near.head.z + Math.sin(a) * r; d.y = near.head.y - Math.random() * 2; d.vy = -3 - Math.random() * 2; }
      d.vy -= 9.8 * dt; d.y += d.vy * dt; tm.compose(tv.set(d.x, d.y, d.z), tq.identity(), ts.set(1, 1, 1)); streaks.setMatrixAt(i, tm); } streaks.instanceMatrix.needsUpdate = true; }
    for (const tp of taps) { tp.t = Math.max(0, tp.t - dt); tp.m.visible = tp.t > 0; }
    for (const w of washers) if (w.on > 0) w.on = Math.max(0, w.on - dt / 30);
    const nearWash = washers.some((w) => w.on > 0 && train.visible(3) && Math.hypot(P.x - w.x, P.z - w.z) < 4);
    fx.loop('wash', nearWash ? 0.05 : 0, 140, 1.2);
    // the fire: always burning low; stoked, it roars for a minute or so
    if (fire) { fire.heat = Math.max(0, fire.heat - dt / 80); const k = 0.45 + fire.heat;
      fire.it.fix.k = 0.5 + fire.heat * 1.2;
      for (const f of fire.flames) { const s = (0.6 + 0.4 * Math.sin(t * 9 + f.userData.p) + 0.2 * Math.sin(t * 23 + f.userData.p * 3)) * k; f.scale.set(1, Math.max(0.2, s), 1); f.position.y = 0.17 + 0.08 * f.scale.y; }
      fx.loop('fire', G[fire.k].visible && Math.hypot(P.x - fire.it.x, P.z - fire.it.z) < 4 ? 0.02 + fire.heat * 0.05 : 0, 1800 + Math.sin(t * 13) * 600, 1.5); }
    // the sauna and the steam room
    let tint = null, tintK = 0, hud = '';
    if (sauna) { sauna.heat += (0.7 - sauna.heat) * dt / 60;
      for (const p of sauna.puffs) { const l = p.userData.life || 0; if (l > 0) { p.userData.life = l - dt * 0.6; p.position.y += dt * 0.5; p.position.x += Math.sin(t + p.userData.v * 9) * dt * 0.1; p.material.opacity = Math.max(0, Math.min(1, p.userData.life)) * 0.25; } else p.material.opacity = 0; }
      if (inside(sauna.box)) { tint = 'radial-gradient(ellipse at center, rgba(255,140,40,0.05), rgba(200,70,10,0.5))'; tintK = 0.25 + sauna.heat * 0.35; hud = `SAUNA   ${Math.round(68 + sauna.heat * 18)}°C`; fx.loop('stove', 0.025, 220, 0.8); } else fx.loop('stove', 0, 220); }
    if (steamRoom) { const sr = steamRoom, inn = inside(sr.box), [x0, z0, x1, z1] = sr.box;
      for (const p of sr.puffs) { p.position.y += dt * (0.1 + p.userData.v * 0.1); if (p.position.y > 2.1 || p.position.y < 0.1) { p.position.set(x0 + 0.2 + Math.random() * (x1 - x0 - 0.4), 0.2 + Math.random() * 0.4, z0 + 0.2 + Math.random() * (z1 - z0 - 0.4)); } p.scale.setScalar(0.9 + p.userData.v * 0.6); p.material.opacity = 0.16 * sr.level * Math.sin(Math.PI * Math.min(1, p.position.y / 2.1)); }
      if (inn) { tint = 'radial-gradient(ellipse at center, rgba(240,245,240,0.35), rgba(230,236,232,0.85))'; tintK = 0.3 + 0.35 * sr.level; hud = `STEAM ROOM   ${Math.round(40 + sr.level * 6)}°C   ${sr.level > 0.7 ? 'thick' : 'gentle'}`; }
      fx.loop('steam', inn ? 0.05 * sr.level : G[sr.k].visible && Math.hypot(P.x - (x0 + x1) / 2, P.z - (z0 + z1) / 2) < 3 ? 0.012 : 0, 3200, 0.5); }
    ui.tint(tint || 'transparent', tint ? tintK : 0);
    // what you're sitting on
    const s = sitting() ? P.seat : null;
    if (s !== lastSeat) {
      if (lastSeat && lastSeat.kind === 'piano') games.pianoStop();
      gym = s && ['rower', 'bike', 'treadmill', 'weightBench'].includes(s.kind) ? { kind: s.kind, t: 0, dist: 0, n: 0, ph: 0, eff: 0, speed: 0 } : null;
      lastSeat = s; dumbbells.visible = false;
    }
    if (gym && s && P.sit >= 1) gymStep(dt, t); else { fx.loop('machine', 0, 300); }
    if (gym && !hud) hud = gymHud();
    if (games.shuffling) { games.shuffleStep(dt); hud = games.shuffleHud(); }
    // sleep: lie down, the lights go, the hours pass, morning comes
    if (sleep) {
      sleep.t += dt;
      if (sleep.phase === 'down' && P.sit >= 1 && sleep.t > 0.9) { sleep.phase = 'fade'; ui.fadeTo(1, 2.2, ''); }
      else if (sleep.phase === 'fade' && ui.fade > 0.995) { sleep.phase = 'dark'; sleep.t = 0; const h = A.getHours(); A.setHours(sleep.night ? 7.1 : (h + 1.5) % 24); ui.fadeTo(1, 1, sleep.night ? 'You sleep.' : 'You doze.'); }
      else if (sleep.phase === 'dark' && sleep.t > 2.6) { sleep.phase = 'up'; ui.fadeTo(0, 2.4, ''); }
      else if (sleep.phase === 'up' && ui.fade < 0.01) { const n = sleep.night; sleep = null; say(n ? 'Morning.' : 'An hour and a half later.', n ? 'The train is still going. Get up when you like.' : 'The light has moved round.'); }
    }
    ui.step(dt);
    food.update(dt, t);
    ui.hud(hud);
    const h = helpNow(); if (h !== help) { help = h; A.help(); }
  }
  // ---- the machines ----
  function gymStep(dt, t) {
    const g = gym, w = down.has('KeyW');
    g.t += dt;
    if (g.kind === 'treadmill') { if (w) g.speed = Math.min(14, g.speed + dt * 2.2); if (down.has('KeyS')) g.speed = Math.max(0, g.speed - dt * 4); g.eff = g.speed / 14; g.ph += dt * (g.speed > 0.2 ? 1.2 + g.speed * 0.18 : 0) * Math.PI * 2; g.dist += g.speed / 3.6 * dt; fx.loop('machine', g.speed > 0.1 ? 0.03 + g.eff * 0.05 : 0, 180 + g.speed * 25, 1.2); return; }
    g.eff += ((w ? 1 : 0) - g.eff) * Math.min(1, dt * (w ? 1.6 : 1.0));
    const prev = g.ph;
    if (g.kind === 'rower') { g.ph += dt * (0.35 + 0.25 * g.eff) * Math.PI * 2 * (g.eff > 0.05 ? 1 : 0); g.speed = 4.2 * g.eff; g.dist += g.speed * dt; fx.loop('machine', g.eff * 0.07 * (0.4 + 0.6 * Math.abs(Math.sin(g.ph))), 420, 0.6); }
    else if (g.kind === 'bike') { g.ph += dt * (1.5 * g.eff) * Math.PI * 2; g.speed = 34 * g.eff; g.dist += g.speed / 3.6 * dt; fx.loop('machine', g.eff * 0.04, 900 + g.eff * 900, 2); }
    else if (g.kind === 'weightBench') { g.ph += dt * (0.55 * g.eff) * Math.PI * 2 * (g.eff > 0.1 ? 1 : 0); fx.loop('machine', 0, 300); }
    if (Math.floor(prev / (Math.PI * 2)) !== Math.floor(g.ph / (Math.PI * 2))) { g.n++; if (g.kind === 'weightBench') fx.play('clink'); }
    if (g.kind === 'weightBench') {
      dumbbells.visible = true; const lift = (1 - Math.cos(g.ph)) / 2 * (g.eff > 0.1 ? 1 : 0);
      for (const d of dumbbells.children) { tv.set(d.userData.s * 0.2, -0.32 + lift * 0.2, -0.42 + lift * 0.08); d.position.copy(tv); d.rotation.set(0, 0, lift * 0.3 * d.userData.s); }
      dumbbells.position.copy(A.cam.position); dumbbells.quaternion.copy(A.cam.quaternion);
    }
  }
  const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  function gymHud() {
    const g = gym;
    if (g.kind === 'rower') { const split = g.speed > 0.3 ? mmss(500 / g.speed) : '-:--'; return `ROWING MACHINE   ${mmss(g.t)}\n${Math.round(g.dist)} m   ${g.n} strokes\nsplit ${split} /500 m`; }
    if (g.kind === 'bike') return `BIKE   ${mmss(g.t)}\n${(g.dist / 1000).toFixed(2)} km   ${Math.round(g.speed)} km/h\ncadence ${Math.round(90 * g.eff)} rpm`;
    if (g.kind === 'treadmill') return `TREADMILL   ${mmss(g.t)}\n${(g.dist / 1000).toFixed(2)} km   ${g.speed.toFixed(1)} km/h\n${g.speed > 9 ? 'running' : g.speed > 0.2 ? 'walking' : 'standing'}`;
    return `DUMBBELLS   ${mmss(g.t)}\n${g.n} curls`;
  }
  function helpNow() {
    if (sleep) return '';
    if (ui.open) return '';
    if (games.shuffling) return '<b>mouse</b> or <b>A</b> <b>D</b> aim &nbsp; <b>hold Space</b> for weight, let go to slide &nbsp; <b>Q</b> stop playing';
    const k = seatKind();
    let h = null;
    if (k && A.P.sit >= 1) {
      if (k === 'piano') h = '<b>A S D F G H J K L</b> white keys &nbsp; <b>W E T Y U O P</b> black &nbsp; <b>Z</b> <b>X</b> octave &nbsp; <b>Space</b> get up';
      else if (k === 'rower') h = '<b>hold W</b> row &nbsp; <b>E</b> get off';
      else if (k === 'bike') h = '<b>hold W</b> pedal &nbsp; <b>E</b> get off';
      else if (k === 'treadmill') h = '<b>W</b> faster &nbsp; <b>S</b> slower &nbsp; <b>E</b> step off';
      else if (k === 'weightBench') h = '<b>hold W</b> lift &nbsp; <b>E</b> put them down';
      else if (A.P.seat.lie) h = '<b>mouse</b> look &nbsp; <b>E</b> or <b>W</b> get up';
    }
    if (food.held) h = (h ? h + '<br>' : '') + `<b>F</b> ${food.held.drink ? 'sip' : 'eat'} &nbsp; <b>E</b> on a table: put it down`;
    return h;
  }
  // how the view moves: a drink, the machine you're on
  function view(t) {
    const v = { x: 0, y: 0, z: 0, p: 0, roll: 0, yaw: 0 };
    const sw = food.sway(t); v.roll += sw.roll; v.yaw += sw.yaw; v.p += sw.p;
    if (gym && sitting() && A.P.seat && A.P.sit >= 1) { const g = gym, s = A.P.seat, fx_ = -Math.sin(s.yaw), fz = -Math.cos(s.yaw);
      if (g.kind === 'rower') { const o = -Math.cos(g.ph) * 0.24 * Math.min(1, g.eff * 1.5); v.x += fx_ * o; v.z += fz * o; v.p += Math.cos(g.ph) * 0.04 * g.eff; v.y -= (1 + Math.cos(g.ph)) * 0.02 * g.eff; }
      if (g.kind === 'bike') { v.roll += Math.sin(g.ph) * 0.02 * g.eff; v.y += Math.abs(Math.sin(g.ph)) * 0.012 * g.eff; }
      if (g.kind === 'treadmill') { v.y += -Math.abs(Math.sin(g.ph)) * (0.012 + g.eff * 0.03); v.roll += Math.sin(g.ph) * 0.006 * g.eff; }
      if (g.kind === 'weightBench') { v.p += (1 - Math.cos(g.ph)) * 0.015 * g.eff; } }
    return v;
  }
  function wet() { const P = A.P; if (P.mode !== 'walk') return 0; for (const sh of showers) if (sh.on && G[sh.car].visible && Math.hypot(P.x - sh.head.x, P.z - sh.head.z) < 0.42) return 1; return 0; }
  function showerSound(roomShower) {       // the compartment's shower, or the nearest running one out on the train
    if (roomShower.on || !streakAt) return { pos: roomShower.head, on: roomShower.on };
    return { pos: streakAt.head, on: true };
  }
  function solids() { const out = []; for (const d of doors) if (d.k < 0.85 && d.vis()) out.push(d.box); return out; }
  function targets() { const out = [food.group]; for (const k in G) if (G[k].visible) out.push(G[k]); return out; }
  acts.push(food.act);
  // putting down what you're holding when you pick up the Game Boy (on the compartment's table)
  function freeHands() { if (!food.held) return; const T = room.TABLE; food.putDown(new THREE.Vector3(T.x1 - 0.12, T.y + 0.001, 0.32)); }

  console.info(`[use] ${acts.length} things to use: ${doors.length} doors (${pocketless} without a pocket), ${blinds.length} blinds, ${allSeats.length} seats, ${surfaces.length} tables, ${showers.length} showers`);
  return { acts, targets, occluded, solids, update, key, keyUp, mouse, busy, help: () => help, helpNow, view, wet, showerSound, freeHands, holding: () => !!food.held, food, games, ui, doors, blinds, drafts, showers, seats: allSeats, surfaces, get sleeping() { return !!sleep; }, get gym() { return gym; } };
}
