// Carriage: the train's doors, its blinds, and the windows in the outside doors. use.js calls both of these once, and
// their update each frame. kit (what's in it is listed in use.js) has the act and hitBox that make things usable.
//   makeDoors(kit)     every doorway's leaf; what you'd bump into; what's round a corner from you. Gives back
//                      { doors, pocketless, update, occluded, solids, forget }
//   makeWindows(kit)   a blind at every window; the outside doors' windows let down. Gives back { blinds, drafts, update }
import * as THREE from '../vendor/three.module.js';
import { CX, LEN } from './train.js';
import { soft } from './util.js';

const DH = 2.0;

// a few boxes baked into one geometry (a door leaf is three meshes, not twenty)
function mergeBoxes(parts) {
  const gs = parts.map(([w, h, d, x, y, z]) => new THREE.BoxGeometry(w, h, d).translate(x, y, z));
  let nv = 0, ni = 0; for (const g of gs) { nv += g.attributes.position.count; ni += g.index.count; }
  const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), U = new Float32Array(nv * 2), I = new Uint32Array(ni);
  let vo = 0, io = 0;
  for (const g of gs) {
    P.set(g.attributes.position.array, vo * 3); N.set(g.attributes.normal.array, vo * 3); U.set(g.attributes.uv.array, vo * 2);
    for (let i = 0; i < g.index.count; i++) I[io++] = g.index.array[i] + vo;
    vo += g.attributes.position.count;
  }
  const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.BufferAttribute(P, 3));
  m.setAttribute('normal', new THREE.BufferAttribute(N, 3)); m.setAttribute('uv', new THREE.BufferAttribute(U, 2));
  m.setIndex(new THREE.BufferAttribute(I, 1)); m.computeBoundingSphere();
  return m;
}

// does the segment pass through the box (slab test)?
function crosses(x0, z0, x1, z1, [a, b, c, d]) {
  let t0 = 0, t1 = 1; const dx = x1 - x0, dz = z1 - z0;
  for (const [p, q, lo, hi] of [[x0, dx, a, c], [z0, dz, b, d]]) {
    if (Math.abs(q) < 1e-9) { if (p < lo || p > hi) return false; continue; }
    let u0 = (lo - p) / q, u1 = (hi - p) / q; if (u0 > u1) [u0, u1] = [u1, u0];
    t0 = Math.max(t0, u0); t1 = Math.min(t1, u1); if (t0 > t1) return false;
  }
  return true;
}

export function makeDoors(kit) {
  const { train, room, A, fx, G, hitBox, act, say } = kit, RM = room.M;

  // ---------- walls, for telling whether a thing is round a corner from you ----------
  const walls = {};
  for (const car of train.cars) walls[car.k] = car.solids.filter(([a, b, c, d]) => Math.min(c - a, d - b) <= 0.17
    && Math.max(c - a, d - b) >= 0.1).map(([a, b, c, d]) => {
    const thinX = c - a < d - b, e = 0.016; return thinX ? [a + e, b, c - e, d] : [a, b + e, c, d - e]; });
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
      brass: mergeBoxes([[pw + 0.04, 0.02, T + 0.008, 0, 1.71, 0], [pw + 0.04, 0.02, T + 0.008, 0, 0.99, 0],
        [0.02, 0.74, T + 0.008, -pw / 2 - 0.01, 1.35, 0], [0.02, 0.74, T + 0.008, pw / 2 + 0.01, 1.35, 0],
        [w - 0.08, 0.15, T + 0.006, 0, 0.1, 0], [0.025, 0.22, T + 0.008, -w / 2 + 0.07, 1.0, 0], [0.025, 0.22, T + 0.008, w / 2 - 0.07, 1.0, 0]]),
    };
    leafCache.set(key, g); return g;
  }
  function addDoor(k, o) {
    // o: { cx, cz (the doorway's middle), along: 'z' or 'x' (which way the wall runs), w, dir (+1/-1 into the pocket; 0: slides over the wall's face), mat }
    const lg = leafGeo(o.w), grp = new THREE.Group();
    for (const [geo, mat] of [[lg.wood, o.mat], [lg.frost, frostMat], [lg.brass, RM.mBrass]]) {
      const m = new THREE.Mesh(geo, mat); m.receiveShadow = true; m.castShadow = false; grp.add(m);
    }
    const ry = o.along === 'z' ? Math.PI / 2 : 0;
    grp.rotation.y = ry; G[k].add(grp);
    const sv = o.along === 'z' ? [0, -(o.dir || 1)] : [o.dir || 1, 0];          // the way it slides open
    const nv = o.along === 'z' ? [-0.085, 0] : [0, 0.085];                        // off the wall's face, if there's no pocket
    const half = o.w / 2;
    const box = o.along === 'z' ? [o.cx - 0.04, o.cz - half, o.cx + 0.04, o.cz + half] : [o.cx - half, o.cz - 0.04, o.cx + half, o.cz + 0.04];
    const hit = hitBox(k, o.cx, DH / 2, o.cz, o.w, DH, 0.12, ry);
    const d = { k: 0, open: false, grp, hit, box, car: k, vis: () => G[k].visible, ...o, sv, nv };
    doors.push(d);
    act(hit, () => (d.kept ? (d.open ? null : 'knock') : d.open ? 'close the door' : 'open the door'), () => {
      if (d.kept) { fx.play('knock'); say('No answer.', 'She comes to the door when she wants to.'); return; }
      d.open = !d.open; fx.play('door');
    }, 2.0);
    placeDoor(d);
    return d;
  }
  function placeDoor(d) {
    const e = soft(d.k), s = (d.w + 0.02) * e, off = d.dir ? 0 : Math.min(1, e * 6);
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
    if (dw.axis === 'z') addDoor(car.k, { cx: dw.at, cz: car.zf - mid, along: 'z', w, dir: dw.dir, mat: doorMat(car), kept: car.k === 8
      && Math.abs(mid - 15.925) < 0.1 });
    else addDoor(car.k, { cx: mid, cz: car.zf - dw.at, along: 'x', w, dir: dw.dir, mat: doorMat(car) });
  }
  // your own suite: the compartment's back doorway (to the ensuite and your bedroom) gets a door too
  addDoor(16, { cx: 0.175, cz: -2.64, along: 'x', w: 0.75, dir: -1, mat: RM.mWalnut });

  // the shut doors you can walk into: worked out again when one has moved, or other cars have come into sight
  let shut = null;
  function solids() {
    if (!shut) shut = doors.filter((d) => (d.k < 0.85 || d.kept) && d.vis()).map((d) => d.box);
    return shut;
  }
  function forget() { shut = null; }          // (use.js: a car has come into sight, or gone)
  function update(dt) {
    for (const d of doors) {
      if (!d.vis() && !d.open && d.k === 0) continue;
      const want = d.open ? 1 : 0;
      if (d.k !== want) { d.k += Math.sign(want - d.k) * Math.min(Math.abs(want - d.k), dt * 2.4); placeDoor(d); shut = null; }
    }
  }
  return { doors, pocketless, update, occluded, solids, forget };
}

