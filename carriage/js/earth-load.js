// Carriage: opens the Earth (earth/earth.bin: Natural Earth's public-domain map data, packed by carriage-dev/earth/build.py)
// in a worker, so the train doesn't stutter. Every coast, border, lake and river comes out as 'arcs' (lines), each in
// seven levels of detail, from every bend to barely a shape, both as points on a sphere and as points on a flat map.
import { BrotliDecode } from '../vendor/brotli-decode.js';
import { FINE, reaches } from './earth-draw.js';

const TOP = 85 * Math.PI / 180;

onmessage = async () => {
  try {
    const r = await fetch(new URL('../earth/earth.bin', import.meta.url)); if (!r.ok) throw new Error('earth ' + r.status);
    const p = new Int8Array(await r.arrayBuffer()), o = BrotliDecode(p), b = new Uint8Array(o.buffer, o.byteOffset, o.length);
    const n = b[0] | b[1] << 8 | b[2] << 16 | b[3] << 24, H = JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + n)));
    let i = 4 + n; const num = () => { let v = 0, k = 0, c; do { c = b[i++]; v |= (c & 127) << k; k += 7; } while (c & 128); return (v >>> 1) ^ -(v & 1); };
    const N = H.lens.length, D = Math.PI / 180 / H.q, L = FINE.map(() => ({ xyz: [], flat: [], off: new Uint32Array(N + 1) })),
      cap = new Float32Array(N * 4), box = new Float32Array(N * 4);
    for (let a = 0; a < N; a++) {
      const m = H.lens[a], X = new Int32Array(m), Y = new Int32Array(m); let x = 0, y = 0;
      for (let k = 0; k < m; k++) { X[k] = x += num(); Y[k] = y += num(); }
      const w = weights(X, Y, m, H.q);
      let cx = 0, cy = 0, cz = 0, x0 = 9, x1 = -9, y0 = 9, y1 = -9;
      FINE.forEach((tol, l) => {
        const q = L[l]; let px = 0, py = 0, any = false;
        const add = (u, v) => {
          const lo = u * D, la = v * D, c = Math.cos(la), t = Math.max(-TOP, Math.min(TOP, la));
          q.xyz.push(c * Math.cos(lo), c * Math.sin(lo), Math.sin(la)); q.flat.push(lo, Math.asinh(Math.tan(t)), la);
        };
        for (let k = 0; k < m; k++) {
          if (k && k < m - 1 && w[k] <= tol) continue;
          // a long straight border bends on a globe
          if (any) {
            const s = Math.ceil(Math.max(Math.abs(X[k] - px), Math.abs(Y[k] - py) / 3) / (3 * H.q));
            for (let j = 1; j < s; j++) add(px + (X[k] - px) * j / s, py + (Y[k] - py) * j / s);
          }
          add(X[k], Y[k]); px = X[k]; py = Y[k]; any = true;
        }
        q.off[a + 1] = q.xyz.length / 3;
      });
      // how big it is and where, to leave out what can't be seen
      const q = L[3], s = q.off[a], e = q.off[a + 1];
      for (let k = s; k < e; k++) {
        cx += q.xyz[k * 3]; cy += q.xyz[k * 3 + 1]; cz += q.xyz[k * 3 + 2]; const u = q.flat[k * 3], v = q.flat[k * 3 + 1];
        x0 = Math.min(x0, u); x1 = Math.max(x1, u); y0 = Math.min(y0, v); y1 = Math.max(y1, v);
      }
      const d = Math.hypot(cx, cy, cz) || 1; cx /= d; cy /= d; cz /= d; let far = 1;
      for (let k = s; k < e; k++) far = Math.min(far, cx * q.xyz[k * 3] + cy * q.xyz[k * 3 + 1] + cz * q.xyz[k * 3 + 2]);
      cap.set([cx, cy, cz, Math.acos(Math.max(-1, Math.min(1, far))) + 0.0009], a * 4); box.set([x0 - 0.001, y0 - 0.001, x1 + 0.001, y1 + 0.001], a * 4);
    }
    delete H.lens; const send = [cap.buffer, box.buffer];
    for (const q of L) { q.xyz = new Float32Array(q.xyz); q.flat = new Float32Array(q.flat); send.push(q.xyz.buffer, q.flat.buffer, q.off.buffer); }
    const far = reaches({ H, L, box }); send.push(far.buffer); postMessage({ H, L, cap, box, far }, send);
  } catch (e) { postMessage({ error: String(e) }); }
};

// how much each bend matters: how far out the line would be without it (Douglas and Peucker's way)
function weights(X, Y, n, q) {
  const w = new Float32Array(n).fill(0), st = [0, n - 1, 1e9];
  while (st.length) {
    const lim = st.pop(), b = st.pop(), a = st.pop(); if (b - a < 2) continue;
    const c = Math.max(0.15, Math.cos(Y[a] / q * Math.PI / 180)), dx = (X[b] - X[a]) * c, dy = Y[b] - Y[a], l = dx * dx + dy * dy; let m = -1, mi = a + 1;
    for (let i = a + 1; i < b; i++) {
      let ex = (X[i] - X[a]) * c, ey = Y[i] - Y[a]; if (l) { const u = Math.max(0, Math.min(1, (ex * dx + ey * dy) / l)); ex -= u * dx; ey -= u * dy; }
      const d = ex * ex + ey * ey; if (d > m) { m = d; mi = i; }
    }
    const d = Math.min(lim, Math.sqrt(m)); w[mi] = Math.max(d, 1e-3); st.push(a, mi, d, mi, b, d);
  }
  return w;
}
