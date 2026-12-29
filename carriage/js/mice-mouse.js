// Carriage, the mice: a mouse. The body and the head are soft shapes melted together out of eggs, with real fur (sixteen
// thin coats, each with fewer hairs than the one under it); the ears, eyes, paws and tail are added on.
// It can run, slide on its belly, sit up and sniff, wash its face, look round at you, and sleep.
import * as THREE from '../vendor/three.module.js';
import { atOnce } from './mice-path.js';
import { mergeShapes, still } from './pieces.js';

const COATS = 16, damp = (a, b, k, dt) => b + (a - b) * Math.exp(-k * dt), clamp = (x, a, b) => Math.max(a, Math.min(b, x));

// ---------- soft shapes ----------
// eggs: [x, y, z, how wide, how tall, how long]. Melted together, then turned into a skin.
const eggs = (list, melt) => (x, y, z) => {
  let d = 9; for (const [a, b, c, u, v, w] of list) {
    const p = (x - a) / u, q = (y - b) / v, r = (z - c) / w, l = Math.hypot(p, q, r), e = (l - 1) * Math.min(u, v, w), h = clamp(0.5 + 0.5 * (e - d) / melt, 0, 1);
    d = e + (d - e) * h - melt * h * (1 - h);
  } return d;
};
function* skin(f, lo, hi, step, paint) {                            // (surface nets: one point in each little box the surface passes through)
  const n = lo.map((a, i) => Math.ceil((hi[i] - a) / step) + 1), id = (i, j, k) => (i * n[1] + j) * n[2] + k, val = new Float32Array(n[0] * n[1] * n[2]),
    at = new Int32Array(val.length).fill(-1), pos = [], tri = [];
  for (let i = 0; i < n[0]; i++) for (let j = 0; j < n[1]; j++) {
    yield;
    for (let k = 0; k < n[2]; k++) val[id(i, j, k)] = f(lo[0] + i * step, lo[1] + j * step, lo[2] + k * step);
  }
  for (let i = 0; i < n[0] - 1; i++) for (let j = 0; j < n[1] - 1; j++) for (let k = 0; k < n[2] - 1; k++) {
    if (!k) yield;
    let c = 0; const s = [0, 0, 0];
    for (const [a, b] of EDGES) {
      const u = val[id(i + (a & 1), j + (a >> 1 & 1), k + (a >> 2))], v = val[id(i + (b & 1), j + (b >> 1 & 1), k + (b >> 2))]; if (u < 0 === v < 0) continue;
      const t = u / (u - v); for (let q = 0; q < 3; q++) s[q] += (a >> q & 1) + t * ((b >> q & 1) - (a >> q & 1)); c++;
    }
    if (c) { at[id(i, j, k)] = pos.length / 3; pos.push(lo[0] + (i + s[0] / c) * step, lo[1] + (j + s[1] / c) * step, lo[2] + (k + s[2] / c) * step); }
  }
  const O = [[0, 1, 0, 0, 0, 1], [0, 0, 1, 1, 0, 0], [1, 0, 0, 0, 1, 0]];                                   // (across x: neighbours in y and z, and so on)
  for (let i = 1; i < n[0] - 1; i++) for (let j = 1; j < n[1] - 1; j++) for (let k = 1; k < n[2] - 1; k++) for (let q = 0; q < 3; q++) {
    const a = val[id(i, j, k)], b = val[id(i + (q === 0), j + (q === 1), k + (q === 2))]; if (a < 0 === b < 0) continue;
    const [x, y, z, u, v, w] = O[q], p = [at[id(i - x - u, j - y - v, k - z - w)], at[id(i - u, j - v, k - w)], at[id(i, j, k)], at[id(i - x, j - y, k - z)]];
    if (a < 0) tri.push(p[0], p[1], p[2], p[0], p[2], p[3]); else tri.push(p[0], p[2], p[1], p[0], p[3], p[2]);
  }
  const nrm = [], col = [], fur = [], e = 0.01;
  for (let i = 0; i < pos.length; i += 3) {
    if (i % 300 === 0) yield;
    const [x, y, z] = [pos[i], pos[i + 1], pos[i + 2]],
      g = [f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)], l = Math.hypot(...g) || 1;
    nrm.push(g[0] / l, g[1] / l, g[2] / l); const c = paint(x, y, z, g[1] / l); col.push(...c.slice(0, 3)); fur.push(c[3]);
  }
  const G = new THREE.BufferGeometry();
  G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  G.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
  G.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); G.setAttribute('fur', new THREE.Float32BufferAttribute(fur, 1)); G.setIndex(tri); return G;
}
const EDGES = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
const soft = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const mix = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k);

