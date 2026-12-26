// Carriage: one car of the wrecked train, from outside. An old heavy steel sleeping car: riveted sides that lean in a little as they rise, a round roof,
// real openings where the real car's windows are, with a room behind them; its frame, tanks, pipes and brakes beneath, on two four-wheeled bogies; and
// what the crash did to it: dents and creases, scrapes to bare steel, crushed ends, mud, broken glass, curtains hung out over the sills.
// How it's made: everything's put into three lists of triangles (steel, inside, glass), each vertex keeping the place it had before the crash (`was`),
// which the paint goes by, and saying what it is (`what`: kind; how much sky gets to it; how badly it's worn; how much has run down it). Then the crash
// bends it all at once (`bender`). Colours, rivets, rust and dirt are worked out in the shader, so they stay sharp through the long lens.
import * as THREE from '../vendor/three.module.js';
import { outdoor } from './crash-look.js';
import { CX, HW, LEN } from './train-measure.js';
import { GROUND, dice } from './world-line.js';
import { clamp, lerp, soft } from './util.js';

export const SIDE = HW + 0.17;                       // half its width, over the outside
const HALF = LEN / 2, SILL = -0.55, EAVES = 2.34, IN = HW + 0.02, BOGIE = 8.2, AXLE = 1.25, WHEEL = 0.46, HUB = -1.09, PITCHED = 0.43;
const smooth = (a, b, x) => soft(clamp((x - a) / (b - a), 0, 1));
// what things are (what.x). Of steel:
const PAINT = 0, ROOF = 1, IRON = 2, TREAD = 3, RAIL = 4, SASH = 5, CANVAS = 6, DARK = 7;
// and inside:
const WOOD = 0, CEILING = 1, CARPET = 2, CLOTH = 3, PLUSH = 4, BRASS = 5, LAMP = 6;

// ---------- a list of triangles ----------
class Bits {
  constructor(n = 4096) { this.nv = this.ni = 0; this.P = new Float32Array(n * 3); this.N = new Float32Array(n * 3); this.W = new Float32Array(n * 3); this.Q = new Uint8Array(n * 4); this.I = new Uint32Array(n * 3); this.is(0); this.at = null; }
  is(kind, open = 1, worn = 0, run = 0) { this.kind = kind; this.open = open; this.worn = worn; this.run = run; return this; }
  room(v, i) {
    if ((this.nv + v) * 3 > this.P.length) { const n = Math.max(this.P.length * 2, (this.nv + v) * 6); for (const k of ['P', 'N', 'W']) { const a = new Float32Array(n); a.set(this[k]); this[k] = a; } const q = new Uint8Array(n / 3 * 4 + 4); q.set(this.Q); this.Q = q; }
    if (this.ni + i > this.I.length) { const a = new Uint32Array(Math.max(this.I.length * 2, (this.ni + i) * 2)); a.set(this.I); this.I = a; }
  }
  v(x, y, z, a, b, c) {
    if ((this.nv + 1) * 3 > this.P.length) this.room(1, 0); const i = this.nv++, j = i * 3, q = i * 4, m = this.at;
    if (m) { const e = m.elements, X = x, Y = y, A = a, B = b; x = e[0] * X + e[4] * Y + e[8] * z + e[12]; y = e[1] * X + e[5] * Y + e[9] * z + e[13]; const Z = e[2] * X + e[6] * Y + e[10] * z + e[14]; z = Z; a = e[0] * A + e[4] * B + e[8] * c; b = e[1] * A + e[5] * B + e[9] * c; c = e[2] * A + e[6] * B + e[10] * c; }
    this.P[j] = this.W[j] = x; this.P[j + 1] = this.W[j + 1] = y; this.P[j + 2] = this.W[j + 2] = z; this.N[j] = a; this.N[j + 1] = b; this.N[j + 2] = c;
    this.Q[q] = this.kind * 10; this.Q[q + 1] = clamp(this.open, 0, 1) * 255; this.Q[q + 2] = clamp(this.worn, 0, 1) * 255; this.Q[q + 3] = clamp(this.run, 0, 1) * 255; return i;
  }
  // (which way round they go is settled by which way the first corner faces)
  tri(a, b, c) {
    if (this.ni + 3 > this.I.length) this.room(0, 3); const P = this.P, N = this.N, i = a * 3, j = b * 3, k = c * 3, ux = P[j] - P[i], uy = P[j + 1] - P[i + 1], uz = P[j + 2] - P[i + 2], vx = P[k] - P[i], vy = P[k + 1] - P[i + 1], vz = P[k + 2] - P[i + 2];
    const d = (uy * vz - uz * vy) * (N[i] + N[j] + N[k]) + (uz * vx - ux * vz) * (N[i + 1] + N[j + 1] + N[k + 1]) + (ux * vy - uy * vx) * (N[i + 2] + N[j + 2] + N[k + 2]), n = this.ni; this.ni += 3; this.I[n] = a; this.I[n + 1] = d < 0 ? c : b; this.I[n + 2] = d < 0 ? b : c;
  }
  quad(a, b, c, d) { this.tri(a, b, c); this.tri(a, c, d); }
  // four corners and the way they face
  face(p, q, r, s, a, b, c) { this.quad(this.v(...p, a, b, c), this.v(...q, a, b, c), this.v(...r, a, b, c), this.v(...s, a, b, c)); }
  // a box from its middle and size; c: how much is taken off its edges
  box(x, y, z, w, h, d, c = 0) {
    w /= 2; h /= 2; d /= 2; c = Math.min(c, w * 0.9, h * 0.9, d * 0.9); const S = [w, h, d], O = [x, y, z], put = (p, n) => this.v(p[0] + x, p[1] + y, p[2] + z, n[0], n[1], n[2]);
    for (let a = 0; a < 3; a++) { const b = (a + 1) % 3, e = (a + 2) % 3; for (const s of [-1, 1]) {
      const n = [0, 0, 0]; n[a] = s; const id = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => { const p = [0, 0, 0]; p[a] = s * S[a]; p[b] = i * (S[b] - c); p[e] = j * (S[e] - c); return put(p, n); }); this.quad(...id);
      if (c) for (const t of [-1, 1]) { const m = [0, 0, 0]; m[a] = s * 0.707; m[b] = t * 0.707; const P = (k, inn) => { const p = [0, 0, 0]; p[a] = s * (S[a] - (inn ? 0 : c)); p[b] = t * (S[b] - (inn ? c : 0)); p[e] = k * (S[e] - c); return put(p, m); }; this.quad(P(-1, 1), P(1, 1), P(1, 0), P(-1, 0)); }
    } }
  }
  // a round bar along a list of places; r: how thick (or a function of how far along, 0 to 1)
  tube(pts, r, seg = 7, caps = true) {
    const n = pts.length, R = typeof r === 'function' ? r : () => r, t = [0, 0, 0], u = [0, 0, 0], w = [0, 0, 0]; let last = null;
    for (let i = 0; i < n; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], p = pts[i]; let l = 0; for (let k = 0; k < 3; k++) { t[k] = b[k] - a[k]; l += t[k] * t[k]; } l = Math.sqrt(l) || 1; for (let k = 0; k < 3; k++) t[k] /= l;
      if (!i) { const m = Math.abs(t[1]) < 0.9 ? 1 : 0; u[0] = u[1] = u[2] = 0; u[m] = 1; } const d = u[0] * t[0] + u[1] * t[1] + u[2] * t[2]; let q = 0; for (let k = 0; k < 3; k++) { u[k] -= d * t[k]; q += u[k] * u[k]; } q = Math.sqrt(q) || 1; for (let k = 0; k < 3; k++) u[k] /= q;
      w[0] = t[1] * u[2] - t[2] * u[1]; w[1] = t[2] * u[0] - t[0] * u[2]; w[2] = t[0] * u[1] - t[1] * u[0]; const now = this.nv, rr = R(i / (n - 1));
      for (let s = 0; s <= seg; s++) { const g = s / seg * Math.PI * 2, c = Math.cos(g), e = Math.sin(g), nx = u[0] * c + w[0] * e, ny = u[1] * c + w[1] * e, nz = u[2] * c + w[2] * e; this.v(p[0] + nx * rr, p[1] + ny * rr, p[2] + nz * rr, nx, ny, nz); }
      if (last !== null) for (let s = 0; s < seg; s++) this.quad(last + s, last + s + 1, now + s + 1, now + s);
      if (caps && (i === 0 || i === n - 1)) { const e = i ? 1 : -1, o = this.v(...p, t[0] * e, t[1] * e, t[2] * e); let was = 0; for (let s = 0; s <= seg; s++) { const g = s / seg * Math.PI * 2, c = Math.cos(g) * rr, h = Math.sin(g) * rr, j = this.v(p[0] + u[0] * c + w[0] * h, p[1] + u[1] * c + w[1] * h, p[2] + u[2] * c + w[2] * h, t[0] * e, t[1] * e, t[2] * e); if (s) this.tri(o, was, j); was = j; } last = i ? last : now; } else last = now;
    }
  }
  // something turned: outline [how far out, how far along, kind?], round an axis (0: x, 2: z)
  turned(outline, x, y, z, axis, seg = 20, way = 1) {
    const kind = this.kind; for (let i = 1; i < outline.length; i++) {
      const [r0, a0] = outline[i - 1], [r1, a1, k] = outline[i], l = Math.hypot(r1 - r0, a1 - a0) || 1, nr = (a1 - a0) / l, na = -(r1 - r0) / l; this.kind = k === undefined ? kind : k; let was = 0;
      for (let s = 0; s <= seg; s++) { const g = s / seg * Math.PI * 2, c = Math.cos(g), e = Math.sin(g), put = (r, a) => (axis === 0 ? this.v(x + a * way, y + r * c, z + r * e, na * way, nr * c, nr * e) : this.v(x + r * e, y + r * c, z + a * way, nr * e, nr * c, na * way)); const p = put(r0, a0); put(r1, a1); if (s) this.quad(was, was + 1, p + 1, p); was = p; }
    } this.kind = kind;
  }
  // a flat plate with straight edges (no hollows), its outline in y and one other way, from a to b along the third (0: outline is z, y; 2: outline is x, y)
  plate(out, axis, a, b) {
    const p = (q, d) => (axis === 0 ? [d, q[1], q[0]] : [q[0], q[1], d]), n = out.length; let mx = 0, my = 0; for (const q of out) { mx += q[0] / n; my += q[1] / n; }
    for (const [d, s] of [[a, a < b ? -1 : 1], [b, a < b ? 1 : -1]]) { const w = axis === 0 ? [s, 0, 0] : [0, 0, s], id = out.map((q) => this.v(...p(q, d), ...w)); for (let i = 1; i < n - 1; i++) this.tri(id[0], id[i], id[i + 1]); }
    for (let i = 0; i < n; i++) { const q = out[i], r = out[(i + 1) % n], l = Math.hypot(r[0] - q[0], r[1] - q[1]) || 1; let u = (r[1] - q[1]) / l, w = -(r[0] - q[0]) / l; if (u * ((q[0] + r[0]) / 2 - mx) + w * ((q[1] + r[1]) / 2 - my) < 0) { u = -u; w = -w; } this.face(p(q, a), p(r, a), p(r, b), p(q, b), axis === 0 ? 0 : u, w, axis === 0 ? u : 0); }
  }
  // a sheet: f(u, v) gives a place, u and v from 0 to 1; seen from both sides if `both`
  sheet(f, nu, nv, both = false, out = null) {
    const p0 = this.nv, h = 0.004; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
      const u = i / nu, v = j / nv, p = f(u, v), a = f(u + h, v), b = f(u, v + h), x = a[0] - p[0], y = a[1] - p[1], z = a[2] - p[2], X = b[0] - p[0], Y = b[1] - p[1], Z = b[2] - p[2]; let nx = y * Z - z * Y, ny = z * X - x * Z, nz = x * Y - y * X; const l = Math.hypot(nx, ny, nz) || 1, s = out && nx * out[0] + ny * out[1] + nz * out[2] < 0 ? -1 / l : 1 / l; this.v(...p, nx * s, ny * s, nz * s);
    } const w = nv + 1; for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = p0 + i * w + j; this.quad(a, a + 1, a + w + 1, a + w); }
    if (both) { const p1 = this.nv; this.room(p1 - p0, 0); for (let i = p0; i < p1; i++) { const j = i * 3; const at = this.at; this.at = null; this.v(this.P[j], this.P[j + 1], this.P[j + 2], -this.N[j], -this.N[j + 1], -this.N[j + 2]); this.at = at; } for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = p1 + i * w + j; this.quad(a, a + 1, a + w + 1, a + w); } }
  }
  // another list, put down somewhere (its paint goes by where it was in that list)
  add(o, m) {
    this.room(o.nv, o.ni); const n = this.nv, e = m.elements, { P, N } = this; this.W.set(o.W.subarray(0, o.nv * 3), n * 3); this.Q.set(o.Q.subarray(0, o.nv * 4), n * 4);
    for (let i = 0, a = 0, b = n * 3; i < o.nv; i++, a += 3, b += 3) { const x = o.P[a], y = o.P[a + 1], z = o.P[a + 2], u = o.N[a], v = o.N[a + 1], w = o.N[a + 2]; for (let k = 0; k < 3; k++) { P[b + k] = e[k] * x + e[4 + k] * y + e[8 + k] * z + e[12 + k]; N[b + k] = e[k] * u + e[4 + k] * v + e[8 + k] * w; } }
    for (let i = 0; i < o.ni; i++) this.I[this.ni + i] = o.I[i] + n; this.nv += o.nv; this.ni += o.ni;
  }
  // bends everything from vertex `from` on: f(p) moves a place, and says whether it did
  bend(f, from = 0) {
    const { P, N } = this, h = 0.012, p = [0, 0, 0], a = [0, 0, 0], b = [0, 0, 0], c = [0, 0, 0];
    for (let i = from; i < this.nv; i++) {
      const j = i * 3, x = P[j], y = P[j + 1], z = P[j + 2]; p[0] = x; p[1] = y; p[2] = z; if (!f(p)) continue;
      a[0] = x + h; a[1] = y; a[2] = z; f(a); b[0] = x; b[1] = y + h; b[2] = z; f(b); c[0] = x; c[1] = y; c[2] = z + h; f(c); for (let k = 0; k < 3; k++) { a[k] -= p[k]; b[k] -= p[k]; c[k] -= p[k]; }
      const u = N[j], v = N[j + 1], w = N[j + 2], nx = u * (b[1] * c[2] - b[2] * c[1]) + v * (c[1] * a[2] - c[2] * a[1]) + w * (a[1] * b[2] - a[2] * b[1]), ny = u * (b[2] * c[0] - b[0] * c[2]) + v * (c[2] * a[0] - c[0] * a[2]) + w * (a[2] * b[0] - a[0] * b[2]), nz = u * (b[0] * c[1] - b[1] * c[0]) + v * (c[0] * a[1] - c[1] * a[0]) + w * (a[0] * b[1] - a[1] * b[0]), l = Math.hypot(nx, ny, nz) || 1;
      P[j] = p[0]; P[j + 1] = p[1]; P[j + 2] = p[2]; N[j] = nx / l; N[j + 1] = ny / l; N[j + 2] = nz / l;
    }
  }
  mesh(material, shadow = true) {
    const g = new THREE.BufferGeometry(), a = (A, n, k) => new THREE.BufferAttribute(A.slice(0, this.nv * n), n, k); g.setAttribute('position', a(this.P, 3)); g.setAttribute('normal', a(this.N, 3)); g.setAttribute('was', a(this.W, 3)); g.setAttribute('what', a(this.Q, 4, true)); g.setIndex(new THREE.BufferAttribute(this.I.slice(0, this.ni), 1)); g.computeBoundingSphere();
    const m = new THREE.Mesh(g, material); m.castShadow = shadow; m.receiveShadow = true; return m;
  }
}

