// Carriage: using the big telescope in the observatory car. Step up to the eyepiece (E) and you see the real sky
// over the train tonight. The mouse moves it, the wheel goes in and out, Space switches the eyepiece for the
// camera, Tab opens the two dials, where you set the numbers you've looked up in the big book (sky-book.js). The
// train is always on the Equator, so in the course of a year the whole sky comes over; if what you ask for isn't
// up tonight, the sky is turned to a night when it is. Around this file:
//   scope-clock.js     what moment it is, what's up and when; scope-aim.js: pointing it, following a thing, going to one
//   scope-panel.js     the words on the screen, and the help line
//   heavens.js         where everything in the sky is, at any moment
//   scope-sky.js       draws it: the stars and the photographs; scope-worlds.js: the Sun, the Moon and the planets
//   scope-list.js      the best things to look at; scope-name.js: what's this you're looking at?
//   scope-dials.js     the two dials; scope-photos.js: the photographs you keep; scope-chart.js: the chart on the desk
//   scope-build.js     the telescope and its dome; night-stars.js: the stars you see from the train
//   stars-load.js      the star list itself, fetched once for both
import * as THREE from '../vendor/three.module.js';
import { ScopeSky } from './scope-sky.js';
import { LIST } from './scope-list.js';
import { makeDials } from './scope-dials.js';
import { makeNamer } from './scope-name.js';
import { drawChart } from './scope-chart.js';
import { makePhotos } from './scope-photos.js';
import { makeClock } from './scope-clock.js';
import { makeAim } from './scope-aim.js';
import { makePanel } from './scope-panel.js';
import { makeSkyBook } from './sky-book.js';
import { add, altAz, apart, dirOf, horizon, raDec, skyAt } from './heavens.js';
import { NightStars } from './night-stars.js';
import { settings } from './settings.js';
import { clamp, damp, soft, wrap } from './util.js';

const D = Math.PI / 180, ss = THREE.MathUtils.smoothstep, WIDE = 14;

