// Carriage, the mice: the vents, as you see them from the train: brass frames with slats, shut or tilted open, the warm light from inside,
// and the dust going in at an open one. Also where they all are, which is where every tunnel begins and ends.
// makeVents is called once, by mice.js, with the scene and the train. It gives back:
//   IN, OUT   by car: the vent you go in at and the one you come out of. Each is { p: where, into: which way it goes in, set(k): how far open, want }
//   hits      by car: the unseen block in front of IN that you point at
//   slats(dt), dust(k, bd, clock)   each frame, from near() in mice.js
import * as THREE from '../vendor/three.module.js';
import { ahead, behind, KS, carFront, CX, XC, GATE } from './train-measure.js';
import { damp } from './util.js';
import { mergeShapes, still } from './pieces.js';

const U = 40, V3 = (x, y, z) => new THREE.Vector3(x, y, z);
// the first car whose tunnel you ride, at the back of the train, and the last; and how high your eyes are, your own size
export const FIRST = 19, LAST = 2, TALL = 1.62;
// a place u metres back in car k; a place in car k's tunnel (which is measured in fortieths of a metre), on the train
export const zOf = (k, u) => carFront(k) - u;
export const real = (p, k) => V3(p[0] / U + CX, p[1] / U, carFront(k) - (1060 - p[2]) / U);
// in every other car the tunnel comes out into the car itself, and goes back in somewhere else: [x, y, u] of the vent you leave by and the one you
// go in at, and which way each of them faces you along: on (towards the front of the train), down, out (of the window side), in
export const WAYS = { on: V3(0, 0, 1), down: V3(0, -1, 0), out: V3(1, 0, 0), in: V3(-1, 0, 0) };
export const LEAPS = {
  19: [[0.65, 1.775, 11.08, 'on'], [0.65, 1.4, 7.56, 'on']], 17: [[0.85, 1.775, 16.14, 'on'], [0.175, 1.15, 11.54, 'on']],
    15: [[0.15, 1.825, 8.46, 'on'], [-0.025, 1.05, 4.54, 'on']],
  13: [[-1.9, 1.775, 16.91, 'on'], [-1.9, 1.05, 1.5, 'on']], 11: [[-0.275, 2.45, 9.32, 'down'], [0.475, 0.95, 1.55, 'on']],
    9: [[0.3, 1.85, 15.24, 'on'], [0.3, 1.02, 1.57, 'on']],
  7: [[-2.06, 2.33, 6.98, 'down'], [-2.06, 0.004, 2.3, 'down']], 5: [[1.385, 1.175, 8.7, 'out'], [1.385, 1.0, 3.7, 'in']],
    3: [[0.25, 1.6, 19.96, 'on'], [0.25, 1.1, 17.54, 'on']],
};