// ---------- how it all looks ----------
const maps = () => { if (maps.got) return maps.got; const L = new THREE.TextureLoader(), one = (f) => { const t = L.load('tex/' + f); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; }; return (maps.got = { wear: { value: one('crash-wear.webp') }, spatter: { value: one('crash-spatter.webp') } }); };
// outdoor(), with what each vertex says of itself handed on, and less of the sky's light where little of the sky is seen
function made(name, { last, ...o }) {
  const m = outdoor(o), first = m.onBeforeCompile, key = m.customProgramCacheKey(); m.customProgramCacheKey = () => key + name;
  m.onBeforeCompile = (sh, r) => {
    first(sh, r); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 was; attribute vec4 what; varying vec3 vWas; varying vec4 vWhat;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWas = was; vWhat = what;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse *= gOpen; reflectedLight.indirectSpecular *= gOpen;').replace('(1.0 - 0.8 * roughnessFactor)', '(1.0 - 0.8 * roughnessFactor) * gOpen'); if (last) sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', last);
  };
  return m;
}
const HEAD = `varying vec3 vWas; varying vec4 vWhat; uniform sampler2D wear, spatter; uniform vec4 car; uniform vec2 band; uniform float lit; float gH = 0.0, gOpen = 1.0;
  float below(float e, float x, float w){ return 1.0 - smoothstep(e - w, e + w, x); }
  float dot4(vec2 p){ p = fract(p * vec2(0.1031, 0.1137)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13); }
  float grainy(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(dot4(i), dot4(i + vec2(1.0, 0.0)), f.x), mix(dot4(i + vec2(0.0, 1.0)), dot4(i + vec2(1.0, 1.0)), f.x), f.y); }
  // a row of rivets: d: how far off the row; a: along it. Gives its dome, and the dirt round it
  vec2 rivets(float d, float a, float px){ float s = 0.085, f = (fract(a / s) - 0.5) * s, r = length(vec2(d, f)), k = 1.0 - smoothstep(0.004, 0.012, px); return vec2(sqrt(max(0.0, 1.0 - r * r / 0.000169)) * k, (1.0 - smoothstep(0.012, 0.024, r)) * smoothstep(0.009, 0.014, r) * k); }`;
const BUMP = `vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), R1 = cross(sy, normal), R2 = cross(normal, sx); float det = dot(sx, R1); vec3 gr = sign(det) * (dFdx(gH) * R1 + dFdy(gH) * R2); normal = normalize(abs(det) * normal - gr);`;
// car: where in the maps it starts (x, y), soot (z), how old and dull the paint is (w); band: from where to where the cream goes
const steel = (own) => made('steel', { roughness: 0.5, sky: 0.7, blur: 3.2, wets: 0.2, uniforms: own, head: HEAD, bump: BUMP, colour: `
  vec3 W = vWas, nn = abs(vNo), c = vec3(0.03); int kind = int(floor(vWhat.x * 25.5 + 0.5)); gOpen = vWhat.y; float worn = vWhat.z, run = vWhat.w, y = W.y, rough = 0.5, h = 0.0;
  vec2 q = nn.z > 0.75 ? vec2(W.x + 5.0, y) : nn.y > 0.75 ? vec2(W.z, W.x + 7.0) : vec2(W.z, y); float px = max(length(fwidth(W)), 0.0004);
  vec3 a = texture2D(wear, q * 0.41 + car.xy).rgb, a2 = texture2D(wear, q * vec2(1.13, 1.31) + car.yx).rgb, big = texture2D(wear, q * 0.083 + car.yx * 3.0).rgb, b = texture2D(spatter, q * 0.62 + car.xy).rgb, f = texture2D(spatter, q * 2.7).rgb;
  float scr = max(a.g, a2.g * 0.85), sh = 1.0; const vec3 rust = vec3(0.13, 0.048, 0.02), soil = vec3(0.085, 0.062, 0.042); vec3 bright = vec3(0.245, 0.245, 0.25) * (0.5 + 0.7 * f.b) * (0.75 + 0.5 * a2.g);
  if (kind == 0) {
    float cream = below(band.y, y, px * 0.7) * (1.0 - below(band.x, y, px * 0.7)); if (nn.z > 0.75) cream = 0.0;
    c = mix(vec3(0.118, 0.0120, 0.0085), vec3(0.47, 0.395, 0.255), cream);
    float d1 = min(abs(y - band.x), abs(y - band.y)), d2 = min(abs(y - band.x + 0.045), abs(y - band.y - 0.045)), gold = max(below(0.010, d1, px * 0.7), below(0.0035, d2, px * 0.7) * min(1.0, 0.007 / px)); if (nn.z > 0.75) gold = 0.0; c = mix(c, vec3(0.42, 0.25, 0.06), gold * (0.6 + 0.4 * f.b)); rough = 0.34;
    // old varnish: uneven, dulled in clouds, bleached a little towards the top
    c *= mix(0.66, 1.14, a.r * 0.45 + big.r * 0.55); float dull = smoothstep(0.35, 0.8, big.r * 0.6 + a2.r * 0.4) * car.w; c = mix(c, vec3(dot(c, vec3(0.4))) + c * 0.55 + vec3(0.012), dull * 0.45); rough += dull * 0.25 + (f.b - 0.5) * 0.12;
    // the sheets it's made of: joints, and rows of rivets by them and along the rails under and over the windows
    float s = abs(fract(q.x / 2.875 + 0.13) - 0.5) * 2.875 - 1.4375 + 1.4375; s = abs(s); float joint = below(0.003, s, px); h -= joint * 0.002; sh *= 1.0 - 0.6 * joint * min(1.0, 0.006 / px);
    vec2 rv = rivets(s - 0.038, y, px); rv = max(rv, rivets(y - band.x + 0.115, q.x, px)); rv = max(rv, rivets(y - band.x + 0.175, q.x, px)); rv = max(rv, rivets(y - band.y - 0.10, q.x, px)); rv = max(rv, rivets(y + 0.47, q.x, px)); rv = max(rv, rivets(y + 0.40, q.x + 0.04, px)); rv = max(rv, rivets(y - 2.27, q.x, px));
    h += rv.x * 0.0042; sh *= 1.0 - 0.5 * rv.y; h += texture2D(wear, q * 0.31 + car.yx, 3.5).r * 0.022 + texture2D(wear, q * 0.11 + car.xy, 2.5).r * 0.03;
    // dirt that has run down: from the windows, thin and long; everywhere, a little; and a film of dust low down
    float drip = smoothstep(0.42, 0.95, a.b * 0.7 + a2.b * 0.35 + run * 0.35); c = mix(c, vec3(0.040, 0.031, 0.023), clamp(drip * (run * 0.95 + 0.14), 0.0, 0.88)); rough += drip * run * 0.3;
    float film = smoothstep(1.6, -0.5, y + (big.r - 0.5) * 1.2); c = mix(c, soil * 1.25, 0.34 * film * (0.5 + 0.8 * a.r)); rough += film * 0.22;
    // smoke that has come out over the windows of a car that burnt
    float soot = car.z * smoothstep(band.x - 0.5, band.y + 0.2, y + (a.r - 0.5) * 0.9) * smoothstep(0.1, 0.75, run + a.r * 0.45); c = mix(c, vec3(0.012), soot * 0.94); rough += soot * 0.4;
  } else if (kind == 1) {
    c = vec3(0.046, 0.047, 0.050) * mix(0.7, 1.35, big.r); rough = 0.72; float s = abs(fract(W.z / 1.2) - 0.5) * 1.2; c = mix(c, vec3(0.10, 0.088, 0.07), 0.5 * smoothstep(0.35, 0.9, texture2D(wear, vec2(W.z * 0.5, W.x * 0.16)).b * a.r * 1.7)); c = mix(c, rust * 0.8, smoothstep(0.62, 0.78, a.r * 0.6 + big.b * 0.3 + a2.r * 0.2) * 0.7); h += texture2D(wear, q * 0.41, 3.5).r * 0.03; vec2 rv = rivets(s - 0.05, W.x, px); h += rv.x * 0.003; c *= 1.0 - 0.4 * rv.y; c = mix(c, vec3(0.012), car.z * 0.7 * a.r);
  } else if (kind == 2) {
    // iron underneath: black once; now rust, grease and the dust of the line, thickest on what faces up
    c = mix(vec3(0.021, 0.020, 0.020), rust * 0.6, smoothstep(0.45, 0.8, a.r * 0.5 + b.g * 0.5) * 0.85); c = mix(c, soil * 0.8, 0.42 * smoothstep(0.4, 0.85, a2.r * 0.6 + f.b * 0.4) + 0.35 * max(vNo.y, 0.0)); c = mix(c, vec3(0.012, 0.010, 0.009), 0.7 * smoothstep(0.55, 0.85, a2.b * 0.6 + big.r * 0.4)); rough = 0.86 - 0.3 * smoothstep(0.6, 0.85, a2.b * 0.6 + big.r * 0.4); h += (f.b - 0.5) * 0.0014;
  } else if (kind == 3) { c = mix(vec3(0.40, 0.385, 0.37), rust, 0.35 * smoothstep(0.4, 0.8, b.g)) * (0.7 + 0.5 * f.b); rough = 0.24 + 0.3 * f.b; }
  else if (kind == 4) { c = mix(vec3(0.27, 0.23, 0.17), vec3(0.05, 0.04, 0.03), smoothstep(0.35, 0.8, a2.r * 0.6 + f.b * 0.4)); rough = 0.38; }
  else if (kind == 5) { c = mix(vec3(0.125, 0.085, 0.052), vec3(0.030, 0.022, 0.016), smoothstep(0.3, 0.75, a2.r * 0.55 + f.b * 0.45)); c = mix(c, vec3(0.25, 0.22, 0.18), 0.55 * smoothstep(0.55, 0.9, a2.g)); rough = 0.5; h += (f.b - 0.5) * 0.0008; c = mix(c, vec3(0.012), car.z * 0.8); }
  else if (kind == 6) { c = mix(vec3(0.022, 0.021, 0.021), soil * 0.8, smoothstep(0.4, 0.85, a2.r)); rough = 0.92; h += (f.b - 0.5) * 0.003; }
  else { c = vec3(0.012); rough = 0.12; }
  if (kind <= 2 || kind == 5) {
    // where it slid: paint gone in long scratches, then altogether; a pale edge of undercoat; the steel bright, and already rusting where it's wet
    float drawn = clamp((grainy((q + car.xy) * vec2(1.1, 23.0)) * 0.5 + grainy((q + car.yx) * vec2(3.7, 71.0)) * 0.5 - 0.5) * 1.3 + 0.32 + b.g * 0.36, 0.0, 1.0), left = worn * 1.12 - (1.0 - max(scr * 0.95, 0.62 * (1.0 - drawn))) * 0.92, w = px * 6.0 + 0.05, bare = smoothstep(-w, w, left), under = smoothstep(-w - 0.16, -0.02, left) * step(0.01, worn);
    if (kind == 0) { float t = 0.030 * smoothstep(0.45, 0.8, big.r) + 0.003 + 0.17 * worn, e = px * 3.0 + 0.012, chip = smoothstep(t + e, t - e, b.g); under = max(under, smoothstep(t + e + 0.02, t, b.g) * 0.8); bare = max(bare, chip * 0.3); }
    vec3 metal = mix(bright, rust * (0.6 + 0.9 * f.b), smoothstep(0.42, 0.70, b.g * 0.35 + big.r * 0.45 + a2.r * 0.3) * 0.75); metal *= vec3(0.74, 0.68, 0.62); if (kind == 2) metal *= 0.6;
    if (kind != 2) c = mix(c, vec3(0.115, 0.080, 0.058), under * 0.7); c = mix(c, metal, bare); rough = mix(rough, 0.36 + 0.3 * f.b, bare); h -= bare * 0.0005 + scr * worn * 0.0010;
    // earth: caked at the bottom, thrown up the side in clots and drops
    if (kind != 5 || y < 0.4) { float low = kind == 1 ? 0.0 : smoothstep(1.0, -0.75, y + (big.r - 0.45) * 2.3 + (a.r - 0.5) * 0.6); float cake = smoothstep(0.80, 1.05, low + (a2.r - 0.5) * 0.8 + (b.b - 0.5) * 0.4) * 0.9, drops = smoothstep(0.80 - 0.6 * low, 0.86 - 0.6 * low, b.r) * smoothstep(0.05, 0.4, low), m = max(cake, drops * 0.92); c = mix(c, soil * (0.55 + 0.65 * f.b) * (0.8 + 0.4 * a.r), m); rough = mix(rough, 0.95, m); h = mix(h, h + 0.0035 + 0.004 * f.b * cake, m); }
  }
  // dust has come down on everything
  c = mix(c, vec3(0.19, 0.16, 0.125), 0.13 * smoothstep(0.2, 0.9, f.b * 0.4 + a.r * 0.6));
  diffuseColor.rgb = c * sh; roughnessFactor = clamp(rough, 0.12, 1.0); gH = h;` });
