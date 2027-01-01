// Outback: skies, rain, plain red ground and evening glow, for the views from the ground (the title, the verandah, out of windows).
P.parts.townDraw.skyRain = (picture) => {
  const { A, LK } = picture;

  const { hyp, clamp, hash, BAYER: B4, rgb: hex, soft } = P;

  const { can, box, OUT } = A;

  picture.time = 0;

  const D = { cx: 0, cy: 0 };

  const pools = {},
    GLOW = ['#ffe08a', '#ff9d7a', '#a8e0c0', '#ffd0e0'],
    put = (g, im, x, y) => g.drawImage(im, Math.round(x - im.width / 2), Math.round(y - im.height + 1));

  // a band of sky, stepped between colours with a dither, the way it had to be done with so few of them
  const skies = {};

  function sky(w, h, cols, key) {
    const k = key + w + 'x' + h;
    if (skies[k]) return skies[k];
    for (const q in skies) if (q.startsWith(key)) delete skies[q];
    const [c, g] = can(w, h),
      im = g.createImageData(w, h),
      C = cols.map(hex);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const v = (y / h) * (C.length - 1) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.62,
          q = C[clamp(Math.round(v), 0, C.length - 1)],
          i = (y * w + x) * 4;
        im.data[i] = q[0];
        im.data[i + 1] = q[1];
        im.data[i + 2] = q[2];
        im.data[i + 3] = 255;
      }
    g.putImageData(im, 0, 0);
    return (skies[k] = c);
  }

  const DUSK = ['#3a2f63', '#5b3f78', '#8a4f80', '#bf6378', '#e58a63', '#f6b667', '#fbd98c'],
    NIGHT = ['#0f1030', '#141539', '#1b1a45', '#262152', '#35295c', '#4a3362'],
    WETD = ['#3b3a55', '#4b4862', '#5f5a72', '#7a6f80', '#96848a'];

  const range = (g, w, y, seed, tall, col, off = 0, step = 46) => {
    g.fillStyle = col;
    for (let x = 0; x < w; x++) {
      const u = (x + off) / step,
        i = Math.floor(u),
        f = u - i,
        s = f * f * (3 - 2 * f),
        h = (hash(i, seed) * (1 - s) + hash(i + 1, seed) * s) * tall + Math.sin((x + off) / 7) * 0.8;
      g.fillRect(x, Math.round(y - h), 1, Math.ceil(h) + 1);
    }
  };

  D.rain = (g, w, h, v) => {
    if (v <= 0) return;
    const n = Math.round(((w * h) / 620) * v);
    g.fillStyle = 'rgba(214,226,240,.55)';
    for (let i = 0; i < n; i++) {
      const s = 330 + hash(i, 5) * 160,
        l = 5 + ((hash(i, 6) * 5) | 0),
        y = ((hash(i, 1) * h * 3 + picture.time * s) % (h + 20)) - 10,
        x = (((hash(i, 2) * w * 1.3 - y * 0.18) % w) + w) % w;
      g.fillRect(x | 0, y | 0, 1, l);
    }
    g.fillStyle = 'rgba(230,238,246,.5)';
    for (let i = 0; i < n / 3; i++) {
      const p = (picture.time * 3 + hash(i, 8)) % 1,
        x = hash(i + Math.floor(picture.time * 3 + hash(i, 8)) * 31, 3) * w,
        y = hash(i + Math.floor(picture.time * 3 + hash(i, 8)) * 17, 4) * h;
      if (p < 0.4) {
        g.fillRect((x - 1) | 0, y | 0, 3, 1);
        if (p < 0.2) g.fillRect(x | 0, (y | 0) - 1, 1, 1);
      }
    }
  };

  const tint = (g, w, h, c) => {
      g.globalCompositeOperation = 'multiply';
      g.fillStyle = c;
      g.fillRect(0, 0, w, h);
      g.globalCompositeOperation = 'source-over';
    },
    glow = (g, x, y, r, c = '255,170,80', a = 0.1) => {
      g.globalCompositeOperation = 'lighter';
      const id = Math.round(r) + c;
      let im = pools[id];
      if (!im) {
        const R1 = Math.round(r),
          [q, b] = can(R1 * 2 + 1, Math.round(R1 * 1.6) + 1),
          H1 = q.height;
        b.fillStyle = `rgb(${c})`;
        for (let j = 0; j < H1; j++)
          for (let i = 0; i < q.width; i++) {
            const d = hyp(i - R1, (j - H1 / 2) / 0.8) / R1,
              lv = d < 0.45 ? 3 : d < 0.72 ? 2 : d < 1 ? 1 : 0;
            if (lv) {
              b.globalAlpha = lv / 3;
              b.fillRect(i, j, 1, 1);
            }
          }
        im = pools[id] = q;
      }
      g.globalAlpha = Math.min(1, a * 3);
      g.drawImage(im, Math.round(x - im.width / 2), Math.round(y - im.height / 2));
      g.globalAlpha = 1;
      g.globalCompositeOperation = 'source-over';
    };

  // ---------- the road, from the side: behind the title ----------
  const wides = {},
    wide = (id, w, h, f) => {
      const k = id + w + 'x' + h;
      if (wides[k]) return wides[k];
      for (const q in wides) if (q.startsWith(id)) delete wides[q];
      const [c, g] = can(w, h),
        im = g.createImageData(w, h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) f(im.data, (y * w + x) * 4, x, y);
      g.putImageData(im, 0, 0);
      return (wides[k] = c);
    },
    streak = (x, y, k) => {
      const i = Math.floor(x / k),
        f = x / k - i,
        t = f * f * (3 - 2 * f);
      return hash(i, y + 60) * (1 - t) + hash(i + 1, y + 60) * t;
    };

  const plain = (w, h, wet) =>
      wide(wet ? 'plW' : 'plD', w, h, (d, i, x, y) => {
        const z = y / h;
        P.soil(d, i, 1.1 + z * 2.6 + (streak(x, y >> (z > 0.4 ? 2 : 1), 14 + z * 60) - 0.5) * (0.7 + z) + (hash(x, y) > 0.985 ? 1 : 0), x, y, wet ? 1 : 0, 0);
      }),
    track1 = (w) =>
      wide('trk', w, 36, (d, i, x, y) => {
        const e = Math.min(y, 35 - y),
          rut = Math.min(Math.abs(y - 12), Math.abs(y - 25));
        if (e < 5 && e < P.DITH(x, y) * 5 + 2.5 + (streak(x, 1, 9) - 0.5) * 3) return;
        P.soil(d, i, 3.7 + (rut < 3 ? 1 - rut * 0.3 : 0) + (streak(x, y >> 1, 30) - 0.5) * 1.2 - (e < 7 ? 1.1 : 0), x, y, 0, 0);
      });

  const sunny = (g, w, h, x, y, a) => {
    g.globalCompositeOperation = 'lighter';
    LK.pool(g, x, y, Math.round(h * 0.8), '255,140,50', a, 0.8);
    LK.pool(g, x, y, Math.round(h * 0.3), '255,190,90', a, 0.9);
    g.globalCompositeOperation = 'source-over';
    LK.edge(g, w, h, 0.4);
  };

  Object.assign(picture, { hyp, clamp, hash, hex, soft, can, box, OUT, D, GLOW, put, sky, DUSK, NIGHT, WETD, range, tint, glow, plain, track1, sunny });
};