const BACK = [0.40, 0.235, 0.13], CREAM = [0.93, 0.80, 0.63], PINK = 0xe79a93;
// the body faces -z and stands on y = 0
const bodyShape = eggs([[0, 0.66, 0.5, 0.62, 0.6, 0.66], [0, 0.6, -0.12, 0.47, 0.46, 0.55], [0.36, 0.42, 0.62, 0.27, 0.36, 0.42], [-0.36, 0.42, 0.62, 0.27, 0.36, 0.42]],
  0.16);
// the head hangs from its neck at 0, 0, 0
const headShape = eggs([[0, 0.12, -0.36, 0.55, 0.5, 0.5], [0.23, -0.07, -0.55, 0.28, 0.25, 0.27], [-0.23, -0.07, -0.55, 0.28, 0.25, 0.27],
  [0, -0.06, -0.8, 0.17, 0.145, 0.2]],
  0.14);
let shapes = null;
const getShapes = () => shapes || atOnce(shapesInSteps());
// (the first mouse of all takes a tenth of a second or two: do this first, a bit at a time, and it's quick)
export function* shapesInSteps() {
  if (shapes) return shapes;
  const body = yield* skin(bodyShape, [-0.95, -0.15, -0.95], [0.95, 1.5, 1.4], 0.068, (x, y, z, up) => [...mix(CREAM, BACK, soft(-0.35, 0.15, up + (y - 0.5) * 0.7)), 1]);
  const head = yield* skin(headShape, [-0.85, -0.6, -1.2], [0.85, 0.85, 0.4], 0.052, (x, y, z, up) => {
    const muzzle = soft(-0.62, -0.86, z), under = 1 - soft(-0.3, 0.1, up + y * 0.9),
      eye = 1 - soft(0.1, 0.24, Math.hypot(Math.abs(x) - 0.33, y - 0.17, (z + 0.72) * 0.8));
    return [...mix(mix(BACK, CREAM, Math.max(under, muzzle * 0.85)), [1, 0.9, 0.76], eye * 0.45), clamp(1 - muzzle * 0.8 - eye * 0.75, 0.14, 1)];
  });
  return shapes = { body, head };
}

// ---------- fur ----------

export function furry(tint) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, color: tint });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float fur; varying vec3 vAt; varying float vCoat; varying float vRim;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vCoat = float(gl_InstanceID) / ${(COATS - 1).toFixed(1)}; vAt = position; float hair = 0.17 * fur;
        transformed += normal * vCoat * hair + vec3(0.0, -0.35, 0.75) * vCoat * vCoat * hair;`)
      .replace('#include <project_vertex>', '#include <project_vertex>\n vRim = 1.0 - abs(dot(normalize(normalMatrix * normal), normalize(-mvPosition.xyz)));');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vAt; varying float vCoat; varying float vRim;
        float rnd(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 q = vAt * 31.0, id = floor(q); float len = 0.35 + 0.65 * rnd(id), thin = length(fract(q) - 0.5);
        if (vCoat > 0.01 && (vCoat > len || thin > 0.8 * (1.0 - vCoat / len) + 0.12)) discard;
        diffuseColor.rgb *= mix(0.5, 1.12, vCoat) * (0.86 + 0.28 * rnd(id + 7.0));`)
      .replace('#include <opaque_fragment>',
        'outgoingLight += diffuseColor.rgb * pow(vRim, 2.5) * 0.35 * (0.3 + dot(outgoingLight, vec3(0.6)));\n#include <opaque_fragment>');
  };
  return m;
}
const one = new THREE.Matrix4();
function coat(geo, mat) { const m = new THREE.InstancedMesh(geo, mat, COATS); for (let i = 0; i < COATS; i++) m.setMatrixAt(i, one); m.frustumCulled = false; return m; }

