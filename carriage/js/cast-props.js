// Carriage: what the cast carry and wear: a lamp, a cup, a book, a ball (makeProp); things on a cord round the
// neck, Estelle's pearls, headphones and ear defenders (hang); round wire glasses (addSpecs); a pencil behind the ear
// (addPencil). And the blanket they sleep under (makeBlanket). Each is modelled in small pieces, then stuck together (pieces.js).
import * as THREE from '../vendor/three.module.js';
import { at } from './cast-arms.js';
import { joinPieces, still } from './pieces.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const std = (color, roughness, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
const cyl = (r1, r2, h, n) => new THREE.CylinderGeometry(r1, r2, h, n), boxG = (w, h, d) => new THREE.BoxGeometry(w, h, d),
  ring = (r, t, m, n, arc) => new THREE.TorusGeometry(r, t, m, n, arc);
const MAT = { brass: std(0xb08a4a, 0.35, 0.85), glow: new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.5, 0.6) }),
  china: std(0xf0ece2, 0.25), cloth: std(0x5a2620, 0.8), page: std(0xe9dfc6, 0.9) };

// ---------- in the hand, or at their feet ----------
// Kenji's camera, twin-lensed, looked down into: y is the middle of it
const camera = (add, y, z = 0) => {
  const body = std(0x17171a, 0.55), steel = std(0xb8b8b4, 0.3, 0.9), glass = new THREE.MeshPhysicalMaterial({ color: 0x10141c, roughness: 0.08, clearcoat: 1 });
  add(boxG(0.075, 0.1, 0.075), body, 0, y, z); add(boxG(0.079, 0.006, 0.079), steel, 0, y + 0.05, z); add(boxG(0.055, 0.035, 0.05), body, 0, y + 0.068, z);
  for (const dy of [0.022, -0.02]) {
    add(cyl(0.019, 0.019, 0.022, 20), steel, 0, y + dy, z + 0.045).rotation.x = Math.PI / 2;
    add(cyl(0.0145, 0.0145, 0.024, 20), glass, 0, y + dy, z + 0.046).rotation.x = Math.PI / 2;
  }
  add(cyl(0.013, 0.013, 0.014, 16), steel, -0.043, y - 0.015, z).rotation.z = Math.PI / 2;
};
const PROPS = {
  camera(add) { camera(add, 0); },
  tripod(add) {                         // stood in front of him, the camera on it
    const wood = std(0x8a6238, 0.6);
    for (let i = 0; i < 3; i++) {
      const a = i / 3 * Math.PI * 2, m = add(cyl(0.011, 0.008, 1.16, 8), wood, Math.sin(a) * 0.17, 0.56, Math.cos(a) * 0.17);
      m.quaternion.setFromUnitVectors(V3(0, 1, 0), V3(-Math.sin(a) * 0.3, 1.1, -Math.cos(a) * 0.3).normalize());
    }
    add(cyl(0.035, 0.03, 0.05, 16), MAT.brass, 0, 1.11); camera(add, 1.19);
  },
  cards(add) {                          // a fan of five, faces to him
    const red = std(0x8a1c22, 0.6);
    for (let i = 0; i < 5; i++) {
      const a = (i - 2) * 0.24;
      for (const [mat, z] of [[red, 0.0006], [MAT.page, -0.0006]]) {
        const m = add(boxG(0.058, 0.088, 0.0008), mat, -Math.sin(a) * 0.07, Math.cos(a) * 0.07 - 0.01, i * 0.0016 + z); m.rotation.z = a;
      }
    }
  },
  lamp(add) {
    add(cyl(0.045, 0.055, 0.03, 16), MAT.brass, 0, -0.27); add(cyl(0.036, 0.036, 0.11, 16), MAT.glow, 0, -0.2);
    add(cyl(0.02, 0.05, 0.05, 16), MAT.brass, 0, -0.12); add(ring(0.045, 0.004, 8, 20), MAT.brass, 0, -0.055);
  },
  cup(add) { add(cyl(0.036, 0.026, 0.075, 18), MAT.china, 0, 0); add(ring(0.02, 0.004, 8, 14), MAT.china, 0.042, 0); },
  glass(add) {                          // a brandy balloon, not very full
    const clear = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, transparent: true, opacity: 0.28, clearcoat: 1 });
    add(new THREE.SphereGeometry(0.036, 18, 12, 0, Math.PI * 2, 0.75, Math.PI - 0.75), clear, 0, 0.03).castShadow = false;
    add(new THREE.SphereGeometry(0.033, 18, 8, 0, Math.PI * 2, Math.PI * 0.6, Math.PI * 0.4), std(0x7a3208, 0.15), 0, 0.03);
    add(cyl(0.003, 0.003, 0.035, 8), clear, 0, -0.02); add(cyl(0.024, 0.026, 0.003, 20), clear, 0, -0.038);
  },
  ball(add) {                           // a pair of socks, rolled
    const s = add(new THREE.IcosahedronGeometry(0.075, 3), std(0xd8d2c2, 1), 0, 0), P = s.geometry.attributes.position;
    for (let i = 0; i < P.count; i++) {
      const k = 1 + 0.05 * Math.sin(P.getX(i) * 90 + P.getY(i) * 60); P.setXYZ(i, P.getX(i) * k, P.getY(i) * k, P.getZ(i) * k);
    }
    s.geometry.computeVertexNormals(); add(ring(0.07, 0.009, 8, 28), MAT.cloth, 0, 0).rotation.x = 0.5;
  },
  book(add) {                           // open
    for (const s of [-1, 1]) {
      add(boxG(0.13, 0.008, 0.19), MAT.cloth, s * 0.064, 0).rotation.z = s * 0.22; add(boxG(0.12, 0.012, 0.18), MAT.page, s * 0.06, 0.011).rotation.z = s * 0.2;
    }
  },
};
export function makeProp(kind) {
  const g = new THREE.Group();
  PROPS[kind]((geo, mat, x, y, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; });
  return joinPieces(g);
}

