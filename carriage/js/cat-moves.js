// Carriage: how a cat holds itself and moves. A pose is a list of numbers (how high the hips are, how the back bends, where each
// paw is); moving from one pose to another is each number easing across. The spine is laid out from the hips forwards, then every
// leg is bent so that its paw is where it should be. Walking puts the paws down one after another and leaves them there.
import * as THREE from '../vendor/three.module.js';
import { clamp, damp, lerp, soft } from './util.js';

const V = (a) => new THREE.Vector3(...a), SPINE = ['hips', 'spine1', 'spine2', 'chest', 'neck', 'head'],
  LEGS = [['arm', 'fore', 'hand', 'toe', 1], ['thigh', 'shin', 'foot', 'htoe', -1]];
// hx hy hz: where the hips are. yaw pitch roll: which way they face (pitch: + is nose down). p: how much further each next piece of
// the back pitches (spine1, spine2, chest, neck, head); y: the same, sideways; r: roll. FL FR HL HR: the paws [x, y, z, tilt].
// tail: [up, sideways, and how much each piece adds of both]. lids: 0 wide, 1 shut. ears: + forward, - flat back
const STAND = { h: [0, 0.205, -0.115], o: [0, 0, 0], p: [0, 0, 0, -0.10, 0.12], y: [0, 0, 0, 0, 0], r: [0, 0, 0, 0, 0], FL: [0.030, 0.012, 0.108, 0],
  FR: [-0.030, 0.012, 0.108, 0], HL: [0.034, 0.012, -0.145, 0], HR: [-0.034, 0.012, -0.145, 0], tail: [-0.75, 0, 0.13, 0.03], lids: 0.44, ears: 0 };
