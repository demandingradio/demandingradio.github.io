// Outback: stumps, saplings and flowers, the odd jobs, and lambs.
P.parts.stationDraw.chores = (picture) => {
  const { A, can, hash, line, puff, S } = picture;

  A.stump = [0, 1].map((k) =>
    A.solid(
      k ? 24 : 16,
      k ? 17 : 12,
      (s) => {
        const r = k ? 8 : 5,
          m = k ? 12 : 8;
        s.drum(m, k ? 15 : 11, r, k ? 8 : 5, k ? A.INK.stone : A.INK.wood, { ry: k ? 4 : 2.6, lid: 0.9 });
        for (let q = 2; q < r; q += 2)
          for (let a = 0; a < 6.3; a += 0.2) s.lit(Math.round(m + Math.cos(a) * q), Math.round((k ? 7 : 6) + Math.sin(a) * q * 0.45), A.INK.wood, 0.6, 0);
        for (const x of [m - r - 1, m + r]) s.box(x, k ? 14 : 10, 2, 2, '#64402e');
      },
      72 + k,
    ),
  );

  // what grows back: young mulga, and saltbush with something in flower
  A.sapling = [0, 1, 2].map((v) =>
    A.pic(16, 21, (q, b) => {
      b(7, 9, 2, 12, '#6b4d3c');
      for (let i = 0; i < 46; i++) {
        const a = i * 2.4 + v,
          r = Math.sqrt(i / 46) * 7;
        b((7 + Math.cos(a) * r) | 0, (8 + Math.sin(a) * r) | 0, 2, 2, ['#5d7752', '#7f9a62', '#9fb574'][(i + v) % 3]);
      }
    }),
  );

  A.bloom = [0, 1, 2, 3, 4, 5].map((v) => {
    const s = A.salt[v],
      [q, b] = can(s.width, s.height);
    b.drawImage(s, 0, 0);
    for (let i = 0; i < 7; i++) {
      b.fillStyle = ['#f0cf4a', '#fff6e0', '#e58fb4'][v % 3];
      b.fillRect((2 + hash(i, v + 3) * (s.width - 5)) | 0, (1 + hash(i, v + 9) * (s.height - 6)) | 0, 2, 2);
    }
    return q;
  });

  // the odd job of the day, and the lambs
  const CH = {
      mill: null,
      pipe: (g, q, x, y) => {
        g.fillStyle = '#8d9198';
        g.fillRect(x - 5, y - 3, 11, 3);
        g.fillStyle = '#d3d5d0';
        g.fillRect(x - 5, y - 3, 11, 1);
        if (!q.done)
          for (let i = 0; i < 9; i++) {
            const p = (picture.time * 1.6 + i / 9) % 1,
              a = ((i % 3) - 1) * 9;
            g.fillStyle = i % 2 ? '#9fd0d8' : '#e4f4f4';
            g.fillRect(Math.round(x + a * p), Math.round(y - 4 - Math.sin(p * Math.PI) * 13), 2, 2);
          }
        else {
          g.fillStyle = '#c9543c';
          g.fillRect(x - 2, y - 4, 4, 4);
        }
      },
      fence: (g, q, x, y) => {
        if (q.done) return;
        line(g, x - 10, y - 1, x + 9, y - 6, '#d9c9b4');
        line(g, x - 8, y - 6, x + 11, y, '#8f7a70');
        line(g, x - 3, y, x + 5, y - 12, '#4d342c');
        line(g, x - 2, y, x + 6, y - 12, '#8f6a50');
      },
      smoulder: (g, q, x, y) => {
        g.fillStyle = '#4a2c2c';
        for (let j = -3; j <= 3; j++) {
          const w = Math.sqrt(1 - (j / 4) ** 2) * 10;
          g.fillRect((x - w) | 0, y + j, (w * 2) | 0, 1);
        }
        if (!q.done) {
          for (let i = 0; i < 6; i++) {
            g.fillStyle = Math.sin(picture.time * 6 + i * 2) > 0 ? '#ff9a4c' : '#c9543c';
            g.fillRect(x - 7 + i * 3, y - 1 + (i % 3), 2, 1);
          }
          if (Math.random() < 0.12) puff(x + Math.random() * 8 - 4, y, 4, 1);
        }
      },
      bog: (g, q, x, y) => {
        g.drawImage(A.mud, x - 14, y - 6);
        const im = A.sheep[1].get(0, 'stand', 0);
        if (q.done) g.drawImage(im, x + 14, y - im.height + 6);
        else g.drawImage(im, 0, 0, im.width, 12, x - (im.width >> 1), y - 11 + (Math.sin(picture.time * 5 + q.v * 9) > 0.6 ? -1 : 0), im.width, 12);
      },
      smoko: (g, q, x, y, i) => {
        const f = A.folk[['ronnie', 'tiny', 's1', 's2'][i]][2][1];
        g.drawImage(f, x - (f.width >> 1), y - f.height + 1);
        if (q.done) {
          g.fillStyle = OUTL;
          g.fillRect(x + 5, y - 12, 5, 5);
          g.fillStyle = '#fff6e0';
          g.fillRect(x + 6, y - 11, 3, 3);
        }
      },
    },
    OUTL = '#4a2a28',
    SPR = {
      goats: (q) => A.goat[q.f ?? (q.v < 0.5 ? 0 : 1)][q.done ? Math.floor(q.t * 9) & 1 : Math.sin(picture.time * 2 + q.v * 20) > 0.8 ? 1 : 0],
      burrow: (q) => A.mound[q.done ? 1 : 0],
      sand: (q) => (q.done ? null : A.sand),
      drift: (q) => (q.done ? null : A.drift),
      lambs: (q) => (q.done && q.t > 3 ? null : A.lamb[q.f ?? 0][q.done ? Math.floor(q.t * 10) & 1 : 0]),
      lantern: (q) => A.lantern[q.done ? 1 : 0],
      bales: (q) => A.bale[q.done ? 1 : 0],
      shade: (q) => A.bucket[q.done ? 1 : 0],
    };

  const kid = {},
    lambing = () => {
      const d = S.yd();
      return d >= 14 && d <= 21;
    };

  picture.boatA = 0;

  Object.assign(picture, { CH, OUTL, SPR, kid, lambing });
};
