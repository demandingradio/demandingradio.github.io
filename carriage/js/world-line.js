// Carriage: the line itself. 139 kilometres of country, about seventy-five minutes at the train's speed,
// so a whole day aboard (seventy-two) goes by without the same view coming twice. This says what kind of
// country lies where, how high the ground is and where the water is, and plants everything that stands on it.
//
// Every 8,192 metres (a "leg") the three tunnels come round again, and after the third the long hill with
// the notch in it. Those are the only things that do: the Professor and Kenji have it in their notebooks.
// The country changes in the tunnels. Places are metres along the line (z) and out from the train (x).
import * as THREE from '../vendor/three.module.js';

export const LEG = 8192, LEGS = 17, LINE = LEG * LEGS, GROUND = -1.6, WATER = -3.2, CHUNK = 512, CHUNKS = LINE / CHUNK;
export const TUNNELS = [1400, 4700, 7300], TUNNEL_LEN = 380;
const STEP = 128, N = LINE / STEP, TAU = Math.PI * 2;

export const dice = (seed) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
const ss = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const wrap = (z) => ((z % LINE) + LINE) % LINE;

// ---- the kinds of country ----
// the first twelve shape and paint the ground (the graphics card reads them), the rest say what stands on it
const FIELDS = ['hills', 'mount', 'lake', 'river', 'moor', 'arable', 'hedge', 'high', 'sea', 'marsh', 'dry', 'floor',
  'woods', 'fir', 'scatter', 'gold', 'orchard', 'farms', 'village', 'flock'];
const COUNTRY = {
  farm:    { hills: 1, mount: 1, arable: 0.5, hedge: 1, woods: 0.25, fir: 0.25, scatter: 1, farms: 6, flock: 1 },
  plain:   { hills: 0.18, mount: 0.12, arable: 1, hedge: 0.12, woods: 0.05, fir: 0.05, scatter: 0.16, farms: 4, dry: 0.5 },
  downs:   { hills: 1.7, mount: 0.35, arable: 0.12, hedge: 0.1, woods: 0.08, scatter: 0.22, farms: 2, flock: 3, dry: 0.25 },
  forest:  { hills: 0.9, mount: 0.8, arable: 0.2, hedge: 0.1, woods: 1, fir: 0.12, scatter: 0.6, farms: 0.5, floor: 1 },
  firs:    { hills: 1.3, mount: 1.5, arable: 0, hedge: 0, woods: 0.95, fir: 0.94, scatter: 0.4, farms: 0.4, moor: 0.3, floor: 0.9 },
  golden:  { hills: 1, mount: 0.9, arable: 0.15, hedge: 0.2, woods: 0.7, fir: 0.12, scatter: 0.8, gold: 1, farms: 2, flock: 1, dry: 0.4, floor: 0.7 },
  lake:    { hills: 0.8, mount: 1.25, lake: 1, arable: 0.1, hedge: 0.3, woods: 0.4, fir: 0.55, scatter: 0.5, farms: 2, flock: 0.6 },
  sea:     { hills: 0.4, mount: 0, sea: 1, arable: 0, hedge: 0, scatter: 0.05, dry: 0.7, moor: 0.15, flock: 0.8 },
  river:   { hills: 0.7, mount: 0.6, river: 1, arable: 0.2, hedge: 0.6, woods: 0.25, scatter: 0.9, farms: 4, flock: 2 },
  marsh:   { hills: 0.12, mount: 0.1, marsh: 1, arable: 0, hedge: 0.08, scatter: 0.3, farms: 1, moor: 0.25, flock: 1.5, dry: 0.4 },
  moor:    { hills: 1.5, mount: 0.7, moor: 1, arable: 0, hedge: 0, woods: 0.03, fir: 0.7, scatter: 0.05, farms: 0.3, flock: 1.2 },
  high:    { hills: 1.9, mount: 1.75, high: 1, moor: 0.5, arable: 0, hedge: 0, woods: 0.1, fir: 1, scatter: 0.12 },
  orchard: { hills: 0.55, mount: 0.7, arable: 0.25, hedge: 0.8, woods: 0.08, scatter: 0.5, orchard: 1, farms: 6, flock: 0.5 },
  village: { hills: 0.5, mount: 0.8, arable: 0.4, hedge: 0.8, woods: 0.15, scatter: 0.8, farms: 5, village: 1, flock: 0.8 },
};
// three stretches to a leg: the first holds the long hill, so nothing there may hide it
const A = 'farm lake downs river plain moor orchard marsh farm village downs lake plain river moor farm orchard'.split(' ');
const B = 'forest sea farm high village golden sea firs lake orchard forest downs golden high firs village river'.split(' ');
const C = 'downs village firs marsh forest lake moor plain sea farm high river sea orchard lake golden plain'.split(' ');
export const STRETCHES = []; for (let i = 0; i < LEGS; i++) STRETCHES.push(A[i], B[i], C[i]);

