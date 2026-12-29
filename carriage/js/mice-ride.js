// Carriage, the mice: riding a tunnel on your skateboard. How you skate is in mice-skate.js; this puts it on the screen: the keys, the bends, the camera
// behind you, the mouse ahead that shows you the way, the sounds and the points, and in and out of the leap. makeRide is called once, by mice.js,
// with A (what main.js gave it: keys, snd() and help() are used here), Y (where you've got to) and made (the tunnel, mice-make.js).
// It gives back: enter() you're in; sliding(dt, act) and leaping(dt), each frame of those two; leave(how) you're on your way out; key(e) a key's gone down.
//
// mice-skate.js works in a straightened tunnel: [across from the half-pipe's middle, up, minus how far along]. put() bends a place back to where it
// really is. A mouse is drawn by standing a little platform (stage) in the tunnel where it is, turned the way the tunnel goes, and putting it on that.
import * as THREE from '../vendor/three.module.js';
import { clamp, damp, lerp, wrap } from './util.js';
import { LEAPS, WAYS, real, zOf } from './mice-vents.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z), v3 = (a) => V3(a[0], a[1], a[2]);

export function makeRide({ A, Y, made }) {
  const { keys } = A; let K = null, S = null, skater = null;                 // (you: what mice-skate.js made, and what it knows)
  const mid = (way, s) => (made.ride.sk.tubeAt(way, s) ? 0 : made.ride.track.runAt(s).x), path = (way) => made.ride.track.ways[way];
  // a place in the straightened tunnel, where it really is
  const put = (way, p) => { const w = path(way), s = clamp(-p[2], 0.4, w.len - 0.4); return w.put(s, p[0] + mid(way, s), p[1]); };
  // a direction there, really
  const turned = (way, s, v) => { const { add, mul } = made.kit, f = path(way).at(clamp(s, 0, path(way).len)); return add(add(mul(f.R, v[0]), mul(f.N, v[1])), mul(f.T, -v[2])); };

  // ---------- standing a mouse in the tunnel ----------
  const basis = new THREE.Matrix4();
  function stand(rig, S, dt) {
    const s = clamp(S.s, 0.1, path(S.way).len), f = path(S.way).at(s), back = (p) => [p[0], p[1], p[2] + s];
    rig.stage.position.copy(v3(path(S.way).put(s, mid(S.way, s), 0))); rig.stage.quaternion.setFromRotationMatrix(basis.makeBasis(v3(f.R), v3(f.N), v3(f.T).negate()));
    if (rig.of !== S) { rig.of = S; rig.S = Object.create(S, { p: { writable: true, value: null }, body: { writable: true, value: null }, board: { writable: true, value: null } }); }
    rig.S.p = back(S.p); rig.S.body = S.body && { ...S.body, p: back(S.body.p) }; rig.S.board = S.board && { ...S.board, p: back(S.board.p) }; rig.rider.update(dt, rig.S);
    // its shadow, on whatever's under it
    const down = S.mode === 'bail' && S.body ? S.body.p : S.p, q = made.ride.sk.ground(S.way, down), h = Math.max(0, q.gap) + S.hop, m = rig.shade; m.visible = h < 16 && S.mode !== 'slip' && (S.mode !== 'air' || !S.vert || down[1] < made.ride.track.runAt(s).lip);
    if (m.visible) { const at = back(down).map((v, i) => v - q.n[i] * (Math.max(-0.5, q.gap) - 0.07)); m.position.set(...at); m.quaternion.setFromUnitVectors(V3(0, 0, 1), v3(q.n)); m.scale.setScalar(1.5 + h * 0.12); m.material.opacity = 0.62 * clamp(1 - h / 16, 0, 1); }
  }

  // ---------- in and out ----------
  function enter() {                                                  // you're in: a mouse, already rolling
    const { sk } = made.ride; getSounds(); K = sk.makeSkater(); S = K.S; S.live = true; K.place(3, 24); skater = made.self;
    Object.assign(Y, { state: 'mouse', m: S, way: 'main', wide: 118, fade: 0, sink: 0, roll: 0, shake: 0, yaw: 0, pitch: 0, looked: 9, slide: 0, speed: 24 });
    C.p = null; skater.stage.visible = true; skater.stage.scale.setScalar(1); G.K = null; made.hud.start(made.ride.k); follow(0.016); stand(skater, S, 0.016); A.help();
  }
  function getSounds() { if (!made.snd && A.snd()) made.snd = new made.kit.MiceSound(A.snd()); if (made.snd && !made.wheels) made.wheels = made.kit.boardSound(made.snd); }
  // how: 'main' the far end, 'side' the hidden way, 'back' you gave up: out of the vent you came in by
  function leave(how) {
    if (how === 'back') { skater.stage.visible = false; } if (S.names.length) heard({ what: 'done', names: S.names }); S.names = []; made.hud.end();
    Object.assign(Y, { state: 'squeeze', t: 0, how, near: [...Y.eye], sink: 0, roll: 0 }); if (made.snd) made.snd.strain(); A.help();
  }
  // (squeezing out: you shoot ahead of the camera, through the slats)
  function going(dt) { const f = path(S.way).at(path(S.way).len); skater.stage.position.addScaledVector(v3(f.T), 30 * dt); skater.stage.scale.multiplyScalar(Math.exp(-5 * dt)); }

  // ---------- keys ----------
  const hold = { grab: false }; addEventListener('mousedown', (e) => { if (e.button === 2 && Y.state === 'mouse') hold.grab = true; }); addEventListener('mouseup', (e) => { if (e.button === 2) hold.grab = false; });
  addEventListener('blur', () => { hold.grab = false; }); addEventListener('contextmenu', (e) => { if (Y.state !== 'out') e.preventDefault(); });
  const held = () => ({ turn: keys.has('KeyD') - keys.has('KeyA'), push: keys.has('KeyW'), brake: keys.has('KeyS'), crouch: keys.has('Space'), grind: keys.has('ShiftLeft'), grab: hold.grab || keys.has('KeyQ'), manual: keys.has('KeyE') });
  function key(e) {
    if (Y.state !== 'mouse') return; const down = (c) => e.code === c || keys.has(c);
    // (an arrow does its trick there and then. Two together are the ones in between)
    if (e.code.startsWith('Arrow')) { const v = down('ArrowUp') ? 'up' : down('ArrowDown') ? 'down' : '', h = down('ArrowLeft') ? 'left' : down('ArrowRight') ? 'right' : ''; if (made.kit.FLICKS[v + h]) K.flick(v + h, !!(v && h)); }
    if (e.code === 'ShiftLeft') K.grindTap(); if (e.code === 'KeyX') leave('back');
    if (e.code === 'KeyR' && S.mode !== 'slip') { made.hud.hear({ what: 'bail', why: '', names: [] }); S.names = []; K.place(S.s, 12, S.way); C.p = null; Y.fade = 0.7; }
  }

  // ---------- what's happened ----------
  function heard(e) {
    const { draw } = made.ride, wheels = made.wheels, puff = (n, wide = 6, k = 0.7) => { const at = put(S.way, S.mode === 'bail' && S.body ? S.body.p : S.p); draw.spray(at, turned(S.way, S.s, S.v).map((x) => x * k), n, wide); };
    const level = made.hud.hear(e); if (wheels) { wheels.does(e); if (level >= -1) wheels.does({ what: 'cool', level }); }
    if (e.what === 'land') { skater.rider.hit(3 + e.k * 7); Y.shake = Math.max(Y.shake, e.k * (e.vert ? 0.3 : 0.9)); puff(4 + e.k * 12, 9); } if (e.what === 'push') puff(2, 3); if (e.what === 'pop') puff(4);
    if (e.what === 'bail' && !e.soft) puff(18, 10); if (e.what === 'thud') puff(6, 7, 0); if (e.what === 'way') { C.p = null; Y.fade = 0.8; }
  }

  // ---------- the camera ----------
  // It follows from behind. Off the top of a wall it waits, then swings round to face the way you'll come down. In a pipe it keeps near the middle, and you go round it.
  // All of it is worked out in the straightened tunnel, and bent with everything else
  const OUT = 1.2;
  const C = { p: null, at: null, h: 0, far: 9, tube: 0, way: 0, tilt: 0 };
  function follow(dt) {
    const { sk, track } = made.ride, { sub, add, mul, cross, dot, unit } = made.kit, [x, y, z] = S.mode === 'bail' && S.body ? sub(S.body.p, [0, 1, 0]) : S.p, s = S.s, tube = sk.tubeAt(S.way, s), fresh = !C.p, sp = Math.hypot(...S.v), vx = S.v[0], vz = S.v[2], hs = Math.hypot(vx, vz);
    C.tube = fresh ? +tube : damp(C.tube, +tube, 5, dt); Y.looked += dt; if (Y.looked > 0.7) { Y.yaw = damp(Y.yaw, 0, 3, dt); Y.pitch = damp(Y.pitch, 0, 3, dt); }
    let want = 0, quick = 4.2; const steep = S.mode === 'ground' && S.n[1] < 0.5;
    if (!tube) { if (S.mode === 'air' && S.vert) { want = S.v[1] < 9 ? Math.atan2(S.vert * 14, -vz * 0.7) : C.h; quick = 3.4; } else if (steep) { want = Math.atan2(-(S.v[1] > 0 ? -S.n[0] * 14 : S.n[0] * 14), -vz); quick = 3.4; } else if (hs > 3 && S.mode !== 'slip') want = Math.atan2(-vx, -vz); else if (S.mode === 'ground') want = Math.atan2(-S.fwd[0], -S.fwd[2]); }
    if (fresh) C.h = want; else { const d = wrap(want - C.h); C.h = wrap(C.h + clamp(d * (1 - Math.exp(-quick * dt)), -4.2 * dt, 4.2 * dt)); }
    const h = C.h + Y.yaw, fx = -Math.sin(h), fz = -Math.cos(h), u = tube ? null : track.runAt(s), lip = u ? u.lip : 0, over = S.vert ? Math.max(0, y - lip) : 0; C.far = damp(C.far, 8.8 + clamp(sp - 20, 0, 22) * 0.07 + over * 0.25, 3, dt);
    // out in the open
    let to = [x - fx * C.far, y * 1 + 4.7 - Y.pitch * 5, z - fz * C.far], at = [x + fx * 3.2, y + 2.2 + (steep && S.v[1] > 0 ? 2.5 : 0), z + fz * 3.2];
    // (not out over the platforms, where the ribs and the scenery would be in the way: what it can't have sideways it takes behind you)
    if (u) { const most = u.wide + OUT, sx = clamp(to[0], -most, most), cut = Math.abs(to[0] - sx); if (cut > 0) { const flat = Math.abs(sx - x), back = Math.sqrt(Math.max(0, C.far * C.far - flat * flat)); to = [sx, to[1], z + Math.max(back, to[2] - z)]; } }
    // in a pipe
    const r = tube ? sk.sizeAt(S.way, s) : 7, l = Math.hypot(x, y) || 1, a = [x / l, y / l], in1 = Math.min(1, r / 7.1); const toP = [a[0] * 2.1 * in1 - Math.sin(Y.yaw) * 2, a[1] * 2.1 * in1 + 0.5 - Y.pitch * 2, z + 8 * Math.max(0.75, Math.cos(Y.yaw))], atP = [a[0] * l * 0.68 + Math.sin(Y.yaw) * -7, a[1] * l * 0.68 + Y.pitch * 6, z - 5];
    if (C.tube > 0.001) { const k = tube ? 1 : C.tube; if (tube || Math.abs(x) < 8) { to = to.map((v, i) => lerp(v, toP[i], k)); at = at.map((v, i) => lerp(v, atP[i], k)); } }
    if (fresh) { C.p = to; C.at = at; } else {
      // (carried along with you, so it doesn't fall behind when you're quick)
      if (S.mode !== 'bail') { const along = tube ? 0.88 : 0.62; C.p = [C.p[0] + S.v[0] * dt * 0.62 * (tube ? 0.2 : 1), C.p[1] + S.v[1] * dt * 0.62 * (tube ? 0.2 : 1), C.p[2] + S.v[2] * dt * along]; C.at = [C.at[0] + S.v[0] * dt * 0.8 * (tube ? 0.5 : 1), C.at[1] + S.v[1] * dt * 0.8 * (tube ? 0.5 : 1), C.at[2] + S.v[2] * dt * (tube ? 0.92 : 0.8)]; }
      const k = 1 - Math.exp(-9 * dt), k2 = 1 - Math.exp(-13 * dt); C.p = C.p.map((v, i) => v + (to[i] - v) * k); C.at = C.at.map((v, i) => v + (at[i] - v) * k2);
    }
    // never outside: not through a wall, the roof, the floor or the round of a pipe
    const cs = clamp(-C.p[2], 0.6, path(S.way).len - 0.6); let c = [C.p[0], C.p[1], -cs];
    if (sk.tubeAt(S.way, cs)) { const most = sk.sizeAt(S.way, cs) - 1.5, d = Math.hypot(c[0], c[1]); if (d > most) c = [c[0] * most / d, c[1] * most / d, c[2]]; }
    else {
      const q = track.runAt(cs); c[1] = Math.min(c[1], q.t - 1.2); c[0] = clamp(clamp(c[0], -q.wide - OUT, q.wide + OUT), q.l - q.x + 1.4, q.r - q.x - 1.4); // (when you've dropped back in and it's still out over the platform, the edge would hide you: it comes in over the edge, and up, till it can see your middle)
      if (!tube) { const m0 = Math.abs(x + S.n[0] * 2 * (S.mode === 'ground')), my = y + (S.mode === 'ground' ? S.n[1] * 2 : 2), a = Math.abs(c[0]), lipy = q.lip + 0.9, side = c[0] < 0 ? -1 : 1; if (a > q.wide - 0.5 && my < lipy && m0 < q.wide + 0.5) { const low = clamp((lipy - my) / 2.5, 0, 1); c[0] = side * lerp(a, Math.min(a, q.wide - 1), low); const out = Math.abs(c[0]) - q.wide, room = Math.max(0.6, q.wide - (x * side > 0 ? m0 : 0)); c[1] = clamp(Math.max(c[1], lipy + (out > 0 ? (lipy - my) * out / room : 0)), -99, q.t - 1.2); } }
      const g = sk.ground(S.way, c); if (g.gap < 1.7 && g.kind !== 'deck' && c[1] < q.lip) { const p = add(c, mul(g.n, 1.7 - g.gap)); c = [p[0], p[1], c[2]]; } else if (g.kind === 'deck' && g.gap < 1.7) c[1] = q.lip + 1.7;
    }
    // (eased, so that being pushed off a wall is never a jolt)
    const off = [c[0] - C.p[0], c[1] - C.p[1], c[2] - C.p[2]], ek = 1 - Math.exp(-12 * dt); C.off = fresh || !C.off ? off : C.off.map((v, i) => v + (off[i] - v) * ek); c = [C.p[0] + C.off[0], C.p[1] + C.off[1], -clamp(-C.p[2] - C.off[2], 0.6, path(S.way).len - 0.6)];
    // (and this much is never given up, eased or not)
    { const s1 = -c[2]; if (sk.tubeAt(S.way, s1)) { const most = sk.sizeAt(S.way, s1) - 0.7, d = Math.hypot(c[0], c[1]); if (d > most) c = [c[0] * most / d, c[1] * most / d, c[2]]; } else { const q = track.runAt(s1); c[1] = Math.min(c[1], q.t - 0.6); c[0] = clamp(c[0], q.l - q.x + 0.7, q.r - q.x - 0.7); const g = sk.ground(S.way, c); if (g.gap < 0.8) { const p = add(c, mul(g.n, 0.8 - g.gap)); c = [p[0], p[1], c[2]]; } } }
    Y.cam = c; const eye = put(S.way, c), look = unit(sub(put(S.way, C.at), eye)), N = path(S.way).at(cs).N, lean = tube ? Math.atan2(x, -y) : 0; C.tilt = damp(C.tilt, Math.sin(lean) * 0.32, 5, dt);
    let side = unit(cross(look, Math.abs(dot(look, N)) > 0.97 ? path(S.way).at(cs).T : N)), up = cross(side, look); const cs2 = Math.cos(C.tilt), sn = Math.sin(C.tilt); [side, up] = [add(mul(side, cs2), mul(up, sn)), sub(mul(up, cs2), mul(side, sn))];
    Y.eye = eye; Y.face = { look, side, up }; Y.wide = damp(Y.wide, 68 + clamp(sp - 22, 0, 24) * 0.55 + C.tube * 9, 4, dt); Y.shake = damp(Y.shake, 0, 7, dt);
  }

  // ---------- the mouse that shows you the way ----------
  const G = { K: null, drive: null, squeak: 2 };
  function lead(dt) {
    const g = made.guide, sk = made.ride.sk; if (S.way !== 'main') { g.stage.visible = false; return; }
    if (!G.K) { G.K = sk.makeSkater(); G.K.place(S.s + 20, 26); G.drive = sk.makeDriver(G.K, { bold: 0.5 }); }
    const q = G.K.S, gap = q.s - S.s, end = path('main').len;
    // it keeps a little way ahead: quicker if you're catching it, and it stops to wait if you're not. Go by it and it catches you up from in front
    q.wait = gap > 34; if (gap < -14 && !q.out) G.K.place(S.s + 60, 20); if (gap > 130 && !made.ride.track.leaps.some((l) => S.s < l.z && q.s > l.a)) G.K.place(S.s + 34, 10);
    G.K.step(G.drive(dt), dt * clamp(1 + (20 - gap) * 0.035, 0.6, 1.7)); G.squeak -= dt;
    for (const e of q.events.splice(0)) { if (e.what === 'land') g.rider.hit(3 + e.k * 7); if (made.snd && gap < 40 && (e.what === 'bail' || e.what === 'lip') && G.squeak < 0) { G.squeak = 2; made.snd.squeak(0.05); } }
    g.stage.visible = !q.out && q.s < end - 4 && gap < 170; if (g.stage.visible) { g.rider.thin(gap > 45 ? 5 : 12); stand(g, q, dt); }
  }

  // ---------- skating ----------
  let lastKey = 0;
  function sliding(dt, act) {
    const { track } = made.ride; getSounds();
    if (act) { K.step(Y.auto ? { ...held(), ...Y.auto(dt, S, K) } : held(), dt); for (const e of S.events.splice(0)) heard(e); }
    if (S.leap) {
      const [x, y, u, w] = LEAPS[Y.k][1]; made.leap.start(track, S.leap, (p) => real(p, Y.k), V3(x, y, zOf(Y.k, u)), WAYS[w]);
      Y.state = 'leap'; Y.t = 0; Y.did = false; if (made.snd) made.snd.slower(); A.help(); return;
    }
    if (S.way !== Y.way) { Y.way = S.way; C.p = null; } Y.speed = Math.hypot(...S.v); Y.slide = damp(Y.slide, S.mode === 'ground' ? 1 : 0, 12, dt);
    if (S.mode === 'grind' && act) made.ride.draw.spray(put(S.way, S.p), turned(S.way, S.s, S.v).map((q) => q * 0.4), dt * 30, 5);
    // inside the piano, rolling plays it: every little way along is a note, higher the further up the wall you are
    if (made.ride.theme.sound === 'piano' && made.snd && S.mode !== 'air' && Math.floor(S.s / 7) !== lastKey) {
      lastKey = Math.floor(S.s / 7); const u = track.partAt(S.s).tube ? { low: -7, lip: 6 } : track.runAt(S.s), scale = [43, 46, 48, 50, 53, 55, 58, 62, 65, 67, 70, 74, 79], i = clamp(Math.floor((S.p[1] - u.low) / (u.lip - u.low) * scale.length), 0, 12);
      if (!made.music.key(i)) made.snd.piano(scale[i], undefined, 0.05);
    }
    if (act) { follow(dt); lead(dt); stand(skater, S, dt); } if (S.out) leave(S.out);
  }

  // the leap, which mice-leap.js does; then you're skating again, on the far side
  function leaping(dt) {
    const over = dt && made.leap.step(dt), l = S.leap; if (dt && !Y.did && made.leap.k > 0.2) { Y.did = true; if (S.names.length === 1 && S.names[0] === 'Ollie') S.names.length = 0; K.did(made.leap.trick); for (const e of S.events.splice(0)) heard(e); made.hud.big(made.leap.trick); }
    if (over) {
      made.leap.stop(); K.landed(l, true); C.p = null; C.tube = 1; Object.assign(Y, { state: 'mouse', wide: 100, fade: 1, yaw: 0, pitch: 0 }); if (made.snd) made.snd.quicker(); follow(0.016); stand(skater, S, 0.016); A.help();
      if (G.K) { const q = G.K.S; if (q.s < S.s + 8) G.K.place(S.s + 24, 26); }
    }
  }
  return { enter, sliding, leaping, leave, going, key };
}
