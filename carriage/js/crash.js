// Carriage: the train crash, seen from wherever you are. It can begin at any moment, whatever you're doing, and it never cuts away from you.
// main.js fetches this file only when it's wanted: makeCrash(A) starts it, and then frame(dt) is asked first, every frame. For the first
// few seconds it says no (the game carries on as usual, with something wrong in it); from the moment the brake comes on it says yes, and draws everything itself.
//   first   the lamps dip, and a whistle begins at the front that doesn't stop
//   brake   you're pulled out of what you were doing; then the cars ahead go, one after another, each nearer
//   over    your car goes over on its side, slides, and is struck back up
//   black   nothing but a ringing. Behind it the train is laid out as it will lie
//   wake    the same car, leaning over, everything still
//   call    what you could say, as always; and nobody answers
//   climb   your eyes shut; glass underfoot
//   out     in the grass beside it. The hours go by: the lit windows go out, night, dawn. Nobody else comes
//   end     dark; The End; and when you're ready, the page begins again
// Once you're outside there's music, written to the seconds of 'out' (score.js): the fire, a silence, each cat, the sun. It rings on under The End.
// crash-let-go.js: leaving whatever you were doing. crash-bodies.js: the people. crash-debris.js: what flies about, the dust.
// crash-outside.js: the wreck, and where it lies. crash-sound.js: its sounds. Nothing's saved from the moment you're pulled out.
import * as THREE from '../vendor/three.module.js';
import { L_OUT } from './layers.js';
import { makeTalkBox } from './talk.js';
import { carAt, carFront, CX, LEN, lineAt, vaultY, XC, XK, XW } from './train-measure.js';
import { terrainH } from './world-line.js';
import { SKY_U, hazy } from './sky.js';
import { makeBodies } from './crash-bodies.js';
import { makeDebris } from './crash-debris.js';
import { cutOff, friends, lastWord, letGo, stopSaving } from './crash-let-go.js';
import { makeWreck, nearestOpen } from './crash-outside.js';
import { DAWN, RISE, SHOW, clockFor, makeCatsOut, sunView } from './crash-cats.js';
import { crashSound } from './crash-sound.js';
import { fetchScore, playScore } from './score.js';
import { bed, drawnGround, sunShadows } from './crash-look.js';
import { makeNearGround } from './crash-ground.js';
import { clamp, damp, lerp, soft, wrap } from './util.js';

const FIRST = 3.4, BRAKE = 4.2, REST = 0.43;              // seconds before the brake; seconds of it before the first car goes; how far your car leans at the end
const OVER = 5.4, BLACK = 6.5, WAKE = 13, OUT = 46, CATS_AT = 39;
const smooth = (a, b, x) => soft(clamp((x - a) / (b - a), 0, 1)), UP = new THREE.Vector3(0, 1, 0), Zed = new THREE.Vector3(0, 0, 1);