const table = Object.fromEntries(FIELDS.map((f) => [f, new Float32Array(N)]));
{
  const say = STRETCHES.map((name, i) => {      // no two stretches of the same kind are quite alike
    const r = dice(900 + i * 77), o = {};
    for (const f of FIELDS) {
      const v = COUNTRY[name][f] || 0;
      o[f] = ['lake', 'sea', 'river', 'marsh', 'orchard', 'village', 'high', 'moor'].includes(f) ? v : v * (0.72 + 0.56 * r());
    }
    return o;
  });
  const EDGE = TUNNELS.map((t) => t + TUNNEL_LEN / 2), at = (z) => {   // which stretch, and how far into the change to the next
    const leg = Math.floor(z / LEG), q = z - leg * LEG; let j = leg * 3; for (const e of EDGE) if (q >= e) j++;
    let d = 1e9, side = 0; for (let k = -1; k <= 3; k++) { const e = EDGE[((k % 3) + 3) % 3] + Math.floor(k / 3) * LEG; if (Math.abs(q - e) < Math.abs(d)) d = q - e; }
    side = d >= 0 ? -1 : 1; const w = 0.5 * (1 - ss(0, 340, Math.abs(d))); return [j % say.length, (j + side + say.length) % say.length, w];
  };
  for (let i = 0; i < N; i++) { const [a, b, w] = at(i * STEP); for (const f of FIELDS) table[f][i] = say[a][f] * (1 - w) + say[b][f] * w; }
}
export function country(z, out = {}) {
  const p = wrap(z) / STEP, i = Math.floor(p) % N, j = (i + 1) % N, k = p - Math.floor(p);
  for (const f of FIELDS) out[f] = table[f][i] * (1 - k) + table[f][j] * k; return out;
}
// the same, for the graphics card
const data = new Uint16Array(N * 3 * 4);
for (let r = 0; r < 3; r++) for (let i = 0; i < N; i++) for (let c = 0; c < 4; c++) data[(r * N + i) * 4 + c] = THREE.DataUtils.toHalfFloat(table[FIELDS[r * 4 + c]][i]);
const tReg = new THREE.DataTexture(data, N, 3, THREE.RGBAFormat, THREE.HalfFloatType);
tReg.wrapS = THREE.RepeatWrapping;
tReg.minFilter = tReg.magFilter = THREE.LinearFilter;
tReg.generateMipmaps = false;
tReg.needsUpdate = true;
export const LINE_U = { tReg: { value: tReg }, leg: { value: 0 }, tHill: { value: null }, hillOf: { value: Array.from({ length: LEGS }, () => new THREE.Vector4()) } };

