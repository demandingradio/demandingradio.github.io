// Carriage, the mice: there are tunnels all round the train, and through them you can skate, very small. This file is the
// way in: what state you're in, what each frame does, which vents are open, and what main.js is given.
//   The vent at the very back of the train (car 19) takes you by itself. All the others are shut. Ride a car's tunnel to its
//   end and you come out beyond it, and the next car's vent, across the gangway from you, opens (E goes in).
//   Each tunnel also has a hidden way out part way along, which comes out of something in that car. That doesn't open anything.
// The pieces, all made by makeMice below:
//   mice-vents.js the vents, and where they are; mice-make.js fetching and making a tunnel; mice-in-out.js being sucked in and popping out;
//   mice-puff.js what comes out with you; mice-ride.js riding, and the camera; mice-view.js drawing it.
// The rest is only fetched when you first come near an open vent (all but the sums in mice-path.js):
//   mice-lines.js the eighteen tunnels; mice-track.js makes one; mice-skate.js how you skate; mice-rider.js you on your board; mice-score.js cool points, mice-hud.js writing them; mice-board-sound.js; mice-themes.js how each looks and sounds;
//   mice-draw.js, mice-paint.js, mice-props.js, mice-town.js drawing it; mice-mouse.js a mouse; mice-sound.js; mice-leap.js the leap through the car.
// Making one takes the best part of a second, so it's done a few milliseconds at a time, between pictures, as you come up to its vent.
import * as THREE from '../vendor/three.module.js';
import { ahead, behind, CX, KS } from './train-measure.js';
import { clamp, damp } from './util.js';
import { FIRST, LAST, makeVents, real, zOf } from './mice-vents.js';
import { makeTunnels } from './mice-make.js';
import { makeInOut } from './mice-in-out.js';
import { makePuff } from './mice-puff.js';
import { makeRide } from './mice-ride.js';
import { makeView } from './mice-view.js';

const SAVE = 'carriage_mice', V3 = (x, y, z) => new THREE.Vector3(x, y, z), v3 = (a) => V3(a[0], a[1], a[2]);

