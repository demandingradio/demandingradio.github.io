// Outback: furniture: the bar, the piano, the fire, the stage, the radio, the globe.
P.parts.roomsDraw.furniturePubHall = (picture) => {
  const { A, box, bx, F, hash, OUT, put, stand, time } = picture;

  Object.assign(F, {
    bottles: (g, x, y) => {
      bx(g, x - 62, y - 32, 124, 34, '#5b3428');
      box(g, x - 60, y - 30, 120, 30, '#8fb8b8');
      box(g, x - 60, y - 30, 120, 8, '#b4d4cc');
      for (const j of [-14, 0]) {
        box(g, x - 60, y + j, 120, 2, '#c79a63');
        for (let i = 0; i < 19; i++) {
          const X0 = x - 57 + i * 6,
            c = ['#5c8a50', '#c98a3c', '#8a3f34', '#d9ece8', '#6b4a80'][(hash(i, j + 90) * 5) | 0],
            h = 8 + ((hash(i, j + 70) * 3) | 0);
          box(g, X0, y + j - h, 4, h, OUT);
          box(g, X0 + 1, y + j - h + 3, 2, h - 3, c);
        }
      }
    },
    bar: (g, x, y, n) => stand(g, 'bar', x, y, n),
    darts: (g, x, y) => {
      for (let j = -10; j <= 10; j++) {
        const w = Math.sqrt(110 - j * j) | 0;
        box(g, x - w, y - 12 + j, w * 2 + 1, 1, OUT);
      }
      for (const [r, c] of [
        [9, '#f4e6c6'],
        [7, '#4f7c6a'],
        [5, '#f4e6c6'],
        [3, '#c9543c'],
        [1, '#2a1a1e'],
      ])
        for (let j = -r; j <= r; j++) {
          const w = Math.sqrt(r * r - j * j) | 0;
          box(g, x - w, y - 12 + j, w * 2 + 1, 1, c);
        }
      for (const [a, b] of [
        [13, -18],
        [-15, -6],
        [14, 2],
      ])
        box(g, x + a, y + b, 1, 1, '#4a2f2a');
      box(g, x + 2, y - 15, 4, 1, '#e2b85a');
    },
    piano: (g, x, y) => {
      put(g, A.town.piano, x, y);
    },
    pstool: (g, x, y) => stand(g, 'pstool', x, y),
    bstool: (g, x, y) => stand(g, 'bstool', x, y),
    rtable: (g, x, y) => stand(g, 'rtable', x, y),
    fire: (g, x, y) => {
      stand(g, 'fire', x, y);
      const t = time();
      for (let i = 0; i < 6; i++) {
        const h = 5 + Math.sin(t * 9 + i * 2) * 3 + (i % 3) * 2;
        box(g, x - 9 + i * 3, y - 3 - h, 3, h, i % 2 ? '#ffb04a' : '#f0702c');
        box(g, x - 8 + i * 3, y - 3 - h * 0.5, 1, h * 0.5, '#ffe79a');
      }
      box(g, x - 10, y - 4, 19, 2, '#8a5a44');
      box(g, x - 10, y - 2, 19, 2, '#4d2c28');
    },
    stage: (g, x, y, w) => {
      const X0 = x - (w >> 1);
      box(g, X0 - 4, y - 84, w + 8, 60, '#5b2434');
      for (let i = 0; i < w + 8; i += 7) {
        const e = i < 36 || i > w - 34;
        box(g, X0 - 4 + i, y - 84, 7, 60, e ? '#c23f3a' : '#4a2030');
        box(g, X0 - 4 + i, y - 84, 2, 60, e ? '#e0604c' : '#3a1826');
      }
      box(g, X0 - 6, y - 88, w + 12, 8, OUT);
      for (let i = 0; i < w + 10; i += 10) box(g, X0 - 5 + i, y - 87, 9, 8 + (i % 20 ? 1 : 3), '#d94c40');
      box(g, X0 - 4, y - 25, w + 8, 26, OUT);
      box(g, X0 - 3, y - 24, w + 6, 14, '#d9a870');
      for (let i = 0; i < w; i += 22) box(g, X0 + i, y - 24, 1, 14, '#b98254');
      box(g, X0 - 3, y - 10, w + 6, 10, '#8f5f40');
      box(g, X0 - 3, y - 11, w + 6, 1, '#f3cf98');
    },
    honours: (g, x, y) => {
      bx(g, x - 18, y - 34, 36, 38, '#8a5636');
      box(g, x - 15, y - 31, 30, 32, '#5b3424');
      box(g, x - 10, y - 29, 20, 2, '#f0cf6a');
      for (let i = 0; i < 6; i++) box(g, x - 13, y - 23 + i * 4, 16 + hash(i, 8) * 9, 1, '#e2b85a');
    },
    photos: (g, x, y) => {
      for (const [a, b, w, h] of [
        [-20, -30, 18, 13],
        [2, -34, 14, 17],
        [-18, -13, 14, 13],
        [0, -13, 20, 13],
      ]) {
        bx(g, x + a, y + b, w, h, '#f4e6c6');
        box(g, x + a + 2, y + b + 2, w - 4, h - 4, '#a58a70');
        for (let i = 0; i < (w - 5) / 3; i++) {
          box(g, x + a + 3 + i * 3, y + b + h - 6, 2, 3, '#5b4438');
          box(g, x + a + 3 + i * 3, y + b + h - 7, 2, 1, '#e0c4a4');
        }
      }
    },
    chairs: (g, x, y) => stand(g, 'chairs', x, y),
    urn: (g, x, y) => stand(g, 'urn', x, y),
    black: (g, x, y) => {
      bx(g, x - 34, y - 34, 68, 36, '#2f4a42');
      box(g, x - 34, y, 68, 3, '#c79a63');
      ['Good morning', 'Percy'].forEach((s, i) => {
        for (let q = 0; q < s.length; q++)
          if (s[q] !== ' ') {
            box(g, x - 26 + q * 4, y - 27 + i * 11 + ((hash(q, i) * 2) | 0), 3, 1, '#eef0e4');
            box(g, x - 26 + q * 4 + (q % 3), y - 26 + i * 11, 1, 3, '#eef0e4');
          }
      });
      box(g, x + 14, y - 14, 8, 6, '#f0cf6a');
      box(g, x + 16, y - 16, 4, 10, '#f0cf6a');
    },
    bigmap: (g, x, y) => {
      bx(g, x - 24, y - 34, 48, 38, '#a9cbd0');
      box(g, x - 25, y - 36, 50, 3, '#8f6a4c');
      for (const [a, b, w, h] of [
        [-19, -22, 36, 14],
        [-14, -27, 12, 6],
        [2, -29, 9, 8],
        [-20, -17, 38, 7],
        [2, -9, 13, 5],
        [8, 0, 4, 2],
      ])
        box(g, x + a, y + b, w, h, '#e6b27c');
      box(g, x - 10, y - 20, 12, 6, '#d98f5e');
      for (const [a, b] of [
        [-4, -16],
        [6, -20],
        [-12, -14],
        [10, -12],
      ])
        box(g, x + a, y + b, 2, 2, '#c9372c');
      box(g, x + 1, y - 13, 2, 2, '#3f8a4a');
    },
    radio: (g, x, y) => {
      stand(g, 'desk', x, y, 1);
      if (Math.sin(time() * 5) > 0) box(g, x + 2, y - 25, 2, 2, '#ff5a3c');
    },
    globe: (g, x, y) => {
      stand(g, 'globe', x, y);
      // the land goes round, in the sun on one side and not on the other
      const o = ((time() * 3) | 0) % 14;
      for (const [a, b, w] of [
        [-4, -4, 5],
        [1, 0, 5],
        [-5, 3, 4],
      ]) {
        const q = (((a + 7 + o * 0.5) % 12) - 6) | 0;
        for (let i = 0; i < Math.min(w, 6 - q); i++) box(g, x + q + i, y - 19 + b, 1, 3, q + i < -1 ? '#a0c890' : q + i < 3 ? '#7fae78' : '#48704e');
      }
    },
  });
};
