// Outback: furniture: school desks, books, bones, the bed, the altar, the organ, pews.
P.parts.roomsDraw.furnitureSchoolClinicChurch = (picture) => {
  const { box, bx, F, goods, hash, INK, OUT, stand, T, time } = picture;

  Object.assign(F, {
    sdesk: (g, x, y) => stand(g, 'sdesk', x, y),
    books: (g, x, y) => stand(g, 'books', x, y),
    eye: (g, x, y) => {
      bx(g, x - 14, y - 34, 28, 38, '#fffdf4');
      [
        [1, 6],
        [2, 4],
        [3, 3],
        [4, 2],
        [6, 1],
      ].forEach(([n, z], j) => {
        const Y = y - 31 + [0, 9, 16, 22, 27][j];
        for (let i = 0; i < n; i++) {
          const X0 = x - ((n * (z + 2)) >> 1) + i * (z + 2);
          box(g, X0, Y, z, 1, INK);
          box(g, X0, Y, 1, z, INK);
          if (z > 2) box(g, X0, Y + z - 1, z, 1, INK);
        }
      });
    },
    bones: (g, x, y) => {
      box(g, x + 1, y - 44, 1, 44, '#8d8c8f');
      box(g, x - 6, y - 1, 14, 2, OUT);
      box(g, x - 5, y - 44, 11, 10, OUT);
      box(g, x - 4, y - 43, 9, 8, '#fffaf0');
      box(g, x - 2, y - 40, 2, 2, OUT);
      box(g, x + 2, y - 40, 2, 2, OUT);
      box(g, x, y - 34, 1, 22, '#fffaf0');
      for (let i = 0; i < 4; i++) box(g, x - 4, y - 32 + i * 3, 9, 1, '#f1e6cc');
      box(g, x - 3, y - 19, 7, 3, '#fffaf0');
      for (const s of [-3, 3]) {
        box(g, x + s, y - 16, 1, 14, '#f1e6cc');
        box(g, x + s * 2, y - 31, 1, 13, '#f1e6cc');
      }
      box(g, x - 6, y - 47, 13, 4, OUT);
      box(g, x - 5, y - 47, 11, 3, '#b4452f');
    },
    bed: (g, x, y) => stand(g, 'bed', x, y),
    scales: (g, x, y) => stand(g, 'scales', x, y),
    glass: (g, x, y) => {
      for (let j = 0; j < 40; j++) {
        const w = j < 14 ? (Math.sqrt(196 - (14 - j) ** 2) + 3) | 0 : 17;
        box(g, x - w - 1, y - 40 + j, w * 2 + 2, 1, OUT);
        if (j)
          for (let i = -w; i < w; i++) {
            const a = Math.atan2(j - 18, i),
              d = Math.hypot(i, j - 18),
              lead = Math.abs(d - 7) < 0.7 || (d > 8 && Math.abs((((a + 6.283) * 1.273 + 0.5) % 1) - 0.02) < 0.05);
            box(
              g,
              x + i,
              y - 40 + j,
              1,
              1,
              lead ? '#3a2430' : d < 7 ? '#ffe08a' : ['#c9543c', '#e2965a', '#6cabd0', '#7fa35c', '#8f7ab8', '#e2b85a'][Math.floor((a + 6.283) * 1.273) % 6],
            );
          }
      }
    },
    glass2: (g, x, y) => {
      for (let j = 0; j < 32; j++) {
        const w = j < 7 ? Math.sqrt(49 - (7 - j) ** 2) | 0 : 7;
        box(g, x - w - 1, y - 32 + j, w * 2 + 2, 1, OUT);
        if (j && w > 1) box(g, x - w, y - 32 + j, w * 2, 1, ['#6cabd0', '#e2b85a', '#c9543c', '#7fa35c'][(j / 8) | 0]);
      }
      box(g, x - 1, y - 31, 1, 31, OUT);
    },
    altar: (g, x, y) => {
      stand(g, 'altar', x, y);
      for (const s of [-20, 19]) box(g, x + s, y - 33 - (Math.sin(time() * 8 + s) > 0 ? 1 : 0), 1, 3, '#ffc04a');
    },
    organ: (g, x, y) => stand(g, 'organ', x, y),
    rope: (g, x, y) => {
      const s = T.rung ? Math.sin(time() * 5) * 2 : 0;
      for (let j = 0; j < 62; j++) box(g, x + (((j / 62) * s) | 0), y - 84 + j, 2, 1, j % 3 ? '#e6cfa4' : '#a88a5c');
      box(g, (x - 2 + s) | 0, y - 26, 6, 10, OUT);
      box(g, (x - 1 + s) | 0, y - 25, 4, 8, '#c9543c');
    },
    pew: (g, x, y) => stand(g, 'pew', x, y),
    aisle: 0,
    rug: 0,
    tools: (g, x, y) => {
      bx(g, x - 32, y - 34, 64, 34, '#c9a478');
      for (let i = 0; i < 9; i++) {
        const X0 = x - 28 + i * 7,
          h = 9 + hash(i, 2) * 10;
        box(g, X0, y - 30, 2, h, '#6d7478');
        box(g, X0 - 1, y - 30 + h, 4, 4, i % 3 ? '#8d9698' : '#c9543c');
      }
      box(g, x + 20, y - 12, 9, 7, '#e6cfa4');
    },
  });
};
