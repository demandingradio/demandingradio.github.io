// Outback: what creeps up over the foot of a thing that stands still: dust, grass, stones.
P.parts.look.feet = (light) => {
  const { box, can, clamp, feet, hash, hyp, K, soft, tuss } = light;

  // what creeps up over the foot of a thing that stands still: dust, drifted, and a bit of grass
  // what it’s standing on: 0 red dirt, 1 grass, 2 stubble, 3 pale dirt, 4 paving. Set it while you’re drawing, and put it back to 0
  Object.defineProperty(K, 'turf', { value: 0, writable: true });

  const DUST = [
    ['#a84528', '#c65c36', '#d98a5c'],
    ['#4d6a33', '#5d7c3b', '#85a452'],
    ['#ad7f35', '#c39641', '#e3bd63'],
    ['#a66e52', '#cb9a7b', '#e4c2a8'],
    ['#8a7a68', '#b3a288', '#cfc0a4'],
  ];

  K.foot = (im, seed = 1) => {
    const T = K.turf;
    let L0 = feet.get(im);
    if (!L0) feet.set(im, (L0 = []));
    if (L0[T]) return L0[T];
    const w = im.width,
      h = im.height,
      t = im.getContext('2d').getImageData(0, 0, w, h).data,
      [q, g] = can(w + 12, 16);
    const low = [];
    for (let x = 0; x < w; x++) {
      let y = h - 1;
      while (y > h - 12 && !(t[(y * w + x) * 4 + 3] > 60)) y--;
      low.push(y > h - 12 ? y - h + 12 : null);
    }
    for (let x = -5; x < w + 5; x++) {
      const L = low[clamp(x, 0, w - 1)];
      if (L === null) continue;
      const r = 1 + soft(x + seed * 50, seed, 6) * 3.4;
      for (let k = 0; k < r + 2; k++) {
        const y = Math.round(L + 1 - k);
        if (hash(x + seed, k * 7) > (x < 0 || x >= w ? 0.3 : 1 - k / (r + 1.5))) continue;
        box(g, x + 6, y, 1, 1, DUST[T][k < 1 ? 0 : k < 2.4 ? 1 : 2]);
      }
    }
    for (let i = 0; i < (T === 4 ? 0 : w / 6); i++) {
      const x = (hash(i, seed + 3) * w) | 0,
        L = low[x];
      if (L === null || hash(i, seed + 7) > 0.72) continue;
      tuss(g, x + 6, L + 3, 6, 5 + hash(i, 4) * 3, i + seed * 13, T === 1 ? K.GRASS[2] : undefined);
    }
    return (L0[T] = q);
  };

  K.skirt = (g, src, x, y) => {
    const f = K.foot(src);
    const at = [Math.round(x - f.width / 2), Math.round(y) - 11];
    g.drawImage(f, ...at);
    if (K.stuff) {
      f.coat = 'dust';
      const q = K.made(f);
      if (q) K.stuff.drawImage(q, ...at);
    }
  };

  // the same for any painted ground: darker and scuffed up against a wall, with stones, and grass where nobody walks
  K.press = (L, x, y) => {
    let ao = 0;
    for (const [a, b, w, h] of L) {
      const u = hyp(Math.max(0, Math.abs(x - a) - w) / 16, Math.max(0, y > b ? y - b : b - h - y) / 11);
      if (1 - u > ao) ao = 1 - u;
    }
    return ao * ao * 1.9;
  };

  K.stones = (g, n, W, H, seed, ok) => {
    for (let i = 0; i < n; i++) {
      const x = (hash(i, seed) * W) | 0,
        y = (hash(i, seed + 1) * H) | 0,
        r = hash(i, seed + 2);
      if (!ok(x, y)) continue;
      const w = r > 0.93 ? 5 : r > 0.7 ? 3 : 2;
      box(g, x, y + (w > 2 ? 2 : 1), w + 1, 1, '#7a3220');
      box(g, x, y, w, w > 2 ? 2 : 1, r > 0.5 ? '#c98560' : '#a45b3e');
      box(g, x, y, Math.max(1, w - 2), 1, '#f2c39a');
    }
  };

  K.clump = (g, x, y, big, i) => {
    for (let q = 0; q < 9; q++) box(g, (x + (hash(i, q + 40) - 0.5) * 13) | 0, (y + (hash(i, q + 60) - 0.3) * 5) | 0, 2, 1, '#9a4a2a');
    tuss(g, x, y, big ? 13 : 8, big ? 8 : 5.5, i);
  };
};