export function makeVents({ scene, train }) {
  // into: which way it goes in. (Each is a brass frame with slats, shut or tilted open, and the dark behind)
  const brass = new THREE.MeshStandardMaterial({ color: 0xb98d46, metalness: 0.85, roughness: 0.35 }), dark = new THREE.Color(0x050403),
    warm = new THREE.Color(2.6, 1.25, 0.42), cube = new THREE.BoxGeometry(1, 1, 1), flat = new THREE.PlaneGeometry(1, 1), all = [];
  const shine = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,190,110,1)');
    g.addColorStop(0.4, 'rgba(255,170,90,.35)');
    g.addColorStop(1, 'rgba(255,160,80,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  })();
  function fixture(cars, p, into, w, h, bars = 6) {
    // (all the brass is one mesh, a block for each bar: four round the edge that stay put, then the slats)
    const g = new THREE.Group(), metal = new THREE.InstancedMesh(cube, brass, 4 + bars), block = new THREE.Object3D(); let n = 0;
    const bar = (i, a, b, c, x, y, z, tilt = 0) => {
      block.scale.set(a, b, c);
      block.position.set(x, y, z);
      block.rotation.x = tilt;
      block.updateMatrix();
      metal.setMatrixAt(i, block.matrix);
    };
    const back = new THREE.MeshBasicMaterial({ color: dark.clone() }), hole = new THREE.Mesh(cube, back);
    hole.scale.set(w, h, 0.004);
    hole.position.z = 0.004;
    g.add(hole, metal);
    // light from inside it: on the wall round it, and lying on the floor in front
    const lit = new THREE.MeshBasicMaterial({ map: shine, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }); let glow = null;
    if (p.y < 0.5) {
      const pool = new THREE.Object3D(), halo = new THREE.Object3D();
      pool.scale.set(w * 3, 0.9, 1);
      pool.rotation.x = -Math.PI / 2;
      pool.position.set(0, 0.012 - p.y, 0.3);
      halo.scale.set(w * 2.6, h * 3, 1); halo.position.z = 0.006;
      glow = new THREE.Mesh(mergeShapes([pool, halo].map((o) => { o.updateMatrix(); return [flat, o.matrix]; }), true), lit); g.add(glow);
    }
    for (const s of [-1, 1]) { bar(n++, w + 0.036, 0.018, 0.022, 0, s * (h / 2 + 0.009), 0.012); bar(n++, 0.018, h, 0.022, s * (w / 2 + 0.009), 0, 0.012); }
    const tilt = (k) => {
      for (let i = 0; i < bars; i++) bar(n + i, w, h / bars * 1.12, 0.0025, 0, h * ((i + 0.5) / bars - 0.5), 0.013, -0.12 - k * 1.05);
      metal.instanceMatrix.needsUpdate = true;
    };
    tilt(0); metal.computeBoundingSphere(); metal.boundingSphere.radius += h / bars;             // (room for the slats to swing)
    // (it faces out into the car)
    g.position.copy(p); g.lookAt(V3(p.x - into.x, p.y - into.y, p.z - into.z)); g.userData.keep = true; scene.add(g); g.traverse(still); g.updateMatrixWorld(true);
    const v = { g, cars, p, into, k: 0, want: 0.12, set(k) {
      this.k = k;
      tilt(k);
      back.color.copy(dark).lerp(warm, Math.max(0, k - 0.12) / 0.88 * this.glow);
      lit.opacity = Math.max(0, k - 0.12) * 0.5 * this.glow;
      if (glow) glow.visible = lit.opacity > 0.01;
    }, glow: 1 };
    v.set(0.12);
    all.push(v);
    return v;
  }
  const IN = {}, OUT = {}, hits = {}, box = new THREE.BoxGeometry(0.16, 0.95, 0.6),
    unseen = new THREE.MeshBasicMaterial({ visible: false });
  for (const k of KS) {
    IN[k] = k === FIRST ? fixture([19], V3(XC + 0.004, 0.175, zOf(19, 22.4)), V3(-1, 0, 0), 0.4, 0.26, 7)
      : fixture([k, behind(k)], V3(CX - GATE / 2 - 0.022, 0.175, zOf(k, 23.5)), V3(-1, 0, 0), 0.3, 0.24);
    OUT[k] = k === LAST ? fixture([2], V3(-2.045, 0.2, zOf(2, 0.05)), V3(0, 0, 1), 0.36, 0.26)
      : fixture([k, ahead(k)], V3(CX + GATE / 2 + 0.022, 0.175, zOf(k, -0.5)), V3(1, 0, 0), 0.3, 0.24);
    const hit = hits[k] = new THREE.Mesh(box, unseen); hit.position.copy(IN[k].p).setY(0.475); scene.add(still(hit)); hit.updateMatrixWorld();
  }
  for (const [k, l] of Object.entries(LEAPS)) l.forEach(([x, y, u, way], i) => {
    const v = fixture([+k], V3(x, y, zOf(k, u)), WAYS[way].clone().multiplyScalar(i ? 1 : -1), 0.26, 0.2, 5);
    v.want = 1;
    v.glow = 0.3;
  });
  const draught = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(120), 3)),
    new THREE.PointsMaterial({ color: 0xffe2b0, size: 0.006, transparent: true, opacity: 0.5, depthWrite: false })),
    seeds = Array.from({ length: 40 }, () => [Math.random(), Math.random() - 0.5, Math.random(), 0.3 + Math.random() * 0.5]);
  draught.frustumCulled = false;
  scene.add(still(draught));

  // the ones in cars that are showing, and their slats on their way to where they should be
  function slats(dt) {
    for (const v of all) { v.g.visible = v.cars.some((k) => train.visible(k)); if (Math.abs(v.want - v.k) > 0.002) v.set(damp(v.k, v.want, 9, dt)); }
  }
  // dust, going in at car k's vent, bd metres from you; clock: seconds so far
  function dust(k, bd, clock) {
    draught.visible = !!k && bd < 7;
    if (draught.visible) {
      const v = IN[k], q = draught.geometry.attributes.position;
      seeds.forEach(([a, b, c, s], i) => {
        const h = 1 - (a + clock * s) % 1, r = h * h * 0.75;
        q.setXYZ(i, v.p.x - v.into.x * r - 0.004 * v.into.x, v.p.y + (c * 0.5) * h * h - 0.04, v.p.z + b * (0.25 + h * 0.8));
      });
      q.needsUpdate = true;
    }
  }
  return { IN, OUT, hits, slats, dust };
}
