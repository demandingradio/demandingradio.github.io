// Carriage: the tiny orchestra in the bar car's piano: arms, hands, fingers, and what every player does whatever they play.
//   makeBody(d)      a player's bones, from the file (band-body.js). They're worked out life size, in a space of their own: nothing here is in the scene
//   limb, hand, finger   an arm bent to put its wrist on a point; a hand laid just so; a fingertip put on a point
//   core(b, o)       sitting, breathing, coming up for an entry, looking about, starting when you come too close
import * as THREE from '../vendor/three.module.js';
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), D = Math.PI / 180, lerp = (a, b, t) => a + (b - a) * t;
export const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const UP = V(0, 1, 0);

// ---------- hands that hold things ----------
const _a = V(), _b = V(), _p = V(), _s = V(), _q = Q(), _qp = Q();
export const at = (b, v = V()) => v.setFromMatrixPosition(b.matrixWorld);
function turnBy(b, q) { b.parent.matrixWorld.decompose(_p, _qp, _s); b.quaternion.premultiply(_qp.clone().invert().multiply(q).multiply(_qp)).normalize(); b.updateWorldMatrix(false, true); }
const turnTo = (b, from, to) => turnBy(b, _q.setFromUnitVectors(_a.copy(from).normalize(), _b.copy(to).normalize()));
export const turnAbout = (b, axis, ang) => turnBy(b, _q.setFromAxisAngle(axis, ang));
const flat = (v, n) => v.addScaledVector(n, -v.dot(n) / n.lengthSq());
export function limb(upper, lower, tip, T, pole, most = .992) {
  const r = at(upper), m = at(lower), e = at(tip), l1 = r.distanceTo(m), l2 = m.distanceTo(e), dir = T.clone().sub(r), D = Math.min(dir.length(), (l1 + l2) * most); dir.normalize();
  const ca = Math.max(-1, Math.min(1, (l1 * l1 + D * D - l2 * l2) / (2 * l1 * D))), sa = Math.sqrt(1 - ca * ca), pl = flat(pole.clone(), dir).normalize();
  const bend = r.clone().addScaledVector(dir, l1 * ca).addScaledVector(pl, l1 * sa), goal = r.clone().addScaledVector(dir, D);
  turnTo(upper, m.sub(r), bend.sub(r)); at(lower, m); at(tip, e); turnTo(lower, e.sub(m), goal.clone().sub(m)); return goal.distanceTo(T);
}
// the wrist at T, fingers along `fingers`, from the first finger to the little one along `out`
export function hand(B, S, T, fingers, out, pole) {
  const h = B[S + '_Hand'], miss = limb(B[S + '_UpperArm'], B[S + '_Forearm'], h, T, pole);
  turnTo(h, at(B[S + '_Finger2']).sub(at(h)), fingers); const ac = flat(at(B[S + '_Finger4']).sub(at(B[S + '_Finger1'])), fingers), w = flat(out.clone(), fingers);
  const ang = Math.atan2(ac.clone().cross(w).dot(fingers) / fingers.length(), ac.dot(w)); turnAbout(h, fingers.clone().normalize(), ang); return miss;
}
// share the wrist's twist with the forearm, so the cuff doesn't wring (call with how far, 0 to 1)
// ---------- fingers ----------
// how long a finger is, from its knuckle to its tip, for every amount of curl: worked out once
const TIP = .021, table = new WeakMap(), AX = V(0, 0, 1);
function curls(B, rest, S, f) {
  const j = [B[`${S}_Finger${f}`], B[`${S}_Finger${f}1`], B[`${S}_Finger${f}2`]], k = f === 0 ? .55 : 1; const t = [];
  for (let c = -8; c <= 100; c += 4) { const q1 = rest.get(j[1]).q.clone().multiply(Q().setFromAxisAngle(AX, c * k * Math.PI / 180)), q2 = rest.get(j[2]).q.clone().multiply(Q().setFromAxisAngle(AX, c * k * .75 * Math.PI / 180));
    const p2 = rest.get(j[2]).p.clone(), tip = V(TIP, 0, 0).applyQuaternion(q2).add(p2).applyQuaternion(q1).add(rest.get(j[1]).p), mid = rest.get(j[1]).p.clone(); t.push({ c, q1, q2, tip, mid, len: tip.length() }); }
  return { j, t };
}
const _m = new THREE.Matrix4();
// put finger f's tip on T (world), bulging toward `up`. size: how big she is in the world
export function finger(p, S, f, T, up, size) {
  let m = table.get(p); if (!m) table.set(p, m = {}); const { j, t } = m[S + f] ||= curls(p.bones, p.rest, S, f), base = j[0]; base.quaternion.copy(p.rest.get(base).q); base.updateWorldMatrix(false, false);
  const d = at(base).distanceTo(T) / size; let i = 0; while (i < t.length - 2 && t[i + 1].len > d) i++; const a = t[i], b = t[i + 1], w = Math.max(0, Math.min(1, (a.len - d) / Math.max(1e-6, a.len - b.len)));
  j[1].quaternion.copy(a.q1).slerp(b.q1, w); j[2].quaternion.copy(a.q2).slerp(b.q2, w); base.updateWorldMatrix(false, true);
  const from = at(base), tip = V(TIP, 0, 0).applyMatrix4(j[2].matrixWorld), want = T.clone().sub(from); turnTo(base, tip.sub(from), want);
  const ax = want.clone().normalize(), bulge = flat(at(j[1]).sub(from), ax), u = flat(up.clone(), ax); if (bulge.lengthSq() > 1e-9 * size * size && u.lengthSq() > 1e-9) turnAbout(base, ax, Math.atan2(bulge.clone().cross(u).dot(ax), bulge.dot(u)));
}
export const tipOf = (p, S, f) => V(TIP, 0, 0).applyMatrix4(p.bones[`${S}_Finger${f}2`].matrixWorld);