const LAMPS = 2.875;
// inside: wood, cloth and brass; hardly any daylight; and the lamps, while they burn, light it from the ceiling (lit)
const inside = (own) => made('inside', { roughness: 0.85, side: THREE.DoubleSide, noSnow: true, uniforms: own, head: HEAD, bump: BUMP, colour: `
  vec3 W = vWas, c = vec3(0.1), N0 = normalize(vNo) * (gl_FrontFacing ? 1.0 : -1.0); int kind = int(floor(vWhat.x * 25.5 + 0.5)); gOpen = vWhat.y; vec2 q = abs(vNo.z) > 0.7 ? W.xy : vec2(W.z, W.y); float px = max(length(fwidth(W)), 0.0004), rough = 0.8, h = 0.0;
  vec3 a = texture2D(wear, q * vec2(1.7, 0.5) + car.xy).rgb, b = texture2D(spatter, q * 1.1).rgb, k = texture2D(wear, W.zx * 0.6).rgb;
  if (kind == 0) { c = mix(vec3(0.13, 0.055, 0.024), vec3(0.24, 0.115, 0.05), a.b); vec2 p = abs(vec2(fract(q.x / 0.72) - 0.5, fract((q.y - 0.1) / 0.98) - 0.5)) * vec2(0.72, 0.98); float e = max(p.x - 0.29, p.y - 0.42), m = exp(-e * e * 6000.0); h = m * 0.012; c *= 1.0 - 0.35 * smoothstep(0.0, 0.02, e); rough = 0.4; }
  else if (kind == 1) { c = mix(vec3(0.42, 0.37, 0.27), vec3(0.22, 0.17, 0.11), smoothstep(0.35, 0.8, k.r)); float e = abs(fract(W.z / LAMPS_) - 0.5) * LAMPS_; h = exp(-pow((e - 1.2) * 60.0, 2.0)) * 0.012; }
  else if (kind == 2) c = vec3(0.07, 0.018, 0.014) * (0.6 + 0.7 * b.b);
  else if (kind == 3) { c = vec3(0.215, 0.158, 0.088) * mix(0.55, 1.15, k.r) * (0.8 + 0.4 * b.b); c = mix(c, vec3(0.06, 0.045, 0.032), 0.65 * smoothstep(0.55, 0.85, k.r * 0.5 + b.g * 0.5)); rough = 1.0; }
  else if (kind == 4) { c = vec3(0.035, 0.075, 0.055) * (0.6 + 0.7 * b.b); rough = 1.0; h = 0.006 * abs(sin(W.x * 22.0)); }
  else if (kind == 5) { c = vec3(0.42, 0.27, 0.10) * (0.6 + 0.5 * b.b); rough = 0.35; }
  else c = vec3(0.6, 0.56, 0.48);
  c = mix(c, vec3(0.012), car.z * 0.85);
  float zz = W.z - (floor(W.z / LAMPS_) + 0.5) * LAMPS_; vec3 L = vec3(-W.x, 2.12 - W.y, -zz); float d2 = dot(L, L) + 0.12, e = max(dot(N0, L / sqrt(d2)), 0.0) / d2 + 0.16;
  totalEmissiveRadiance += vec3(1.0, 0.56, 0.24) * lit * (kind == 6 ? vec3(1.6) : c * e * 0.5);
  diffuseColor.rgb = c; roughnessFactor = rough; gH = h;`.replaceAll('LAMPS_', LAMPS.toFixed(3)) });
// glass: the sky in it; a film of dirt; cracks that run out from where it was hit (`was`: how far from there, and a number of its own); pale green at a broken edge
const glass = (own) => made('glass', { roughness: 0.1, transparent: true, depthWrite: false, noSnow: true, side: THREE.DoubleSide, uniforms: own, head: HEAD + `
  float hash1(float n){ return fract(sin(n * 91.345) * 47453.5453); }`, colour: `
  vec3 W = vWas; float edge = vWhat.y, hit = vWhat.z, px = max(length(fwidth(W.xy)), 0.0003), r = length(W.xy), an = atan(W.y, W.x) / 6.2832 + 0.5, line = 0.0; vec3 d = texture2D(wear, W.xy * vec2(1.3, 0.7) + W.z).rgb, g = texture2D(spatter, W.xy * 1.4 + W.z).rgb;
  if (hit > 0.05) {
    for (int k = 0; k < 2; k++) { float n = k == 0 ? 13.0 : 29.0, ang = an * n + 0.35 * sin(r * 9.0 + W.z * 40.0) + 0.12 * sin(r * 31.0), id = mod(floor(ang), n), far = hash1(id + W.z * 17.0 + float(k)) * (k == 0 ? 1.5 : 0.4) + 0.06, o = abs(fract(ang) - 0.5 + 0.3 * (hash1(id * 3.1 + W.z) - 0.5)) * r * 6.2832 / n; line += below(0.0011, o, px * 0.8) * step(r, far) * min(1.0, 0.003 / px); }
    float ring = r * 9.0 + 1.3 * (hash1(floor(an * 13.0) + W.z * 7.0) - 0.5); float ri = floor(ring); line += below(0.0009, abs(fract(ring) - 0.5) / 9.0, px * 0.8) * step(hash1(ri * 5.0 + floor(an * 13.0)), 0.45) * step(r, 0.5) * min(1.0, 0.0025 / px); line += 0.5 * smoothstep(0.05, 0.0, r); line = min(line, 1.0) * hit; }
  float dirt = 0.03 + 0.16 * smoothstep(0.35, 0.9, d.b * 0.6 + d.r * 0.5) + 0.35 * smoothstep(0.6, 0.8, g.r); dirt = mix(dirt, 0.92, car.z * smoothstep(0.2, 0.7, d.r + 0.2));
  diffuseColor.rgb = mix(mix(vec3(0.16, 0.14, 0.115), vec3(0.015), car.z), vec3(0.62, 0.70, 0.66), max(line, edge)); diffuseColor.a = clamp(max(dirt, max(line * 0.8, edge * 0.85)), 0.0, 1.0); gH = line * 0.0012 + texture2D(wear, W.xy * 0.13 + W.z, 3.0).r * 0.02;`, bump: BUMP, last: `{
  vec3 lookW = normalize(transpose(mat3(viewMatrix)) * (-vViewPosition)), noW = normalize(transpose(mat3(viewMatrix)) * normal), rd = reflect(lookW, noW); float fr = 0.055 + 0.945 * pow(1.0 - clamp(abs(dot(lookW, noW)), 0.0, 1.0), 5.0), al = diffuseColor.a;
  vec3 mir = mix(mistCol * 0.10, skyAt(normalize(vec3(rd.x, max(rd.y, 0.02), rd.z)), 0.0), smoothstep(-0.12, 0.05, rd.y)); vec3 lit3 = (reflectedLight.directDiffuse + reflectedLight.indirectDiffuse) * al + mir * fr * (1.0 - al * 0.6) + reflectedLight.directSpecular;
  float A = 1.0 - (1.0 - al) * (1.0 - fr); gl_FragColor = vec4(lit3 / max(A, 0.02), A); }` });

// ---------- shapes that every car has ----------
const px = (y) => SIDE - (y > 0.75 ? 0.075 * ((y - 0.75) / 1.59) ** 2 : 0.03 * ((0.75 - y) / 1.3) ** 2);      // how far out the side is, that high
const roofAt = (a) => { const s = Math.sin(a), c = Math.cos(a); return [1.865 * Math.sign(c) * Math.abs(c) ** 0.6, 2.37 + 0.65 * Math.abs(s) ** 0.86]; };   // a: 0 to pi, over from the right side
const spread = (a, b, step) => { const n = Math.max(1, Math.round((b - a) / step)), o = []; for (let i = 0; i <= n; i++) o.push(lerp(a, b, i / n)); return o; };
// edges that must be there (cuts), and others between, no further apart than step
const lines = (a, b, cuts, step) => { const c = [...new Set([a, b, ...cuts.filter((x) => x > a && x < b)].map((x) => +x.toFixed(4)))].sort((p, q) => p - q), o = [c[0]]; for (let i = 1; i < c.length; i++) o.push(...spread(c[i - 1], c[i], step).slice(1)); return o; };

