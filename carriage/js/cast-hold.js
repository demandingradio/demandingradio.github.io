// Carriage: what one of the cast does with their hands and feet once the clip has moved them: feet on the pedals,
// hands on the piano's keys, or holding whatever they've got. The things themselves are cast-props.js; bending an
// arm to reach is cast-arms.js; when they have something out is cast-things.js's business.
import * as THREE from '../vendor/three.module.js';
import { carFront } from './train.js';
import { at, reach, roomy, step } from './cast-arms.js';
import { THINGS } from './kit-things.js';

const T = new THREE.Vector3(), F = new THREE.Vector3(), O = new THREE.Vector3(), SIDES = [['L', 1], ['R', -1]], KEYS = { z: carFront(10) - 15.46 + 0.155, y: 0.885 };
const TO_KEYS = new THREE.Vector3(0, -0.22, -1).normalize(), OUTWARD = { L: new THREE.Vector3(-1, 0, 0), R: new THREE.Vector3(1, 0, 0) };
const keyX = (n) => -1.25 + (n - 64) / 88 * 1.36;                        // where note n is, across the keyboard

// me, p: the person (cast-person.js) and their body; height: how tall they are, beside the usual; big: a very big man
export function makeHands({ me, p, big, height, pianist }) {
  const wrist = { L: new THREE.Vector3(), R: new THREE.Vector3() }, fwd = new THREE.Vector3(), left = new THREE.Vector3(); let pedal = 0;

  function pedalling(dt) {
    pedal += dt * 3.6; p.matrices();
    for (const [s, a, o] of [['L', pedal, 0.09], ['R', pedal + Math.PI, -0.09]]) {
      const f = 0.33 + Math.cos(a) * 0.15;
      step(p, s, T.set(me.x + fwd.x * f + fwd.z * o, 0.36 + Math.sin(a) * 0.15, me.z + fwd.z * f - fwd.x * o), me.yaw);
    }
  }
  function playing(dt) {
    const H = pianist.hands; p.matrices();
    for (const s of ['L', 'R']) {
      const x = s === 'L' ? Math.min(keyX(H.L.n), keyX(H.R.n) - 0.16) : keyX(H.R.n), w = wrist[s]; T.set(x, KEYS.y - H[s].down * 0.018, KEYS.z);
      if (!w.x) w.copy(T);
      w.lerp(T, Math.min(1, dt * 9)); w.y = T.y;
      reach(p, s, w, TO_KEYS, OUTWARD[s]);
    }
  }
  // held in front of them: f metres out and y up, a hand at each side of it
  function inFront(g, f, y, tilt, { apart, near, low, inward }) {
    g.position.set(me.x + fwd.x * f, y, me.z + fwd.z * f); g.rotation.set(tilt, me.yaw, 0, 'YXZ');
    for (const [s, k] of SIDES) {
      T.copy(g.position).addScaledVector(left, k * apart).addScaledVector(fwd, -near); T.y -= low;
      reach(p, s, T, F.copy(fwd).addScaledVector(left, -k * inward).normalize(), O.copy(left).multiplyScalar(k));
    }
  }
  const HOLD = {
    // read in the lap, or on their feet
    book: (g) => inFront(g, big ? 0.52 : me.pose === 'stand' ? 0.33 : 0.36, me.pose === 'stand' ? 1.14 * height
      : me.y + 0.8, -0.6, { apart: 0.15, near: 0.06, low: 0.03, inward: 0.55 }),
    // looked down into, at the chest
    camera: (g) => inFront(g, 0.27, 1.2 * height, 0, { apart: 0.07, near: 0.05, low: 0.05, inward: 0.7 }),
    tripod(g) { g.position.set(me.x + fwd.x * 0.42, 0, me.z + fwd.z * 0.42); g.rotation.set(0, me.yaw, 0); },
    lamp(g) { inHand(g, 1); g.rotation.set(0, me.yaw, Math.sin(performance.now() / 420) * 0.07); },
    cards(g) { inHand(g); g.position.y += 0.035; g.position.addScaledVector(fwd, 0.02); g.rotation.set(-0.35, me.yaw, 0, 'YXZ'); },
    cup(g) { inHand(g); g.position.y += 0.02; g.position.addScaledVector(fwd, 0.03); },
  };
  HOLD.glass = HOLD.cup;
  // the kit's things (kit-things.js), by how each is held
  const lap = (sitting, standing) => (me.pose === 'stand' ? standing * height : me.y + sitting), out = big ? 0.14 : 0;
  const HOW = {
    cup(g) { inHand(g); g.position.y -= 0.03; g.position.addScaledVector(fwd, 0.03); }, glass(g) { inHand(g); g.position.y -= 0.075; g.position.addScaledVector(fwd, 0.03); },
    onehand(g) { inHand(g); g.position.addScaledVector(fwd, 0.02); }, smoke(g) { inHand(g, 1.05); g.rotation.set(-0.35, me.yaw, 0, 'YXZ'); }, cards: (g) => HOLD.cards(g),
    read: (g) => inFront(g, out + (me.pose === 'stand' ? 0.33 : 0.36), lap(0.8, 1.14), -0.6, { apart: 0.12, near: 0.06, low: 0.03, inward: 0.55 }), write: (g) => inFront(g, out + (me.pose === 'stand' ? 0.32 : 0.35), lap(0.74, 1.08), -0.42, { apart: 0.13, near: 0.05, low: 0.03, inward: 0.6 }),
    broad: (g) => inFront(g, out + (me.pose === 'stand' ? 0.36 : 0.4), lap(0.86, 1.18), -0.95, { apart: 0.24, near: 0.05, low: 0.05, inward: 0.35 }),
    needle: (g) => inFront(g, out + 0.32, lap(0.76, 1.1), -0.15, { apart: 0.075, near: 0.05, low: 0.02, inward: 0.75 }), onework: (g) => inFront(g, out + 0.33, lap(0.76, 1.05), -0.25, { apart: 0.1, near: 0.02, low: 0.02, inward: 0.7 }),
    carry: (g) => inFront(g, out + 0.38, lap(0.62, 1.0), 0, { apart: 0.16, near: 0.02, low: 0.035, inward: 0.25 }), polish: (g) => inFront(g, out + 0.3, lap(0.85, 1.16), -0.2, { apart: 0.06, near: 0.05, low: 0.0, inward: 0.8 }), wipe(g) { inHand(g); g.position.y -= 0.02; },
    cradle: (g) => { inFront(g, out + 0.24, lap(0.72, 1.12), 0.15, { apart: 0.1, near: 0.02, low: 0.075, inward: 0.85 }); g.rotation.z = 0.18; },
    stick(g) { T.set(me.x + fwd.x * 0.2 - left.x * 0.24, 0.86, me.z + fwd.z * 0.2 - left.z * 0.24); g.position.copy(T); g.rotation.set(0, me.yaw, 0); T.y += 0.05; reach(p, 'R', T, F.copy(fwd), O.copy(left).negate()); },
  };
  // a trolley, pushed: a hand at each end of its handle
  function pushing() { for (const [s, k] of SIDES) { T.set(me.x + fwd.x * 0.3 + left.x * k * 0.15, 0.99, me.z + fwd.z * 0.3 + left.z * k * 0.15); reach(p, s, T, F.copy(fwd), O.copy(left).multiplyScalar(k)); } }
  // in one hand (userData.side says which), between the wrist and the fingers
  function inHand(g, along = 0.95) {
    const s = g.userData.side; at(p.bones[s + '_Hand'], g.position).lerp(at(p.bones[s + '_Finger2'], T), along); g.rotation.set(0, me.yaw, 0);
  }

  // each time their body moves (dt: since it last did). atPiano: it's them playing; kind, g: what they're holding, if anything
  return function hands(dt, { atPiano, kind, g }) {
    fwd.set(Math.sin(me.yaw), 0, Math.cos(me.yaw)); left.set(fwd.z, 0, -fwd.x); const seated = me.pose === 'seat' && me.settled;
    if (big && me.pose !== 'lie') roomy(p, me.yaw, me.pose === 'seat');
    if (seated && me.seat.src.kind === 'bike') pedalling(dt);
    if (seated && atPiano) playing(dt); else wrist.L.x = wrist.R.x = 0;
    if (kind) { p.matrices(); if (kind === 'pushing') pushing(); else (g.userData.how ? HOW[g.userData.how] : HOLD[kind])(g); }
  };
}
