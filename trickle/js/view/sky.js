// Light. A night runs from the last gold to the first grey, with a big moon in between.
import { THREE, C } from './kit.js';
import { NIGHT } from '../sim/world.js';
const K = { // top, horizon, fog, sun colour, sun strength, ambient sky, ambient ground, ambient strength, height, bearing
  dusk: ['#3d5a86', '#f0a86a', '#c99a7c', '#ffb469', 2.7, '#b4bede', '#7d6a55', 2.1, 0.2, 2.5],
  blue: ['#142a50', '#5a7596', '#466080', '#a9c4ea', 1.4, '#7a9acb', '#46505e', 1.85, 0.5, 1.7],
  moon: ['#0b1a36', '#33506f', '#29425f', '#bdd4f7', 1.75, '#6789bf', '#3a4655', 1.75, 0.85, 0.9],
  dawn: ['#6f8fb8', '#f6c9a4', '#cdb8ae', '#ffd2a0', 2.3, '#b9c6e2', '#7a6a55', 1.6, 0.22, -0.7],
  day: ['#4f8fd0', '#cfe4f2', '#bcd3df', '#fff3da', 3.2, '#c4dcf5', '#8a8468', 1.7, 0.9, 0.6],
  winter: ['#30455f', '#8ea6ba', '#8097ab', '#cfe0f5', 1.5, '#a3bcd8', '#7d8a98', 1.7, 0.5, 1.2],
  summer: ['#3f86cf', '#ffe3b4', '#d8d6bf', '#ffe2ae', 3.3, '#cfe0f0', '#8f9060', 1.75, 0.42, 2.2],
}, P = {}; for (const k in K) P[k] = K[k].map((v) => (typeof v === 'string' ? C(v) : v));
const mix = (a, b, t) => a.map((v, i) => (v.isColor ? v.clone().lerp(b[i], t) : v + (b[i] - v) * t));
export class Sky {
  constructor(scene) {
    this.scene = scene; scene.fog = new THREE.FogExp2('#888', 0.011); this.sun = new THREE.DirectionalLight('#fff', 2); this.sun.castShadow = true; const s = this.sun.shadow; s.mapSize.set(2048, 2048); s.camera.left = s.camera.bottom = -34; s.camera.right = s.camera.top = 34; s.camera.near = 1; s.camera.far = 160; s.bias = -0.0006; s.normalBias = 0.06; this.amb = new THREE.HemisphereLight('#fff', '#555', 1); scene.add(this.sun, this.sun.target, this.amb);
    this.u = { uTop: { value: C('#000') }, uHor: { value: C('#000') }, uSun: { value: new THREE.Vector3(0, 1, 0) }, uSunC: { value: C('#fff') }, uStars: { value: 0 }, uMoon: { value: 0 }, uCloud: { value: 0 }, uT: { value: 0 } };
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: this.u, vertexShader: 'varying vec3 vD; void main() { vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `varying vec3 vD; uniform vec3 uTop, uHor, uSun, uSunC; uniform float uStars, uMoon, uCloud, uT;
      float h(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5); } float h2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); }
      float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1., 0.)), f.x), mix(h2(i + vec2(0., 1.)), h2(i + vec2(1.)), f.x), f.y); } float fb(vec2 p) { return vn(p) * .5 + vn(p * 2.1) * .27 + vn(p * 4.3) * .15 + vn(p * 8.7) * .08; }
      void main() { vec3 d = normalize(vD); float y = max(d.y, 0.); vec3 c = mix(uHor, uTop, pow(smoothstep(0., .75, y), .55)); float sd = max(0., dot(d, uSun)); c += uSunC * (pow(sd, 8.) * .16 * (1. - uMoon * .5) + pow(sd, 90.) * .35);
        vec3 disc = mix(uSunC * 2.4, vec3(1., .97, .88) * (1.05 - .35 * fb(d.xy * 26.)), uMoon); c = mix(c, disc, smoothstep(.9986, .99895, sd));
        vec2 q = d.xz / (y + .18); float cl = smoothstep(.62 - uCloud * .32, .95 - uCloud * .2, fb(q * 1.3 + uT * .006)) * smoothstep(.02, .22, y); c = mix(c, mix(uHor * 1.08, uSunC * .8 + uHor * .3, pow(sd, 3.) * .6), cl * .7);
        vec3 g = floor(d * 170.); float s = step(.9975, h(g)) * smoothstep(.08, .4, y); c += s * uStars * (1. - cl) * (.55 + .45 * sin(uT * 3. + h(g + 1.) * 40.)) * vec3(.85, .92, 1.);
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` })); this.dome.frustumCulled = false; this.dome.renderOrder = -5; scene.add(this.dome); this.cur = null;
  }
  at(w, T) {
    if (w.mood) return P[w.mood]; const u = w.t / NIGHT;
    if (w.phase === 'winter') return P.winter; if (w.phase === 'over') return w.ending === 'home' ? P.summer : P.winter;
    if (w.phase === 'day') { const v = w.t / 13; return v < 0.18 ? mix(P.dawn, P.day, v / 0.18) : v > 0.8 ? mix(P.day, P.dusk, (v - 0.8) / 0.2) : P.day; }
    return u < 0.14 ? mix(P.dusk, P.blue, u / 0.14) : u < 0.3 ? mix(P.blue, P.moon, (u - 0.14) / 0.16) : u < 0.82 ? P.moon : u < 1 ? mix(P.moon, P.dawn, (u - 0.82) / 0.18) : P.dawn;
  }
  update(w, dt, T, focus, land, snap) {
    const p = this.at(w, T), rain = w.rainK || 0; this.cur = !this.cur || snap ? mix(p, p, 0) : mix(this.cur, p, Math.min(1, dt * 1.6)); const [top, hor, fog, sc, ss, as, ag, ai, h, b] = this.cur, g = 1 - rain * 0.45;
    let el = h, az = b; if (w.phase === 'day') { const v = w.t / 13; el = Math.sin(v * Math.PI) * 0.95 + 0.12; az = -0.9 + v * 3.4; }
    const dir = new THREE.Vector3(Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el)).normalize(); this.dir = dir; this.sun.position.copy(focus).addScaledVector(dir, 80); this.sun.target.position.copy(focus); this.sun.color.copy(sc); this.sun.intensity = ss * g; this.amb.color.copy(as); this.amb.groundColor.copy(ag); this.amb.intensity = ai;
    const f = fog.clone().lerp(C('#4a5a68'), rain * 0.4); this.scene.fog.color.copy(f); this.scene.fog.density = 0.0085 + rain * 0.007 + (w.phase === 'winter' ? 0.006 : 0); const u = this.u, dark = Math.max(0, Math.min(1, 1.15 - top.b * 6 - top.g)); u.uTop.value.copy(top).lerp(f, rain * 0.6); u.uHor.value.copy(hor).lerp(f, rain * 0.6); u.uSun.value.copy(dir); u.uSunC.value.copy(sc); u.uStars.value = dark * (1 - rain); u.uMoon.value = dark > 0.3 ? 1 : 0; u.uCloud.value = 0.35 + rain * 0.6; u.uT.value = T; this.dome.position.set(focus.x, 0, focus.z);
    const wu = land.wu; wu.uSun.value.copy(dir); wu.uSunC.value.copy(sc); wu.uSky.value.copy(hor).lerp(top, 0.35); wu.uFogC.value.copy(f); wu.uFog.value = this.scene.fog.density; wu.uLit.value = Math.min(1.25, 0.32 + ai * 0.18 + ss * 0.17 + (1 - dark) * 0.3); wu.uRain.value = rain;
  }
}
