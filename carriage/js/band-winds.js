// Carriage: the tiny orchestra: how the winds, the horn, the harp and the drums are played, and who's who.
//   PLAYERS          the thirteen, in the order they're drawn
//   makePlayer(d)    one of them, from the file's own list (band-body.js): { update(t, dt, playing), play(notes), S, nodes }
// Each wind instrument's own space: the origin is where it meets the lips, +z runs down the tube, +y is the side the finger holes are on.
import * as THREE from '../vendor/three.module.js';
import { V, Q, sm, lerp, at, hand, finger, core, order, place, axes, makeBody } from './band-rig.js';
import { fiddler, low } from './band-strings.js';

// ---------- blown ----------
const LADDER = ['1110 1110', '1110 1111', '1110 1100', '1110 1000', '1110 1010', '1110 0000', '1111 0000', '1100 0000', '1100 1000', '1000 0001', '1000 1001', '0000 0001'].map((s) => s.split(' ').map((h) => [...h].map(Number)));
const wood = (six) => (n) => LADDER[(((n - six) % 12) + 12) % 12];
const HARM = [41, 48, 53, 57, 60, 63, 65, 67, 69, 72, 75, 77], VALVE = ['000', '010', '100', '110', '011', '101', '111'], horn = (n) => { const h = HARM.find((x) => x >= n) ?? 77; return [[...VALVE[Math.max(0, Math.min(6, h - n))], '1'].map(Number), [1, 1, 1, 1]]; };
// how each is held. z, y: which way it points, when the player's chest is upright. L, R: k = the first finger's knuckle, f = which way the hand points,
// o = from the first finger to the little one, t = where each finger goes, th = the thumb
const two = (x, r, zl, zr, d = .029) => ({ L: { k: [x + .043, r + .034, zl - .004], f: [-.55, .2, .55], o: [-.35, -.1, 1], up: [.6, 1, -.2], t: [0, 1, 2, 3].map((i) => [x + (i === 3 ? .021 : 0), r + (i === 3 ? -.001 : 0), zl + d * (i === 3 ? 2.3 : i)]), th: [x + .004, -r * .9, zl + .012], tu: [.3, -1, 0], pole: [.75, -1, -.1] }, R: { k: [x - .043, r + .034, zr - .004], f: [.55, .2, .55], o: [.35, -.1, 1], up: [-.6, 1, -.2], t: [0, 1, 2, 3].map((i) => [x - (i === 3 ? .021 : 0), r + (i === 3 ? -.001 : 0), zr + d * (i === 3 ? 2.3 : i)]), th: [x - .004, -r * .9, zr + .012], tu: [-.3, -1, 0], pole: [-.75, -1, -.1] } });
const HOLD = {
  cl: { z: [.03, -.8, .6], y: [0, .6, .8], off: [0, -.001, .002], head: 7, fing: wood(53), ...two(0, .016, .215, .4), rest: { at: [.16, .92, .16], z: [-.33, -.85, .4], y: [.1, .4, 1] } },
  ob: { z: [-.02, -.72, .69], y: [0, .69, .72], off: [0, -.001, .002], head: 5, fing: wood(62), ...two(0, .0135, .2, .385), rest: { at: [.14, .92, .16], z: [-.3, -.85, .42], y: [.1, .4, 1] } },
  fl: { z: [-.95, -.2, .24], y: [.05, 1, .12], off: [0, -.016, .004], head: 3, turn: 9, fing: wood(62), rest: { at: [.1, .74, .3], z: [-.9, .3, .2], y: [.3, 1, .1] },
    L: { k: [.04, .012, .222], f: [-.35, .55, .5], o: [.1, -.15, 1], up: [1, 1, 0], t: [[0, .0145, .235], [0, .0145, .268], [0, .0145, .3], [.024, .004, .3]], th: [-.004, -.0115, .238], tu: [-.6, -1, 0], pole: [.55, -1, .15] }, R: { k: [-.03, .036, .392], f: [.8, .25, .1], o: [-.12, -.05, 1], up: [-.4, 1, 0], t: [[0, .0145, .4], [0, .0145, .426], [0, .0145, .452], [.004, .0135, .482]], th: [.001, -.0125, .405], tu: [-.6, -1, 0], pole: [-.7, -1, -.1] } },
  bn: { z: [-.33, -.94, .02], y: [-.05, .03, 1], off: [0, -.001, .006], head: 3, fing: wood(43), rest: { at: [.04, 1.1, .19], z: [-.33, -.94, .02], y: [-.05, .03, 1] },
    L: { k: [.042, .212, .243], f: [-.6, .15, .5], o: [-.25, -.1, 1], up: [.6, 1, -.2], t: [[-.005, .193, .25], [-.005, .193, .278], [-.005, .193, .306], [.024, .192, .316]], th: [.018, .152, .25], tu: [.8, -1, 0], pole: [.9, -.8, .1] }, R: { k: [-.047, .226, .543], f: [.6, .15, .5], o: [.25, -.1, 1], up: [-.6, 1, -.2], t: [[.002, .1985, .55], [.002, .1985, .579], [.002, .1985, .608], [-.022, .194, .616]], th: [-.012, .142, .56], tu: [-.8, -1, 0], pole: [-.9, -.4, -.5] } },
  hn: { z: [0, -.12, 1], y: [0, 1, .12], off: [0, 0, .001], head: 2, turn: 0, fing: horn, rest: { at: [.02, .9, .13], z: [.1, -.25, 1], y: [.25, 1, .2] },
    L: { k: [.092, -.082, .262], f: [-.5, .12, .5], o: [.05, -1, .1], up: [.7, .1, 1], t: [[.052, -.098, .2675], [.052, -.1195, .2675], [.052, -.141, .2675], [.04, -.166, .262]], th: [.034, -.075, .236], tu: [.5, .6, -.5], pole: [.85, -1, 0] }, R: { k: [-.33, -.275, .035], f: [.18, .9, .3], o: [.25, -.5, .8], up: [-.6, .2, -.8], t: [[-.29, -.24, .062], [-.292, -.262, .082], [-.29, -.287, .1], [-.288, -.312, .113]], th: [-.325, -.315, .02], tu: [-.6, 0, -.8], pole: [-1, -.35, -.5] } },
};
function wind(b, kind, cfg) {
  const H = HOLD[kind], C = core(b, { cueGap: .5, ...cfg }), { p, B, group, S } = C, obj = b.node('obj'); let P = order([]), last = null; const lift = { L: [0, 0, 0, 0], R: [0, 0, 0, 0] }, dq = Q(), iq = Q();
  const n1 = V(), F = { L: [], R: [] };
  function update(t, dt, playing) {
    C.step(t, dt, playing, P); const { up, next } = C, W = (a) => obj.localToWorld(V(...a)), Dr = (a) => V(...a).applyQuaternion(obj.quaternion).applyQuaternion(C.gq);
    const inh = next && next.gap > .16 && playing ? Math.exp(-(((t - next.t + .24) / .15) ** 2)) : 0; C.breath += (inh - C.breath) * C.k(16); const br = C.breath, tn = H.turn || 0;
    C.body([['Spine2', [1, 0, 0], -br * 3 + up * (cfg.hunch || 0)], ['L_Clavicle', [0, 0, 1], up * 3 + br * 5], ['R_Clavicle', [0, 0, 1], -up * 3 - br * 5], ['L_Clavicle', [0, 1, 0], -up * (kind === 'fl' ? 10 : 7)], ['R_Clavicle', [0, 1, 0], up * (kind === 'fl' ? -4 : 7)], ['Spine1', [0, 1, 0], up * tn * .6], ['Neck', [0, 1, 0], up * tn], ['Neck', [1, 0, 0], up * H.head * .5], ['Head', [1, 0, 0], up * H.head * .7 + 3]]);
    // up to the lips, or down in the lap
    const m = C.local(at(b.mouth)), sway = Math.sin(t * .47 + (cfg.phase || 0)) * .04 + C.nod * .06 + C.lean * .05, [x, y, z] = axes(V(H.z[0] + C.sway * .004, H.z[1] + sway, H.z[2] + sway * .6).applyQuaternion(C.sp), V(...H.y).applyQuaternion(C.sp)), [x2, y2, z2] = axes(V(...H.rest.z), V(...H.rest.y)); place(obj, V(...H.rest.at).add(V(0, S.seat - .5, 0)), x2, y2, z2); const q2 = obj.quaternion.clone(), p2 = obj.position.clone(), o = V(...H.off); place(obj, m.addScaledVector(x, o.x).addScaledVector(y, o.y).addScaledVector(z, o.z), x, y, z); obj.quaternion.slerp(q2, 1 - up); obj.position.lerp(p2, 1 - up); obj.position.z += Math.sin(up * Math.PI) * .05; obj.updateMatrixWorld(true);
    // fingers: which are down for this note, a moment before it sounds
    const nn = C.on ? (next && next.t - t < .05 ? next : C.n) : next && next.t - t < .5 ? next : C.n; if (nn) last = H.fing(nn.n); for (const s of ['L', 'R']) { const h = H[s], T = V(), kn = W(h.k), f = Dr(h.f).normalize(), o3 = Dr(h.o), pole = C.dir(...h.pole); T.copy(kn).addScaledVector(f, -.085 * C.size); for (let i = 0; i < 4; i++) { S.miss[s === 'L' ? 0 : 1] = hand(B, s, T, f, o3, pole); T.add(kn.clone().sub(at(B[s + '_Finger1']))); }
      const u = Dr(h.up), nrm = kind === 'hn' ? V(0, 0, 1) : V(0, 1, 0); for (let i = 0; i < 4; i++) { const dn = kind === 'hn' && s === 'R' ? 1 : last ? last[s === 'L' ? 0 : 1][i] : 1; lift[s][i] += ((dn ? 0 : 1) - lift[s][i]) * C.k(dn ? 42 : 30); const q = V(...h.t[i]).addScaledVector(nrm, .0055 + lift[s][i] * (kind === 'hn' ? .009 : .0135) - (kind === 'hn' && s === 'L' && i < 3 ? (1 - lift[s][i]) * .003 : 0)); F[s][i] = obj.localToWorld(q); finger(p, s, i + 1, F[s][i], u, C.size); } finger(p, s, 0, W(h.th).addScaledVector(Dr(h.tu).normalize(), .0065 * C.size), Dr(h.tu), C.size); }
    const see = Math.sin(t * .21 + (cfg.phase || 0) * 2) > .35 ? V(...(cfg.lead || [.8, 1.05, 2])) : V(0, .62, 1.5); C.face(C.W(see), { w: (1 - up) * .55, blow: up > .6 && C.on ? 1 : 0, still: up });
  }
  return { ...C, C, group, p, S, update, obj, play(n) { P = order(n); last = null; }, get plan() { return P; }, get up() { return C.cur.up; }, set up(x) { C.cur.up = x; }, F, lift };
}

