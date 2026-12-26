// Carriage: joins the parts of a room that never move into a few big pieces, one for each material, so the graphics card is
// asked for tens of things a frame and not hundreds. Whatever moves, changes, comes and goes or is held on to by other code
// must say so before this runs: userData.keep = true on it (or on anything it's inside) leaves it alone.
import * as THREE from '../vendor/three.module.js';

const kept = (o, top) => { for (let p = o; p && p !== top; p = p.parent) if (p.userData.keep) return true; return false; };

// group: whose parts to join (its own place must be where it will stay). opts: split(z): parts joined together share a number
// (so the far end of a car can be left out of a picture); clear: false leaves see-through parts alone (they're drawn back to front)
// Returns { gone: the parts that were joined, taken out of the group; made: the big pieces now there instead }
export function mergeStill(group, { split = () => 0, clear = true } = {}) {
  group.updateMatrixWorld(true);
  const buckets = new Map(), gone = [], made = [], back = new THREE.Matrix4().copy(group.matrixWorld).invert(), m = new THREE.Matrix4();
  group.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || Array.isArray(o.material) || kept(o, group) || (!clear && o.material.transparent)) return;
    if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
    const at = o.geometry.boundingSphere.center.clone().applyMatrix4(o.matrixWorld);
    const key = `${o.material.uuid}|${split(at.z)}|${o.castShadow ? 1 : 0}${o.receiveShadow ? 1 : 0}|${o.renderOrder}`;
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key).push(o);
  });
  const v = new THREE.Vector3(), nm = new THREE.Matrix3();
  for (const list of buckets.values()) {
    let nv = 0, ni = 0;
    for (const o of list) { const g = o.geometry; nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
    const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), U = new Float32Array(nv * 2), I = new Uint32Array(ni);
    let vo = 0, io = 0;
    for (const o of list) {
      const g = o.geometry, pa = g.attributes.position, na = g.attributes.normal, ua = g.attributes.uv;
      m.multiplyMatrices(back, o.matrixWorld); nm.getNormalMatrix(m); const flip = m.determinant() < 0;
      for (let i = 0; i < pa.count; i++) {
        v.fromBufferAttribute(pa, i).applyMatrix4(m); const j = (vo + i) * 3; P[j] = v.x; P[j + 1] = v.y; P[j + 2] = v.z;
        if (na) { v.fromBufferAttribute(na, i).applyMatrix3(nm).normalize(); N[j] = v.x; N[j + 1] = v.y; N[j + 2] = v.z; }
        if (ua) { U[(vo + i) * 2] = ua.getX(i); U[(vo + i) * 2 + 1] = ua.getY(i); }
      }
      const cnt = g.index ? g.index.count : pa.count, ix = (k) => (g.index ? g.index.getX(k) : k);
      for (let k = 0; k < cnt; k += 3) {
        const a = ix(k), b = ix(k + 1), c = ix(k + 2); I[io++] = vo + a; I[io++] = vo + (flip ? c : b); I[io++] = vo + (flip ? b : c);
      }
      vo += pa.count;
    }
    const mg = new THREE.BufferGeometry(), one = list[0];
    mg.setAttribute('position', new THREE.BufferAttribute(P, 3)); mg.setAttribute('normal', new THREE.BufferAttribute(N, 3));
    mg.setAttribute('uv', new THREE.BufferAttribute(U, 2));
    mg.setIndex(new THREE.BufferAttribute(I, 1)); mg.computeBoundingSphere();
    const mm = new THREE.Mesh(mg, one.material); mm.castShadow = one.castShadow; mm.receiveShadow = one.receiveShadow; mm.renderOrder = one.renderOrder;
    made.push(mm); gone.push(...list);
  }
  for (const o of gone) o.removeFromParent();
  for (const o of made) group.add(o);
  return { gone, made };
}
