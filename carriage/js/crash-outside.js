// Carriage: the train from outside, after the crash, lying along the line. Its cars are made in
// crash-train.js, each with the real car's own windows; here they're laid down where they fell, with the fire and the smoke. What was in
// the racks is crash-litter.js; the ground round about, and the track, crash-ground.js.
// Also here: finding a stretch of open country near by for it to lie in (never in a tunnel, a wood, a village or the water).
import * as THREE from '../vendor/three.module.js';
import { makeCar } from './crash-train.js';
import { makeLitter } from './crash-litter.js';
import { L_OUT } from './layers.js';
import { CX, KS, LEN, behind, carFront, nextTo } from './train-measure.js';
import { LEG, LINE, TUNNELS, TUNNEL_LEN, GROUND, country, dice, terrainH } from './world-line.js';
import { clamp } from './util.js';

const R = {}, round = (z) => ((z % LINE) + LINE) % LINE;
function clear(w, m = 150) { const s = round(w) % LEG; for (const t of TUNNELS) for (const k of [-LEG, 0, LEG]) if (s + 340.3 + m > t + k && s - 90.9 - m < t + k + TUNNEL_LEN) return false; return true; }
function open(w, pz) {
  if (!clear(w)) return false;
  for (const o of [0, -211]) { country(w + pz + o, R); if (R.woods > 0.5 || R.village > 0.5 || R.sea > 0.3) return false; }
  for (let x = 6; x <= 40; x += 4) for (const o of [0, -211]) for (let z = pz - 60; z <= pz + 60; z += 20) { const y = terrainH(x, w + z + o); if (terrainH.wet > 0.05 || Math.abs(y - GROUND) > (x < 26 ? 1.2 : 4)) return false; }
  return true;
}
// view: how good the sunrise would be from there ({ bad }: 0 is best). The nearest with nothing in front of the sun, or the best of the nearest few
export function nearestOpen(w, pz, view = null) {
  let best = null, tried = 0;
  for (let d = 0; d < LINE / 2; d += 64) for (const q of d ? [w + d, w - d] : [w]) {
    if (!open(q, pz)) continue; if (!view) return { w: round(q) };
    const v = view(q); if (!best || v.bad < best.bad) best = { ...v, w: round(q) }; if (best.bad < 0.3 || ++tried > 400) return best;
  }
  return best || { w };
}

// how car k lies: over: how far it leans (+ towards the window side, away from where you'll stand); x: how far off the line; yaw
export function lie(k, K, REST) {
  const r = dice(k * 977 + 13), hurt = clamp(1.3 - (k - 1) / 20, 0.45, 1), s = k % 2 ? 1 : -1;
  if (k === K) return { over: REST, x: 0.9, yaw: 0.05 };
  if (k === 1) return { over: 1.45, x: 9.5, yaw: 0.5 };
  if (k === 2) return { over: 1.52, x: 6, yaw: -0.55 };
  if (k === behind(K)) return { over: -0.72, x: 0.4, yaw: -0.3 };
  const flat = r() < 0.42 * hurt ;
  return { over: flat ? 1.5 : (0.12 + r() * 0.5) * hurt * (r() < 0.75 ? 1 : -0.8), x: (r() - 0.35) * 4 * hurt + (flat ? 2.2 : 0.8), yaw: s * (0.24 + r() * 0.3) * hurt };
}

