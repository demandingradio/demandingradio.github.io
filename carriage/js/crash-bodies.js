// Carriage: everybody in your car, when the train crashes: how they turn and brace as the brake comes on, how they're thrown, and how
// they lie after. Nobody is hurt to look at: they're still, their eyes shut, most with their faces turned away.
// The two children, and Ana's baby, are never shown once it has happened; nor are the cats (crash.js).
import * as THREE from '../vendor/three.module.js';
import { carAt, carFront, LEN, XC, XW } from './train-measure.js';
import { clamp } from './util.js';

const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1], h = Math.PI / 2, UP = new THREE.Vector3(0, 1, 0);
const CHILDREN = new Set(['nico', 'jules']);
// how a body lies: each bone turned from its rest, in order (people.js, pose)
const LIMP = {
  back: [['Spine1', Z, 5], ['Neck', Y, 20], ['Head', Y, 30], ['Head', X, -6], ['L_UpperArm', Z, -12], ['L_UpperArm', X, 8], ['L_Forearm', Z, 14], ['L_Forearm', X, 4], ['R_UpperArm', Z, 34], ['R_UpperArm', X, 4], ['R_Forearm', Z, 62], ['R_Forearm', X, -8],
    ['L_Thigh', Z, 14], ['L_Thigh', Y, 38], ['L_Thigh', X, -10], ['L_Calf', X, 24], ['R_Thigh', Z, -6], ['R_Thigh', Y, -22], ['R_Thigh', X, -2], ['R_Calf', X, 4], ['L_Foot', X, 25], ['R_Foot', X, 25]],
  side: [['Spine', X, 8], ['Spine1', X, 10], ['Neck', X, 12], ['Head', X, 8], ['Neck', Z, -10], ['Head', Z, -12], ['L_UpperArm', Y, -104], ['L_UpperArm', X, 20], ['L_Forearm', Y, -12], ['R_UpperArm', Z, 56], ['R_UpperArm', X, -38], ['R_Forearm', X, -40], ['R_Forearm', Z, 22],
    ['L_Thigh', X, -22], ['L_Calf', X, 38], ['R_Thigh', X, -52], ['R_Thigh', Z, 14], ['R_Calf', X, 66], ['L_Foot', X, 20], ['R_Foot', X, 20]],
  face: [['Neck', Y, 32], ['Head', Y, 42], ['Head', X, -8], ['L_UpperArm', Z, 30], ['L_UpperArm', Y, -30], ['L_Forearm', Z, 50], ['R_UpperArm', Z, 26], ['R_UpperArm', X, 14], ['R_Forearm', X, 6],
    ['L_Thigh', Z, 16], ['L_Thigh', Y, 34], ['L_Thigh', X, -8], ['L_Calf', X, 4], ['R_Thigh', Z, -5], ['R_Thigh', X, -6], ['R_Thigh', Y, -12], ['R_Calf', X, 3], ['L_Foot', X, 45], ['R_Foot', X, 45]],
};
const LAID = { back: [-h, Math.PI, 0], side: [0, -h, -h], face: [h, 0, 0] };
const _v = new THREE.Vector3(), _e = new THREE.Euler(), _q = new THREE.Quaternion(), _p = new THREE.Quaternion(), _a = new THREE.Vector3();

