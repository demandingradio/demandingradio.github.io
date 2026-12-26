// Real shallow water on a grid: the local-inertial equation used for flood maps (Bates et al. 2010),
// with Manning friction, plus seepage through wood (fast) and mud (slow).
import { NX, NY, N, DX } from './terrain.js';
const G = 9.81, MAN = 0.04 * 0.04, EPS = 1e-4;
export const K_WOOD = 0.16, K_MUD = 0.0012;

const LK = Math.log(K_MUD / K_WOOD), R = new Float64Array(602);
for (let i = 0; i < 602; i++) R[i] = 1 / Math.pow(Math.max(0.004, i / 100), 7 / 3);

export class Water {
  constructor(bed) {
    this.bed = bed;
    this.dam = new Float32Array(N);   // height of wood standing on the bed
    this.seal = new Float32Array(N);  // 0 bare sticks, 1 packed with mud
    this.d = new Float32Array(N);     // water depth
    this.qx = new Float32Array(N);    // free flow across the face to the +x neighbour, m2/s
    this.qy = new Float32Array(N);
    this.sx = new Float32Array(N);    // seepage across the same faces
    this.sy = new Float32Array(N);
    this.H = new Float32Array(N); this.T = new Float32Array(N); this.out = new Float32Array(N);
    this.inflow = 0.65; this.t = 0; this.lost = 0;
    this.src = [];
    // only cells that could ever hold water are worked out
    this.i0 = new Int16Array(NY); this.i1 = new Int16Array(NY);
    for (let j = 0; j < NY; j++) { let a = NX, b = -1; for (let i = 0; i < NX; i++) if (bed[j * NX + i] < 8.2) { a = Math.min(a, i); b = i; } this.i0[j] = Math.max(1, a - 1); this.i1[j] = Math.min(NX - 2, b + 1); }
    // of those, the stretch of each row that is wet just now, with a margin
    this.a0 = Int16Array.from(this.i0); this.a1 = Int16Array.from(this.i1); this.w0 = new Int16Array(NY); this.w1 = new Int16Array(NY); this.H.set(bed);
    for (let j = 1; j < NY - 1; j++) { const k = j * NX + 2; if (bed[k] < bed[(j | 0) * NX + 2] + 1 && bed[k] < 4.6) this.src.push(k); }
  }
  step(dt) {
    const { bed, dam, seal, d, qx, qy, sx, sy, H, T, out, a0: i0, a1: i1, w0, w1 } = this;
    for (const k of this.src) d[k] += this.inflow * dt / (this.src.length * DX * DX);
    for (let j = 0; j < NY; j++) for (let k = j * NX + Math.max(0, i0[j] - 1), e = j * NX + Math.min(NX - 1, i1[j] + 1); k <= e; k++) { H[k] = bed[k] + d[k]; T[k] = bed[k] + dam[k]; }
    const gdt = G * dt;
    for (let j = 1; j < NY - 1; j++) {
      for (let k = j * NX + i0[j], e = j * NX + i1[j]; k <= e; k++) {
        const dk = d[k], a = H[k], tk = T[k];
        {
          const m = k + 1, dm = d[m];
          if (dk < EPS && dm < EPS) { qx[k] = 0; sx[k] = 0; } else {
            const b = H[m], tm = T[m], top = tk > tm ? tk : tm, hi = a > b ? a : b, hf = hi - top;
            if (hf > 1e-3) {
              const p = qx[k], q0 = 0.8 * p + 0.1 * (qx[k - 1] + qx[k + 1]);
              // hf^(7/3) from a table: the cube root is the slow part
              const z = hf * 100, zi = z >= 599 ? 599 : z | 0;
              qx[k] = (q0 - gdt * hf * (b - a) / DX) / (1 + gdt * MAN * (p < 0 ? -p : p) * (R[zi] + (R[zi + 1] - R[zi]) * (z - zi)));
            } else qx[k] = 0;
            const wk = dam[k] > 0.02, wm = dam[m] > 0.02;
            if (wk || wm) {
              const lo = bed[k] > bed[m] ? bed[k] : bed[m], wet = (hi < top ? hi : top) - lo;
              const sl = wk ? (wm ? (seal[k] > seal[m] ? seal[k] : seal[m]) : seal[k]) : seal[m];
              sx[k] = wet > 0 ? K_WOOD * Math.exp(LK * sl) * (a - b) / DX * wet : 0;
            } else sx[k] = 0;
          }
        }
        {
          const m = k + NX, dm = d[m];
          if (dk < EPS && dm < EPS) { qy[k] = 0; sy[k] = 0; } else {
            const b = H[m], tm = T[m], top = tk > tm ? tk : tm, hi = a > b ? a : b, hf = hi - top;
            if (hf > 1e-3) {
              const p = qy[k], q0 = 0.8 * p + 0.1 * (qy[k - NX] + qy[k + NX]);
              // hf^(7/3) from a table: the cube root is the slow part
              const z = hf * 100, zi = z >= 599 ? 599 : z | 0;
              qy[k] = (q0 - gdt * hf * (b - a) / DX) / (1 + gdt * MAN * (p < 0 ? -p : p) * (R[zi] + (R[zi + 1] - R[zi]) * (z - zi)));
            } else qy[k] = 0;
            const wk = dam[k] > 0.02, wm = dam[m] > 0.02;
            if (wk || wm) {
              const lo = bed[k] > bed[m] ? bed[k] : bed[m], wet = (hi < top ? hi : top) - lo;
              const sl = wk ? (wm ? (seal[k] > seal[m] ? seal[k] : seal[m]) : seal[k]) : seal[m];
              sy[k] = wet > 0 ? K_WOOD * Math.exp(LK * sl) * (a - b) / DX * wet : 0;
            } else sy[k] = 0;
          }
        }
      }
    }
    // no cell may give away more water than it has
    const cd = DX / dt;
    for (let j = 1; j < NY - 1; j++) for (let k = j * NX + i0[j], e = j * NX + i1[j]; k <= e; k++) {
      let o = 0, f = qx[k] + sx[k]; if (f > 0) o += f; f = qx[k - 1] + sx[k - 1]; if (f < 0) o -= f; f = qy[k] + sy[k]; if (f > 0) o += f; f = qy[k - NX] + sy[k - NX]; if (f < 0) o -= f;
      out[k] = o > 0 ? Math.min(1, d[k] * cd / o) : 1;
    }
    for (let j = 1; j < NY - 1; j++) for (let k = j * NX + i0[j], e = j * NX + i1[j]; k <= e; k++) {
      let r = qx[k] + sx[k] > 0 ? out[k] : out[k + 1]; if (r < 1) { qx[k] *= r; sx[k] *= r; }
      r = qy[k] + sy[k] > 0 ? out[k] : out[k + NX]; if (r < 1) { qy[k] *= r; sy[k] *= r; }
    }
    const c = dt / DX;
    for (let j = 1; j < NY - 1; j++) for (let k = j * NX + i0[j], e = j * NX + i1[j]; k <= e; k++) {
      d[k] += c * (qx[k - 1] + sx[k - 1] - qx[k] - sx[k] + qy[k - NX] + sy[k - NX] - qy[k] - sy[k]);
      if (d[k] < 0) d[k] = 0;
    }
    this.range();
    for (let j = 0; j < NY; j++) { const k = j * NX + NX - 3; this.lost += (d[k] + d[k + 1] + d[k + 2]) * DX * DX; d[k] *= 0.7; d[k + 1] = 0; d[k + 2] = 0; }
    this.t += dt;
  }
  range() {
    const { d, i0, i1, a0, a1, w0, w1 } = this;
    for (let j = 0; j < NY; j++) { let a = i0[j], b = i1[j]; const r = j * NX; while (a <= b && d[r + a] === 0) a++; while (b >= a && d[r + b] === 0) b--; w0[j] = a > b ? 32000 : a; w1[j] = a > b ? -1 : b; }
    for (let j = 1; j < NY - 1; j++) { const a = Math.min(w0[j - 1], w0[j], w0[j + 1], w0[Math.max(0, j - 2)], w0[Math.min(NY - 1, j + 2)]), b = Math.max(w1[j - 1], w1[j], w1[j + 1], w1[Math.max(0, j - 2)], w1[Math.min(NY - 1, j + 2)]); a0[j] = b < 0 ? 32000 : Math.max(i0[j], a - 2); a1[j] = b < 0 ? -1 : Math.min(i1[j], b + 2); }
    for (const k of this.src) { const j = k / NX | 0; a0[j] = Math.min(a0[j], 1); a1[j] = Math.max(a1[j], 4); }
  }
  volume() { let v = 0; for (let k = 0; k < N; k++) v += this.d[k]; return v * DX * DX; }
  // flow through a cell, m2/s
  flow(k) { const x = (this.qx[k] + this.qx[k - 1]) / 2 + (this.sx[k] + this.sx[k - 1]) / 2, y = (this.qy[k] + this.qy[k - NX]) / 2 + (this.sy[k] + this.sy[k - NX]) / 2; return Math.hypot(x, y); }
}