export function makeWreck({ scene, train, K, REST, heightAt, seed = 1 }) {
  const root = new THREE.Group(); root.name = 'wreck'; const v = new THREE.Vector3(), cars = [], rr = dice(seed + 99);
  for (const k of [1, ...KS]) {
    const L = lie(k, K, REST), real = train.cars.find((c) => c.k === k), own = { k, lie: L, ...makeCar({ k, wins: real ? real.wins : [], loco: k === 1, own: k === K, near: nextTo(k, K), hurt: clamp(1.3 - (k - 1) / 20, 0.45, 1), seed: seed + k * 37 }) }, g = own.g;
    // turn it, then let it down until it's a little way into the ground
    g.quaternion.setFromEuler(new THREE.Euler(0, L.yaw, -L.over, 'YXZ')); g.position.set(0, 0, 0); g.updateMatrixWorld(true); let lo = 1e9; for (const p of own.low) lo = Math.min(lo, v.set(...p).applyMatrix4(g.matrixWorld).y);
    g.position.set(CX + L.x, GROUND - 0.28 - lo, carFront(k) - LEN / 2); root.add(g); cars.push(own);
  }
  const mid = carFront(K) - LEN / 2, litter = (() => { try { return makeLitter({ root, heightAt, mid, K, cars, rr }); } catch (e) { console.warn('crash:', e); return { clear() {} }; } })();
  // fire, in the car two ahead of yours, and the smoke from it and from the engine. They're soft round specks; the fire dies down in the night
  const F = { t: { value: 0 }, fire: { value: 1 }, h: { value: 700 }, col: { value: new THREE.Color(0.1, 0.1, 0.1) }, thick: { value: 1 } }, plume = (n, at, wide, high, big, flame) => {
    const pos = new Float32Array(n * 3), sd = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) sd[i] = rr(); const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('seed', new THREE.BufferAttribute(sd, 3));
    const m = new THREE.Points(geo, new THREE.ShaderMaterial({ uniforms: F, transparent: true, depthWrite: false, toneMapped: false, blending: flame ? THREE.AdditiveBlending : THREE.NormalBlending,
      vertexShader: `attribute vec3 seed; uniform float t, h, fire; varying float a, life, sd; void main(){ life = fract(seed.x + t * ${flame ? '(0.75 + seed.y * 0.6)' : '(0.028 + seed.y * 0.012)'}); sd = seed.z; float w = 6.2832 * seed.z;
        vec3 p = vec3(cos(w), 0.0, sin(w)) * ${wide.toFixed(1)} * (${flame ? '1.0 - life * 0.75' : '0.4 + life * 2.6'}) * seed.y; p.y = life * ${high.toFixed(1)}${flame ? ' * (0.4 + 0.6 * fire)' : ''}; p.x += ${flame ? 'sin(t * 7.0 + seed.x * 30.0) * 0.22 * life' : 'life * life * 26.0 + sin(t * 0.3 + seed.x * 12.0) * 1.6 * life'}; p.z += ${flame ? '0.0' : 'life * life * 14.0'};
        vec4 v = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * v; gl_PointSize = min(900.0, h * ${big.toFixed(2)} * ${flame ? '(1.0 - life * 0.7)' : '(0.5 + life * 2.2)'} / max(1.0, -v.z)); a = smoothstep(0.0, 0.12, life) * (1.0 - smoothstep(0.55, 1.0, life)); }`,
      fragmentShader: `uniform float fire, thick, t; uniform vec3 col; varying float a, life, sd; void main(){ vec2 q = gl_PointCoord - 0.5; float r = length(q) * 2.0; r += 0.16 * sin(q.x * 13.0 + sd * 40.0) * sin(q.y * 11.0 + sd * 70.0 + t * 0.2); float k = (1.0 - smoothstep(0.15, 1.0, r)) * a;
        gl_FragColor = ${flame ? 'vec4(mix(vec3(5.0, 1.9, 0.35), vec3(1.6, 0.25, 0.03), life) * k * fire * 0.5, 1.0)' : 'vec4(col + vec3(0.32, 0.11, 0.025) * fire * exp(-life * 11.0), k * 0.2 * thick)'}; }` }));
    m.position.copy(at); m.frustumCulled = false; m.renderOrder = flame ? 6 : 5; root.add(m); return m;
  };
  const hot = cars.find((q) => q.k === (KS[KS.indexOf(K) - 2] || 1)), hp = hot.g.position.clone(); hp.x -= 1.4; hp.y = GROUND + 0.9; plume(150, hp, 2.2, 30, 3.2, false); plume(70, hp, 1.9, 4.6, 1.7, true); if (K > 5) { const lp = cars[0].g.position.clone(); lp.y = GROUND + 1; plume(170, lp, 5, 60, 7, false); }
  root.traverse((o) => { o.layers.set(L_OUT); }); root.visible = false; scene.add(root);
  return { root, cars, F, litter, hot: hp, own: cars.find((q) => q.k === K), lit(k, v) { const q = cars.find((o) => o.k === k); if (q) q.lit(v); } };
}