export function makeWindows(kit) {
  const { train, A, fx, G, hitMat, act, say } = kit, RM = kit.room.M;

  // ---------- blinds: one at every window, lowered from the top ----------
  const blinds = [];
  const blindGeo = new THREE.PlaneGeometry(1, 1).translate(0, -0.5, 0), pullGeo = new THREE.CylinderGeometry(0.008, 0.008, 1, 8).rotateZ(Math.PI / 2);
  const drafts = [];
  for (const car of train.cars) {
    const list = car.wins.filter((w) => !w.door).map((w) => ({ x: w.x + w.side * 0.02, z: car.zf - (w.u0 + w.u1) / 2,
      len: w.u1 - w.u0, s: w.s, t: w.t, ry: w.side > 0 ? -Math.PI / 2 : Math.PI / 2, hx: w.x - w.side * 0.006 }));
    if (car.k === 18) list.push({ x: CX, z: car.zf - LEN - 0.02, len: 2.2, s: 0.78, t: 1.95, ry: 0, hz: car.zf - LEN + 0.006 });
    if (!list.length) continue;
    const bm = new THREE.InstancedMesh(blindGeo, RM.mBlind, list.length), pm = new THREE.InstancedMesh(pullGeo, RM.mBrass, list.length);
    bm.castShadow = true; bm.receiveShadow = true; bm.frustumCulled = pm.frustumCulled = false; G[car.k].add(bm, pm);
    list.forEach((w, i) => {
      const b = { ...w, car: car.k, k: 0, down: false, i, bm, pm, dirty: true };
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
      const hw = new THREE.Mesh(new THREE.PlaneGeometry(len, w.t - w.s), hitMat);
      hw.position.set(w.x - w.side * 0.006, (w.s + w.t) / 2, z); hw.rotation.y = ry; G[car.k].add(hw);
      act(hw, () => (d.open ? 'put the window up' : 'let the window down'), () => { d.open = !d.open; fx.play('window'); }, 2.2);
      const hd = new THREE.Mesh(new THREE.PlaneGeometry(len + 0.2, w.s - 0.1), hitMat);
      hd.position.set(w.x - w.side * 0.006, (w.s + 0.1) / 2, z); hd.rotation.y = ry; G[car.k].add(hd);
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

  function update(dt, speed) {
    const P = A.P;
    for (const b of blinds) {
      const want = b.down ? 1 : 0; if (b.k !== want) { b.k += Math.sign(want - b.k) * Math.min(Math.abs(want - b.k), dt * 1.6); placeBlind(b); }
    }
    let draught = 0;
    for (const d of drafts) {
      const want = d.open ? 1 : 0;
      if (d.k !== want) {
        d.k += Math.sign(want - d.k) * Math.min(Math.abs(want - d.k), dt * 1.2); const y = d.y0 - soft(d.k) * d.drop;
        d.glass.position.y = y; d.drops.position.y = y;
      }
      if (d.k > 0 && G[d.car].visible) { const dd = Math.hypot(P.x - d.x, P.z - d.z); draught += d.k / (1 + dd * dd * 0.6); } }
    fx.loop('draught', Math.min(0.32, draught * 0.22 * Math.min(1, speed / 30)), 520, 0.4);
  }
  return { blinds, drafts, update };
}
