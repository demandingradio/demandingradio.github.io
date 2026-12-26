// Carriage: the Sun, the Moon and the planets through the telescope. Each is worked out dot by dot: where on the
// ball you're looking, how the Sun strikes it, whose shadow is on it. The Moon's hills and craters are NASA's
// measured heights, so the shadows in the craters are the real ones for that night. Only the Sun's face is made
// up (its spots change every day); its size, tilt and turning are right.
import { elsewhere } from './elsewhere.js';
import * as THREE from '../vendor/three.module.js';
import { skyAt, axes, moonsOf, magnitude, WORLD, dot, cross, unit, add } from './heavens.js';
import { clamp } from './util.js';

const D = Math.PI / 180, HERE = './scope/', unpacker = elsewhere('scope-unpack.js');
const KIND = { sun: 2, moon: 3, mercury: 1, mars: 1, venus: 0, jupiter: 0, saturn: 0, uranus: 0, neptune: 0, pluto: 1 };
const FRAG = `
uniform sampler2D tMap, tSlope, tHigh, tTint, tRing; uniform mat3 M; uniform vec3 sun, tint, umb; uniform float flat_, kind, has, px, ring, time, night, zoom; uniform vec4 sh[4]; varying vec2 q;
float h3(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
float fbm(vec3 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++) { s += a * n3(p); p = p * 2.07 + 5.3; a *= 0.5; } return s; }
vec2 ll(vec3 p){ return vec2(atan(p.y, p.x) / 6.2831853 + 0.5, asin(clamp(p.z, -1.0, 1.0)) / 3.14159265 + 0.5); }
float high(vec2 u){ return (textureLod(tHigh, u, 0.0).r * 255.0 - 128.0) * 2.3023e-5; }
void main(){
  vec3 O = M * vec3(q, 0.0), E = M * vec3(0.0, 0.0, 1.0), k = vec3(1.0, 1.0, 1.0 / (1.0 - flat_)), Os = O * k, Es = E * k, S = sun;
  float a = dot(Es, Es), b = dot(Os, Es), disc = b * b - a * (dot(Os, Os) - 1.0), al = clamp(disc / max(fwidth(disc), 1e-6) + 0.5, 0.0, 1.0), t = (-b + sqrt(max(disc, 0.0))) / a;
  vec3 Ps = normalize(Os + Es * t), P = Ps / k, N = normalize(vec3(Ps.xy, Ps.z * k.z)); vec2 u = ll(Ps), dx = dFdx(u), dy = dFdy(u); dx.x = fract(dx.x + 0.5) - 0.5; dy.x = fract(dy.x + 0.5) - 0.5;
  float mu = max(dot(N, E), 0.0), m0 = dot(N, S); vec3 c = has > 0.5 ? textureGrad(tMap, u, dx, dy).rgb : vec3(0.5); vec3 col;
  if (kind < 0.5) {                                                    // cloud all over: soft at the edge, soft along the line of night
    col = c * tint * pow(max(m0, 0.0), 0.92) * pow(max(mu, 0.02), 0.12) * 1.12;
    for (int i = 0; i < 4; i++) if (sh[i].w > 0.0) { vec3 v = sh[i].xyz - P; float al2 = dot(v, S); if (al2 > 0.0) { float d = length(v - S * al2); col *= 1.0 - 0.97 * smoothstep(sh[i].w * 1.18, sh[i].w * 0.72, d); } }
    if (ring > 0.5 && P.z * S.z < 0.0) { vec3 w = P - S * (P.z / S.z); float rr = (length(w.xy) - 1.2361) / 1.0905; if (rr > 0.0 && rr < 1.0) col *= 1.0 - 0.82 * texture2D(tRing, vec2(rr, 0.5)).a; }
  } else if (kind < 1.5) {                                             // bare rock
    c = mix(vec3(dot(c, vec3(0.34))), c, 0.66); col = c * tint * max(m0, 0.0) / (max(m0, 0.0) + mu * 0.55 + 0.02) * 1.45;
  } else if (kind < 2.5) {                                             // the Sun, through a filter that passes the red light of hydrogen
    float g = fbm(P * 26.0 + time * 0.02), f = fbm(P * 7.0 + 3.0), gr = zoom > 0.6 ? n3(P * 150.0 + time * 0.12) * 0.6 + n3(P * 310.0) * 0.4 : 0.5, lat = abs(P.z), belt = smoothstep(0.62, 0.42, lat) * smoothstep(0.06, 0.16, lat);
    float sp = smoothstep(0.768, 0.835, n3(P * 8.2 + 11.0) * 0.72 + n3(P * 31.0 + 2.0) * 0.2 + n3(P * 90.0) * 0.08 + belt * 0.09 - 0.065) * belt, pl = smoothstep(0.52, 0.72, f + (g - 0.5) * 0.4) * belt;
    float I = (0.30 + 0.70 * pow(mu, 0.6)) * (0.72 + 0.42 * g + (gr - 0.5) * 0.22) + pl * 0.3; I *= 1.0 - 0.86 * sp; col = mix(vec3(0.85, 0.16, 0.02), vec3(1.15, 0.62, 0.2), clamp(I * 1.05 - 0.25, 0.0, 1.0)) * I;
  } else {                                                             // the Moon
    vec3 east = normalize(vec3(-Ps.y, Ps.x, 1e-5)), north = cross(Ps, east); vec2 s = textureGrad(tSlope, u, dx, dy).rg * 2.0 - 1.0; s = has > 0.5 ? s * abs(s) : vec2(0.0); vec3 n = normalize(Ps - east * s.x - north * s.y); float l0 = max(dot(n, S), 0.0), lit = 1.0;
    float g = textureGrad(tMap, u, dx, dy).r; vec3 tn = texture2D(tTint, u).rgb; tn /= max(dot(tn, vec3(0.333)), 0.02); c = vec3(g * g) * mix(vec3(1.0), tn, 1.25) * vec3(1.02, 1.0, 0.95);
    if (has > 0.5 && m0 < 0.42 && m0 > -0.09) { float h0 = high(u), st = 0.0009; for (int i = 0; i < 26; i++) { vec3 p = Ps * (1.0 + h0) + S * st; float r = length(p) - 1.0, d = r - high(ll(p / (1.0 + r))); lit = min(lit, clamp(0.5 + d / (st * 0.013 + 2.5e-5), 0.0, 1.0)); if (lit <= 0.0) break; st *= 1.23; } lit = mix(1.0, lit, smoothstep(0.004, 0.05, 1.0 - dot(S, E))); }
    float line = smoothstep(-0.012, 0.02, m0); col = c * (l0 / (l0 + mu * 0.75 + 0.03) * 1.72 * (1.0 + 0.9 * night)) * lit * line;
    // the Earth's shadow, when the Moon goes through it: umb is the middle of the shadow
    vec3 w = Ps - umb; float d = length(w - S * dot(w, S)); if (dot(umb, umb) > 1.0) { float pen = smoothstep(4.72, 2.62, d), um = smoothstep(2.72, 2.55, d); col *= 1.0 - 0.8 * pen; col = mix(col, c * vec3(0.30, 0.075, 0.03) * (0.35 + 0.65 * smoothstep(0.3, 2.6, d)), um); }
    col += c * vec3(0.7, 0.85, 1.1) * 0.012 * night;                  // earthlight on its dark side
  }
  vec4 o = vec4(col, al);
  if (kind > 1.5 && kind < 2.5) { float r = length(q), an = atan(q.y, q.x); vec3 dd = vec3(q / max(r, 1e-3), 0.0); float pr = smoothstep(0.55, 0.75, n3(dd * 6.0 + 3.0)) * smoothstep(1.0 + 0.085 * n3(dd * 9.0 + 1.0), 1.0, r) * (0.35 + 0.9 * n3(vec3(q * 34.0, time * 0.03))); o = mix(vec4(vec3(1.0, 0.2, 0.05) * 0.85, pr * step(1.0, r)), o, al); }
  if (ring > 0.5 && abs(E.z) > 1e-4) {                                 // the rings: a flat sheet through its middle, in front on one side
    float tr = -O.z / E.z; vec3 w = O + E * tr; float rd = length(w.xy), rr = (rd - 1.2361) / 1.0905, fr = fwidth(rr);
    if (rr > 0.0 && rr < 1.0) { vec4 rg = textureLod(tRing, vec2(rr, 0.5), max(0.0, log2(fr * 4096.0))); float same = sign(E.z) * sign(S.z), sb = dot(w * k, S * k), sa = dot(S * k, S * k), sd = sb * sb - sa * (dot(w * k, w * k) - 1.0), shd = sd > 0.0 && sb < 0.0 ? 0.03 : 1.0;
      vec3 rc = rg.rgb * tint * (same > 0.0 ? 1.12 : 0.28) * shd; float ra = rg.a; if (al < 0.5 || tr > t) o = vec4(mix(o.rgb * o.a, rc, ra), max(o.a, ra)); if (al < 0.5 || tr > t) o.rgb /= max(o.a, 1e-3); } }
  gl_FragColor = o;
}`;
const VERT = `uniform vec4 box; uniform vec2 half_; varying vec2 q; void main(){ q = position.xy * 2.0 * box.w; gl_Position = vec4(box.xy + position.xy * 2.0 * half_ * box.w, 0.0, 1.0); }`;