// one bogie: two axles, four wheels, a cast frame, springs, axle boxes, brakes. y as in the car; its middle at z 0
function bogie(fine) {
  const b = new Bits(16000), seg = fine ? 32 : 12; b.is(IRON, 0.55);
  for (const z of [-AXLE, AXLE]) {
    b.tube([[-0.8, HUB, z], [0.8, HUB, z]], 0.08, fine ? 10 : 6, false);
    for (const s of [-1, 1]) {
      const p = fine ? [[0, -0.07], [0.12, -0.07], [0.13, -0.035], [0.36, -0.03], [0.385, -0.062], [0.475, -0.066], [0.489, -0.054], [0.487, -0.042], [0.468, -0.028], [WHEEL, -0.02, TREAD], [WHEEL - 0.006, 0.055, TREAD], [WHEEL - 0.014, 0.066, TREAD], [0.392, 0.064], [0.372, 0.028], [0.30, 0.012], [0.19, 0.022], [0.135, 0.05], [0.125, 0.09], [0, 0.092]] : [[0.1, -0.05], [0.487, -0.06], [0.487, -0.04], [WHEEL, -0.03], [WHEEL - 0.006, 0.06, TREAD], [0.385, 0.06], [0.36, 0.02], [0, 0.05]];
      b.open = 0.7; b.turned(p, s * 0.74, HUB, z, 0, seg, s); b.open = 0.55; b.tube([[s * 0.8, HUB, z], [s * 1.0, HUB, z]], 0.07, 8, false); b.open = 0.9; b.box(s * 1.05, HUB + 0.01, z, 0.24, 0.31, 0.25, fine ? 0.03 : 0); if (fine) { b.turned([[0.115, 0], [0.115, 0.03], [0.1, 0.045], [0.045, 0.05], [0.04, 0.065], [0, 0.065]], s * 1.165, HUB, z, 0, 14, s); for (const [y, w] of [[0.1, 0.09], [0.1, -0.09], [-0.1, 0.09], [-0.1, -0.09]]) b.turned([[0.017, 0], [0.017, 0.022], [0, 0.022]], s * 1.165, HUB + y, z + w, 0, 6, s); }
    }
  }
  const T = HUB + 0.36;
  for (const s of [-1, 1]) {
    const x = s * 1.05; b.open = 0.85;
    // the frame: a beam that dips between the axles, with legs down each side of the boxes
    b.plate([[-1.62, T + 0.10], [-1.62, T - 0.02], [-1.5, T - 0.05], [-0.95, T - 0.05], [-0.72, T + 0.13], [-1.2, T + 0.13]], 0, x - 0.055, x + 0.055); b.plate([[1.62, T + 0.10], [1.62, T - 0.02], [1.5, T - 0.05], [0.95, T - 0.05], [0.72, T + 0.13], [1.2, T + 0.13]], 0, x - 0.055, x + 0.055); b.plate([[-0.96, T - 0.05], [-0.72, T + 0.13], [0.72, T + 0.13], [0.96, T - 0.05], [0.62, T - 0.13], [-0.62, T - 0.13]], 0, x - 0.055, x + 0.055);
    if (fine) { b.box(x, T + 0.125, 0, 0.2, 0.028, 2.9, 0.008); b.box(x, T - 0.135, 0, 0.17, 0.024, 1.3, 0.006); }
    for (const z of [-AXLE, AXLE]) for (const e of [-1, 1]) b.plate([[z + e * 0.14, T - 0.03], [z + e * (0.29), T - 0.03], [z + e * 0.22, HUB - 0.19], [z + e * 0.14, HUB - 0.19]], 0, x - 0.06, x + 0.06);
    for (const z of [-AXLE, AXLE]) b.box(x, HUB - 0.2, z, 0.1, 0.035, 0.5, 0.006);
    if (!fine) { b.box(x, HUB - 0.02, 0, 0.12, 0.3, 0.6); continue; }
    // the bar from box to box, and the coil springs that stand on it
    const bar = (z) => [x * 0.86, HUB + 0.19 - 0.19 * smooth(0.35, 0.95, AXLE - Math.abs(z) + 0.1), z]; for (const o of [-0.05, 0.05]) b.sheet((u, v) => { const g = v * Math.PI * 2, p = bar(lerp(-1.36, 1.36, u)); return [p[0] + o + Math.cos(g) * 0.022, p[1] + Math.sin(g) * 0.055, p[2]]; }, 26, 8, false);
    for (const z of [-0.62, 0.62]) { const y0 = HUB + 0.035, y1 = T - 0.14, pts = []; for (let i = 0; i <= 60; i++) { const g = i / 60 * Math.PI * 2 * 4.5; pts.push([x * 0.9 + Math.cos(g) * 0.082, lerp(y0, y1, i / 60), z + Math.sin(g) * 0.082]); } b.tube(pts, 0.019, 6); b.turned([[0.12, 0], [0.12, 0.03], [0, 0.03]], x * 0.9, y0 - 0.02, z, 0, 4, s); b.box(x * 0.9, y0 - 0.012, z, 0.24, 0.025, 0.24, 0.006); }
    // leaf springs under the middle, their hangers, and the plank they carry
    for (let i = 0; i < 6; i++) { const l = 0.5 - i * 0.055, y = HUB - 0.03 - i * 0.021; for (const up of [1, -1]) b.sheet((u, v) => { const z = (u - 0.5) * 2 * l, g = v * 4; const o = [[-0.05, 0.008], [0.05, 0.008], [0.05, -0.008], [-0.05, -0.008], [-0.05, 0.008]], k = Math.min(3, Math.floor(g)), w = g - k; return [x * 1.0 + lerp(o[k][0], o[k + 1][0], w), y - 0.06 + up * (0.075 - 0.09 * (z * z) / 0.25 + i * 0.0) * 0.8 + lerp(o[k][1], o[k + 1][1], w) + (up > 0 ? 0 : 0.0), z]; }, 6, 4, false); }
    b.box(x, HUB - 0.03, 0, 0.14, 0.09, 0.12, 0.01); for (const z of [-0.36, 0.36]) b.tube([[x + s * 0.09, T - 0.1, z], [x + s * 0.09, HUB - 0.24, z * 0.95]], 0.017, 6);
    // brakes: shoes on both sides of each wheel, hangers, levers and rods
    b.open = 0.6; for (const z of [-AXLE, AXLE]) for (const e of [-1, 1]) { b.sheet((u, v) => { const g = (e > 0 ? 0 : Math.PI) + (u - 0.5) * 0.9 * e, o = [[0.468, -0.045], [0.468, 0.045], [0.525, 0.045], [0.525, -0.045], [0.468, -0.045]], k = Math.min(3, Math.floor(v * 4)), w = v * 4 - k, r = lerp(o[k][0], o[k + 1][0], w); return [s * 0.75 + lerp(o[k][1], o[k + 1][1], w), HUB + Math.sin(g) * r - 0.02, z + Math.cos(g) * r]; }, 7, 4, false); b.tube([[s * 0.75, HUB - 0.02, z + e * 0.52], [s * 0.78, T + 0.02, z + e * 0.56]], 0.018, 5); }
    b.tube([[s * 0.75, HUB - 0.12, -1.8], [s * 0.75, HUB - 0.12, 1.8]], 0.016, 6); b.tube([[s * 0.92, HUB + 0.02, -1.78], [s * 0.92, T - 0.02, -1.7], [s * 0.92, T + 0.02, 1.7]], 0.014, 5);
    for (let i = 0; i < 9; i++) b.turned([[0.016, 0], [0.016, 0.014], [0, 0.014]], x + s * 0.055, T + 0.04, (i - 4) * 0.33, 0, 6, s);
  }
  b.open = 0.35; b.box(0, T + 0.02, 0, 2.1, 0.24, 0.42, 0.03); for (const z of [-0.5, 0.5]) b.box(0, T - 0.02, z, 2.0, 0.18, 0.08, 0.01); for (const z of [-1.66, 1.66]) b.tube([[-1.05, T + 0.04, z], [1.05, T + 0.04, z]], 0.04, 7); b.turned([[0.32, 0], [0.32, 0.05], [0.2, 0.09], [0, 0.09]], 0, T + 0.2, 0, 0, 4, 1);
  return b;
}

// how the crash bent it. dents: [side (0: the roof), z, y (or x), how long, how high, how deep]; ends: how far each end is pushed in, [front, back]
function bender(dents, ends, own, seed) {
  const cuts = dents.map(([s, z, y, l, h, d], i) => ({ s, z, y, l, h, d, tilt: Math.sin(i * 7.3 + seed) * 0.5, w: 7 + (i * 5) % 6 }));
  return (p) => {
    const x = p[0], y = p[1], z = p[2]; let dx = 0, dy = 0, dz = 0, hit = false; const guard = own && x < 0 ? smooth(0.18, 0.42, y) * (1 - smooth(2.2, 2.33, y)) : 0;   // (near your windows: no deeper than 4 cm, and no sharp folds)
    for (const c of cuts) {
      const v = (z - c.z) / c.l; if (v > 1.5 || v < -1.5) continue; const k = c.s ? smooth(0.7, 1.7, x * c.s) : smooth(2.12, 2.8, y); if (k <= 0) continue; const w = ((c.s ? y : x) - c.y) / c.h + v * c.tilt, r2 = v * v + w * w; if (r2 > 2.25) continue; const r = Math.sqrt(r2);
      // a hollow with a sharp fold across it, a low lip round it, and ripples running out
      const deep = r < 1 ? (1 - r2) ** 2 : 0, fold = Math.exp(-Math.abs(w + 0.25 * Math.sin(v * 3 + c.w)) * 5) * Math.max(0, 1 - Math.abs(v)) * (guard ? 0.35 - 0.33 * guard : 0.35), lip = -0.10 * Math.exp(-(((r - 1.08) / 0.16) ** 2)), rip = 0.07 * Math.sin(r * c.w * 1.3 + v * 3) * Math.max(0, 1 - r / 1.5), m = c.d * k * (deep + fold + lip + rip); hit = true; if (c.s) dx -= c.s * m; else dy -= m;
    }
    if (guard) dx = lerp(dx, 0.036 * Math.tanh(dx / 0.036), guard);
    for (const s of [1, -1]) { const e = ends[s > 0 ? 0 : 1], t = smooth(HALF - 1.2 - 1.9 * e, HALF, z * s); if (t <= 0 || e <= 0) continue; hit = true; const g = z * s * 9 + x * 1.3; dz -= s * e * t * t * (1 + 0.35 * Math.sin(y * 2.3 + x * 1.7 + seed) + 0.25 * Math.sin(x * 4.1 + seed * 2)); dy += e * t * (0.13 * Math.sin(g + y) - 0.16 * t * smooth(1, 3, y)); dx += e * t * (0.12 * Math.sin(g * 1.1 + y * 2.6 + seed) * Math.sign(x || 1) * smooth(0.5, 1.5, Math.abs(x)) + 0.22 * t * Math.sin(seed * 3 + y * 0.8)); }
    if (hit) { p[0] = x + dx; p[1] = y + dy; p[2] = z + dz; } return hit;
  };
}

