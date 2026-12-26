// Carriage, the mice: getting small and getting big again: being sucked in at a vent, squeezing through the end of a tunnel, and popping out into
// the car. makeInOut is called once, by mice.js, with:
//   A       what main.js gave mice.js (P: where you are on the train, keys, snd(), help(), collide() and freeHands() are used here)
//   Y       where you've got to; rcam: the camera's place on the train; both belong to mice.js, and are changed here
//   made    the tunnel and the sounds (mice-make.js); vents: mice-vents.js; puff: mice-puff.js; enter: what to do once you're in (mice-ride.js)
//   doors   { done: the cars whose tunnels you've finished, keep(): save them, isOpen(k) }
// It gives back goIn(k), which starts it, and what each state does in a frame: sucked(dt), squeezing(dt), popping(dt).
import * as THREE from '../vendor/three.module.js';
import { clamp, lerp, soft, wrap } from './util.js';
import { FIRST, LAST, TALL, real, zOf } from './mice-vents.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

export function makeInOut({ A, Y, made, rcam, vents, doors, puff, enter }) {
  const { P, keys } = A, E = new THREE.Euler(0, 0, 0, 'YXZ');
  const aimAt = (p, yaw, pitch, roll) => { rcam.p.copy(p); rcam.q.setFromEuler(E.set(pitch, yaw, roll)); };

  function goIn(k) {
    if (Y.state !== 'out' || !doors.isOpen(k)) return; made.make(k); if (P.mode === 'sit') return; if (!made.snd && A.snd()) made.getSound();
    Object.assign(Y, { state: 'suck', k, t: 0, from: { p: V3(P.x, P.eye, P.z), yaw: P.yaw, pitch: P.pitch }, armed: false });
    keys.clear();
    A.freeHands();
    vents.IN[k].want = 1;
    if (made.snd) made.snd.suck();
    A.help();
  }
  function sucked(dt) {
    // first a tug, then you go: down to the floor, smaller and smaller, and in through the vent
    const v = vents.IN[Y.k], T = 1.45, tug = 0.32;
    Y.t = Math.min(Y.t + dt, made.ride && made.ride.k === Y.k ? 9 : T - 0.02);
    const k = clamp((Y.t - tug) / (T - tug), 0, 1), a = Y.from, end = v.p.clone().addScaledVector(v.into, 0.03), d = k * k * (0.35 + 0.65 * k),
      h = Math.exp(lerp(Math.log(TALL), Math.log(0.03), soft(clamp(k * 1.12, 0, 1))));
    const e = a.p.clone().lerp(end, d);
    e.y = Math.max(0.02, lerp(h, end.y, soft(clamp((k - 0.45) / 0.5, 0, 1))));
    e.x += Math.sin(Y.t * 50) * 0.012 * (1 - k) * Math.min(1, Y.t * 4);
    const g = soft(clamp((Y.t + 0.1) / 0.8, 0, 1)), q = k < 0.97 ? end : v.p.clone().addScaledVector(v.into, 1),
      want = Math.atan2(-(q.x - e.x), -(q.z - e.z)), down = Math.atan2(q.y - e.y, Math.max(0.05, Math.hypot(q.x - e.x, q.z - e.z)));
    aimAt(e, a.yaw + wrap(want - a.yaw) * g, lerp(a.pitch, down, g), Math.sin(Y.t * 9) * 0.1 * Math.sin(Math.PI * k));
    rcam.fov = 52 + 62 * Math.sin(Math.PI * clamp(k * 0.92, 0, 1)) + 14 * k;
    Y.fade = soft(clamp((k - 0.9) / 0.1, 0, 1));
    P.x = e.x;
    P.z = e.z;
    if (Y.t >= T && made.ride && made.ride.k === Y.k) enter();
    else if (!made.making && !(made.ride && made.ride.k === Y.k)) { Y.state = 'out'; Y.fade = 0; P.x = a.p.x; P.z = a.p.z; }
  }

  function squeezing(dt) {
    const { add, sub, mul } = made.kit;
    Y.t += dt;
    const k = clamp(Y.t / 0.36, 0, 1);
    if (Y.how !== 'back') { const w = made.ride.track.ways[Y.how], f = w.at(w.len); Y.eye = add(Y.near, mul(sub(sub(f.p, mul(f.T, 0.9)), Y.near), soft(k))); }
    Y.eye = Y.eye.map((v) => v + (Math.random() - 0.5) * 0.12 * k);
    Y.wide = 104 - 62 * k * k;
    Y.fade = soft(clamp((k - 0.7) / 0.3, 0, 1));
    if (k >= 1) popOut();
  }
  function popOut() {
    const { track, k } = made.ride, out = track.recipe.out; let from, to, yaw, look, pitch = -0.1;
    // (you go out backwards by the end of it, so you see what you came out of)
    if (Y.how === 'side') {
      from = real(track.side.at(track.side.len).p, Y.k);
      to = V3(out.land[0], TALL, zOf(k, out.land[1]));
      yaw = Math.atan2(-(to.x - from.x), -(to.z - from.z));
      look = yaw + Math.PI;
      pitch = clamp(Math.atan2(from.y - TALL, Math.hypot(to.x - from.x, to.z - from.z)), -1, 0);
    }
    else {
      const v = Y.how === 'main' ? vents.OUT[k] : vents.IN[k];
      from = v.p.clone();
      v.set(1);
      v.want = 0.12;
      to = v.p.clone().addScaledVector(v.into, k === FIRST && Y.how === 'back' ? -0.95 : k === LAST && Y.how === 'main' ? -1.1 : -0.27);
      to.y = TALL;
      yaw = look = Math.atan2(v.into.x, v.into.z);
      pitch = -1.02;
      if (Y.how === 'main' && !doors.done.has(k)) { doors.done.add(k); doors.keep(); }
    }
    Object.assign(Y, { state: 'pop', t: 0, from: { p: from, yaw }, to: { p: to, yaw: look, pitch }, sprung: false });
    P.x = to.x;
    P.z = to.z;
    puff(from, Y.how === 'side' ? out.what : 'dust', to.clone().sub(from).setY(0.4));
    if (made.snd) made.snd.pop(Y.how === 'side' ? out.what : '');
    made.guide.root.visible = false;
    A.help();
  }
  function popping(dt) {
    // out you come, growing
    Y.t += dt;
    const T = Y.how === 'side' ? 1.25 : 0.95, k = clamp(Y.t / T, 0, 1), a = Y.from, b = Y.to, g = soft(clamp(Y.t / 0.6, 0, 1)),
      e = a.p.clone().lerp(b.p, 1 - (1 - k) * (1 - k * 0.6));
    e.y = Math.min(1.98, lerp(a.p.y, TALL, Math.sqrt(k)) + Math.sin(Math.PI * k) * 0.36 * g);
    aimAt(e, a.yaw + wrap(b.yaw - a.yaw - 0.001) * soft(clamp((k - 0.12) / 0.62, 0, 1)), lerp(0.3, b.pitch, soft(clamp(k * 1.2, 0, 1))), Math.sin(Math.PI * k) * 0.3);
    rcam.fov = lerp(118, 52, soft(k));
    Y.fade = 0;
    if (k > 0.6 && !Y.sprung && Y.how === 'main' && Y.k > LAST) { Y.sprung = true; if (made.snd) made.snd.open(); }
    if (k >= 1) {
      Y.state = 'out';
      P.x = b.p.x;
      P.z = b.p.z;
      P.eye = TALL - 0.28;
      P.yaw = b.yaw;
      P.pitch = b.pitch;
      P.mode = 'walk';
      P.seat = null;
      A.collide();
      if (made.snd) { made.snd.thud(64, 0.5, 0.25); made.snd.hiss(500, 120, 0.2, 0.25, 'lowpass'); }
      A.help();
      return;
    }
  }
  return { goIn, sucked, squeezing, popping };
}