// ---------- the bits that aren't fur ----------
const skinny = new THREE.MeshStandardMaterial({ color: PINK, roughness: 0.6 }), black = new THREE.MeshStandardMaterial({ color: 0x0b0706, roughness: 0.08 }),
  glint = new THREE.MeshBasicMaterial({ color: 0xffffff });
const ball = new THREE.SphereGeometry(1, 20, 14), blob = (mat, x, y, z, a, b = a, c = a) => {
  const m = new THREE.Mesh(ball, mat);
  m.position.set(x, y, z);
  m.scale.set(a, b, c);
  return m;
};
// the same, as a piece of a bigger shape
const lump = (x, y, z, a, b = a, c = a) => [ball, new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion(), new THREE.Vector3(a, b, c))];
let hand = null, eyes = null;
export function paw(big = 1) {                                     // a little pink hand, reaching along -z
  hand ||= mergeShapes([lump(0, 0, 0, 0.085, 0.05, 0.1), ...[-1.5, -0.5, 0.5, 1.5].map((i) => lump(i * 0.042, -0.005, -0.1 + Math.abs(i) * 0.018, 0.024, 0.022, 0.05))]);
  const m = new THREE.Mesh(hand, skinny); m.scale.setScalar(big); return m;
}
// both eyes, in one go (they only ever blink together). They're 0.17 up a head: 0 here is the middle of them. { black, glint, shut }
function getEyes() {
  if (eyes) return eyes;
  const both = (f) => mergeShapes([-1, 1].flatMap((s) => {
    const socket = new THREE.Matrix4().makeRotationY(-s * 0.75).setPosition(s * 0.33, 0, -0.7); return f(s).map(([g, m]) => [g, m.premultiply(socket)]);
  }));
  const lid = () => new THREE.Matrix4().makeRotationZ(Math.PI * 1.1).setPosition(0, 0, -0.13);
  return eyes = {
    black: both(() => [lump(0, 0, 0, 0.145, 0.155, 0.12)]), glint: both((s) => [lump(0.045 * -s + 0.02, 0.06, -0.1, 0.032), lump(0.03 * s, -0.05, -0.108, 0.014)]),
    shut: both(() => [[new THREE.TorusGeometry(0.1, 0.017, 6, 14, Math.PI * 0.8), lid()]]),
  };
}
// a furry arm or leg: an egg stretched from one place to another. reach(a, b, how thick) puts it there
let egg = null;
export function limb(mat, dark = 0.25) {
  if (!egg) {
    egg = new THREE.SphereGeometry(1, 14, 12);
    const n = egg.attributes.position.count;
    egg.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: n }, () => mix(BACK, CREAM, dark)).flat(), 3));
    egg.setAttribute('fur', new THREE.Float32BufferAttribute(new Array(n).fill(0.55), 1));
  }
  const m = coat(egg, mat), A = new THREE.Vector3(), B = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1);
  m.reach = (a, b, thick) => {
    A.set(...a);
    B.set(...b);
    m.position.copy(A).add(B).multiplyScalar(0.5);
    B.sub(A);
    const l = B.length();
    m.quaternion.setFromUnitVectors(Z, B.normalize());
    m.scale.set(thick, thick, l * 0.5 + thick * 0.45);
  };
  return m;
}
function ear(tint) {
  const g = new THREE.Group(), dish = new THREE.SphereGeometry(0.43, 24, 10, 0, Math.PI * 2, 0, 1.15), shape = (geo, k) => {
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, (p.getY(i) - 0.43) * 0.55 * k);
    geo.computeVertexNormals();
    return geo;
  };
  const back = new THREE.Mesh(shape(dish, 1),
    new THREE.MeshStandardMaterial({ color: new THREE.Color().setRGB(...mix(BACK, [0.75, 0.45, 0.36], 0.3)).multiply(new THREE.Color(tint)), roughness: 0.9,
      side: THREE.DoubleSide }));
  const inside = new THREE.Mesh(dish,
    new THREE.MeshStandardMaterial({ color: 0xf0a59b, roughness: 0.8, side: THREE.DoubleSide, emissive: 0x5a1c14, emissiveIntensity: 0.35 }));
  inside.scale.setScalar(0.9);
  inside.position.y = -0.05;
  // (the hollow of it faces -z, forwards)
  const tip = new THREE.Group(); tip.add(back, inside); tip.position.y = 0.32; tip.rotation.x = Math.PI / 2; tip.traverse(still); g.add(tip); return g;
}