const still = (p) => { p.lookAt.target = null; p.lookAt.k = 0; Object.assign(p.face, { sleep: 1, talking: false, talkK: 0, smile: 0, smileK: 0, frown: 0, frownK: 0, raise: 0, raiseK: 0, blink: 0, nextBlink: 1e9 }); };
const shown = (p) => { p.moved = true; p.placed = false; p.away = false; p.group.visible = true; p.mesh.frustumCulled = false; };
// x, z: where their middle goes; yaw: which way their head lies; their lowest point rests on floorY
function limp(p, kind, x, z, yaw, floorY = 0) {
  const G = p.group, s = G.scale.clone(); if (p.loosen) p.loosen();
  p.mixer.stopAllAction(); p.current = null; p.owed = 0; G.position.set(0, 0, 0); G.quaternion.identity(); G.scale.set(1, 1, 1); p.matrices(true);
  p.pose(LIMP[kind]); G.scale.copy(s); still(p); p.update(0);
  G.quaternion.setFromEuler(_e.set(...LAID[kind], 'YXZ')).premultiply(_q.setFromAxisAngle(UP, yaw)); p.matrices(true);
  let lo = 1e9, l = 1e9, r = -1e9; for (let i = 0, n = p.geo.attributes.position.count; i < n; i += 2) { p.mesh.getVertexPosition(i, _v).applyMatrix4(p.mesh.matrixWorld); lo = Math.min(lo, _v.y); l = Math.min(l, _v.x); r = Math.max(r, _v.x); }
  _v.setFromMatrixPosition(p.bones.Pelvis.matrixWorld); x += Math.max(0, XC + 0.03 - (l + x - _v.x)) - Math.max(0, r + x - _v.x - XW + 0.03); G.position.set(x - _v.x, floorY - lo, z - _v.z); shown(p);
}
// where they were sitting, folded over
function slump(q, r) {
  const p = q.p; p.group.position.copy(q.p0); p.group.quaternion.setFromAxisAngle(UP, q.me.yaw); if (p.loosen) p.loosen(); still(p); p.update(0); p.matrices(true);
  const turn = (name, axis, deg) => { const b = p.bones[name]; if (!b) return; b.parent.getWorldQuaternion(_p); _q.setFromAxisAngle(axis, deg * Math.PI / 180); b.quaternion.premultiply(_q.multiply(_p)).premultiply(_p.invert()); p.matrices(true); };
  const side = _a.set(1, 0, 0).applyQuaternion(p.group.quaternion).clone(), fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(p.group.quaternion), over = 30 + r * 16, lean = (r - 0.5) * 26;
  for (const b of ['Spine', 'Spine1', 'Spine2']) { turn(b, side, over * 0.55); turn(b, fwd, lean * 0.5); }
  turn('Neck', side, 24); turn('Head', side, 20); turn('Head', UP, (r - 0.5) * 50);
  // and their arms hang
  for (const s of ['L_', 'R_']) for (const [a, b] of [['UpperArm', 'Forearm'], ['Forearm', 'Hand']]) {
    const A = p.bones[s + a], B = p.bones[s + b]; if (!A || !B) continue;
    const d = new THREE.Vector3().setFromMatrixPosition(B.matrixWorld).sub(_v.setFromMatrixPosition(A.matrixWorld)).normalize(); A.parent.getWorldQuaternion(_p); _q.setFromUnitVectors(d, new THREE.Vector3(0, -1, 0)); A.quaternion.premultiply(_q.multiply(_p)).premultiply(_p.invert()); p.matrices(true);
  }
  shown(p);
}

