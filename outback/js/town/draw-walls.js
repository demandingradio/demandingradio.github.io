// Outback: the empty shell of each room: walls, floor, skirting.
P.parts.roomsDraw.walls = (picture) => {
  const { box, can, hash, OUT, tone } = picture;

  // ---------- the insides ----------
  const WALL = {
      cream: ['#ecd9b0', '#d9c190', '#a8835a'],
      blue: ['#b4cbc8', '#9ab4b2', '#6f8a8c'],
      brick: ['#b97a58', '#a5674a', '#7a4632'],
      pink: ['#efc9b4', '#dbab94', '#a8705e'],
      white: ['#f4eee0', '#dcd6c8', '#8fb0a8'],
      stone: ['#dcc49c', '#c9ad82', '#9a7c5a'],
      iron: ['#aab0b0', '#8f9698', '#6b5a50'],
      green: ['#c4d8b8', '#a9c29c', '#c9543c'],
    },
    FLOOR = {
      board: ['#b98a5c', '#a87b50', '#8a6040'],
      dark: ['#8a5a40', '#7a4e38', '#5b3a2c'],
      tile: ['#e4dccc', '#cfc6b4', '#b3a894'],
      conc: ['#a39a94', '#968d88', '#7f7672'],
      dirt: ['#d9a878', '#cd9a6a', '#b98254'],
    };

  WALL.dug = ['#f0dcb8', '#dcc094', '#b98f62'];

  const bx = (g, x, y, w, h, c) => {
    box(g, x, y, w, h, OUT);
    box(g, x + 1, y + 1, w - 2, h - 2, c);
  };

  const goods = (g, x, y, w, seed, z = 7) => {
    for (let i = 0, a = x; a < x + w - 3; i++) {
      const q = 3 + ((hash(i, seed) * 4) | 0),
        h = z - ((hash(i, seed + 5) * 3) | 0),
        c = ['#c9543c', '#e2b85a', '#6da3a6', '#7fa35c', '#8f7ab8', '#fff6e0', '#d98f5e'][(hash(i, seed + 9) * 7) | 0];
      if (a + q > x + w) break;
      box(g, a, y - h, q, h, OUT);
      box(g, a + 1, y - h + 1, q - 2 || 1, h - 1, c);
      if (q > 3) box(g, a + 1, y - (h >> 1) - 1, q - 2, 2, '#fff6e0');
      a += q;
    }
  };

  const shells = {},
    shell = (k, r) => {
      if (shells[k]) return shells[k];
      const M = 14,
        [c, g] = can(r.w + M * 2, r.h + M * 2),
        W = WALL[r.wall],
        L = FLOOR[r.floor];
      g.translate(M, M);
      box(g, -10, -12, r.w + 20, r.h + 24, OUT);
      box(g, -9, -11, r.w + 18, r.h + 22, tone(W[2], 0.7));
      box(g, -9, -11, r.w + 18, 2, W[2]);
      g.save();
      g.beginPath();
      g.rect(0, 0, r.w, r.h);
      g.clip();
      box(g, 0, 0, r.w, 64, W[0]);
      if (r.wall === 'brick' || r.wall === 'stone')
        for (let y = 0, n = 0; y < 58; y += 6, n++) {
          box(g, 0, y + 5, r.w, 1, W[1]);
          for (let x = (n % 2) * 7; x < r.w; x += 14) {
            box(g, x, y, 1, 5, W[1]);
            if (hash(x, y) > 0.75) box(g, x + 1, y, 13, 5, W[1]);
          }
        }
      else if (r.wall === 'iron')
        for (let x = 0; x < r.w; x += 4) {
          box(g, x, 0, 2, 64, W[1]);
          if (hash(x, 3) > 0.7) box(g, x, (hash(x, 4) * 40) | 0, 2, 9, '#b9805c');
        }
      else
        for (let x = 0; x < r.w; x += 9) {
          box(g, x, 0, 1, 64, W[1]);
          if (r.wall === 'pink' || r.wall === 'cream') box(g, x + 4, 6 + (x % 18 ? 8 : 0), 2, 2, W[1]);
        }
      box(g, 0, 0, r.w, 3, 'rgba(60,20,20,.25)');
      box(g, 0, 54, r.w, 10, W[2]);
      box(g, 0, 54, r.w, 1, OUT);
      box(g, 0, 55, r.w, 1, tone(W[2], 1.25));
      box(g, 0, 63, r.w, 1, OUT);
      if (r.floor === 'tile')
        for (let y = 64, n = 0; y < r.h; y += 10, n++)
          for (let x = 0, m = 0; x < r.w; x += 14, m++) {
            box(g, x, y, 14, 10, (n + m) % 2 ? L[0] : L[1]);
            box(g, x, y, 14, 1, L[0]);
          }
      else if (r.floor === 'conc' || r.floor === 'dirt') {
        box(g, 0, 64, r.w, r.h - 64, L[0]);
        for (let i = 0; i < (r.w * r.h) / 60; i++) box(g, (hash(i, 1) * r.w) | 0, (64 + hash(i, 2) * (r.h - 64)) | 0, 2 + (i % 4), 1, L[1 + (i % 2)]);
      } else
        for (let y = 64, n = 0; y < r.h; y += 8, n++) {
          box(g, 0, y, r.w, 8, n % 2 ? L[0] : L[1]);
          box(g, 0, y + 7, r.w, 1, L[2]);
          for (let x = (n * 37) % 58; x < r.w; x += 58) box(g, x, y, 1, 7, L[2]);
        }
      if (r.dais) {
        // a stone step up, in front of the back wall
        const [x0, x1, y1] = r.dais;
        box(g, x0, 64, x1 - x0, y1 - 64, '#d9c4a0');
        for (let y = 64, n = 0; y < y1; y += 9, n++) {
          box(g, x0, y, x1 - x0, 1, '#b99f78');
          for (let x = x0 + (n % 2) * 12; x < x1; x += 24) box(g, x, y, 1, Math.min(9, y1 - y), '#b99f78');
        }
        box(g, x0, y1 - 1, x1 - x0, 1, '#f6e8c8');
        box(g, x0, y1, x1 - x0, 5, '#a08562');
        box(g, x0, y1 + 4, x1 - x0, 1, '#6e5540');
        box(g, x0 + 2, y1 + 5, x1 - x0, 3, 'rgba(40,14,20,.35)');
      }
      box(g, 0, 64, r.w, 3, 'rgba(50,16,20,.28)');
      for (const [q, a, b] of r.items) {
        if (q === 'rug') {
          const C = [
            ['#a5503c', '#d98f5e'],
            ['#4f7c6a', '#8fb0a8'],
            ['#7a5a80', '#b98fb0'],
          ][k.length % 3];
          box(g, a - 32, b - 12, 64, 24, C[0]);
          box(g, a - 30, b - 10, 60, 20, C[1]);
          box(g, a - 27, b - 7, 54, 14, C[0]);
          for (let i = 0; i < 6; i++) box(g, a - 22 + i * 8, b - 2, 4, 4, C[1]);
        }
        if (q === 'aisle') {
          box(g, a - 9, 82, 18, b - 82, '#a83c38');
          box(g, a - 9, 82, 2, b - 82, '#d9a84a');
          box(g, a + 7, 82, 2, b - 82, '#d9a84a');
        }
      }
      P.makeRoomEdge(g, r);
      if (r.wall === 'dug') picture.rock(g, r);
      g.restore();
      box(g, r.w / 2 - 14, r.h - 2, 28, 9, OUT);
      box(g, r.w / 2 - 12, r.h - 1, 24, 9, '#8a5a3c');
      g.setTransform(1, 0, 0, 1, 0, 0);
      return (shells[k] = c);
    };

  // a piece of furniture from js/art/furniture.js, standing with its foot at x, y
  const stand = (g, k, x, y, n) => {
    const im = picture.A.furn(k, n);
    g.drawImage(im, Math.round(x - im.width / 2), Math.round(y - im.height + 1));
  };

  Object.assign(picture, { bx, goods, shell, stand });
};