const POSES = {
  stand: STAND,
  walk: { ...STAND, h: [0, 0.200, -0.115], p: [0, 0.02, 0, 0.12, -0.02], tail: [-0.35, 0, 0.10, 0], lids: 0.34, ears: 0.15 },
  sit: { h: [0, 0.080, -0.070], o: [0, -0.84, 0], p: [0.0, -0.02, 0.0, 0.20, 0.62], y: [0, 0, 0, 0, 0], r: [0, 0, 0, 0, 0], FL: [0.020, 0.012, 0.074, 0],
    FR: [-0.020, 0.012, 0.074, 0], HL: [0.052, 0.012, 0.000, -1.30], HR: [-0.052, 0.012, 0.000, -1.30], tail: [0.74, 0.5, 0.02, 0.36], lids: 0.5, ears: 0 },
  loaf: { h: [0, 0.074, -0.100], o: [0, -0.06, 0], p: [-0.05, -0.02, 0.03, -0.55, 0.60], y: [0, 0, 0, 0, 0], r: [0, 0, 0, 0, 0], FL: [0.022, 0.012, 0.172, 0],
    FR: [-0.022, 0.012, 0.166, 0], HL: [0.052, 0.012, -0.070, -1.35], HR: [-0.052, 0.012, -0.070, -1.35], tail: [0.02, 0.55, 0.0, 0.34], lids: 0.66,
    ears: -0.1 },
  curl: { h: [0.055, 0.054, -0.075], o: [0.55, 0, 0.36], p: [0, 0, 0.02, 0.10, 0.22], y: [-0.50, -0.55, -0.55, -0.62, -0.42], r: [0, 0, 0, 0.1, 0.25],
    FL: [-0.010, 0.028, 0.030, -1.2], FR: [-0.045, 0.014, 0.022, -1.2], HL: [-0.030, 0.026, -0.005, -1.3], HR: [-0.050, 0.012, -0.030, -1.3],
    tail: [-0.05, 0.75, 0.0, 0.36], lids: 1, ears: -0.15 },
  side: { h: [0, 0.052, -0.100], o: [0, 0, 1.38], p: [0, 0, 0, 0, 0], y: [0.08, 0.06, 0.06, 0.05, 0.1], r: [0, -0.05, -0.05, -0.1, -0.35],
    FL: [-0.105, 0.075, 0.115, -0.7], FR: [-0.120, 0.014, 0.085, -0.8], HL: [-0.105, 0.070, -0.125, -0.5], HR: [-0.115, 0.014, -0.090, -0.6],
    tail: [0, 0.1, 0.0, 0.09], lids: 1, ears: -0.1 },
  stretch: { h: [0, 0.205, -0.115], o: [0, 0.42, 0], p: [0.12, 0.10, -0.10, -0.52, -0.02], y: [0, 0, 0, 0, 0], r: [0, 0, 0, 0, 0],
    FL: [0.032, 0.012, 0.215, 0], FR: [-0.032, 0.012, 0.215, 0], HL: [0.034, 0.012, -0.150, 0], HR: [-0.034, 0.012, -0.150, 0], tail: [0.75, 0, 0.12, 0],
    lids: 0.9, ears: -0.35 },
  crouch: { h: [0, 0.120, -0.105], o: [0, -0.16, 0], p: [0.05, 0, 0.05, -0.32, 0.10], y: [0, 0, 0, 0, 0], r: [0, 0, 0, 0, 0], FL: [0.028, 0.012, 0.100, 0],
    FR: [-0.028, 0.012, 0.100, 0], HL: [0.040, 0.012, -0.090, -0.75], HR: [-0.040, 0.012, -0.090, -0.75], tail: [-0.05, 0, 0.03, 0.02], lids: 0.12, ears: 0.3 },
  leap: { h: [0, 0.190, -0.130], o: [0, -0.10, 0], p: [0.0, 0.0, 0.0, -0.05, 0.10], y: [0, 0, 0, 0, 0], r: [0, 0, 0, 0, 0], FL: [0.028, 0.105, 0.185, -0.9],
    FR: [-0.028, 0.105, 0.175, -0.9], HL: [0.032, 0.050, -0.255, 0.95], HR: [-0.032, 0.050, -0.245, 0.95], tail: [0.05, 0, 0.05, 0], lids: 0.1, ears: 0.1 },
};
// washing: sitting, one paw up at the mouth
POSES.wash = { ...POSES.sit, p: [0.02, 0.05, 0.08, 0.62, 0.95], FR: [-0.012, 0.132, 0.112, 0.55], lids: 1, ears: -0.15 };
// the ragdoll is stout, and holds itself otherwise: low and round, its head down in its ruff, paws together
const STOUT = {
  stand: { ...STAND, p: [0, 0, 0, 0.0, 0.02], tail: [-0.62, 0, 0.13, 0.03], lids: 0.40 },
  sit: { ...POSES.sit, h: [0, 0.078, -0.070], o: [0, -0.46, 0], p: [-0.02, -0.02, 0.02, 0.10, 0.36], FL: [0.018, 0.012, 0.098, 0],
    FR: [-0.018, 0.012, 0.098, 0], HL: [0.050, 0.012, -0.004, -1.30], HR: [-0.050, 0.012, -0.004, -1.30], lids: 0.42 },
  loaf: { ...POSES.loaf, h: [0, 0.092, -0.085], o: [0, 0.02, 0], p: [0.03, 0.03, 0.02, -0.32, 0.27], FL: [0.021, 0.012, 0.150, 0],
    FR: [-0.021, 0.012, 0.150, 0], lids: 0.46 },
  curl: { ...POSES.curl, h: [0.055, 0.066, -0.075], o: [0.55, 0, 0.14] },
  // (chin down on the floor, one arm flung out)
  side: { ...POSES.loaf, h: [0.01, 0.088, -0.085], o: [0.10, 0.05, 0.16], p: [0.05, 0.06, 0.06, 0.10, 0.02], y: [-0.06, -0.06, -0.06, -0.10, -0.14],
    r: [0, 0, 0, 0.10, 0.26], FL: [0.040, 0.014, 0.225, 0], FR: [-0.026, 0.012, 0.120, 0], lids: 1, ears: -0.1 },
};
STOUT.wash = { ...STOUT.sit, p: [0.02, 0.06, 0.12, 0.70, 0.85], FR: [-0.012, 0.128, 0.104, 0.55], lids: 1, ears: -0.15 };
// the grey and white one is stout too, but sits up straight, paws together, head high
const TOM = {
  ...STOUT, stand: { ...STOUT.stand, p: [0, 0, 0, -0.12, 0.14] },
  sit: { ...STOUT.sit, h: [0, 0.076, -0.066], o: [0, -0.56, 0], p: [-0.03, 0.0, 0.06, 0.12, 0.40], FL: [0.017, 0.012, 0.088, 0], FR: [-0.017, 0.012, 0.088, 0],
    lids: 0.44 },
};
TOM.wash = { ...TOM.sit, p: [0.02, 0.06, 0.12, 0.62, 0.72], FR: [-0.012, 0.142, 0.122, 0.55], lids: 1, ears: -0.15 };
// the ginger one is tubby, and sits up straight over its stomach
const RED = {
  sit: { ...POSES.sit, h: [0, 0.078, -0.070], o: [0, -0.54, 0], p: [-0.03, 0.0, 0.05, 0.12, 0.40], FL: [0.021, 0.012, 0.092, 0], FR: [-0.021, 0.012, 0.092, 0],
    HL: [0.050, 0.012, -0.004, -1.30], HR: [-0.050, 0.012, -0.004, -1.30] },
};
RED.wash = { ...RED.sit, p: [0.02, 0.06, 0.12, 0.62, 0.78], FR: [-0.012, 0.138, 0.118, 0.55], lids: 1, ears: -0.15 };
const flat = (P) => [...P.h, ...P.o, ...P.p, ...P.y, ...P.r, ...P.FL, ...P.FR, ...P.HL, ...P.HR, ...P.tail, P.lids, P.ears], H = 0, O = 3, PP = 6, YY = 11,
  RR = 16, F = 21, T = 37, LID = 41, EAR = 42;