// ---------- round the neck ----------
// what each kind of cord is made of, and what's on the end of it
const CORD = { camera: 0x2a1c12, notebook: 0xb8a88a, crucifix: 0xc89a3a, pencil: 0x15151a, stopwatch: 0x7a1a1a, whistle: 0x22406e, eyeglass: 0x1a1512, lens: 0x4a3420,
  key: 0x8a7a5a };
const PENDANTS = {
  camera(add) { camera(add, -0.05, 0.045); },
  notebook(add) {
    add(boxG(0.075, 0.105, 0.012), std(0x2c4a3a, 0.7), 0, -0.05, 0.008); add(boxG(0.069, 0.099, 0.009), MAT.page, 0.004, -0.05, 0.007);
    add(cyl(0.003, 0.003, 0.09, 6), std(0xd8a020, 0.6), 0.041, -0.05, 0.01);
  },
  crucifix(add) {
    const gold = std(0xd8a640, 0.28, 0.9); add(boxG(0.006, 0.042, 0.004), gold, 0, -0.022, 0.006); add(boxG(0.026, 0.006, 0.004), gold, 0, -0.014, 0.006);
  },
  stopwatch(add) {
    const steel = std(0xc8c8c4, 0.25, 0.9);
    add(cyl(0.025, 0.025, 0.012, 28), steel, 0, -0.03, 0.01).rotation.x = Math.PI / 2;
    add(cyl(0.0215, 0.0215, 0.0125, 28), MAT.china, 0, -0.03, 0.0105).rotation.x = Math.PI / 2;
    add(cyl(0.004, 0.004, 0.012, 10), steel, 0, 0, 0.01); add(boxG(0.0015, 0.016, 0.001), MAT.cloth, 0, -0.023, 0.0175);
  },
  whistle(add) {
    const steel = std(0xd0d0cc, 0.25, 0.9);
    add(cyl(0.0095, 0.0095, 0.015, 18), steel, 0, -0.014, 0.012).rotation.z = Math.PI / 2;
    add(boxG(0.014, 0.008, 0.022), steel, 0, -0.0065, 0.022); add(ring(0.004, 0.001, 6, 12), steel, 0, 0, 0.009);
  },
  eyeglass(add) {                       // a watchmaker's: a black cup with a lens in it
    const black = std(0x121214, 0.45), tilt = (m) => { m.rotation.x = Math.PI / 2; };
    tilt(add(cyl(0.0145, 0.011, 0.024, 20), black, 0, -0.016, 0.016));
    tilt(add(cyl(0.0095, 0.0095, 0.0245, 20), new THREE.MeshPhysicalMaterial({ color: 0x8aa0a8, roughness: 0.05, clearcoat: 1 }), 0, -0.016, 0.0165));
  },
  lens(add) {                           // a folding hand lens, open
    const steel = std(0xc8c8c4, 0.25, 0.9); add(ring(0.0125, 0.0022, 8, 24), steel, 0, -0.034, 0.008);
    add(new THREE.CircleGeometry(0.0115, 20),
      new THREE.MeshPhysicalMaterial({ color: 0xc8d8dc, roughness: 0.03, transparent: true, opacity: 0.45, clearcoat: 1 }), 0, -0.034, 0.008);
    add(boxG(0.012, 0.024, 0.005), steel, 0, -0.011, 0.007);
  },
  key(add) {                            // the key to the safe, on a chain
    const steel = std(0xa8a49a, 0.35, 0.9); add(ring(0.0085, 0.0022, 8, 20), steel, 0, -0.009, 0.006); add(cyl(0.0021, 0.0021, 0.034, 8), steel, 0, -0.034, 0.006);
    for (const y of [-0.042, -0.049]) add(boxG(0.01, 0.0035, 0.0025), steel, 0.005, y, 0.006);
  },
  pencil(add) {
    const s = std(0xc0a060, 0.3, 0.9); add(cyl(0.0035, 0.0035, 0.085, 10), s, 0, -0.045, 0.004);
    add(new THREE.ConeGeometry(0.0035, 0.014, 10), s, 0, -0.094, 0.004).rotation.x = Math.PI;
  },
};
// lying on the chest: Yusuf's eyeglass, Priya's hand lens, Aurelio's key, Kenji's camera, Nico's notebook, Munro's stopwatch, Enid's pencil, Tomás's whistle, Rosalba's crucifix, Estelle's
// pearls; round the neck: Teo's headphones and Seun's, Ruth's ear defenders, Amara's tape measure
export function hang(scene, p, kind) {
  p.group.updateMatrixWorld(true);
  const B = p.bones, neck = at(B.Neck), top = neck.y, k = top / 1.5, cx = p.group.position.x, cz = p.group.position.z,
    g = new THREE.Group(), ray = new THREE.Raycaster();
  // a point just off their front, x across and y up
  const on = (x, y) => {
    ray.set(V3(cx + x, y, cz + 1.5), V3(0, 0, -1)); const h = ray.intersectObject(p.mesh, false)[0];
    return V3(cx + x, y, (h ? h.point.z : neck.z + 0.1) + (kind === 'pencil' ? 0.016 : 0.007));
  };
  const wear = (bone) => { joinPieces(g); g.updateMatrixWorld(true); scene.add(g); bone.attach(g); return still(g); };
  if (kind === 'pearls') {
    const pearl = new THREE.MeshPhysicalMaterial({ color: 0xf2ece0, roughness: 0.22, clearcoat: 0.6 }), n = 17;
    for (let i = -n; i <= n; i++) {
      const t = i / n, a = t * Math.PI / 2, m = new THREE.Mesh(new THREE.SphereGeometry(0.0043 - 0.0012 * Math.abs(t), 10, 8), pearl);
      m.position.copy(on(0.066 * k * Math.sin(a), top - 0.015 * k - 0.07 * k * Math.pow(Math.cos(a), 1.3))); m.position.z += 0.001; g.add(m);
    }
    return wear(B.Neck);
  }
  if (kind === 'muffler') {             // Bert's: wool, wound once, one end hanging down
    const wool = std(0x7a2f2a, 0.98), pale = std(0xc8b88a, 0.98), w = new THREE.Mesh(ring(0.074 * k, 0.029 * k, 12, 36), wool); w.position.set(cx, top - 0.005 * k, neck.z + 0.012); w.rotation.x = Math.PI / 2 - 0.28; w.scale.set(1.12, 1.05, 1.25); g.add(w);
    for (let i = 0; i < 16; i++) { const a = on(0.045 * k, top - (0.05 + i * 0.0175) * k), m = new THREE.Mesh(boxG(0.085 * k, 0.0185 * k, 0.016), i % 5 === 3 ? pale : wool); m.position.copy(a); m.position.z += 0.012; m.castShadow = true; g.add(m); }
    return wear(B.Spine2);
  }
  if (kind === 'tape') {                // a dressmaker's tape measure, both ends hanging down in front
    const yellow = std(0xe6c23a, 0.7), black = std(0x1c1a16, 0.8),
      far = (s, t) => on(s * (0.072 + 0.012 * Math.sin(t * 5)) * k, top - (0.035 + t * (s > 0 ? 0.4 : 0.33)) * k);
    for (const s of [-1, 1]) for (let i = 0; i < 26; i++) {
      const a = far(s, i / 26), b = far(s, (i + 1) / 26), m = new THREE.Mesh(boxG(0.0165, a.distanceTo(b) * 1.15, 0.0014), yellow);
      m.position.copy(a).lerp(b, 0.5); m.position.z += 0.003; m.quaternion.setFromUnitVectors(V3(0, 1, 0), a.clone().sub(b).normalize()); g.add(m);
      if (i % 2) {
        const q = new THREE.Mesh(boxG(0.009, 0.0012, 0.0017), black);
        q.position.copy(m.position);
        q.position.z += 0.0003;
        q.quaternion.copy(m.quaternion);
        g.add(q);
      }
    }
    return wear(B.Spine2);
  }
  if (kind === 'headphones' || kind === 'defenders') {
    // the band behind the neck, a cup on each collarbone
    const big = kind === 'defenders' ? 1.15 : 1, shell = std(kind === 'defenders' ? 0x7c2416 : 0x1c1c20, 0.6), pad = std(0x101012, 0.9), pts = [], small = top < 1.36;
    for (const s of [-1, 1]) {
      const c = on(s * (small ? 0.062 : 0.077) * k, top + (small ? 0.004 : -0.048 * k));
      c.z += 0.006;
      const cup = new THREE.Group();
      cup.position.copy(c);
      cup.rotation.set(-0.75, s * 0.75, 0);
      for (const [r, h, z, m] of [[0.03 * big, 0.016, -0.004, pad], [0.027 * big, 0.022, 0.012, shell], [0.018 * big, 0.006, 0.025, pad]]) {
        const q = new THREE.Mesh(cyl(r, r, h, 20), m); q.rotation.x = Math.PI / 2; q.position.z = z; q.castShadow = true; cup.add(q);
      }
      g.add(cup);
    }
    for (let i = 0; i <= 10; i++) {
      const a = Math.PI * i / 10;
      pts.push(V3(cx + Math.cos(a) * 0.088 * k, top + (small ? 0.006 : -0.045 * k) + 0.07 * k * Math.sin(a), neck.z + 0.055 - Math.sin(a) * 0.15 * k));
    }
    const ends = [1, -1].map((s) => on(s * (small ? 0.064 : 0.08) * k, top + (small ? 0.01 : -0.04 * k))); pts.unshift(ends[0]); pts.push(ends[1]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 32, 0.005 * big, 6), kind === 'defenders' ? pad : shell));
    return wear(B.Spine2);
  }
  const drop = (kind === 'pencil' || kind === 'eyeglass' ? 0.2 : kind === 'whistle' ? 0.17 : kind === 'camera' ? 0.3 : 0.25) * k,
    cord = std(CORD[kind], 0.9), end = on(0, top - drop - 0.02 * k);
  for (const s of [-1, 1]) {
    const pts = [1, 0.75, 0.5, 0.25, 0].map((t) => on(s * 0.062 * k * Math.pow(t, 0.8), top - 0.03 * k - (drop - 0.03 * k) * (1 - t)));
    for (let i = pts.length - 2; i >= 0; i--) pts[i].z = Math.max(pts[i].z, pts[i + 1].z - 0.004);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.0016, 5), cord));
  }
  PENDANTS[kind]((geo, mat, x, y, z) => {
    const m = new THREE.Mesh(geo, mat); m.position.set(end.x + x, end.y + y, end.z + z); m.castShadow = true; g.add(m); return m;
  });
  return wear(B.Spine2);
}