// what they all ride on: a flat wooden ice-lolly stick, round at the ends. It lies along z, with its middle at 0
let plank = null;
export function makeBoard(wide = 1.5, long = 4.4) {
  if (!plank) {
    const s = new THREE.Shape(), h = 2.2 - 0.75;
    s.moveTo(-0.75, -h);
    s.absarc(0, h, 0.75, Math.PI, 0, true);
    s.absarc(0, -h, 0.75, 0, -Math.PI, true);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelSize: 0.035, bevelThickness: 0.035, bevelSegments: 2, curveSegments: 18 });
    g.rotateX(-Math.PI / 2);
    g.translate(0, -0.05, 0);
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const x = c.getContext('2d');
    x.fillStyle = '#e2b980';
    x.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 60; i++) {
      x.fillStyle = `rgba(${Math.random() < 0.6 ? '150,95,45' : '255,235,200'},${0.05 + Math.random() * 0.14})`;
      x.fillRect(Math.random() * 128, 0, 0.6 + Math.random() * 2.4, 128);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(0.6, 0.6);
    plank = [g, new THREE.MeshStandardMaterial({ map: t, roughness: 0.55 })];
  }
  const m = new THREE.Mesh(...plank); m.scale.set(wide / 1.5, 1, long / 4.4); return m;
}

