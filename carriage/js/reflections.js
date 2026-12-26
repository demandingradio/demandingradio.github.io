// Carriage: the interior's reflections. A rough model of the compartment, boxes and squares of light, coloured as the
// real one is lit just now, is drawn into the map that everything shiny in the train reflects.
import * as THREE from '../vendor/three.module.js';
import { WINDOWS, SILL, WTOP } from './room.js';
import { L_OUT } from './layers.js';

export function makeReflections(renderer, scene, room) {
  const pmrem = new THREE.PMREMGenerator(renderer), envScene = new THREE.Scene(), envMats = {}, own = new Set(); let rt = null, madeAt = -99, madeFor = null;
  function buildEnvRoom() {
    const mk = (k, c) => (envMats[k] = new THREE.MeshBasicMaterial({ color: c, side: THREE.BackSide }));
    const b = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.4, 5.2), [mk('wallR', 0x40200c), mk('wallL', 0x40200c),
      mk('ceil', 0xd9cdb0), mk('floor', 0x401010), mk('end1', 0x40200c), mk('end2', 0x40200c)]);
    b.position.y = 1.2; envScene.add(b);
    for (const w of WINDOWS) {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(w.z1 - w.z0, WTOP - SILL), mk('win' + w.z0, 0xffffff));
      p.material.side = THREE.DoubleSide; p.rotation.y = -Math.PI / 2; p.position.set(1.28, (SILL + WTOP) / 2, (w.z0 + w.z1) / 2);
      envScene.add(p);
    }
    for (const z of [-0.4, 1.6]) {
      const d = new THREE.Mesh(new THREE.CircleGeometry(0.16, 16), mk('dome' + z, 0xffffff)); d.material.side = THREE.DoubleSide;
      d.rotation.x = Math.PI / 2; d.position.set(0, 2.35, z); envScene.add(d);
    }
    const lp = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), mk('lamp', 0xffffff)); lp.material.side = THREE.FrontSide;
    lp.position.set(1.17, 1.02, 0.02); envScene.add(lp);
  }
  buildEnvRoom();
  // materials that ask for a stronger or weaker reflection need the map set on themselves
  scene.traverse((o) => {
    const m = o.isMesh && o.material;
    if (m && m.envMapIntensity !== undefined && m.envMapIntensity !== 1 && !o.layers.isEnabled(L_OUT)) own.add(m);
  });

  // day: 0 to 1; sky: the colour at the windows; tunnel: 0 to 1
  function refresh(day, sky, tunnel) {
    const L = room.lights, lampK = L.lamp ? 1 : 0, ceilK = L.ceiling ? 1 : 0;
    const bounce = 0.04 + day * 0.35 * (1 - tunnel) + ceilK * 0.12 + lampK * 0.05;
    const wall = new THREE.Color(0.30, 0.15, 0.07).multiplyScalar(bounce);
    for (const k of ['wallR', 'wallL', 'end1', 'end2']) envMats[k].color.copy(wall);
    envMats.ceil.color.setRGB(0.8, 0.74, 0.6).multiplyScalar(bounce);
    envMats.floor.color.setRGB(0.25, 0.05, 0.05).multiplyScalar(bounce);
    for (const w of WINDOWS) envMats['win' + w.z0].color.copy(sky).multiplyScalar(1.6 * (1 - tunnel) + 0.02);
    for (const z of [-0.4, 1.6]) envMats['dome' + z].color.setRGB(3, 2.4, 1.6).multiplyScalar(ceilK);
    envMats.lamp.color.setRGB(3, 2, 1).multiplyScalar(lampK);
    const next = pmrem.fromScene(envScene, 0.03); scene.environment = next.texture;
    for (const mat of own) mat.envMap = next.texture;
    if (rt) rt.dispose(); rt = next;
  }
  // every couple of seconds, and at once when a light is switched or a tunnel begins or ends
  function keepUp(t, day, sky, tunnel) {
    const lit = (room.lights.lamp ? 1 : 0) + (room.lights.ceiling ? 2 : 0) + (tunnel > 0.5 ? 4 : 0);
    if (t - madeAt > 2 || lit !== madeFor) { madeAt = t; madeFor = lit; refresh(day, sky(), tunnel); }
  }
  return { refresh, keepUp };
}
