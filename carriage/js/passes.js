// Carriage: what each picture has to look through, and where everything is.
// The scene holds ten thousand things (every bone of everyone aboard, every car), and three.js would go through all of them for
// the outside, for the inside, and for each side of each lamp's shadow. So once a frame, before anything is drawn:
//   - settle(): works out where the things that show have got to. Hidden things are left (they're caught up the moment they show),
//     and so is anything that hasn't moved.
//   - sort(): makes a short list for each picture: `outside` for the far camera, `inside` for the near one, and one for each
//     lamp that throws shadows, of what could stand in its light. What's in the next car is left out of `inside` unless the doorway
//     to it is in the picture and open (there's no other way to see in), and a lamp's shadows are only drawn again if something in its
//     list has moved, come or gone (or the lamp has).
// Each list is a Scene of its own that borrows the real scene's things (they still belong to the real one). Having two also means
// three.js keeps the outside's lamps and the inside's apart, and needn't look up every surface's program afresh for each picture.
// Things new to the scene are found by themselves. Layers must be set before a thing's first frame (it's looked at once).
import * as THREE from '../vendor/three.module.js';
import { L_OUT } from './layers.js';
import { ahead as before, carFront, carAt, CX, DH, GATE, LEN, nextTo } from './train-measure.js';

const OUT = 1 << L_OUT, plain = THREE.Object3D.prototype.updateMatrixWorld;
let moved = 0, casts = 0;                  // as settle goes: how many things that throw a shadow have moved, and how many show

const far = (a, b) => (a > b ? a - b : b - a);
// where a thing is, and all that's in it. force: what it's in has moved. (a ten-millionth of a metre is not a move: a thing held
// in place by sums wobbles by that much)
function settle(o, force) {
  if (!o.visible) { if (force) o.matrixWorldNeedsUpdate = true; return; }
  if (o.matrixAutoUpdate) {
    if (o.isBone) { o.updateMatrix(); moved++; }                        // (bones always move)
    else {
      const p = o.position, q = o.quaternion, s = o.scale, m = o.matrix.elements; let w = o._was;
      if (!w) { w = o._was = new Float64Array(10); w[0] = NaN; }
      if (!(far(m[12], p.x) + far(m[13], p.y) + far(m[14], p.z) + far(w[0], q._x) + far(w[1], q._y) + far(w[2], q._z) + far(w[3], q._w) + far(w[4], s.x) + far(w[5],
        s.y) + far(w[6],
        s.z) + far(w[7],
        p.x) + far(w[8],
        p.y) + far(w[9],
        p.z) < 1e-7)
        || o._in !== o.parent) {
        w[0] = q._x; w[1] = q._y; w[2] = q._z; w[3] = q._w; w[4] = s.x; w[5] = s.y; w[6] = s.z; w[7] = p.x; w[8] = p.y; w[9] = p.z; o._in = o.parent;
        o.updateMatrix();
      }
    }
  }
  if (o.castShadow) { casts++; if (force || o.matrixWorldNeedsUpdate) moved++; }
  // (cameras, bodies and people have more to do, their own way)
  if (o.updateMatrixWorld !== plain) { const did = o.updateMatrixWorld(force); if (o.isGroup) { casts++; if (did !== false) moved++; } return; }
  if (o.matrixWorldNeedsUpdate || force) {
    if (o.matrixWorldAutoUpdate) { if (o.parent) o.matrixWorld.multiplyMatrices(o.parent.matrixWorld, o.matrix); else o.matrixWorld.copy(o.matrix); }
    o.matrixWorldNeedsUpdate = false; force = true;
  }
  const l = o.children; for (let i = 0, n = l.length; i < n; i++) settle(l[i], force);
}

const borrowed = () => { const s = new THREE.Scene(); s.matrixAutoUpdate = s.matrixWorldAutoUpdate = false; return s; };
const NAMED = { library: 13, 'library books': 13, compartment: 16 };