// round wire glasses, hung on the head in front of the eyes. big: how large the lenses are (1 is usual);
// dark: with dark glass in them; horn: thick brown rims, and set a little forward
export function addSpecs(scene, p, { big = 1, dark, horn }) {
  p.group.updateMatrixWorld(true);
  const B = p.bones, L = at(B.LEye), R = at(B.REye), g = new THREE.Group(),
    wire = dark ? std(0x141416, 0.35) : horn ? std(0x3c2212, 0.4) : std(0x9a7a44, 0.3, 0.9), half = Math.abs(L.x - R.x) / 2;
  const add = (geo, x, y, z) => { const m = new THREE.Mesh(geo, wire); m.position.set(x, y, z); g.add(m); return m; };
  const shade = dark && new THREE.MeshPhysicalMaterial({ color: 0x0c0a0c, roughness: 0.08, clearcoat: 1, side: THREE.DoubleSide });
  for (const s of [-1, 1]) {
    add(ring(0.0225 * big, (horn ? 0.0017 : 0.0011) * big * big, 6, 32), s * (half + 0.001 + (big - 1) * 0.022), -0.003, 0.024);
    if (dark) {
      const m = new THREE.Mesh(new THREE.CircleGeometry(0.0225 * big, 32), shade);
      m.position.set(s * (half + 0.001 + (big - 1) * 0.022), -0.003, 0.0238); g.add(m);
    }
    add(cyl(horn ? 0.0016 : 0.0011, horn ? 0.0016 : 0.0011, 0.105, 6), s * (half + (horn ? 0.038 : 0.031)), 0.004, -0.028).rotation.x = Math.PI / 2;
    add(cyl(0.001, 0.001, 0.012, 6), s * (half + 0.028), 0.003, 0.024).rotation.z = Math.PI / 2;
  }
  add(ring(0.0095, horn ? 0.0016 : 0.0011, 6, 16, Math.PI), 0, 0, 0.025).scale.y = 0.6;       // the bridge
  joinPieces(g); g.position.copy(L).add(R).multiplyScalar(0.5);
  if (horn) { g.position.z += 0.009; g.position.y -= 0.003; }
  g.updateMatrixWorld(true); scene.add(g); B.Head.attach(g);
  return still(g);
}