// ---------- a body: bones only ----------
const FACE = /Jaw|Mouth|Eyebrow|Cheek|lip|Blink/, _q1 = Q(), _q2 = Q(), _ax = V(), _v = V();
export function makeBody(d) {
  const bones = {}, arr = d.bones.map((b) => { const o = new THREE.Bone(); o.name = b.name; o.position.fromArray(b.p); o.quaternion.fromArray(b.q); return bones[b.name] = o; }); d.bones.forEach((b, i) => { if (b.parent >= 0) arr[b.parent].add(arr[i]); });
  const root = arr.find((b) => !b.parent), rest = new Map(arr.map((b) => [b, { p: b.position.clone(), q: b.quaternion.clone() }])), group = new THREE.Group(); group.add(root); group.updateMatrixWorld(true);
  const faceBones = arr.filter((b) => FACE.test(b.name)), W = (n) => bones[n].getWorldQuaternion(Q()), restWorld = { L: W('L_Foot'), R: W('R_Foot'), sp: W('Spine2').invert(), hd: W('Head').invert() };
  const face = { blink: 0, nextBlink: 1 + Math.random() * 4, smile: 0, smileK: 0, frown: 0, frownK: 0, raise: 0, raiseK: 0, sleep: 0 }, mouth = new THREE.Object3D(); if (d.mouth) { mouth.position.fromArray(d.mouth); bones.Head.add(mouth); }
  // a list of turns about the body's own axes, from rest: [bone, axis, degrees]
  function pose(list) {
    for (const [b, r] of rest) { b.position.copy(r.p); b.quaternion.copy(r.q); } root.updateMatrixWorld(true);
    for (const [name, axis, deg] of list) { if (!deg) continue; const b = bones[name]; b.parent.matrixWorld.decompose(_v, _q1, _ax); _q2.setFromAxisAngle(_ax.set(axis[0], axis[1], axis[2]), deg * D); b.quaternion.premultiply(_q2.premultiply(_q3.copy(_q1).invert()).multiply(_q1)); b.updateMatrixWorld(true); }
  }
  const _q3 = Q(), mv = (n, x, y, z) => { const b = bones[n]; if (b) b.position.add(_v.set(y, z, x).multiplyScalar(.001)); };
  // blinking, smiling, brows up or down
  function expression(dt) {
    const F = face; for (const b of faceBones) { const r = rest.get(b); b.position.copy(r.p); b.quaternion.copy(r.q); }
    F.nextBlink -= dt; if (F.nextBlink <= 0) { F.blink = .16; F.nextBlink = 2 + Math.random() * 4; } let k = 0; if (F.blink > 0) { F.blink -= dt; k = Math.sin(Math.min(1, Math.max(0, 1 - F.blink / .16)) * Math.PI); } k = Math.max(k, F.sleep);
    F.smileK += (F.smile - F.smileK) * Math.min(1, dt * 3); F.frownK += (F.frown - F.frownK) * Math.min(1, dt * 3); F.raiseK += (F.raise - F.raiseK) * Math.min(1, dt * 4); const s = F.smileK, f = F.frownK;
    for (const [n, side] of [['L', 1], ['R', -1]]) { mv(n + 'EyeBlinkTop', 0, -15 * k - 1.5 * s, 3 * k); mv(n + 'EyeBlinkBottom', 0, 2.5 * k + 1.2 * s, 0); mv(n + 'MouthCorner', side * 1.8 * s, 2.2 * s - 1.8 * f, -.6 * s); mv(n + 'Cheek', 0, 1.6 * s, .4 * s); mv(n + 'Upperlip', 0, .5 * s, 0); mv(n + 'InnerEyebrow', -side * .9 * f, 1.2 * F.raiseK - f, 0); mv(n + 'OuterEyebrow', 0, .6 * F.raiseK - .3 * f, 0); }
  }
  const look = { target: null, weight: 1, k: 0 };
  // turn the head some of the way to something
  function turnHead(dt) {
    look.k += ((look.target ? look.weight : 0) - look.k) * Math.min(1, dt * 3); if (look.k < .01 || !look.target) return; const head = bones.Head; group.updateMatrixWorld(true);
    const want = look.target.clone().sub(at(head)).normalize(), fwd = V(0, 0, 1).transformDirection(group.matrixWorld), hf = V(0, 1, 0).transformDirection(head.matrixWorld), yw = Math.atan2(want.x, want.z); let dy = yw - Math.atan2(hf.x, hf.z); dy = Math.atan2(Math.sin(dy), Math.cos(dy)); let rel = yw - Math.atan2(fwd.x, fwd.z); rel = Math.atan2(Math.sin(rel), Math.cos(rel)); if (Math.abs(rel) > 1.15) dy -= Math.sign(rel) * (Math.abs(rel) - 1.15);
    const as = (y) => Math.asin(Math.max(-1, Math.min(1, y))), dp = Math.max(-.45, Math.min(.4, as(want.y) - as(hf.y)));
    for (const [b, y, p] of [[bones.Neck, dy * .4 * look.k, dp * .35 * look.k], [head, dy * .6 * look.k, dp * .65 * look.k]]) { const side = V(0, 1, 0).transformDirection(head.matrixWorld).cross(UP); side.y = 0; side.normalize(); turnBy(b, Q().setFromAxisAngle(UP, y).multiply(_q2.setFromAxisAngle(side, p))); }
  }
  // the eyes the rest of the way
  function eyes(target) { for (const n of ['LEye', 'REye']) { const b = bones[n]; if (!b) continue; b.quaternion.copy(rest.get(b).q); const w = target.clone().sub(at(b)).normalize(), q = Q().setFromUnitVectors(V(0, 0, 1).transformDirection(bones.Head.matrixWorld), w), ang = 2 * Math.acos(Math.min(1, Math.abs(q.w))); if (ang > .5) q.slerp(Q(), 1 - .5 / ang); turnBy(b, q); } }
  const p = { group, bones, rest, face, lookAt: look, mixer: null, pose, look: eyes, update(dt) { expression(dt); turnHead(dt); } };
  return { p, B: bones, group, mouth, restWorld, list: arr };
}

