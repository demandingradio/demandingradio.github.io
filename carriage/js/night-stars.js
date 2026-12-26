// Carriage: the real stars over the train at night, where they'd really be (heavens.js), and the five planets you can
// see without a telescope. The same star list as the telescope's. They're drawn with the world outside (layer 2),
// behind the hills and trees, and the clouds and daylight put them out.
import * as THREE from '../vendor/three.module.js';
import { skyAt, magnitude } from './heavens.js';
import { loadStars, SPARE } from './stars-load.js';

const SEEN = ['mercury', 'venus', 'mars', 'jupiter', 'saturn'], TINT = [[1, 0.9, 0.8], [1, 0.97, 0.88], [1, 0.62, 0.38], [1, 0.93, 0.8], [1, 0.88, 0.66]];
export class NightStars {
  constructor(scene) {
    this.u = { m: { value: new THREE.Matrix3() }, k: { value: 0 }, dpr: { value: 1 }, time: { value: 0 } };
    this.ready = false; this.scene = scene; this.at = -1; this.wait = 10; this.again = 0;
  }
  // (asked every picture. If the list can't be had, it's asked for again after ten seconds, then twice as long each time, up to five minutes)
  async load() {
    if (this.loading || performance.now() < this.again) return; this.loading = true;
    try {
      const { n, pos, mag, ci, at, bright } = await loadStars(), col = new Float32Array((n + SPARE) * 3);
      for (let i = 0; i < n; i++) {
        const bv = Math.min(1.7, Math.max(-0.3, ci[i] / 90 - 0.5));
        col[i * 3] = Math.min(1, 0.78 + bv * 0.3); col[i * 3 + 1] = Math.min(1, 0.92 - Math.abs(bv - 0.4) * 0.12); col[i * 3 + 2] = Math.min(1, 1.08 - bv * 0.36);
      }
      for (let j = 0; j < SPARE; j++) col.set(TINT[j], (n + j) * 3);
      const g = this.g = new THREE.BufferGeometry();
      g.setAttribute('position', at);
      g.setAttribute('color', new THREE.BufferAttribute(col, 3));
      g.setAttribute('mag', bright);
      this.n = n; this.pos = pos; this.mag = mag;
      const mat = new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
        vertexShader: `uniform mat3 m; uniform float k, dpr, time; attribute float mag; attribute vec3 color; varying vec3 vC;
          void main(){ vec3 d = m * position; float f = pow(10.0, -0.24 * (mag - 1.0)), low = smoothstep(-0.01, 0.35, d.y), tw = 1.0 + (0.35 - 0.3 * low) * sin(time * (5.0 + fract(position.x * 91.0) * 6.0) + position.y * 900.0);
            float s = clamp(1.5 + 2.1 * f, 1.5, 6.0); vC = color * k * f * low * tw * 3.8 / max(1.0, s * 0.42); gl_PointSize = s * dpr; gl_Position = projectionMatrix * viewMatrix * vec4(cameraPosition + d * 11000.0, 1.0); if (d.y < 0.0 || k < 0.001) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }`,
        fragmentShader: 'varying vec3 vC; void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(vC * smoothstep(1.0, 0.15, r), 1.0); }' });
      this.points = new THREE.Points(g, mat); this.points.frustumCulled = false; this.points.layers.set(2);
      this.points.renderOrder = 3; this.points.visible = false; this.scene.add(this.points); this.ready = true;
    } catch (e) {
      console.warn('the stars: ' + e.message);
      this.again = performance.now() + this.wait * 1000; this.wait = Math.min(300, this.wait * 2); this.loading = false;
    }
  }
  // d, the moment; h, the horizon there (heavens.js); k, how dark and clear it is; exposure, the camera's
  update(d, h, k, exposure, time, dpr) {
    // (north is ahead, and east on the left, where the sun comes up)
    if (!this.ready) return;
    this.points.visible = k > 0.01;
    if (k <= 0.01) return;
    const u = this.u, e = h.east, n = h.north, z = h.up; u.m.value.set(-e[0], -e[1], -e[2], z[0], z[1], z[2], n[0], n[1], n[2]);
    u.k.value = k / Math.max(0.01, exposure); u.time.value = time; u.dpr.value = dpr;
    if (Math.abs(d - this.at) > 0.01) {
      this.at = d; const s = skyAt(d, null);
      SEEN.forEach((id, j) => { this.pos.set(s[id].v, (this.n + j) * 3); this.mag[this.n + j] = magnitude(id, s[id]); });
      // (only the planets have moved: the graphics card is sent those five, not all the stars again)
      const { position, mag } = this.g.attributes;
      position.clearUpdateRanges(); position.addUpdateRange(this.n * 3, SEEN.length * 3); position.needsUpdate = true;
      mag.clearUpdateRanges(); mag.addUpdateRange(this.n, SEEN.length); mag.needsUpdate = true;
    }
  }
}