let templates = null;
// k: which car (1 is the engine); wins: its windows (train-shell.js: { side, u0, u1, s, t, door }); own: yours; near: yours or next to it; hurt: 0..1; seed.
// Gives { g, low, lit(v) }: g in the car's own metres (x across from its middle, y up from its floor, z along from its middle, front at +z: z = LEN / 2 - u);
// low: points of it that could touch the ground, [x, y, z]; lit: how brightly its windows are lit from inside (0 to 1.1)
export function makeCar({ k, wins, loco, own, near, hurt, seed }) {
  templates ||= { fine: bogie(true), plain: bogie(false) };
  const g = new THREE.Group(), r = dice(seed * 131 + 7), S = new Bits(near ? 90000 : 14000), IS = new Bits(near ? 16000 : 3000), G = new Bits(near ? 3000 : 800), full = own ? 1 : near ? 0.8 : 0, step = own ? 0.095 : near ? 0.16 : 0.46;
  const W = wins.map((w) => ({ ...w, z0: HALF - w.u1, z1: HALF - w.u0, zc: HALF - (w.u0 + w.u1) / 2 })), plain = W.filter((w) => !w.door), lo = Math.min(0.82, ...plain.map((w) => w.s)) - 0.13, hi = Math.max(1.82, ...plain.map((w) => w.t)) + 0.13, burnt = !own && !loco && r() < 0.16 ? 1 : 0;
  const U = { ...maps(), car: { value: new THREE.Vector4(r(), r(), burnt, 0.4 + r() * 0.6) }, band: { value: new THREE.Vector2(lo, hi) }, lit: { value: 0 } }, steelM = steel(U);
  const cat = own ? plain.filter((w) => w.side < 0).sort((a, b) => Math.abs((a.u0 + a.u1) / 2 - 14) - Math.abs((b.u0 + b.u1) / 2 - 14))[0] : null;
  // where it was hit, and where it slid
  const dents = []; if (own) { for (let i = 0; i < 7; i++) dents.push([-1, -10 + i * 3.2 + r() * 1.5, -0.45 + r() * 0.5, 0.5 + r() * 0.9, 0.35 + r() * 0.35, 0.07 + r() * 0.08]); for (let i = 0; i < 9; i++) dents.push([-1, -10.5 + i * 2.5 + r() * 1.2, 0.3 + r() * 1.8, 0.5 + r() * 0.8, 0.4 + r() * 0.5, 0.05 + r() * 0.05]); for (let i = 0; i < 5; i++) dents.push([0, -9 + i * 4.5 + r() * 2, -1.6 + r() * 0.6, 0.6 + r() * 0.8, 0.5 + r() * 0.4, 0.07 + r() * 0.12]); for (let i = 0; i < 4; i++) dents.push([1, -8 + i * 5 + r() * 2, 0.4 + r() * 1.5, 1 + r(), 0.7, 0.15 + r() * 0.15]); }
  else { const n = Math.round(6 + hurt * 7); for (let i = 0; i < n; i++) dents.push([r() < 0.3 ? 0 : r() < 0.6 ? -1 : 1, (r() - 0.5) * 21, r() < 0.5 ? r() * 0.8 - 0.4 : r() * 2, 0.5 + r() * 1.5, 0.45 + r() * 0.7, (0.06 + r() * 0.2) * (0.5 + hurt * 0.7)]); for (const d of dents) if (!d[0]) d[2] = (r() - 0.5) * 3; }
  const ends = own ? [0.42, 0.3] : [hurt * (0.35 + r() * 0.95), hurt * (0.25 + r() * 0.8)], bend = bender(dents, ends, own, seed % 17);
  const slides = [-1, 1].flatMap((s) => { const n = own ? (s < 0 ? 5 : 6) : 3 + Math.round(hurt * 4), a = []; for (let i = 0; i < n; i++) a.push([s, (r() - 0.5) * 20, s < 0 && own ? -0.5 + r() * r() * 0.75 : -0.5 + r() * r() * 2.4, 1 + r() * 3.6, 0.05 + r() * 0.16, 0.55 + r() * 0.5]); return a; });
  const scraped = (s, z, y) => { let w = 0; for (const [q, sz, sy, l, h, d] of slides) if (q === s) { const v = (z - sz) / l, u = (y - sy - v * 0.12) / h; if (v > -1 && v < 1 && u > -2 && u < 2) w = Math.max(w, d * Math.min(1, (1 - v * v) * 2.2) * Math.exp(-u * u)); } for (const [q, dz, dy, l, h, d] of dents) if (q === s) { const v = (z - dz) / l, u = (y - dy) / h, e = v * v + u * u; if (e < 1.4) w = Math.max(w, Math.min(0.42, d * 2.6) * Math.exp(-e * 2)); } return Math.min(1, w + 0.35 * smooth(HALF - 1.6 * (ends[z > 0 ? 0 : 1] + 0.2), HALF, Math.abs(z))); };
  // what has run down from the windows (below them), or come out over them (above)
  const runs = (s, z, y) => { let w = 0; for (const q of W) if (q.side === s && z > q.z0 - 0.12 && z < q.z1 + 0.12) { const e = 0.55 + 0.45 * smooth(0.3, 0.02, Math.min(Math.abs(z - q.z0), Math.abs(z - q.z1))), i = smooth(-0.12, 0.0, Math.min(z - q.z0, q.z1 - z)); w = Math.max(w, y < (q.s + q.t) / 2 ? i * e * Math.exp(-Math.max(0, q.s - y) * 1.5) : burnt * i * Math.exp(-Math.max(0, y - q.t) * 0.9)); } return w; };
  if (loco) engine(S, U); else { for (const s of [-1, 1]) side(s); roof(); for (const s of [1, -1]) end(s); under(); room(); }

  // ---------- a side: its sheets, with the openings cut; windows, doors ----------
  function side(s) {
    const mine = W.filter((w) => w.side === s), doors = mine.filter((w) => w.door), pad = 0.1, D = doors.map((w) => ({ ...w, d0: w.z0 - pad, d1: w.z1 + pad, top: 2.04 })), holes = [...mine.filter((w) => !w.door).map((w) => [w.z0, w.z1, w.s, w.t]), ...D.map((d) => [d.d0, d.d1, 0.02, d.top])];
    const zs = lines(-HALF, HALF, holes.flatMap((h) => [h[0], h[1]]), step), cut = holes.flatMap((h) => [h[2], h[3]]), rail = near ? [[lo - 0.215, 0], [lo - 0.209, 0.012], [lo - 0.081, 0.012], [lo - 0.075, 0], [hi + 0.06, 0], [hi + 0.066, 0.011], [hi + 0.134, 0.011], [hi + 0.14, 0]] : [];
    let ys = lines(SILL, EAVES - 0.09, cut, near ? step * 1.05 : 0.5).map((y) => [y, 0]).filter(([y]) => cut.some((c) => Math.abs(c - y) < 0.001) || !rail.some(([q], i) => i % 4 === 0 && y > q - 0.03 && y < rail[i + 3][0] + 0.03)); ys = [...ys, ...rail.filter(([y]) => y < EAVES - 0.1)].sort((a, b) => a[0] - b[0]); ys.push([EAVES - 0.085, 0.022], [EAVES, 0.03], [EAVES + 0.02, 0.05], [EAVES + 0.045, 0.05], [EAVES + 0.045, 0.035], [EAVES + 0.02, 0.0]);
    const X = (y, o) => (y > EAVES ? px(EAVES) : px(y)) + o;
    for (let j = 1; j < ys.length; j++) {
      const [y0, o0] = ys[j - 1], [y1, o1] = ys[j], x0 = X(y0, o0), x1 = X(y1, o1), l = Math.hypot(x1 - x0, y1 - y0) || 1, flat = o0 !== o1 || y0 === y1 || y1 < y0, N = (y) => { if (flat) return [(y1 - y0) / l, (x0 - x1) / l]; const d = (px(y + 0.01) - px(y - 0.01)) / 0.02, q = Math.hypot(1, d); return [1 / q, -d / q]; }, n0 = N(y0), n1 = N(y1), row = S.nv, ym = (y0 + y1) / 2;
      S.is(y0 > EAVES + 0.03 ? ROOF : PAINT); for (const z of zs) for (const [y, x, n] of [[y0, x0, n0], [y1, x1, n1]]) { S.worn = scraped(s, z, y); S.run = runs(s, z, y); S.v(x * s, y, z, n[0] * s, n[1], 0); }
      for (let i = 1; i < zs.length; i++) { const zm = (zs[i] + zs[i - 1]) / 2; if (holes.some((h) => zm > h[0] && zm < h[1] && ym > h[2] && ym < h[3])) continue; const a = row + (i - 1) * 2; S.quad(a, a + 1, a + 3, a + 2); }
    }
    // the angle along its foot, and the back of the sill
    S.is(IRON, 0.6); const X0 = px(SILL); for (let i = 1; i < zs.length; i += 1) { const a = zs[i - 1], b = zs[i]; S.face([X0 * s, SILL, a], [X0 * s, SILL, b], [(X0 - 0.1) * s, SILL, b], [(X0 - 0.1) * s, SILL, a], 0, -1, 0); if (near) { S.open = 0.35; S.face([(X0 - 0.018) * s, SILL + 0.014, a], [(X0 - 0.018) * s, SILL + 0.014, b], [(X0 - 0.018) * s, -0.16, b], [(X0 - 0.018) * s, -0.16, a], -s, 0, 0); S.open = 0.6; } }
    for (const w of mine) if (!w.door) opening(s, w, 0);
    for (const d of D) door(s, d);
  }
  // a window's frame, swept round the hole and back through the wall; its sill; what's left of its glass
  function opening(s, w, back) {
    const a = (w.z1 - w.z0) / 2, b = (w.t - w.s) / 2, yc = (w.s + w.t) / 2, rad = 0.075, n = near ? 6 : 2, ring = []; for (let q = 0; q < 4; q++) for (let i = 0; i <= n; i++) { const g = (q + i / n) * Math.PI / 2, c = Math.cos(g), e = Math.sin(g), sx = q === 0 || q === 3 ? 1 : -1, sy = q < 2 ? 1 : -1; ring.push([w.zc + sx * (a - rad), yc + sy * (b - rad), c, e]); } ring.push(ring[0]);
    const inn = back ? back + 0.05 : 0.15, prof = near ? [[0.062, 0], [0.058, 0.016], [0.014, 0.021], [0.002, 0.012], [0, -0.028], [-0.016, -0.033], [-0.016, -0.062], [0, -0.066], [0, -inn]] : [[0.05, 0], [0.045, 0.014], [0, 0.008], [0, -inn]];
    for (let j = 1; j < prof.length; j++) {
      const [o0, h0] = prof[j - 1], [o1, h1] = prof[j], l = Math.hypot(o1 - o0, h1 - h0), no = (h0 - h1) / l * -1, nh = (o0 - o1) / l; let was = 0;
      ring.forEach(([z, y, c, e], i) => { let p = 0; for (const [o, h] of [[o0, h0], [o1, h1]]) { S.is(SASH, clamp(0.95 + h * 5.5, 0.2, 1), h > 0.01 ? 0.18 : 0); const Y = y + e * (rad + o); p = S.v((px(Y) - back + h) * s, Y, z + c * (rad + o), nh * s, e * no, c * no); } if (i) S.quad(was - 1, was, p, p - 1); was = p; });
    }
    if (near && !back) { S.is(SASH, 1, 0.25); const y = w.s - 0.012, x = px(w.s); S.plate([[(x - 0.02) * s, y + 0.012], [(x + 0.045) * s, y + 0.002], [(x + 0.047) * s, y - 0.016], [(x - 0.02) * s, y - 0.022]], 2, w.z0 - 0.075, w.z1 + 0.075); }
    pane(s, w, a, b, yc, back);
  }
  function pane(s, w, a, b, yc, back) {
    const gone = own && w.side < 0, q = r(), state = gone ? 3 : q < (near ? 0.36 : 0.6) ? 0 : q < (near ? 0.62 : 0.66) ? 1 : 2, x = (y) => (px(y) - back - 0.047) * s, hy = (r() - 0.5) * b, hz = (r() - 0.5) * a, id = r(), put = (z, y, e) => { G.is(0, e, state ? 1 : 0); const i = G.v(x(y), y, z, s, 0, 0); G.W[i * 3] = z - w.zc - hz; G.W[i * 3 + 1] = y - yc - hy; G.W[i * 3 + 2] = id; return i; };
    if (state < 2) { G.quad(put(w.zc - a, yc - b, 0), put(w.zc + a, yc - b, 0), put(w.zc + a, yc + b, 0), put(w.zc - a, yc + b, 0)); return; }
    // broken: teeth of all lengths left round the edge. (Where the cats climb out, next to nothing along the bottom)
    const n = near ? (gone ? 34 : 20) : 10, out = [], inn = [], lean = r() * 6.28; let run = r(); for (let i = 0; i < n; i++) { const g = (i + r() * 0.7) / n * Math.PI * 2, c = Math.cos(g), e = Math.sin(g), m = Math.min(a / Math.max(1e-4, Math.abs(c)), b / Math.max(1e-4, Math.abs(e))); run = r() < 0.4 ? r() : run; let f = state === 3 ? 0.985 - (run > 0.62 ? r() * 0.42 : r() * 0.05) : 0.96 - clamp((0.42 + 0.34 * Math.sin(g + lean)) * (0.35 + run * 0.9) * (i % 2 ? 1.25 : 0.55 + r() * 0.5), 0.02, 0.86); if (w === cat || (cat && w.zc === cat.zc && w.side === cat.side)) if (e < -0.25) f = Math.max(f, 0.965); out.push([c * m, e * m]); inn.push([c * m * f, e * m * f]); }
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; if (out[i][0] * out[j][0] < 0 === false && Math.abs(Math.abs(out[i][0]) - a) < 1e-6 !== Math.abs(Math.abs(out[j][0]) - a) < 1e-6) { const k = [Math.sign(out[i][0]) * a, Math.sign(out[i][1] + out[j][1]) * b]; G.tri(put(w.zc + out[i][0], yc + out[i][1], 0), put(w.zc + k[0], yc + k[1], 0), put(w.zc + out[j][0], yc + out[j][1], 0)); }
      const P = (p, e) => put(w.zc + p[0], yc + p[1], e); G.quad(P(out[i], 0), P(out[j], 0), P(inn[j], 0), P(inn[i], 0));
      if (near) { const e = (p, d) => { G.is(0, 1, 0); const y = yc + p[1], v = G.v(x(y) - s * d, y, w.zc + p[0], s * 0.6, 0.5, 0.3); G.W[v * 3 + 2] = id; return v; }; G.quad(e(inn[i], 0), e(inn[j], 0), e(inn[j], 0.007), e(inn[i], 0.007)); } }
  }
  // a door in its recess, with its window; rails to hold on each side; steps under it
  function door(s, d) {
    const deep = 0.095, y0 = 0.02, y1 = d.top, X = (y, h) => (px(y) - h) * s; S.is(PAINT, 0.8);
    for (const [z, n] of [[d.d0, 1], [d.d1, -1]]) { S.is(PAINT, 0.6, 0.3); S.face([X(y0, 0), y0, z], [X(y1, 0), y1, z], [X(y1, deep), y1, z], [X(y0, deep), y0, z], 0, 0, n); } S.face([X(y1, 0), y1, d.d0], [X(y1, 0), y1, d.d1], [X(y1, deep), y1, d.d1], [X(y1, deep), y1, d.d0], 0, -1, 0); S.is(RAIL, 0.9, 0.5); S.face([X(y0, -0.02), y0, d.d0], [X(y0, -0.02), y0, d.d1], [X(y0, deep), y0, d.d1], [X(y0, deep), y0, d.d0], 0, 1, 0);
    const zs = lines(d.d0, d.d1, [d.z0, d.z1], near ? 0.12 : 0.6), ys = lines(y0, y1, [d.s, d.t], near ? 0.12 : 0.6), at = S.nv; S.is(PAINT, 0.85, 0.12); for (const y of ys) for (const z of zs) { S.run = runs(s, z, y); S.v(X(y, deep), y, z, s, 0, 0); } for (let j = 1; j < ys.length; j++) for (let i = 1; i < zs.length; i++) { const zm = (zs[i] + zs[i - 1]) / 2, ym = (ys[j] + ys[j - 1]) / 2; if (zm > d.z0 && zm < d.z1 && ym > d.s && ym < d.t) continue; const a = at + (j - 1) * zs.length + i - 1; S.quad(a, a + 1, a + 1 + zs.length, a + zs.length); }
    opening(s, d, deep); if (!near) { S.is(IRON, 0.8); for (const y of [-0.72, -1.0]) S.box(s * 1.74, y, d.zc, 0.26, 0.035, 0.8); return; }
    S.is(PAINT, 0.85, 0.2); S.box(X(0.5, deep - 0.008), 0.48, d.zc, 0.022, 0.66, 0.62, 0.008); S.is(RAIL, 0.9); S.tube([[X(0.95, deep), 0.95, d.z0 + 0.03], [X(0.95, deep - 0.05), 0.95, d.z0 + 0.03], [X(0.95, deep - 0.05), 0.95, d.z0 + 0.15]], 0.011, 6);
    S.is(RAIL, 1); for (const z of [d.d0 - 0.075, d.d1 + 0.075]) { const p = []; for (let i = 0; i <= 10; i++) { const y = lerp(0.12, 1.62, i / 10), bent = own ? 0 : Math.sin(i / 10 * Math.PI) * 0.03 * hurt; p.push([X(y, -0.065 - bent), y, z]); } S.tube([[X(0.12, 0.01), 0.12, z], [X(0.12, -0.05), 0.12, z], ...p, [X(1.62, -0.05), 1.62, z], [X(1.62, 0.01), 1.62, z]], 0.0145, 8); for (const y of [0.12, 1.62]) S.turned([[0.036, 0], [0.036, 0.008], [0.02, 0.014], [0, 0.014]], X(y, 0), y, z, 0, 10, s); }
    S.is(IRON, 0.85, 0.2); for (const e of [-1, 1]) S.plate([[s * 1.9, SILL + 0.05], [s * 1.5, SILL + 0.05], [s * 1.62, -1.1], [s * 1.93, -1.1]], 2, d.zc + e * 0.43, d.zc + e * 0.445); for (const y of [-0.66, -0.88, -1.08]) { S.box(s * 1.765, y, d.zc, 0.27, 0.022, 0.87, 0.004); S.box(s * 1.9, y + 0.0, d.zc, 0.02, 0.05, 0.87, 0.004); }
  }

  // ---------- the roof ----------
  function roof() {
    const n = near ? 26 : 12, zs = spread(-HALF, HALF, near ? step * 1.8 : 0.9), at = S.nv, arc = []; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI, p = roofAt(a), q = roofAt(Math.min(Math.PI, a + 0.01)), o = roofAt(Math.max(0, a - 0.01)), l = Math.hypot(q[0] - o[0], q[1] - o[1]); arc.push([...p, (q[1] - o[1]) / l, -(q[0] - o[0]) / l]); }
    S.is(ROOF); for (const z of zs) for (const p of arc) { S.worn = Math.abs(p[0]) > 1.5 ? 0.35 * scraped(Math.sign(p[0]), z, 1.9) : 0; S.v(p[0], p[1], z, p[2], p[3], 0); } for (let i = 1; i < zs.length; i++) for (let j = 0; j < n; j++) { const a = at + (i - 1) * (n + 1) + j; S.quad(a, a + 1, a + n + 2, a + n + 1); }
    if (!near) { for (let i = 0; i < 8; i++) for (const x of [-0.8, 0.8]) S.box(x, 2.98, -9.6 + i * 2.75, 0.36, 0.2, 0.3); return; }
    // battens over its joints; ventilators; a hatch and a flue
    for (let z = -10.8; z < 11; z += 1.2) { const o = S.nv; for (let i = 0; i <= n; i++) { const p = arc[i]; for (const [d, h, nz] of [[-0.03, 0, -0.6], [-0.022, 0.016, -0.35], [0.022, 0.016, 0.35], [0.03, 0, 0.6]]) S.v(p[0] + p[2] * h, p[1] + p[3] * h, z + d, p[2] * 0.85, p[3] * 0.85, nz); } for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { const a = o + i * 4 + j; S.quad(a, a + 1, a + 5, a + 4); } }
    for (let i = 0; i < 9; i++) for (const x of [-0.92, 0.92]) { if (r() < 0.16) continue; const z = -9.7 + i * 2.4 + (x > 0 ? 0.4 : 0), y = 2.92; S.is(ROOF, 1, 0.1); S.box(x, y + 0.04, z, 0.2, 0.16, 0.26, 0.015); S.plate([[x - 0.25, y + 0.1], [x - 0.18, y + 0.19], [x + 0.18, y + 0.19], [x + 0.25, y + 0.1], [x + 0.2, y + 0.085], [x - 0.2, y + 0.085]], 2, z - 0.2, z + 0.2); }
    S.box(0.1, 3.04, 4.4, 0.7, 0.07, 0.9, 0.02); S.tube([[-0.35, 2.95, -6.6], [-0.35, 3.3, -6.6]], 0.075, 12); S.tube([[-0.35, 3.31, -6.6], [-0.35, 3.34, -6.6]], 0.14, 12);
  }

  // ---------- an end: the wall, the way through and its bellows, buffers, coupling, hoses ----------
  function end(s) {
    const z = HALF * s, half = (y) => { if (y <= EAVES) return px(y); let a = 0, b = Math.PI / 2; for (let i = 0; i < 14; i++) { const m = (a + b) / 2; if (roofAt(m)[1] < y) a = m; else b = m; } return Math.min(roofAt(a)[0], px(EAVES)); }, ys = lines(SILL, 3.01, [0, 2.05, EAVES], near ? 0.17 : 0.6), n = near ? 9 : 3, xs = []; for (let i = -n; i <= n; i++) xs.push(i / n); const cols = [...xs.filter((x) => x < 0), 0, ...xs.filter((x) => x > 0)];
    const at = S.nv, w = 0.42, X = (c, y) => { const a = Math.abs(c), h = half(y), m = a <= 1 / n ? a * n * w : lerp(w, h, (a - 1 / n) / (1 - 1 / n)); return Math.sign(c) * Math.min(m, h); }; S.is(PAINT); for (const y of ys) for (const c of cols) { S.worn = 0.15 + 0.5 * ends[s > 0 ? 0 : 1] * Math.abs(Math.sin(c * 5 + y * 3 + seed)); S.v(X(c, y), y, z, 0, 0, s); } for (let j = 1; j < ys.length; j++) for (let i = 1; i < cols.length; i++) { const ym = (ys[j] + ys[j - 1]) / 2, cm = (cols[i] + cols[i - 1]) / 2; if (Math.abs(cm) < 1 / n && ym > 0 && ym < 2.05) continue; const a = at + (j - 1) * cols.length + i - 1; S.quad(a, a + 1, a + 1 + cols.length, a + cols.length); }
    S.is(DARK, 0.15); S.face([-w, 0, z - s * 0.12], [w, 0, z - s * 0.12], [w, 2.05, z - s * 0.12], [-w, 2.05, z - s * 0.12], 0, 0, s); S.is(PAINT, 0.4, 0.2); for (const x of [-1, 1]) S.face([x * w, 0, z], [x * w, 2.05, z], [x * w, 2.05, z - s * 0.12], [x * w, 0, z - s * 0.12], -x, 0, 0);
    // the bellows: folds of canvas round the way through, and the steel face it ends in
    const ring = []; for (let q = 0; q < 4; q++) for (let i = 0; i <= 3; i++) { const g = (q + i / 3) * Math.PI / 2; ring.push([(q === 0 || q === 3 ? 1 : -1) * (w + 0.0), 1.06 + (q < 2 ? 1 : -1) * 0.96, Math.cos(g), Math.sin(g)]); } ring.push(ring[0]); const m = near ? 14 : 2, bow = 0.34 * (own ? 0.7 : 0.4 + r() * 0.6), drop = own ? 0.05 : r() * 0.25;
    for (let j = 0; j < m; j++) { let was = 0; const o0 = 0.09 + (near ? (j % 2) * 0.075 : 0.04), o1 = 0.09 + (near ? ((j + 1) % 2) * 0.075 : 0.04), z0 = j / m * bow, z1 = (j + 1) / m * bow; ring.forEach(([x, y, c, e], i) => { S.is(CANVAS, 0.75); const q = (z1 - z0) / Math.hypot(z1 - z0, o1 - o0), t = -(o1 - o0) / Math.hypot(z1 - z0, o1 - o0); S.v(x + c * o0, y + e * o0 - drop * (z0 / bow) ** 2, z + s * z0, c * q, e * q, t * s); const p = S.v(x + c * o1, y + e * o1 - drop * (z1 / bow) ** 2, z + s * z1, c * q, e * q, t * s); if (i) S.quad(was - 1, was, p, p - 1); was = p; }); }
    if (near) { S.is(IRON, 0.9, 0.35); const zf = z + s * (bow + 0.015); for (const x of [-1, 1]) S.box(x * (w + 0.1), 1.03 - drop, zf, 0.15, 2.2, 0.03, 0.006); S.box(0, 2.13 - drop, zf, 1.2, 0.14, 0.03, 0.006); S.box(0, -0.07 - drop, zf, 1.2, 0.12, 0.05, 0.006); }
    S.is(IRON, 0.8, 0.2); S.box(0, -0.42, z - s * 0.05, 3.5, 0.3, 0.16, near ? 0.02 : 0); for (const x of [-0.92, 0.92]) { S.turned([[0.13, 0], [0.13, 0.05], [0.095, 0.06], [0.095, 0.24], [0.06, 0.24], [0.06, 0.4], [0.235, 0.4], [0.235, 0.425], [0.19, 0.442, RAIL], [0, 0.452, RAIL]], x, -0.52, z, 2, near ? 22 : 8, s); } S.box(0, -0.62, z + s * 0.16, 0.2, 0.24, 0.5, near ? 0.03 : 0); if (!near) return;
    S.plate([[-0.17, -0.48], [0.1, -0.48], [0.2, -0.56], [0.2, -0.7], [0.08, -0.78], [-0.17, -0.78]], 2, z + s * 0.38, z + s * 0.62); S.box(-0.12, -0.63, z + s * 0.68, 0.1, 0.27, 0.16, 0.02); for (const [x, l] of [[-0.42, 0.5], [0.36, 0.42], [0.52, 0.36]]) { const p = []; for (let i = 0; i <= 12; i++) { const u = i / 12; p.push([x + 0.1 * u * Math.sin(seed + x * 9), -0.5 - l * Math.sin(u * 2.5) * 0.9, z + s * (0.04 + 0.34 * u)]); } S.is(CANVAS, 0.8); S.tube(p, 0.024, 7); S.is(IRON, 0.8); S.tube([p[12], [p[12][0], p[12][1] - 0.05, p[12][2] + s * 0.06]], 0.034, 7); }
    S.is(RAIL, 1); for (const x of [-1.5, 1.5]) S.tube([[x, 0.2, z], [x, 0.2, z + s * 0.07], [x, 1.7, z + s * 0.07], [x, 1.7, z]], 0.0145, 7); for (let i = 0; i < 6; i++) S.tube([[1.05, 0.3 + i * 0.36, z], [1.05, 0.3 + i * 0.36, z + s * 0.07], [1.38, 0.3 + i * 0.36, z + s * 0.07], [1.38, 0.3 + i * 0.36, z]], 0.011, 6);
    // sheets torn off its corners
    if (!own && hurt > 0.6) for (let i = 0; i < 3; i++) { const e = i % 2 ? 1 : -1, y = 0.2 + r() * 1.7, l = 0.5 + r() * 0.7, h = 0.25 + r() * 0.4, c = 0.6 + r() * 1.6; S.is(PAINT, 0.9, 0.55); S.sheet((u, v) => [e * (px(y) + 0.02 + u * u * l * 0.7 * c * 0.6), y + (v - 0.5) * h * (1 - u * 0.5 + 0.12 * Math.sin(u * 17 + i)) - u * u * 0.2, z - s * (0.5 - u * l * Math.cos(u * c))], 9, 4, true); }
  }

  // ---------- underneath ----------
  function under() {
    S.is(IRON, 0.25); const F = -0.16; for (let z = -HALF; z < HALF - 0.1; z += 2.3) S.face([-1.7, F, z], [1.7, F, z], [1.7, F, z + 2.3], [-1.7, F, z + 2.3], 0, -1, 0);
    // the backbone: two deep girders, deepest in the middle; the ribs out from it to the sides
    const deep = (z) => F - 0.3 - 0.36 * smooth(6.6, 4.3, Math.abs(z)), zs = near ? spread(-HALF, HALF, 1.15) : [-HALF, -6.6, -4.4, 4.4, 6.6, HALF]; for (const x of [-0.3, 0.3]) for (let i = 1; i < zs.length; i++) { const a = zs[i - 1], b = zs[i], s = Math.sign(x); S.open = 0.4; S.face([x, F, a], [x, F, b], [x, deep(b), b], [x, deep(a), a], s, 0, 0); S.face([x - s * 0.02, F, a], [x - s * 0.02, F, b], [x - s * 0.02, deep(b), b], [x - s * 0.02, deep(a), a], -s, 0, 0); S.open = 0.6; for (const [d, n] of [[0, -1], [0.025, 1]]) S.face([x - 0.1, deep(a) + d, a], [x + 0.1, deep(a) + d, a], [x + 0.1, deep(b) + d, b], [x - 0.1, deep(b) + d, b], 0, n, 0); S.face([x + s * 0.1, deep(a), a], [x + s * 0.1, deep(b), b], [x + s * 0.1, deep(b) + 0.025, b], [x + s * 0.1, deep(a) + 0.025, a], s, 0, 0); }
    for (let z = -6.2; z < 6.3; z += near ? 1.55 : 3.1) for (const s of [-1, 1]) { S.open = 0.45; S.plate([[s * 0.3, F], [s * 1.74, F], [s * 1.74, F - 0.17], [s * 0.3, F - 0.42]], 2, z - 0.012, z + 0.012); if (near) S.plate([[s * 0.3, F - 0.42], [s * 1.74, F - 0.17], [s * 1.74, F - 0.187], [s * 0.3, F - 0.437]], 2, z - 0.07, z + 0.07); }
    // rods from end to end that keep it from sagging, over posts
    S.open = 0.65; for (const x of [-1.42, 1.42]) { const y = -0.98; S.tube([[x, -0.24, 6.5], [x, y, 2.3], [x, y, -2.3], [x, -0.24, -6.5]], 0.022, near ? 7 : 4); for (const z of [-2.3, 2.3]) S.box(x, (y + F) / 2, z, 0.09, F - y, 0.09, near ? 0.01 : 0); if (near) S.tube([[x, y, -0.16], [x, y, 0.16]], 0.036, 8); }
    if (!near) { for (const [x, z, l] of [[-1.35, 1.0, 1.8], [-1.35, -3.4, 1.5], [1.35, 3.2, 1.8], [1.35, -1.2, 2.0]]) S.box(x, -0.55, z, 0.62, 0.62, l); return bogies(); }
    // boxes for the batteries, with doors, hinges and catches; tanks in straps; the dynamo; the brake's cylinder
    const chest = (x, z, l, h, w = 0.7) => { const s = Math.sign(x), o = x + s * w / 2, n = Math.max(1, Math.round(l / 0.75)); S.is(IRON, 0.8, 0.12); S.box(x, F - 0.05 - h / 2, z, w, h, l, 0.018); for (let i = 0; i < n; i++) { const c = z + (i + 0.5 - n / 2) * l / n, d = l / n - 0.09; S.open = 0.95; S.worn = 0.2; S.box(o, F - 0.05 - h / 2, c, 0.035, h - 0.1, d, 0.012); for (const e of [-0.3, 0.3]) S.tube([[o + s * 0.022, F - 0.09, c + e * d - 0.05], [o + s * 0.022, F - 0.09, c + e * d + 0.05]], 0.016, 6); S.is(RAIL, 0.9); S.box(o + s * 0.03, F - h + 0.06, c, 0.03, 0.09, 0.05, 0.006); S.is(IRON, 0.95, 0.1); for (let j = 0; j < 5; j++) S.plate([[o + s * 0.017, F - 0.2 - j * 0.045], [o + s * 0.034, F - 0.215 - j * 0.045], [o + s * 0.017, F - 0.232 - j * 0.045]], 2, c - d * 0.3, c + d * 0.3); } };
    const tank = (x, y, z, l, R) => { S.is(IRON, 0.7, 0.08); S.turned([[0, -l / 2 - R * 0.35], [R * 0.6, -l / 2 - R * 0.28], [R * 0.92, -l / 2 - R * 0.1], [R, -l / 2], [R, l / 2], [R * 0.92, l / 2 + R * 0.1], [R * 0.6, l / 2 + R * 0.28], [0, l / 2 + R * 0.35]], x, y, z, 2, 22); for (const e of [-0.32, 0.32]) { S.turned([[R + 0.008, -0.03], [R + 0.008, 0.03], [R, 0.03]], x, y, z + e * l, 2, 22); for (const q of [-1, 1]) S.tube([[x + q * (R + 0.01), y, z + e * l], [x + q * (R + 0.01), F, z + e * l]], 0.012, 5); } };
    chest(-1.42, 0.9, 2.2, 0.66); chest(-1.36, -4.0, 1.25, 0.52); chest(1.42, 2.9, 1.9, 0.6); chest(1.4, -1.0, 1.6, 0.66); tank(-1.2, -0.52, -1.9, 1.5, 0.23); tank(-1.05, -0.44, 4.3, 1.7, 0.19); tank(1.05, -0.5, -4.2, 2.0, 0.27); tank(0.72, -0.62, 0.6, 1.1, 0.17); S.is(IRON, 0.7); S.turned([[0.06, -0.42], [0.2, -0.4], [0.24, -0.3], [0.24, 0.3], [0.2, 0.4], [0.06, 0.42], [0.06, 0.6], [0.13, 0.6], [0.13, 0.7], [0, 0.7]], -0.95, -0.62, 5.85, 2, 20);
    // pipes and cables: along, across, and hanging where they've been pulled out
    const along = (x, y, R, w, z0 = -10.6, z1 = 10.6) => { const p = []; for (let i = 0; i <= 26; i++) { const z = lerp(z0, z1, i / 26); p.push([x + w * Math.sin(z * 0.9 + x * 7), y + w * 0.6 * Math.sin(z * 1.7 + y * 9), z]); } S.is(IRON, 0.6); S.tube(p, R, 7); }; along(-0.62, -0.42, 0.03, 0.02); along(-0.72, -0.36, 0.019, 0.03); along(-1.66, -0.28, 0.024, 0.01, -6.9, 6.9); along(-1.72, -0.35, 0.013, 0.016, -6.9, 6.9); along(0.6, -0.4, 0.03, 0.02); along(1.62, -0.3, 0.02, 0.012, -7, 7);
    const hang = (x, z, l, d, R, kind = CANVAS) => { const p = []; for (let i = 0; i <= 14; i++) { const u = i / 14; p.push([x + d * 0.3 * Math.sin(u * 4 + z), F - 0.05 - l * Math.sin(u * Math.PI * 0.62), z + d * u + 0.05 * Math.sin(u * 9)]); } S.is(kind, 0.8); S.tube(p, R, 6); }; hang(-1.6, -2.7, 0.75, 0.9, 0.013); hang(-1.5, 2.6, 0.5, 1.2, 0.016); hang(-1.1, 5.1, 0.85, -0.6, 0.012); hang(-1.75, -5.6, 0.95, 0.45, 0.022, IRON); hang(1.3, 0.6, 0.6, 1, 0.014); for (let i = 0; i < 4; i++) hang(-1.0 - r() * 0.7, -6 + r() * 12, 0.25 + r() * 0.35, 0.5 + r() * 0.8, 0.009);
    for (const z of [-6.5, 6.5]) S.box(0, -0.42, z, 0.5, 0.06, 0.5, 0.01); bogies();
  }
  function bogies() {
    S.bend(bend); const T = near ? templates.fine : templates.plain, lost = near && !own ? (r() < 0.5 ? 1 : -1) : hurt > 0.9 && k > 1 && r() < 0.5 ? 1 : 0;
    for (const s of [1, -1]) {
      const M = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0, own ? (s > 0 ? 0.07 : -0.03) : (r() - 0.5) * 0.35 * hurt, own ? 0.02 : (r() - 0.5) * 0.08)).setPosition(0, 0, BOGIE * s); if (s !== lost) { S.add(T, M); continue; }
      // torn off: it lies on the grass, dug in along one side, whichever way the car lies
      const b = new Bits(1); b.add(T, new THREE.Matrix4()); const m = b.mesh(steelM), x = -5.6 - r() * 2.4, z = s * 5 + (r() - 0.5) * 6, e = new THREE.Euler(0.16, 0.9 + r() * 1.2, (r() < 0.5 ? 1 : -1) * 0.4, 'YXZ'), to = new THREE.Matrix4(), back = new THREE.Matrix4(); m.matrixAutoUpdate = false; m.name = 'bogie';
      const own0 = m.updateMatrixWorld; m.updateMatrixWorld = function (f) { const p = g.matrixWorld.elements; to.makeRotationFromEuler(e).setPosition(CX + x, GROUND + 0.22, p[14] + z).multiply(back.makeTranslation(0, -HUB, 0)); this.matrix.copy(back.copy(g.matrixWorld).invert()).multiply(to); this.matrixWorldNeedsUpdate = true; own0.call(this, true); }; g.add(m);
    }
  }

  // ---------- the room behind the windows ----------
  function room() {
    const light = (x, y, z) => { if (!near) return 0.10; let l = 0.03; for (const w of W) { const d2 = (x - w.side * IN) ** 2 + (y - 1.3) ** 2 + (z - w.zc) ** 2; if (d2 < 9) l += 0.11 * (w.z1 - w.z0) * (w.t - w.s) / (d2 + 0.35); } return Math.min(0.5, l); }, put = (kind, p, n, k = 1) => { IS.is(kind, light(...p) * k); return IS.v(...p, ...n); }, sleeper = (k >= 3 && k <= 8) || (k >= 15 && k <= 18), Y1 = 2.15, step = near ? 0.4 : 3;
    const vault = (x) => Y1 + 0.24 * (1 - (x / IN) ** 2), flat = (kind, zs, us, at, n, hole) => { const o = IS.nv; for (const u of us) for (const z of zs) put(kind, at(u, z), n); for (let j = 1; j < us.length; j++) for (let i = 1; i < zs.length; i++) { if (hole && hole((zs[i] + zs[i - 1]) / 2, (us[j] + us[j - 1]) / 2)) continue; const a = o + (j - 1) * zs.length + i - 1; IS.quad(a, a + 1, a + 1 + zs.length, a + zs.length); } }, E = HALF - 0.14, zs = spread(-E, E, step);
    for (const s of [-1, 1]) { const mine = W.filter((w) => w.side === s), z = lines(-E, E, mine.flatMap((w) => [w.z0, w.z1]), step), y = lines(0, Y1 + 0.01, mine.flatMap((w) => [w.s, w.t]), near ? 0.3 : 2.2); flat(WOOD, z, y, (u, q) => [IN * s, u, q], [-s, 0, 0], (q, u) => mine.some((w) => q > w.z0 && q < w.z1 && u > w.s && u < w.t)); }
    flat(CEILING, zs, spread(-IN, IN, near ? 0.3 : 0.9), (u, z) => [u, vault(u), z], [0, -1, 0]); flat(CARPET, zs, spread(-IN, IN, near ? 0.45 : 3.6), (u, z) => [u, 0, z], [0, 1, 0]);
    // walls across it, and in a sleeping car the one along the corridor
    const cross = [-E, E]; for (let z = -8.6; z < 9; z += sleeper ? 2.5 : 5.75) cross.push(z); const xc = -0.865; if (sleeper) flat(WOOD, zs, lines(0, 2.4, [], near ? 0.35 : 2.4), (u, z) => [xc, Math.min(u, vault(xc)), z], [-1, 0, 0]);
    for (const z of cross) { if (W.some((w) => z > w.z0 - 0.05 && z < w.z1 + 0.05) && Math.abs(z) < E) continue; const a = sleeper && Math.abs(z) < E ? xc : -IN; if (near) for (const x of spread(a, IN, 0.6).slice(1)) for (const y of [0.55, 1.1, 1.65, 2.2]) { const x0 = x - (IN - a) / Math.round((IN - a) / 0.6), t = y > 2 ? [vault(x0), vault(x)] : [y, y]; IS.quad(put(WOOD, [x0, y - 0.55, z], [0, 0, 1]), put(WOOD, [x, y - 0.55, z], [0, 0, 1]), put(WOOD, [x, t[1], z], [0, 0, 1]), put(WOOD, [x0, t[0], z], [0, 0, 1])); } else IS.quad(put(WOOD, [a, 0, z], [0, 0, 1]), put(WOOD, [IN, 0, z], [0, 0, 1]), put(WOOD, [IN, 2.3, z], [0, 0, 1]), put(WOOD, [a, 2.3, z], [0, 0, 1])); }
    for (let i = 0; i < 8; i++) { const z = (i - 3.5) * LAMPS; IS.is(LAMP, 0.15); if (near) { IS.sheet((u, v) => { const g = v * Math.PI * 2, R = 0.15 * Math.sin(u * Math.PI / 2); return [Math.cos(g) * R, vault(0) - 0.02 - 0.09 * Math.cos(u * Math.PI / 2), z + Math.sin(g) * R]; }, 5, 14, false, null); IS.is(BRASS, 0.2); IS.tube([...Array(17)].map((_, j) => [Math.cos(j * Math.PI / 8) * 0.155, vault(0) - 0.022, z + Math.sin(j * Math.PI / 8) * 0.155]), 0.014, 6, false); } else IS.box(0, vault(0) - 0.05, z, 0.24, 0.07, 0.24); }
    if (near) furnish(sleeper); IS.bend(bend);
  }
  function furnish(sleeper) {
    const swing = own ? Math.tan(PITCHED) : 0;       // (cloth hangs straight down, however the car leans)
    // ribs over the ceiling, and a moulding along where it meets the walls
    for (let z = -10.06; z < 10.5; z += LAMPS / 2) { const o = IS.nv; IS.is(WOOD, 0.16); for (let i = 0; i <= 12; i++) { const x = lerp(-1.78, 1.78, i / 12), y = 2.15 + 0.24 * (1 - (x / IN) ** 2); for (const [d, h, ny, nz] of [[-0.05, 0, 0, -1], [-0.05, -0.05, -0.5, -0.8], [0.05, -0.05, -0.5, 0.8], [0.05, 0, 0, 1]]) IS.v(x, y + h, z + d, 0, ny, nz); } for (let i = 0; i < 12; i++) for (let j = 0; j < 3; j++) { const a = o + i * 4 + j; IS.quad(a, a + 1, a + 5, a + 4); } }
    for (const s of [-1, 1]) IS.box(s * 1.76, 2.13, 0, 0.09, 0.08, 22.4, 0.02);
    // racks for luggage, high along both sides: brackets, rails, a net's edge
    for (const s of [-1, 1]) { IS.is(BRASS, 0.16); for (const [x, y] of [[1.46, 1.94], [1.55, 1.925], [1.64, 1.91], [1.72, 1.9], [1.45, 2.0]]) IS.tube([[s * x, y, -10.4], [s * x, y, 10.4]], 0.0085, 5); for (let z = -10.2; z < 10.3; z += 1.2) if (!W.some((w) => w.side === s && Math.abs(z - w.zc) < (w.z1 - w.z0) / 2)) IS.tube([[s * IN, 1.84, z], [s * 1.6, 1.86, z], [s * 1.45, 1.93, z], [s * 1.45, 2.01, z]], 0.012, 5); }
    for (const s of sleeper ? [1] : [-1, 1]) for (let z = -8; z < 9; z += 2.1) { if (r() < 0.3) continue; IS.is(PLUSH, 0.14); IS.box(s * 1.15, 0.42, z, 1.05, 0.18, 0.5, 0.05); IS.box(s * 1.15, 0.82, z - 0.28, 1.05, 0.86, 0.14, 0.05); IS.is(WOOD, 0.12); IS.box(s * 1.15, 1.26, z - 0.28, 1.08, 0.05, 0.17, 0.015); IS.box(s * 1.15, 0.2, z, 0.95, 0.3, 0.42, 0.01); }
    let out = 0; for (const w of W) {
      if (w.door) continue; const s = w.side, top = w.t + 0.09, xr = IN - 0.07, sw = s < 0 ? swing : 0; IS.is(BRASS, 0.25); IS.tube([[s * xr, top, w.z0 - 0.12], [s * xr, top, w.z1 + 0.12]], 0.011, 6);
      const hung = near && w !== cat && s < 0 && out < 4 && r() < (own ? 0.55 : 0.4) || (own && !out && w !== cat && s < 0 && plain.filter((q) => q.side < 0 && q !== cat).length < 3); let left = hung ? (r() < 0.5 ? 1 : -1) : 0; if (hung) out++;
      for (const e of [-1, 1]) {
        const zk = e < 0 ? w.z0 : w.z1, wide = 0.2 + r() * 0.16, len = 1.18 + r() * 0.1, f = 5 + Math.floor(r() * 3), ph = r() * 6; if (e === left) continue; if (r() < 0.12) continue;
        IS.is(CLOTH, 0.3); IS.sheet((u, v) => { const g = u * f * 5.6 + 0.9 * Math.sin(u * 5 + ph) + ph, d = v * len, gather = 1 - 0.35 * Math.sin(Math.min(1, v * 1.5) * Math.PI * 0.8); return [s * (xr - d * Math.sin(Math.atan(sw)) - 0.026 * Math.sin(g + v * 1.5) * (0.6 + v * 0.6)), top - d * Math.cos(Math.atan(sw)), zk + e * 0.09 - e * u * wide * gather + 0.012 * Math.cos(g)]; }, f * 6, 9);
      }
      if (hung) {                    // pulled out through the broken window, over the sill and down the side
        const zc = w.zc + left * (w.z1 - w.z0) * 0.22, wide = 0.42 + r() * 0.2, f = 5, ph = r() * 6, l = 0.55 + r() * 0.35, y0 = w.s + 0.03, path = (t) => { if (t < 0.3) { const u = t / 0.3; return [lerp(xr, IN + 0.05, u), lerp(top, y0 + 0.03, u) - 0.12 * Math.sin(u * Math.PI)]; } if (t < 0.45) { const u = (t - 0.3) / 0.15; return [lerp(IN + 0.05, px(y0) + 0.055, u), y0 + 0.03 - 0.02 * u + 0.012 * Math.sin(u * Math.PI)]; } const u = (t - 0.45) / 0.55, y = y0 + 0.01 - 0.04 * smooth(0, 0.1, u) - u * l; return [px(y) + 0.055 + 0.012 * Math.sin(u * 5 + ph), y]; };
        IS.is(CLOTH, 0.9); const o = IS.nv; IS.sheet((u, v) => { const [x, y] = path(v), out = smooth(0.3, 0.5, v), g = u * f * 5.2 + 1.5 * Math.sin(u * 4.3 + ph) + 0.7 * Math.sin(u * 9 - v * 5 + ph) + ph + v * 2.2 * Math.sin(ph), hem = v > 0.98 ? 0.05 * Math.sin(u * 23 + ph) : 0; return [s * (x + (0.012 + 0.016 * out * (0.5 + 0.5 * Math.sin(v * 7 + u * 8 + ph))) * Math.sin(g)), y + hem + 0.03 * Math.sin(u * 5 + ph) * out, zc + (u - 0.5) * wide * (1 + 0.5 * out * (v - 0.3)) + 0.05 * Math.sin(v * 6 + ph) + 0.016 * Math.cos(g) + (v - 0.45) * out * 0.16 * left]; }, f * 9, 30); for (let i = o; i < IS.nv; i++) IS.Q[i * 4 + 1] = Math.abs(IS.P[i * 3]) < SIDE - 0.05 ? 90 : 235;
      }
    }
  }

  g.add(S.mesh(steelM)); if (IS.ni) g.add(IS.mesh(inside(U))); if (G.ni) { G.bend(bend); const m = G.mesh(glass(U), false); m.renderOrder = 1; g.add(m); }
  // where it could touch the ground. (Yours has sunk on its far side until it lies on its sill, with its near wheels just resting)
  const low = []; for (const x of [-SIDE, SIDE]) for (const z of [-HALF, 0, HALF]) low.push([x, SILL, z], [x * 0.95, 2.4, z], [x * 0.5, 3.02, z]); if (!own) for (const x of [-0.9, 0.9]) for (const z of [-BOGIE, BOGIE]) low.push([x, HUB - WHEEL + 0.18, z]);
  return { g, low, lit(v) { U.lit.value = v; } };

  // ---------- the engine: a long streamlined diesel, seen from a long way off, its nose crushed ----------
  function engine() {
    const n = 26, zs = [...spread(-HALF, 6.4, 0.6), 6.7, 7.0, 7.4, 7.8, 8.2, 8.7, 9.2, 9.8, 10.4, 10.9, 11.2, 11.4, 11.5], shape = (z) => { const t = clamp((z - 6.4) / 5.1, 0, 1), nose = z < 6.4 ? 3.02 : lerp(3.02, 1.75, smooth(0.02, 0.36, t)) - 0.35 * smooth(0.36, 1, t) - 1.0 * smooth(0.86, 1, t), wide = 1 - 0.18 * smooth(0.2, 0.85, t) - 0.35 * smooth(0.8, 1, t); return [nose, wide]; }, at = S.nv;
    const point = (z, i) => { const [top, wide] = shape(z), u = i / n; if (u < 0.3) { const y = lerp(SILL - 0.35, Math.min(EAVES, top - 0.55), u / 0.3); return [px(y) * wide, y]; } if (u > 0.7) { const y = lerp(SILL - 0.35, Math.min(EAVES, top - 0.55), (1 - u) / 0.3); return [-px(y) * wide, y]; } const a = (u - 0.3) / 0.4 * Math.PI, c = Math.cos(a), b = Math.min(EAVES, top - 0.55); return [Math.sign(c) * Math.abs(c) ** 0.62 * px(b) * wide, b + (top - b) * Math.abs(Math.sin(a)) ** 0.86]; };
    zs.forEach((z) => { for (let i = 0; i <= n; i++) { const p = point(z, i), a = point(z, Math.max(0, i - 0.2)), b = point(z, Math.min(n, i + 0.2)), q = point(z + 0.05, i), T = [b[0] - a[0], b[1] - a[1], 0], L = [q[0] - p[0], q[1] - p[1], 0.05], m = [T[1] * L[2], -T[0] * L[2], T[0] * L[1] - T[1] * L[0]], l = Math.hypot(...m) || 1; S.is(p[1] > 2.36 ? ROOF : PAINT, 1, z > 8 ? 0.5 * hurt : 0.15 * r()); S.v(p[0], p[1], z, m[0] / l, m[1] / l, m[2] / l); } }); for (let j = 1; j < zs.length; j++) for (let i = 0; i < n; i++) { const a = at + (j - 1) * (n + 1) + i; S.quad(a, a + 1, a + n + 2, a + n + 1); }
    S.is(IRON, 0.6); for (let j = 1; j < zs.length; j++) { const a = point(zs[j - 1], 0), b = point(zs[j], 0); S.face([a[0], a[1], zs[j - 1]], [-a[0], a[1], zs[j - 1]], [-b[0], b[1], zs[j]], [b[0], b[1], zs[j]], 0, -1, 0); }
    S.is(IRON, 0.8); { const o = S.v(0, 1, -HALF, 0, 0, -1), id = []; for (let i = 0; i <= n; i++) { const p = point(-HALF, i); id.push(S.v(p[0], p[1], -HALF, 0, 0, -1)); } for (let i = 0; i <= n; i++) S.tri(o, id[i], id[(i + 1) % (n + 1)]); } S.is(DARK); for (const s of [-1, 1]) { S.plate([[s * 0.08, 2.22], [s * 1.25, 2.12], [s * 1.2, 2.62], [s * 0.08, 2.78]], 2, 6.8, 7.45); S.box(s * 1.86, 1.75, 6.0, 0.06, 0.62, 0.75); for (let i = 0; i < 4; i++) S.turned([[0.2, 0], [0.2, 0.02], [0, 0.02]], s * (px(1.4) - 0.005), 1.35, -7 + i * 3.6, 0, 16, s); S.is(IRON, 0.9); for (let i = 0; i < 5; i++) S.box(s * 1.89, 1.98, -7.6 + i * 2.6, 0.05, 0.42, 1.9); S.is(DARK); }
    S.is(ROOF); for (let i = 0; i < 4; i++) S.tube([[0, 2.95, -8 + i * 2.6], [0, 3.14, -8 + i * 2.6]], 0.62, 14); S.box(0, 3.05, 2.6, 0.7, 0.24, 1.9, 0.05); S.is(RAIL); S.tube([[0, 1.35, 11.1], [0, 1.35, 11.55]], 0.2, 14); S.is(IRON, 0.7); S.box(0, -0.75, 0, 2.4, 0.9, 5.4, 0.12); S.box(0, -0.35, 0, 3.4, 0.35, 21, 0); S.plate([[-1.5, -0.5], [1.5, -0.5], [1.1, -1.3], [-1.1, -1.3]], 2, 10.7, 11.5);
    S.is(IRON, 0.5); for (let z = -10.5; z < 10.6; z += 1.4) S.box(0, -0.94, z, 3.5, 0.12, 0.16, 0.02); for (const x of [-1.5, -0.62, 0.55, 1.4]) S.tube([[x, -1.02, -10], [x + 0.06, -1.05, -3], [x, -1.0, 3], [x + 0.03, -1.02, 9.6]], 0.045, 8); for (const x of [-0.75, 0.75]) S.turned([[0, -2.5], [0.3, -2.4], [0.36, -2.2], [0.36, 2.2], [0.3, 2.4], [0, 2.5]], x, -1.16, 0, 2, 18);
    ends[0] = 1.5; ends[1] = 0.35; for (let i = 0; i < 6; i++) dents.push([i % 2 ? 1 : -1, 3 + i * 1.4, r() * 1.6, 1.4, 0.9, 0.35]); S.bend(bender(dents, ends, false, 3)); for (const z of [-BOGIE + 0.6, BOGIE - 1.6]) S.add(near ? templates.fine : templates.plain, new THREE.Matrix4().makeTranslation(0, -0.2, z));
  }
}