// ---------- the harp ----------
const X0 = -.115, COUNT = 34, LOW = 32;                       // strings: white notes from just below the lowest it's asked for
const step = (n) => Math.max(0, Math.min(COUNT - 1, Math.round((n - LOW) * 7 / 12)));
const S0 = V(X0, 1.045, .085), S1 = V(X0, .2, .4), NECK = new THREE.CatmullRomCurve3([[X0, 1.16, .075], [X0, 1.2, .16], [X0, 1.165, .3], [X0, 1.2, .46], [X0, 1.335, .6]].map((p) => V(...p)));
const foot = (i) => { const t = 1 - i / (COUNT - 1); return S0.clone().lerp(S1, .03 + .94 * t); }, head = (i) => NECK.getPointAt(.04 + .9 * (1 - i / (COUNT - 1)) ** .95);
const onString = (n, y) => { const i = step(n), a = foot(i), b = head(i), t = Math.max(.12, Math.min(.88, (y - a.y) / (b.y - a.y))); return a.lerp(b, t); };
function harpist(b, cfg) {
  const C = core(b, cfg), { p, B, group, S } = C; let P = order([]), A = { L: [], R: [] }; const st = { L: { n: 48, y: .84, i: 0 }, R: { n: 72, y: .92, i: 0 } }, tips = {}, f0 = {};
  // share the notes between two hands and their fingers: thumb highest. A hand's chord goes on neighbouring fingers; a run goes finger after finger
  function share(N) {
    A = { L: [], R: [] }; let split = 60; const G = []; for (const n of N) { const g = G.at(-1); if (g && n.t - g.t < .035) g.n.push(n); else G.push({ t: n.t, n: [n] }); }
    G.forEach((g, i) => { const w = []; for (let j = Math.max(0, i - 5); j < Math.min(G.length, i + 6); j++) w.push(...G[j].n.map((q) => q.n)); const lo = Math.min(...w), hi = Math.max(...w); split += ((lo + hi) / 2 - split) * .5; g.n.sort((a, c) => a.n - c.n); let L = g.n.filter((q) => q.n < split), R = g.n.filter((q) => q.n >= split); while (L.length > 4) R.unshift(L.pop()); while (R.length > 4) L.push(R.shift()); for (const [s, k] of [['L', L], ['R', R]]) { if (!k.length) continue; const pv = A[s].at(-1); let f; if (k.length === 1) { const pf = pv ? pv.f[0] : 2, up = pv && k[0].n > pv.n[0]; f = [pv && g.t - pv.t < .8 ? (k[0].n === pv.n[0] ? pf : up ? Math.max(0, pf - 1) : pf >= 3 ? 0 : pf + 1) : 1]; } else f = k.map((_, j) => k.length - 1 - j); A[s].push({ t: g.t, n: k.map((q) => q.n), f }); } });
  }
  function update(t, dt, playing) {
    C.step(t, dt, playing, P); const { up, size } = C; C.body([['Spine', [1, 0, 0], up * 5], ['Spine1', [0, 1, 0], -up * 4], ['L_Clavicle', [0, 1, 0], -up * 14], ['R_Clavicle', [0, 1, 0], up * 10], ['Neck', [0, 1, 0], -up * 9], ['Head', [0, 1, 0], -up * 7], ['Head', [0, 0, 1], up * 4], ['Head', [1, 0, 0], 6 + up * 4]]);
    for (const s of ['L', 'R']) { const L = A[s], h = st[s], sd = s === 'L' ? 1 : -1; if (h.i >= L.length || (L[h.i] && L[h.i].t > t)) h.i = 0; while (h.i < L.length - 1 && L[h.i + 1].t <= t) h.i++; const a = L[h.i], c = a && a.t > t ? a : L[h.i + 1], since = a && a.t <= t ? t - a.t : 9, till = c ? c.t - t : 9;
      // the hand floats toward where its next few notes are
      let nw = 0, nn = 0; for (let j = Math.max(0, h.i); j < Math.min(L.length, h.i + 4); j++) { const q = L[j], w = Math.exp(-Math.abs(q.t - t - .12) * 2.6) + 1e-5; q.n.forEach((x, k) => { nn += (x + (q.f[k] ? (q.f[k] - .8) * 2 : -3.6)) * w; nw += w; }); } const goal = nw ? nn / nw : h.n; h.n += (goal - h.n) * C.k(9); h.y += ((s === 'L' ? lerp(.8, .92, sm(40, 70, h.n)) : lerp(.88, 1.02, sm(60, 88, h.n))) - h.y) * C.k(3);
      const c0 = onString(h.n, h.y), rel = since < .6 ? Math.sin(Math.min(1, since / .55) * Math.PI) * .028 : 0, rest = V(sd * .13, S.seat + .1, .22), kn = V(X0 + sd * (.062 + rel), c0.y + .02, c0.z - .05).lerp(rest, 1 - up), f = V(-sd * .3, lerp(-.3, .22, up), .9).normalize(), out = V(sd * .15, -1, .12).lerp(V(sd, 0, 0), 1 - up), F = C.dir(...f.toArray()), O = C.dir(...out.toArray()), K = C.W(kn.clone()), T = K.clone().addScaledVector(F, -.085 * size); for (let i = 0; i < 4; i++) { S.miss[s === 'L' ? 0 : 1] = hand(B, s, T, F, O, C.dir(sd * .9, -.55, -.2)); T.add(K.clone().sub(at(B[s + '_Finger1']))); }
      // thumb is finger 0, on the higher string; the others go to lower strings, further away
      for (let q = 0; q < 5; q++) { const k = a && since < .3 ? a.f.indexOf(q) : -1, m = c && till < .32 ? c.f.indexOf(q) : -1; let g; const idle = onString(h.n + (q === 0 ? 4.4 : 1.2 - q * 1.7), h.y + (q === 0 ? .03 : .012 - q * .021)).add(V(sd * .016, 0, -.004)); const pluck = (n) => onString(n, h.y + (q === 0 ? .03 : .012 - q * .021)).add(V(sd * .005, 0, 0)); if (k >= 0) { g = pluck(a.n[k]); const e = sm(0, .09, since); g.add(V(sd * .024 * e, q === 0 ? .012 * e : -.004 * e, (q === 0 ? .012 : -.034) * e)); g.lerp(idle, sm(.1, .3, since)); if (m >= 0) g.lerp(pluck(c.n[m]), sm(.2, .03, till)); } else if (m >= 0) g = idle.clone().lerp(pluck(c.n[m]), sm(.3, .05, till)); else g = idle; const id = s + q; if (!f0[id]) f0[id] = g.clone(); f0[id].lerp(g, C.k(60)); const w = C.W(f0[id].clone()).lerp(q ? C.W(kn.clone().add(V(-sd * (q - 1) * .022 * 0 + sd * (q - 1.5) * .02, -.035, .06))) : C.W(kn.clone().add(V(-sd * .035, -.02, .03))), 1 - up); tips[id] = { w, n: m >= 0 && till < .04 ? c.n[m] : null }; finger(p, s, q, w, q ? C.dir(sd * 1, .2, .5) : C.dir(sd * .5, 1, 0), size); } }
    C.face(up > .5 ? C.W(V(X0, .98, lerp(.2, .4, sm(80, 40, st.L.n)))) : C.W(V(.5, .9, 2)), { w: up > .6 ? .12 : .6 });
  }
  return { ...C, C, group, p, S, update, tips, onString, play(n) { P = order(n); share(P.notes); st.L.i = st.R.i = 0; }, get plan() { return P; }, get up() { return C.cur.up; }, set up(x) { C.cur.up = x; } };
}

