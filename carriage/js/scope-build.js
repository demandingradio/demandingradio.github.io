// Carriage: the big telescope in the observatory car, and the dome over it. Built round its own middle
// (0, 0, 0 on the floor). It turns on its base (az) and tips on its fork (alt); the dome follows it round with
// the slit open. scope.js points it; this only builds it and moves it.
import * as THREE from '../vendor/three.module.js';
import { M } from './train-materials.js';
import { put, BOX, CYL, RB, SPH } from './train-blocks.js';
import { mergeShapes, still } from './pieces.js';
import { clamp, damp, wrap, soft } from './util.js';

const D = Math.PI / 180;
// the dome's radius, the height it sits at, how wide its slit is; the height the telescope tips about
export const DOME = { R: 1.62, y: 2.32, slit: 0.94 }, PIVOT = 2.0;
const low = 14 * D, over = 104 * D;                                            // the slit runs from near the bottom to a little past the top

export function scopeMaterials() {
  if (M.ivory) return; const s = (o) => new THREE.MeshStandardMaterial(o);
  M.ivory = new THREE.MeshPhysicalMaterial({ color: 0xe6dfcd, roughness: 0.34, clearcoat: 0.7, clearcoatRoughness: 0.12 });
  M.navy = s({ color: 0x1a2a4c, roughness: 0.55, metalness: 0.15 }); M.blackSoft = s({ color: 0x0c0c0e, roughness: 0.92 });
  M.blackPaint = s({ color: 0x16171a, roughness: 0.42, metalness: 0.4 });
  M.domeIn = s({ color: 0xb8b0a0, roughness: 0.78, metalness: 0, side: THREE.DoubleSide });
  M.redLamp = s({ color: 0x601008, roughness: 0.3, emissive: 0xff2408, emissiveIntensity: 1.7, side: THREE.DoubleSide });
  M.lens = new THREE.MeshPhysicalMaterial({ color: 0x0a1420, roughness: 0.03, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.02 });
}
// a strip of the dome: the part of the ball between x0 and x1, from angle a0 to a1 (0 the front edge, 90 the top, 180 the back)
function strip(R, x0, x1, a0, a1, nx, na) {
  const p = [], uv = [], ix = [];
  for (let i = 0; i <= nx; i++) {
    const x = x0 + (x1 - x0) * i / nx, r = Math.sqrt(Math.max(0, R * R - x * x));
    for (let j = 0; j <= na; j++) {
      const a = a0 + (a1 - a0) * j / na; p.push(x, Math.sin(a) * r, Math.cos(a) * r); uv.push(i / nx, j / na);
      if (i < nx && j < na) { const k = i * (na + 1) + j; ix.push(k, k + 1, k + na + 1, k + 1, k + na + 2, k + na + 1); }
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals();
  return g;
}
class Arc extends THREE.Curve { constructor(R, x, a0, a1) {
  super(); Object.assign(this, { r: Math.sqrt(R * R - x * x), x, a0, a1 });
} getPoint(t, o = new THREE.Vector3()) { const a = this.a0 + (this.a1 - this.a0) * t; return o.set(this.x, Math.sin(a) * this.r, Math.cos(a) * this.r); } }
const ring = (r, t, seg = 64) => new THREE.TorusGeometry(r, t, 8, seg);
const rod = (g, a, b, r, mat) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), m = put(g, CYL(r, r, A.distanceTo(B), 10), mat, 0, 0, 0);
  m.position.copy(A).add(B).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.sub(A).normalize());
  return m;
};
// every still piece inside one moving part, made into one mesh for each material, so there are a few dozen things to draw
// and not a hundred and fifty. (train.js does the same for the rest of the car, but the telescope moves, so it leaves this
// alone.) What's in `loose`, and anything hidden, is left as it is: those move, change or come and go by themselves
function join(part, loose) {
  const lots = new Map();
  const walk = (o, m) => {
    for (const q of [...o.children]) {
      if (loose.has(q) || !q.visible || q.isInstancedMesh) continue;
      q.updateMatrix(); const at = m.clone().multiply(q.matrix); walk(q, at);
      if (!q.isMesh) { if (!q.children.length) q.removeFromParent(); continue; }
      const key = q.material.uuid + q.castShadow + q.receiveShadow;
      if (!lots.has(key)) lots.set(key, []);
      lots.get(key).push([q, at]); q.removeFromParent();
    }
  };
  walk(part, new THREE.Matrix4());
  for (const list of lots.values()) {
    const [q] = list[0], m = put(part, mergeShapes(list.map(([o, at]) => [o.geometry, at]), true), q.material, 0, 0, 0);
    m.castShadow = q.castShadow; m.receiveShadow = q.receiveShadow; still(m);          // (it never moves in its part: only the part does)
  }
}
function dialTex() {           // the engraved circle round the base: every degree, numbered in tens
  const c = document.createElement('canvas'); c.width = 4096; c.height = 64; const x = c.getContext('2d');
  x.fillStyle = '#b08d4a'; x.fillRect(0, 0, 4096, 64); x.fillStyle = '#1a1208'; x.textAlign = 'center';
  x.font = '26px Georgia';
  for (let d = 0; d < 360; d++) {
    const p = d / 360 * 4096; x.fillRect(p, 0, 2, d % 10 === 0 ? 30 : d % 5 === 0 ? 22 : 13); if (d % 10 === 0) x.fillText(d, p + (d ? 0 : 14), 56);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}

export function buildScope() {
  scopeMaterials();
  const root = new THREE.Group(), az = new THREE.Group(), alt = new THREE.Group(), dome = new THREE.Group(), shutter = new THREE.Group(), halves = [];
  root.name = 'telescope'; root.userData.keep = true; root.add(az, dome); az.add(alt); dome.add(shutter);
  dome.position.y = DOME.y; alt.position.y = PIVOT;

  // ---------- the dome ----------
  { const { R, slit } = DOME, h = slit / 2, wall = (g) => { const m = put(dome, g, M.domeIn, 0, 0, 0); m.castShadow = true; return m; };
    wall(strip(R, h, R * 0.9999, 0, Math.PI, 22, 48)); wall(strip(R, -R * 0.9999, -h, 0, Math.PI, 22, 48));
    wall(strip(R, -h, h, over, Math.PI, 6, 24)); wall(strip(R, -h, h, 0, low, 6, 4));
    for (const x of [-h, h]) put(dome, new THREE.TubeGeometry(new Arc(R - 0.02, x, 0, Math.PI), 48, 0.024, 8), M.mBrass, 0, 0, 0);
    for (const x of [-1.25, -0.86, 0.86, 1.25]) put(dome, new THREE.TubeGeometry(new Arc(R - 0.012, x, 0, Math.PI), 40, 0.013, 6), M.mBrass, 0, 0, 0);
    for (const a of [30, 60, 120, 150].map((q) => q * D)) for (const s of [-1, 1]) {
      const pts = [];
      for (let i = 0; i <= 12; i++) {
        const x = h + (R * 0.985 - h) * i / 12, q = Math.sqrt(R * R - x * x) - 0.012; pts.push(new THREE.Vector3(s * x, Math.sin(a) * q, Math.cos(a) * q));
      }
      put(dome, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.009, 6), M.mBrass, 0, 0, 0);
    }
    const bar = (a) => {
      const r = Math.sqrt(R * R - h * h) - 0.02; const m = put(dome, BOX(slit, 0.045, 0.045), M.mBrass, 0, Math.sin(a) * r, Math.cos(a) * r); m.rotation.x = -a;
    };
    bar(low); bar(over);
    // the ring it turns on, with its teeth
    const r0 = put(dome, ring(R - 0.01, 0.03, 96), M.mBrass, 0, 0, 0); r0.rotation.x = Math.PI / 2;
    const teeth = new THREE.InstancedMesh(BOX(0.022, 0.05, 0.03), M.mBrass, 180), m4 = new THREE.Matrix4(),
      q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), one = new THREE.Vector3(1, 1, 1);
    for (let i = 0; i < 180; i++) {
      const a = i / 180 * Math.PI * 2;
      m4.compose(new THREE.Vector3(Math.sin(a) * (R - 0.045), -0.035, Math.cos(a) * (R - 0.045)), q.setFromAxisAngle(up, a), one);
      teeth.setMatrixAt(i, m4);
    }
    dome.add(teeth);
    // two shutters over the slit, that slide apart
    for (const s of [-1, 1]) {
      const half = new THREE.Group(); shutter.add(half); halves.push([half, s]);
      const g = strip(R + 0.03, s > 0 ? 0.002 : -h - 0.03, s > 0 ? h + 0.03 : -0.002, low - 2 * D, over + 2 * D, 4, 30), m = put(half, g, M.domeIn, 0, 0, 0);
      m.castShadow = true;
      put(half, new THREE.TubeGeometry(new Arc(R + 0.012, s * 0.014, low, over), 40, 0.012, 6), M.mBrass, 0, 0, 0);
      for (const a of [35, 60, 85].map((x) => x * D)) {
        const r = Math.sqrt((R + 0.03) ** 2 - h * h * 0.4) - 0.02,
          b = put(half, BOX(h - 0.02, 0.03, 0.02), M.mBrass, s * h / 2, Math.sin(a) * r, Math.cos(a) * r);
        b.rotation.x = -a;
      }
    }
    }

  // ---------- the mount: a pier, an engraved circle, a turning base with two arms ----------
  put(root, CYL(0.74, 0.8, 0.1, 48), M.blackPaint, 0, 0.05, 0); put(root, CYL(0.66, 0.7, 0.16, 48), M.ivory, 0, 0.17, 0);
  const dm = new THREE.MeshStandardMaterial({ map: dialTex(), metalness: 0.75, roughness: 0.32 }); dm.map.repeat.set(1, 1);
  put(root, new THREE.CylinderGeometry(0.705, 0.705, 0.055, 96, 1, true), dm, 0, 0.278, 0);
  { const r = put(root, ring(0.705, 0.008, 96), M.mBrass, 0, 0.306, 0); r.rotation.x = Math.PI / 2; }
  put(az, CYL(0.68, 0.68, 0.12, 48), M.blackPaint, 0, 0.36, 0); put(az, CYL(0.6, 0.66, 0.08, 48), M.ivory, 0, 0.46, 0);
  put(az, BOX(0.012, 0.05, 0.016), M.blackSoft, 0, 0.3, 0.712);
  for (const s of [-1, 1]) {
    const sh = new THREE.Shape(); sh.moveTo(-0.36, 0.44); sh.lineTo(0.36, 0.44); sh.lineTo(0.2, 1.62);
    sh.absarc(0, PIVOT, 0.225, -0.6, Math.PI + 0.6, false); sh.lineTo(-0.2, 1.62); sh.lineTo(-0.36, 0.44);
    const hole = new THREE.Path(); hole.moveTo(-0.2, 0.68); hole.lineTo(0.2, 0.68); hole.lineTo(0.1, 1.42);
    hole.lineTo(-0.1, 1.42); hole.lineTo(-0.2, 0.68); sh.holes.push(hole);
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2, curveSegments: 20 });
    g.rotateY(Math.PI / 2); g.translate(s * 0.58 - 0.05, 0, 0); put(az, g, M.ivory, 0, 0, 0);
    const b = put(az, CYL(0.17, 0.17, 0.035, 40), M.mBrass, s * 0.66, PIVOT, 0); b.rotation.z = Math.PI / 2;
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; put(az, SPH(0.011, 8), M.steel, s * 0.68, PIVOT + Math.cos(a) * 0.14, Math.sin(a) * 0.14); }
    for (const z of [-0.26, 0.26]) for (const x of [-0.02, 0.02]) put(az, CYL(0.012, 0.012, 0.03, 6), M.steel, s * 0.58 + x, 0.505, z);
  }
  // the toothed arc it tips by, and its motor
  {
    const g = new THREE.Group(); alt.add(g);
    const a = put(g, new THREE.TorusGeometry(0.4, 0.02, 8, 40, Math.PI * 1.1), M.mBrass, -0.5, 0, 0);
    a.rotation.set(0, Math.PI / 2, 0); a.rotation.z = Math.PI * 0.95;
  }
  { const m = put(az, CYL(0.05, 0.05, 0.16, 20), M.blackPaint, -0.44, 1.52, 0.3); m.rotation.z = Math.PI / 2; }

  // ---------- the telescope itself: an open frame, a metre of glass at the bottom ----------
  {
    const g = alt,
      T = (r0, r1, h, z, mat, s = 48, open = false) => {
        const m = put(g, new THREE.CylinderGeometry(r1, r0, h, s, 1, open), mat, 0, 0, z); m.rotation.x = Math.PI / 2; return m;
      },
      hoop = (r, t, z, mat) => put(g, ring(r, t, 72), mat, 0, 0, z);
    T(0.47, 0.47, 0.5, -0.5, M.ivory, 64, true);
    { const m = T(0.462, 0.462, 0.5, -0.5, M.blackSoft, 64, true); m.material = m.material.clone(); m.material.side = THREE.BackSide; }
    T(0.44, 0.47, 0.06, -0.77, M.blackPaint); T(0.3, 0.42, 0.05, -0.82, M.ivory);
    for (const z of [-0.75, -0.25]) hoop(0.472, 0.014, z, M.mBrass);
    for (let i = 0; i < 9; i++) {
      const a = i / 9 * Math.PI * 2, f = put(g, CYL(0.022, 0.022, 0.05, 12), M.steel, Math.cos(a) * 0.3, Math.sin(a) * 0.3, -0.85); f.rotation.x = Math.PI / 2;
      f.castShadow = false;                      // (too small for its shadow to show)
    }
    put(g, BOX(0.98, 0.32, 0.34), M.ivory, 0, 0, 0).visible = false; hoop(0.49, 0.035, 0, M.ivory);
    hoop(0.49, 0.016, 0.045, M.mBrass); hoop(0.49, 0.016, -0.045, M.mBrass);
    for (const s of [-1, 1]) { const b = put(g, CYL(0.13, 0.15, 0.07, 32), M.ivory, s * 0.505, 0, 0); b.rotation.z = Math.PI / 2; }
    // the great mirror, hollowed a little, with the hole in its middle the light comes out through
    const mg = new THREE.LatheGeometry([[0.085, 0], [0.12, 0.002], [0.2, 0.0065], [0.3, 0.0146], [0.38, 0.0235], [0.435, 0.031],
      [0.44, 0.02], [0.44, -0.03]].map(([r, y]) => new THREE.Vector2(r, y)), 72),
      mm = put(g, mg, M.mirror, 0, 0, -0.66);
    mm.rotation.x = Math.PI / 2; T(0.082, 0.07, 0.46, -0.44, M.blackSoft, 32, true);
    // eight struts up to the ring that carries the small mirror, on four thin vanes
    for (let i = 0; i < 4; i++) {
      const a = (i + 0.5) * Math.PI / 2, b0 = a + Math.PI / 4, b1 = a - Math.PI / 4;
      for (const b of [b0, b1]) rod(g, [Math.cos(a) * 0.47, Math.sin(a) * 0.47, -0.24],
        [Math.cos((a + b) / 2 + (b - a) * 0.38) * 0.46, Math.sin((a + b) / 2 + (b - a) * 0.38) * 0.46, 1.12], 0.013, M.blackPaint);
    }
    hoop(0.462, 0.026, 1.14, M.ivory); hoop(0.462, 0.013, 1.25, M.mBrass);
    T(0.468, 0.468, 0.11, 1.195, M.ivory, 64, true).material = M.domeIn;
    for (let i = 0; i < 4; i++) {
      const a = (i + 0.5) * Math.PI / 2, v = put(g, BOX(0.36, 0.004, 0.09), M.blackSoft, Math.cos(a) * 0.28, Math.sin(a) * 0.28, 1.19); v.rotation.z = a;
    }
    T(0.115, 0.105, 0.16, 1.2, M.blackPaint, 32);
    { const m = put(g, new THREE.CircleGeometry(0.098, 40), M.mirror, 0, 0, 1.118); m.rotation.y = Math.PI; }
    hoop(0.115, 0.007, 1.13, M.mBrass);
    // on its back: a refractor to guide by, and a small finder
    const tube = (x, y, r, z0, z1, mat) => {
      const m = put(g, CYL(r, r, z1 - z0, 28), mat, x, y, (z0 + z1) / 2); m.rotation.x = Math.PI / 2;
      const h = put(g, CYL(r * 1.22, r * 1.22, 0.13, 28), mat, x, y, z1 + 0.03); h.rotation.x = Math.PI / 2;
      const l = put(g, new THREE.CircleGeometry(r * 1.05, 28), M.lens, x, y, z1 + 0.096);
      const e = put(g, ring(r * 1.22, 0.005, 36), M.mBrass, x, y, z1 + 0.095);
      const f = put(g, CYL(r * 0.5, r * 0.5, 0.12, 20), M.mBrass, x, y, z0 - 0.05); f.rotation.x = Math.PI / 2;
      for (const z of [z0 + 0.12, z1 - 0.2]) { const c = put(g, ring(r + 0.008, 0.009, 32), M.mBrass, x, y, z); c.castShadow = false; }
      return [l, e];
    };
    tube(0, 0.6, 0.062, -0.55, 0.72, M.ivory);
    for (const z of [-0.42, 0.0]) put(g, BOX(0.05, 0.1, 0.06), M.blackPaint, 0, 0.515, z);
    tube(0.3, 0.52, 0.028, -0.5, -0.02, M.mBrass); put(g, BOX(0.03, 0.09, 0.04), M.blackPaint, 0.275, 0.46, -0.3);
    // the laser that makes a star to steady the picture by
    const lz = put(g, CYL(0.045, 0.045, 0.42, 20), M.blackPaint, -0.36, 0.42, -0.3); lz.rotation.x = Math.PI / 2;
    put(g, CYL(0.03, 0.03, 0.02, 20), M.lens, -0.36, 0.42, -0.08).rotation.x = Math.PI / 2; }
  const beamMat = new THREE.ShaderMaterial({ uniforms: { k: { value: 0 }, t: { value: 0 } },
    vertexShader: `varying vec2 vUv; varying vec3 vN, vV; void main(){ vUv = uv; vec4 p = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-p.xyz); gl_Position = projectionMatrix * p; }`,
    fragmentShader: `uniform float k, t; varying vec2 vUv; varying vec3 vN, vV; void main(){ float e = pow(abs(dot(vN, vV)), 1.5); gl_FragColor = vec4(vec3(3.2, 1.15, 0.08) * k * e * (0.92 + 0.08 * sin(t * 40.0 + vUv.y * 90.0)) * mix(0.75, 0.05, pow(vUv.y, 0.6)), 1.0); }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.016, 46, 12, 1, true), beamMat);
  beam.position.set(-0.36, 0.42, 22.93); beam.rotation.x = Math.PI / 2; beam.visible = false; beam.renderOrder = 5;
  alt.add(beam);

  // ---------- where you look: the light comes out through the bearing, down a tube, to the eyepiece ----------
  const eyeAt = new THREE.Object3D(), side = new THREE.Group(); az.add(side);
  {
    const g = side, X = (r, h, x, y, z, mat) => { const m = put(g, CYL(r, r, h, 28), mat, x, y, z); m.rotation.z = Math.PI / 2; return m; };
    X(0.075, 0.1, 0.72, PIVOT, 0, M.blackPaint); prbox(g, 0.17, 0.17, 0.17, 0.82, PIVOT, 0, M.ivory);
    put(g, CYL(0.055, 0.055, 0.3, 28), M.ivory, 0.82, 1.78, 0);
    put(g, ring(0.057, 0.007, 32), M.mBrass, 0.82, 1.7, 0).rotation.x = Math.PI / 2;
    prbox(g, 0.15, 0.14, 0.15, 0.82, 1.58, 0, M.blackPaint);
    X(0.042, 0.08, 0.925, 1.58, 0, M.mBrass); X(0.034, 0.05, 0.985, 1.58, 0, M.blackPaint);
    X(0.04, 0.018, 1.013, 1.58, 0, M.rubber); const l = put(g, new THREE.CircleGeometry(0.024, 24), M.lens, 1.023, 1.58, 0);
    l.rotation.y = Math.PI / 2;
    for (const s of [-1, 1]) { const k = put(g, CYL(0.022, 0.022, 0.024, 16), M.mBrass, 0.86, 1.55, s * 0.09); k.rotation.x = Math.PI / 2; }
    rod(g, [0.64, 1.3, 0.0], [0.8, 1.52, 0], 0.012, M.mBrass); eyeAt.position.set(1.035, 1.58, 0); g.add(eyeAt); }
  // on the other side: the camera, cooled, with its lights and its cable
  const led = new THREE.Mesh(SPH(0.008, 8), M.ledG);
  {
    const g = side, x = -0.86; prbox(g, 0.26, 0.24, 0.24, x, PIVOT, 0, M.blackPaint);
    for (let i = 0; i < 7; i++) put(g, BOX(0.012, 0.27, 0.27), M.steel, x - 0.06 - i * 0.022, PIVOT, 0);
    X2(g, 0.08, 0.08, -0.7, PIVOT, 0, M.mBrass); led.position.set(x + 0.08, PIVOT + 0.05, 0.123); g.add(led);
    const cab = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[x, 1.9, 0], [x - 0.04, 1.6, 0.06], [-0.76, 1.0, 0.16], [-0.72, 0.55, 0.2],
      [-0.62, 0.42, 0.2]].map((p) => new THREE.Vector3(...p))),
      30, 0.011, 8);
    put(g, cab, M.rubber, 0, 0, 0);
  }

  // ---------- the still pieces of each part, joined up ----------
  {
    const parts = [root, az, alt, dome, ...halves.map(([h]) => h)], loose = new Set([...parts, shutter, beam, led, eyeAt]);
    for (const p of parts) join(p, loose);
  }

  // ---------- moving ----------
  const S = { az: 0.4, alt: 1.0, wantAz: 0.4, wantAlt: 1.0, vAz: 0, vAlt: 0, dome: 0.4, vDome: 0, open: 0, wantOpen: 0, laser: 0,
    wantLaser: 0, moving: 0, turning: 0, sliding: 0 };
  const slew = (d, v, max, acc, dt) => {
    const stop = Math.sqrt(2 * acc * Math.abs(d)) * 0.92, want = Math.sign(d) * Math.min(max, stop, Math.abs(d) * 6);
    return v + clamp(want - v, -acc * dt * 1.6, acc * dt * 1.6);
  };
  function step(dt, t) {
    const dA = wrap(S.wantAz - S.az), dB = S.wantAlt - S.alt; S.vAz = slew(dA, S.vAz, 0.55, 0.5, dt);
    S.vAlt = slew(dB, S.vAlt, 0.4, 0.4, dt); S.az += S.vAz * dt; S.alt += S.vAlt * dt; const dD = wrap(S.az - S.dome);
    S.vDome = slew(Math.abs(dD) > 0.03 || Math.abs(S.vDome) > 0.004 ? dD : 0, S.vDome, 0.5, 0.35, dt); S.dome += S.vDome * dt;
    const o = S.open; S.open = clamp(S.open + clamp(S.wantOpen - S.open, -dt / 5, dt / 5), 0, 1);
    S.sliding = Math.abs(S.open - o) / Math.max(dt, 1e-4) * 5; S.moving = Math.min(1, Math.hypot(S.vAz, S.vAlt) / 0.4);
    S.turning = Math.min(1, Math.abs(S.vDome) / 0.4); S.laser = damp(S.laser, S.wantLaser * (S.open > 0.9 ? 1 : 0), 4, dt);
    az.rotation.y = S.az; alt.rotation.x = -S.alt; dome.rotation.y = S.dome; const e = soft(S.open);
    for (const [g, k] of halves) { g.position.x = k * e * (DOME.slit / 2 + 0.05); g.position.y = e * 0.05; }
    beam.visible = S.laser > 0.01; beamMat.uniforms.k.value = S.laser; beamMat.uniforms.t.value = t;
    led.material = S.wantLaser ? M.ledR : M.ledG;
  }
  step(0.001, 0); return { root, S, step, eyeAt, hit: alt, az, alt, dome };
}
function prbox(g, w, h, d, x, y, z, mat) { return put(g, RB(w, h, d, 0.014), mat, x, y, z); }
function X2(g, r, h, x, y, z, mat) { const m = put(g, CYL(r, r, h, 28), mat, x, y, z); m.rotation.z = Math.PI / 2; return m; }
