// Carriage: arms that reach and legs that pedal. A clip moves the whole body; these then bend one limb (two
// bones and a hand or a foot) so its end lands on a point: a piano key, a pedal, the edge of a book. letGo puts
// the limbs back as the clip left them, before its next frame (the mixer only rewrites what it moves).
import * as THREE from '../vendor/three.module.js';

const V = () => new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
const root = V(), mid = V(), end = V(), dir = V(), pole = V(), bend = V(), _a = V(), _b = V(), _q = new THREE.Quaternion(), _qp = new THREE.Quaternion();
const goal = V(), from = V(), to = V(), down = V(), knee = V(), palm = V(), wide = V(), facing = V(), _at = V(), _size = V(), _back = new THREE.Quaternion();
export const at = (bone, v = V()) => v.setFromMatrixPosition(bone.matrixWorld);       // where a bone is, in the world

const kept = new WeakMap();             // person: { n: how many are kept now, list: [[bone, how the clip had it], ...] } (the list is used again and again)
function keep(p, bones) {
  let k = kept.get(p); if (!k) kept.set(p, k = { n: 0, list: [] });
  for (const b of bones) { const e = k.list[k.n] || (k.list[k.n] = [null, new THREE.Quaternion()]); e[0] = b; e[1].copy(b.quaternion); k.n++; }
}
export function letGo(p) { const k = kept.get(p); if (k) while (k.n > 0) { const e = k.list[--k.n]; e[0].quaternion.copy(e[1]); } }
// a person's arms and legs: { L: [upper arm, forearm, hand], ... }
const limbs = new WeakMap();
function limbsOf(p) {
  let l = limbs.get(p); if (l) return l;
  const B = p.bones, two = (...n) => ({ L: n.map((x) => B['L_' + x]), R: n.map((x) => B['R_' + x]) });
  limbs.set(p, l = { arm: two('UpperArm', 'Forearm', 'Hand'), leg: two('Thigh', 'Calf', 'Foot'), roomy: ROOMY.map((n) => B[n]) }); return l;
}

// turn a bone by q, as the world sees it (where its parent is in the world must be up to date: see matrices() in people.js)
function turnBy(b, q) {
  b.parent.matrixWorld.decompose(_at, _qp, _size);
  b.quaternion.premultiply(_back.copy(_qp).invert().multiply(q).multiply(_qp)).normalize(); b.updateWorldMatrix(false, true);
}
// turn a bone so that what points along `from` points along `to`
const turnBone = (b, from, to) => turnBy(b, _q.setFromUnitVectors(_a.copy(from).normalize(), _b.copy(to).normalize()));
const turnAbout = (b, axis, angle) => turnBy(b, _q.setFromAxisAngle(axis, angle));
// bend a limb (upper, lower, and the bone at its end) to put its end on T. toward: which way the elbow or knee
// goes; most: how straight it may get
function bendLimb(upper, lower, tip, T, toward, most) {
  at(upper, root); at(lower, mid); at(tip, end); const l1 = root.distanceTo(mid), l2 = mid.distanceTo(end);
  dir.copy(T).sub(root); const D = Math.min(dir.length(), (l1 + l2) * most); dir.normalize();
  const ca = (l1 * l1 + D * D - l2 * l2) / (2 * l1 * D), sa = Math.sqrt(Math.max(0, 1 - ca * ca));
  pole.copy(toward); pole.addScaledVector(dir, -pole.dot(dir)).normalize();
  bend.copy(root).addScaledVector(dir, l1 * ca).addScaledVector(pole, l1 * sa);
  goal.copy(root).addScaledVector(dir, D);
  turnBone(upper, from.copy(mid).sub(root), to.copy(bend).sub(root)); at(lower, mid); at(tip, end);
  turnBone(lower, from.copy(end).sub(mid), to.copy(goal).sub(mid));
}
// put a wrist on T, the fingers along `fingers`, the little finger outward (`out`): palms down
export function reach(p, side, T, fingers, out) {
  const B = p.bones, arm = limbsOf(p).arm[side], hand = arm[2];
  keep(p, arm); bendLimb(arm[0], arm[1], hand, T, down.copy(out).multiplyScalar(0.55).addScaledVector(UP, -1), 0.985);       // elbows down and a little out
  turnBone(hand, at(B[side + '_Finger2'], from).sub(at(hand, to)), fingers);
  const across = at(B[side + '_Finger4'], palm).sub(at(B[side + '_Finger1'], to)), want = wide.copy(out);
  across.addScaledVector(fingers, -across.dot(fingers) / fingers.lengthSq()); want.addScaledVector(fingers, -want.dot(fingers) / fingers.lengthSq());
  turnBone(hand, across, want);
}
// put a foot on T, the knee forward (yaw: the way they face)
export function step(p, side, T, yaw) {
  const leg = limbsOf(p).leg[side];
  keep(p, leg); bendLimb(leg[0], leg[1], leg[2], T, knee.set(Math.sin(yaw), 0.35, Math.cos(yaw)), 0.98);
}
// a very big man: his arms hang outside his waistcoat, and sitting, his knees are apart (yaw: the way he faces)
const SIDES = ['L', 'R'], ROOMY = ['L_UpperArm', 'R_UpperArm', 'L_Forearm', 'R_Forearm', 'L_Thigh', 'R_Thigh'];
export function roomy(p, yaw, seated) {
  const B = p.bones, fwd = facing.set(Math.sin(yaw), 0, Math.cos(yaw));
  keep(p, limbsOf(p).roomy); p.matrices();
  for (const s of SIDES) {
    const k = s === 'L' ? 1 : -1;
    const upper = B[s + '_UpperArm'];
    turnAbout(upper, fwd, k * (seated ? 0.24 : 0.4)); turnAbout(B[s + '_Forearm'], fwd, -k * (seated ? 0.05 : 0.16));
    if (seated) { turnAbout(B[s + '_Thigh'], UP, k * 0.17); continue; }
    // (and a hand that's still inside his coat comes out of it)
    at(B[s + '_Hand'], end).sub(at(B.Pelvis, root));
    const out = (end.x * fwd.z - end.z * fwd.x) * k, front = end.dot(fwd);
    if (front < 0.22 && out < 0.42) turnAbout(upper, fwd, k * Math.min(0.5, (0.42 - out) / 0.55));
  }
}