for (const S of [POSES, STOUT, TOM, RED]) for (const k in S) if (!Array.isArray(S[k])) S[k] = flat(S[k]);
export const HEIGHT = { stand: 0.3, sit: 0.36, loaf: 0.17, curl: 0.12, side: 0.13 };

export function makeMoves(cat) {
  const own = cat.h.stance ? { ...POSES, ...({ tom: TOM, red: RED }[cat.h.hold] || STOUT) } : POSES,
    J = Object.fromEntries(Object.entries(cat.h.joints).map(([k, v]) => [k, V(v)])), B = cat.bones, up = cat.h.up, now = [...own.stand],
    E = new THREE.Euler(0, 0, 0, 'YXZ');
  const at = {}, q = {}; for (const b of cat.h.bones) { at[b] = new THREE.Vector3(); q[b] = new THREE.Quaternion(); }
  const v = new THREE.Vector3(), w = new THREE.Vector3(), d = new THREE.Vector3(), pole = new THREE.Vector3(), knee = new THREE.Vector3(),
    ank = new THREE.Vector3(), root = new THREE.Vector3(), foot = new THREE.Quaternion(), X = new THREE.Vector3(), Y = new THREE.Vector3(),
    Z = new THREE.Vector3(), M = new THREE.Matrix4(), K = new THREE.Quaternion();
  // the turn that takes a bone from the way it was made to a new direction. `side` points out of the plane the leg bends in (steady
  // however far the knee folds)
  const frame = (out, dir, side) => {
    Z.copy(dir).normalize();
    X.copy(side).addScaledVector(Z, -side.dot(Z)).normalize();
    Y.crossVectors(Z, X);
    return out.setFromRotationMatrix(M.makeBasis(X, Y, Z));
  };
  const rest = {};
  for (const s of ['L', 'R']) for (const [a, b, c, t, bend] of LEGS) {
    const A = J[a + s], Bn = J[b + s], C = J[c + s], D = J[t + s], pl = new THREE.Vector3(0, 0, -bend).cross(v.subVectors(C, A)).normalize();
    rest[a + s] = { l1: A.distanceTo(Bn), l2: Bn.distanceTo(C), up: frame(new THREE.Quaternion(), v.subVectors(Bn, A), pl).invert(),
      low: frame(new THREE.Quaternion(), v.subVectors(C, Bn), pl).invert(), sole: new THREE.Vector3().subVectors(C, D),
      from: new THREE.Vector3().subVectors(A, J[bend > 0
      ? 'chest' : 'hips']) };
  }
  const m = { pose: 'stand', speed: 0, turn: 0, look: { yaw: 0, pitch: 0 }, press: 0, rate: 5, phase: 0, t: Math.random() * 99, blinkAt: 2, blink: 0, flick: 0,
    lash: 1, jerk() {
    now.splice(0, now.length, ...own[m.pose]);
  } };
  const face = { yaw: 0, pitch: 0, press: 0 };
  // where a paw is in a stride: ph 0..1, down for `duty` of it. gives [forward, up, tilt]
  const step = (ph, duty, long, high) => {
    ph -= Math.floor(ph);
    if (ph < duty) { const k = ph / duty; return [long * (0.5 - k), 0, k > 0.82 ? (k - 0.82) / 0.18 * 0.55 : 0]; }
    const k = (ph - duty) / (1 - duty), e = soft(k);
    return [long * (e - 0.5), Math.sin(k * Math.PI) * high, lerp(0.55, -0.12, e) + Math.sin(k * Math.PI) * 0.55];
  };

  m.update = (dt) => {
    m.t += dt; const P = own[m.pose], t = m.t, walking = m.pose === 'walk', asleep = m.pose === 'curl';
    for (let i = 0; i < now.length; i++) now[i] = damp(now[i], P[i], i === LID ? 4 : m.rate, dt);
    const n = now, breath = Math.sin(t * (asleep ? 1.7 : 2.6)) * (asleep ? 0.0022 : 0.0012);
    // ---------- walking ----------
    const run = clamp((m.speed - 0.85) / 0.4, 0, 1), beat = clamp(1.15 + m.speed * 1.25, 1.2, 3.2), duty = lerp(0.64, 0.5, run), long = m.speed * duty / beat,
      wk = damp(m.wk || 0, walking ? 1 : 0, walking ? 9 : 7, dt);
    m.wk = wk;
    if (walking) m.phase += dt * beat;
    // (FL FR HL HR)
    const ph = m.phase * Math.PI * 2, order = [lerp(0.25, 0.5, run), lerp(0.75, 0, run), 0, 0.5], bob = Math.sin(ph * 2 + 0.6) * 0.0032 * wk,
      slink = Math.sin(ph) * 0.045 * wk;
    // ---------- the back ----------
    face.yaw = damp(face.yaw, m.look.yaw, 5, dt); face.pitch = damp(face.pitch, m.look.pitch, 5, dt); face.press = damp(face.press, m.press, 4, dt);
    const wash = m.pose === 'wash' ? Math.sin(t * 9) : 0; let yaw = n[O] + slink, pitch = n[O + 1], roll = n[O + 2] + Math.sin(ph) * 0.03 * wk;
    at.hips.set(n[H], n[H + 1] + up * clamp((n[H + 1] - 0.08) / 0.12, 0, 1) + bob + breath, n[H + 2]);
    for (let i = 0; i < SPINE.length; i++) {
      const b = SPINE[i]; if (i) {
        at[b].subVectors(J[b], J[SPINE[i - 1]]).applyQuaternion(q[SPINE[i - 1]]).add(at[SPINE[i - 1]]);
        pitch += n[PP + i - 1]; yaw += n[YY + i - 1] - slink * 0.45 + (i > 1 ? m.turn * 0.16 : 0); roll += n[RR + i - 1] - (i < 4 ? Math.sin(ph) * 0.015 * wk : 0);
        if (i === 4) { yaw += face.yaw * 0.4; pitch += face.pitch * 0.35 - face.press * 0.12; }
        if (i === 5) { yaw += face.yaw * 0.6; pitch += face.pitch * 0.65 + wash * 0.10 - face.press * 0.22; roll += face.press * 0.16 * Math.sin(t * 1.3); }
      }
      q[b].setFromEuler(E.set(pitch, yaw, roll, 'YXZ'));
      if (b === 'chest') at.chest.y += breath;
    }
    // ---------- legs ----------
    for (let L = 0; L < 4; L++) {
      const hind = L > 1, s = L % 2 ? 'R' : 'L', sx = L % 2 ? -1 : 1, [a, b, c, tt] = LEGS[hind ? 1 : 0], R = rest[a + s], body = hind ? 'hips' : 'chest', i = F + L * 4;
      const [fz, fy, ft] = step(m.phase + order[L], duty, long, 0.026 + 0.02 * run), narrow = lerp(1, 0.62, wk);
      v.set(n[i] * narrow * (cat.h.stance || 1), n[i + 1] + J[tt + s].y - 0.012 + fy * wk + (L === 1 && wash ? wash * 0.004 : 0), n[i + 2] + fz * wk);
      foot.setFromEuler(E.set(n[i + 3] + ft * wk, hind && n[H + 1] < 0.12 ? sx * 0.25 : 0, 0, 'YXZ'));
      root.copy(R.from).applyQuaternion(q[body]).add(at[body]); ank.copy(R.sole).applyQuaternion(foot).add(v);
      d.subVectors(ank, root);
      let l = d.length();
      const far = (R.l1 + R.l2) * 0.995;
      if (l > far) { ank.copy(root).addScaledVector(d, far / l); d.subVectors(ank, root); l = far; v.copy(R.sole).applyQuaternion(foot).negate().add(ank); }
      l = Math.max(l, Math.abs(R.l1 - R.l2) + 0.002);
      // elbows bend backwards; knees forwards, and out when it's folded up
      if (hind) pole.set(sx * clamp((0.15 - n[H + 1]) * 5, 0, 0.55), 0.25 - clamp((0.15 - n[H + 1]) * 5, 0, 0.4), 1);
      else pole.set(sx * clamp((0.15 - at.chest.y) * 3, 0, 0.3), 0, -1);
      pole.applyAxisAngle(w.set(0, 1, 0), n[O]);
      if (Math.abs(n[O + 2]) > 0.3) { w.set(0, 0, hind ? 1 : -1).applyQuaternion(q[body]); pole.lerp(w, clamp(Math.abs(n[O + 2]) * 1.4, 0, 1)); }
      d.normalize();
      w.copy(pole).addScaledVector(d, -pole.dot(d)).normalize();
      const ca = clamp((R.l1 * R.l1 + l * l - R.l2 * R.l2) / (2 * R.l1 * l), -1, 1), sa = Math.sqrt(1 - ca * ca);
      knee.copy(root).addScaledVector(d, R.l1 * ca).addScaledVector(w, R.l1 * sa);
      at[a + s].copy(root); at[b + s].copy(knee); at[c + s].copy(ank); at[tt + s].copy(v); pole.copy(w).cross(d).normalize();
      q[tt + s].setFromEuler(E.set(clamp(n[i + 3], -0.15, 0.9) + ft * wk * 1.2, hind && n[H + 1] < 0.12 ? sx * 0.25 : 0, 0, 'YXZ'));
      frame(q[a + s], v.subVectors(knee, root), pole).multiply(R.up); frame(q[b + s], v.subVectors(ank, knee), pole).multiply(R.low); q[c + s].copy(foot);
    }
    // ---------- tail ----------
    let tp = n[O + 1] + n[T], ty = n[O] + n[T + 1]; const lie = n[H + 1] < 0.12 ? 1 : 0, tl = 0.034; const sway = Math.sin(t * 1.1) * 0.05 + Math.sin(ph) * 0.06 * wk;
    for (let i = 0; i < 8; i++) {
      const b = 'tail' + i, tip = i / 7;
      if (i === 0) at[b].subVectors(J.tail0, J.hips).applyQuaternion(q.hips).add(at.hips);
      else at[b].subVectors(J[b], J['tail' + (i - 1)]).applyQuaternion(q['tail' + (i - 1)]).add(at['tail' + (i - 1)]);
      // (nothing goes through the floor: near it, the tail lies along it)
      let pt = tp;
      if (at[b].y < 0.016 + 0.035 * lie && pt < 0) pt = clamp((0.012 - at[b].y) * 12, -0.4, 0.5);
      else if (at[b].y + Math.sin(pt) * tl < 0.012) pt = Math.asin(clamp((0.012 - at[b].y) / tl, -1, 0.6));
      q[b].setFromEuler(E.set(pt, ty, 0, 'YXZ')); tp += n[T + 2]; ty += n[T + 3] + (sway * tip + Math.sin(t * 2.3 - i * 0.7) * 0.05 * tip * m.lash) * (asleep ? 0.1 : 1);
    }
    // ---------- ears, eyes ----------
    if (Math.random() < dt * (asleep ? 0.06 : 0.16)) m.flick = Math.random() < 0.5 ? 1 : -1; m.flick = damp(m.flick, 0, 9, dt);
    for (const s of [1, -1]) {
      const b = s > 0 ? 'earL' : 'earR';
      at[b].subVectors(J[b], J.head).applyQuaternion(q.head).add(at.head);
      const f = m.flick * s > 0 ? Math.abs(m.flick) : 0, e = n[EAR] - face.press * 0.35;
      K.setFromEuler(E.set(e > 0 ? e * 0.25 : e * 0.7, s * (-e * 0.45 + f * 0.5), s * (e < 0 ? e * 0.5 : 0), 'YXZ'));
      q[b].copy(q.head).multiply(K);
    }
    if ((m.blinkAt -= dt) < 0) { m.blinkAt = 2 + Math.random() * 6; m.blink = 1; }
    m.blink = Math.max(0, m.blink - dt * 5);
    cat.lidsTo(clamp(Math.max(n[LID] + face.press * 0.5, Math.sin(m.blink * Math.PI)), 0, 1));
    for (const b of cat.list) { b.position.copy(at[b.name]); b.quaternion.copy(q[b.name]); }
    if (cat.ground) cat.ground();
  };
  return m;
}
