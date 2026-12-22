// The valley. 160 m long, 112 m wide, one cell every half metre. Water runs toward +x.
export const NX = 320, NY = 224, DX = 0.5, N = NX * NY;
export const LX = NX * DX, LY = NY * DX;
export const DAM_X = 118, LODGE_X = 92;
export const idx = (i, j) => j * NX + i;

export function rng(seed) {
  let s = (seed | 0) || 1;
  return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const hash = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const fade = (t) => t * t * (3 - 2 * t);
export function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y), u = fade(x - i), v = fade(y - j);
  const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const smooth = (a, b, v) => fade(clamp((v - a) / (b - a), 0, 1));

export const valleyY = (x) => 56 + 7 * Math.sin(x / 26 + 0.6) + 2 * Math.sin(x / 11);
export const streamY = (x) => valleyY(x) + 5.5 * Math.sin(x / 9.5) * (1 - Math.exp(-(((x - DAM_X) / 14) ** 2))) * (1 - 0.6 * Math.exp(-(((x - LODGE_X) / 8) ** 2)));
const halfFloor = (x) => 21 + 5 * Math.sin(x / 17) - 12.5 * Math.exp(-(((x - DAM_X) / 11) ** 2));
export const baseZ = (x) => 5 - 0.0115 * x - 0.03 * Math.max(0, x - DAM_X - 6); // steeper below the narrows

export const floorAtDam = baseZ(DAM_X);
export const BERM = floorAtDam + 0.42; // what is left of somebody else's dam

export function ground(x, y) {
  const z0 = baseZ(x), dv = Math.abs(y - valleyY(x)), hf = halfFloor(x), ds = Math.abs(y - streamY(x));
  const out = Math.max(0, dv - hf);
  let z = z0 + 0.012 * Math.min(ds, 30) + 0.16 * (noise(x / 5, y / 5) - 0.5) + 0.05 * (noise(x / 1.3, y / 1.3) - 0.5);
  z += out * 0.2 + 0.011 * out * out * (0.7 + 0.6 * noise(x / 14 + 9, y / 14)) * smooth(0, 14, out) + 1.6 * smooth(4, 22, out) * (noise(x / 9 + 40, y / 9) - 0.3);
  // the stream bed, with a pool dug at the old lodge
  const w = 1.9 + 0.5 * noise(x / 6, 3), pool = Math.exp(-(((x - LODGE_X) / 5) ** 2));
  const depth = 0.72 + 0.16 * noise(x / 4, 7) + 0.34 * pool;
  z -= depth * (1 - smooth(w * 0.55, w * 1.25 + 0.6 + pool, ds));
  // the old dam: a low grassed bank across the narrows, broken where the stream goes through
  const b = Math.exp(-(((x - DAM_X) / 1.5) ** 4)) * smooth(2.0, 3.2, ds) * (1 - smooth(hf + 2, hf + 6, dv));
  if (b > 0.01) z = Math.max(z, z + (BERM + 0.1 * (noise(y / 2, 5) - 0.5) - z) * b);
  return z;
}
export function makeBed() {
  const bed = new Float32Array(N);
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) bed[idx(i, j)] = ground((i + 0.5) * DX, (j + 0.5) * DX);
  return bed;
}
// the lodge stands on the near bank; its door is at the bottom of the pool beside it
export const DOOR = { x: LODGE_X, y: streamY(LODGE_X) };
export const LODGE = { x: LODGE_X, y: streamY(LODGE_X) + 4.3 };
