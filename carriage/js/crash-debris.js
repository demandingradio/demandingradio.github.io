// Carriage: what flies about in your car when the train crashes, and lies there after: cups, books, letters, glass; the dust in the air;
// and what was in your hands. Everything's worked out in the car's own frame, so when the car goes over it's "down" that moves (g).
import * as THREE from '../vendor/three.module.js';
import { shapeOf, kitStuff } from './kit-things.js';
import './kit-more.js';
import './kit-last.js';
import { carFront, LEN, vaultY, XC, XW } from './train-measure.js';
import { clamp } from './util.js';

// what, how many, how high its middle is when it lies, and whether it lies on its side
const THINGS = [['teacup', 12, 0.03, 1], ['book', 14, 0.012], ['bottle', 5, 0.038, 1], ['letter', 22, 0.003], ['newspaper', 5, 0.012], ['magazine', 5, 0.008], ['photograph', 6, 0.003], ['menu', 5, 0.004], ['mug', 4, 0.04, 1]];
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _a = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1), _e = new THREE.Euler(), rnd = (a, b) => a + Math.random() * (b - a);

export function makeDebris({ scene }) {
  const bits = [], group = new THREE.Group(); group.name = 'wreckage'; group.visible = false; let lo = XC, hi = XW, zA = 0, zB = 0;
  const layer = [];
  for (const [name, n, up, tip] of THINGS) {
    let geo; try { geo = shapeOf(name); } catch { continue; }
    const m = new THREE.InstancedMesh(geo, kitStuff(), n); m.frustumCulled = false; m.receiveShadow = true; m.count = 0; group.add(m); layer.push(m);
    for (let i = 0; i < n; i++) bits.push({ m, i, up, tip, paper: up < 0.013, p: new THREE.Vector3(), v: new THREE.Vector3(), q: new THREE.Quaternion(), w: new THREE.Vector3(), s: 1 });
  }
  const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-0.5, 0, -0.3, 0.45, 0, -0.42, 0.1, 0, 0.6]), 3)); tri.computeVertexNormals();
  const pane = new THREE.MeshStandardMaterial({ color: 0xcfe0e0, roughness: 0.08, metalness: 0, transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false });
  const glass = new THREE.InstancedMesh(tri, pane, 260); glass.frustumCulled = false; glass.count = 0; group.add(glass);
  for (let i = 0; i < 260; i++) bits.push({ m: glass, i, up: 0.004, glass: true, p: new THREE.Vector3(), v: new THREE.Vector3(), q: new THREE.Quaternion(), w: new THREE.Vector3(), s: 0.012 + Math.random() ** 2.4 * 0.11 });
  scene.add(group);

  // the dust: soft specks that hang about you
  const N = 420, at = new Float32Array(N * 3), size = new Float32Array(N); for (let i = 0; i < N; i++) { at[i * 3] = Math.random(); at[i * 3 + 1] = Math.random(); at[i * 3 + 2] = Math.random(); size[i] = 0.4 + Math.random() ** 5 * 5; }
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(at, 3)); dg.setAttribute('size', new THREE.BufferAttribute(size, 1));
  const U = { t: { value: 0 }, k: { value: 0 }, me: { value: new THREE.Vector3() }, col: { value: new THREE.Color(1, 0.9, 0.75) }, h: { value: 700 } };
  const dust = new THREE.Points(dg, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
    vertexShader: `attribute float size; uniform float t, h; uniform vec3 me; varying float a; void main(){ vec3 b = vec3(2.6, 2.2, 5.0); vec3 p = position * b + vec3(sin(t * 0.13 + position.y * 40.0) * 0.12, -t * 0.012 * size, t * 0.035 + cos(t * 0.17 + position.x * 30.0) * 0.1);
      vec3 o = me - b * 0.5; p = mod(p - o, b) + o; vec4 v = viewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * v; float d = max(-v.z, 0.05); gl_PointSize = clamp(size * 0.0028 * h / d, 1.0, 34.0); a = smoothstep(0.12, 0.7, d) * (1.0 - smoothstep(1.6, 2.5, d)) / (0.6 + size * 0.8); }`,
    fragmentShader: `uniform float k; uniform vec3 col; varying float a; void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(col * k * a * exp(-r * r * 3.5), 1.0); }` }));
  dust.frustumCulled = false; dust.visible = false; dust.userData.keep = true; scene.add(dust);

  // sparks, streaming past where the car's side is on the ground
  const SN = 150, sp = new Float32Array(SN * 6), sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); const sparks = new THREE.LineSegments(sg, new THREE.LineBasicMaterial({ color: new THREE.Color(9, 3.6, 0.9), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false }));
  sparks.frustumCulled = false; sparks.visible = false; sparks.userData.keep = true; scene.add(sparks); const S = Array.from({ length: SN }, () => ({ p: new THREE.Vector3(0, -99, 0), v: new THREE.Vector3(), life: 0 }));
  // and earth and stones, coming in where the windows were
  const EN = 130, stones = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ color: 0x3a2c1e, roughness: 1 }), EN), EM = new THREE.Matrix4(), EQ = new THREE.Quaternion(), EE = new THREE.Euler(), ES = new THREE.Vector3();
  stones.frustumCulled = false; stones.visible = false; stones.userData.keep = true; scene.add(stones); const E = Array.from({ length: EN }, () => ({ p: new THREE.Vector3(0, -99, 0), v: new THREE.Vector3(), life: 0, r: 0.01 }));
  // the ground itself, tearing past the broken windows underneath you
  const road = document.createElement('canvas'); road.width = 1024; road.height = 512; { const c = road.getContext('2d'); c.fillStyle = '#251b12'; c.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 3400; i++) { const x = Math.random() * 1024, y = Math.random() * 512, l = 20 + Math.random() ** 2 * 260, w = 0.8 + Math.random() ** 3 * 7, k = Math.random(), a = 0.12 + Math.random() * 0.5; c.fillStyle = k < 0.4 ? `rgba(14,10,7,${a})` : k < 0.7 ? `rgba(92,68,44,${a})` : k < 0.85 ? `rgba(150,138,120,${a * 0.8})` : `rgba(58,72,34,${a})`; for (const o of [0, -1024]) { c.beginPath(); c.ellipse(x + o + l / 2, y, l / 2, w / 2, 0, 0, 7); c.fill(); } } }
  const roadT = new THREE.CanvasTexture(road); roadT.colorSpace = THREE.SRGBColorSpace; roadT.wrapS = roadT.wrapT = THREE.RepeatWrapping; roadT.anisotropy = 8; const ground = new THREE.Mesh(new THREE.PlaneGeometry(26, 4.4).rotateY(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: roadT, roughness: 1, emissive: 0xffffff, emissiveMap: roadT, emissiveIntensity: 0 }));
  roadT.repeat.set(26 / 5, 2.2); ground.visible = false; ground.userData.keep = true; ground.frustumCulled = false; scene.add(ground);
  const thrown = [];
  const flat = (b, r = Math.random() * 6.28) => { b.flat = new THREE.Quaternion().setFromEuler(_e.set(b.tip ? Math.PI / 2 : b.glass ? rnd(-0.05, 0.05) : 0, r, 0, 'YXZ')); };
  // how something you were holding lies when it lies flat: on its broadest side
  function lay(b) {
    const o = b.o, p = o.position.clone(), q = o.quaternion.clone(); o.position.set(0, 0, 0); o.quaternion.identity(); o.updateMatrixWorld(true);
    const B = new THREE.Box3().setFromObject(o), d = B.getSize(new THREE.Vector3()), c = B.getCenter(new THREE.Vector3()), r = Math.random() * 6.28; o.position.copy(p); o.quaternion.copy(q); b.flat = new THREE.Quaternion();
    if (d.y <= d.x && d.y <= d.z) { b.flat.setFromEuler(_e.set(0, r, 0, 'YXZ')); b.up = d.y / 2 - c.y; } else if (d.z <= d.x) { b.flat.setFromEuler(_e.set(-Math.PI / 2, r, 0, 'YXZ')); b.up = d.z / 2 - c.z; } else { b.flat.setFromEuler(_e.set(0, r, Math.PI / 2, 'YXZ')); b.up = d.x / 2 - c.x; }
    b.up = Math.max(0.003, b.up);
  }
  function put(b) { b.m.setMatrixAt(b.i, _m.compose(b.p, b.q, _s.setScalar(b.s))); }
  const each = (f) => { for (const b of bits) f(b); for (const b of thrown) f(b); };
  return {
    group, dust: U, parts: [group, dust, sparks, stones, ground],
    // whose car it is
    where(K, room) { group.visible = true; lo = XC; hi = XW; zA = carFront(K) - 0.7; zB = carFront(K) - LEN + 0.7; if (room) { lo = -1.26; zA = 2.5; zB = -2.5; } },
    // near: how close under the window the ground is, 0 to 1; light: daylight on it
    earth(dt, near, z, speed, light) { ground.visible = near > 0; if (!near) return; ground.position.set(1.62 + (1 - near) * 1.4 + 0.03 * Math.sin(z + performance.now() * 0.021), 1.1, z); roadT.offset.x = (roadT.offset.x + speed * dt / 5) % 1; roadT.offset.y = 0.02 * Math.sin(performance.now() * 0.0031); ground.material.emissiveIntensity = 0.02 + 0.5 * light; },
    spark(dt, on, z, speed) {
      sparks.visible = on; if (!on) { stones.visible = false; return; } const burst = Math.random() < 0.35 ? 1 : 0.3;
      S.forEach((q, i) => { if ((q.life -= dt) <= 0 && Math.random() < burst) { q.life = rnd(0.12, 0.5); q.p.set(rnd(1.28, 1.5), rnd(0.3, 2.1), z + rnd(0.6, 5)); q.v.set(rnd(-5, -0.4), rnd(-1.6, 1.6), -speed * rnd(0.5, 1.1)); }
        q.v.x += 7 * dt; q.p.addScaledVector(q.v, dt); const o = i * 6, l = q.life > 0 ? 0.017 : 0; sp[o] = q.p.x; sp[o + 1] = q.p.y; sp[o + 2] = q.p.z; sp[o + 3] = q.p.x - q.v.x * l; sp[o + 4] = q.p.y - q.v.y * l; sp[o + 5] = q.p.z - q.v.z * l; }); sg.attributes.position.needsUpdate = true;
      stones.visible = true; E.forEach((q, i) => { if ((q.life -= dt) <= 0) { q.life = rnd(0.15, 0.7); q.r = 0.004 + Math.random() ** 3 * 0.018; q.p.set(1.42, rnd(0.8, 2.0), z + rnd(-0.5, 4.5)); q.v.set(rnd(-7, -1.5), rnd(-1.5, 1.5), -speed * rnd(0.3, 0.8)); }
        q.v.x += 9 * dt; q.p.addScaledVector(q.v, dt); if (q.p.x > 1.45) q.life = 0; stones.setMatrixAt(i, EM.compose(q.p, EQ.setFromEuler(EE.set(q.life * 9, i, q.life * 6)), ES.set(q.r * (0.7 + (i % 5) * 0.15), q.r * 0.6, q.r * (1 + (i % 3) * 0.4)))); }); stones.instanceMatrix.needsUpdate = true;
    }, dusty(k) { U.k.value = k; dust.visible = k > 0.001; },
    // let it all go, round about z. win: the windows that have just broken, [x, y, z] of each one's middle, and how long it is
    burst(z, own, win) {
      for (const m of layer) m.count = m.instanceMatrix.count; glass.count = 260; let n = 0;
      for (const b of bits) {
        if (b.glass) { const w = win.length ? win[n++ % win.length] : [XW, 1.3, z, 1]; b.p.set(w[0] - Math.sign(w[0] + 0.475) * 0.05, w[1] + rnd(-0.45, 0.45), w[2] + rnd(-0.5, 0.5) * w[3]); b.v.set(-Math.sign(w[0] + 0.475) * rnd(0.5, 5), rnd(-1, 2.5), rnd(0, 5)); }
        else { b.p.set(rnd(lo + 0.2, hi - 0.2), rnd(0.5, 1.3), clamp(z + rnd(-5.5, 5), zB, zA)); b.v.set(rnd(-2, 2), rnd(0.5, 3.2), rnd(2, 7)); }
        b.q.setFromEuler(_e.set(rnd(0, 6), rnd(0, 6), rnd(0, 6))); b.w.set(rnd(-9, 9), rnd(-9, 9), rnd(-9, 9)); flat(b); put(b);
      }
      for (const m of [...layer, glass]) m.instanceMatrix.needsUpdate = true;
      for (const o of own) { const b = { o, up: 0.03, p: o.position, v: new THREE.Vector3(rnd(-0.8, 0.8), rnd(0.8, 1.8), rnd(2, 4)), q: o.quaternion, w: new THREE.Vector3(rnd(-5, 5), rnd(-3, 3), rnd(-5, 5)), s: 1 }; flat(b); thrown.push(b); }
    },
    // what you were holding goes first, as the brake comes on
    drop(own, from) { this.burstOwn(own, from); },
    burstOwn(own, from) { for (const o of own) { const b = { o, up: 0.03, p: o.position, v: new THREE.Vector3(rnd(-0.4, 0.4), rnd(0.3, 0.9), rnd(1.2, 2.2)), q: o.quaternion, w: new THREE.Vector3(rnd(-4, 4), rnd(-2, 2), rnd(-4, 4)), s: 1 }; lay(b);
      // (facing the back, it would go straight through your own head: so it's knocked away from you, and to one side)
      if (from) { const f = new THREE.Vector3(0, 0, -1).applyQuaternion(from.q); if (f.z < 0.35 || f.y < -0.6) { f.y = 0; f.normalize(); const r = new THREE.Vector3(1, 0, 0).applyQuaternion(from.q), side = _a.copy(b.p).sub(from.p).dot(r) < -0.02 ? -1 : 1; b.v.set(0, rnd(0.5, 0.9), 0).addScaledVector(f, 1.5).addScaledVector(r, side * rnd(0.7, 1)); } }
      thrown.push(b); } },
    step(dt, g, onlyOwn) {
      const f = (b) => {
        const air = b.paper ? 2.2 : 0.15; b.v.addScaledVector(g, dt * (b.paper ? 0.55 : 1)).multiplyScalar(Math.max(0, 1 - air * dt)); b.p.addScaledVector(b.v, dt);
        const w = b.w.length(); if (w > 0.01) b.q.premultiply(_q.setFromAxisAngle(_a.copy(b.w).multiplyScalar(1 / w), w * dt));
        const top = vaultY(b.p.x) - 0.04; let hit = false;
        if (b.p.x < lo + 0.05) { b.p.x = lo + 0.05; b.v.x = Math.abs(b.v.x) * 0.3; hit = true; } if (b.p.x > hi - 0.05) { b.p.x = hi - 0.05; b.v.x = -Math.abs(b.v.x) * 0.3; hit = true; }
        if (b.p.z < zB) { b.p.z = zB; b.v.z = Math.abs(b.v.z) * 0.3; hit = true; } if (b.p.z > zA) { b.p.z = zA; b.v.z = -Math.abs(b.v.z) * 0.3; hit = true; } if (b.p.y > top) { b.p.y = top; b.v.y = -Math.abs(b.v.y) * 0.3; hit = true; }
        if (b.p.y < b.up) { b.p.y = b.up; b.v.y = Math.abs(b.v.y) * 0.25; if (b.v.y < 0.4) b.v.y = 0; if (g.y < -5) { b.v.x *= Math.exp(-7 * dt); b.v.z *= Math.exp(-7 * dt); b.w.multiplyScalar(Math.exp(-9 * dt)); if (b.v.lengthSq() < 0.5) b.q.slerp(b.flat, 1 - Math.exp(-8 * dt)); } hit = true; }
        if (hit) b.w.multiplyScalar(0.9); if (b.m) put(b);
      };
      if (onlyOwn) { for (const b of thrown) f(b); return; } each(f); for (const m of [...layer, glass]) m.instanceMatrix.needsUpdate = true;
    },
    // where it has all come to rest: quickly, in the dark. taken(p): is there furniture there?
    settle(g, taken) {
      for (let i = 0; i < 70; i++) this.step(0.045, g);
      each((b) => { b.v.set(0, 0, 0); b.w.set(0, 0, 0); b.p.y = b.up; b.q.copy(b.flat); if (taken(b.p)) { if (b.o) { b.p.x = clamp(b.p.x, lo + 0.3, hi - 0.3); } else b.s = 0; } if (b.m) put(b); }); for (const m of [...layer, glass]) m.instanceMatrix.needsUpdate = true;
    },
    hide() { group.visible = dust.visible = sparks.visible = stones.visible = ground.visible = false; for (const b of thrown) b.o.visible = false; },
  };
}
