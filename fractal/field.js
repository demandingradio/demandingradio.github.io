/* The fractal itself.

   Height is built one octave at a time, each octave half the size of the last:

       x  <-  limit(G * x) + noise

   G decides how rough the coast is: bigger is smoother. The limit stops land from
   ever getting "too inland": at every scale there is still a chance of a lake, an
   island in that lake, and so on, all the way down.

   Positions are BigInt fixed point (FB bits, 1.0 = once around the world), so
   the map stays exact however deep you go. The coarse octaves are worked out here
   on a small grid; shaders.js adds the fine ones with the very same noise. */

const FB = 96, ONE = 1n << 96n, TWO96 = 2 ** 96;
const G = 2 ** 0.75;
const LAND = 0.98, SEA = 1.08;      // how far x may stray from the coast, each side
const AMP = 1.35;                   // strength of one octave
// The first few octaves are freer, so continents and oceans come out whole.
const LOOSE = [3, 3, 3, 1.9, 1.55, 1.3, 1.12], loose = k => LOOSE[k] || 1;
const BASE = 2;                     // octave 0 has 2^BASE cells around the world

const toFix = v => BigInt(Math.round(v * TWO96));
const toNum = b => Number(b) / TWO96;
const mod1 = b => ((b % ONE) + ONE) % ONE;

function hash(ix, iy, s) {
  let h = Math.imul(ix, 0x9E3779B1) ^ Math.imul(iy, 0x85EBCA77) ^ s;
  h ^= h >>> 15; h = Math.imul(h, 0x2C1B3C6D);
  h ^= h >>> 12; h = Math.imul(h, 0x297A2D39);
  return (h ^ (h >>> 15)) >>> 0;
}
const octSeed = (seed, k) => hash(k, 77, seed | 0) | 0;

