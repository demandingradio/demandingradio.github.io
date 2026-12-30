// Carriage: the tiny orchestra: how the violins, the viola, the cello and the bass are played, every finger and every bow stroke worked out from the notes.
//   fiddler(b, cfg), low(b, cfg)   b: a body (band-rig.js) with a `violin` and a `bow` to move. Both give back { update(t, dt, playing), play(notes), S }
// A violin's own space: its foot is the origin, +z runs up to the scroll, +y is out of its front.
import * as THREE from '../vendor/three.module.js';
import { V, Q, D, sm, lerp, at, limb, hand, finger, core, place, axes } from './band-rig.js';
const UP = V(0, 1, 0);
const NUT = .485, BRIDGE = .157, STRING = NUT - BRIDGE, REACH = .19;
const stringX = (i) => [.0165, .0055, -.0055, -.0165][i];                                    // at the bridge: G D A E
const stringAt = (i, z, v = new THREE.Vector3()) => { const t = (z - BRIDGE) / STRING, x = lerp(stringX(i), [.008, .0027, -.0027, -.008][i], t); return v.set(x, lerp(.0525 - (i === 0 || i === 3 ? .0022 : 0), .0345, t), z); };

// ---------- which string, which finger, which way the bow goes ----------
// low: a cello (3) or a bass (2): how many half steps the hand covers. Otherwise a violin or viola.
// Works out how a violinist would play a list of notes: string, finger and place on the neck, and every bow stroke.
const OPEN = [55, 62, 69, 76];
function plan(notes, { open = OPEN, low = 0 } = {}) {
  const N = notes.slice().sort((a, b) => a.t - b.t).map((n) => ({ ...n, end: n.t + n.d })); let base = 0, at = 0;
  N.forEach((n, i) => {
    let s = 3; while (s > 0 && n.n < open[s]) s--; const prev = N[i - 1], r0 = n.n - open[s]; n.gap = prev ? n.t - prev.end : 9; n.s = s;
    if (low) { const r = r0; n.semi = r; if (r > 0 && (r < base || r > base + low || !base)) base = Math.max(1, r > base && base ? r - low : r); n.base = base; n.finger = r <= 0 ? 0 : low === 2 ? [1, 2, 4][r - base] : r - base + 1; return; }
    if (r0 === 0 && s > 0 && n.d > .5) s--;                                              // a long open note is played with a finger, so it can sing
    const r = n.n - open[s]; if (r - base > 7 || r - base < (base ? 1 : 0)) base = r <= 7 ? 0 : r - (r > 12 ? 5 : 3);
    const q = r - base; n.s = s; n.semi = r; n.base = base; n.finger = q <= 0 ? (base ? 1 : 0) : q <= 2 ? 1 : q <= 4 ? 2 : q <= 6 ? 3 : 4; n.gap = prev ? n.t - prev.end : 9;
  });
  // bow strokes
  const S = []; let u = .05, dir = 1, k = 0;
  while (k < N.length) {
    const a = N[k]; if (a.how === 'pizz') { S.push({ t0: a.t, t1: a.t + .1, pizz: true, notes: [a], s: a.s }); k++; continue; }
    const grp = [a]; if (a.how === 'held' && a.d < .34) while (k + grp.length < N.length && grp.length < 4) { const p = grp.at(-1), n = N[k + grp.length]; if (n.how !== 'held' || n.d > .4 || n.t - p.end > .05 || Math.abs(n.s - p.s) > 1) break; grp.push(n); }
    const t0 = a.t, t1 = Math.max(grp.at(-1).end, t0 + .08), loud = Math.max(0, Math.min(1, (a.db + 30) / 16)), short = a.how === 'short', d = t1 - t0;
    if (a.gap > .7) { u = .05 + .03 * (1 - loud); dir = 1; } let L = short ? .05 + .05 * loud : Math.min(.42, (.05 + .2 * d) * (.65 + .6 * loud)); if (short && (u < .2 || u > .42) && a.gap > .04) u = .3;
    let room = dir > 0 ? .47 - u : u - .035; if (room < L * .55 && a.gap > -.02) { if (room < .03) { dir = -dir; room = dir > 0 ? .47 - u : u - .035; } } L = Math.min(L, room);
    S.push({ t0, t1, u0: u, u1: u + dir * L, s: a.s, notes: grp, loud, short }); u += dir * L; dir = -dir; k += grp.length;
  }
  // the long rests, when the violin comes down
  const rests = []; let last = -9; for (const n of N) { if (n.t - last > 4.2) rests.push([last + .9, n.t - .55]); last = Math.max(last, n.end); } rests.push([last + 1.1, 1e9]);
  return { notes: N, strokes: S, rests, first: N.length ? N[0].t : 0 };
}
// where the bow is at time t: which bit of hair is on the string, how far off the string it is, which string (cur.k remembers the place)
function bowAt(P, t, cur) {
  const L = P.strokes; if (!L.length) return { u: .1, off: 1, s: 1.5, n: null }; let i = cur.k; if (i >= L.length || L[i].t0 > t) i = 0; while (i < L.length - 1 && L[i + 1].t0 <= t) i++; cur.k = i;
  const a = L[i], b = L[i + 1]; if (t < a.t0) return { u: a.u0 ?? .1, off: 1 - sm(a.t0 - .5, a.t0, t), s: a.s, n: null, pizz: a.pizz };
  if (a.pizz) { const near = b && b.t0 - t < .5; return { u: b?.u0 ?? .1, off: 1, s: near && b.pizz ? lerp(a.s, b.s, sm(b.t0 - .25, b.t0 - .04, t)) : near ? b.s : a.s, n: a, pizz: !(near && !b.pizz), pluck: t - a.t0 }; }
  const f = Math.min(1, (t - a.t0) / (a.t1 - a.t0)), e = lerp(f, sm(0, 1, f), .3), u = lerp(a.u0, a.u1, e); let s = a.s; for (const n of a.notes) if (n.t <= t + .03) s = n.s;
  if (t <= a.t1) return { u, off: a.short ? .06 * sm(.6, 1, f) : 0, s, n: a };
  if (!b) return { u: a.u1, off: sm(a.t1, a.t1 + .5, t), s, n: null }; const w = sm(a.t1, b.t0, t), gap = b.t0 - a.t1; return { u: lerp(a.u1, b.u0 ?? .1, w), off: Math.min(.9, gap * 1.3) * Math.sin(w * Math.PI), s: lerp(s, b.s, w), n: null, pizz: b.pizz && b.t0 - t < .5 };
}