// spot(x, z, r): somewhere free to lie, near there; far enough from everything in `taken`
export function makeBodies({ C, K, scene }) {
  const { cast, wife } = C, floor = [];
  const here = () => [...(cast ? cast.cast.filter((c) => c.me.row).map((c) => ({ id: c.id, p: c.person, me: c.me, close: c.mem.close })) : []), ...(wife ? [{ id: 'june', p: wife.person, me: wife.me, close: 200 }] : [])].filter((q) => carAt(q.me.z) === K);
  const inside = here(); let kit = null; const seated = (q) => q.me.pose === 'seat' || q.me.mode === 'sit', lying = (q) => q.me.pose === 'lie' || q.me.mode === 'lie';
  for (const q of inside) { { const y = q.me.yaw, a = y + clamp(Math.atan2(Math.sin(-y), Math.cos(-y)), -1.6, 1.6); q.gaze = new THREE.Vector3(q.me.x + Math.sin(a) * 30, 1.45, q.me.z + Math.cos(a) * 30); } q.late = Math.random() * 0.9; q.r = Math.random(); q.asleep = q.p.face.sleep > 0.5; q.p0 = q.p.group.position.clone(); q.q0 = q.p.group.quaternion.clone(); }
  const held = () => scene.children.filter((o) => o.userData.side && o.isGroup !== undefined && !o.isLight && !o.isMesh || o.userData.how === 'cradle');
  return {
    inside, children: CHILDREN,
    // a late one coming aboard, or anybody elsewhere, mustn't show
    elsewhere() { if (cast) for (const c of cast.cast) if (!inside.some((q) => q.p === c.person)) c.person.group.visible = false; if (wife && !inside.some((q) => q.id === 'june')) wife.person.group.visible = false; },
    // the brake's on. t: seconds since; jerk: how hard the floor's being pulled from under them just now
    alive(dt, t, jerk) {
      for (const q of inside) {
        const p = q.p; if (!p.group.visible) continue; if (p.loosen) p.loosen();
        if (t > q.late) { if (lying(q)) p.lookAt.target = null; else { p.lookAt.target = q.gaze; p.lookAt.weight = 1; } if (q.asleep) p.face.sleep = Math.max(0, p.face.sleep - dt * 3); p.face.raise = 1; p.face.frown = 0.5; p.face.talking = false;
          if (!q.turned && !lying(q)) { q.turned = true; const name = seated(q) ? 'sit_chair_idle_look_around' : 'idle_look_around_01'; if (p.clipInfo(name)) p.play(name, { fade: 0.3, speed: 1.5 }); } }
        q.lean = (q.lean || 0) + ((jerk * (seated(q) || lying(q) ? 0.05 : 0.13)) - (q.lean || 0)) * Math.min(1, dt * 9);
        if (lying(q)) p.group.quaternion.copy(q.q0); else p.group.quaternion.setFromAxisAngle(UP, q.me.yaw).premultiply(_q.setFromAxisAngle(_a.set(1, 0, 0), q.lean)); p.update(dt);
      }
    },
    throwAll() { for (const o of held()) o.visible = false; for (const q of inside) { if (CHILDREN.has(q.id)) q.p.group.visible = false; const G = q.p.group; q.p.lookAt.k = 0; q.v = new THREE.Vector3(-1.5 + Math.random(), 1 + Math.random() * 1.6, 2.4 + Math.random() * 3.4); q.w = new THREE.Vector3(1 + Math.random() * 3, Math.random() - 0.5, Math.random() * 2 - 1); q.at0 = G.position.clone(); } },
    // for the second or so that you see anything. g: which way is down, in the car
    fly(dt, g) { for (const q of inside) { const G = q.p.group; if (!G.visible || q.me.pose === 'lie') continue; q.v.addScaledVector(g, dt); G.position.addScaledVector(q.v, dt); G.position.x = clamp(G.position.x, -2.0, 1.05); G.position.y = clamp(G.position.y, 0, 1.0); G.quaternion.premultiply(_q.setFromAxisAngle(_a.copy(q.w).normalize(), q.w.length() * dt)); q.p.moved = true; } },
    gone() { for (const q of inside) q.p.group.visible = false; },
    // how they lie when you wake. me: where you are, and which way you're looking; free(x, z, r): could somebody lie there?
    settle(me, free, inLine, clear) {
      const taken = [[me.x, me.z, 1.15]], ok = (x, z) => free(x, z, 0.3) && free(x, z - 0.45, 0.22) && free(x, z + 0.45, 0.22) && taken.every(([a, b, r]) => Math.hypot((a - x) * 1.6, b - z) > r);
      const list = inside.filter((q) => !CHILDREN.has(q.id)).sort((a, b) => b.close - a.close), z1 = carFront(K) - 1.3, z0 = carFront(K) - LEN + 1.3;
      const down = (q, x, z, near) => { const kinds = ['side', 'face', 'side', 'back'], away = z > me.z ? 1 : -1; limp(q.p, near ? 'side' : kinds[Math.floor(q.r * 4)], x, z, (away > 0 ? 0 : Math.PI) + (near ? Math.PI + 0.3 : (q.r - 0.5) * 0.5)); taken.push([x, z, 1.75]); floor.push(q); };
      let first = true, plain = false;
      for (const q of list) {
        if (lying(q)) { still(q.p); if (q.p.loosen) q.p.loosen(); q.p.group.position.copy(q.p0); q.p.group.quaternion.copy(q.q0); q.p.update(0); shown(q.p); floor.push(q); continue; }
        // the one you were closest to is the one you see
        if (first && Math.abs(q.me.z - me.z) < 6) { first = false; let set = false; for (const near of [1.7, 1.3]) for (let i = 0; i < 32 && !set; i++) { const w = me.yaw + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.PI / 16; for (let d = near; d < 4.6 && !set; d += 0.15) for (const o of [0, 0.2, -0.2, 0.4, -0.4]) { const x = me.x - Math.sin(w) * d + Math.cos(w) * o, z = me.z - Math.cos(w) * d - Math.sin(w) * o; if (ok(x, z) && inLine(x, z)) { down(q, x, z, true); me.yaw = w; set = plain = true; break; } } } if (set) continue; }
        if (seated(q) && q.r < 0.55) { slump(q, q.r); continue; }
        let best = null; for (let i = 0; i < (seated(q) ? 14 : 90) && !best; i++) { const d = 0.2 + i * 0.05, w = i * 2.4, x = clamp(q.me.x + Math.cos(w) * d, -2.0, 1.05), z = clamp(q.me.z + Math.sin(w) * d, z0, z1); if (ok(x, z)) best = [x, z]; }
        if (best) down(q, ...best); else if (seated(q)) slump(q, q.r); else q.p.group.visible = false;
      }
      // nobody could be laid in front of you: then it's towards the nearest you can see that you're looking
      if (!plain) { const at = list.filter((q) => q.p.group.visible).map((q) => { q.p.matrices(true); const h = new THREE.Vector3().setFromMatrixPosition(q.p.bones.Head.matrixWorld); return { h, d: Math.hypot(h.x - me.x, h.z - me.z) }; }).filter((q) => q.d > 0.6 && q.d < 6 && clear(q.h.x, q.h.y + 0.12, q.h.z)).sort((a, b) => a.d - b.d)[0]; if (at) me.yaw = Math.atan2(me.x - at.h.x, me.z - at.h.z); }
      return floor.length;
    },
  };
}
