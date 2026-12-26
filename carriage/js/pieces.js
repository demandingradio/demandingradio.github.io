// Carriage: sticks small pieces together. Every mesh costs the processor much the same to draw, however small it is, so
// pieces of the same stuff that never move against each other are made into one. Nothing looks any different. For what's worn,
// carried or moves (merge.js does the same for a whole car or room).
import * as THREE from '../vendor/three.module.js';

const v = new THREE.Vector3(), nm = new THREE.Matrix3();

// one shape out of several. pieces: [[shape, where it goes (a Matrix4)], …]. uv: keep where a picture would go on it
export function mergeShapes(pieces, uv = false) {
  let corners = 0, count = 0;
  for (const [g] of pieces) { corners += g.attributes.position.count; count += g.index ? g.index.count : g.attributes.position.count; }
  const P = new Float32Array(corners * 3), N = new Float32Array(corners * 3), U = uv ? new Float32Array(corners * 2) : null, I = new Uint32Array(count);
  let at = 0, k = 0;
  for (const [g, m] of pieces) {
    const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, size = g.index ? g.index.count : p.count;
    nm.getNormalMatrix(m);
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(m).toArray(P, (at + i) * 3);
      v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize().toArray(N, (at + i) * 3);
      if (U) { U[(at + i) * 2] = u.getX(i); U[(at + i) * 2 + 1] = u.getY(i); }
    }
    const corner = (i) => at + (g.index ? g.index.getX(i) : i), flip = m.determinant() < 0 ? 1 : 0;        // (mirrored: the corners go round the other way)
    for (let i = 0; i < size; i += 3) { I[k++] = corner(i); I[k++] = corner(i + 1 + flip); I[k++] = corner(i + 2 - flip); }
    at += p.count;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(P, 3)); out.setAttribute('normal', new THREE.BufferAttribute(N, 3));
  if (U) out.setAttribute('uv', new THREE.BufferAttribute(U, 2));
  out.setIndex(new THREE.BufferAttribute(corners < 65536 ? new Uint16Array(I) : I, 1)); return out;
}

// it never moves against what it's hung on, so its own place needn't be worked out again each frame
export function still(o) { o.updateMatrix(); o.matrixAutoUpdate = false; return o; }

// the plain-coloured meshes in a group, made into one for each material. (What you can see through is left alone: the
// order it's drawn in shows.) Nothing in the group may move by itself afterwards
export function joinPieces(group) {
  group.updateMatrixWorld(true);
  const back = group.matrixWorld.clone().invert(), piles = new Map();
  group.traverse((o) => {
    if (!o.isMesh) return;
    const key = o.material.transparent ? o.uuid : `${o.material.uuid}|${o.castShadow}|${o.receiveShadow}`;
    if (!piles.has(key)) piles.set(key, []);
    piles.get(key).push(o);
  });
  for (const pile of piles.values()) {
    if (pile.length < 2) { still(pile[0]); continue; }
    const g = mergeShapes(pile.map((o) => [o.geometry, back.clone().multiply(o.matrixWorld)]));
    g.computeBoundingBox(); const middle = g.boundingBox.getCenter(new THREE.Vector3()); g.translate(-middle.x, -middle.y, -middle.z);
    const m = new THREE.Mesh(g, pile[0].material); m.position.copy(middle); m.castShadow = pile[0].castShadow; m.receiveShadow = pile[0].receiveShadow;
    for (const o of pile) o.removeFromParent();
    group.add(still(m));
  }
  for (const o of [...group.children]) if (!o.isMesh && !o.children.length) o.removeFromParent();
  return group;
}
