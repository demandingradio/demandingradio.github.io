// Outback: what everything else is made of, to the rule in solid.js: boxes with lids, round things with tops, heaps, flowers.
P.parts.artMore.solidThings = (art) => {
  const { tools, INK } = art;
  const { hash } = P;

  // a box: its lid (d deep) and its front (h high). x, y is the back left corner of the lid
  tools.crate = (s, x, y, w, d, h, ink = INK.wood, { slats = 1, band } = {}) => {
    for (let X = x; X < x + w; X++) {
      const i = X - x;
      for (let j = 0; j < d; j++) s.lit(X, y + j, ink, 0.86 - (slats && (j + 1) % 4 === 0 ? 0.34 : 0) - (i === w - 1 ? 0.2 : 0) + (i === 0 ? 0.1 : 0), 0.05);
      for (let j = 0; j < h; j++) {
        const e = i < 2 || i > w - 3 || j < 1 || j > h - 2;
        s.lit(
          X,
          y + d + j,
          band && j > h * 0.3 && j < h * 0.3 + 3 ? band : ink,
          (e && slats ? 0.66 : 0.5) -
            (slats && !e && j % 4 === 0 ? 0.3 : 0) -
            (i > w - 3 ? 0.22 : 0) -
            (slats && (i === 2 || i === w - 3) ? 0.16 : 0) -
            (slats ? 0 : (j / h) * 0.12),
          0.06,
        );
      }
      s.lit(X, y + d, ink, 0.98 - (i > w - 3 ? 0.25 : 0), 0);
    }
  };

  // something round, standing up: its top (an oval) and its side. mx is its middle, y its foot
  tools.drum = (s, mx, y, r, h, ink = INK.gal, { ry = Math.max(2, r * 0.4), hoops, ribs, inside, lid = 0.92, bulge = 0 } = {}) => {
    const top = y - h;
    for (let X = Math.ceil(mx - r - bulge); X <= mx + r + bulge; X++) {
      const u0 = (X - mx) / (r + bulge + 0.01),
        e = Math.sqrt(Math.max(0, 1 - u0 * u0)) * ry;
      for (let Y = Math.round(top + e); Y <= Math.round(y - ry + e); Y++) {
        const t = (Y - top) / h,
          rr = r + bulge * Math.sin(Math.min(1, t) * Math.PI),
          u = (X - mx) / (rr + 0.01);
        if (Math.abs(u) > 1) continue;
        const j = Math.round(Y - e - top);
        s.lit(
          X,
          Y,
          ink,
          0.66 -
            Math.abs(u + 0.42) * 0.42 -
            (u > 0.72 ? 0.1 : 0) +
            (ribs ? (j % ribs === 0 ? 0.14 : j % ribs === ribs - 1 ? -0.16 : 0) : 0) +
            (hoops && hoops.includes(j) ? -0.4 : 0) +
            (hoops && hoops.includes(j - 1) ? 0.16 : 0),
          0.35,
        );
      }
    }
    for (let Y = Math.floor(top - ry); Y <= top + ry; Y++)
      for (let X = Math.ceil(mx - r); X <= mx + r; X++) {
        const q = P.hyp((X - mx) / (r + 0.01), (Y - top) / (ry + 0.01));
        if (q > 1.03) continue;
        const rim = q > 1 - 1.5 / Math.min(r, ry * 2);
        s.lit(
          X,
          Y,
          rim || !inside ? ink : inside,
          rim
            ? X < mx
              ? 0.99
              : 0.8
            : inside
              ? Y < top - ry * 0.2 || X < mx - r * 0.5
                ? 0.12
                : 0.56 + (hash(X, Y) > 0.9 ? 0.3 : 0)
              : lid - (X > mx ? 0.12 : 0),
          0.2,
        );
      }
  };

  // a heap: round, lit on its left
  tools.heap = (s, mx, y, r, h, ink = INK.stone, rough = 0.2) => {
    for (let X = Math.ceil(mx - r); X <= mx + r; X++) {
      const u = (X - mx) / r,
        t = h * (1 - Math.abs(u) ** 1.7) + (hash(X, h) - 0.5) * 1.6;
      for (let j = 0; j < t; j++) s.lit(X, y - 1 - j, ink, 0.44 - u * 0.36 + (j / h) * 0.3 + (hash(X, j) - 0.5) * rough, 0.5);
    }
  };

  const BLOOM = ['#e2685a', '#f0cf4a', '#fff3e0', '#e58ab0', '#b08ad0'];
  // leaves with flowers in them, along the top of something
  tools.posies = (s, x, y, w, n = 3, h = 5) => {
    for (let X = x; X < x + w; X++) {
      const t = 2 + hash(X, n) * h;
      for (let j = 0; j < t; j++) s.lit(X, y - j, INK.leaf, 0.24 + (j / h) * 0.5 - ((X - x) / w) * 0.12 + (hash(X, j) - 0.5) * 0.24, 0.4);
    }
    for (let i = 1; i < w - 1; i += 3) {
      const Y = Math.round(y - 1 - hash(i, 5 + n) * h);
      s.box(x + i, Y, 2, 2, BLOOM[(hash(i, n) * 5) | 0]);
      s.box(x + i, Y, 1, 1, '#fff6e8');
    }
  };
  // a bush: a ball of leaf, lit from the top left
  tools.bush = (s, mx, my, rx, ry, ink = INK.leaf, n = 1) => {
    for (let Y = -ry - 1; Y <= ry + 1; Y++)
      for (let X = -rx - 1; X <= rx + 1; X++) {
        const q = P.hyp(X / rx, Y / ry) + (hash(X + mx * 3, Y + n * 9) - 0.5) * 0.3;
        if (q > 1) continue;
        s.lit(mx + X, my + Y, ink, 0.46 - (X / rx) * 0.24 - (Y / ry) * 0.32 + (hash(((X + 50) / 2) | 0, ((Y + 50) / 2 + n * 7) | 0) - 0.5) * 0.3, 0.4);
      }
  };
  // grass at the foot of something
  tools.tuft = (s, x, y, n = 5) => {
    for (let i = 0; i < n; i++) {
      const h = 2 + hash(i, x) * 4,
        l = (i - n / 2) * 0.5;
      for (let j = 0; j < h; j++) s.lit(Math.round(x + i + (l * j) / 3), y - j, INK.gold, 0.2 + j * 0.13, 0);
    }
  };
  // a wheel, seen mostly side on
  tools.wheel = (s, mx, y, r) => {
    for (let Y = -r; Y <= r; Y++)
      for (let X = -r; X <= r; X++) {
        const q = Math.sqrt(X * X + Y * Y);
        if (q > r + 0.3) continue;
        if (q > r * 0.58) s.lit(mx + X, y - r + Y, INK.rubber, 0.4 - (X + Y) * 0.035, 0.2);
        else s.lit(mx + X, y - r + Y, INK.gal, 0.62 - (X + Y) * 0.07 - (q < 1 ? 0.4 : 0), 0.2);
      }
  };
  // a tyre lying down
  tools.tyre = (s, mx, y, r) => s.drum(mx, y, r, 3, INK.rubber, { inside: INK.dark, ry: Math.max(2, r * 0.45), lid: 0.8 });
  // a ball, or anything rounded: lit on its top left
  tools.ball = (s, mx, my, rx, ry, ink, mess = 0.3) => {
    for (let Y = Math.ceil(-ry); Y <= ry; Y++)
      for (let X = Math.ceil(-rx); X <= rx; X++)
        if ((X / rx) ** 2 + (Y / ry) ** 2 <= 1.04) s.lit(mx + X, my + Y, ink, 0.56 - (X / rx) * 0.26 - (Y / ry) * 0.36, mess);
  };
  // a beam, a branch, a spoke: from here to there, w thick, thinning to w1. Light along its top or its left, dark along the other side
  tools.bar = (s, x0, y0, x1, y1, w, ink = INK.wood, w1 = w) => {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))),
      up = Math.abs(y1 - y0) > Math.abs(x1 - x0);
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        q = Math.max(1, Math.round(w + (w1 - w) * t)),
        x = x0 + (x1 - x0) * t,
        y = y0 + (y1 - y0) * t;
      for (let k = 0; k < q; k++) {
        const v = q === 1 ? 0.7 : 0.92 - (k / (q - 1)) * 0.74;
        if (up) s.lit(Math.round(x - q / 2 + k), Math.round(y), ink, v, 0.1);
        else s.lit(Math.round(x), Math.round(y - q / 2 + k), ink, v, 0.1);
      }
    }
  };
  // a pointed lid on something round. y is the middle of its foot, up how high the point is
  tools.cone = (s, mx, y, r, ry, up, ink, ribs = 0) => {
    for (let X = Math.ceil(-r); X <= r; X++) {
      const u = X / (r + 0.01),
        e = Math.sqrt(1 - u * u) * ry,
        t = up * (1 - Math.abs(u));
      for (let Y = Math.round(-Math.max(t, e)); Y <= e; Y++) {
        const k = ribs ? Math.floor((X / Math.max(0.12, (Y + up) / (up + ry)) / r) * ribs) & 1 : 0;
        s.lit(mx + X, y + Y, ink, 0.7 - u * 0.42 - (k ? 0.12 : 0) - (Y > e - 1 ? 0.3 : 0), 0.3);
      }
    }
  };
  // what’s left of a wall: its top is wherever top(X) says, and you see how thick it is
  tools.ruin = (s, x, y, w, h, ink, top, { kind = 'stone', thick = 4, dust = 5 } = {}) => {
    const t = (X) => Math.round(y + top(X));
    s.wall(x, y, w, h, ink, { kind, shade: 0, trim: 0, dust, rake: t });
    for (let X = x; X < x + w; X++) for (let j = 0; j < thick; j++) s.lit(X, t(X) - j, ink, j === 0 ? 0.62 : 0.96 - (X > x + w - 4 ? 0.2 : 0), 0.2);
  };
  // a chair, facing you: its back, its seat from above, its legs. y is its foot
  tools.chair = (s, x, y, ink = INK.wood) => {
    for (let j = 0; j < 9; j++)
      for (let i = 0; i < 9; i++)
        if (i < 2 || i > 6 || j % 3 === 0) s.lit(x + i, y - 16 + j, ink, (i < 2 ? 0.86 : i > 6 ? 0.4 : 0.68) - (j % 3 && i === 1 ? 0.2 : 0), 0);
    for (let j = 0; j < 4; j++) for (let i = -1; i < 10; i++) s.lit(x + i, y - 8 + j, ink, j === 3 ? 0.24 : 0.92 - (i > 7 ? 0.3 : 0), 0);
    for (const i of [-1, 8]) for (let j = 0; j < 5; j++) for (const k of [0, 1]) s.lit(x + i + k, y - 4 + j, ink, k ? 0.2 : i < 0 ? 0.66 : 0.36, 0);
  };
  // the front of a car, seen over its bonnet. y is the top of the bonnet
  tools.car = (s, x, y, w, ink) => {
    for (let j = 0; j < 9; j++)
      for (let i = 4 - (j >> 1); i < w - 4 + (j >> 1); i++)
        s.lit(x + i, y - 9 + j, j < 3 ? ink : INK.glass, j < 3 ? 0.9 : 0.42 + ((i + j) % 11 < 3 ? 0.24 : 0), 0.2);
    for (let j = 0; j < 7; j++) for (let i = 0; i < w; i++) s.lit(x + i, y + j, ink, 0.78 - (i / w) * 0.2 - (i === w >> 1 ? 0.2 : 0), 0.2);
    for (let j = 0; j < 8; j++) for (let i = 0; i < w; i++) s.lit(x + i, y + 7 + j, ink, 0.4 - (i / w) * 0.12, 0.2);
    s.box(x + 8, y + 9, w - 16, 4, '#281a20');
    for (const a of [2, w - 7]) {
      s.box(x + a, y + 8, 5, 4, '#fff2ba');
      s.box(x + a, y + 11, 5, 1, '#a8752c');
      s.box(x + a, y + 15, 5, 3, '#1d171c');
    }
    s.box(x, y + 13, w, 2, '#b9bab6');
  };
};