// ---------- the things he drums on ----------
const AT = { drum: V(.4, .86, .4), tri: V(-.6, 1.12, .36), cym: V(.2, 1.16, .74), g0: V(.2, .9, .5), g1: V(-.4, .9, .5), wood: V(.0, .893, .355) }, MATCH = .3;
const barAt = (n) => AT.g0.clone().lerp(AT.g1, (n - 84) / 17);
function drummer(b, cfg) {
  const C = core(b, cfg), { p, B, group, S } = C, st = { L: b.node('L'), R: b.node('R') }; let P = order([]), H = { L: [], R: [] }; const idle = { L: V(.32, 1.0, .4), R: V(-.16, 1.03, .42) }, cur = { L: 0, R: 0 }, tipNow = {};
  function share(N) {
    H = { L: [], R: [] }; const last = { L: -9, R: -9 }; let turn = 0; const put = (s, t, at, hard, kind) => { H[s].push({ t, at, hard, kind }); last[s] = t; };
    const isDrum = (n) => (n.hit === 'drum' || n.hit === 'big' ? 0 : 1); // (the drum is on the left and belongs to the left hand: the right arm can't get across)
    for (const n of N.slice().sort((a, b) => a.t - b.t || isDrum(a) - isDrum(b))) { const hard = .35 + .65 * n.loud; if (n.hit === 'swell') { for (let i = 0; i < 40; i++) put(i % 2 ? 'R' : 'L', n.t + i * .075, AT.cym.clone().add(V(i % 2 ? -.12 : .12, .004, -.05)), .12 + .3 * i / 40, 'cym'); last.L = last.R = -9; continue; }
      const at = n.hit === 'drum' || n.hit === 'big' ? AT.drum.clone().add(V((turn % 2) * .06 - .03, .002, -.03)) : n.hit === 'tri' || n.hit === 'tring' ? AT.tri.clone().add(V(.035, -.053, 0)) : n.hit === 'wood' ? AT.wood.clone().add(V((turn % 2) * .07 - .035, .001, 0)) : n.hit === 'soft' ? AT.cym.clone().add(V(-.1, .004, -.06)) : barAt(n.n || 90).add(V(0, .001, 0)); let s = at.x > .12 ? 'L' : 'R'; if (isDrum(n) && n.t - last[s] < .3 && at.x > -.45) { const o = s === 'L' ? 'R' : 'L'; if (n.t - last[o] > n.t - last[s]) s = o; } turn++; put(s, n.t, at, hard, n.hit || 'bar'); } // (in a roll, the hand that is wanted somewhere else leaves in good time, and the other keeps the roll going)
    for (const s of 'LR') H[s] = H[s].filter((h) => h.kind !== 'cym' || !H[s].some((o) => o.kind !== 'cym' && Math.abs(o.t - h.t) < .34)).sort((a, c) => a.t - c.t);
  }
  // where a match head is: it falls on its mark at the very moment of the sound, and springs off
  function tipAt(s, t) { const L = H[s]; let i = cur[s]; if (i >= L.length || (L[i] && L[i].t > t)) i = 0; while (i < L.length - 1 && L[i + 1].t <= t) i++; cur[s] = i; const a = L[i] && L[i].t <= t ? L[i] : null, c = a ? L[i + 1] : L[0], ga = a ? t - a.t : 99, gc = c ? c.t - t : 99, hover = (e) => (e.kind === 'tri' || e.kind === 'tring' ? V(.1, .05, -.06) : V(0, .13, -.03)); let q;
    if (a && c && c.t - a.t < 1.1) { const g = c.t - a.t, k = sm(.1, .9, ga / g), h = Math.min(1, .2 + g * 1.1); q = a.at.clone().lerp(c.at, k); const e = sm(0, .1 + g * .12, ga) * sm(0, .07 + g * .12, gc); q.addScaledVector(hover(k < .5 ? a : c), e * h * (.6 + .7 * c.hard)); return q; }
    q = idle[s].clone(); if (a && ga < .9) { const k = sm(.3, .9, ga); q = a.at.clone().addScaledVector(hover(a), sm(0, .22, ga)).lerp(idle[s], k); } if (c && gc < .9) { const k = sm(.9, .35, gc), e = c.at.clone().addScaledVector(hover(c), sm(0, .13, gc) * (.7 + .6 * c.hard)); q.lerp(e, k); } return q; }
  function update(t, dt, playing) {
    C.step(t, dt, playing, P); const { up, size } = C, T0 = tipAt('L', t), T1 = tipAt('R', t); if (!playing) { T0.copy(idle.L); T1.copy(idle.R); } const busy = T1.x < -.45 ? 1 : 0; C.busy = (C.busy || 0) + (busy - (C.busy || 0)) * C.k(5); C.body([['Spine', [1, 0, 0], 7], ['Spine1', [0, 1, 0], -C.busy * 10], ['Spine2', [1, 0, 0], 2], ['Head', [1, 0, 0], 12], ['Neck', [0, 1, 0], -C.busy * 14]]);
    for (const [s, T] of [['L', T0], ['R', T1]]) { const sd = s === 'L' ? 1 : -1, sh = C.local(at(B[s + '_UpperArm'])), d = V(T.x - (sh.x + sd * .1), 0, T.z - (sh.z + .02)).normalize(); d.y = -.32 + (T.y - idle[s].y) * .5; if (T.x < -.45) d.y = -.05; d.normalize(); if (!tipNow[s]) tipNow[s] = T.clone(); tipNow[s].lerp(T, C.k(90)); const X = V(0, 1, 0).cross(d).normalize(), Y = d.clone().cross(X); const m = new THREE.Matrix4().makeBasis(X, Y, d); st[s].quaternion.setFromRotationMatrix(m); st[s].position.copy(T).addScaledVector(d, -MATCH).addScaledVector(Y, .0095); st[s].updateMatrixWorld(true);
      const g = (x, y, z) => st[s].localToWorld(V(x, y, z)), gd = (x, y, z) => V(x, y, z).applyQuaternion(st[s].quaternion).applyQuaternion(C.gq), kn = g(-sd * .012, .03, .062), F = gd(sd * -.25, -.12, 1).normalize(), O = gd(sd, .1, -.15), W = kn.clone().addScaledVector(F, -.085 * size); for (let i = 0; i < 4; i++) { S.miss[s === 'L' ? 0 : 1] = hand(B, s, W, F, O, C.dir(sd * .9, -.8, -.4)); W.add(kn.clone().sub(at(B[s + '_Finger1']))); } const u = gd(sd * .4, 1, .4); finger(p, s, 1, g(sd * .0085, -.004, .105), u, size); finger(p, s, 2, g(sd * .008, -.011, .082), u, size); finger(p, s, 3, g(sd * .004, -.013, .06), u, size); finger(p, s, 4, g(sd * .002, -.0135, .04), u, size); finger(p, s, 0, g(-sd * .0095, .001, .098), gd(-sd, .6, 0), size); }
    const next = [...'LR'].map((s) => H[s][cur[s] + 1] || H[s][cur[s]]).filter(Boolean).sort((a, c) => Math.abs(a.t - t) - Math.abs(c.t - t))[0]; C.face(playing && next ? C.W(next.at.clone().add(V(0, .1, 0))) : C.W(V(-.5, 1.4, 3)), { w: .25, shutOk: false });
  }
  return { ...C, C, group, p, S, update, sticks: st, tipAt, hits: () => H, play(n) { P = order(n); share(P.notes); cur.L = cur.R = 0; }, get plan() { return P; }, get up() { return C.cur.up; }, set up(x) { C.cur.up = x; } };
}

