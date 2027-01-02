// Outback: the shed itself, its rails and table, and the machines (press, loom, churn, kettle, bench).
P.parts.shedDraw.room = (picture) => {
  const { A, H, S, ui } = picture;

  const { clamp, hash, BAYER: B4 } = P;

  const { box, OUT, planks, pic } = A;

  const D = { cx: 0, cy: 0 };

  picture.time = 0;
  picture.motes = Array.from({ length: 34 }, (_, i) => ({ x: hash(i, 1) * 316, y: hash(i, 2) * 150, s: hash(i, 3) }));

  const put = (g, im, x, y) => g.drawImage(im, Math.round(x - im.width / 2), Math.round(y - im.height + 1)),
    W = H.w,
    HH = H.h,
    FL = H.floor;

  const oval = (g, cx, cy, rx, ry, c) => {
    g.fillStyle = c;
    for (let y = -ry; y <= ry; y++) {
      const w = Math.sqrt(1 - (y / (ry + 0.5)) ** 2) * rx;
      g.fillRect(Math.round(cx - w), Math.round(cy + y), Math.round(w * 2), 1);
    }
  };

  // ---------- the room itself ----------
  const room = pic(W + 20, HH + 24, (g0) => {
    const g = g0;
    g.translate(10, 12);
    box(g, -10, -12, W + 20, HH + 24, OUT);
    box(g, -8, -10, W + 16, HH + 20, '#4a3028');
    for (let y = -10; y < HH + 10; y += 6) {
      box(g, -8, y, 7, 5, '#6b4838');
      box(g, W + 1, y, 7, 5, '#6b4838');
      box(g, -8, y, 7, 1, '#8a6048');
      box(g, W + 1, y, 7, 1, '#8a6048');
    }
    // iron, with the daylight coming in at the joins
    for (let x = 0; x < W; x++) {
      const q = x % 6;
      box(g, x, 0, 1, FL, q < 2 ? '#8f8276' : q < 4 ? '#7a6d64' : '#665a54');
    }
    for (let i = 0; i < 260; i++) {
      const x = hash(i, 4) * W,
        y = hash(i, 5) * FL;
      box(g, x | 0, y | 0, 1 + hash(i, 6) * 2, 2 + hash(i, 7) * 6, hash(i, 8) < 0.5 ? '#9c6146' : '#84503c');
    }
    for (const x of [40, 82, 124, 216, 270]) box(g, x, 8, 1, FL - 8, '#ffe2b0');
    for (const [x, y] of [
      [60, 18],
      [110, 30],
      [236, 14],
      [300, 26],
      [150, 12],
    ])
      box(g, x, y, 2, 1, '#fff0cc');
    box(g, 0, FL - 24, W, 24, OUT);
    planks(g, 0, FL - 23, W, 22, ['#a5805f', '#8f6b4e', '#6d4f3a']);
    box(g, 0, FL - 23, W, 2, '#c9a27a');
    for (const x of [0, 104, 208, 311]) {
      box(g, x - 1, 0, 8, FL, OUT);
      box(g, x, 0, 6, FL, '#8a6045');
      box(g, x, 0, 2, FL, '#b98a5c');
    }
    box(g, 0, 0, W, 8, OUT);
    box(g, 0, 0, W, 7, '#7a5238');
    box(g, 0, 0, W, 2, '#a5784e');
    for (let x = 0; x < W; x += 52) {
      for (let i = 0; i < 16; i++) {
        box(g, x + i, 8 + i, 3, 3, i % 5 ? '#7a5238' : '#a5784e');
        box(g, x + 48 - i, 8 + i, 3, 3, '#6b432c');
      }
    }
    // slats, with a gap between every one, and the dark under the shed showing through
    for (let y = FL; y < HH; y++) {
      const s = (y - FL) % 8;
      for (let x = 0; x < W; x += 1) {
        const b = (x + (((y - FL) / 8) | 0) * 37) % 74,
          h = hash(x >> 2, ((y - FL) / 8) | 0);
        box(g, x, y, 1, 1, s === 7 ? '#38221e' : b === 0 ? '#5b3c2c' : s === 0 ? '#c69a6c' : h > 0.9 ? '#9a7048' : s > 4 ? '#a57a50' : '#b3875a');
      }
    }
    oval(g, H.STAND[0], H.STAND[1] + 4, 40, 9, 'rgba(255,240,205,.16)');
    oval(g, H.TABLE[0], H.TABLE[1] + 8, 48, 10, 'rgba(255,240,205,.12)');
    P.makeRoomEdge(g, { w: W, h: HH, f: FL });
    // the way out for them: a flap at the bottom of the wall
    box(g, H.CHUTE[0] - 13, FL - 23, 26, 25, OUT);
    box(g, H.CHUTE[0] - 11, FL - 21, 22, 23, '#f0b57c');
    box(g, H.CHUTE[0] - 11, FL - 21, 22, 9, '#a9d3d6');
    box(g, H.CHUTE[0] - 11, FL - 8, 22, 10, '#c9764a');
    for (let i = 0; i < 5; i++) box(g, H.CHUTE[0] - 11 + i * 5, FL - 21, 1, 8, '#6b4d3c');
    // Nell's tally, in pencil, in fives
    for (let r = 0; r < 3; r++)
      for (let n = 0; n < 6 - r; n++) {
        const x = 20 + n * 11,
          y = 14 + r * 9;
        for (let i = 0; i < 4; i++) box(g, x + i * 2, y, 1, 6, '#e6d8c0');
        for (let i = 0; i < 9; i++) box(g, x - 1 + i, y + 5 - (i >> 1), 1, 1, '#e6d8c0');
      }
    // its walls from above, all round: the same timber as every other building’s
    const ring = A.ROOM.shell({ w: W, h: HH, wall: 'raw', floor: 'board', rail: [20, 30], logs: 1 }),
      M = A.ROOM.M;
    for (const [x, y, w, h] of [
      [-10, -12, W + 20, 12],
      [-10, 0, 10, HH],
      [W, 0, 10, HH],
      [-10, HH, W + 20, 12],
    ])
      g.drawImage(ring, x + M, y + M, w, h, x, y, w, h);
    // hooks, a coat, a hat, the wireless on its shelf, and a tin
    g.drawImage(A.hang('ledge', 40), 221, 23);
    box(g, 226, 12, 20, 12, OUT);
    box(g, 227, 13, 18, 10, '#a5583c');
    box(g, 227, 13, 18, 1, '#f2b893');
    box(g, 227, 14, 1, 9, '#d08a66');
    box(g, 244, 14, 1, 9, '#6b332a');
    box(g, 228, 22, 17, 1, '#6b332a');
    box(g, 229, 15, 8, 6, '#5b3a30');
    for (let i = 0; i < 4; i++) box(g, 229 + i * 2, 15, 1, 6, '#a5784e');
    box(g, 239, 15, 4, 2, '#ffd77a');
    box(g, 239, 19, 2, 2, '#e2b85a');
    box(g, 242, 19, 2, 2, '#e2b85a');
    box(g, 250, 15, 7, 9, OUT);
    box(g, 251, 16, 5, 7, '#4f7c6a');
    box(g, 251, 17, 1, 6, '#8fb8a4');
    box(g, 255, 17, 1, 6, '#2c4a44');
    box(g, 251, 16, 5, 1, '#fff6e0');
    // the hat, and the coat under its own hook: a collar, folds, a sleeve
    g.drawImage(A.hang('hat', 1), 110, 13);
    box(g, 130, 17, 12, 26, OUT);
    for (const [x, c] of [
      [131, '#8d9db0'],
      [132, '#6b7a8c'],
      [134, '#4d5a6b'],
      [137, '#38424f'],
      [138, '#6b7a8c'],
      [140, '#38424f'],
    ])
      box(g, x, 18, 1 + (x === 132 || x === 138 ? 1 : x === 134 ? 2 : 0), 24, c);
    box(g, 134, 17, 4, 2, '#8d9db0');
    box(g, 131, 41, 10, 1, '#38424f');
    for (const y of [23, 28, 33]) box(g, 136, y, 1, 1, '#e2b85a');
    // the overhead gear: a shaft along the beam and a cord down to each stand
    box(g, 118, 10, 134, 4, OUT);
    box(g, 118, 11, 134, 1, '#dfe2de');
    box(g, 118, 12, 134, 1, '#74787f');
    for (const x of [H.STAND[0], H.MATE[0]]) {
      box(g, x - 8, 8, 16, 11, OUT);
      box(g, x - 7, 9, 14, 9, '#5c8a7a');
      box(g, x - 7, 9, 14, 3, '#8fb8a4');
      box(g, x - 7, 9, 14, 1, '#cfe6d2');
      box(g, x + 6, 12, 1, 6, '#2c4a44');
      box(g, x - 7, 17, 14, 1, '#2c4a44');
      box(g, x - 3, 11, 6, 6, OUT);
      box(g, x - 2, 12, 4, 4, '#e2b85a');
      box(g, x + 1, 13, 1, 3, '#a8752c');
    }
    box(g, H.DOOR[0] - 16, HH - 3, 32, 13, OUT);
    box(g, H.DOOR[0] - 14, HH - 2, 28, 12, '#e8a878');
    box(g, H.DOOR[0] - 14, HH - 2, 28, 3, '#f7cf9c');
  });

  const rail = (g, x0, y, x1) => {
    for (const [h, c] of [
      [17, '#d9b58a'],
      [10, '#c09a70'],
      [3, '#b0835a'],
    ]) {
      box(g, x0, y - h - 1, x1 - x0, 5, OUT);
      box(g, x0, y - h, x1 - x0, 3, c);
      box(g, x0, y - h, x1 - x0, 1, '#f0d2a4');
      box(g, x0, y - h + 2, x1 - x0, 1, '#86603f');
    }
    for (let x = x0; x <= x1 - 4; x += 22) {
      box(g, x - 1, y - 21, 6, 23, OUT);
      box(g, x, y - 20, 4, 21, '#94704e');
      box(g, x, y - 20, 1, 21, '#d9b58a');
      box(g, x + 3, y - 20, 1, 21, '#64402e');
      box(g, x - 1, y - 23, 6, 3, OUT);
      box(g, x, y - 22, 4, 2, '#f0d2a4');
    }
  };

  // the sorting table is drawn when it’s wanted (js/art/furniture.js)

  // what it goes into
  const machine = (g, kind, x, y) => {
    const q = H.pack,
      n = q ? q.pull : 0,
      M = P.MACHINE[kind],
      full = q ? (q.ph === 'fill' ? q.n / q.per : 1) : S.hand.packed ? 0 : 0,
      j = q ? q.jolt : 0;
    x = Math.round(x);
    y = Math.round(y);
    if (kind === 'press') {
      const down = q && q.ph !== 'fill' ? Math.min(1, (n - j) / M.n) : 0,
        plate = Math.round(18 + down * 17);
      box(g, x - 21, y - 74, 42, 76, OUT);
      box(g, x - 19, y - 72, 6, 72, '#a9624a');
      box(g, x + 13, y - 72, 6, 72, '#8f4a3a');
      box(g, x - 19, y - 72, 2, 72, '#d08a66');
      box(g, x - 21, y - 80, 42, 8, OUT);
      box(g, x - 20, y - 79, 40, 6, '#e09a74');
      box(g, x - 20, y - 79, 1, 6, '#f2b893');
      box(g, x + 17, y - 79, 3, 6, '#b9705a');
      box(g, x + 17, y - 72, 2, 72, '#6b332a');
      box(g, x - 20, y - 79, 40, 1, '#f2b893');
      box(g, x - 20, y - 74, 40, 1, '#8f4a3a');
      box(g, x - 19, y - 73, 38, 8, '#a55a46');
      box(g, x - 19, y - 66, 38, 1, '#6b332a');
      // its bolts
      for (const u of [-17, 15]) for (const v of [70, 50, 30, 10]) (box(g, x + u, y - v, 2, 2, '#74787f'), box(g, x + u, y - v, 1, 1, '#dfe2de'));
      box(g, x - 13, y - 65, 26, 67, '#2a1a1e');
      box(g, x - 2, y - 65, 4, plate, '#c9ccca');
      for (let i = 0; i < plate; i += 3) box(g, x - 2, y - 65 + i, 4, 1, '#74787f');
      box(g, x - 13, y - 65 + plate, 26, 5, OUT);
      box(g, x - 12, y - 64 + plate, 24, 3, '#b9bdbc');
      const top = y - 58 + plate,
        h = Math.round((y - top) * full);
      if (h > 0) {
        box(g, x - 12, y - h, 24, h, '#eadcc0');
        for (let i = 0; i < h * 3; i++) box(g, x - 12 + hash(i, 3) * 23, y - h + hash(i, 4) * h, 2, 1, i % 2 ? '#fffaec' : '#cdb58f');
      }
      box(g, x - 14, y - 22, 28, 24, OUT);
      box(g, x - 13, y - 21, 26, 4, '#ecc48c');
      box(g, x - 13, y - 21, 26, 1, '#fbdca4');
      box(g, x - 13, y - 17, 26, 18, '#a87853');
      box(g, x + 10, y - 17, 3, 18, '#865a3f');
      for (let i = 0; i < 3; i++) (box(g, x - 13, y - 12 + i * 6, 26, 1, '#64402e'), box(g, x - 13, y - 11 + i * 6, 23, 1, '#cf9f66'));
      for (let i = 0; i < 7; i++) box(g, x - 11 + hash(i, 61) * 17, y - 15 + i * 2 + (i > 3 ? 1 : 0), 4, 1, '#865a3f');
      ui.ink(g, 'P', x - 2, y - 13, '#ecc48c', { x: 0, y: 0, w: 999, h: 999 });
      const a = -0.9 + (j > 0.5 ? 1 - j : j) * 2 * 1.6;
      for (let i = 0; i < 26; i++) {
        const lx = x - 20 - Math.cos(a) * i * 0.8,
          ly = y - 48 + Math.sin(a) * i;
        box(g, lx - 1, ly - 1, 4, 4, OUT);
      }
      for (let i = 0; i < 26; i++) box(g, x - 20 - Math.cos(a) * i * 0.8, y - 48 + Math.sin(a) * i, 2, 2, i > 19 ? '#c9543c' : '#b9bdbc');
    } else if (kind === 'loom') {
      box(g, x - 24, y - 50, 48, 50, OUT);
      box(g, x - 24, y - 57, 48, 7, OUT);
      box(g, x - 23, y - 56, 46, 6, '#ecc48c');
      box(g, x - 23, y - 56, 46, 1, '#fbdca4');
      box(g, x - 23, y - 51, 46, 1, '#a5714a');
      for (let i = 0; i < 6; i++) box(g, x - 20 + i * 7 + hash(i, 62) * 3, y - 54 + (i % 3), 5, 1, '#cf9f66');
      box(g, x - 22, y - 50, 44, 8, '#a5714a');
      box(g, x - 22, y - 50, 44, 2, '#64402e');
      for (let i = 0; i < 5; i++) box(g, x - 19 + i * 8, y - 47 + (i % 2) * 2, 6, 1, '#86603f');
      box(g, x - 22, y - 43, 44, 1, '#5b3a2c');
      for (let i = 0; i < 20; i++) box(g, x - 20 + i * 2, y - 42, 1, 36, '#efe2c8');
      const h = Math.round(30 * Math.min(1, (n + (q && q.ph === 'pop' ? 1 : 0)) / M.n));
      for (let i = 0; i < h; i++) box(g, x - 20, y - 8 - i, 40, 1, ['#c9543c', '#c9543c', '#fff6e0', '#3f7fae', '#3f7fae', '#e2b85a'][i % 6]);
      box(g, x - 23, y - 8, 46, 6, '#94704e');
      box(g, x - 23, y - 8, 46, 1, '#ecc48c');
      box(g, x - 23, y - 3, 46, 1, '#64402e');
      for (const u of [-24, 20]) {
        box(g, x + u, y - 52, 5, 54, OUT);
        box(g, x + u + 1, y - 51, 3, 52, '#a5784e');
        box(g, x + u + 1, y - 51, 1, 52, '#ecc48c');
        box(g, x + u + 3, y - 51, 1, 52, '#64402e');
      }
      const s = (n % 2 ? 1 : -1) * (1 - 2 * j) * 16;
      box(g, x + s - 5, y - 12 - h, 11, 4, OUT);
      box(g, x + s - 4, y - 11 - h, 9, 2, '#e2b85a');
    } else if (kind === 'churn') {
      const p = Math.round(Math.sin(Math.min(1, 1 - j) * Math.PI) * 9);
      box(g, x - 1, y - 56 + p, 3, 26, OUT);
      box(g, x, y - 56 + p, 1, 26, '#d9b58a');
      box(g, x - 6, y - 58 + p, 13, 4, OUT);
      box(g, x - 5, y - 57 + p, 11, 2, '#b98a5c');
      for (let i = 0; i < 34; i++) {
        const w = (11 + i * 0.16) | 0;
        box(g, x - w - 1, y - 34 + i, w * 2 + 2, 1, OUT);
        for (let u = -w; u < w; u++) box(g, x + u, y - 34 + i, 1, 1, u % 6 === 0 ? '#7d5638' : u < -w * 0.4 ? '#d9a878' : '#b98a5c');
      }
      for (const v of [26, 8]) {
        const w = (11 + (34 - v) * 0.16) | 0;
        box(g, x - w - 1, y - v, w * 2 + 2, 3, '#8d9198');
        box(g, x - w, y - v, w, 1, '#dfe2de');
        box(g, x - w - 1, y - v + 2, w * 2 + 2, 1, '#55565e');
      }
      oval(g, x, y - 34, 12, 4, OUT);
      oval(g, x, y - 34, 11, 3, '#ecc48c');
      oval(g, x, y - 34, 9, 2, full ? '#fffaf0' : '#43291f');
      box(g, x, y - 48 + p, 1, 14 - p, '#d9b58a');
    } else if (kind === 'kettle') {
      box(g, x - 24, y - 6, 48, 8, OUT);
      for (let i = 0; i < 9; i++) box(g, x - 20 + i * 5, y - 9 - Math.abs(Math.sin(picture.time * 9 + i)) * 5, 4, 10, i % 2 ? '#ffd77a' : '#ff9a4c');
      oval(g, x, y - 22, 25, 15, OUT);
      oval(g, x, y - 22, 23, 14, '#4a464e');
      oval(g, x - 8, y - 24, 9, 8, '#66626c');
      for (let i = 0; i < 5; i++) box(g, x - 17 + i * 8, y - 17 + (i === 0 || i === 4 ? -2 : 0), 2, 2, '#66626c');
      oval(g, x, y - 32, 23, 6, '#8d9198');
      oval(g, x, y - 31, 23, 6, OUT);
      oval(g, x, y - 32, 21, 5, full ? '#f7ecd8' : '#2a262c');
      if (full)
        for (let i = 0; i < 5; i++) {
          const b = (picture.time * 1.4 + i * 0.23) % 1;
          oval(g, x - 12 + i * 6, y - 32 + (i % 2) * 2, (1 + b * 2) | 0, 1, '#fff');
        }
      const a = picture.time * (q && j > 0 ? 9 : 0.6);
      box(g, x + Math.cos(a) * 10 - 1, y - 58 + Math.sin(a) * 3, 3, 27, OUT);
      box(g, x + Math.cos(a) * 10, y - 57 + Math.sin(a) * 3, 1, 25, '#d9b58a');
    } else {
      put(g, A.furn('bench'), x, y + 1);
      put(g, A.crateBig, x, y - 26 + (j > 0.7 ? 1 : 0));
      // its lid, seen from above, or the dark inside it
      const lid = y - 51 + (j > 0.7 ? 1 : 0);
      box(g, x - 12, lid - 1, 24, 6, OUT);
      box(g, x - 11, lid, 22, 5, '#dcac74');
      box(g, x - 11, lid + 2, 22, 1, '#a5714a');
      if (q && q.ph === 'fill') {
        box(g, x - 10, lid + 1, 20, 4, '#2a1a1e');
        if (full > 0.3) g.drawImage(A.icon[H.item()], x - 8, (y - 50 - full * 3) | 0);
      }
      if (q && q.ph === 'pull')
        for (let i = 0; i < M.n; i++) {
          const d = i < n;
          box(g, x - 9 + i * 8, y - 49 + (d ? 2 : 0), 2, d ? 1 : 4, '#dfe2de');
        }
      if (q && q.ph === 'pull') {
        const u = x - 9 + Math.min(M.n - 1, n) * 8,
          h = Math.round(j > 0.5 ? 0 : (1 - j) * 10);
        box(g, u - 1, y - 64 - h, 3, 14, OUT);
        box(g, u, y - 63 - h, 1, 12, '#d9b58a');
        box(g, u - 5, y - 58 - h, 11, 6, OUT);
        box(g, u - 4, y - 57 - h, 9, 4, '#8d9198');
      }
    }
  };

  Object.assign(picture, { clamp, hash, B4, box, OUT, pic, D, put, W, HH, FL, oval, room, rail, machine });
};
