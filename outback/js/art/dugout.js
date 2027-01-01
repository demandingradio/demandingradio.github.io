// Outback: the low hill at the end of town, with front doors in it.
P.parts.artPlaces.dugout = (art) => {
  const { A, pic, town } = art,
    { solid, INK } = A;

  // the low hill at the end of town: red on top, cut back to white at the front, with front doors in it. The chimneys are for air
  {
    const W = 420,
      H = 124,
      h = (x, y) => {
        let q = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
        q = Math.imul(q ^ (q >>> 13), 1274126177);
        return ((q ^ (q >>> 16)) >>> 0) / 4294967296;
      },
      sm = (x, k, s) => {
        const u = x / k,
          i = Math.floor(u),
          f = u - i,
          t = f * f * (3 - 2 * f);
        return h(i, s) * (1 - t) + h(i + 1, s) * t;
      };
    town.dugout = pic(W, H, (g) => {
      const im = g.createImageData(W, H),
        d = im.data;
      for (let x = 0; x < W; x++) {
        const e = Math.min(1, Math.min(x, W - 1 - x) / 74),
          s = e * e * (3 - 2 * e),
          top = Math.round(H - 14 - s * (82 + sm(x, 60, 3) * 20) - (1 - s) * sm(x, 9, 5) * 4),
          cut = Math.round(H - 14 - Math.min(1, Math.min(x - 14, W - 15 - x) / 30) * (36 + sm(x, 34, 7) * 9));
        for (let y = Math.max(0, top); y < H; y++) {
          const i = (y * W + x) * 4;
          if (y < cut || x < 15 || x > W - 16) {
            const t = (y - top) / 60;
            let v = 5.4 - t * 2.6 + (sm(x + y * 2, 13, y >> 3) - 0.5) * 1.3 + (h(x, y) > 0.97 ? 1.2 : h(x, y) < 0.03 ? -1.3 : 0);
            v += (0.42 - x / W) * 2.2; // the sun’s on the left
            if (y - top < 2) v = 6.4 - (x / W) * 2;
            if (cut - y < 4 && cut > 0) v = 1.2;
            P.soil(d, i, v, x, y, 0, 0.15);
          } else {
            const t = (y - cut) / Math.max(1, H - cut);
            let v =
              5.3 -
              t * 1.2 +
              (sm(x * 1.4, 9, (y / 7) | 0) - 0.5) * 1.8 +
              ((y + ((sm(x, 22, 9) * 5) | 0)) % 9 < 1 ? -1.4 : 0) -
              (y - cut < 9 ? 3.6 - (y - cut) * 0.2 : 0) -
              (y > H - 5 ? 1.2 : 0);
            P.soil(d, i, v, x, y, 5, 0);
          }
        }
      }
      g.putImageData(im, 0, 0);
      // the pipes that let the air in, each with its shadow lying down the hill
      const pipe = solid(24, 30, (s) => {
        s.bare = 1;
        s.drum(7, 24, 4, 17, INK.gal, { ry: 2, ribs: 5 });
        s.drum(7, 8, 6, 3, INK.gal, { ry: 2 });
      });
      for (const x of [62, 150, 206, 292, 338]) {
        const y = 34 + ((x * 7) % 13);
        g.fillStyle = 'rgba(70,24,34,0.4)';
        for (let k = 0; k < 13; k++) g.fillRect(x + 6 + k, y - 1 + ((k * 0.6) | 0), 2, 5);
        g.drawImage(pipe, x - 4, y - 20);
      }
      // a front door: set back in the rock, with a bit of iron on two posts over the top of it
      const front = (x, ink, w = 40) => {
        const im = solid(w + 12, 62, (s) => {
          const m = (w + 12) >> 1;
          s.wall(6, 18, w, 39, INK.stone, { kind: 'stone', shade: 12, dust: 3 });
          s.box(m - 12, 24, 24, 33, '#3a2230');
          s.box(m - 12, 24, 3, 33, '#281a20');
          s.door(m - 7, 57, 15, ink, { h: 28, pane: 1 });
          s.shadow(7, 20, w - 2, 7, 0.4);
          s.lean(1, 8, w + 10, 12, { ink: INK.gal, flare: 3, rust: 0.12, trim: INK.white });
          for (const q of [3, w + 5]) s.post(q, 22, 59, INK.wood);
        });
        // its shade on the rock beside it
        g.fillStyle = 'rgba(92,44,60,0.3)';
        g.fillRect(x + (w >> 1) + 5, H - 44, 7, 39);
        g.drawImage(im, x - (w >> 1) - 6, H - 63);
      };
      const pane = (x, y, n) =>
        g.drawImage(
          solid(n + 8, n + 9, (s) => s.win(4, 3, n, n, { frame: INK.wood })),
          x - 4,
          y - 3,
        );
      front(78, INK.green, 34);
      front(236, INK.paint, 42);
      front(338, INK.plum, 34);
      pane(48, 98, 10);
      pane(108, 96, 10);
      pane(192, 90, 11);
      pane(270, 90, 11);
      pane(368, 92, 10);
      for (const [x, c] of [
        [182, 0],
        [286, 1],
        [122, 2],
        [306, 0],
      ])
        g.drawImage(
          solid(18, 22, (s) => {
            s.crate(1, 10, 14, 4, 7, INK.brick, { slats: 0 });
            s.bush(8, 9, 6, 4, INK.leaf, c + 2);
            for (let i = 0; i < 5; i++) s.box(3 + i * 2 + (i & 1), 5 + ((i * 3) % 5), 2, 2, ['#e2685a', '#f0cf4a', '#fff3e0'][(i + c) % 3]);
          }),
          x,
          H - 26,
        );
    });
    town.dugout.windows = [
      [48, 98, 10, 10],
      [108, 96, 10, 10],
      [192, 90, 11, 11],
      [270, 90, 11, 11],
      [368, 92, 10, 10],
    ];
  }
};