// ---------- under the chin ----------
// b: { p, group, violin, bow }; cfg: { sz, neck (where the instrument sits from the neck), seat, feet, phase, tune }
export function fiddler(b, cfg) {
  let P = plan([], cfg.tune), size = 1; const { p, group, violin, bow } = b, B = p.bones, SZ = cfg.sz, ph = cfg.phase || 0; const inv = Q(), gq = Q(), cur = { up: 0, k: 0 };
  const S = { t: ph * 3, sway: 0, seat: cfg.seat, feet: { L: V(...cfg.feet[0]), R: V(...cfg.feet[1]) }, look: null, startled: 0, lift: 0, miss: [0, 0] };
  const tmp = V(), T = V(), W = (v) => v.applyMatrix4(group.matrixWorld), dirW = (v) => v.applyQuaternion(gq);
  const place = (o, ox, X, Y, Z) => { o.position.copy(ox); o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z)); };
  // where the bow is at time t: which bit of hair is on the string, how far off the string it is, which string
  function bowAt(t) {
    const L = P.strokes; if (!L.length) return { u: .1, off: 1, s: 1.5, n: null }; let i = cur.k; if (i >= L.length || L[i].t0 > t) i = 0; while (i < L.length - 1 && L[i + 1].t0 <= t) i++; cur.k = i;
    const a = L[i], b = L[i + 1]; if (t < a.t0) { const w = sm(a.t0 - .5, a.t0, t); return { u: a.u0 ?? .1, off: 1 - w, s: a.s, n: null, pizz: a.pizz }; }
    if (a.pizz) return { u: .1, off: 1, s: a.s, n: a, pizz: true, pluck: t - a.t0 };
    const f = Math.min(1, (t - a.t0) / (a.t1 - a.t0)), e = lerp(f, sm(0, 1, f), .3), u = lerp(a.u0, a.u1, e); let s = a.s; for (const n of a.notes) if (n.t <= t + .03) s = n.s;
    if (t <= a.t1) return { u, off: a.short ? .06 * sm(.6, 1, f) : 0, s, n: a };
    if (!b) return { u: a.u1, off: sm(a.t1, a.t1 + .5, t), s, n: null }; const w = sm(a.t1, b.t0, t), gap = b.t0 - a.t1; return { u: lerp(a.u1, b.u0 ?? .1, w), off: Math.min(.9, gap * 1.3) * Math.sin(w * Math.PI), s: lerp(s, b.s, w), n: null };
  }
  function noteAt(t) { const L = P.notes; let i = -1, lo = 0, hi = L.length - 1; while (lo <= hi) { const m = (lo + hi) >> 1; if (L[m].t <= t + .02) { i = m; lo = m + 1; } else hi = m - 1; } return i; }
  const sm1 = { s: 1.5, a: 0, hb: 0, nod: 0, lean: 0, look: V(0, 1, 3), eye: 0 };
  // t: where the music is; dt: seconds since last time; playing: is it going
  function update(t, dt, playing) {
    size = group.getWorldScale(tmp).x; group.updateMatrixWorld(true); group.getWorldQuaternion(gq); S.t += dt; const k = (r) => 1 - Math.exp(-dt * r);
    let want = playing || S.lift ? 1 : 0; for (const [a, b] of P.rests) if (t > a && t < b - 1.2) want = 0; cur.up += Math.max(-dt / 1.5, Math.min(dt / 1.15, want - cur.up)); const up = sm(0, 1, cur.up);
    const b = bowAt(t), ni = noteAt(t), n = P.notes[ni], on = n && t < n.end + .06 && playing, next = P.notes[ni + 1], loud = b.n ? b.n.loud || 0 : 0;
    sm1.s += (b.s - sm1.s) * k(26); sm1.lean += ((on ? .3 + loud * .7 : 0) - sm1.lean) * k(2.2); const cue = next && next.gap > .7 && playing ? Math.exp(-(((t - next.t + .42) / .17) ** 2)) - .7 * Math.exp(-(((t - next.t) / .14) ** 2)) : 0; sm1.nod += (cue - sm1.nod) * k(20);
    // the body: sitting forward on the seat, breathing, going with the bow
    const br = Math.sin(S.t * 1.5 + ph) * .5 + .5, sw = Math.sin(t * .72 + ph * .35) * 2.2 + Math.sin(t * .31 + 1 + ph) * 1.8, bu = (b.u - .3) * up, st = S.startled;
    p.pose([['Pelvis', [1, 0, 0], 3 + sm1.lean * 3], ['Pelvis', [0, 1, 0], sw * .5 * up], ['Spine', [1, 0, 0], 2 + sm1.lean * 2 - st * 4], ['Spine', [0, 0, 1], sw * .55 * up], ['Spine1', [0, 1, 0], up * (6 - bu * 10)], ['Spine1', [1, 0, 0], -br * .7 - sm1.nod * 2.5], ['Spine2', [1, 0, 0], -br * .8 - 2], ['Spine2', [0, 0, 1], -up * 1.5 + sw * .3],
      ['L_Clavicle', [0, 0, 1], up * 5], ['L_Clavicle', [0, 1, 0], -up * 9], ['R_Clavicle', [0, 1, 0], up * (bu < 0 ? 6 : 3)], ['Neck', [0, 1, 0], up * 14], ['Neck', [0, 0, 1], -up * 6], ['Neck', [1, 0, 0], 5 + up * 5 - sm1.nod * 3], ['Head', [0, 1, 0], up * 14], ['Head', [0, 0, 1], -up * 9 + Math.sin(S.t * .5) * 1.2], ['Head', [1, 0, 0], lerp(6, 9 + (cfg.nodDown || 0), up) - sm1.nod * 5 - st * 9]]);
    B.Pelvis.position.set(sw * .0016 * up, S.seat, -.06); group.updateMatrixWorld(true);
    for (const s of ['L', 'R']) { limb(B[s + '_Thigh'], B[s + '_Calf'], B[s + '_Foot'], W(T.copy(S.feet[s])), dirW(V(s === 'L' ? .25 : -.2, .5, 1))); const f = B[s + '_Foot']; f.quaternion.copy(p.rest.get(f).q); f.updateWorldMatrix(true, false); const want = gq.clone().multiply(Q().setFromAxisAngle(UP, (s === 'L' ? 14 : -10) * D)).multiply(restWorld[s]); f.quaternion.copy(f.parent.getWorldQuaternion(inv).invert().multiply(want)); f.updateWorldMatrix(false, true); }
    // the violin: under her chin, or stood on her knee
    const neck = group.worldToLocal(at(B.Neck)), sp = Q().copy(B.Spine2.getWorldQuaternion(inv)).premultiply(gq.clone().invert()).multiply(restWorld.sp), z = V(.8, .06 + sm1.nod * .1 + Math.sin(t * .47) * .03 + sm1.lean * .04, .6).applyQuaternion(sp).normalize(), roll = V(-.42, 1, .3).applyQuaternion(sp), x = roll.clone().cross(z).normalize(), y = z.clone().cross(x);
    const o1 = V(...cfg.neck).applyQuaternion(sp).add(neck), z2 = V(.1, .97, .06).normalize(), y2 = V(.15, -.05, 1), x2 = y2.clone().cross(z2).normalize(); y2.copy(z2).cross(x2); const o2 = V(.16, S.seat + .078, .27);
    place(violin, o2, x2, y2, z2); const q2 = violin.quaternion.clone(); place(violin, o1, x, y, z); violin.quaternion.slerp(q2, 1 - up); violin.position.lerp(o2, 1 - up); violin.position.z += Math.sin(up * Math.PI) * .09; violin.updateMatrixWorld(true);
    const vp = (a, b2, c) => violin.localToWorld(V(a, b2, c)), vd = (a, b2, c) => V(a, b2, c).applyQuaternion(violin.quaternion).applyQuaternion(gq);
    // the left hand: its place on the neck, then each finger
    const look = up < .6 ? null : on || !next || next.t - t > .16 ? n : next, hb = look ? look.base : 0; sm1.hb += (hb - sm1.hb) * k(18); const pos = (semi) => NUT - STRING * (1 - 2 ** (-semi / 12)), vib = on && n.d > .45 && n.finger ? Math.sin(S.t * 34) * sm(.18, .5, t - n.t) * sm(0, .15, n.end - t) : 0;
    const hz = pos(sm1.hb + .7) + vib * .0016, kn = vp(-.031, .012 - sm1.s * .0025, hz), fd = vd(-.1, 1, -.12), outL = vd(.12, .05, -1); T.copy(kn).addScaledVector(fd, -.085 * size); for (let i = 0; i < 3; i++) { S.miss[0] = hand(B, 'L', T, fd, outL, dirW(V(-.12, -1, .12)).lerp(dirW(V(.75, -1, -.35)), 1 - up)); T.add(kn.clone().sub(at(B.L_Finger1))); }
    const fu = vd(-.35, 1, 0); for (let f = 1; f <= 4; f++) { const down = look && look.finger >= f && up > .6, semi = look && look.finger === f ? look.semi : sm1.hb + [0, 1.8, 3.6, 5.2, 7][f], s = look ? look.s : 1, q = stringAt(s, pos(semi) + (look && look.finger === f ? vib * .0028 : 0)); fing[f] += ((down ? 0 : 1) - fing[f]) * k(down ? 38 : 24); q.y += .0045 + fing[f] * (.012 + f * .0012); q.x += -fing[f] * .004; if (fs[f].lengthSq() === 0) fs[f].copy(q); fs[f].lerp(q, k(40)); finger(p, 'L', f, violin.localToWorld(tmp.copy(fs[f])), fu, size); }
    finger(p, 'L', 0, vp(.0225, .021, hz + .012), vd(1, .5, .4), size);
    // the bow
    const ang = lerp(26, -25, sm1.s / 3) * -1 * D, off = Math.max(b.off, 0), pz = b.pizz ? 1 : 0; sm1.a += (pz - sm1.a) * k(9); const ds = V(Math.cos(-ang), -Math.sin(-ang) * -1, 0), dv = V(Math.cos(ang), Math.sin(ang), .035 * Math.sin(t * .9)).normalize(), nv = V(-Math.sin(ang), Math.cos(ang), 0), si = Math.max(0, Math.min(3, sm1.s)), i0 = Math.floor(si), i1 = Math.min(3, i0 + 1), c = stringAt(i0, REACH).lerp(stringAt(i1, REACH), si - i0);
    c.addScaledVector(nv, .001 + off * .05 + sm1.a * .06); const sx = dv, sy = nv.clone().addScaledVector(dv, -nv.dot(dv)).normalize(), sz = sx.clone().cross(sy); const org = c.clone().addScaledVector(dv, -b.u).multiplyScalar(SZ);
    const bq = Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(sx, sy, sz)).premultiply(violin.quaternion), bo = org.applyQuaternion(violin.quaternion).add(violin.position);
    const rx = V(.42, -.22, .9).normalize(), ry = V(-.1, 1, .25), rz = rx.clone().cross(ry).normalize(); ry.copy(rz).cross(rx); const rq = Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(rx, ry, rz)), ro = V(-.13, S.seat + .115, .24);
    const bup = sm(.25, 1, cur.up); bow.quaternion.copy(rq).slerp(bq, bup); bow.position.copy(ro).lerp(bo, bup); bow.position.z += Math.sin(bup * Math.PI) * .1; bow.position.y += Math.sin(bup * Math.PI) * .05; bow.updateMatrixWorld(true);
    // the right hand, over the stick
    const bp = (a, b2, c2) => bow.localToWorld(V(a, b2, c2)), bd = (a, b2, c2) => V(a, b2, c2).applyQuaternion(bow.quaternion).applyQuaternion(gq); const away = bd(0, 0, 1).dot(vd(0, 0, 1)) * bup + (1 - bup) * bd(0, 0, 1).dot(dirW(V(-1, 0, .3))) > 0 ? 1 : -1;
    const tilt = lerp(.12, .55, sm(.02, .5, b.u)) * bup + .2 * (1 - bup), hf = bd(tilt, -.62, away * .72), hk = bp(.012, .046, away * -.022); T.copy(hk).addScaledVector(hf.clone().normalize(), -.085 * size); const pole = dirW(V(-.9, lerp(-.75, -.15, 1 - sm1.s / 3), -.12)); for (let i = 0; i < 3; i++) { S.miss[1] = hand(B, 'R', T, hf, bd(-1, 0, 0), pole); T.add(hk.clone().sub(at(B.R_Finger2))); }
    const ru = bd(0, 1, away * .8), pl = b.pluck !== undefined ? Math.exp(-b.pluck * 9) : 0; for (const [f, a, h, d2] of [[1, .046, .013, .0085], [2, .012, .008, .0105], [3, -.012, .009, .0105], [4, -.038, .0268, .001]]) finger(p, 'R', f, bp(a + (f === 1 ? pl * .02 : 0), h - (f === 1 ? pl * .02 : 0), away * d2), ru, size); finger(p, 'R', 0, bp(.004, .0125, away * -.0085), bd(.3, -.4, away * -1), size);
    // her face: eyes on her fingers, or shut when it's going well, or on you
    const F = p.face; const shut = on && n.d > .9 && loud > .25 ? 1 : 0; sm1.eye += (shut * (1 - st) - sm1.eye) * k(4); F.sleep = sm1.eye * .96; F.smile = (S.smile || 0) + (on ? .5 + loud * .35 : .55); F.raise = .1 + st + (cue > .3 ? .7 : 0) + sm1.eye * .5; F.frown = sm1.eye * .35;
    const eyesOn = S.look && (st > .1 || !on) ? S.look : up > .6 ? violin.localToWorld(V(0, .04, .4)) : W(V(-.5, .9, 2)); sm1.look.lerp(eyesOn, k(6)); p.lookAt.target = sm1.look; p.lookAt.weight = up > .6 ? st * .55 + .02 : .7; const keep = p.mixer; p.mixer = null; p.update(dt); p.mixer = keep; p.look(sm1.look, 1); group.updateMatrixWorld(true);
  }
  // how her feet and her upper back are turned as modelled (to keep a sole flat, and to know which way her chest faces)
  const restWorld = { L: B.L_Foot.getWorldQuaternion(Q()), R: B.R_Foot.getWorldQuaternion(Q()), sp: B.Spine2.getWorldQuaternion(Q()).invert() }, fing = [0, 1, 1, 1, 1], fs = [0, 1, 2, 3, 4].map(() => V());
  return { p, group, violin, bow, S, update, get up() { return cur.up; }, set up(x) { cur.up = x; }, play(notes) { P = plan(notes, cfg.tune); cur.k = 0; }, get plan() { return P; }, bowAt, noteAt };
}