// A: { C: window.CARRIAGE, farCam, passes, collide, sky, tables: () => , snd, now: () => ({ t, speed, hours, travelAbs, inTunnel, exposure, drops }) }
export function makeCrash(A) {
  const { C, farCam, passes, sky } = A, { scene, cam, renderer, post, P, weather, train, world, room } = C, snd = A.snd, noise = crashSound(snd);
  let tune = null, score = null; fetchScore('ending-music').then((b) => { tune = b; });      // (there's most of a minute before it's wanted)
  const known = friends(C.cast, C.wife);                    // who you'd got to know, for whatever comes after
  let state = 'first', s = 0, T = 0, K = carAt(P.z), speed = A.now().speed, hours = A.now().hours, t = A.now().t, travel = 0, exposure = 1, drops = A.now().drops, inTunnel = 0;
  let cats = null, ground = null, swing = 0; const outLong = () => (cats ? CATS_AT + SHOW : OUT);
  let bodies = null, debris = makeDebris({ scene }), wreck = null, ws = null, box = null, ready = false, trauma = 0, fade = 0, lids = 0, blur = 0, hurry = 1, inRoom = false, asleep = false;
  let theta = 0, dyaw = 0, lift = 0, righted = 0, booms = [], boomed = 0, jerk = 0, breathAt = 0, breathIn = false, tickAt = 0, heartAt = 0, failing = null, look0 = null, from = null, fromK = 0, dusty = 0, fog = 0, picked = 0, shadowed = 9;
  // the surfaces of what's going to fly about are made ready while the whistle's blowing, so that nothing stops when it does
  { const r = renderer, was = r.getRenderTarget(), m = cam.layers.mask; r.setRenderTarget(post.rtMain); cam.layers.set(0); cam.layers.enable(1); r.compileAsync({ traverse: (f) => debris.parts.forEach((o) => o.traverse(f)), traverseVisible() {} }, cam, passes.inside).catch(() => {}); r.setRenderTarget(was); cam.layers.mask = m; }
  const fireLights = world.world.children.filter((o) => o.isPointLight);
  const eye = new THREE.Vector3(), rest = { x: 0, z: 0, yaw: 0 }, head = { yaw: 0, pitch: 0, roll: 0 }, turn = { yaw: 0, pitch: 0, lim: 0, moved: false }, g = new THREE.Vector3(0, -9.8, 0), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), e1 = new THREE.Euler(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), pivot = new THREE.Vector3(1.47, -1.3, 0), RQ = new THREE.Quaternion();
  const car = () => train.cars.find((c) => c.k === K);

  // ---------- the lamps ----------
  // v: 1 as they were, 0 out. The lamps in the walls are shared by every car, so this car is given its own first
  let glows = null;
  function lampsOf(k) {
    const L = [];
    for (const r of [train.cars.find((c) => c.k === k).g, scene.getObjectByName('use' + k)]) if (r) r.traverse((o) => {
      const m = o.material; if (!o.isMesh || !m || Array.isArray(m) || m.userData.isWindow || m.visible === false) return; const plain = m.isMeshBasicMaterial && Math.max(m.color.r, m.color.g, m.color.b) > 1;
      if (!plain && !(m.emissive && m.emissive.getHex() && m.emissiveIntensity > 0.01)) return; o.material = m.clone(); L.push({ m: o.material, e: m.emissiveIntensity, c: plain && m.color.clone() });
    });
    return L;
  }
  let level = 1;
  function lamps(v) { level = v; if (!glows) glows = lampsOf(K); for (const c of train.cars) for (const f of c.fixtures) { if (f.was === undefined) f.was = f.k; f.k = f.was * v; } for (const q of glows) if (q.c) q.m.color.copy(q.c).multiplyScalar(v); else q.m.emissiveIntensity = q.e * v; }
  // your compartment's are set again every frame by room.js: this comes after it
  function roomLamps(v) {
    if (v === 1) return; for (const l of room.roomLights) l.intensity *= v; for (const d of room.domes) d.d.material.emissiveIntensity *= v; room.M.mShade.emissiveIntensity *= v;
  }

  // ---------- where you are, and which way is down ----------
  const solids = (z) => [...train.solidsNear(z), ...(Math.abs(z) < 12 ? room.solid : []), ...C.use.solids()];
  // could you (or a body) be at x, z? r: how much room
  function free(x, z, r = 0.24) {
    if (x < XC + r || x > XW - r || z > carFront(K) - 0.25 || z < carFront(K) - LEN + 0.25) return false;
    for (const [a, b, c, d] of solids(z)) if (Math.hypot(x - clamp(x, a, c), z - clamp(z, b, d)) < r) return false; return true;
  }
  const sees = (x, z) => !C.use.occluded({ x, z, y: 1 });
  const mySide = (x, z) => K !== 16 || inRoom === (x > XK && Math.abs(z) < 2.64);      // (not through the wall of your compartment)
  function nearest(x, z, r = 0.26) { for (let d = 0; d < 3; d += 0.12) for (let i = 0; i < 16; i++) { const w = i * Math.PI / 8, a = x + Math.cos(w) * d, b = z + Math.sin(w) * d; if (free(a, b, r) && sees(a, b) && mySide(a, b)) return [a, b]; } return [x, z]; }
  // how far you could go from there, that way
  function reach(x, z, yaw, r = 0.12, most = 9) { let d = 0; while (d < most) { d += 0.15; const a = x - Math.sin(yaw) * d, b = z - Math.cos(yaw) * d; if (!free(a, b, r) || !sees(a, b)) break; } return d; }

  // the view: your own head in the car, the car in the world. over: how far the car has gone over
  function place(dt) {
    trauma = Math.max(0, trauma - dt * 1.15); const k = trauma * trauma, n = (f, o) => Math.sin(t * f + o) * 0.6 + Math.sin(t * f * 1.73 + o * 2.1) * 0.4;
    q1.setFromAxisAngle(Zed, theta * righted); q2.setFromEuler(e1.set(clamp(head.pitch + turn.pitch, -1.45, 1.45) + n(47, 1) * 0.055 * k, head.yaw + turn.yaw + n(41, 4) * 0.05 * k, head.roll + n(37, 2) * 0.07 * k, 'YXZ'));
    cam.quaternion.copy(q1).multiply(q2); cam.position.copy(eye); cam.position.x += n(53, 0) * 0.035 * k; cam.position.y += n(59, 3) * 0.04 * k; cam.position.z += n(43, 5) * 0.035 * k;
    if (fromK > 0) { fromK = Math.max(0, fromK - dt / 0.45); const m = soft(fromK); cam.position.lerp(from.p, m); cam.quaternion.slerp(from.q, m); }
    cam.updateMatrixWorld();
    RQ.setFromEuler(e1.set(0, dyaw, -theta, 'YXZ')); pivot.z = P.z; farCam.position.copy(cam.position).sub(pivot).applyQuaternion(RQ).add(pivot); farCam.position.y = Math.max(-1.0, farCam.position.y + lift); farCam.quaternion.copy(RQ).multiply(cam.quaternion); farCam.updateMatrixWorld();
    g.set(0, -9.8, 0).applyQuaternion(q1.copy(RQ).invert());
  }
  const lens = (f) => { if (Math.abs(cam.fov - f) > 0.01) { cam.fov = farCam.fov = f; cam.updateProjectionMatrix(); farCam.updateProjectionMatrix(); } };

  // ---------- drawing it ----------
  const day = () => THREE.MathUtils.smoothstep(ws.sunDir.y, -0.08, 0.3), outExp = () => 0.82 * clamp((2.2 / Math.max(ws.lightL || 2.2, 0.05)) ** 0.4, 1, 1.9);
  // the car has gone over and the sun hasn't: so for the picture of the inside the sun goes round by as much. And the dust hangs in the air
  const sunAt = new THREE.Matrix4(), aimAt = new THREE.Matrix4(), fogCol = new THREE.Color(), was = post.within;
  function inside(target, main) {
    const sun = world.sun, F = scene.fog, d = F.density, c = fogCol.copy(F.color); sunAt.copy(sun.matrixWorld); aimAt.copy(sun.target.matrixWorld);
    if (theta) { v1.setFromMatrixPosition(sunAt).sub(v2.setFromMatrixPosition(aimAt)).applyQuaternion(q1.copy(RQ).invert()).add(v2); sun.matrixWorld.setPosition(v1); if (Math.abs(shadowed - theta) > 0.004) { shadowed = theta; sun.shadow.needsUpdate = true; } }
    if (fog) { F.density = fog; F.color.copy(debris.dust.col.value).multiplyScalar(0.35 * debris.dust.k.value + 0.004); }
    try { main(); } finally { sun.matrixWorld.copy(sunAt); F.density = d; F.color.copy(c); }
  }
  post.within = (target, main) => { const f = () => inside(target, main); if (was) was(target, f); else f(); };

  function drawIn(dt) {
    if (bodies) bodies.elsewhere();       // (anybody still coming aboard)
    const roomy = inRoom ? v2.set(0.3, 1, 0) : v2.set(CX, 1, P.z);
    ws = world.update(dt, t, { speed: Math.max(state === 'over' ? speed * lerp(1, 2.6, smooth(0.9, 1.4, s)) : speed, 0.001), hours, wx: weather, anchor: roomy, pz: P.z, shadowR: inRoom ? 3.8 : 6.5 }); inTunnel = ws.inTunnel;
    train.update(dt, P, cam.position, THREE.MathUtils.smoothstep(ws.sunDir.y, -0.05, 0.3), inTunnel); train.fill.intensity *= state === 'brake' ? 0.25 + 0.75 * level : 0.9;
    if (state === 'over') { const on = s > 1.3 && s < 4.35 ? Math.random() * 26 : 0, l = fireLights[0]; if (l) { l.color.setHex(0xff9a40); l.distance = 14; l.position.copy(farCam.position); l.position.z += 2.5; l.position.y = Math.max(-0.9, l.position.y); l.intensity = on; } }
    if (state === 'over' && s > 1.2 && s < 4.3) { const l = train.pool[0]; l.position.set(inRoom ? 1.0 : 0.95, 0.9 + Math.random() * 0.8, P.z + 1 + Math.random() * 3); l.color.setHex(0xff9a40); l.intensity = Math.random() < 0.55 ? Math.random() * 5 : 0; }
    room.group.visible = train.visible(16); room.update(dt, t, 0, { x: 0, z: 0 }); roomLamps(failing && failing.room ? 0 : level);
    if (failing) { const f = failing.now; if (failing.room) { const d = room.domes[0]; d.l.intensity = 5.5 * f; d.d.material.emissiveIntensity = 2 * f; } else failing.f.k = 2.1 * f; }
    if (snd.a.state === 'running' && state === 'brake') { cam.getWorldDirection(v1); C.hand.obj.getWorldPosition(v2); snd.update(dt, { speed, travelAbs: travel, pz: P.z - (16 - K) * 24, tunnel: inTunnel, rain: weather.v.rain, snow: weather.v.snow, glass: weather.glass, cam: cam.position, fwd: v1, up: UP, gbPos: v2, showerPos: room.shower.head, shower: false }); }
    const k = day() * (1 - inTunnel), open = lerp(state === 'brake' ? 1.9 : 2.9, outExp(), k); exposure = damp(exposure, open, 1.4, dt); world.see(farCam);
    if (debris) { debris.dust.me.value.copy(cam.position); debris.dust.t.value = t; debris.dust.h.value = post.H; debris.dust.col.value.setRGB(1, 0.9, 0.76).lerp(world.fog.color, k); debris.dusty(dusty * lerp(0.02 + 0.1 * (failing ? failing.now : level), 0.32, k)); }
    passes.through = false; post.render(passes, cam, farCam, { wetGlass: drops, hold: 0, time: t, exposure, wet: wet = damp(wet, 0, 2, dt), drunk: blur, lids, fade, small: null });
  }

  // ---------- being thrown out of what you were doing ----------
  const css = document.createElement('style'); css.textContent = 'body.crash > *:not(#gl):not(#crash):not(style):not(script) { display: none !important; } body.crash.mid > #cast.on:not(#gl):not(#crash), body.crash.mid > #june.on:not(#gl):not(#crash) { display: flex !important; } body.crash { cursor: none; } #crash { background: linear-gradient(to top, rgba(8,6,4,.72) 0, rgba(8,6,4,.55) 22%, rgba(8,6,4,0) 44%) !important; } #crash::before, #crash::after { display: none !important; } #crash .name { visibility: hidden; } #crash .before { display: none !important; }';
  document.head.append(css);
  function brake() {
    const n = A.now(); ({ t, speed, hours } = n); travel = n.travelAbs; exposure = n.exposure; drops = n.drops; asleep = !!C.use.sleeping; from = { p: cam.position.clone(), q: cam.quaternion.clone() }; fromK = 1;
    const dark = C.scope && C.scope.k > 0.5 || C.mice && C.mice.on; const { thrown } = letGo(C, { scene, t, speed, hours, collide: A.collide });
    lastWord('carriage_friends', known); stopSaving(); document.body.classList.add('crash'); if (dark) { fromK = 0; fade = 1; } if (asleep) lids = 1;
    K = carAt(P.z); inRoom = K === 16 && P.x > XK && Math.abs(P.z) < 2.64; if (glows) lamps(1); glows = null; train.movers.length = 0; if (C.toy) train.peep.clear();
    eye.set(P.x, P.eye, P.z); Object.assign(head, { yaw: P.yaw, pitch: P.pitch, roll: 0 }); Object.assign(turn, { yaw: 0, pitch: 0, lim: 1.7 });
    bodies = makeBodies({ C, K, scene }); debris.where(K, inRoom); debris.drop(thrown, from); snd.muffle(0); if (cam.near !== 0.012) { cam.near = 0.012; cam.updateProjectionMatrix(); } wet = n.wet || 0;
    // one for each car ahead of yours, and the engine; closer together as they come
    let at = BRAKE; const n0 = lineAt(K); for (let i = 0; i < n0 - 1; i++) { booms.push(at); at += lerp(0.62, 0.3, i / 18) * (i > n0 - 5 ? 0.86 : 1); } booms.end = at + 0.12;
  }

  // ---------- going over ----------
  let hi = 1, low = 0, wet = 0, look = null, spot = [0, 0, 0];
  function impact() {
    noise.whistleStops(); noise.quiet(0.02); noise.impact('hit'); trauma = 1.25; document.body.classList.remove('mid');
    snd.master.gain.cancelScheduledValues(0); snd.master.gain.setTargetAtTime(0, snd.a.currentTime, 0.03);
    const wins = car().wins.map((w) => [w.x, (w.s + w.t) / 2, carFront(K) - (w.u0 + w.u1) / 2, w.u1 - w.u0]).filter((w) => Math.abs(w[2] - P.z) < 7); smash();
    bodies.throwAll(); tidy(); debris.burst(P.z, [], inRoom ? [[1.39, 1.3, 0, 1.5], [1.39, 1.3, 1.9, 0.9]] : wins);
    const [x, z] = nearest(P.x, P.z); rest.x = x; rest.z = z; // the window you go to: the nearest on the side that ends up underneath
    low = P.z; { const w = (inRoom ? [[1.39, 0, 0]] : car().wins.filter((q) => q.x > 0).map((q) => [q.x, 0, carFront(K) - (q.u0 + q.u1) / 2])).map((q) => q[2]).sort((a, b) => Math.abs(a - P.z) - Math.abs(b - P.z))[0]; if (w !== undefined && Math.abs(w - P.z) < 4.5) low = clamp(P.z, w - 0.15, w + 0.15) + 0.25; }
    hi = P.x; while (hi < XW - 0.3 && sees(hi + 0.06, low)) hi += 0.06; look0 = { x: eye.x, y: eye.y, z: eye.z, yaw: head.yaw + turn.yaw, pitch: clamp(head.pitch + turn.pitch, -0.6, 0.5) }; turn.yaw = turn.pitch = 0; turn.lim = 0;
  }
  // the glass goes out of every window in the car, and the things laid on its tables go
  function smash() {
    drops = false; for (const w of car().wins) if (w.glass) { w.glass.visible = false; if (w.drops) { w.drops.visible = false; const i = train.drops.indexOf(w.drops); if (i >= 0) train.drops.splice(i, 1); } }
    if (K === 16) { room.group.children.forEach((o) => { if (o.material === room.M.mGlass) o.visible = false; }); room.winDrops.forEach((d) => { d.visible = false; }); room.winDrops.length = 0; }
    if (K === 19) car().g.traverse((o) => { if (o.isMesh && o.material === train.M.mGlass) o.visible = false; });
  }
  function tidy() {
    const kit = C.cast && C.cast.kit && C.cast.kit.root; if (kit) kit.visible = false; if (C.cases) C.cases.group.visible = false; const T = A.tables(); if (T) T.visible = false; C.use.food.group.visible = false; if (C.wife) { C.wife.things.root.visible = C.wife.things.bag.visible = C.wife.things.book.visible = false; }
    if (C.cats) for (const c of C.cats.cats) c.body.root.visible = false;
  }
  function over(dt) {
    const a = s; speed = a < 1.2 ? damp(speed, 21, 1.5, dt) : lerp(17, 5, clamp((a - 1.2) / 3.2, 0, 1)); travel += speed * dt;
    // a lurch the other way, over it goes, along the ground, then struck from behind
    const L = -0.24 * smooth(0, 0.34, a) * (1 - smooth(0.34, 0.8, a)), O = 1.56 * smooth(0.42, 1.45, a) ** 1.4 + (a > 1.45 && a < 4.35 ? Math.sin(a * 23) * 0.012 + Math.sin(a * 9.1) * 0.018 : 0), B = smooth(4.35, 4.95, a);
    theta = lerp(L + O, REST - 0.1, B); dyaw = 0.1 * smooth(0.2, 1.8, a); lift = 0.35 * Math.sin(Math.PI * clamp((a - 0.2) / 1.2, 0, 1)) + (a > 4.35 ? 0.5 * Math.sin(Math.PI * B) : 0); farCam.near = 0.2; farCam.updateProjectionMatrix();
    const fall = smooth(0.35, 1.5, a); eye.set(lerp(look0.x, hi - 0.14, fall), lerp(look0.y, 1.42, smooth(0.15, 1.2, a)) + 0.12 * Math.sin(Math.PI * fall), lerp(look0.z, low, smooth(0.1, 1.3, a)) + 0.35 * Math.sin(Math.PI * smooth(0, 1.1, a)));
    // your head goes with it: to the front, and then to the window as the ground comes up to it
    const to = hi > 0.5 ? -Math.PI / 2 - 0.3 : Math.PI / 2 + 0.4; head.yaw = look0.yaw + wrap(to - look0.yaw) * smooth(0.25, 1.35, a) + 0.25 * Math.sin(a * 3.1); head.pitch = lerp(look0.pitch, -0.08, smooth(0.2, 1.3, a)) - 0.35 * Math.sin(Math.PI * smooth(0, 0.5, a)); head.roll = 0.7 * Math.sin(Math.PI * smooth(0.1, 1.5, a)); righted = 0.3 * smooth(1.0, 2.2, a);
    trauma = Math.max(trauma, a < 1.4 ? 0.75 : 0.62 + 0.18 * Math.sin(a * 13)); lamps(a < 0.25 ? 1 : a < 1.5 ? (Math.random() < 0.55 ? Math.random() * 0.9 : 0) : Math.random() < 0.06 ? 0.4 : 0); dusty = smooth(0.3, 2.5, a); fog = 0.05 * dusty; blur = 0.3 * smooth(0.6, 1.4, a);
    if (a < 1.15) bodies.fly(dt, g); else if (!over.gone) { over.gone = true; bodies.gone(); }
    if (!over.a && a > 1.38) { over.a = true; noise.impact('over'); trauma = 1.2; } noise.slide(a > 1.4 && a < 4.35 ? 1 - 0.45 * clamp((a - 1.4) / 3, 0, 1) : 0); if (!over.b && a > 0.7) { over.b = true; noise.clatter(16, 0.25); }
    if (!over.c && a > 4.35) { over.c = true; noise.impact('end'); trauma = 1.4; } if (a > 4.62) fade = 1; debris.step(dt, g); debris.spark(dt, a > 1.35 && a < 4.35, eye.z, speed + 6); debris.earth(dt, inTunnel ? 0 : smooth(1.0, 1.42, a) * (1 - smooth(4.3, 4.6, a)), eye.z, speed + 4, day());
  }

  // ---------- in the dark: laying it all out ----------
  const pause = () => new Promise((r) => setTimeout(r, 30));
  async function layOut() {
    const step = async (f) => { try { await f(); } catch (e) { console.warn('crash:', e); } await pause(); };
    world.world.children.forEach((o) => { const p = o.geometry && o.geometry.parameters; if (p && p.width === 0.02 && p.height === 1.2) o.visible = false; }); world.world.traverse((o) => { if (o.geometry && o.geometry.attributes.inst && o.geometry.attributes.inst.count === 40) o.layers.set(31); });
    await step(() => { const at = nearestOpen(world.where(), P.z, (w) => sunView(w, K)); world.place(at.w); swing = at.swing || 0; api.site = at; weather.left = 1e9; speed = 0; });
    // where you'll wake, and which way you'll be looking: of the places near by, the one with the most to be seen from it
    await step(async () => {
      cam.position.set(rest.x, 1.2, rest.z); room.group.visible = train.visible(16); const things = [], skip = new Set(bodies.inside.map((q) => q.p.group)); const walk = (o) => { if (!o.visible || o === world.world || o === debris.group || o === debris.dust || skip.has(o)) return; if (o.isMesh && !o.isSkinnedMesh && o.material.visible !== false && !(o.material.transparent && o.material.opacity < 0.6)) things.push(o); for (const c of o.children) walk(c); }; walk(scene);
      const ray = new THREE.Raycaster(), o = new THREE.Vector3(), d = new THREE.Vector3(); ray.layers.enableAll(); ray.near = 0.02; look = (x, y, z, a, b, c) => { o.set(x, y, z); d.set(a - x, b - y, c - z); ray.far = d.length(); ray.set(o, d.normalize()); const hit = ray.intersectObjects(things, false)[0]; return hit ? hit.distance / ray.far : 1; };
      const spots = [[rest.x, rest.z]]; for (let i = 0; i < 70 && spots.length < 7; i++) { const r = 0.3 + i * 0.03, w = i * 2.4, x = rest.x + Math.cos(w) * r, z = rest.z + Math.sin(w) * r; if (free(x, z, 0.3) && sees(x, z) && mySide(x, z) && spots.every(([a, b]) => Math.hypot(a - x, b - z) > 0.55)) spots.push([x, z]); }
      let best = -1; for (const [x, z] of spots) {
        const far = []; for (let i = 0; i < 32; i++) { const w = i * Math.PI / 16, dx = -Math.sin(w), room = Math.abs(dx) < 0.01 ? 9 : ((dx > 0 ? XW : XC) - x) / dx; /* (out of a window doesn't count) */ far.push(Math.min(room, 5.5 * Math.min(look(x, 0.92, z, x - Math.sin(w) * 5.5, 0.25, z - Math.cos(w) * 5.5), look(x, 0.92, z, x - Math.sin(w) * 5.5, 1.1, z - Math.cos(w) * 5.5)))); }
        for (let i = 0; i < 32; i++) { const at = (j) => far[(i + j + 32) % 32], n = at(0) * 1.4 + at(1) + at(-1) + 0.6 * (at(2) + at(-2)) + Math.min(at(0), at(1), at(-1)) * 1.5 - 0.5 * Math.hypot(x - rest.x, z - rest.z); if (n > best) { best = n; spot = [x, z, i * Math.PI / 16]; } }
        await pause();
      }
      [rest.x, rest.z, rest.yaw] = spot;
    });
    await step(() => {
      theta = REST; dyaw = 0.05; lift = -0.25; righted = 0.8; cam.position.set(rest.x, 1.2, rest.z); cam.updateMatrixWorld(); g.set(0, -9.8, 0).applyQuaternion(q1.setFromAxisAngle(Zed, REST));
      bodies.elsewhere(); bodies.settle(rest, free, (x, z) => look(rest.x, 0.92, rest.z, x, 0.3, z) > 0.97 && look(rest.x, 0.92, rest.z, x, 0.3, z + 0.5) > 0.9, (x, y, z) => look(rest.x, 0.92, rest.z, x, y, z) > 0.9); tidy(); lamps(0); if (K === 19) { if (C.computer) C.computer.glass.material.uniforms.bright.value = 0; const m = car().screens && car().screens[0] && car().screens[0].material; if (m && m.emissiveIntensity !== undefined) m.emissiveIntensity = 0; } room.lights.lamp = room.lights.ceiling = false; train.visible = (k) => k === K;
      const near = car().fixtures.map((f) => ({ f, d: Math.hypot(f.p.x - rest.x, f.p.z - rest.z), ahead: -Math.sin(rest.yaw) * (f.p.x - rest.x) - Math.cos(rest.yaw) * (f.p.z - rest.z) })).filter((q) => q.d > 0.9 && sees(q.f.p.x, q.f.p.z)).sort((a, b) => Math.abs(a.ahead - 2.4) - Math.abs(b.ahead - 2.4))[0]; failing = inRoom ? { room: true, now: 0 } : { f: near ? near.f : car().fixtures[0], now: 0 };
    });
    await step(() => debris.settle(g, (p) => solids(p.z).some(([a, b, c, d]) => p.x > a && p.x < c && p.z > b && p.z < d)));
    await step(() => { wreck = makeWreck({ scene, train, K, REST, heightAt }); wreck.own.g.visible = false; for (const q of wreck.cars) q.on = q.k > 1 && q.k !== K; });
    await step(async () => { cats = await makeCatsOut({ C, wreck, renderer, world, K, noise, swing }); });
    await step(() => { const mid = carFront(K) - LEN / 2, y = cats ? cats.you : { x: CX - 10.6, z: mid - 1.5 }; ground = makeNearGround({ root: wreck.root, world, ground: drawnGround(world.where()), bed, mid, stand: { x: CX - 17, z: mid - 11 }, you: y, sun: cats ? cats.sun : [-1, 0], cars: wreck.cars, shade: cats && cats.shade }); wreck.root.traverse((o) => { if (!(o.layers.mask & 64)) o.layers.set(L_OUT); }); });
    for (const k of sky.keys) await step(async () => { await Promise.race([sky.tex[k].image.decode().catch(() => {}), new Promise((r) => setTimeout(r, 3000))]); renderer.initTexture(sky.tex[k]); });
    await step(async () => { wreck.root.visible = true; farCam.layers.set(L_OUT); passes.ready(cam); const was = renderer.getRenderTarget(); renderer.setRenderTarget(post.rtMain); const made = renderer.compileAsync(wreck.root, farCam, passes.outside); renderer.setRenderTarget(was); await Promise.race([made, new Promise((r) => setTimeout(r, 6000))]); });
    if (cats) await step(() => { passes.ready(cam); cats.warm(farCam, passes.outside, post.rtMain); });
    ready = true;
  }

  // ---------- waking ----------
  const breathe = (dt, v, pace) => { if ((breathAt -= dt) > 0) return; breathIn = !breathIn; breathAt = (breathIn ? 1.15 : 1.6) * pace; noise.breathe(breathIn ? v : v * 1.25, breathIn); };
  function lampFails() { if (!failing) failing = { f: car().fixtures[0], now: 0 }; const n = Math.sin(t * 2.3) + Math.sin(t * 5.1 + 1) * 0.7 + Math.sin(t * 13.7) * 0.4, on = n > 0.1 ? 0.75 + 0.25 * Math.sin(t * 61) : n > -0.4 && Math.random() < 0.3 ? 0.6 : 0.3; failing.now += (on - failing.now) * 0.5; }
  function still(dt) {
    lampFails(); post.passes.inside.environmentIntensity = 0.7; dusty = damp(dusty, 0.55, 0.12, dt); fog = 0.012 + 0.05 * dusty * 0.6;
    if ((tickAt -= dt) <= 0) { tickAt = 0.5 + Math.random() * 2.6; const r = Math.random(); if (r < 0.5) noise.tick(0.035); else if (r < 0.7) noise.drip(0.04); else if (r < 0.8) noise.glass(2, 0.03, 0.4); else if (r < 0.93) noise.groan(0.1 + Math.random() * 0.1, 55 + Math.random() * 40); }
    noise.gust(420 + 240 * Math.sin(t * 0.31) + 120 * Math.sin(t * 0.83));
  }
  function wake(dt) {
    const up = smooth(3.5, 10.5, s); still(dt); fade = 0; farCam.near = 0.2;
    // lying on the low side with your cheek to the floor; then up on one arm
    eye.set(rest.x, lerp(0.3, 0.92, up), rest.z); head.yaw = rest.yaw + 0.25 * (1 - up) * Math.cos(s * 0.5); head.pitch = lerp(0.12, -0.17, up) + 0.012 * Math.sin(t * 1.1); head.roll = lerp(1.05, 0.05, up); righted = lerp(0.2, 0.55, up); turn.lim = 1.5 * smooth(6, 10, s);
    lids = s < 1.6 ? 1 - 0.55 * smooth(0.2, 1.5, s) : s < 2.4 ? lerp(0.45, 1, smooth(1.6, 2.3, s)) : s < 4.4 ? lerp(1, 0.2, smooth(2.6, 4.1, s)) : s < 5 ? lerp(0.2, 0.9, smooth(4.4, 4.8, s)) : 0.9 * (1 - smooth(5.0, 6.2, s)); blur = 0.95 * (1 - smooth(3, 11, s));
    noise.ear(lerp(300, 16000, smooth(1, 11, s) ** 2)); noise.ringing(0.02 * (1 - smooth(2, 12, s)), 0.6); noise.air(0.55, 2); noise.rain(weather.v.rain, 2); breathe(dt, 0.05, 0.85 + 0.3 * up); trauma = 0;
  }

  // ---------- calling out ----------
  // the same list of things to say as with anybody; there's nobody to answer
  function askList(first) {
    const june = bodies.inside.some((q) => q.id === 'june' && q.p.group.visible && Math.abs(q.p.group.position.z - rest.z) < 4.6), other = known.find((q) => q.id !== 'june' && q.gain > 0);
    return first ? [{ ask: june ? 'June.' : 'June?' }, ...(other ? [{ ask: other.name + '?' }] : []), { ask: 'Can anyone hear me?' }] : [{ ask: june ? 'June, wake up.' : 'June!' }, { ask: 'Anyone?' }];
  }
  function openBox() {
    box = makeTalkBox('crash', () => {}); box.said = 0; box.wait = 0;
    box.open({ name: '', person: { face: {}, lookAt: {} }, gesture() {}, listen() {}, end() { box.said = Math.max(box.said, 2); box.wait = 1.5; const k = box.on; if (k) { k.menu = null; k.state = 'read'; k.goOn = false; k.t = 0; } document.querySelectorAll('#crash ol').forEach((o) => o.remove()); }, run() { const k = box.on; k.state = 'read'; k.goOn = false; k.t = 0; box.said++; box.wait = box.said === 1 ? 5.2 : 5.6; } });
    box.offer(askList(true)); box.shown = 0;
  }
  function call(dt) {
    if (!box) openBox(); still(dt); breathe(dt, 0.032, 1.15); eye.set(rest.x, 0.92, rest.z); head.yaw = rest.yaw; head.pitch = -0.17 + 0.012 * Math.sin(t * 1.1); turn.lim = 1.5; box.tick(dt);
    // (nobody has to answer for you: leave it, and after a while it goes)
    if (box.on && box.on.menu) { box.shown += dt; if (box.shown > 9) box.on && box.choose(box.said ? 1 : box.on.menu.length - 1); }
    if (box.on && !box.on.menu && box.on.state === 'read' && (box.wait -= dt) <= 0) { if (box.said === 1) { box.offer(askList(false)); box.shown = 0; } else { box.close(); to('climb'); } }
  }
  function climb(dt) {
    still(dt); lids = smooth(0.6, 2.4, s); fade = smooth(2.2, 2.9, s); turn.lim = 1.5; breathe(dt, 0.05, 0.7); head.pitch = -0.17 - 0.2 * smooth(0, 2.4, s); noise.air(lerp(0.55, 1, smooth(3, 6, s)), 0.8);
    const steps = [3.0, 3.6, 4.1, 4.9]; while (picked < steps.length && s > steps[picked]) { noise.crunch(0.3); picked++; } if (s > 5.4 && picked === 4) { picked++; noise.groan(0.2, 62); noise.clatter(5, 0.3); } if (s > 6.4 && picked === 5) { picked++; noise.grass(0.3); } if (s > 7.1 && picked === 6) { picked++; noise.grass(0.22); }
  }

  // ---------- outside ----------
  let H0 = 0, H1 = 0, shade = null, stand = null, warm = null, pace = [];
  const heightAt = (x, z) => (x >= CX ? terrainH(x, world.where() + z) : terrainH(2 * CX - x, world.where() + z - 211));
  function goOut() {
    for (const o of scene.children) { if (o === cam || o.isLight || o === world.sun.target) continue; const f = passes.seen.get(o) || passes.look(o); if (!f.out) o.visible = false; } debris.hide(); passes.boards.forEach((b) => { b.visible = false; }); room.group.visible = false; train.visible = () => false;
    wreck.root.visible = wreck.own.g.visible = true; H0 = hours; H1 = H0 + (((cats ? DAWN : 6.4) - H0 + 24) % 24); if (H1 - H0 < 4) H1 += 24;
    // most of the time goes to the evening and to the sunrise; the dark hours go by quicker
    let sum = 0; pace = []; for (let i = 0; i <= 400; i++) { const x = lerp(H0, H1, i / 400) % 24, w = x > 21.4 || x < 4.3 ? 0.45 : x < 6.5 ? 3.2 : x > 16 ? 1 : 0.5; sum += w; pace.push(sum); } pace = pace.map((q) => (q - pace[0]) / (sum - pace[0]));
    const mid = carFront(K) - LEN / 2, z = mid - 11, x = CX - 17; stand = { x, z, y: heightAt(x, z) + 1.62 }; Object.assign(turn, { yaw: 0, pitch: 0, lim: 0, moved: false }); if (cats) cats.clearTheWay(stand);
    // the lamps still burning: they go out one by one, the last of them after dark
    const on = wreck.cars.filter((q) => q.on).sort((a, b) => Math.abs(b.k - K) - Math.abs(a.k - K)); const dusk = clamp((21.2 - H0) / (H1 - H0), 0, 0.5); on.forEach((q, i) => { q.off = lerp(0.1, clamp(dusk + 0.2, 0.3, 0.62), (i + 1) / on.length); });
    shade = sunShadows(renderer, world.sun, mid); farCam.near = 0.3; lens(50); exposure = -1; noise.ear(20000, 0.3); noise.ringing(0);
  }
  // the cats (crash-cats.js): something calls from your car. The view drifts nearer, and sinks to the grass; and when they've gone by, it turns and
  // watches them go. It floats: no steps, nothing at the height of anybody's eyes, never quite still. (Nobody got out. It mustn't seem that somebody did)
  const me = { x: 0, y: 0, z: 0 }, aim = { yaw: 0, pitch: 0, k: 0 }, calls = [[1.4, 0.15, 1, 0.8, 1], [5.4, 0.18, 1.12, 0.6, 0.9], [14.6, 0.18, 0.86, 0.95, 0.8], [22.6, 0.12, 1.2, 0.3, 0.1]]; let called = 0;
  // (how narrow the view is, and how far it's on the window rather than on them, second by second: from each to the next)
  const track = (keys, T) => { let i = 1; while (i < keys.length - 1 && T > keys[i][0]) i++; const [a, u] = keys[i - 1], [b, v] = keys[i]; return lerp(u, v, smooth(a, b, T)); };
  const VIEW = [[5.5, 50], [10.2, 16], [11.7, 16], [13.2, 27], [15.2, 27], [17, 18], [19.8, 18], [21, 25], [22.6, 14], [25, 14], [30.5, 34], [39, 38], [45, 34], [50.6, 17], [53.4, 17], [67, 10.5]], WINDOW = [[0, 1], [11.6, 1], [12.7, 0], [14.6, 0], [16.4, 1], [20.0, 1], [21, 0]];
  const glide = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * k * (k * (k * 6 - 15) + 10); };          // (from still to still, and no jolt at either end)
  function watching(dt) {
    const T = s - CATS_AT; hours = DAWN + RISE * clamp(T / SHOW, 0, 1); while (called < calls.length && T > calls[called][0]) { const [, v, high, long, from] = calls[called++]; noise.miaow({ v, high, long, from }); }
    const w = glide(1.6, 13, T), Y = cats.you, loose = smooth(0, 6, T); me.x = lerp(stand.x, Y.x, w) + 0.07 * loose * Math.sin(T * 0.31); me.z = lerp(stand.z, Y.z, w) + 0.09 * loose * Math.sin(T * 0.23 + 1.1);
    me.y = lerp(stand.y - 1.62, Y.y, w) + 1.62 + 0.95 * glide(1.2, 12, T) - 2.07 * glide(17, 42, T) + 0.045 * loose * (1 - 0.6 * smooth(30, 42, T)) * Math.sin(T * 0.52); cats.update(T, dt, me);
    // where you're looking: towards the call; then at them; and at the last, at them with the sun over them
    const c = cats.centre(), win = track(WINDOW, T), gone = smooth(39, 50, T), S = cats.sill, sunUp = Math.asin(clamp(world.state.sunDir.y, -1, 1));
    v1.set(lerp(c.x, S.x, win), lerp(c.y + 0.16, S.y + 0.12, win), lerp(c.z, S.z, win)); const d = Math.hypot(v1.x - me.x, v1.z - me.z);
    const wantY = Math.atan2(-(v1.x - me.x), -(v1.z - me.z)), wantP = lerp(Math.atan2(v1.y - me.y, d), lerp(Math.atan2(c.y + 0.2 - me.y, d), sunUp, 0.42), gone), quick = 0.4 + 2.2 * smooth(2.2, 5, T);
    if (!aim.on) { aim.on = true; aim.yaw = head.yaw; aim.pitch = head.pitch; aim.v = 0; } const go = T > 2.0 ? 1 : 0; aim.v = damp(aim.v, go * clamp(wrap(wantY - aim.yaw) * quick, -1.1, 1.1), 4, dt); aim.yaw += aim.v * dt; aim.pitch = damp(aim.pitch, go ? wantP : aim.pitch, (T < 26 ? 3.2 : 1.8) * smooth(2, 3.4, T), dt);
    head.yaw = aim.yaw; head.pitch = aim.pitch; lens(track(VIEW, T));
    const near = Math.min(...cats.cats.map((q) => Math.hypot(q.at.x - me.x, q.at.z - me.z))); noise.purr(T > 27 && T < 57 ? 0.16 * clamp(1.6 - near / 1.9, 0, 1) : 0);
  }
  function clearing(e) {               // it's a grey afternoon; and whatever the night was like, the morning's clear, with a little mist in the grass
    const k = smooth(0.35, 0.8, e), T = { cover: 0, ovc: 0, thick: 0, rain: 0, snow: 0, fog: 0 }; if (!clearing.was) clearing.was = { ...weather.v, snowOn: weather.snowCover, wet: weather.wet, cover: 0, ovc: Math.max(weather.v.ovc, 0.72), thick: Math.max(weather.v.thick, 0.25), fog: Math.max(weather.v.fog, 0.13) }; weather.wet = clearing.was.wet * (1 - k); for (const q in T) weather.v[q] = lerp(clearing.was[q], T[q], k); weather.snowCover = clearing.was.snowOn * (1 - k); weather.mist = lerp(weather.mist, 0.3, k);
  }
  function out(dt) {
    const k = clamp((s - 5) / (OUT - 13), 0, 1), e = (() => { let i = 1; while (i < 400 && pace[i] < k) i++; return clamp((i - 1 + (k - pace[i - 1]) / Math.max(1e-6, pace[i] - pace[i - 1])) / 400, 0, 1); })(); hours = lerp(H0, H1, e) % 24; const rate = k > 0 && k < 1 ? 1 : 0; weather.drift += dt * 0.05 * rate; weather.update(dt / 180, hours); if (cats) clearing(e); speed = 0; const show = cats && s >= CATS_AT;
    // you look at your own car; then up the line to where the front of it was; then back
    const a = Math.atan2(-(CX - stand.x), -13), pan = a - 0.52 * smooth(6, 15, s) + 1.25 * smooth(18, 29, s) - 0.85 * smooth(31, 41, s); if (show) { watching(dt); farCam.near = 0.12; farCam.position.set(me.x, me.y, me.z); } else { head.yaw = pan; head.pitch = -0.03; farCam.position.set(stand.x + 0.012 * Math.sin(t * 0.7), stand.y + 0.01 * Math.sin(t * 1.25), stand.z); }
    farCam.quaternion.setFromEuler(e1.set(clamp(head.pitch + turn.pitch, -1.2, 1.2), head.yaw + turn.yaw, 0.004 * Math.sin(t * 0.5), 'YXZ')); farCam.updateMatrixWorld();
    if (ground) ground.update(t); for (const q of wreck.cars) { const left = (q.off || 0) - e, f = q.off === undefined ? 0 : left > 0.012 ? 1 : left > 0 ? (Math.random() < 0.5 ? 0.9 : 0.1) : 0; q.lit(f * 1.1); }
    ws = world.update(dt, cats ? clockFor(swing) + s - CATS_AT - 66 : t, { speed: 0, hours, wx: weather, anchor: v2.set(stand.x + 6, 0, stand.z), pz: stand.z, shadowR: 45 }); shade();
    // by day the sun's behind the wreck: as an eye would, look into the shade of it, and let the sky be only as bright as it needs to be
    { const k = day() * (1 - smooth(-6, 3, s - CATS_AT)); world.hemi.intensity *= 1 + 1.7 * k + 5 * (1 - day()) * (1 - 0.75 * smooth(-4, 4, s - CATS_AT)); SKY_U.skyMul.value.multiplyScalar(1 - 0.25 * k); SKY_U.mistCol.value.multiplyScalar(lerp(1, 0.35, weather.v.fog)); }
    if (show) {                        // the first sun: gold
      const gold = smooth(0, 6, s - CATS_AT), sun = world.sun; for (const c of [sun.color, SKY_U.sunColW.value, SKY_U.mistCol.value, SKY_U.cloudSun.value]) { c.r *= lerp(1, 1.12, gold); c.g *= lerp(1, 0.66, gold); c.b *= lerp(1, 0.32, gold); }
      const TT = s - CATS_AT; sun.intensity *= lerp(1, lerp(3, 1, smooth(32, 50, TT)), smooth(-0.5, 6, TT)); sun.color.g *= lerp(1, 1.15, gold); sun.color.b *= lerp(1, 1.5, gold);      // (strong enough to land on the wreck behind you)
      // (the sky's turned down as you turn to face it, as an eye would do: else it's only white)
      SKY_U.skyMul.value.multiplyScalar(lerp(1, 0.42, smooth(37, 47, s - CATS_AT))); cats.light(farCam, sun, world.hemi); cats.shadows();
    } const want = lerp(10, outExp(), day()) * (cats ? lerp(lerp(1.35, 0.85, smooth(-6, 6, s - CATS_AT)), 0.42, smooth(37, 52, s - CATS_AT)) : 1)
      * lerp(2.5, 1, smooth(-0.4, -0.15, ws.sunDir.y)) * (e > 0.5 ? lerp(1, 0.5, smooth(-0.14, 0, ws.sunDir.y) * (1 - smooth(-2, 4, s - CATS_AT))) * lerp(1, lerp(0.2, 1, smooth(-0.34, 0.0, ws.sunDir.y)), smooth(-0.41, -0.35, ws.sunDir.y)) : 1),      // (eyes get used to the dark, and the dawn doesn't glare)
      fire = Math.max(0.0, 1 - smooth(0.25, 0.8, e)) * smooth(0, 3, s);
    wreck.F.t.value = t; wreck.F.h.value = post.H; wreck.F.fire.value = fire * (0.85 + 0.15 * Math.sin(t * 9) * Math.sin(t * 5.3)); wreck.F.thick.value = lerp(1, 0.4, smooth(0.4, 1, e)); wreck.F.col.value.copy(world.fog.color).multiplyScalar(0.28);
    fireLights.forEach((l, i) => { l.color.setHex(0xff8a3a); l.distance = 60; l.position.set(wreck.hot.x - (i ? 1 : 4.5), 1.2 + i * 2, wreck.hot.z - 2 + i * 5); l.intensity = 130 * wreck.F.fire.value * (0.8 + 0.2 * Math.sin(t * 11 + i * 2)); }); exposure = exposure < 0 ? want : damp(exposure, want, 5, dt);
    // (the stars over the train are as bright as the telescope last left them; here they go by this camera)
    if (!stars && starWait++ % 60 === 0) { scene.traverse((o) => { if (o.isPoints && o.geometry.attributes.mag && o.material.uniforms?.dpr) stars = o; }); }
    if (stars) { const dark = 1 - day(), k = dark * dark * (1 - smooth(-0.32, -0.16, ws.sunDir.y)) * (1 - clamp(SKY_U.ovc.value, 0, 1)); stars.visible = k > 0.01; stars.material.uniforms.k.value = k / Math.max(0.01, exposure); }
    lids = 1 - smooth(0.2, 2.2, s); blur = 0.25 * (1 - smooth(1, 4, s)); fade = Math.max(1 - smooth(0, 0.6, s), smooth(outLong() - 5.5, outLong() - 0.8, s));
    if (tune && cats && !score) score = playScore(snd, tune, snd.a.destination); if (score) score.follow(s);
    // (the wind makes way for the music, and has the silence before the first cat to itself)
    const quieter = score ? lerp(show ? 0.22 : 0.12, 0.7, smooth(33, 37, s) * (1 - smooth(43.5, 47.5, s))) : 1; noise.air(quieter * ((show ? 0.4 : 0.9) + (show ? 0.12 : 0.35) * Math.sin(t * 0.21)), 1.5); noise.gust(380 + 260 * Math.sin(t * 0.27) + 90 * Math.sin(t * 0.71)); noise.rain(weather.v.rain * 0.8, 2); noise.breathe(0, true); if ((tickAt -= dt) <= 0) { tickAt = 0.9 + Math.random() * 3; if (e < 0.5) Math.random() < 0.75 ? noise.tick(0.025) : noise.groan(0.06, 60); else if (e > 0.86 && hours < 9 && !(score && s > 46)) { noise.bird(0.028); tickAt = 0.35 + Math.random() * 1.3; } }
    drawOut();
  }
  function drawOut() {
    const r = renderer; passes.ready(cam); farCam.layers.set(L_OUT); r.setRenderTarget(post.rtMain); r.clear(); r.render(passes.outside, farCam); post.lens({ time: t, exposure, fade, lids, drunk: blur, wet: 0 });
  }

  // ---------- one frame ----------
  function to(next) { state = next; s = 0; if (next === 'black') { darkAt = performance.now(); fade = 1; lamps(0); noise.quiet(0.03, 'end'); noise.air(0, 0.1); noise.ear(260, 0.05); noise.ringing(0.04, 0.12); layOut().catch((e) => console.warn('crash:', e)).finally(() => { ready = true; }); } if (next === 'climb') picked = 0; if (next === 'wake') { dusty = 1; exposure = -1; breathAt = 0; lens(56); } if (next === 'out') goOut(); if (next === 'end') { noise.fade(1.1); if (score) score.letRing(); } }
  // the first few seconds: main.js draws; something's wrong
  let base = null, darkAt = 0, stars = null, starWait = 0;
  function first() {
    if (s > 0.7 && !first.a) { first.a = true; noise.ear(20000); noise.whistle(0.02 + 0.035 * (1 - (K - 2) / 17)); }
    const v = s < 0.35 ? 1 : s < 1.15 ? 0.25 + 0.5 * Math.abs(Math.sin(s * 19)) * (s > 0.8 ? 1 : 0.35) : s > 2.3 && s < 2.55 ? 0.3 : 1; if (v !== base) { base = v; if (carAt(P.z) !== K) { lamps(1); glows = null; K = carAt(P.z); } lamps(v); } if (s >= FIRST) { document.body.classList.add('mid'); cutOff(C); brake(); to('brake'); noise.brake(0.12); snd.master.gain.setTargetAtTime(0.38, snd.a.currentTime, 0.5); return true; } return false;
  }
  function braking(dt) {
    const k = clamp(s / booms.end, 0, 1); speed = lerp(31, 22, k); travel += speed * dt; if (s > 0.9) document.body.classList.remove('mid'); fade = Math.max(0, fade - dt * 5); if (asleep) lids = 1 - smooth(0.15, 0.8, s);
    while (boomed < booms.length && s >= booms[boomed]) { const n = (boomed + 1) / Math.max(1, booms.length), near = clamp(1 - (booms.length - 1 - boomed) / 18, 0.05, 1); noise.boom(near ** 1.4); trauma = Math.max(trauma, 0.2 + 0.75 * near ** 2); jerk = 0.4 + near; lamps(near > 0.5 && Math.random() < 0.7 ? 0.25 : 0.8); boomed++; if (n > 0.6) noise.clatter(3, 0.12 * n); }
    if (level < 1) lamps(Math.min(1, level + dt * 3)); jerk = damp(jerk, 0.35 * smooth(0, 1.2, s), 3, dt); trauma = Math.max(trauma, (0.42 + 0.1 * Math.sin(t * 3.7)) * smooth(0, 0.7, s)); if (s > booms.end - 0.2) { if (!braking.hush) { braking.hush = true; noise.whistleStops(); noise.quiet(0.025); snd.master.gain.setTargetAtTime(0.04, snd.a.currentTime, 0.03); } } else noise.brake(0.12 + 0.22 * k * k);      // (all of it stops, for the length of a blink, before it comes)
    const f = smooth(0, 0.7, s); head.pitch = P.pitch - 0.1 * f - 0.05 * jerk; head.roll = 0.012 * Math.sin(t * 5); eye.y = P.eye - 0.06 * f; const z = P.z + 0.22 * f; if (P.mode === 'sit' || free(P.x, z, 0.2)) eye.z = z; lens(damp(cam.fov, 52, 5, dt));
    bodies.alive(dt, s, jerk); if (C.cats) C.cats.update(dt); debris.step(dt, v1.set(0, -9.8, 3), true); place(dt); drawIn(dt); if (s >= booms.end) { impact(); to('over'); }
  }
  // should something go wrong and keep going wrong, it moves on to what comes after, and never stays stuck
  let faults = 0;
  function frame(real) {
    try { const r = oneFrame(real); faults = 0; return r; } catch (e) {
      if (!faults++) console.warn('crash:', e);
      if (faults > 20) { faults = 0; const on = state === 'wake' || state === 'call' || state === 'climb' || state === 'black'; try { to(on && wreck ? 'out' : 'end'); } catch { state = 'end'; s = 0; } }
      return state !== 'first';
    }
  }
  function oneFrame(real) {
    const dt = Math.min(state === 'out' ? 0.1 : 0.05, real) * hurry; s += dt; T += dt;
    if (state === 'first') return first(); t += dt;
    if (state === 'brake') { braking(dt); return true; }
    if (state === 'over') { over(dt); place(dt); drawIn(dt); if (s >= OVER) to('black'); return true; }
    if (state === 'black') { if ((heartAt -= dt) <= 0) { heartAt = 0.95 + s * 0.05; noise.heart(); } if (s > 3) noise.ringing(0.03, 1.5); place(dt); post.lens({ time: t, exposure: 1, fade: 1 }); if (ready && !warm) { warm = 1; drawIn(0.001); } else if (warm && (s > BLACK || performance.now() - darkAt > BLACK * 1000)) to('wake'); return true; }
    if (state === 'wake' || state === 'call' || state === 'climb') {
      if (state === 'wake') { wake(dt); if (s >= WAKE) to('call'); } else if (state === 'call') call(dt); else climb(dt);
      if (exposure < 0) exposure = lerp(2.9, outExp(), day()); place(dt); if (state === 'climb' && s > 3) post.lens({ time: t, exposure: 1, fade: 1 }); else drawIn(dt); if (state === 'climb' && s > 8.2) to('out'); return true;
    }
    if (state === 'out') { if (!dt) return true; out(dt); if (s >= outLong()) to('end'); return true; }
    if (!oneFrame.over && s > 1.6) { oneFrame.over = true; post.lens({ time: t, exposure: 1, fade: 1 }); theEnd(); if (api.done) api.done(known); } return true;
  }

  // ---------- The End ----------
  // it's finished, and says so; it stays there until you ask to begin again
  function theEnd() {
    const c = document.createElement('style'); c.textContent = `body.crash.ended { cursor: default; } body.crash.ended > #theend:not(#gl):not(#crash) { display: grid !important; }
      #theend { position: fixed; inset: 0; z-index: 99; place-items: center; background: #000; color: var(--ink, #efe6d2); font-family: inherit; text-align: center; }
      #theend h1, #theend button { grid-area: 1 / 1; opacity: 0; transition: opacity 3.2s ease; } #theend h1 { font-weight: normal; font-size: clamp(34px, 6.4vw, 92px); line-height: 1; letter-spacing: .34em; padding-left: .34em; margin: 0; white-space: nowrap; }
      #theend button { margin-top: clamp(150px, 27vh, 260px); font: inherit; font-size: 21px; letter-spacing: .14em; color: inherit; background: none; border: 0; border-bottom: 1px solid transparent; padding: 8px 4px 6px; cursor: pointer; pointer-events: none; }
      #theend.on h1 { opacity: 1; } #theend.ready button { opacity: .8; pointer-events: auto; transition-duration: 1.6s; } #theend button:hover, #theend button:focus-visible { opacity: 1; border-color: var(--gold, #b98a35); outline: none; }`;
    const box = document.createElement('div'), h = document.createElement('h1'), b = document.createElement('button'); box.id = 'theend'; h.textContent = 'THE END'; b.type = 'button'; b.textContent = 'Begin again'; box.append(h, b); document.head.append(c); document.body.append(box);
    document.body.classList.add('ended'); if (document.pointerLockElement) document.exitPointerLock(); const again = () => { if (again.on) return; again.on = true; if (score) score.fade(0.5); setTimeout(() => location.reload(), score ? 550 : 0); }; b.addEventListener('click', again); addEventListener('keydown', (ev) => { if (box.classList.contains('ready') && /^(Enter|NumpadEnter|Space)$/.test(ev.code)) { ev.stopImmediatePropagation(); ev.preventDefault(); again(); } }, true);
    setTimeout(() => box.classList.add('on'), 300); setTimeout(() => { box.classList.add('ready'); b.focus({ preventScroll: true }); }, 5200);
  }

  // ---------- your hands ----------
  // from the brake on, the game's own keys and mouse are shut off (all but Escape), and only your head's your own; and once you're out of the train, not even that: there's nothing to do but watch
  const taken = () => state !== 'first', still2 = ['keydown', 'keyup', 'mousemove', 'mousedown', 'mouseup', 'pointerdown', 'click', 'wheel', 'contextmenu', 'paste'];
  const hands = (e) => {
    if (!taken() || e.code === 'Escape' || oneFrame.over) return; if ((e.type === 'keydown' || e.type === 'pointerdown') && snd.a.state !== 'running') snd.a.resume(); e.stopImmediatePropagation(); if (e.cancelable && !/^F\d+$/.test(e.code || '') && !e.ctrlKey && !e.metaKey) e.preventDefault();
    if (e.type === 'mousemove') { if (document.pointerLockElement && turn.lim && state !== 'out') { const m = 0.0016 * C.settings.mouse; turn.yaw = clamp(turn.yaw - e.movementX * m, -turn.lim, turn.lim); turn.pitch = clamp(turn.pitch - e.movementY * m, -0.8, 0.8); turn.moved = true; } }
    else if (state === 'call' && box && box.on && box.on.menu) { if (e.type === 'keydown') box.key(e); else if (e.type === 'wheel') box.wheel(e); else if (e.type === 'click') box.click(); } else if (e.type === 'click' && !document.pointerLockElement) { try { const p = document.getElementById('gl').requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch { /* as it is */ } }
  };
  for (const k of still2) addEventListener(k, hands, { capture: true, passive: false });

  document.addEventListener('visibilitychange', () => { if (document.hidden) snd.a.suspend(); else snd.a.resume(); });

  const api = { get score() { return score; }, eyes: farCam, look(e) { const was = exposure; exposure = e; fade = lids = blur = 0; drawOut(); exposure = was; }, frame, known, done: null, get on() { return taken(); }, get state() { return state; }, get s() { return s; }, get ready() { return ready; }, get bodies() { return bodies; }, get debris() { return debris; }, get wreck() { return wreck; }, get rest() { return rest; }, get cats() { return cats; }, get mid() { return carFront(K) - LEN / 2; }, get exposure() { return exposure; }, me, get K() { return K; }, get booms() { return booms; }, get hours() { return hours; }, get box() { return box; }, noise, turn,
    set hurry(v) { hurry = v; }, get theta() { return theta; },
    // (main.js, just before it draws, while the game's still going: your compartment's lamps)
    dim() { if (state === 'first' && carAt(P.z) === 16) roomLamps(level); } };
  return api;
}
