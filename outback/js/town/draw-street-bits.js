// Outback: which windows light up at night, and what makes the street look lived in: washing, chooks, graves, pumps.
P.parts.roomsDraw.streetBits = (picture) => {
  const { A, S, T, U, ui } = picture;

  const { box, OUT, can, tone } = A,
    { put, hash } = U,
    X = {},
    time = () => U.clock(),
    { INK } = ui;

  X.windows = T.LOTS.flatMap((L) => {
    const im = A.town[L.k],
      x = Math.round(L.x + (L.w - im.width) / 2),
      y = L.y - im.height + 1;
    return im.windows.map(([a, b, w, h]) => [x + a, y + b, w, h, L.y, L.k === 'pub' ? 1 : 0.8]);
  }).concat(
    T.COTS.flatMap(([x, y, k], i) => {
      const im = A.cottage[k];
      return i % 3 === 1 ? [] : im.windows.map(([a, b, w, h]) => [x - 4 + a, y - im.height + 1 + b, w, h, y, 0.7]);
    }),
  );

  // the bits and pieces that make it look lived in
  const chooks = Array.from({ length: 5 }, (_, i) => ({ x: 400 + i * 22, y: 292 + (i % 3) * 12, i })),
    chook = (g, x, y, f, peck, c) => {
      x |= 0;
      y |= 0;
      const s = f ? -1 : 1;
      box(g, x - 4, y - 6, 9, 6, OUT);
      box(g, x - 3, y - 5, 7, 4, c);
      box(g, x + s * 4 - 1, y - (peck ? 5 : 9), 4, 5, OUT);
      box(g, x + s * 4, y - (peck ? 4 : 8), 2, 3, c);
      box(g, x + s * 4, y - (peck ? 6 : 10), 2, 2, '#c9432c');
      box(g, x + s * 6, y - (peck ? 2 : 6), 1, 1, '#f0b04a');
      box(g, x - 1, y, 1, 2, '#c98a3c');
      box(g, x + 2, y, 1, 2, '#c98a3c');
    };

  // a post: its cap in the sun, one side lit and the other not
  const post = (g, x, y, h, w = 4, c = ['#fff6e0', '#e8d6b2', '#a5886a']) => {
    box(g, x - 1, y - h - 1, w + 2, h + 2, OUT);
    box(g, x, y - h, w, 2, c[0]);
    box(g, x, y - h + 2, w, h - 1, c[1]);
    box(g, x + w - 1, y - h + 2, 1, h - 1, c[2]);
    box(g, x, y - h + 2, w, 1, c[2]);
  };

  const rail = (g, x0, x1, y) => {
    for (const k of [10, 5]) {
      box(g, x0, y - k - 1, x1 - x0, 4, OUT);
      box(g, x0, y - k, x1 - x0, 1, '#fff6e0');
      box(g, x0, y - k + 1, x1 - x0, 1, '#c9b38a');
    }
    for (let x = x0; x <= x1; x += 14) post(g, x, y, 12, 3);
  };

  // the bridge fund’s board: as red as it’s full
  const fund = () => A.fundBoard(Math.min(23, Math.ceil((S.fund / P.FUNDALL) * 23)));

  X.bits = (g, Q, seen, f) => {
    const t = time();
    for (const [i, [x, y]] of T.GRAVES.entries()) if (seen(x)) Q.push([y, () => put(g, A.grave[i & 1], x, y)]);
    for (const [x0, x1, y] of [
      [740, 834, 220],
      [346, 410, 262],
      [466, 530, 274],
    ])
      if (seen((x0 + x1) / 2)) Q.push([y, () => rail(g, x0, x1, y)]);
    if (seen(460, 140)) {
      for (const [x, y] of T.PUMPS) Q.push([y, () => put(g, A.pump, x, y)]);
      Q.push([
        800,
        () => {
          for (const x of [391, 527]) post(g, x, 800, 48);
          g.globalAlpha = T.me.y > 744 && T.me.y < 800 && Math.abs(T.me.x - 460) < 80 ? 0.45 : 1;
          g.drawImage(A.canopy, 383, 733);
          ui.ink(g, 'PETROL', 460 - (ui.wide('PETROL') >> 1), 752, '#b4452f', { x: 0, y: 0, w: 9999, h: 9999 });
          g.globalAlpha = 1;
        },
      ]);
    }
    for (const [k, x, y] of T.PROPS)
      if (seen(x) && !(f && /races|show|gym|bee|dance|xmas/.test(f.k) && y > 470 && y < 680 && !/pole|bushes|fund/.test(k))) {
        const im = k === 'salt' ? A.salt[x % 3] : k === 'fund' ? fund() : A.prop[k];
        if (im) Q.push([y, () => put(g, im, x, y)]);
      }
    // washing
    if (seen(1010))
      Q.push([
        282,
        () => {
          for (const x of [1052, 1112]) {
            post(g, x, 281, 30, 2, ['#e8c896', '#c2946a', '#7a5238']);
            box(g, x - 5, 253, 13, 4, OUT);
            box(g, x - 4, 254, 11, 1, '#e8c896');
            box(g, x - 4, 255, 11, 1, '#a87853');
          }
          for (let i = 0; i < 57; i++) box(g, 1055 + i, 255 + Math.round(Math.sin((i / 57) * Math.PI) * 3), 1, 1, '#d9c9b4');
          [
            ['#fff6e0', 12],
            ['#c9543c', 7],
            ['#7f9ab0', 9],
            ['#fff6e0', 12],
          ].forEach(([c, w], i) => {
            const x = 1059 + i * 14,
              s = Math.round(Math.sin(t * 2.2 + i) * 1.4);
            box(g, x, 257, w, 13, OUT);
            box(g, x + 1, 258, w - 2, 9, c);
            box(g, x + 1 + s, 266, w - 2, 4, tone(c, 0.88));
          });
        },
      ]);
    if (!f)
      for (const c of chooks) {
        const q = t * 0.35 + c.i * 1.9,
          x = c.x + Math.sin(q) * 26 + Math.sin(q * 2.7) * 6,
          y = c.y + Math.cos(q * 0.8) * 9;
        if (seen(x))
          Q.push([y, () => chook(g, x, y + 0, Math.cos(q) < 0 ? 1 : 0, Math.sin(t * 3 + c.i * 2) > 0.4, ['#fff6e8', '#b9683c', '#8a4a34'][c.i % 3])]);
      }
    // where the roads go
    for (const [x, y, s, d] of [
      [960, 540, 'Church', 1],
      [560, 556, 'Petrol', 2],
      [130, 480, 'Gems', 1],
      [1262, 820, 'Mullock 0', 0],
      [1392, 480, 'Opal field', 1],
    ])
      if (seen(x))
        Q.push([
          y,
          () => {
            const w = ui.wide(s) + 12;
            post(g, x - 1, y, 33, 3, ['#e8c896', '#c2946a', '#7a5238']);
            // the board’s got a top and a dark end
            box(g, x - (w >> 1), y - 32, w + 1, 16, OUT);
            box(g, x - (w >> 1) + 1, y - 31, w - 1, 2, '#8fb59c');
            box(g, x - (w >> 1) + 1, y - 29, w - 1, 12, '#4f7c6a');
            box(g, x + w - (w >> 1) - 1, y - 29, 1, 12, '#335446');
            box(g, x - (w >> 1) + 1, y - 18, w - 1, 1, '#335446');
            ui.ink(g, s, x - (w >> 1) + 6, y - 27, '#fff6e0', { x: 0, y: 0, w: 9999, h: 9999 });
          },
        ]);
  };

  Object.assign(picture, { box, OUT, can, tone, put, hash, X, time, INK });
};
