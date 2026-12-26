// Carriage: what goes with one of the cast: the box you aim at to talk to them, their blanket in bed, a ball at their feet, what they wear
// (spectacles, a pencil, something hung on them) and what's in their hands. cast-person.js makes it once and calls place() each frame.
// The things themselves are made in cast-props.js; how hands hold them is cast-hold.js.
import { carAt } from './train.js';
import { makeHands } from './cast-hold.js';
import { makeProp, makeBlanket, hang, addSpecs, addCap, addPencil } from './cast-props.js';
import { makeAimBox } from './people-habits.js';
import { THINGS, shapeOf, kitStuff, kitGlass } from './kit-things.js';
import * as THREE from '../vendor/three.module.js';

// one of the kit's things (kit-things.js), to be held
function kitThing(name) {
  const g = new THREE.Group(), s = shapeOf(name), put = (geo, mat, shade) => { const m = new THREE.Mesh(geo, mat); m.castShadow = shade; g.add(m); };
  if (s.attributes.position.count) put(s, kitStuff(), true); if (s.clear) put(s.clear, kitGlass(), false); g.userData.how = THINGS[name].how; return g;
}

// them: what the pieces of one person share (cast-person.js); C: what the whole cast shares (cast.js)
// Gives back { hit, blanket, showProp(kind), coverUp(T), place(F), useHands(dt) }
export function makeThings(them, C) {
  const { W, me, p, size, girth, spot } = them, { scene, train } = C.ctx;
  const blanket = makeBlanket(train.M.blanket, W.big); scene.add(blanket);
  const hit = makeAimBox(scene);
  const ball = W.ball ? makeProp('ball') : null; if (ball) { ball.visible = false; scene.add(ball); }
  const worn = W.wears ? hang(scene, p, W.wears) : null, muffler = them.id === 'bert' ? hang(scene, p, 'muffler') : null, cap = them.id === 'odile' ? addCap(scene, p) : null; if (muffler) muffler.visible = false;
  const specs = W.specs && addSpecs(scene, p, { big: W.specs === true ? 1 : W.specs, dark: W.dark, horn: W.horn }); if (W.ear) addPencil(scene, p);
  const props = {}; let prop = null;
  const hold = (kind, side) => { const g = THINGS[kind] ? kitThing(kind) : makeProp(kind); g.visible = false; g.userData.side = side; scene.add(g); props[kind] = g; };
  if (W.lamp) hold('lamp', 'L');
  const hands = makeHands({ me, p, big: W.big, height: size[1], pianist: C.pianist });
  // Bert's muffler comes out of its case when Miriam has had her way; Odile's cap is off in her own room
  const MUFFLED = 'bert_s_after_saw_miriam';
  function dressed() { if (muffler) muffler.visible = !!them.mem.seen[MUFFLED] && me.pose !== 'lie'; if (cap) cap.visible = me.pose !== 'lie' && !(me.row && me.row[2] === 'own'); }
  function showProp(kind) {
    if (kind === prop) return;
    if (kind && kind !== 'pushing' && !props[kind]) hold(kind, 'R');
    prop = kind;
    for (const [k, g] of Object.entries(props)) g.visible = k === kind;
  }
  // their hands and feet, once the clip has moved them
  const useHands = (dt) => hands(dt, { atPiano: spot().piano, kind: prop, g: props[prop] });
  // in bed at T: under a blanket; in a suite, a hump in the bed's own quilt
  function coverUp(T) {
    const suite = carAt(T.z) >= 16; blanket.material = suite ? train.M.duvet : train.M.blanket;
    blanket.scale.set(W.quilt || 0.5, W.size || 1, suite ? 1.15 : W.size ? 0.85 : girth.blanket);
    blanket.position.set(T.x - 0.55 * (W.size || 1) + (W.quilt ? 0.09 : 0) + (suite ? 0.1 : 0), T.y + (suite ? 0.05 : -0.01), T.z);
  }
  // F, the frame (cast-person.js): where it all is, and whether it shows
  let rolled = 0, ballOut = 0;
  function place({ dt, seen }) {
    const s = spot(), lying = me.pose === 'lie', seated = me.pose === 'seat', walking = me.mode === 'walk';
    if (lying) { hit.position.set(me.x - 0.75, me.y + 0.12, me.z); hit.scale.set(3, 0.3, 1.2); }
    else {
      hit.position.set(me.x, (seated ? me.y + 0.7 : 0.9) * (W.size ? 0.86 : 1), me.z);
      hit.scale.set(girth.hit, (seated ? 0.8 : 1) * (W.size && !s.still ? 0.85 : 1), girth.hit);
    }
    hit.updateMatrixWorld();
    if (ball && (ball.visible = seen && !!s.ball)) {        // kicked ahead of him as he goes
      if (walking) rolled += dt; const f = walking ? 0.42 + 0.22 * Math.abs(Math.sin(rolled * 2.6)) : 0.3; ballOut += (f - ballOut) * Math.min(1, dt * 8);
      ball.position.set(me.x + Math.sin(me.yaw) * ballOut, 0.075, me.z + Math.cos(me.yaw) * ballOut);
      ball.rotation.set(walking ? rolled * 9 : ball.rotation.x, me.yaw, 0, 'YXZ');
    }
    p.group.visible = seen; p.away = !seen; blanket.visible = seen && lying;
    if (W.dark) specs.visible = !lying;
    if (worn) worn.visible = !lying && prop !== 'camera' && prop !== 'tripod';
    const still = me.settled && me.mode === 'idle';
    const has = seen && C.kit ? C.kit.holding(them.self()) : null;
    dressed(); showProp(!seen || !still && !(walking && W.lamp) && !has ? null : W.lamp && s.walk && me.row[3] === 'rounds' ? 'lamp' : has);
  }
  return { hit, blanket, showProp, coverUp, place, useHands };
}