// ---------- who they are ----------
export const PLAYERS = ['v1', 'v2', 'v3', 'va', 'vc', 'cb', 'hp', 'fl', 'ob', 'cl', 'bn', 'hn', 'pc'];
const fid = {
  v1: { sz: .92, neck: [.05, -.016, .062], seat: .5, feet: [[.15, .1, .3], [-.13, .1, .2]] }, v2: { sz: .92, neck: [.05, -.016, .062], seat: .5, feet: [[.17, .1, .26], [-.14, .1, .3]], phase: 1.7, tint: 0xd9a27a }, v3: { sz: 1, neck: [.056, -.02, .07], seat: .53, feet: [[.17, .1, .34], [-.2, .1, .2]], phase: 3.1, tint: 0x9a5a3a }, va: { sz: 1.06, neck: [.052, -.018, .06], seat: .49, feet: [[.13, .1, .22], [-.17, .1, .3]], phase: 4.4, tint: 0xffc890, tune: { open: [48, 55, 62, 69] } } };
const lows = {
  vc: { k: 2.13, ky: 2.75, pin: .37, deep: .018, tint: 0xe08a58, foot: [-.02, 0, .44], lean: [.105, 1, -.25], top: [.05, .2, 1], bowZ: .197, pluckZ: .26, bow: .98, tune: { open: [36, 43, 50, 57], low: 3 }, kn: [.046, .046], lf: [.62, .42, -.12], lpole: [.9, -.25, .1], rpole: [-.9, -.5, -.3], hang: [-.35, -.3, .85], twist: 9, stoop: 7, head: [-8, -5], seat: .53, feet: [[.27, .1, .3], [-.29, .1, .27]], knee: [[.75, .35, 1], [-.75, .35, 1]], phase: 5.3 },
  cb: { k: 2.6, ky: 3.4, pin: .42, deep: .02, tint: 0xb06a42, foot: [.09, 0, .37], lean: [.1, 1, -.12], top: [-.25, .1, 1], bowZ: .2, pluckZ: .245, bow: 1.02, tune: { open: [28, 33, 38, 43], low: 2 }, kn: [.046, .048], lf: [.62, .42, -.12], lpole: [.9, -.35, .1], rpole: [-.9, -.3, -.4], hang: [-.35, -.75, .5], twist: 12, stoop: 9, head: [8, -3], uk: .62, stand: true, seat: .875, back: -.08, feet: [[.17, .1, -.02], [-.2, .1, .06]], knee: [[.1, .1, 1], [-.1, .1, 1]], swayBy: .6, phase: 2.2 },
};
const sits = {
  hp: { seat: .53, feet: [[.17, .1, .24], [-.24, .1, .26]], knee: [[.3, .5, 1], [-.6, .4, 1]], phase: .8, swayBy: .5 }, fl: { seat: .5, feet: [[.14, .1, .28], [-.13, .1, .22]], phase: 2.9 }, ob: { seat: .54, feet: [[.17, .1, .26], [-.18, .1, .32]], phase: 4.9, hunch: 2 }, cl: { seat: .53, feet: [[.2, .1, .24], [-.16, .1, .34]], phase: .3, hunch: 2 }, bn: { seat: .55, feet: [[.22, .1, .3], [-.24, .1, .28]], phase: 3.7, swayBy: .6 }, hn: { seat: .5, feet: [[.16, .1, .3], [-.19, .1, .22]], phase: 1.1 }, pc: { stand: true, seat: .88, back: -.12, feet: [[.17, .1, -.1], [-.17, .1, -.04]], knee: [[.1, .1, 1], [-.1, .1, 1]], phase: 5.9 },
};
export function makePlayer(d) {
  const id = d.id, b = makeBody(d), nodes = d.nodes.map((n) => { if (n === 'still') return b.group; const o = new THREE.Object3D(); o.name = n; b.group.add(o); return o; }); b.node = (n) => nodes[d.nodes.indexOf(n)]; let q;
  if (fid[id]) { const c = fid[id], violin = b.node('violin'), bow = b.node('bow'); violin.scale.setScalar(c.sz); bow.scale.setScalar(c.sz); q = fiddler({ ...b, violin, bow }, c); }
  else if (lows[id]) q = low({ ...b, violin: b.node('violin'), bow: b.node('bow') }, lows[id]);
  else q = id === 'hp' ? harpist(b, sits.hp) : id === 'pc' ? drummer(b, sits.pc) : wind(b, id, sits[id]);
  q.id = id; q.list = b.list; q.nodes = nodes; return q;
}
