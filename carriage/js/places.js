// Carriage: every table in the dining car, laid: a knife, a fork and a napkin at each place, all day; and from dusk a candle, lit. (Sixty people
// speak of the silver, the napkins and the candles.) One mesh for each stuff, so it costs four small things to draw. layTables gives back what to
// call each frame with the hour.
import * as THREE from '../vendor/three.module.js';
import { mergeShapes } from './pieces.js';

export function layTables(scene, train) {
  const at = (x, y, z, r = 0) => new THREE.Matrix4().makeRotationY(r).setPosition(x, y, z), box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const steel = [], linen = [], wax = [], flame = [], car = train.cars.find((c) => c.k === 9), Y = 0.7535; const knife = box(0.013, 0.003, 0.19), fork = box(0.01, 0.003, 0.17), head = box(0.021, 0.003, 0.045), napkin = box(0.075, 0.012, 0.15), stick = new THREE.CylinderGeometry(0.009, 0.01, 0.13, 12), dish = new THREE.CylinderGeometry(0.032, 0.036, 0.01, 18), light = new THREE.SphereGeometry(0.007, 10, 8); light.scale(1, 2.1, 1);
  for (const T of car.items.filter((i) => i.type === 'table')) {
    const four = T.x < 0, z = T.z; for (const s of [-1, 1]) for (const dx of four ? [-0.2, 0.2] : [-0.05]) { const x = T.x + dx, pz = z + s * 0.24; steel.push([knife, at(x + s * 0.142, Y, pz)], [fork, at(x - s * 0.142, Y, pz)], [head, at(x - s * 0.142, Y, pz - s * 0.075)]); linen.push([napkin, at(x - s * 0.142, Y - 0.003, pz + s * 0.01)]); }
    const cx = T.x + (four ? 0.14 : -0.13), cz = z + 0.02; steel.push([dish, at(cx, Y + 0.004, cz)]); wax.push([stick, at(cx, Y + 0.072, cz)]); flame.push([light, at(cx, Y + 0.152, cz)]);
  }
  const g = new THREE.Group(); scene.add(g); const one = (list, mat) => { const m = new THREE.Mesh(mergeShapes(list), mat); m.receiveShadow = true; g.add(m); return m; }, std = (color, roughness, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
  one(steel, std(0xd0d2d4, 0.22, 0.95)); one(linen, std(0xf2eee4, 0.95)); const w = one(wax, std(0xf4ead0, 0.6)), glow = new THREE.MeshBasicMaterial({ color: 0xffffff }), f = one(flame, glow); let t = 0;
  return (hour) => { g.visible = train.visible(9); if (!g.visible) return; const lit = hour >= 17.5 || hour < 1; w.visible = true; f.visible = lit; t += 0.09; const k = 1 + 0.12 * Math.sin(t * 1.7) * Math.sin(t * 0.61); glow.color.setRGB(5.2 * k, 2.6 * k, 0.75 * k); };
}

