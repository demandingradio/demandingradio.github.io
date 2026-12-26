// Carriage: which of the people aboard might be in the picture just now, so that a body nobody can see needn't be moved every frame (cast-person.js
// and june.js ask). Generous on purpose: a wider view than yours, and somebody whose shadow might fall where you're looking counts as well.
import * as THREE from '../vendor/three.module.js';

const EDGE = 0.12, ROUND = 1.35 + 0.6;         // how much wider than your view (radians, each side); the ball round a body, with room to spare
const V3 = () => new THREE.Vector3();

// ctx: { scene, train, cam }
export function makeView({ scene, train, cam }) {
  const X = V3(), Y = V3(), Z = V3(), eye = V3(), mid = V3(), far = V3(), way = V3(), lamp = V3(), edges = [V3(), V3(), V3(), V3(), V3()], casting = [];
  let lights = null, all = false;

  // once a frame, when the camera's where it will be: the four sides of the view, and behind you; and the lights that throw shadows
  function look() {
    all = train.peep.size > 0; if (all) return;                   // (looking in at the toy train's windows (toy.js), you could see anybody)
    cam.matrixWorld.extractBasis(X, Y, Z); eye.setFromMatrixPosition(cam.matrixWorld);
    const half = cam.fov * Math.PI / 360, up = half + EDGE, across = Math.atan(Math.tan(half) * cam.aspect) + EDGE, side = (v, axis, a, s) => {
      v.copy(axis).multiplyScalar(s * Math.cos(a)).addScaledVector(Z, Math.sin(a));
    };
    side(edges[0], X, across, 1); side(edges[1], X, across, -1); side(edges[2], Y, up, 1); side(edges[3], Y, up, -1); edges[4].copy(Z);
    if (!lights) { lights = []; scene.traverse((o) => { if (o.isDirectionalLight || o.isPointLight || o.isSpotLight) lights.push(o); }); }
    casting.length = 0; for (const l of lights) if (l.castShadow && l.visible && l.intensity > 0.001) casting.push(l);
  }
  // is all of it, from a to b and `ROUND` thick, past one edge of the view?
  function outside(a, b) {
    for (const n of edges) {
      const e = n.dot(eye); if (n.dot(a) - e > ROUND && n.dot(b) - e > ROUND) return true;
    }
    return false;
  }
  // might any of them be in the picture? body: their group
  function sees(body) {
    if (all) return true;
    mid.set(0, 0.9, 0).applyQuaternion(body.quaternion).add(body.position); if (!outside(mid, mid)) return true;
    for (const l of casting) {
      l.getWorldPosition(lamp);
      if (!l.isDirectionalLight) { if (lamp.distanceTo(mid) < l.shadow.camera.far + ROUND) return true; continue; }
      // the sun: their shadow lies between them and wherever its light meets the floor or a wall
      l.target.getWorldPosition(way).sub(lamp).normalize(); let t = 12;
      if (way.y < -0.001) t = Math.min(t, (mid.y + 1) / -way.y);
      if (Math.abs(way.x) > 0.001) t = Math.min(t, 5 / Math.abs(way.x));
      if (!outside(mid, far.copy(mid).addScaledVector(way, t))) return true;
    }
    return false;
  }
  return { look, sees };
}