// A: the scene, the train, the renderer and so on, as main.js has them; cast(), june() and snd() may give nothing yet
export function makeMice(A) {
  const { scene, train, P, settings } = A;
  let done = new Set(); try { done = new Set((JSON.parse(localStorage.getItem(SAVE)) || {}).done || []); } catch (e) { /* none kept */ }
  const keep = () => { try { localStorage.setItem(SAVE, JSON.stringify({ done: [...done] })); } catch (e) { /* full, or private */ } };
  // (?mice=9: start at car 9's vent, open, for testing)
  const test = +new URLSearchParams(location.search).get('mice'), isOpen = (k) => k === FIRST || k === test || done.has(k) || done.has(behind(k));   // (its own counts too: 18's was open before there was an 18A)

  // ---------- where you've got to ----------
  // state: 'out' (your own size), 'suck', 'mouse', 'leap', 'squeeze', 'pop'
  // (m: the skater, from mice-skate.js; yaw, pitch: how far you've looked round with the mouse, and looked: how long ago)
  const Y = { state: 'out', k: 0, m: null, t: 0, yaw: 0, pitch: 0, looked: 9, eye: [0, 0, 0], way: 'main', sink: 0,
    roll: 0, shake: 0, slide: 0, speed: 0, wide: 84, fade: 0, armed: true, from: null, to: null, tug: 0 };
  // rcam: where your eyes are on the train, however big you are; cam: the same place in the tunnel
  const rcam = { p: V3(0, 0, 0), q: new THREE.Quaternion(), fov: 52, roll: 0 }, E = new THREE.Euler(0, 0, 0, 'YXZ'), basis = new THREE.Matrix4(),
    lie = new THREE.Quaternion();
  const people = () => [...((A.cast() && A.cast().cast) || []).map((c) => c.person), ...(A.june() && A.june().person ? [A.june().person] : [])];

  // ---------- the pieces ----------
  // (the vents first: the order things join the scene in stays the same)
  const vents = makeVents({ scene, train }), { IN, OUT, hits } = vents, cam = new THREE.PerspectiveCamera(75, 1, 0.06, 1500),
    made = makeTunnels({ A, Y, cam, people }), { puff, settle } = makePuff(scene, Y), { enter, sliding, leaping, leave, going, key } = makeRide({ A, Y, made }),
    { goIn, sucked, squeezing, popping } = makeInOut({ A, Y, made, rcam, vents, doors: { done, keep, isOpen }, puff, enter }),
    { small, look, cut, uncut } = makeView({ A, Y, made, cam, rcam, people });

  // ---------- each frame ----------
  // dt: real seconds. act: whether the game's running (not paused)
  function step(dt, act) {
    settle(dt); Y.fade = damp(Y.fade, 0, 7, dt); near(dt);
    if (made.hud) made.hud.frame(dt, Y.state === 'mouse' || Y.state === 'leap' ? Y.m : null, act);
    if (Y.state === 'out') return;
    if (!act && Y.state !== 'pop') dt = 0;
    if (Y.state === 'suck') sucked(dt);
    if (Y.state === 'mouse') sliding(dt, act && dt > 0);
    if (Y.state === 'leap') leaping(dt);
    if (Y.state === 'squeeze') { if (Y.how !== 'back') going(dt); squeezing(dt); }
    if (Y.state === 'pop') popping(dt);
    if (Y.state === 'mouse' || Y.state === 'squeeze') {
      // the camera, small, and the same place on the train
      const { look, side, up } = Y.face, now = performance.now(), sh = Y.state === 'mouse' ? Y.shake : 0;
      cam.position.set(...Y.eye);
      cam.quaternion.setFromRotationMatrix(basis.makeBasis(v3(side), v3(up), v3(look).negate()));
      // (a hard landing shakes it)
      if (Y.state === 'mouse') cam.quaternion.multiply(lie.setFromEuler(E.set(Math.sin(now * 0.071) * sh * 0.012 - Y.sink * 0.12, -Y.roll * 1.15,
        -Y.roll + Math.sin(now * 0.053) * sh * 0.014)));
      // (P.x: nobody on the train takes you for somebody standing in their way)
      rcam.p.copy(real(Y.eye, Y.k)); rcam.q.copy(cam.quaternion); rcam.fov = Y.wide; P.z = rcam.p.z; P.x = 60;
      made.ride.draw.update(dt, Y.eye, Y.state === 'mouse' ? made.self.stage.localToWorld(v3(Y.m.v)).sub(made.self.stage.position).toArray() : [0, 0, 0], Y.m.s, Y.m.way !== 'main', made.snd && made.ride.theme.sound === 'techno'
        ? { beat: made.snd.beat, bar: made.snd.bar } : { beat: 0.5 + 0.5 * Math.sin(performance.now() / 150), bar: 0 }, (v) => made.snd && made.snd.squeak(v), made.self.stage.localToWorld(made.self.rider.root.position.clone().setY(made.self.rider.root.position.y + 1.5)).toArray());
    }
    if (Y.state === 'leap') { P.z = made.leap.at.z; P.x = 60; rcam.fov = made.leap.fov; }
  }

  // ---------- the vents while you're your own size ----------
  let clock = 0, whistle = 0, nearest = null;
  function near(dt) {
    clock += dt; const free = Y.state === 'out' && A.free() && P.mode === 'walk'; let best = null, bd = 9;
    vents.slats(dt);
    if (Y.state === 'out' || Y.state === 'pop') for (const k of KS) {
      const v = IN[k], open = isOpen(k) && !(Y.state === 'pop' && !Y.sprung && k === ahead(Y.k));
      v.want = open ? 1 : 0.12;
      const d = Math.hypot(v.p.x - P.x, v.p.z - P.z);
      if (open && d < bd) { bd = d; best = k; }
    }
    nearest = best; const k = best; whistle = Y.state === 'out' && k ? clamp((7 - bd) / 5, 0, 1) * (k === FIRST ? 0.4 : 0.16) : 0;
    if (k && bd < 6 && A.started() && Y.state === 'out') {
      if (made.blocked.k !== k || performance.now() > made.blocked.until) made.make(k);
      if (!made.snd && A.snd()) made.getSound();
    }
    if (k === FIRST && free) { if (bd > 2.2) Y.armed = true; else if (bd < 0.95 && Y.armed) goIn(FIRST); }
    vents.dust(k, bd, clock);
  }
  const acts = Object.keys(hits).map(Number).map((k) => ({ obj: hits[k], reach: 1.9, label: () => (Y.state === 'out' && isOpen(k) && P.mode === 'walk'
    ? 'go in' : null), use: () => goIn(k) }));

  if (test >= LAST && test <= FIRST) { P.x = CX; P.z = zOf(test, test === FIRST ? 20.3 : 23.5); P.yaw = Math.PI / 2; P.pitch = -0.7; }
  return {
    acts, step, stare: (dt) => {
      if (Y.state === 'leap') made.leap.stare(dt);
    }, IN, OUT, Y, get ride() {
      return made.ride;
    }, get guide() {
      return made.guide;
    }, get leap() {
      return made.leap;
    }, get hud() {
      return made.hud;
    }, isOpen, goIn, make: made.make, music: made.music, enter, leave, get sound() {
      return made.snd;
    },
    // you're not your own size (or on the way to being)
    get on() {
      return Y.state !== 'out';
    }, get small() {
      return small();
    }, get slow() {
      return Y.state === 'leap' ? made.leap.slow : 1;
    }, get fade() {
      return Y.fade;
    }, get blur() {
      return Y.state === 'leap' ? made.leap.blur : 0;
    }, get lids() {
      return Y.state === 'leap' ? made.leap.lids : 0;
    }, get muffle() {
      return Y.state === 'leap' ? 1 - made.leap.slow : 0;
    },
    help: () => (Y.state === 'mouse'
      ? '<b>W</b> push &nbsp; <b>A</b> <b>D</b> steer, spin &nbsp; <b>Space</b> crouch and jump &nbsp; <b>arrows</b> tricks &nbsp; <b>left Shift</b> grind &nbsp; <b>E</b> two wheels &nbsp; <b>Q</b> grab &nbsp; <b>X</b> back out'
      : ''),
    key,
    mouse(e) {
      if (Y.state === 'out') return false;
      const s = 0.0022 * settings.mouse;
      if (Y.state === 'mouse') { Y.looked = 0; Y.yaw = clamp(Y.yaw - e.movementX * s, -2.6, 2.6); Y.pitch = clamp(Y.pitch - e.movementY * s, -0.8, 0.6); }
      return true;
    },
    place(rc) { if (Y.state === 'out') return; if (Y.state === 'leap') { made.leap.place(rc); return; } rc.position.copy(rcam.p); rc.quaternion.copy(rcam.q); },
    fov: () => (Y.state === 'out' ? null : rcam.fov),
    look, open: (exp) => (Y.state === 'leap' ? 1 + made.leap.calm * clamp((exp - 0.8) * 0.5, 0.08, 0.45) : 1), cut, uncut,
    // the sounds, each frame
    hear() {
      if (!made.snd) return;
      if (made.wheels) made.wheels.frame(Y.state === 'mouse' && A.running() ? Y.m : null, 1 / 60);
      const s = Y.state === 'mouse', leap = Y.state === 'leap', tune = made.music.has(Y.k);
      made.music.frame({ snd: A.snd(), k: Y.k, on: s || leap, speed: Y.speed, air: s && Y.m.mode === 'air' ? Y.m.air : 0, leap: leap ? made.leap.t : -1, quiet: !A.running() });
      made.snd.frame({ on: s || Y.state === 'leap', speed: s ? Y.speed : 0, song: made.ride && !tune && made.ride.theme.sound, k: s ? (Y.m.way === 'main' ? Y.m.s / made.ride.track.main.len : 0.5) : 0.6,
        slow: Y.state === 'leap' ? made.leap.slow : 1, quiet: !A.running(), vent: whistle, ventAt: nearest ? IN[nearest].p : null });
    },
  };
}