// ---- the real hills ----
// behind the fields of every leg stands a real place (world-hills.js): its heights every 24 m, from q0 metres into the leg, for the card and for the
// sums here. of[leg]: h, the heights in tenths of a metre; a and b, where it begins and ends (metres into the leg: not where the sea is)
export const HILLS = { of: [], nx: 222, nz: 255, x0: 700, q0: 1570, step: 24 };
export function setHills(facts, packed) {
  const { nx, nz, near, legs } = facts, n = nx * nz, all = new Uint16Array(n * LEGS * 4), half = THREE.DataUtils.toHalfFloat; let o = 0;
  Object.assign(HILLS, { nx, nz, x0: facts.x0, q0: facts.q0, step: facts.step });
  for (const { leg, a, b } of legs) {
    // (kept as the change from one to the next, along and across, which packs small. After them, the photograph's own colours, for the nearest few)
    const h = new Int16Array(packed.slice(o, o + n * 2)); o += n * 2; const c = new Uint8Array(packed, o, near * nz * 3); o += near * nz * 3;
    for (let k = 0; k < n; k++) h[k] += (k % nx ? h[k - 1] : 0) + (k >= nx ? h[k - nx] : 0) - (k % nx && k >= nx ? h[k - nx - 1] : 0);
    HILLS.of[leg] = { h, a, b }; LINE_U.hillOf.value[leg].set(a, b, 0, 0);
    for (let k = 0; k < n; k++) { const t = (leg * n + k) * 4, i = k % nx, q = (Math.floor(k / nx) * near + Math.min(i, near - 1)) * 3; for (let e = 0; e < 3; e++) all[t + e] = half((c[q + e] / 255) ** 2); all[t + 3] = half(h[k] / 10); }
  }
  const t = new THREE.DataArrayTexture(all, nx, nz, LEGS); t.format = THREE.RGBAFormat; t.type = THREE.HalfFloatType; t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true; LINE_U.tHill.value = t;
}
// how much of the height here is real (0 to 1), and the real height. CHANGE BOTH: hillIn and ground, in HEIGHT_GLSL, are the same sums
const NEAR0 = 850, NEAR1 = 1280, ENDS = 900;
function realK(x, z) { const l = Math.floor(z / LEG), q = z - l * LEG, H = HILLS.of[l]; return H && x > NEAR0 && q > H.a && q < H.b ? ss(NEAR0, NEAR1, x) * ss(H.a, H.a + ENDS, q) * (1 - ss(H.b - ENDS, H.b, q)) : 0; }
function realH(x, z) {
  const l = Math.floor(z / LEG), { nx, nz, x0, q0, step } = HILLS, { h } = HILLS.of[l], u = Math.max(0, Math.min(nx - 1.001, (x - x0) / step)), v = Math.max(0, Math.min(nz - 1.001, (z - l * LEG - q0) / step)), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = j * nx + i;
  return ((h[k] * (1 - a) + h[k + 1] * a) * (1 - b) + (h[k + nx] * (1 - a) + h[k + nx + 1] * a) * b) / 10;
}
// for the card. hillIn(z): how much of a place there is here along the line, how far down its picture, and which picture
export const HILL_GLSL = `
uniform highp sampler2DArray tHill; uniform vec4 hillOf[${LEGS}];
vec4 hillIn(float z){
  float l = floor(z / ${LEG.toFixed(1)}), q = z - l * ${LEG.toFixed(1)}; l = mod(leg + l, ${LEGS.toFixed(1)}); vec4 H = hillOf[int(l + 0.5)];
  return vec4(q > H.x && q < H.y ? smoothstep(H.x, H.x + ${ENDS.toFixed(1)}, q) * (1.0 - smoothstep(H.y - ${ENDS.toFixed(1)}, H.y, q)) : 0.0, ((q - ${HILLS.q0.toFixed(1)}) / ${HILLS.step.toFixed(1)} + 0.5) / ${HILLS.nz.toFixed(1)}, l, H.z * step(H.x + 48.0, q) * step(q, H.y - 48.0));
}
vec4 hillRead(float x, vec4 H){ return textureLod(tHill, vec3(((x - ${HILLS.x0.toFixed(1)}) / ${HILLS.step.toFixed(1)} + 0.5) / ${HILLS.nx.toFixed(1)}, H.y, H.z), 0.0); }`;

// ---- the height of the ground ----
// CHANGE BOTH: these sums are written twice, here for the graphics card (HEIGHT_GLSL, which shapes the land you see) and below
// in JavaScript (terrainH, which plants the trees and houses on it). If one changes and not the other, things float or sink.
// waves that fit a whole number of times into the line. The card counts z from the start of a leg, so its sums stay fine enough to be steady; leg puts the rest back
const W = { a: 118, b: 325, c: 902, d: 2230, e: 50, ridge: 186, big: 84, crag: 630, tooth: 1651, shore: 410, shore2: 1190, far: 96, bend: 290, bend2: 1010,
  pool: 1130, isle: 377 };
