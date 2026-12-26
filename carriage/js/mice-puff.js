// Carriage, the mice: what comes out with you when you pop out: dust, or feathers, or pages, or water, whatever you came out of.
// makePuff is called once, by mice.js, with the scene and Y (where you've got to; Y.puff is how long ago it was).
// puff(p, what, dir): out it comes, at p, that way (mice-in-out.js). settle(dt): each frame, till it's all come down.
import * as THREE from '../vendor/three.module.js';
import { clamp } from './util.js';
import { still } from './pieces.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const SPRAY = { dust: 0xd8c8a8, computer: 0x5dff8a, bed: 0xffffff, cabinet: 0xf0c869, toilet: 0x9fdcf0, sauna: 0xf2f2f2, locker: 0xe8e2d4, books: 0xf2e6c8,
  tv: 0x8fc8ff, fire: 0xff8a2a, piano: 0xfff2d8, oven: 0xffa04a, sofa: 0xffffff, basin: 0xa8e2f4, shower: 0xa8e2f4, washer: 0xdff2ff, trunk: 0xe2a0a8 },
  FLAT = new Set(['bed', 'books', 'sofa', 'trunk', 'piano', 'locker']);

export function makePuff(scene, Y) {
  const bits = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: 0.8, emissiveIntensity: 0.5 }), 46), fly = [];
  bits.frustumCulled = false;
  bits.visible = false;
  scene.add(still(bits));
  const one = new THREE.Object3D();
  function puff(p, what, dir) {
    bits.material.color.setHex(SPRAY[what] || SPRAY.dust);
    bits.material.emissive.setHex(['computer', 'fire', 'tv', 'oven'].includes(what) ? SPRAY[what] : 0);
    const flat = FLAT.has(what), d = dir.normalize();
    fly.length = 0;
    for (let i = 0; i < 46; i++) {
      const v = 0.6 + Math.random() * 2;
      fly.push({ p: p.clone(), v: V3(d.x * v + Math.random() - 0.5, d.y * v + Math.random() * 1.6, d.z * v + Math.random() - 0.5), r: Math.random() * 6,
        w: (Math.random() - 0.5) * 14, s: flat
        ? [0.02 + Math.random() * 0.05, 0.002, 0.03 + Math.random() * 0.04] : [1, 1, 1].map(() => 0.006 + Math.random() * 0.012), drag: flat ? 2.6 : 0.8 });
    }
    bits.visible = true;
    Y.puff = 0;
  }
  function settle(dt) {
    if (!bits.visible) return; Y.puff += dt; if (Y.puff > 5) { bits.visible = false; return; }
    fly.forEach((q, i) => {
      q.v.y -= 5 * dt;
      q.v.multiplyScalar(Math.exp(-q.drag * dt));
      q.p.addScaledVector(q.v, dt);
      if (q.p.y < 0.012) { q.p.y = 0.012; q.v.set(0, 0, 0); q.w = 0; q.r *= Math.exp(-8 * dt); }
      q.r += q.w * dt;
      one.position.copy(q.p);
      one.rotation.set(q.r, q.r * 0.7 + i, 0);
      const k = clamp((5 - Y.puff) / 1.2, 0, 1);
      one.scale.set(q.s[0] * k + 1e-5, q.s[1], q.s[2] * k + 1e-5);
      one.updateMatrix();
      bits.setMatrixAt(i, one.matrix);
    });
    bits.instanceMatrix.needsUpdate = true;
  }
  return { puff, settle };
}
