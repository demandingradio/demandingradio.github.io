// Outback: painting with blobs and limbs, then an outline round the lot; and legs that walk.
P.parts.artMore.easel = (art) => {
  const { A } = art;

  const { can, shade } = A;

  let s = 5;

  const rnd = () => {
    s = (s * 48271) % 2147483647;
    return s / 2147483647;
  };

  // ---------- a little easel: blobs and limbs, then an outline ----------
  function easel(w, h, k = 1) {
    const W = Math.round(w * k),
      H = Math.round(h * k),
      px = Array.from({ length: H }, () => Array(W).fill(null)),
      set = (x, y, c) => {
        x |= 0;
        y |= 0;
        if (x >= 0 && y >= 0 && x < W && y < H) px[y][x] = c;
      };
    const e = {
      blob(cx, cy, rx, ry, [l, m, d], pow = 2, rough = 0) {
        cx *= k;
        cy *= k;
        rx *= k;
        ry *= k;
        for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
          for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
            const u = (x - cx) / rx,
              v = (y - cy) / ry,
              q = Math.abs(u) ** pow + Math.abs(v) ** pow;
            if (q > 1 + (rnd() - 0.5) * rough) continue;
            const t = -u * 0.3 - v * 0.95 + (rnd() - 0.5) * rough;
            set(x, y, t > 0.42 ? l : t > -0.42 ? m : d);
          }
        return e;
      },
      limb(x0, y0, x1, y1, w2, c, c2 = c) {
        x0 *= k;
        y0 *= k;
        x1 *= k;
        y1 *= k;
        w2 *= k;
        const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)) + 1;
        for (let i = 0; i <= n; i++) {
          const x = x0 + ((x1 - x0) * i) / n,
            y = y0 + ((y1 - y0) * i) / n;
          for (let a = 0; a < w2; a++) for (let b = 0; b < (Math.abs(y1 - y0) < Math.abs(x1 - x0) ? w2 : 1); b++) set(x + a, y + b, a === 0 ? c : c2);
        }
        return e;
      },
      dot(x, y, c, w2 = 1, h2 = 1) {
        for (let a = 0; a < w2 * k; a++) for (let b = 0; b < h2 * k; b++) set(x * k + a, y * k + b, c);
        return e;
      },
      done(o) {
        const mk = (flip) => {
          const [c, g] = can(W + 2, H + 1);
          for (let y = -1; y <= H; y++)
            for (let x = -1; x <= W; x++) {
              let q = px[y] && px[y][x];
              if (!q) {
                const N = [
                  [1, 0],
                  [-1, 0],
                  [0, 1],
                  [0, -1],
                ].some(([a, b]) => px[y + b] && px[y + b][x + a]);
                if (N && y < H) q = o;
              }
              if (q) shade(g, flip ? W - x : x + 1, y + 1, q);
            }
          return c;
        };
        return [mk(0), mk(1)];
      },
    };
    return e;
  }

  // legs on a four-legged thing: [x at the hip], swung by the frame
  const SW = [
      [-2, 2, 2, -2],
      [0, 0, 0, 0],
      [2, -2, -2, 2],
      [0, 0, 0, 0],
    ],
    legs = (e, xs, y0, y1, w, c, d, f, sw = 1) => xs.forEach((x, i) => e.limb(x, y0, x + SW[f][i] * sw, y1 - (SW[f][i] > 0 ? 0.6 : 0), w, i % 2 ? d : c, d));

  Object.assign(art, { can, rnd, easel, legs });
};