// ---------- on a spike ----------
// cfg: k = how much bigger than a violin, ky = how much deeper, foot = where the spike stands, lean = which way it goes up, bowZ = where the bow meets the strings
export function low(b, cfg) {
  const C = core(b, cfg), { p, B, group, S } = C, { violin: vn, bow } = b, K = cfg.k, KY = cfg.ky; vn.scale.set(K, KY, K); bow.scale.set(cfg.bow, cfg.bow * 1.25, cfg.bow * 1.4); group.add(vn, bow); let P = plan([], cfg.tune); const cur = { k: 0 }, s1 = { s: 1.5, hb: 2, pz: 0 }, fing = [0, 1, 1, 1, 1], fs = [0, 1, 2, 3, 4].map(() => V()), tips = {};
  const pos = (semi) => NUT - STRING * (1 - 2 ** (-semi / 12)), vw = (a, c, d) => vn.localToWorld(V(a, c, d)), vd = (a, c, d) => V(a, c, d).applyQuaternion(vn.quaternion).applyQuaternion(C.gq), on = (s, z) => { const i = Math.floor(Math.max(0, Math.min(2.999, s))), a = stringAt(i, z), c = stringAt(i + 1, z); return a.lerp(c, s - i); };
  function update(t, dt, playing) {
    C.step(t, dt, playing, P); const { up, n, next, size } = C, bw = bowAt(P, t, cur); s1.s += (bw.s - s1.s) * C.k(24); s1.pz += ((bw.pizz ? 1 : 0) - s1.pz) * C.k(6); const pz = sm(0, 1, s1.pz), bu = (bw.u - .3) * up;
    C.body([['Spine1', [0, 1, 0], up * (cfg.twist - bu * 12)], ['Spine', [1, 0, 0], cfg.stoop * up], ['R_Clavicle', [0, 1, 0], up * (cfg.fwd || 12)], ['R_Clavicle', [0, 0, 1], up * 5], ['L_Clavicle', [0, 0, 1], up * 4], ['Neck', [0, 1, 0], up * cfg.head[0] * .5], ['Neck', [0, 0, 1], up * cfg.head[1] * .5], ['Head', [0, 1, 0], up * cfg.head[0] * .5], ['Head', [0, 0, 1], up * cfg.head[1] * .5], ['Head', [1, 0, 0], 8]]);
    // the instrument sways a little with its player
    { const ax = V(...cfg.lean); ax.x -= C.sway * .0022 * up; ax.z -= C.lean * .012; ax.normalize(); const [x, y, z] = axes(ax, V(...cfg.top)); place(vn, V(...cfg.foot).addScaledVector(ax, cfg.pin), x, y, z); vn.updateMatrixWorld(true); }
    // left hand
    const look = up < .5 ? null : !next || next.t - t > (C.on ? .08 : .22) ? n : next; s1.ls = (s1.ls ?? 1.5) + ((look && look.finger ? look.s : s1.ls ?? 1.5) - (s1.ls ?? 1.5)) * C.k(16); const hb = look && look.base ? look.base : s1.hb; s1.hb += (hb - s1.hb) * C.k(13); const vib = C.on && n.d > .5 && n.finger ? Math.sin(S.t * 31) * sm(.2, .55, t - n.t) * sm(0, .15, n.end - t) : 0;
    // the hand goes where the finger that's wanted falls on its note; the others spread along beside it
    const goal = look && look.finger ? pos(look.semi) + (look.finger - 1) * .0215 / K : s1.hz ?? pos(2); s1.hz = (s1.hz ?? goal) + (goal - (s1.hz ?? goal)) * C.k(26); const hz = s1.hz, face = on(1.5, hz).y, kn = vw(on(s1.ls, hz).x, face, hz + vib * .0012).add(vd(-cfg.kn[0], cfg.kn[1], 0).multiplyScalar(size)), f = vd(...cfg.lf).normalize(), out = vd(-.1, 0, -1), T = kn.clone().addScaledVector(f, -.085 * size); for (let i = 0; i < 4; i++) { S.miss[0] = hand(B, 'L', T, f, out, C.dir(...cfg.lpole)); if (S.miss[0] > .001 && i) break; T.add(kn.clone().sub(at(B.L_Finger1))); }
    const fu = vd(-.5, 1, 0); for (let i = 1; i <= 4; i++) { const down = look && look.finger >= i && up > .5, main = look && look.finger === i, q = stringAt(look ? look.s : 1, main ? pos(look.semi) + vib * .0022 : hz - (i - 1) * .0245 / K); fing[i] += ((down ? 0 : 1) - fing[i]) * C.k(down ? 34 : 20); if (fs[i].lengthSq() === 0) fs[i].copy(q); fs[i].lerp(q, C.k(34)); const w = vn.localToWorld(q.copy(fs[i])).add(vd(-fing[i] * .008, .0052 + fing[i] * .02, 0).multiplyScalar(size)); tips[i] = w; finger(p, 'L', i, w, fu, size); }
    { const z = Math.max(.375, hz - .022 / K), q = vw(0, .0055, z).add(vd(-.004, -.0085, 0).multiplyScalar(size)); finger(p, 'L', 0, q, vd(-1, -.4, 0), size); }
    // the bow on its string
    const a = lerp(23, -23, s1.s / 3) * D, off = bw.off, nv = V(Math.sin(a), Math.cos(a), 0), dv = V(-Math.cos(a), Math.sin(a), .03 * Math.sin(t * .8) + (cfg.droop || 0)).normalize(), c = vw(...on(s1.s, cfg.bowZ).toArray()), toW = (v) => v.clone().applyQuaternion(vn.quaternion).applyQuaternion(C.gq); c.addScaledVector(toW(nv), (.0012 + off * .05) * size).addScaledVector(toW(dv), -(.03 + bw.u * (cfg.uk || .8)) * cfg.bow * size); { const X = dv, Y = nv.clone().addScaledVector(dv, -nv.dot(dv)).normalize(), Z = X.clone().cross(Y); place(bow, C.local(c), X, Y, Z); bow.quaternion.premultiply(vn.quaternion); }
    const arcQ = bow.quaternion.clone(), arcP = bow.position.clone(); bow.updateMatrixWorld(true); const bp = (x, y, z) => bow.localToWorld(V(x, y, z)), bd = (x, y, z) => V(x, y, z).applyQuaternion(bow.quaternion).applyQuaternion(C.gq);
    const tl = lerp(.1, .5, sm(.02, .5, bw.u)); let hk = bp(.012, .046, -.03), hf = bd(tl, -.35, .85).normalize(), ho = bd(-1, 0, 0);
    // or a finger on the string, the bow hanging from the rest of the hand
    const pl = bw.pluck !== undefined ? Math.exp(-bw.pluck * 7) : 0, ps = vw(...on(s1.s, cfg.pluckZ).toArray()), pull = vd(.8, .45, 0).multiplyScalar((pl * .03 + (bw.pluck === undefined ? .012 : (1 - pl) * .012)) * size), tip2 = ps.clone().add(pull).add(vd(0, .004, 0).multiplyScalar(size)), hf2 = vd(-.72, -.25, -.5).normalize(), hk2 = tip2.clone().addScaledVector(hf2, -.05 * size).add(vd(.1, .045, .02).multiplyScalar(size)), ho2 = vd(-.3, -.1, -1), w2 = pz; hk.lerp(hk2, w2); hf.lerp(hf2, w2).normalize(); ho.lerp(ho2, w2);
    const rest = C.W(V(-.2, S.seat + .13, .2)), dn = cfg.stand ? 0 : 1 - up; if (dn > 0) { hk.lerp(rest, dn); hf.lerp(C.dir(.25, -.35, 1), dn).normalize(); ho.lerp(C.dir(-1, 0, .2), dn); } const T2 = hk.clone().addScaledVector(hf, -.085 * size), pole = C.dir(...cfg.rpole); for (let i = 0; i < 4; i++) { S.miss[1] = hand(B, 'R', T2, hf, ho, pole); if (S.miss[1] > .001 && i) break; T2.add(hk.clone().sub(at(B[w2 > .5 ? 'R_Finger1' : 'R_Finger2']))); }
    // where the bow goes when it isn't on a string: in the hand
    const hang = Math.max(w2, dn); if (hang > .001) { const h = C.local(at(B.R_Finger2)), hx = V(...cfg.hang).normalize(), [x3, y3, z3] = axes(hx.clone().cross(V(0, 1, 0.2)), V(0, 1, .2)), hq = Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(hx, V(0, 1, .2).addScaledVector(hx, -V(0, 1, .2).dot(hx)).normalize(), hx.clone().cross(V(0, 1, .2)).normalize())), fd = hf.clone().applyQuaternion(C.gq.clone().invert()); bow.quaternion.copy(arcQ).slerp(hq, hang); bow.position.copy(arcP).lerp(h.addScaledVector(fd, .035).add(V(0, -.035, 0)).addScaledVector(hx, -.02), hang); bow.updateMatrixWorld(true); }
    const ru = bd(0, 1, .8), curl = (i, x, y, z) => { const q = bp(x, y, z); if (i === 1 && w2 > .5) finger(p, 'R', 1, tip2, vd(.5, 1, .2), size); else finger(p, 'R', i, q, ru, size); }; curl(1, .046, .013, .0085); curl(2, .012, .008, .0105); curl(3, -.012, .009, .0105); curl(4, -.038, .0268, .001); finger(p, 'R', 0, bp(.004, .0125, -.0085), bd(.3, -.4, -1), size);
    C.face(up > .5 ? vw(0, .05, .36) : C.W(V(-.5, .9, 2)), { w: up > .6 ? .06 : .6 });
  }
  return { ...C, C, group, p, S, update, tips, stringPoint: (s, semi) => vw(...stringAt(s, pos(semi)).toArray()), play(x) { P = plan(x, cfg.tune); cur.k = 0; }, get plan() { return P; }, get up() { return C.cur.up; }, set up(x) { C.cur.up = x; } };
}
