// Carriage: the track. The next line over (stones, sleepers, two rails), our own beneath the train, and the train's outer side,
// seen when you lean to the glass. None of it moves: the stones slide in their shader.
// layTrack() is called once by world.js, with the group to add to, the ground's photographs, and world.js's notes on what's drawn
// (drawn: these are marked as track, which shows even deep in a tunnel). It gives back:
//   skin, own       the train's side, and the parts of our own track: these aren't mirrored for the other side of the train
//   bSlide, bBlur   two uniforms to be set each frame: how far the stones have slid, and how far to smear them for our speed
import * as THREE from '../vendor/three.module.js';
import { CX, TRAIN_Z0, TRAIN_Z1 } from './train-measure.js';

export function layTrack(world, GR, drawn) {
  // ---- the next track over: ballast smeared by speed, two rails ----
  // crushed stone (photo), with the sleepers across it, smeared along the track by speed
  const bMap = GR.tex.ballast.clone(); bMap.needsUpdate = true; bMap.wrapS = bMap.wrapT = THREE.RepeatWrapping;
  const bLen = 2400; bMap.repeat.set(3.4 / 1.6, bLen / 1.6);
  const ballastMat = new THREE.MeshStandardMaterial({ map: bMap, roughness: 0.95, color: 0x9a948c });
  ballastMat.userData.matte = 0.3; Object.assign(ballastMat.userData, { ground: 'ballast', wets: 0.35, snowMax: 0.85 });
  const bBlur = { value: 0 }, bSlide = { value: 0 };
  ballastMat.onBeforeCompile = (sh) => {
    sh.uniforms.bBlur = bBlur; sh.uniforms.bSlide = bSlide;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float bBlur, bSlide;')
      .replace('#include <map_fragment>', `
        vec2 buv = vMapUv + vec2(0.0, bSlide);
        vec2 gx = dFdx(buv), gy = dFdy(buv); gx.y += bBlur * (gx.y >= 0.0 ? 1.0 : -1.0);
        vec4 sampledDiffuseColor = textureGrad(map, buv, gx, gy);
        // sleepers every 0.65 m, averaged over the smear
        float sv = buv.y * 1.6 / 0.65; float sw = max(bBlur * 1.6 / 0.65, fwidth(sv));
        float sleeperK = sw >= 1.0 ? 0.35 : mix(step(fract(sv), 0.35), 0.35, smoothstep(0.2, 1.0, sw));
        sampledDiffuseColor.rgb = mix(sampledDiffuseColor.rgb, vec3(0.32, 0.3, 0.28), sleeperK * 0.8 * step(abs(vMapUv.x * 1.6 - 1.7), 1.3));
        diffuseColor *= sampledDiffuseColor;`);
  };
  const ballast = new THREE.Mesh(new THREE.PlaneGeometry(3.4, bLen), ballastMat);
  ballast.rotation.x = -Math.PI / 2; ballast.position.set(4.6, -1.42, 0); world.add(ballast); drawn.set(ballast, { track: true });
  for (const rx of [4.6 - 0.72, 4.6 + 0.72]) {
    const r = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.15, bLen), (() => {
      const m = new THREE.MeshStandardMaterial({ color: 0x6a6460, metalness: 0.9, roughness: 0.35 }); m.userData.noSnow = true; return m;
    })());
    r.position.set(rx, -1.34, 0); world.add(r); drawn.set(r, { track: true });
    const top = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.005, bLen), (() => {
      const m = new THREE.MeshStandardMaterial({ color: 0xcfd0d2, metalness: 1, roughness: 0.15 }); m.userData.noSnow = true; return m;
    })());
    top.position.set(rx, -1.262, 0); world.add(top); drawn.set(top, { track: true });
  }
  // our own train's outer side and the bogie skirt, seen when you lean to the glass (the whole train's length)
  const skin = new THREE.Mesh(new THREE.BoxGeometry(0.02, 1.2, TRAIN_Z1 - TRAIN_Z0),
    new THREE.MeshStandardMaterial({ color: 0x1d2a3a, metalness: 0.6, roughness: 0.35 }));
  skin.position.set(1.5, -0.25, (TRAIN_Z0 + TRAIN_Z1) / 2); world.add(skin); skin.material.userData.noSnow = true;
  // and the track under the train itself, seen from the window at the very back
  const own = [];
  { const b = new THREE.Mesh(ballast.geometry, ballastMat); b.rotation.x = -Math.PI / 2; b.position.set(CX, -1.42, 0); world.add(b); own.push(b);
    for (const rx of [CX - 0.72, CX + 0.72]) { const r = world.children.find((o) => o.position.x === 4.6 - 0.72 && o.position.y === -1.34);
      const t = world.children.find((o) => o.position.x === 4.6 - 0.72 && o.position.y === -1.262);
      const r2 = new THREE.Mesh(r.geometry, r.material); r2.position.set(rx, -1.34, 0); world.add(r2); own.push(r2);
      const t2 = new THREE.Mesh(t.geometry, t.material); t2.position.set(rx, -1.262, 0); world.add(t2); own.push(t2); } }
  return { skin, own, bSlide, bBlur };
}