// the train manager's cap, straight: a navy crown, a band with a badge, a shiny peak
export function addCap(scene, p) {
  p.group.updateMatrixWorld(true); const B = p.bones, L = at(B.LEye), R = at(B.REye), g = new THREE.Group(), navy = std(0x18203a, 0.85), band = std(0x0c0e16, 0.7), peak = new THREE.MeshPhysicalMaterial({ color: 0x08080a, roughness: 0.25, clearcoat: 1, side: THREE.DoubleSide });
  // how high and how deep the head is: down from above, and from behind
  const x = (L.x + R.x) / 2, ray = new THREE.Raycaster(); ray.set(V3(x, L.y + 0.6, L.z - 0.075), V3(0, -1, 0)); const up = ray.intersectObject(p.mesh, false)[0], top = up ? up.point.y : L.y + 0.115; ray.set(V3(x, L.y + 0.055, L.z - 0.8), V3(0, 0, 1)); const bk = ray.intersectObject(p.mesh, false)[0], back = bk ? bk.point.z : L.z - 0.17, front = L.z + 0.012, d = (front - back) / 2 + 0.008, w = d * 0.84;
  const add = (geo, mat, y, sy = 1) => { const m = new THREE.Mesh(geo, mat); m.position.set(0, y, 0); m.scale.set(w / d, sy, 1); m.castShadow = true; g.add(m); return m; }, low = top - 0.052;
  add(cyl(d, d * 1.0, 0.034, 44), band, 0.017); add(cyl(d * 1.24, d * 1.01, 0.03, 44), navy, 0.049); add(new THREE.SphereGeometry(d * 1.24, 44, 12, 0, 6.3, 0, 1.57), navy, 0.063, 0.2);
  const pk = new THREE.Mesh(new THREE.CylinderGeometry(d * 1.42, d * 1.02, 0.022, 32, 1, true, -0.95, 1.9), peak); pk.position.y = 0.0; pk.scale.set(w / d, -1, 1); pk.castShadow = true; g.add(pk);
  const bd = new THREE.Mesh(cyl(0.011, 0.011, 0.004, 20), MAT.brass); bd.rotation.x = Math.PI / 2; bd.position.set(0, 0.018, d + 0.002); g.add(bd); const cord = new THREE.Mesh(ring(d * 1.012, 0.0022, 6, 40, 2.4), MAT.brass); cord.rotation.set(Math.PI / 2, 0, Math.PI / 2 - 1.2); cord.position.y = 0.005; cord.scale.set(1, w / d, 1); g.add(cord);
  g.position.set(x, low, (front + back) / 2); g.rotation.x = -0.05; g.updateMatrixWorld(true); scene.add(g); B.Head.attach(g); return g;
}

