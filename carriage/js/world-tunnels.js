// Carriage: the tunnels outside: now and then the line runs into one (world-line.js says where). There are two, moved to
// wherever the next two are, and two lamps that ride along the wall beside you.
// makeTunnels() is called once by world.js with the group to add to. It gives back:
//   tunnel, tunnel2, lampGlow   for world.js, which must neither mirror them nor hold them still
//   update(state, opts, begun)  each frame: moves them for state.travel and opts.pz (where you are in the train), and gives back
//                               how deep in a tunnel you are, 0 to 1 (in state.inTunnel too). begun: the first picture is done
import * as THREE from '../vendor/three.module.js';
import { LEG, TUNNELS, TUNNEL_LEN } from './world-line.js';

const PERIOD = LEG;

export function makeTunnels(world) {
  const tunnelLen = TUNNEL_LEN, TC = new THREE.Vector2(0.6, 0.6), TR = 4.6, HC = -9, HR = 24;
  const tunnelGeo = new THREE.CylinderGeometry(TR, TR, tunnelLen, 32, 20, true); tunnelGeo.rotateX(Math.PI / 2);
  const rock = new THREE.MeshStandardMaterial({ color: 0x2c2925, roughness: 1, side: THREE.BackSide }); rock.userData.noSnow = true;
  const tunnel = new THREE.Group(); tunnel.position.z = 99999; world.add(tunnel);
  const tube = new THREE.Mesh(tunnelGeo, rock); tube.position.set(TC.x, TC.y, tunnelLen / 2); tube.frustumCulled = false; tunnel.add(tube);
  const hillGeo = new THREE.CylinderGeometry(HR, HR, tunnelLen, 40, 1, true); hillGeo.rotateX(Math.PI / 2);
  const hill = new THREE.Mesh(hillGeo, new THREE.MeshStandardMaterial({ color: 0x2b3a1c, roughness: 1 }));
  hill.position.set(TC.x, HC, tunnelLen / 2); tunnel.add(hill);
  const ps = new THREE.Shape(); ps.absarc(0, HC - TC.y, HR, 0, Math.PI * 2, false);
  const hole = new THREE.Path(); hole.absarc(0, 0, TR, 0, Math.PI * 2, true); ps.holes.push(hole);
  const portalMat = new THREE.MeshStandardMaterial({ color: 0x5a554c, roughness: 0.95, side: THREE.DoubleSide });
  for (const pz of [0, tunnelLen]) { const p = new THREE.Mesh(new THREE.ShapeGeometry(ps, 48), portalMat); p.position.set(TC.x, TC.y, pz); tunnel.add(p); }
  const tunnelLights = new THREE.InstancedMesh(new THREE.SphereGeometry(0.1, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(6, 4.5, 2.2) }), 38);
  for (let i = 0; i < 38; i++) tunnelLights.setMatrixAt(i, new THREE.Matrix4().makeTranslation(TC.x + TR - 0.3, TC.y + 1.6, 10 + i * 10));
  tunnelLights.frustumCulled = false; tunnel.add(tunnelLights);
  // a second one, for the next along: the train's tail can still be in one when the next is in sight
  const tunnel2 = tunnel.clone(); world.add(tunnel2);
  // two real lights ride on the lamps either side of the carriage, so pools of light sweep along the wall
  const lampGlow = [0, 1].map(() => { const l = new THREE.PointLight(0xffb060, 0, 14, 2); l.layers.enableAll(); world.add(l); return l; });

  function update(state, opts, begun) {
    let near = 1e9, next = 1e9, inside = 0;
    for (const s0 of TUNNELS) {
      let d = ((s0 - state.travel) % PERIOD + PERIOD) % PERIOD;   // distance ahead to the mouth
      if (d > PERIOD - tunnelLen - 120) d -= PERIOD;              // we're inside, or its tail still is
      if (d < near) { next = near; near = d; } else if (d < next) next = d;
    }
    // (where you are in the train matters: the train is longer than a tunnel)
    const meZ = opts.pz || 0, nearMe = near - meZ;
    // (not drawn when there's none about, but the first picture has them too: see show() in world.js)
    tunnel.visible = near < 3000 || !begun; tunnel2.visible = next < 3000 || !begun;
    tunnel2.position.z = next < 3000 ? next : 99999;
    if (near < 3000) {
      tunnel.position.z = near;
      inside = THREE.MathUtils.clamp(-nearMe / 8, 0, 1) * THREE.MathUtils.clamp((nearMe + tunnelLen) / 8, 0, 1);
    } else tunnel.position.z = 99999;
    state.inTunnel = inside;
    if (nearMe < 20 && nearMe > -tunnelLen - 20) {
      const k = (-nearMe - 10) / 10, i0 = Math.floor(k);   // lamps sit at near + 10 + 10i
      for (let j = 0; j < 2; j++) { const i = i0 + j, ok = i >= 0 && i < 38, z = near + 10 + 10 * i;
        lampGlow[j].position.set(TC.x + TR - 0.6, TC.y + 1.5, z); lampGlow[j].intensity = ok ? 40 * Math.max(0, 1 - Math.abs(z - meZ) / 12) : 0; }
    } else for (const l of lampGlow) l.intensity = 0;
    return inside;
  }
  return { tunnel, tunnel2, lampGlow, update };
}