const g = (n) => `(z * ${(TAU * n / LINE).toExponential(9)} + ${TAU.toFixed(8)} * fract(leg * ${(n % LEGS).toFixed(1)} / ${LEGS.toFixed(1)}))`;
export const HEIGHT_GLSL = `
uniform highp sampler2D tReg; uniform float leg;${HILL_GLSL}
vec4 reg(float z, float row){ return textureLod(tReg, vec2((z / ${STEP.toFixed(1)} + mod(leg, ${LEGS.toFixed(1)}) * ${(LEG / STEP).toFixed(1)} + 0.5) / ${N.toFixed(1)}, (row + 0.5) / 3.0), 0.0); }
vec4 R0, R1, R2; float wetM;
void land(float z){ R0 = reg(z, 0.0); R1 = reg(z, 1.0); R2 = reg(z, 2.0); }
float longHill(float x, float z){
  float d = mod(z - 520.0 + ${(LEG / 2).toFixed(1)}, ${LEG.toFixed(1)}) - ${(LEG / 2).toFixed(1)};
  return smoothstep(950.0, 1750.0, x) * (1.0 - smoothstep(2100.0, 3300.0, x)) * (1.0 - smoothstep(250.0, 1050.0, abs(d))) * (1.0 - 0.5 * (1.0 - smoothstep(15.0, 95.0, abs(d + 240.0)))) * (0.84 + 0.10 * sin(d * 0.0071 + 0.8) + 0.06 * sin(d * 0.019 + x * 0.004));
}
float quiet(float z){ float d = mod(z - 520.0 + ${(LEG / 2).toFixed(1)}, ${LEG.toFixed(1)}) - ${(LEG / 2).toFixed(1)}; return 1.0 - smoothstep(500.0, 1300.0, abs(d)); }
float ground(float x, float z){
  float far = smoothstep(16.0, 150.0, x), a = clamp(0.5 + x * 0.0025, 0.5, 2.5), q = quiet(z);
  float h = sin(x * 0.0043 + 1.3) * sin(${g(W.a)} + 0.7) * 22.0 + sin(x * 0.011 - 0.4) * sin(${g(W.b)} + 2.1) * 9.0
    + sin(x * 0.023 + ${g(W.c)}) * 3.5 + sin(x * 0.051 - ${g(W.d)} + 1.0) * 1.2 + sin(${g(W.e)} + 0.3) * 6.0;
  h = far * (h + 8.0) * a * R0.x * (1.0 - 0.45 * q);
  float m = smoothstep(800.0, 2400.0, x), ridge = 1.0 - abs(sin(${g(W.ridge)} + x * 0.0012));
  h += m * R0.y * (1.0 - 0.8 * q) * (160.0 + 140.0 * sin(${g(W.big)} + x * 0.0017) + 120.0 * ridge * ridge + 24.0 * sin(${g(W.crag)} - x * 0.009) + 9.0 * sin(${g(W.tooth)} + x * 0.02));
  float w = max(max(R0.z, R0.w), max(R2.x, R2.y)); h = mix(h, max(h, 0.4 * far), w);
  float n1 = sin(${g(W.shore)}), n2 = sin(${g(W.shore2)} + 1.1), near = 46.0 + 20.0 * n1 + 9.0 * n2, wide = 560.0 + 300.0 * sin(${g(W.far)} + 0.6) + 60.0 * n1;
  float lake = R0.z * smoothstep(near, near + 34.0, x) * (1.0 - smoothstep(wide, wide + 170.0, x));
  float sea = R2.x * smoothstep(near + 18.0, near + 66.0, x);
  float xc = 134.0 + 58.0 * sin(${g(W.bend)}) + 22.0 * sin(${g(W.bend2)}), river = R0.w * (1.0 - smoothstep(13.0, 42.0, abs(x - xc)));
  float pool = R2.y * smoothstep(0.12, 0.5, sin(x * 0.047 + 1.5 * n1) * sin(${g(W.pool)} + x * 0.013)) * smoothstep(24.0, 40.0, x) * (1.0 - smoothstep(420.0, 620.0, x));
  wetM = max(max(lake, sea), max(river, pool)); h = mix(h, -8.5, wetM);
  h += ${GROUND.toFixed(2)} + 330.0 * longHill(x, z);
  // the real hills (realK and realH, above)
  if (x > ${NEAR0.toFixed(1)}) { vec4 H = hillIn(z); if (H.x > 0.0) h = mix(h, hillRead(x, H).a, smoothstep(${NEAR0.toFixed(1)}, ${NEAR1.toFixed(1)}, x) * H.x); }
  return h;
}
float terrainH(float x, float z){ land(z); return ground(x, z); }
// (the sheet of land dips out of sight beneath the hills' own grid)
float under(float x, float z){ return x > 1310.0 ? min((x - 1310.0) * 0.4, 260.0) * hillIn(z).w : 0.0; }
// (what you see: the ground, or the water lying over it)
float surface(float h){ return max(h, mix(-400.0, ${WATER.toFixed(2)}, smoothstep(0.0, 0.15, wetM))); }`;
const R = {};
// CHANGE BOTH: the same sums as ground() and longHill() in HEIGHT_GLSL above, term for term
export function terrainH(x, z) {
  z = wrap(z);
  country(z, R);
  const s = (n) => TAU * n * z / LINE, q0 = ((z - 520 + LEG / 2) % LEG + LEG) % LEG - LEG / 2, q = 1 - ss(500, 1300, Math.abs(q0)), { sin, abs, max, min } = Math;
  const far = ss(16, 150, x), a = max(0.5, min(2.5, 0.5 + x * 0.0025));
  let h = sin(x * 0.0043 + 1.3) * sin(s(W.a) + 0.7) * 22 + sin(x * 0.011 - 0.4) * sin(s(W.b) + 2.1) * 9 + sin(x * 0.023 + s(W.c)) * 3.5 + sin(x * 0.051 - s(W.d) + 1) * 1.2 + sin(s(W.e) + 0.3) * 6;
  h = far * (h + 8) * a * R.hills * (1 - 0.45 * q); const m = ss(800, 2400, x), ridge = 1 - abs(sin(s(W.ridge) + x * 0.0012));
  h += m * R.mount * (1 - 0.8 * q) * (160 + 140 * sin(s(W.big) + x * 0.0017) + 120 * ridge * ridge + 24 * sin(s(W.crag) - x * 0.009) + 9 * sin(s(W.tooth) + x * 0.02));
  const w = max(R.lake, R.river, R.sea, R.marsh); h += (max(h, 0.4 * far) - h) * w;
  const n1 = sin(s(W.shore)), n2 = sin(s(W.shore2) + 1.1), near = 46 + 20 * n1 + 9 * n2, wide = 560 + 300 * sin(s(W.far) + 0.6) + 60 * n1;
  const xc = 134 + 58 * sin(s(W.bend)) + 22 * sin(s(W.bend2));
  const wet = max(R.lake * ss(near, near + 34, x) * (1 - ss(wide, wide + 170, x)), R.sea * ss(near + 18, near + 66, x), R.river * (1 - ss(13, 42, abs(x - xc))),
    R.marsh * ss(0.12, 0.5, sin(x * 0.047 + 1.5 * n1) * sin(s(W.pool) + x * 0.013)) * ss(24, 40, x) * (1 - ss(420, 620, x)));
  h += (-8.5 - h) * wet; terrainH.wet = wet;
  const hill = ss(950, 1750, x) * (1 - ss(2100, 3300, x)) * (1 - ss(250, 1050,
    abs(q0))) * (1 - 0.5 * (1 - ss(15, 95, abs(q0 + 240)))) * (0.84 + 0.1 * sin(q0 * 0.0071 + 0.8) + 0.06 * sin(q0 * 0.019 + x * 0.004));
  h += GROUND + 330 * hill; const real = realK(x, z); return real ? h + (realH(x, z) - h) * real : h;
}