// a yellow pencil behind the right ear
export function addPencil(scene, p) {
  p.group.updateMatrixWorld(true);
  const B = p.bones, L = at(B.LEye), R = at(B.REye), s = Math.sign(R.x - L.x) || 1, m = new THREE.Mesh(cyl(0.0032, 0.0032, 0.14, 6), std(0xd8a020, 0.6));
  m.position.set(R.x + s * 0.041, R.y + 0.03, R.z - 0.085); m.rotation.set(Math.PI / 2 - 0.25, 0, s * 0.12);
  m.castShadow = true; m.updateMatrixWorld(true); scene.add(m); B.Head.attach(m);
}

// ---------- in bed ----------
// a lump the length of them, lying along x. hill: under it is a very big man
export function makeBlanket(material, hill) {
  const geo = new THREE.CapsuleGeometry(0.31, 0.85, 6, 18, hill ? 12 : 1), m = new THREE.Mesh(geo, material);
  if (hill) {
    const q = geo.attributes.position;
    for (let i = 0; i < q.count; i++) {
      const k = Math.exp(-(((q.getY(i) - 0.3) / 0.33) ** 2)); q.setX(i, q.getX(i) * (1 + 0.44 * k)); q.setZ(i, q.getZ(i) * (1 + 0.2 * k));
    }
    geo.computeVertexNormals();
  }
  m.rotation.z = Math.PI / 2; m.castShadow = m.receiveShadow = true; m.visible = false;
  return m;
}