// ---------- what all of them do ----------
// the notes in order, with the gaps between them, the starts of phrases, and the long rests
export function order(notes) {
  const N = notes.slice().sort((a, b) => a.t - b.t || (a.n || 0) - (b.n || 0)).map((n) => ({ ...n, end: n.t + n.d, loud: Math.max(0, Math.min(1, ((n.db ?? -24) + 30) / 16)) })); let last = -9; const rests = []; for (const n of N) { n.gap = n.t - last; if (n.t - last > 4.2) rests.push([last + .9, n.t - .55]); last = Math.max(last, n.end); } rests.push([last + 1.1, 1e9]); return { notes: N, rests, first: N.length ? N[0].t : 0 };
}
export function core(b, o) {
  const { p, B, group, restWorld } = b, ph = o.phase || 0, S = { t: ph * 3, seat: o.seat, feet: { L: V(...(o.feet?.[0] || [.15, .1, .3])), R: V(...(o.feet?.[1] || [-.15, .1, .24])) }, look: null, startled: 0, lift: 0, miss: [0, 0] };
  const inv = Q(), gq = Q(), tmp = V(), cur = { up: 0 }, C = { ...b, S, cur, size: 1, gq, sway: 0, lean: 0, nod: 0, eye: 0, at: V(0, 1, 3), sp: Q(), n: null, i: -1, on: false, next: null, breath: 0 };
  C.W = (v) => v.applyMatrix4(group.matrixWorld); C.dir = (x, y, z) => V(x, y, z).applyQuaternion(gq); C.k = (r) => 1 - Math.exp(-C.dt * r); C.local = (v) => group.worldToLocal(v);
  C.step = (t, dt, playing, P) => {
    C.dt = dt; C.t = t; C.playing = playing; C.size = group.getWorldScale(tmp).x; group.updateMatrixWorld(true); group.getWorldQuaternion(gq); S.t += dt; let want = playing ? 1 : 0; for (const [a, z] of P.rests) if (t > a && t < z - 1.2) want = 0; cur.up += Math.max(-dt / 1.5, Math.min(dt / 1.15, want - cur.up)); C.up = sm(0, 1, cur.up);
    const L = P.notes; let i = -1, lo = 0, hi = L.length - 1; while (lo <= hi) { const m = (lo + hi) >> 1; if (L[m].t <= t + .02) { i = m; lo = m + 1; } else hi = m - 1; } C.i = i; C.n = L[i] || null; C.next = L[i + 1] || null; C.on = !!(C.n && t < C.n.end + .06 && playing); C.loud = C.on ? C.n.loud || 0 : 0;
    C.lean += ((C.on ? .3 + C.loud * .7 : 0) - C.lean) * C.k(2.2); const nx = C.next, cue = nx && nx.gap > (o.cueGap || .7) && playing ? Math.exp(-(((t - nx.t + .42) / .17) ** 2)) - .7 * Math.exp(-(((t - nx.t) / .14) ** 2)) : 0; C.cue = cue; C.nod += (cue - C.nod) * C.k(20);
    C.br = Math.sin(S.t * 1.5 + ph) * .5 + .5; C.sway = (Math.sin(t * .72 + ph * .35) * 2.2 + Math.sin(t * .31 + 1 + ph) * 1.8) * (o.swayBy ?? 1);
  };
  C.body = (extra = []) => {
    const { up, sway: sw, br, lean, nod } = C, st = S.startled; p.pose([['Pelvis', [1, 0, 0], (o.stand ? 0 : 3) + lean * 3], ['Pelvis', [0, 1, 0], sw * .5 * up], ['Spine', [1, 0, 0], 2 + lean * 2 - st * 4], ['Spine', [0, 0, 1], sw * .55 * up], ['Spine1', [1, 0, 0], -br * .7 - nod * 2.5], ['Spine2', [1, 0, 0], -br * .8 - 2], ['Spine2', [0, 0, 1], sw * .3], ['Head', [0, 0, 1], Math.sin(S.t * .5) * 1.2], ['Head', [1, 0, 0], -nod * 5 - st * 9], ['Neck', [1, 0, 0], 5 - nod * 3], ...extra]);
    B.Pelvis.position.set(sw * .0016 * up, S.seat, o.back ?? -.06); group.updateMatrixWorld(true);
    for (const s of ['L', 'R']) { const kn = o.knee?.[s === 'L' ? 0 : 1] || [s === 'L' ? .25 : -.2, .5, 1]; limb(B[s + '_Thigh'], B[s + '_Calf'], B[s + '_Foot'], C.W(tmp.copy(S.feet[s])), C.dir(...kn)); const f = B[s + '_Foot']; f.quaternion.copy(p.rest.get(f).q); f.updateWorldMatrix(true, false); const w = gq.clone().multiply(Q().setFromAxisAngle(UP, (s === 'L' ? 14 : -10) * (o.toes ?? 1) * D)).multiply(restWorld[s]); f.quaternion.copy(f.parent.getWorldQuaternion(inv).invert().multiply(w)); f.updateWorldMatrix(false, true); }
    C.sp.copy(B.Spine2.getWorldQuaternion(inv)).premultiply(gq.clone().invert()).multiply(restWorld.sp);
  };
  // eyes on something: your eyes if you startled them, else `eyesOn`; shut when it's going well
  C.face = (eyesOn, { smile = .45, w = .5, shutOk = true, blow = 0, still = 0 } = {}) => { const F = p.face, st = S.startled, shut = shutOk && C.on && C.n.d > .9 && C.loud > .25 ? 1 : 0; C.eye += (shut * (1 - st) - C.eye) * C.k(4); F.sleep = C.eye * .96; F.smile = blow ? .05 : smile + (C.on ? C.loud * .3 : .1); F.raise = .32 + st + (C.cue > .3 ? .7 : 0) + C.eye * .5; F.frown = C.eye * .3 + blow * .12;
    C.at.lerp(st > .1 && S.look ? S.look : eyesOn, C.k(6)); p.lookAt.target = C.at; p.lookAt.weight = lerp(w, .5, st) * (1 - still); const keep = p.mixer; p.mixer = null; p.update(C.dt); p.mixer = keep; p.look(C.at, 1); group.updateMatrixWorld(true); };
  C.neck = () => C.local(at(B.Neck)); C.sq = () => C.sp;
  Object.defineProperty(C, 'upNow', { get: () => cur.up, set: (x) => { cur.up = x; } });
  return C;
}
export const place = (o, at, X, Y, Z) => { o.position.copy(at); o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z)); };
// three square-on directions from a rough z and y
export const axes = (z, y) => { z = z.clone().normalize(); const x = y.clone().cross(z).normalize(); return [x, z.clone().cross(x), z]; };