// ---- the fields: 96 m by 128, each with one use, the same here as on the card ----
// CHANGE BOTH: FIELD_GLSL paints the fields (with world-ground.js, which says which number is which crop), and field() and crop() below
// it put the hay, the sheep and the hedges in them. fieldDice is field, cropOf is crop: they must give the same numbers.
export const FIELD_GLSL = `
float fieldDice(float ix, float iy, uint salt){ uint n = uint(ix) * 374761393u + uint(iy) * 668265263u + salt * 2246822519u; n = (n ^ (n >> 13)) * 1274126177u; n ^= n >> 16; return float(n >> 8) / 16777216.0; }
float cropOf(float r, float a){ return a > 0.5 ? mix(r, 0.46 + 0.54 * r, (a - 0.5) * 2.0) : mix(0.46 * r, r, a * 2.0); }`;
export function field(ix, iy, salt) {
  iy = ((iy % N) + N) % N;
  let n = (Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(salt, 2246822519)) >>> 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177) >>> 0;
  n = (n ^ (n >>> 16)) >>> 0;
  return (n >>> 8) / 16777216;
}
const crop = (ix, iy) => {
  const r = field(ix, iy, 0), a = Math.min(1, country((iy + 0.5) * STEP, R).arable);
  return a > 0.5 ? r + (0.46 + 0.54 * r - r) * (a - 0.5) * 2 : 0.46 * r + (r - 0.46 * r) * a * 2;
};

// ---- what stands on it ----
export const KINDS = ['tree0', 'tree1', 'tree2', 'fir', 'bush', 'tuft', 'house', 'cottage', 'brick', 'barn', 'church', 'mill', 'castle', 'light', 'stones',
  'works', 'boat', 'bale', 'sheep', 'cow', 'ricks', 'mast'];
// one thing worth looking at in each stretch, if the country suits it
const SIGHTS = { farm: ['mill', 'church'], plain: ['mill', 'works', 'mast'], downs: ['stones', 'castle', 'mill'], golden: ['castle', 'church'],
  lake: ['castle', 'church'], sea: ['light'], river: ['mill', 'church', 'works'], marsh: ['mill', 'mast'], moor: ['stones', 'mast', 'castle'],
  high: ['castle', 'mast'], orchard: ['church', 'mill'], village: ['church'], forest: ['castle'], firs: ['mast'] };