export class Passes {
  constructor(scene, renderer) {
    this.scene = scene; this.outside = borrowed(); this.inside = borrowed(); this.panes = borrowed(); this.seen = new WeakMap(); this.shades = []; this.n = 0;
    this.peep = new Set();                 // cars the toy is looking into (train.js): always kept in
    this.through = false;                  // true while the picture's from inside the walls (mice.js): nothing's left out
    this.panes.children = this.inside.children; scene.matrixWorldAutoUpdate = false;       // (settle does it)
    this.gates = null;                     // (k) => are the sliding doors between car k and the one behind it both shut? (train.js)
    this.sides = [new THREE.Box3(), new THREE.Box3()];
    // a dark board in a shut doorway, in case of a chink beside the door with nothing drawn behind it
    const dark = new THREE.MeshBasicMaterial({ color: 0x020202, side: THREE.DoubleSide }), board = new THREE.PlaneGeometry(GATE, DH);
    this.boards = [0, 1].map(() => { const m = new THREE.Mesh(board, dark); m.visible = false; scene.add(m); return m; });
    this.fr = new THREE.Frustum(); this.m4 = new THREE.Matrix4();
    // each lamp's shadow is drawn from its own list
    const sm = renderer.shadowMap, draw = sm.render, one = [null];
    sm.render = (lights, from, cam) => {
      for (const l of lights) { const s = this.shades.find((q) => q.light === l); one[0] = l; draw.call(sm, one, s && from === this.inside ? s.list : from, cam); }
    };
  }
  // (panes: the same things as inside, for toy.js's half-cleared windows, which are drawn without the train's own lamps)
  // a lamp that throws shadows inside. near(z, k, x): could something at x and z, or in car k (either may not be known), stand in its light?
  // lit(): is it any use just now?
  shade(light, near, lit) { light.shadow.autoUpdate = false; this.shades.push({ light, near, lit, list: borrowed(), sum: 0, at: new Float64Array(8) }); }
  // what a thing at the top of the scene is: is any of it outside, or inside; which car it belongs to; lamps out there that shine in
  look(o) {
    const f = { out: false, in: false, k: 0, lamps: null, lamp: false, id: ++this.n, casts: 0, moved: 0 }, m = /^(?:car|use)(\d+)$/.exec(o.name);
    f.k = m ? +m[1] : NAMED[o.name] || 0;
    this.seen.set(o, f);
    // (a box only there to be pointed at is in no picture)
    if (o.isMesh && o.material.visible === false && !o.children.length) return f;
    let n = 0; const lamps = [];
    o.traverse((q) => {
      if (q.isLight) lamps.push(q); else if (!q.isMesh && !q.isPoints && !q.isLine && !q.isSprite) return;
      n++;
      if (q.layers.mask & OUT) f.out = true;
      if (q.layers.mask & ~OUT && !q.isLight) f.in = true;
    });
    if (!n) f.in = true;                                                 // (nothing in it yet: something may be put there)
    if (lamps.length) { f.lamp = true; if (lamps[0] === o) f.in = o.layers.mask !== OUT; else if (!f.in) f.lamps = lamps.filter((q) => q.layers.mask !== OUT); }
    return f;
  }
  // which of the next cars can be seen from here: [the one in front, the one behind]
  doors(cam, k) {
    const { sides, fr } = this, z0 = carFront(k), z1 = z0 - LEN, z = cam.position.z, x = CX;
    this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); fr.setFromProjectionMatrix(this.m4);
    return [z0, z1].map((at, i) => {
      const board = this.boards[i]; board.visible = false;
      if (this.through || (i ? z < at + 0.5 : z > at - 0.5)) return true;             // (you're in the doorway, or between cars)
      const b = sides[i]; b.min.set(x - GATE / 2 - 0.1, -0.1, at - 0.2); b.max.set(x + GATE / 2 + 0.1, DH + 0.15, at + 0.2); if (!fr.intersectsBox(b)) return false;
      if (this.gates && this.gates(i ? k : before(k))) { board.visible = true; board.position.set(x, DH / 2, at + (i ? -0.04 : 0.04)); return false; }
      return true;
    });
  }
  ready(cam) {
    const s = this.scene, out = this.outside.children, inn = this.inside.children, k0 = carAt(cam.position.z), [ahead, behind] = this.doors(cam, k0),
      z0 = carFront(k0) + 1.5, z1 = carFront(k0) - LEN - 1.5;
    out.length = inn.length = 0; for (const q of this.shades) { q.list.children.length = 0; q.now = 0; q.stir = 0; }
    for (const o of s.children) {
      if (!o.visible) continue; const f = this.seen.get(o) || this.look(o);
      moved = casts = 0; settle(o, false);
      if (f.out) out.push(o);
      if (f.lamps) for (const l of f.lamps) inn.push(l);
      if (!f.in) continue; if (o.isLight) { inn.push(o); continue; }
      const z = o.position.z, k = f.k || (z ? carAt(z) : k0), beyond = f.k ? k !== k0 : z && (z > z0 || z < z1);
      if (!beyond || f.lamp || !nextTo(k, k0) || (k < k0 ? ahead : behind) || this.peep.has(k)) inn.push(o);
      if (casts) for (const q of this.shades) if (q.near(z || null, f.k, o.position.x)) {
        q.list.children.push(o);
        q.now = (q.now * 31 + f.id * 7 + casts) % 1e9;
        q.stir += moved;
      }
    }
    this.outside.fog = this.inside.fog = s.fog; this.inside.environment = s.environment; this.inside.environmentIntensity = s.environmentIntensity;      // (the outside has no use for the compartment's reflections)
    for (const q of this.shades) this.redraw(q);
  }
  // The graphics card stops to unpack a thing the first time it draws it, and a whole car's worth at once stops the picture. So once you're
  // aboard, everything indoors is drawn once, three things a frame, into a picture nobody sees (target: eight dots across). Call it after the real picture.
  rehearse(r, target) {
    if (this.todo === null) return;
    if (!this.todo) {
      this.todo = []; this.flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.flat.layers.enableAll();
      const own = THREE.Object3D.prototype.onBeforeRender, k0 = carAt(this.at || 0), L = [];
      for (const o of this.scene.children) {
        const f = this.seen.get(o) || this.look(o); if (!f.in) continue;
        o.traverse((q) => {
          if (q.isMesh && !q.isSkinnedMesh && q.material && q.material.visible !== false && q.layers.mask & ~OUT && q.onBeforeRender === own
            && !(q.isInstancedMesh && !q.count)) L.push([f.k ? Math.abs(f.k - k0) : 0, q]);
        });
      }
      this.todo = L.sort((a, b) => b[0] - a[0]).map((x) => x[1]);        // (the nearest are at the end, and go first)
    }
    const now = this.todo.splice(-3); if (!now.length) { this.todo = null; target.dispose(); return; }
    // (the same borrowed scene as the real picture's, with the same lamps, so that the very same programs are used)
    const inn = this.inside, real = inn.children, was = now.map((q) => [q.visible, q.frustumCulled]), t = r.getRenderTarget(), auto = r.shadowMap.autoUpdate;
    inn.children = [...real.filter((o) => o.isLight), ...now]; for (const q of now) { q.visible = true; q.frustumCulled = false; }
    r.shadowMap.autoUpdate = false; r.setRenderTarget(target); r.render(inn, this.flat); r.setRenderTarget(t); r.shadowMap.autoUpdate = auto;
    inn.children = real; now.forEach((q, i) => { [q.visible, q.frustumCulled] = was[i]; });
  }
  // does a lamp's shadow need drawing again? (and twice a second all the same, for a thing that changes its shape and not its place)
  redraw(q) {
    if (!q.lit()) { q.sum = -1; return; }
    const { light, at } = q, e = light.matrixWorld.elements, t = light.target ? light.target.position : light.position, c = light.shadow.camera;
    const dx = e[12] - t.x, dy = e[13] - t.y, dz = e[14] - t.z, l = Math.hypot(dx, dy, dz) || 1, now = performance.now();
    const same = Math.abs(dx / l - at[0]) + Math.abs(dy / l - at[1]) + Math.abs(dz / l - at[2]) < 2e-4
      && Math.abs(t.x - at[3]) + Math.abs(t.y - at[4]) + Math.abs(t.z - at[5]) < 1e-4
      && (c.right || 0) === at[6]
      && now - at[7] < 500;
    if (same && !q.stir && q.now === q.sum) return;
    at[0] = dx / l;
    at[1] = dy / l;
    at[2] = dz / l;
    at[3] = t.x;
    at[4] = t.y;
    at[5] = t.z;
    at[6] = c.right || 0;
    at[7] = now;
    q.sum = q.now;
    light.shadow.needsUpdate = true;
  }
}
// could something at z (or in car k) be within r metres of `at`? (a car's 24 metres long)
export const within = (at, r) => (z, k) => (k ? Math.abs(carFront(k) - 12 - at()) < r + 12 : z === null || Math.abs(z - at()) < r);
