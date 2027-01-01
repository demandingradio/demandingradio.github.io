// Outback: the dartboard up close: the board on the pub wall, what’s stuck in it, your hand, and two slates with the scores. (The game itself: darts.js.)
P.parts.roomsDraw.dartsClose = (picture) => {
  const { box, can, hash, OUT, T, tone, ui } = picture,
    { rgb, BAYER } = P,
    { ROUND, RING } = P.DARTS;

  const BLACK = ['#1c1a20', '#2b272d', '#3a343a', '#4d454a'].map(rgb),
    CREAM = ['#b9a27c', '#d2bd96', '#e8d6b0', '#f8ebcc'].map(rgb),
    RED = ['#7a2024', '#a53230', '#c94a3e', '#e8705a'].map(rgb),
    GREEN = ['#1f4a38', '#2f6b4c', '#46895f', '#6cab7c'].map(rgb),
    WIRE = ['#6d7478', '#a9b2b4', '#dfe6e4', '#ffffff'].map(rgb),
    WOOD = ['#3a2024', '#5a3428', '#7a4a34', '#9a6442'].map(rgb),
    RIM = ['#141216', '#221e24', '#36303a', '#544c58'].map(rgb);

  let kept = null;
  const wall = (vw, vh, B) => {
    const id = [vw, vh, B.r].join();
    if (kept && kept.id === id) return kept.c;
    const [c, g] = can(vw, vh);
    // bricks, close to
    for (let y = 0, n = 0; y < vh; y += 14, n++)
      for (let x = -((n % 2) * 17); x < vw; x += 34) {
        const k = 0.78 + hash(x, y) * 0.3,
          C = tone('#9a5c44', k);
        box(g, x, y, 34, 14, '#5b3028');
        box(g, x + 1, y + 1, 32, 12, C);
        box(g, x + 1, y + 1, 32, 1, tone(C, 1.24));
        box(g, x + 1, y + 1, 1, 12, tone(C, 1.14));
        box(g, x + 1, y + 12, 32, 1, tone(C, 0.74));
        for (let i = 0; i < 5; i++) box(g, x + 3 + ((hash(x + i, y) * 27) | 0), y + 3 + ((hash(x, y + i) * 8) | 0), 2, 1, tone(C, 0.86));
      }
    // where everybody’s missed
    for (let i = 0; i < 60; i++) {
      const a = hash(i, 51) * 6.283,
        d = B.r * (1.28 + hash(i, 52) ** 2 * 0.5),
        x = (B.x + Math.cos(a) * d) | 0,
        y = (B.y + Math.sin(a) * d) | 0;
      box(g, x, y, 2, 2, '#4a2820');
      box(g, x + 1, y + 1, 1, 1, '#d99a78');
    }
    const im = g.getImageData(0, 0, vw, vh),
      D = im.data,
      put = (x, y, R, v) => {
        const n = Math.max(0, Math.min(3, Math.floor(v * 4 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.7))),
          i = (y * vw + x) * 4;
        [D[i], D[i + 1], D[i + 2]] = R[n];
      },
      E = B.r * 1.24;
    for (let y = 0; y < vh; y++)
      for (let x = 0; x < vw; x++) {
        const X = (x - B.x) / B.r,
          Y = (y - B.y) / B.r,
          d = Math.hypot(X, Y),
          i = (y * vw + x) * 4,
          shade = (k) => {
            for (let q = 0; q < 3; q++) D[i + q] *= k;
          };
        // the shadow it throws, down to the right
        if (Math.hypot(x - B.x - 7, y - B.y - 9) < E + 1 && d * B.r > E) shade(0.52);
        else if (Math.hypot(x - B.x - 7, y - B.y - 9) < E + 4 && d * B.r > E) shade(0.72);
        // the light from the lamp over it, and dark round the edges
        const far = Math.hypot((x - B.x) / vw, (y - B.y) / vh);
        if (d * B.r > E) shade(Math.max(0.36, 1.14 - far * 1.25));
        if (d * B.r > E) continue;
        const lit = 0.56 - X * 0.16 - Y * 0.12;
        if (d > 1.19) put(x, y, RIM, 0.42 - (X + Y) * 0.4);
        else if (d > RING.d1) put(x, y, RIM, 0.28 + (d < 1.03 ? -0.16 : 0) - (X + Y) * 0.06);
        else {
          const a = (Math.atan2(X, -Y) + Math.PI * 2 + Math.PI / 20) % (Math.PI * 2),
            n = Math.floor(a / (Math.PI / 10)) % 20,
            f = (a / (Math.PI / 10)) % 1,
            side = Math.min(f, 1 - f) * (Math.PI / 10) * d * B.r,
            near = (r) => Math.abs(d - r) * B.r;
          const w = Math.min(...Object.values(RING).map(near));
          if (d > RING.twenty5 && side < 0.5) put(x, y, WIRE, 0.5 - X * 0.2);
          else if (w < 0.5) put(x, y, WIRE, 0.62 - (X + Y) * 0.4);
          else if (d < RING.bull) put(x, y, RED, 0.7);
          else if (d < RING.twenty5) put(x, y, GREEN, 0.6);
          else {
            const band = d > RING.d0 || (d > RING.t0 && d < RING.t1),
              fibre = (hash(x, y) - 0.5) * 0.16 + (hash(x >> 1, y >> 1) > 0.94 ? -0.3 : 0);
            put(x, y, band ? (n % 2 ? GREEN : RED) : n % 2 ? CREAM : BLACK, lit + fibre + (w < 1.6 ? -0.12 : 0));
          }
        }
      }
    g.putImageData(im, 0, 0);
    // the numbers, on their wire
    ROUND.forEach((n, i) => {
      const a = i * (Math.PI / 10),
        s = String(n),
        x = Math.round(B.x + Math.sin(a) * B.r * 1.1 - ui.wide(s) / 2),
        y = Math.round(B.y - Math.cos(a) * B.r * 1.1 - 5);
      ui.ink(g, s, x + 1, y + 1, '#0c0a0e');
      ui.ink(g, s, x, y, '#e8e4dc');
    });
    kept = { id, c };
    return c;
  };

  const seg = (g, x0, y0, x1, y1, w, c) => {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) box(g, Math.round(x0 + ((x1 - x0) * i) / n - w / 2), Math.round(y0 + ((y1 - y0) * i) / n - w / 2), w, w, c);
  };
  // a dart, seen from behind it: its point at x, y, and the rest coming out towards you. z: how close it is to you
  const dart = (g, x, y, z, who, limp) => {
    const C = who ? ['#24465e', '#3a6e90', '#6ca4c4'] : ['#7a2024', '#c94a3e', '#f08a6c'],
      dx = 5 * z,
      dy = (limp ? 11 : 8) * z,
      ex = x + dx,
      ey = y + dy;
    seg(g, x, y, x + dx * 0.4, y + dy * 0.4, 1, '#c8d2d2');
    seg(g, x + dx * 0.3, y + dy * 0.3, x + dx * 0.8, y + dy * 0.8, Math.round(2 + z), OUT);
    seg(g, x + dx * 0.3, y + dy * 0.3, x + dx * 0.8, y + dy * 0.8, Math.max(1, Math.round(z)), '#e2b85a');
    // the flight: four blades
    const f = 4.4 * z;
    for (const [a, b, k] of [
      [-1, -0.7, 2],
      [1, -0.7, 1],
      [-1, 0.8, 1],
      [1, 0.8, 0],
    ]) {
      seg(g, ex, ey, ex + a * f, ey + b * f, Math.round(2.4 * z) + 1, OUT);
      seg(g, ex, ey, ex + a * f, ey + b * f, Math.max(1, Math.round(2.4 * z) - 1), C[k]);
    }
    box(g, Math.round(ex) - 1, Math.round(ey) - 1, 2, 2, '#fff6e0');
  };

  // a slate with somebody’s score on it
  const slate = (g, x, y, w, h, q, i) => {
    box(g, x + 4, y + 5, w, h, 'rgba(30,10,16,.45)');
    box(g, x, y, w, h, OUT);
    box(g, x + 1, y + 1, w - 2, h - 2, '#8a5a3c');
    box(g, x + 1, y + 1, w - 2, 1, '#c98f5e');
    box(g, x + 4, y + 4, w - 8, h - 8, OUT);
    box(g, x + 5, y + 5, w - 10, h - 10, '#2f3a3c');
    for (let j = 0; j < 14; j++)
      box(g, x + 7 + ((hash(j, i + 3) * (w - 26)) | 0), y + 8 + ((hash(j, i + 7) * (h - 18)) | 0), 8 + ((hash(j, 5) * 8) | 0), 1, 'rgba(220,230,220,.07)');
    const b = { x, y, w, h },
      mid = (s, Y, c) => ui.ink(g, s, Math.round(x + w / 2 - ui.wide(s) / 2), Y, c, b);
    const on = q.who === i && !q.over;
    mid(i ? q.name : 'You', y + 9, on ? '#ffe08a' : '#c9d2c8');
    box(g, x + 10, y + 22, w - 20, 1, '#8fa09a');
    const rows = q.rows[i].slice(-Math.max(1, Math.floor((h - 56) / 12)));
    rows.forEach((n, j) => {
      const X = Math.round(x + w / 2 - ui.wide(String(n)) / 2),
        Y = y + 26 + j * 12;
      ui.ink(g, String(n), X, Y, '#8fa09a', b);
      box(g, X - 2, Y + 5, ui.wide(String(n)) + 4, 1, '#c9d2c8');
    });
    mid(String(q.left[i]), y + 27 + rows.length * 12, '#fffaf0');
  };

  picture.dartsClose = (g, vw, vh) => {
    const q = T.darts,
      B = T.dartboard(vw, vh),
      at = ([x, y]) => [B.x + x * B.r, B.y + y * B.r];
    g.drawImage(wall(vw, vh, B), 0, 0);
    if (q.id) {
      const w = Math.min(66, B.x - B.r * 1.24 - 14),
        h = Math.min(150, vh - 100),
        y = Math.round(B.y - h / 2 + 12);
      slate(g, Math.round((B.x - B.r * 1.24 - w) / 2), y, w, h, q, 0);
      slate(g, Math.round(vw - (B.x - B.r * 1.24 - w) / 2 - w), y, w, h, q, 1);
    }
    for (const [x, y, who, limp] of q.stuck) {
      const [X, Y] = at([x, y]);
      for (const k of [0, 1]) box(g, Math.round(X + 3 + k * 4), Math.round(Y + 4 + k * 4), 5, 4, 'rgba(20,8,14,.3)');
      dart(g, X, Y, 1, who, limp);
    }
    if (q.fly) {
      const [x, y] = at(q.fly.to),
        t = q.fly.t,
        [x0, y0] = q.fly.from ? at(q.fly.from) : [vw * 0.62, vh * 0.8];
      dart(g, x0 + (x - x0) * t, y0 + (y - y0) * t - Math.sin(t * Math.PI) * 9, 2.1 - 1.1 * t, q.fly.who);
    } else if (!q.who && !q.over && !q.done) {
      // where it’ll go, how far your hand’s wandering, and the dart in it
      const [x, y] = at(q.hand),
        [ax, ay] = at(q.aim),
        R = Math.round(q.wide * B.r * 1.2) + 2;
      for (let i = 0; i < 24; i += 2) {
        const a = (i / 24) * Math.PI * 2;
        box(g, Math.round(ax + Math.cos(a) * R), Math.round(ay + Math.sin(a) * R), 1, 1, q.calm > 0.9 ? '#fff2a8' : '#fffaf0');
      }
      const X = Math.round(x),
        Y = Math.round(y);
      dart(g, X + 1, Y + 1, 1.7, 0);
      box(g, X - 2, Y, 5, 1, OUT);
      box(g, X, Y - 2, 1, 5, OUT);
      box(g, X - 1, Y, 3, 1, '#ffffff');
      box(g, X, Y - 1, 1, 3, '#ffffff');
    }
    // the darts you’ve still got
    if (!q.who && !q.over) for (let i = q.n + 1; i < 3; i++) dart(g, B.x + B.r * 1.0 + i * 12 - 12, B.y + B.r * 1.05, 1.1, 0);
  };
};