// size: how big. tint: a colour the fur is multiplied by. sleepy: asleep for good (eyes shut, curled up)
// board: whether it's riding one
export function makeMouse({ size = 1, tint = 0xffffff, sleepy = false, board = false } = {}) {
  const S = getShapes(), root = new THREE.Group(), all = new THREE.Group(), fur = furry(tint); root.add(all); all.scale.setScalar(size);
  const trunk = new THREE.Group(), body = still(coat(S.body, fur)); trunk.add(body); all.add(trunk);
  const neck = new THREE.Group(), head = new THREE.Group(); neck.position.set(0, 0.86, -0.36); head.add(still(coat(S.head, fur))); neck.add(head); trunk.add(neck);
  const ears = [], look = getEyes(), wink = new THREE.Group(); wink.position.y = 0.17; head.add(wink);
  if (sleepy) wink.add(still(new THREE.Mesh(look.shut, black)));
  else wink.add(still(new THREE.Mesh(look.black, black)), still(new THREE.Mesh(look.glint, glint)));
  for (const s of [-1, 1]) {
    const a = ear(tint); a.position.set(s * 0.36, 0.46, -0.24); head.add(a); ears.push(a);
  }
  const nose = blob(skinny, 0, -0.02, -1.02, 0.062, 0.05, 0.05); head.add(nose);
  const w = [];
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) {
    const a = (i - 2) * 0.2;
    let l = [s * 0.12, -0.07 + a * 0.12, -0.9];
    for (let k = 1; k <= 5; k++) {
      const q = k / 5, n = [s * (0.12 + 0.75 * q), -0.07 + a * (0.12 + 0.9 * q) - 0.12 * q * q, -0.9 + 0.22 * q * q];
      w.push(...l, ...n);
      l = n;
    }
  }
  const wg = new THREE.BufferGeometry();
  wg.setAttribute('position', new THREE.Float32BufferAttribute(w, 3));
  const whisk = new THREE.LineSegments(wg, new THREE.LineBasicMaterial({ color: 0xfff4e2, transparent: true, opacity: 0.55 }));
  head.add(whisk);
  const hands = [-1, 1].map((s) => {
    const p = paw(1.15);
    p.userData.s = s;
    all.add(p);
    return p;
  }), feet = [-1, 1].map((s) => {
    const p = paw(1.5);
    p.userData.s = s;
    all.add(p);
    return p;
  });
  const arms = hands.map(() => {
    const l = limb(fur);
    all.add(l);
    return l;
  }), legs = feet.map(() => {
    const l = limb(fur);
    all.add(l);
    return l;
  }), joint = new THREE.Vector3();
  // the tail: a tube bent afresh each frame
  const RINGS = 16, SIDES = 7, tg = new THREE.BufferGeometry(), tp = new Float32Array((RINGS + 1) * SIDES * 3), ti = [];
  for (let i = 0; i < RINGS; i++) for (let j = 0; j < SIDES; j++) {
    const a = i * SIDES + j, b = i * SIDES + (j + 1) % SIDES;
    ti.push(a, a + SIDES, b, b, a + SIDES, b + SIDES);
  }
  tg.setAttribute('position', new THREE.BufferAttribute(tp, 3));
  tg.setIndex(ti);
  const tail = new THREE.Mesh(tg, skinny);
  tail.frustumCulled = false;
  all.add(still(tail));
  if (board) { const b = makeBoard(); b.position.set(0, -0.02, 0.1); all.add(still(b)); trunk.position.y = 0.06; }
  root.traverse((o) => { if (o.isMesh && !o.isInstancedMesh) { o.castShadow = true; } });

  const now = { up: 0, down: 0, flat: 0, ears: 0, yaw: 0, nod: 0, tilt: 0 }; let t = Math.random() * 9, stride = 0, blink = 2, hop = 0;
  const mouse = {
    // (far: too far off to see how the light lies on its tail)
    root, size, pose: sleepy ? 'sleep' : 'sit', speed: 0, look: { yaw: 0, nod: 0 }, lean: 0, far: false,
    // (fewer coats of fur, from far off)
    hop() { hop = 1; }, thin(n) { if (n === mouse.coats) return; mouse.coats = n; root.traverse((o) => { if (o.isInstancedMesh) o.count = n; }); },
    update(dt) {
      t += dt;
      const P = mouse.pose, up = P === 'sit' || P === 'wash' ? 1 : 0, slide = P === 'slide' || P === 'fly' ? 1 : 0, run = P === 'run' ? 1 : 0;
      stride += dt * (6 + mouse.speed * 1.5) * run;
      hop = Math.max(0, hop - dt * 3);
      now.up = damp(now.up, up, 7, dt);
      now.flat = damp(now.flat, slide, 10, dt);
      now.ears = damp(now.ears, slide ? 1 : run ? 0.45 : 0, 8, dt);
      now.yaw = damp(now.yaw, mouse.look.yaw, 7, dt);
      now.nod = damp(now.nod, mouse.look.nod, 7, dt);
      now.tilt = damp(now.tilt, mouse.lean, 6, dt);
      const breath = Math.sin(t * (sleepy ? 1.8 : 5.5)) * (sleepy ? 0.022 : 0.012), g = Math.sin(stride), g2 = Math.cos(stride), wash = P === 'wash' ? 1 : 0,
        sniff = Math.max(0, Math.sin(t * 1.3)) * Math.sin(t * 26) * 0.012;
      trunk.scale.set(1 + breath, 1 + breath - now.flat * 0.14, 1 - run * g * 0.09 + now.flat * 0.12);
      trunk.rotation.x = now.up * 0.78 + run * g2 * 0.16; trunk.position.set(0, run * (0.12 + Math.abs(g) * 0.18) - now.flat * 0.1 + now.up * 0.12, now.up * 0.3);
      neck.rotation.x = -now.up * 0.62 - run * g2 * 0.12 + now.flat * 0.1;
      head.rotation.set(now.nod + (wash ? 0.32 + Math.sin(t * 9) * 0.1 : 0) + sniff, now.yaw, now.tilt + (wash ? Math.sin(t * 4.5) * 0.18 : 0));
      if (sleepy) { trunk.rotation.x = 0; head.rotation.set(0.5, 0.9, 0.35); neck.position.y = 0.62; }
      nose.position.y = -0.02 + sniff * 1.5; whisk.rotation.z = sniff * 2; whisk.scale.z = 1 + sniff * 3;
      ears.forEach((e, i) => {
        const s = i ? 1 : -1;
        e.rotation.set(-0.12 + now.ears * 0.95 + (slide ? Math.sin(t * 31 + i) * 0.07
          : 0), -s * (0.42 - now.ears * 0.2), -s * (0.34 + now.ears * 0.35) + (P === 'sit' ? Math.max(0, Math.sin(t * 0.9 + i * 2.1) - 0.93) * 3 : 0));
      });
      blink -= dt; if (blink < -0.13) blink = 1.5 + Math.random() * 4; if (!sleepy) wink.scale.y = blink < 0 ? 0.08 : 1;
      hands.forEach((h, i) => {
        const s = h.userData.s, r = Math.sin(stride + i * 0.5), w2 = Math.sin(t * 9 + i * 0.4);
        const run3 = [s * 0.27, 0.05 + Math.max(0, Math.cos(stride + i * 0.5)) * 0.2 * run, -0.5 - r * 0.36 * run], sit3 = [s * 0.15, 0.74 + breath, -0.06],
          wash3 = [s * (0.15 + w2 * 0.04), 1.0 + w2 * 0.16, -0.36], fly3 = [s * 0.46, 0.05, -0.98];
        const a = wash ? wash3 : sit3;
        h.position.set(...run3.map((q, k) => q + (a[k] - q) * now.up).map((q, k) => q + (fly3[k] - q) * now.flat));
        h.rotation.set(-now.up * (wash ? -0.9 : 0.75), -s * 0.25 * now.flat, s * 0.3 * now.up);
      });
      feet.forEach((h, i) => {
        const s = h.userData.s, r = Math.sin(stride + 2.6 + i * 0.4);
        const a = [s * 0.36, 0.05 + Math.max(0, Math.cos(stride + 2.6 + i * 0.4)) * 0.22 * run, 0.35 - r * 0.4 * run], b = [s * 0.36, 0.05, 0.06],
          c = [s * 0.44, 0.06, 1.18];
        h.position.set(...a.map((q, k) => q + (b[k] - q) * now.up).map((q, k) => q + (c[k] - q) * now.flat));
        h.rotation.set(0, -s * (0.2 + now.flat * 0.5) + (now.flat > 0.5 ? Math.PI : 0), 0);
      });
      if (sleepy) { hands.forEach((h) => { h.position.set(h.userData.s * 0.16, 0.1, -0.62); }); }
      trunk.updateMatrix();
      arms.forEach((l, i) => {
        joint.set((i ? 1 : -1) * 0.26, 0.56, -0.3).applyMatrix4(trunk.matrix);
        const h = hands[i].position;
        l.visible = !sleepy;
        l.reach(joint.toArray(), [h.x, h.y + 0.02, h.z + 0.05], 0.11);
      });
      legs.forEach((l, i) => {
        joint.set((i ? 1 : -1) * 0.34, 0.36, 0.55).applyMatrix4(trunk.matrix);
        const h = feet[i].position;
        l.reach(joint.toArray(), [h.x, h.y + 0.03, h.z + (now.flat > 0.5 ? -0.1 : 0.08)], 0.15);
      });
      // the tail streams out behind, and the end of it never quite keeps still
      let x = 0, y = 0.3 + (1 - now.flat) * 0.1 * (1 - now.up), z = 1.05, a = 0, b = sleepy ? 0.1 : 0; const L = 2.5 / RINGS;
      for (let i = 0; i <= RINGS; i++) {
        const k = i / RINGS, r = 0.07 * (1 - k * 0.82);
        for (let j = 0; j < SIDES; j++) {
          const q = j / SIDES * Math.PI * 2, o = (i * SIDES + j) * 3;
          tp[o] = x + Math.cos(q) * Math.cos(a) * r;
          tp[o + 1] = y + Math.sin(q) * r;
          tp[o + 2] = z - Math.cos(q) * Math.sin(a) * r;
        }
        a += sleepy ? 0.19 : (Math.sin(t * (1.4 + run * 6 + now.flat * 9) - k * 4) * (0.05 + k * 0.1) * (1 - now.flat * 0.4) + now.up * 0.045);
        b = damp(b, y > 0.09 ? -0.5 + run * 0.6 + now.flat * 0.45 : 0.02, 40, 0.016);
        x += Math.sin(a) * L; z += Math.cos(a) * L; y = Math.max(0.06, y + Math.sin(b) * L * 0.7);
      }
      tg.attributes.position.needsUpdate = true; if (!mouse.far || !tg.attributes.normal) tg.computeVertexNormals();
      all.position.y = Math.sin(hop * Math.PI) * 0.5 * size;
    },
  };
  mouse.update(0.016); return mouse;
}

// (the pieces that mice-rider.js puts together its own way)
export { getShapes, coat, ear, getEyes, blob, skinny, black, glint };