const LENGTHS = [[-LEG + 7680, 1400], [1780, 4700], [5080, 7300]], sights = [];
STRETCHES.forEach((name, i) => {
  const r = dice(4200 + i * 31), leg = Math.floor(i / 3), [a, b] = LENGTHS[i % 3], l = SIGHTS[name], n = i % 3 === 1 ? 2 : 1;
  for (let j = 0; j < n; j++) {
    const kind = l[Math.floor(r() * l.length)]; let best = null;
    for (let t = 0; t < 30; t++) {
      const z = wrap(leg * LEG + a + (b - a) * (j + 0.2 + r() * 0.6) / n),
        x = kind === 'light' ? 150 + r() * 260 : name === 'village' ? 90 + r() * 60 : 110 + r() * (kind === 'castle' || kind === 'works' ? 330 : 190),
        h = terrainH(x, z), wet = terrainH.wet > 0.1, slope = Math.abs(terrainH(x + 12, z) - h) + Math.abs(terrainH(x, z + 12) - h);
      if (wet !== (kind === 'light') || (kind !== 'light' && terrainH(x - 45, z) > h + 7)) continue;
      const s = kind === 'castle' ? -h * 0.2 + slope : slope;
      if (!best || s < best.s) best = { kind, x, z, s, w: r() * 6.28, big: 0.9 + r() * 0.35 };
    }
    if (best) sights.push(best);
  }
});
export const SIGHTS_AT = sights;