function corner(ix, iy, s, x, y) {
  const h = hash(ix, iy, s);
  return ((h & 1023) / 511.5 - 1) * 0.5
       + (((h >>> 10) & 2047) / 1023.5 - 1) * x
       + ((h >>> 21) / 1023.5 - 1) * y;
}
/* Noise at (px,py) cells from an integer cell; mask makes it wrap around the world. */
function noise(cx, cy, px, py, s, mask) {
  const fx = Math.floor(px), fy = Math.floor(py);
  const x = px - fx, y = py - fy;
  const x0 = (cx + fx) & mask, x1 = (cx + fx + 1) & mask, y0 = (cy + fy) | 0, y1 = (y0 + 1) | 0;
  const u = x * x * x * (x * (x * 6 - 15) + 10), v = y * y * y * (y * (y * 6 - 15) + 10);
  const a = corner(x0, y0, s, x, y), b = corner(x1, y0, s, x - 1, y);
  const c = corner(x0, y1, s, x, y - 1), d = corner(x1, y1, s, x - 1, y - 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
/* Where a point sits in octave k: integer cell (low 32 bits) and fraction. */
function locate(X, Y, k, s) {
  const sh = BigInt(FB - k - BASE), m = (1n << sh) - 1n, d = 2 ** (FB - k - BASE);
  let fx = Number(X & m) / d + (s & 0xffff) / 65536;      // each octave is shifted, so
  let fy = Number(Y & m) / d + (s >>> 16) / 65536;        // their cells never line up
  return {
    cx: Number(BigInt.asIntN(32, X >> sh)), cy: Number(BigInt.asIntN(32, Y >> sh)),
    fx, fy, s, mask: k + BASE < 32 ? (2 ** (k + BASE) - 1) | 0 : -1
  };
}

const smooth = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
const limit = (v, m) => v > 0 ? LAND * m * Math.tanh(v / (LAND * m)) : SEA * m * Math.tanh(v / (SEA * m));

class World {
  constructor(seed) {
    this.seed = seed >>> 0;
    this.sH = []; this.sM = []; this.sT = [];
    for (let k = 0; k < 64; k++) {
      this.sH[k] = octSeed(seed, k); this.sM[k] = octSeed(seed, k + 100); this.sT[k] = octSeed(seed, k + 200);
    }
    this.bias = 0;
    this.balance();
  }
  /* Slide sea level until 31% of the world is land. */
  balance() {
    let lo = -2, hi = 2;
    for (let i = 0; i < 11; i++) {
      this.bias = (lo + hi) / 2;
      let land = 0, all = 0;
      for (let y = 0; y < 18; y++) {
        const a = Math.cos((0.5 - (y + 0.5) / 18) * Math.PI);
        for (let x = 0; x < 36; x++) { all += a; if (this.at(toFix((x + 0.5) / 36), toFix((y + 0.5) / 36), 3) > 0) land += a; }
      }
      if (land / all > 0.31) hi = this.bias; else lo = this.bias;
    }
  }
  /* A frozen continent at the bottom, open water around it, a mostly wet Arctic. */
  polar(y) {
    const lat = 90 - 360 * y;
    return 1.5 * smooth(66, 80, -lat) - 0.7 * smooth(44, 58, -lat) * (1 - smooth(64, 74, -lat)) - 0.45 * smooth(66, 80, lat);
  }
  /* The octaves around (X,Y), ready for eval() at nearby points. */
  around(X, Y, K) {
    const o = [];
    for (let k = 0; k <= K; k++) o.push(locate(X, Y, k, this.sH[k]));
    return { o, wx: locate(X, Y, 1, this.sT[60]), wy: locate(X, Y, 1, this.sT[61]), y: toNum(Y) };
  }
  /* x at offset (dx,dy) world units from the point. With z given, also e: the height
     as it looks at zoom z, for colours and shading. */
  eval(A, dx, dy, z, out) {
    let x = this.bias + this.polar(A.y + dy);
    if (!out) return this.climb(A, 0, A.o.length, dx, dy, x);
    out[0] = x; out[1] = x * G ** (z + 1);
    return this.climb(A, 0, A.o.length, dx, dy, x, z, out);
  }
  /* Octaves from..to of the recurrence. */
  climb(A, from, to, dx, dy, x, z, out) {
    let e = out ? out[1] : 0, bx = dx, by = dy;
    if (from < 2) {                                   // bend the first two, so continents lean and curl
      const w = A.wx, v = A.wy;
      bx += 0.035 * noise(w.cx, w.cy, w.fx + dx * 8, w.fy + dy * 8, w.s, w.mask);
      by += 0.035 * noise(v.cx, v.cy, v.fx + dx * 8, v.fy + dy * 8, v.s, v.mask);
    }
    for (let k = from; k < to; k++) {
      const o = A.o[k], s = 2 ** (k + BASE), warp = k < 2, free = loose(k);
      const n = AMP * noise(o.cx, o.cy, o.fx + (warp ? bx : dx) * s, o.fy + (warp ? by : dy) * s, o.s, o.mask);
      x = limit(G * x, free) + n;
      if (out) {
        const a = G ** (z - k);
        e = limit(e, free * Math.max(a, 2.3));
        const rug = smooth(0.45, 1.3, e) * (1 - smooth(1.2, 2.6, a));   // ridges, only at the sizes in view
        e += a * (n * (1 - rug) + rug * (0.8 - Math.abs(n) * 1.7));
      }
    }
    if (out) { out[0] = x; out[1] = e; }
    return x;
  }
  at(X, Y, K) { return this.eval(this.around(X, Y, K), 0, 0); }

  /* Coarse octaves plus climate on a grid: 4 floats a node. */
  grid(X, Y, z, nx, ny, step, buf) {
    const K = Math.max(1, Math.floor(z - 1)), A = this.around(X, Y, K);
    const w = 2 ** -z, out = [0, 0], hx = (nx - 1) / 2 * step * w, hy = (ny - 1) / 2 * step * w;

    // Octaves far bigger than the view are almost flat across it: nine points and a
    // curve through them will do. This is what keeps deep zooms as quick as shallow ones.
    const F = z >= 10 ? Math.floor(z - 8) : 0, nine = [];
    if (F) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      out[0] = this.bias + this.polar(A.y + j * hy); out[1] = out[0] * G ** (z + 1);
      this.climb(A, 0, F, i * hx, j * hy, out[0], z, out); nine.push(out[0], out[1]);
    }

    // climate, on every third node
    const clim = [], T3 = 3, cxn = Math.ceil((nx - 1) / T3) + 1, cyn = Math.ceil((ny - 1) / T3) + 1;
    for (let k = Math.max(0, Math.floor(z) - 5); k <= Math.max(0, Math.floor(z + 1)); k++) {
      const d = k - z, wt = Math.min(1, Math.max(0, d + 5)) * Math.min(1, Math.max(0, z <= 0 ? 1 : 1 - d)) * (d > 0 ? 0.6 : 0.8);
      if (wt > 0) clim.push([wt, locate(X, Y, k, this.sM[k]), locate(X, Y, k, this.sT[k]), 2 ** (k + BASE)]);
    }
    const C = new Float32Array(cxn * cyn * 2);
    for (let j = 0, p = 0; j < cyn; j++) for (let i = 0; i < cxn; i++) {
      const dx = i * T3 * step * w - hx, dy = j * T3 * step * w - hy;
      let m = 0, t = 0;
      for (const [wt, M, T, s] of clim) {
        m += wt * noise(M.cx, M.cy, M.fx + dx * s, M.fy + dy * s, M.s, M.mask);
        t += wt * noise(T.cx, T.cy, T.fx + dx * s, T.fy + dy * s, T.s, T.mask);
      }
      C[p++] = m * 1.7; C[p++] = t * 0.8;
    }

    const latW = 1 - 0.6 * smooth(3, 12, z);
    for (let j = 0, p = 0; j < ny; j++) {
      const dy = j * step * w - hy, lat = Math.abs(90 - 360 * (A.y + dy));
      // dry belts near 25 degrees, wet equator; cold towards the poles
      const dry = (1 - 0.85 * smooth(3, 12, z)) * (0.62 * Math.exp(-(((lat - 25) / 11) ** 2)) - 0.55 * Math.exp(-((lat / 12) ** 2)) - 0.12);
      const cold = latW * ((lat - 62) / 22 + 0.6 * smooth(64, 70, lat));
      const v = dy / hy, v0 = v * (v - 1) / 2, v1 = 1 - v * v, v2 = v * (v + 1) / 2;
      const jj = Math.min(cyn - 2, Math.floor(j / T3)), fj = j / T3 - jj;
      for (let i = 0; i < nx; i++, p += 4) {
        const dx = i * step * w - hx;
        if (F) {
          const u = dx / hx, u0 = u * (u - 1) / 2, u1 = 1 - u * u, u2 = u * (u + 1) / 2, q = nine;
          for (let c = 0; c < 2; c++)
            out[c] = v0 * (u0 * q[c] + u1 * q[c + 2] + u2 * q[c + 4]) + v1 * (u0 * q[c + 6] + u1 * q[c + 8] + u2 * q[c + 10])
                   + v2 * (u0 * q[c + 12] + u1 * q[c + 14] + u2 * q[c + 16]);
        } else { out[0] = this.bias + this.polar(A.y + dy); out[1] = out[0] * G ** (z + 1); }
        this.climb(A, F, K + 1, dx, dy, out[0], z, out);
        buf[p] = out[0]; buf[p + 1] = out[1];
        const ii = Math.min(cxn - 2, Math.floor(i / T3)), fi = i / T3 - ii, c = (jj * cxn + ii) * 2, d = c + cxn * 2;
        const mix4 = o => (C[c + o] * (1 - fi) + C[c + 2 + o] * fi) * (1 - fj) + (C[d + o] * (1 - fi) + C[d + 2 + o] * fi) * fj;
        buf[p + 2] = mix4(0) + dry; buf[p + 3] = mix4(1) + cold;
      }
    }
    return K;
  }
}

if (typeof module !== 'undefined') module.exports = { World, toFix, toNum, mod1, ONE, noise, hash };