export function makeScope(A) {
  const { train, renderer, P } = A, T = train.scope, S = T.S, car = train.cars.find((c) => c.k === 19),
    sky = new ScopeSky(renderer), stars = new NightStars(A.scene), lamps = car.fixtures.filter((f) => f.col),
    WARM = new THREE.Color(0xffc890), RED = new THREE.Color(0xff3a18), mix = new THREE.Color();
  // you at it. on: you're there; leaving: on your way back; k: how far your head's come to it, 0 to 1; look: how much you see through it, 0 to 1;
  // waiting: what you've asked for, till it's dark; fadeTo: the hour you're running on to; wet: too wet to open the dome; down: the keys held
  const Y = { on: false, leaving: false, k: 0, look: 0, waiting: null, fadeTo: null, wet: false, down: new Set() };
  // the view: c where it points, R and U right and up in it; fov in degrees; eye 1 at the eyepiece, 0 on the camera
  const V = { c: null, R: null, U: null, fov: 3, want: 3, eye: 1, cam: false, expo: 0, steady: 0, lock: null, off: null, go: null,
    nights: 0, run: 0, rate: 0, vx: 0, vy: 0, speed: 0 };
  const things = LIST.flatMap((g) => g.things.map(([name, at, fov, what, far, line, o]) => ({ name, at, fov, what, far, line, ...o, v: typeof at === 'string'
    ? null : dirOf(...at) })));
  { let i = 0; for (const g of LIST) g.list = g.things.map(() => things[i++]); }
  // the clock (it changes, so C.dayNow and the like are read live), the book, the dials, the names, the photographs, the words, and pointing it
  const C = makeClock({ A, V }), { night, when, tonight, place_, nightFor, cloud, blocked, dateOf } = C;
  const book = makeSkyBook({ fx: () => A.fx(), sky, things, tonight, horizon, place: (o, d) => place_(o, d),
    nightFor: (o, d) => nightFor(o, d, 0), leaves: car.leaves, say: (a, b) => A.toast(a, b) });
  const dials = makeDials({ el: () => panel.el.dials, tick: () => A.fx().play('tick'), turnTo: (ra, dec) => pointAt(ra, dec), closed: () => panel.help() });
  const what = makeNamer({ sky, things, V, day: () => C.dayNow, cloud: () => cloud(), when }), photos = makePhotos(car.frames);
  const panel = makePanel({ V, Y, C, sky, dials, what, book });
  const { aimAt, aimKeep, lockTo, goTo, pointAt, aim, runOn, closest, runningOn, fly, steer, level } = makeAim({ A, V, Y, C, sky, things, book, dials, panel });

  function build() {
    panel.build();
    addEventListener('wheel', (e) => {
      if (!Y.on || Y.leaving) return;
      const d = e.deltaY * (e.deltaMode === 1 ? 33 : 1);
      if (dials.on) dials.wheel(d);
      else { V.want = clamp(V.want * Math.exp(d * 0.0016), closest(), WIDE); if (V.go) V.go.f1 = V.want; }
    }, { passive: true });
    addEventListener('keyup', (e) => Y.down.delete(e.code)); addEventListener('blur', () => Y.down.clear());
    addEventListener('mousedown', (e) => {
      if (!Y.on || Y.leaving || e.button || !document.pointerLockElement) return; if (dials.on) dials.go(); else if (V.cam) keep();
    });
  }

  // ---------- stepping up to it, and away ----------
  function open() {
    if (Y.on) return;
    if (!panel.el) build();
    A.freeHands(); Y.on = true; Y.leaving = false; Y.down.clear(); sky.load(); panel.anew(); V.go = null; dials.drop();
    A.fx().play('tick');
    if (!V.c) {
      const d = night(), h = horizon(d), b = skyAt(d, h.up), pick = ['saturn', 'jupiter', 'moon'].find((p) => altAz(h, b[p].v).alt > 30 && b[p].phase > 0.05);
      aimAt(C.dayNow > 0.5 ? h.up : pick ? b[pick].v : things.map((o) => o.v).filter(Boolean).find((v) => altAz(h, v).alt > 40) || h.up);
      V.fov = V.want = 5;
      if (pick && C.dayNow < 0.5) lockTo(things.find((o) => o.at === pick));
    }
    panel.help();
  }
  function close() {
    if (!Y.on || Y.leaving) return;
    Y.leaving = true; dials.drop(); book.slipBy(false);
    for (const e of Object.values(panel.el)) e.classList.remove('on');
    Y.down.clear(); A.fx().play('tick');
  }
  function done() {
    Y.on = false; Y.leaving = false; S.wantLaser = 0; V.cam = false; V.eye = 1; A.fx().loop('scope', 0, 200); setTimeout(() => { if (!Y.on) sky.rest(); }, 20000);
  }

  // ---------- keys and mouse ----------
  function key(e) {
    e.preventDefault(); const c = e.code; if (Y.leaving || Y.k < 0.5) return true;
    const n = /^(Digit|Numpad)(\d)$/.exec(c), sign = c === 'Minus' || c === 'NumpadSubtract' ? 1 : c === 'Equal' || c === 'NumpadAdd' ? -1 : 0;
    if (dials.on) { dials.key(e, n ? +n[2] : null, sign); return true; }
    if (['KeyE', 'KeyQ', 'Backspace'].includes(c)) { if (!e.repeat) close(); return true; }
    if (c === 'Tab' || n) { if (!e.repeat && !V.go) { A.fx().play('switch'); dials.open(raDec(V.c), n ? +n[2] : undefined); panel.help(); } return true; }
    if (c === 'Space' && !e.repeat) { V.cam = !V.cam; V.expo = 0; V.want = Math.max(V.want, closest()); A.fx().play(V.cam ? 'clack' : 'switch'); panel.help(); }
    else if (c === 'KeyI' && !e.repeat && V.lock && V.lock.ir) { sky.ir = !sky.ir; V.expo = Math.min(V.expo, 0.25); A.fx().play('switch'); panel.help(); }
    else if (c === 'KeyN' && !e.repeat && (blocked() || Y.waiting)) runOn();
    else if (c === 'KeyP' && V.cam && !e.repeat) keep();
    else Y.down.add(c);
    return true;
  }
  function mouse(e) {
    if (!Y.leaving && !dials.on && Y.look > 0.3 && !V.go) { const s = V.fov * 0.0017 * settings.mouse; V.vx += e.movementX * s; V.vy += e.movementY * s; }
    return true;
  }

  // ---------- each frame ----------
  function step(dt, t, ws) {
    C.t0 = t; const h = A.getHours();
    if (h < C.lastH - 12) C.passed++;
    C.lastH = h; const dn = night(), hz = horizon(dn);
    C.dayNow = ss(ws ? ws.sunDir.y : Math.sin((h - 6) / 12 * Math.PI), -0.16, 0.06);
    Y.k = clamp(Y.k + (Y.on && !Y.leaving ? dt / 1.0 : -dt / 0.8) * (Y.look > 0 && Y.leaving ? 0 : 1), 0, 1);
    Y.look = clamp(Y.look + (Y.on && !Y.leaving && Y.k >= 1 ? dt / 0.9 : -dt / 0.45), 0, 1);
    if (Y.on && Y.leaving && Y.k <= 0) done();
    surroundings(dt, t, hz, dn); book.step(dt);
    if (Math.abs(train.car - 19) < 1) book.inRoom();
    const w = A.weather.v; Y.wet = w.rain > 0.04 || w.snow > 0.04; const fine = !Y.wet && (Y.on || (C.dayNow < 0.5 && w.ovc < 0.7));
    S.wantOpen = fine ? 1 : 0;
    if (V.c) { const a = altAz(hz, V.c); S.wantAz = wrap(-a.az * D); S.wantAlt = clamp(a.alt, 27, 88) * D; }
    S.wantLaser = Y.on && V.cam && C.dayNow < 0.4 && !Y.leaving ? 1 : 0;
    if (Math.abs(car.zf - P.z) < 60 || Y.on) T.step(dt, t);
    const fx = A.fx(), near = Math.max(0, 1 - Math.hypot(P.x - T.root.position.x, P.z - T.root.position.z) / 9);
    fx.loop('scope', near * (S.moving * 0.05 + S.turning * 0.09), 170 + S.moving * 160, 3);
    fx.loop('dome', near * Math.min(1, S.sliding) * 0.1, 320, 1.4);
    if (!Y.on || !V.c) return;
    if (Y.fadeTo) runningOn(dt, h);
    C.runClock(dt, Y.down); const d = when(); sky.worlds.when(d, hz.up);
    // what it's following stays put in the view
    if (V.lock && !V.lock.v && !V.go) { const v = sky.worlds.sky[V.lock.at].v; if (V.off) { const u = add(V.c, add(v, V.off, -1)); aimKeep(u); } V.off = v; }
    else V.off = null;
    if (V.go) fly(dt, d); else steer(dt);
    level(dt); const busy = V.go ? 1 : clamp(V.speed, 0, 1); V.eye = clamp(V.eye + (V.cam ? -dt : dt) / 0.5, 0, 1);
    V.expo = V.cam ? clamp(V.expo + dt * (busy > 0.15 ? -1.5 * busy : 0.36 * (1.25 - V.expo)), 0.1, 1) : 0;
    V.steady = damp(V.steady, V.cam && S.laser > 0.5 && busy < 0.3 ? 1 : 0.12, 1.6, dt);
    panel.step(dt);
  }
  // the lamps are red after dark; the stars come out over the train; one of the screens on the desk is a chart of what's up
  function surroundings(dt, t, hz, d) {
    const night_ = 1 - C.dayNow; stars.load();
    stars.update(d, hz, night_ * night_ * (1 - ss(cloud(), 0, 0.8)), A.exposure(), t, renderer.getPixelRatio());
    if (Math.abs(train.car - 19) > 1) return;
    mix.copy(WARM).lerp(RED, ss(night_, 0.3, 0.9));
    for (const f of lamps) f.col = mix.getHex();
    train.M.redLamp.emissive.copy(mix); train.M.redLamp.color.copy(mix).multiplyScalar(0.5);
    chart(dt, hz, d);
  }
  // the chart's only drawn again when it would look different (in five seconds the sky goes across it by about one dot, or
  // the telescope has moved), and when you could see it; less often from the next car
  let chartT = 0, charted = null;
  function chart(dt, hz, d) {
    if ((chartT -= dt) > 0 || !stars.ready || (Y.on && !Y.leaving)) return;
    const m = car.screens[0], p = V.c, was = charted, x = m.position.x - P.x, z = m.position.z - P.z;
    if (was) {
      if (Math.abs(d - was.d) < (train.car === 19 ? 0.0012 : 0.005) && (p && was.p ? apart(p, was.p) < 0.2 : p === was.p)) return;
      if (-Math.sin(P.yaw) * x - Math.cos(P.yaw) * z < 0.2 * Math.hypot(x, z)) return;          // (it's behind you)
    }
    chartT = 1; charted = { d, p }; drawChart(m.userData.g, { d, hz, stars, pointing: p }); m.material.emissiveMap.needsUpdate = true;
  }

  // ---------- drawing ----------
  const eye = new THREE.Vector3(), out = new THREE.Vector3(), Q = new THREE.Quaternion(), m4 = new THREE.Matrix4(), UP = new THREE.Vector3(0, 1, 0);
  function place(cam) {
    if (Y.k <= 0) return;
    T.eyeAt.updateWorldMatrix(true, false); T.eyeAt.getWorldPosition(eye);
    out.set(1, 0, 0).applyQuaternion(T.az.getWorldQuaternion(Q));
    const e = soft(Y.k), p = eye.clone().addScaledVector(out, 0.035 + 0.3 * (1 - e)); m4.lookAt(p, eye.sub(out), UP);
    Q.setFromRotationMatrix(m4); cam.position.lerp(p, e); cam.quaternion.slerp(Q, e);
  }
  // the sky, in place of the room; false when you're not at the eyepiece
  let snap = false; const shutK = () => 1 - ss(S.open, 0.1, 0.85);
  function draw3(dt, tunnel) {
    if (Y.look <= 0 || !V.c) return false; const f = Y.fadeTo ? 1 - ss(Y.fadeTo.t, 0, 0.8) + ss(Y.fadeTo.t, 1.0, 1.7) : 1, el_ = renderer.domElement;
    sky.render({ c: V.c, R: V.R, U: V.U, fov: V.fov, aspect: el_.width / el_.height, eye: V.eye, expo: V.expo, steady: V.steady,
      day: C.dayNow, cloud: cloud(), dark: Math.max(tunnel, shutK()), fade: Y.look * Y.look * f * (sky.ready ? 1 : 0.2), time: C.t0 },
      dt, null);
    if (snap) {
      snap = false; const full = photos.take(el_, what().name || 'A patch of sky', dateOf(when()));
      panel.say(full ? 'Kept. The oldest one comes down to make room.' : 'Kept. It\u2019s on the wall in the chart room.', 3.5);
    }
    return true;
  }

  // a photograph: the next picture drawn is the one kept
  function keep() {
    if (Y.look < 1 || V.go || snap) return;
    snap = true; A.fx().play('clack'); panel.el.flash.style.transition = 'none'; panel.el.flash.style.opacity = 0.75;
    requestAnimationFrame(() => requestAnimationFrame(() => { panel.el.flash.style.transition = 'opacity .5s'; panel.el.flash.style.opacity = 0; }));
  }

  return { tonight: C.tonightNow, aim, open, close, key: (e) => (book.on ? book.key(e) : key(e)),
    mouse: (e) => (book.on ? book.mouse(e) : mouse(e)), step, book, pointAt, place, draw: draw3,
    get on() { return Y.on || book.on; }, get k() { return Y.k; }, photo: photos.get, V, sky, S, goTo, things,
    get blocked() { return blocked(); }, runOn };
}