// everything in one piece of the line, 512 m long: { kind: [x, z from the piece's start, size, turn, tint, …] }
export function plant(ci) { const steps = planting(ci); let s = steps.next(); while (!s.done) s = steps.next(); return s.value; }
// the same in small steps (a yield is a place to stop and go on later), so the piece ahead can be made a little each picture
// and none waits for it. Nothing may be carried over a yield in R, Q or terrainH.wet: they're used again in between
export function* planting(ci) {
  const r = dice(77000 + ci * 131), z0 = ci * CHUNK, out = Object.fromEntries(KINDS.map((k) => [k, []])), P = country(z0 + CHUNK / 2), Q = {},
    TREES = ['tree0', 'tree1', 'tree2'];
  const dry = (x, z) => { const h = terrainH(x, z0 + z); return terrainH.wet < 0.08 || h > WATER + 1.4 ? h : null; };
  const put = (kind, x, z, size, turn = r() * 6.28, tint = 0) => out[kind].push(x, z, size, turn, tint);
  const near = sights.filter((s) => s.z >= z0 - 240 && s.z < z0 + CHUNK + 240),
    clear = (x, z) => near.every((s) => Math.hypot(s.x - x, s.z - z0 - z) > (s.kind === 'castle' || s.kind === 'works' ? 42 : 20));
  for (const s of near) if (s.z >= z0 && s.z < z0 + CHUNK) put(s.kind, s.x, s.z - z0, s.big, s.w);
  // (trees are thinned between a sight and the train, so it's seen)
  const hides = (x, z) => near.some((s) => x < s.x && Math.abs(s.z - z0 - z) < 22 + (s.x - x) * 0.4);
  const tree = (x, z, size, firK) => {
    if (x < 23) x = 23 + r() * 10;
    const h = dry(x, z);
    if (h === null || h > 330 || !clear(x, z) || (hides(x, z) && r() < 0.9)) return;
    country(z0 + z, Q);
    if (Q.high > 0.3 && r() < Q.high * 0.6) return;
    if (r() < firK) put('fir', x, z, size, r() * 6.28, 0);
    else put(TREES[Math.floor(r() * 3)], x, z, size, r() * 6.28, Q.gold > 0.05 ? Math.min(1, Q.gold) * (0.35 + 0.65 * r()) : 0);
  };
  // trees, along the hedgerows and on their own
  for (let i = 0, n = 740 * P.scatter; i < n; i++) {
    if (!(i & 15)) yield;
    let x = 14 + Math.pow(r(), 1.7) * 1400, z = r() * CHUNK;
    if (r() < 0.7 * Math.min(1, P.hedge + 0.1)) {
      if (r() < 0.5) x = Math.round((x + 40) / 96) * 96 - 40 + (r() - 0.5) * 4; else z = Math.min(CHUNK - 0.1, Math.round(z / 128) * 128 + r() * 4);
    }
    tree(x, z, 0.75 + r() * 0.7, x > 500 ? Math.min(1, P.fir * 1.6) : P.fir);
  }
  // copses, or a forest with glades in it
  for (let c = 0, n = Math.round(24 * Math.min(P.woods, 0.5) + r() * 2); c < n; c++) {
    yield;
    const cx = 40 + r() * 1100, cz = r() * CHUNK, k = 20 + r() * 50, f = Math.min(1, P.fir * 1.5);
    for (let i = 0; i < k; i++) { const z = cz + (r() - 0.5) * 90; if (z >= 0 && z < CHUNK) tree(cx + (r() - 0.5) * 70, z, 0.8 + r() * 0.6, f); }
  }
  if (P.woods > 0.5) for (let i = 0, n = 2300 * (P.woods - 0.4); i < n; i++) {
    if (!(i & 15)) yield;
    const x = 22 + Math.pow(r(), 1.5) * 900, z = r() * CHUNK, s = z0 + z;
    if (Math.sin(s * 0.0113 + ci * 0.0) + Math.sin(x * 0.019 + s * 0.0041) + Math.sin(s * 0.031 - x * 0.012) * 0.6 > 1.15) continue;
    tree(x, z, 0.85 + r() * 0.75, P.fir);
  }
  // hedges on the edges of the fields, with some grubbed out
  const bush = (x, z, lie) => {
    if (r() < 0.85 && dry(x, z) !== null) { const k = r() < 0.92 ? 'bush' : 'tuft', size = 0.8 + r() * 0.7, a = r(); put(k, x, z, size, k === 'bush' ? lie + (a < 0.5 ? Math.PI : 0) + (a - 0.5) * 0.12 : a * 6.28); }
  }, hold = (a, b, s) => field(a, b, s) < country(b * STEP, Q).hedge * (1 - Q.moor);
  for (let j = 0; j < CHUNK / STEP; j++) {
    const iy = ci * (CHUNK / STEP) + j;
    for (let k = 1; k <= 7; k++) {
      yield;
      if (hold(k, iy, 3)) for (let z = 0; z < STEP; z += 1.6 + r() * 1.6) bush(k * 96 - 40 + (r() - 0.5) * 1.5, j * STEP + z, 1.5708);
    }
    for (let k = 0; k < 7; k++) {
      yield;
      if (hold(k, iy, 4)) for (let x = Math.max(18, k * 96 - 40); x < k * 96 + 56; x += 1.6 + r() * 1.6) bush(x, Math.max(0, j * STEP + (r() - 0.5) * 1.5), 0);
    }
    // what's in the fields
    for (let k = 0; k < 5; k++) {
      yield;
      const q = crop(k, iy), x0 = Math.max(20, k * 96 - 34), x1 = k * 96 + 50, zz = j * STEP; country(zz + z0 + 64, Q); if (Q.moor > 0.6 && Q.flock < 0.5) continue;
      if (Q.orchard > 0.5 && k < 4 && field(k, iy, 9) < 0.62) {
        const pink = field(k, iy, 10) < 0.6 ? -1 : 0;
        for (let x = x0 + 4; x < x1 - 2; x += 7.5) for (let z = 7; z < STEP - 5; z += 7) if (r() < 0.95 && dry(x, zz + z) !== null
          && clear(x, zz + z)) put('tree2', x + (r() - 0.5), zz + z, 0.36 + r() * 0.08, r() * 6.28, pink * (0.75 + 0.25 * r()));
        continue;
      }
      if (q >= 0.46 && q < 0.64) {
        if (field(k, iy, 5) < 0.6) for (let i = 0, n = 5 + r() * 12; i < n; i++) {
          const x = x0 + 5 + r() * (x1 - x0 - 10), z = zz + 6 + r() * (STEP - 12);
          if (dry(x, z) !== null) put('bale', x, z, 1, r() * 6.28);
        }
      }
      else if (q < 0.46 && field(k, iy, 6) < 0.16 * Q.flock) {
        const cow = field(k, iy, 7) < 0.4 && Q.moor < 0.3, cx = x0 + r() * (x1 - x0), cz = r() * STEP;
        for (let i = 0, n = cow ? 6 + r() * 9 : 14 + r() * 26; i < n; i++) {
          const x = Math.min(x1, Math.max(x0, cx + (r() + r() - 1) * 38)), z = Math.min(STEP - 4, Math.max(4, cz + (r() + r() - 1) * 45));
          if (dry(x, zz + z) !== null) put(cow ? 'cow' : 'sheep', x, zz + z, 0.9 + r() * 0.25);
        }
      }
    }
  }
  // farms, and villages: a street or two of houses, and lanes off them
  const HOMES = ['house', 'cottage', 'brick'];
  for (let i = 0, n = P.farms * (0.6 + r() * 0.8); i < n; i++) {
    yield;
    const x = 50 + Math.pow(r(), 1.3) * 1150, z = 30 + r() * (CHUNK - 60), h = dry(x, z);
    if (h === null || h > 160 || !clear(x, z) || Math.abs(terrainH(x + 10, z0 + z) - h) > 3) continue;
    const w = r() * 6.28;
    put(HOMES[field(3, ci >> 3, 12) < 0.5 ? 0 : 1], x, z, 0.9 + r() * 0.3, w);
    if (r() < 0.65) put('barn', x + 20 + r() * 8, z + (r() - 0.5) * 24, 0.9 + r() * 0.3, w + (r() < 0.5 ? 1.57 : 0));
    if (r() < 0.3) put('ricks', x + 8, z + 18, 1);
  }
  if (P.village > 0.55) {
    const main = field(1, ci >> 2, 14); for (let row = 0; row < 5; row++) for (let z = 8 + r() * 10; z < CHUNK - 8; z += 13 + r() * 13) {
      yield;
      const x = 46 + row * 34 + Math.sin((z0 + z) * 0.008 + main * 6) * 12 + r() * 5, dens = 1 - Math.abs(z / CHUNK - 0.5) * 0.7;
      if (r() > dens * (0.9 - row * 0.12) || dry(x, z) === null || !clear(x, z)) continue;
      put(HOMES[r() < 0.5 ? Math.floor(main * 3) : Math.floor(r() * 3)], x, z, 0.85 + r() * 0.35, (row % 2 ? 0 : 3.14) + 1.57 + (r() - 0.5) * 0.2);
    }
  }
  // boats, where there's water enough
  if (P.lake > 0.6 || P.sea > 0.6) for (let i = 0, n = 1 + r() * (P.sea > 0.6 ? 5 : 4); i < n; i++) {
    const x = 110 + r() * (P.sea > 0.6 ? 1100 : 300), z = r() * CHUNK;
    if (terrainH(x, z0 + z) < WATER - 1.5 && terrainH.wet > 0.5) put('boat', x, z, 0.8 + r() * 0.6);
  }
  for (const k of KINDS) out[k] = new Float32Array(out[k]);
  yield; yield* sheet(out, z0); return out;
}
// everything that's drawn as a picture on a card, in one list, nearest the line first: x, z, size, turn; height, tint, which picture, a number of
// its own. And the same for what throws a shade that can be seen. (PICTURES: their order on the sheet, world-plants.js)
export const PICTURES = ['oak', 'oak2', 'elm', 'winter', 'spruce', 'hedge', 'thorn', 'sheep', 'cow', 'bale', 'weed'];
function* sheet(out, z0) {
  const all = []; let n = 0;
  const add = (kind, pick, big = 1, sink = 0.3) => { const a = out[kind]; for (let i = 0; i < a.length; i += 5) { const f = field(Math.round(a[i] * 8), Math.round(a[i + 1] * 8), 40), p = pick(f, i / 5, a[i + 2]); if (p < 0) continue;
    all.push([a[i], a[i + 1], a[i + 2] * big, a[i + 3], terrainH(a[i], z0 + a[i + 1]) - sink, a[i + 4], p, field(Math.round(a[i] * 8), Math.round(a[i + 1] * 8), 41)]); } };
  add('tree0', (f) => (f < 0.6 ? 0 : 1), 0.95); yield; add('tree1', (f) => (f < 0.75 ? 2 : 0), 0.85); yield; add('tree2', () => 1, 0.95); yield; add('fir', () => 4, 0.95); yield;
  for (let half = 0; half < 2; half++) { add('bush', (f, i) => ((i & 3) === half * 2 ? 5 : -1), 0.92, 0.12); yield; }
  add('tuft', () => 6, 0.95, 0.15); add('sheep', () => 7, 1.05, 0.02); add('cow', () => 8, 1.05, 0.02); add('bale', () => 9, 1, 0.03); yield;
  all.sort((a, b) => a[0] - b[0]); yield;
  const shady = all.filter((q) => q[0] < (q[6] < 5 ? 900 : q[6] < 7 ? 420 : 260)); out.cards = new Float32Array(all.flat()); yield; out.shades = new Float32Array(shady.flat());
}