export class Worlds {
  constructor(renderer) {
    this.r = renderer; this.group = new THREE.Group(); this.tex = {}; this.balls = {}; this.sky = null; this.at = null;
    this.blank = new THREE.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1); this.blank.needsUpdate = true;
    this.quad = new THREE.PlaneGeometry(1, 1); this.used = {};
    for (const id in KIND) {
      const u = { tMap: { value: this.blank }, tSlope: { value: this.blank }, tHigh: { value: this.blank },
        tTint: { value: this.blank }, tRing: { value: this.blank }, M: { value: new THREE.Matrix3() },
        sun: { value: new THREE.Vector3() }, tint: { value: new THREE.Vector3(1, 1, 1) }, umb: { value: new THREE.Vector3() },
        flat_: { value: WORLD[id].flat || 0 }, kind: { value: KIND[id] }, has: { value: 0 }, px: { value: 0.01 },
        ring: { value: id === 'saturn' ? 1 : 0 }, time: { value: 0 }, night: { value: 0 }, zoom: { value: 0 },
        sh: { value: [0, 1, 2, 3].map(() => new THREE.Vector4()) }, box: { value: new THREE.Vector4() },
        half_: { value: new THREE.Vector2() } };
      const m = new THREE.Mesh(this.quad, new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: FRAG,
        transparent: true, depthTest: false, depthWrite: false, toneMapped: false }));
      m.frustumCulled = false; m.visible = false; m.renderOrder = id === 'sun' ? 70 : id === 'moon' ? 95 : 80;
      this.group.add(m); this.balls[id] = m;
    }
    this.balls.mars.material.uniforms.tint.value.set(0.98, 0.92, 0.74);
    this.balls.jupiter.material.uniforms.tint.value.set(1.02, 0.97, 0.9);
    this.balls.uranus.material.uniforms.tint.value.set(0.92, 1, 1.02);
    this.balls.pluto.material.uniforms.tint.value.set(1.5, 1.35, 1.15);
    // points of light: a planet too small to show a disc, and the moons
    const n = 24, g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute('size', new THREE.BufferAttribute(new Float32Array(n), 1)); this.pts = g;
    const pm = new THREE.ShaderMaterial({ uniforms: { eye: { value: 1 } },
      vertexShader: `attribute float size; attribute vec3 color; varying vec3 vC; varying float vS; void main(){ vC = color; vS = size; gl_PointSize = size * 2.0 + 2.0; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
      fragmentShader: `varying vec3 vC; varying float vS; void main(){ float r = length(gl_PointCoord - 0.5) * (vS * 2.0 + 2.0); float a = smoothstep(vS + 0.6, vS - 0.6, r); gl_FragColor = vec4(vC * (1.0 - 0.35 * pow(min(1.0, r / vS), 3.0)), a); }`,
        transparent: true, depthTest: false, depthWrite: false, toneMapped: false });
    this.points = new THREE.Points(g, pm); this.points.frustumCulled = false; this.points.renderOrder = 85; this.group.add(this.points); this.moons = [];
  }
  map(name, o = {}) {
    let t = this.tex[name];
    if (!t) {
      t = this.tex[name] = { tex: null };
      const url = new URL(HERE + name, location.href).href, itself = (then) => new THREE.TextureLoader().load(url, then, undefined, () => {
        setTimeout(() => { if (this.tex[name] === t) delete this.tex[name]; }, 8000);
      });
      // unpacked by a worker, and let go here once the graphics card has it. (If there's no worker, the page does it)
      const sentOver = (then) => unpacker.ask({ url, grey: !!o.grey }).then(({ data, width, height }) => {
        const x = new THREE.DataTexture(data, width, height, o.grey ? THREE.RedFormat : THREE.RGBAFormat);
        x.magFilter = THREE.LinearFilter; x.minFilter = THREE.LinearMipmapLinearFilter; x.generateMipmaps = true; x.needsUpdate = true;
        x.onUpdate = () => { x.image.data = null; x.onUpdate = null; }; then(x);
      }).catch(() => itself(then));
      (name.endsWith('.webp') ? sentOver : itself)((x) => {
        x.colorSpace = o.flat || o.grey ? THREE.NoColorSpace : THREE.SRGBColorSpace;
        if (o.grey) { x.format = THREE.RedFormat; }
        x.wrapS = THREE.RepeatWrapping; x.anisotropy = 8;
        if (this.tex[name] === t) t.tex = x; else x.dispose();
      });
    }
    return t.tex;
  }
  rest() {
    for (const n in this.tex) if (this.tex[n].tex) this.tex[n].tex.dispose();
    this.tex = {};
    for (const id in this.balls) {
      const u = this.balls[id].material.uniforms; for (const k of ['tMap', 'tSlope', 'tHigh', 'tTint', 'tRing']) u[k].value = this.blank; u.has.value = 0;
    }
  }
  // where they all are (worked out afresh as the moment changes)
  when(d, from) { if (this.at !== null && Math.abs(d - this.at) < 2e-6) return; this.at = d; this.sky = skyAt(d, from); this.from = from; this.d = d; }
  place(v, tn, tx, H, dt) {
    const S = this.sky, { c, R, U } = v; if (!S) return; const P = this.pts.attributes, near = this.moons = []; let np = 0; this.bright = 0;
    const onView = (p) => { const w = dot(p, c); return w > 0.02 ? [dot(p, R) / w / tx, dot(p, U) / w / tn] : null; };
    const point = (x, y, s, col) => { if (np >= 24) return; P.position.setXYZ(np, x, y, 0); P.color.setXYZ(np, ...col); P.size.setX(np, s); np++; };
    for (const id in this.balls) {
      // big: how many dots from its middle to its edge
      const s = S[id], m = this.balls[id], u = m.material.uniforms, w = WORLD[id]; m.visible = false; const xy = onView(s.v);
      if (!xy) continue;
      const rad = w.r / s.km, big = rad / tn * H / 2, out = id === 'saturn' ? 2.36 : id === 'sun' ? 1.12 : 1.02;
      const reach = 1 + rad * out / tn;
      if (Math.abs(xy[0]) > 1 + rad * out / tx || Math.abs(xy[1]) > reach) {
        if (big < 3000 || Math.abs(xy[0]) > 20) if (id !== 'jupiter' && id !== 'saturn') continue;
      }
      const t = [-s.v[0], -s.v[1], -s.v[2]], r2 = unit(cross(s.v, U)), u2 = cross(r2, s.v), B = axes(id, this.d - (s.lag || 0)),
        inB = (p) => [dot(p, B.X), dot(p, B.Y), dot(p, B.Z)];
      const br = inB(r2), bu = inB(u2), bt = inB(t), sunB = inB(s.sun), day = v.day;
      if (big > 1.6) {
        // (so bright that the faint stars round it are lost)
        if (Math.abs(xy[0]) < 1.3 && Math.abs(xy[1]) < 1.3
          && s.phase * big > 6) this.bright = Math.max(this.bright, id === 'moon' ? 0.86 * Math.min(1, s.phase * 3) : THREE.MathUtils.smoothstep(0.14 - v.fov, 0, 0.1));
        m.visible = true; u.M.value.set(br[0], bu[0], bt[0], br[1], bu[1], bt[1], br[2], bu[2], bt[2]);
        u.sun.value.set(...sunB); u.box.value.set(xy[0], xy[1], 0, out); u.half_.value.set(rad / tx, rad / tn);
        u.time.value = v.time; u.zoom.value = big / 900;
        for (let i = 0; i < 4; i++) u.sh.value[i].w = 0;
        if (id === 'moon') {
          u.tMap.value = this.map('moon.webp', { grey: 1 }) || this.blank;
          const a = this.map('moon-slope.webp', { flat: 1 }), b = this.map('moon-height.webp', { flat: 1, grey: 1 }), e = this.map('moon-tint.webp');
          u.tSlope.value = a || this.blank; u.tHigh.value = b || this.blank; u.tTint.value = e || this.blank;
          u.has.value = a && b && e && u.tMap.value !== this.blank ? 1 : 0; u.night.value = (1 - s.phase) ** 1.5 * (1 - day);
          const g = add(s.v.map((x) => x * s.km), this.from || [0, 0, 0], 6378.14), e2 = inB(g.map((x) => -x / 1737.4));
          if (dot(unit(g), S.sun.v) < -0.99) u.umb.value.set(...e2); else u.umb.value.set(0, 0, 0); }
        else if (id !== 'sun' && id !== 'pluto') {
          const x = this.map('' + id + '.webp'); u.tMap.value = x || this.blank; u.has.value = x ? 1 : 0;
          if (id === 'saturn') { const g = this.map('ring.png'); u.tRing.value = g || this.blank; u.ring.value = g ? 1 : 0; }
        }
      } else {
        const mg = magnitude(id, s), k = clamp(1.4 - mg * 0.12, 0.35, 1.5),
          col = { venus: [1, 0.96, 0.85], mars: [1, 0.62, 0.38], jupiter: [1, 0.93, 0.8], saturn: [1, 0.9, 0.7],
            uranus: [0.6, 0.9, 0.95], neptune: [0.45, 0.6, 1], pluto: [0.8, 0.72, 0.62], mercury: [0.9, 0.85, 0.8] }[id] || [1, 1, 1];
        if (Math.abs(xy[0]) < 1.1 && Math.abs(xy[1]) < 1.1) point(xy[0], xy[1], Math.max(1.4, clamp(3.6 - mg * 0.5, 1.4, 5.5) * H / 900), col.map((x) => x * k));
      }
      // its moons: in front, behind, or in its shadow, and their shadows on it
      if ((id === 'jupiter' || id === 'saturn') && tn / D < 3) moonsOf(id, this.d - (s.lag || 0)).forEach((o, i) => {
        const at = o.at.map((x) => x / w.r), X = dot(at, r2), Y = dot(at, u2), Z = dot(at, t), k = dot(at, s.sun), off = Math.hypot(...add(at, s.sun, -k));
        if (i < 4) { const b = inB(at); u.sh.value[i].set(b[0], b[1], b[2], o.r / w.r); }
        const x = xy[0] + X * rad / tx, y = xy[1] + Y * rad / tn; if ((Z < 0 && Math.hypot(X, Y) < 0.99) || (k < 0 && off < 0.97)) return;
        const pr = o.r / s.km / tn * H / 2, sz = Math.max(pr, clamp(1.1 + (11 - o.mag) * 0.26, 1.2, 2.9) * H / 900),
          col = [(o.col >> 16) / 255, (o.col >> 8 & 255) / 255, (o.col & 255) / 255].map((q) => q ** 2.2 * (1.15 + 0.1 * (6 - Math.min(6, o.mag))) * (id === 'saturn'
            ? 0.75 : 1));
        point(x, y, sz, col); near.push({ name: o.name, of: id, x, y, id: o.id });
      });
    }
    this.pts.setDrawRange(0, np); P.position.needsUpdate = P.color.needsUpdate = P.size.needsUpdate = true; this.points.visible = np > 0 && !(v.day > 0.9);
  }
}
