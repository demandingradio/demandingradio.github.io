// Outback: the pictures of the field: pale ground, holes, heaps, the winch, lamps and loose stones.
P.parts.opalDraw.diggings = (picture) => {
  const { A, T } = picture;

  const { clamp, hash } = P;

  const { can, box, OUT, pic } = A,
    FD = P.TOWN.FIELD,
    F = T.field,
    R = Math.round,
    wav = (a, k, s) => {
      const u = ((a / 6.2832 + 1) % 1) * k,
        i = Math.floor(u),
        f = u - i,
        t = f * f * (3 - 2 * f);
      return hash(i % k, s) * (1 - t) + hash((i + 1) % k, s) * t;
    };

  const HOT = ['#1f6fc0', '#28a0a8', '#4fd08c', '#f4e27a', '#f08a4c', '#e2566e', '#a05ac8'];

  // ---------- a hole: white dirt thrown out all round, the back wall going down in stripes, and then the dark ----------
  const paint = (rx, ry, n, v) => {
    const W = Math.ceil(rx * 2.1) * 2,
      H = Math.ceil(ry * 2.4) * 2,
      [c, g] = can(W, H),
      im = g.createImageData(W, H),
      d = im.data,
      drop = Math.min(3 + n * 1.5, ry * 1.05);
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const dx = x - W / 2 + 0.5,
          dy = y - H / 2 + 0.5,
          a = Math.atan2(dy / ry, dx / rx),
          u = Math.hypot(dx / rx, dy / ry) * (1 + (wav(a, 9, v) - 0.5) * 0.13),
          i = (y * W + x) * 4,
          z = P.DITH(x, y);
        if (u < 1) {
          const top = -ry * Math.sqrt(Math.max(0, 1 - (dx / rx) ** 2)),
            e = dy - top;
          if (n < 2) {
            P.soil(d, i, 1.4 + e * 0.12 + (dx < 0 ? 0 : 0.6), x, y, 0, 0);
          } else if (e < drop + z * 2) {
            const t = e / drop;
            P.soil(d, i, 4.4 - t * 4.1 + ((e + hash(v, x >> 4)) % 5 < 1 ? -1 : 0) - Math.abs(dx / rx) * 0.8, x, y, e < 3 ? 0 : 5, 0);
          } else {
            const k = clamp((e - drop) / 8, 0, 1);
            d[i] = 38 - k * 14;
            d[i + 1] = 18 - k * 8;
            d[i + 2] = 26 - k * 8;
            d[i + 3] = 255;
          }
          if (u > 0.9 && dy > 0 && n > 1) P.soil(d, i, 1.2, x, y, 5, 0);
          continue;
        }
        const far = 1.3 + wav(a, 13, v + 3) * 0.42 + wav(a, 31, v + 5) * 0.2 + Math.min(0.12, n * 0.02),
          q = (u - 1) / (far - 1);
        if (q > 1 - z * 0.5 - 0.25) continue;
        P.soil(d, i, 6 - q * 1.7 + ((-dx / rx) * 0.7 - (dy / ry) * 0.35) + (hash(x + v, y) - 0.5) * 1.3 + (u < 1.09 ? (dy < 0 ? -1.6 : 1) : 0), x, y, 5, 0);
      }
    g.putImageData(im, 0, 0);
    for (let i = 0; i < 4 + n * 3; i++) {
      const a = hash(i, v + 9) * 6.283,
        u = 1.2 + hash(i, v + 11) * 0.75,
        x = R(W / 2 + Math.cos(a) * rx * u),
        y = R(H / 2 + Math.sin(a) * ry * u);
      box(g, x, y + 1, 3, 1, '#a9785a');
      box(g, x, y, 2, 1, i % 3 ? '#fff6e4' : '#cfae84');
    }
    return c;
  };

  const made = new Map(),
    hole = (h) => {
      let q = made.get(h);
      if (!q || q.n !== h.n) {
        const [a, b] = F.size(h.n);
        q = { n: h.n, c: paint(a, b, h.n, h.v) };
        made.set(h, q);
      }
      return q.c;
    },
    OLD = [...FD.shafts.map(([x, y], i) => ({ x, y, c: paint(19, 11, 8, 40 + i) })), ...FD.winches.map(([x, y], i) => ({ x, y, c: paint(24, 14, 9, 60 + i) }))];

  // ---------- the old heaps ----------
  const heap = [0, 1, 2].map((v) => {
    const W = 78,
      H = 34,
      [c, g] = can(W, H),
      im = g.createImageData(W, H);
    for (let x = 0; x < W; x++) {
      const e = Math.min(x, W - 1 - x) / (W / 2),
        k = Math.sin(clamp(e * 1.25, 0, 1) * 1.5708),
        top = H - 5 - k * (17 + v * 4 + hash((x / 13) | 0, v) * 2) - hash(x >> 1, v + 7) * 1.6 * k,
        foot = H - 1 - (1 - k) * 5;
      for (let y = 0; y < H; y++) {
        const z = P.DITH(x, y);
        if (y < top || y > foot + z * 2 - 1) continue;
        const t = (y - top) / (foot - top);
        P.soil(im.data, (y * W + x) * 4, 6.6 - t * 1.8 - (x / W - 0.3) * 2.6 + (hash(x, y + v * 50) - 0.5) * 1.4 - (y - top < 1.5 ? -0.5 : 0), x, y, 5, 0);
      }
    }
    g.putImageData(im, 0, 0);
    for (let i = 0; i < 12; i++) {
      const x = (14 + hash(i, v + 30) * 50) | 0,
        y = (14 + hash(i, v + 31) * 17) | 0;
      box(g, x, y + 1, 3, 1, '#b08058');
      box(g, x, y, 2, 1, i % 2 ? '#fffaf0' : '#d3b48c');
    }
    return c;
  });

  const sign = pic(34, 34, (g) => {
    box(g, 15, 14, 4, 20, OUT);
    box(g, 16, 14, 1, 19, '#c79a63');
    box(g, 17, 14, 1, 19, '#8f6a4c');
    box(g, 0, 0, 34, 18, OUT);
    box(g, 1, 1, 32, 16, '#f0cf6a');
    box(g, 1, 1, 32, 1, '#fbe9a8');
    box(g, 5, 5, 2, 2, OUT);
    box(g, 4, 7, 4, 4, OUT);
    box(g, 3, 11, 2, 2, OUT);
    box(g, 8, 10, 2, 2, OUT);
    box(g, 3, 5, 1, 2, OUT);
    box(g, 9, 5, 1, 3, OUT);
    box(g, 12, 12, 9, 3, OUT);
    for (let i = 0; i < 4; i++) box(g, 24, 4 + i * 3, 6, 1, '#8a4a30');
  });

  // two posts, a roller, a handle and a rope. (turn: how far round the handle is. down: how far the bucket is)
  const winch = (g, x, y, w, turn, down, load) => {
    const L = R(x - w - 3),
      Q = R(x + w),
      Y = R(y),
      top = Y - 27;
    for (const a of [L, Q]) {
      box(g, a, top - 3, 4, 31, OUT);
      box(g, a + 1, top - 2, 1, 29, '#c08a5c');
      box(g, a + 2, top - 2, 1, 29, '#7a4a34');
      box(g, a - 3, Y - 1, 10, 3, OUT);
    }
    box(g, L - 4, top, Q - L + 12, 5, OUT);
    box(g, L - 3, top + 1, Q - L + 10, 3, '#a9714a');
    box(g, L - 3, top + 1, Q - L + 10, 1, '#d9a06c');
    const X = R(x) - 7;
    box(g, X - 1, top - 1, 16, 7, OUT);
    for (let i = 0; i < 7; i++) (box(g, X + i * 2, top, 1, 5, '#e6cfa4'), box(g, X + i * 2 + 1, top, 1, 5, '#b89660'));
    const hx = Q + 8,
      hy = top + 2,
      cy = R(Math.sin(turn) * 6);
    box(g, hx - 1, Math.min(hy, hy + cy) - 1, 3, Math.abs(cy) + 4, OUT);
    box(g, hx, Math.min(hy, hy + cy), 1, Math.abs(cy) + 2, '#b9bdc0');
    box(g, hx, hy + cy - 1, 6, 4, OUT);
    box(g, hx + 1, hy + cy, 4, 2, '#c9543c');
    const e = R(top + 6 + down);
    box(g, R(x), top + 5, 1, Math.max(0, e - top - 5), '#e6cfa4');
    if (down < 30) {
      box(g, R(x) - 6, e, 12, 9, OUT);
      box(g, R(x) - 5, e + 1, 10, 7, '#7d8a90');
      box(g, R(x) - 5, e + 1, 3, 7, '#b4c0c4');
      if (load) box(g, R(x) - 4, e - 2, 9, 3, '#f0d9b2');
    }
  };

  const lamp = (g, x, y) => {
    box(g, x - 3, y - 9, 7, 10, OUT);
    box(g, x - 2, y - 7, 5, 5, '#ffe9a0');
    box(g, x - 2, y - 2, 5, 2, '#8d3a30');
    box(g, x - 1, y - 11, 3, 2, OUT);
  };

  // ---------- stones. On the ground they're all the same. Wet, they aren't ----------
  const dry = [0, 1, 2, 3, 4].map((v) =>
      pic(9, 7, (g) => {
        const w = [7, 9, 6, 8, 7][v],
          h = [6, 6, 5, 7, 5][v],
          C = [
            ['#f1dcb8', '#d3b48c', '#a57f60'],
            ['#e2b894', '#c08f6c', '#8d5f48'],
            ['#e9d3b4', '#c9a27c', '#94694e'],
            ['#d9a884', '#b67d5c', '#80503e'],
            ['#f4e6cc', '#d9c09a', '#a98a68'],
          ][v];
        const O = '#6d3a2e';
        box(g, 2, 7 - h, w - 4, h, O);
        box(g, 1, 8 - h, w - 2, h - 2, O);
        box(g, 0, 9 - h, w, h - 3, O);
        box(g, 2, 8 - h, w - 4, h - 2, C[1]);
        box(g, 1, 9 - h, w - 2, h - 4, C[1]);
        box(g, 2, 8 - h, w - 4, 1, C[0]);
        box(g, 1, 9 - h, 2, Math.max(1, h - 5), C[0]);
        box(g, 3, 5, w - 5, 1, C[2]);
      }),
    ),
    wetC = [
      ['#8f7a68', '#6f5a4c'],
      ['#94694e', '#6f4a38'],
      ['#8a7060', '#66504a'],
      ['#855a46', '#603c32'],
      ['#a08a70', '#7a6654'],
    ];

  const GREY = [
    ['#b9bcc4', '#8f94a0', '#6b6f7e'],
    ['#c9b48f', '#a08a68', '#7a664c'],
    ['#a89ab4', '#83748f', '#5e526a'],
    ['#e0dfd8', '#b9b8b4', '#8f8e90'],
  ];

  // the colour rolls round as the stone turns
  const fire = (x, y, t, v) =>
    HOT[Math.floor(((Math.sin(x * 0.55 + v) + Math.sin(y * 0.7 + x * 0.22 + t * 2.2) + hash(x >> 1, (y >> 1) + v) * 1.5) * 1.15 + t * 1.6 + 70) % 7)];

  const lump = (g, cx, cy, a, b, v, f) => {
    for (let y = -b; y <= b; y++) {
      const w = R(Math.sqrt(Math.max(0, 1 - (y / (b + 0.4)) ** 2)) * a * (1 + (hash(y, v) - 0.5) * 0.16));
      if (!w) continue;
      box(g, cx - w - 1, cy + y, w * 2 + 2, 1, OUT);
      if (Math.abs(y) === b) continue;
      for (let x = -w; x < w; x++) box(g, cx + x, cy + y, 1, 1, f(x, y, w));
    }
  };

  Object.assign(picture, { clamp, hash, box, OUT, FD, F, R, HOT, made, hole, OLD, heap, sign, winch, lamp, dry, wetC, GREY, fire, lump });
};
