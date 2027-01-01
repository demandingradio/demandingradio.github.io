// Outback: everything that stands in Longwater, for the list: buildings with their names on, trees, cars, the saleyards, people, Midge and you.
P.parts.longwaterDraw.things = (picture) => {
  const { A, box, can, D, hash, LK, N, OUT, R, S, T, ui } = picture,
    L = T.longwater,
    pen = LK.pen(),
    SH = LK.sheet(),
    folk = {};

  // the ground’s grey and green here, not red, so the shadows are cooler
  SH.ink = '#8f8fac';

  const put = (im, x, y) => pen.drawImage(im, Math.round(x - im.width / 2), Math.round(y - im.height + 1));

  // a building with its name painted on it, done once, the first time you see it. im.sign: the middle of the board, its top, and what sort:
  // 0-4: a board in the colours of the shop; 8: dark letters on what’s there; 9: pale ones
  const named = new Map(),
    BOARD = ['#2f5f52', '#7a3a34', '#2f5575', '#5c4030', '#4a4460'],
    picture1 = (q) => {
      let c = named.get(q);
      if (c) return c;
      const im = q.k === 'shop' ? A.lwShop(q.o) : q.home ? A.lw.villa[q.v] : A.lw[q.k];
      if (!q.name || !im.sign || im.sign[1] < 0) {
        named.set(q, im);
        return im;
      }
      const [x, y, k] = im.sign,
        w = ui.wide(q.name),
        x0 = Math.round(x - w / 2),
        all = { x: 0, y: 0, w: im.width, h: im.height };
      let g;
      [c, g] = can(im.width, im.height);
      g.drawImage(im, 0, 0);
      if (k < 5) {
        // a painted board, standing out from the wall
        g.fillStyle = 'rgba(60,24,40,.34)';
        g.fillRect(x0 - 3, y + 10, w + 8, 2);
        box(g, x0 - 5, y - 3, w + 9, 13, OUT);
        box(g, x0 - 4, y - 1, w + 7, 10, BOARD[k]);
        box(g, x0 - 4, y - 2, w + 7, 2, A.tone(BOARD[k], 1.5));
        box(g, x0 + w + 2, y, 1, 9, A.tone(BOARD[k], 0.7));
      }
      ui.ink(g, q.name, x0, y, k === 8 ? '#5a2a2c' : '#fff0c8', all);
      if (q.k === 'cinema') [...'LYRIC'].forEach((s, i) => ui.ink(g, s, 80 - (ui.wide(s) >> 1), im.up + 22 + i * 13, '#fff0c8', all));
      c.windows = im.windows;
      c.deep = im.deep;
      named.set(q, c);
      return c;
    };

  const variant = (L, v) => (Array.isArray(L) ? L[(v * L.length) | 0] : L),
    pictureOf = (t) => variant(A.lw[t.k] || A.trees[t.k], t.v),
    TURF = /plane|jaca|river|pine|palm|willow|poplar|mallee|orange/;

  // things, by strips across, so only the ones near you are looked at
  const strips = new Map();

  for (const t of R.things) {
    const k = Math.floor(t.x / 256);
    if (!strips.has(k)) strips.set(k, []);
    strips.get(k).push(t);
  }

  // [how far down, a picture or what draws it, x, y, how: 1 has grass up its foot, 2 on paving, 3 throws no shadow]
  function gather({ Q, cx, cy, vw, vh, seen, me }) {
    for (const q of R.lots)
      if (seen(q.x + q.w / 2, q.y, q.w / 2 + 60, q.h + 40)) Q.push([q.y, picture1(q), q.x + q.w / 2, q.y, q.y === 700 ? 2 : q.y === 1780 ? 2 : 1]);
    for (let k = Math.floor((cx - 130) / 256); k <= (cx + vw + 130) / 256; k++)
      for (const t of strips.get(k) || []) if (seen(t.x, t.y, 120, 130)) Q.push([t.y, pictureOf(t), t.x, t.y, TURF.test(t.k) ? 1 : 0]);
    for (const [x, y, k, f] of N.cars) if (seen(x, y, 60, 30)) Q.push([y, A.lw.car[k][f], x, y, 0]);
    pens(Q, seen);
    // the wheat trucks, waiting their turn behind the train that isn’t in the book
    const N1 = N.train;
    for (let i = 0; i < 6; i++) if (seen(480 - i * 76, N1.foot, 90, 70)) Q.push([N1.foot, A.far.hopper, 480 - i * 76, N1.foot, 0]);
    // and that train. A strip of carpet and a step at every door
    if (seen(N1.x + 110, N1.foot, 130, 70)) Q.push([N1.foot, A.train.engine, N1.x + 110, N1.foot, 0]);
    L.train.spots.forEach((q, i) => {
      if (!seen(L.train.left(i) + 102, N1.foot, 130, 70)) return;
      Q.push([N1.foot, A.trainCar(q.k), L.train.left(i) + 102, N1.foot, 0]);
      Q.push([N1.y + 5, A.train.step, q.x, N1.y + 5, 3]);
    });
    Q.push([T.ute[1] + 1, A.ute, R.ute[0], R.ute[1] + 1, 0]);
    for (const w of R.walkers) {
      if (!seen(w.x, w.y, 30, 50)) continue;
      const f = (folk[w.id] ||= A.person(w.id));
      Q.push([w.y, f[w.face][w.moving ? Math.floor(w.step / 9) & 3 : 1], w.x, w.y, 0]);
    }
    const d = T.dog;
    Q.push([d.y, (d.go ? (Math.floor(d.step / 10) & 1 ? A.dog.b : A.dog.c) : A.dog.a)[d.f], d.x, d.y, 0]);
    Q.push([me.y, A.you[me.face][me.moving ? Math.floor(me.step / 11) & 3 : 1], me.x, me.y, 0]);
  }

  // the saleyards: rows of rails, and what’s in them on the day
  function pens(Q, seen) {
    const [x0, y0, nx, ny, w, h] = N.pens;
    if (!seen(x0 + (nx * w) / 2, y0 + ny * h, (nx * w) / 2 + 60, ny * h + 40)) return;
    for (let j = 0; j <= ny; j++)
      for (let i = 0; i < nx * 3; i++) {
        const x = x0 + i * 30 + 15,
          y = y0 + j * h;
        if (seen(x, y, 40, 40)) Q.push([y, A.lw.pen, x, y, 0]);
      }
    for (let i = 0; i <= nx; i++)
      for (let j = 0; j < ny; j++) {
        const x = x0 + i * w,
          y = y0 + j * h;
        if (seen(x, y + h, 20, h + 30))
          Q.push([
            y + h - 2,
            () => {
              for (let k = 0; k < 3; k++) {
                box(pen, x - 1, y - 16 + k * 0 + 14 * (k > 0 ? 1 : 0) + (k > 1 ? 14 : 0), 5, 16, OUT);
                box(pen, x, y - 15 + 14 * (k > 0 ? 1 : 0) + (k > 1 ? 14 : 0), 3, 14, '#a07a58');
              }
              box(pen, x, y - 17, 3, h - 4, '#c49a6a');
              box(pen, x + 2, y - 17, 1, h - 4, '#8a6040');
            },
            0,
            0,
            0,
          ]);
        // some days there’s nothing in them
        const full = i < nx && hash(i * 3 + j, S.days % 5) > 0.45;
        if (!full) continue;
        const cow = hash(i, j + 9) > 0.55;
        for (let k = 0; k < (cow ? 2 : 4); k++) {
          const ax = x + 20 + hash(k + i * 7, j) * (w - 42),
            ay = y + 20 + hash(k, i + j * 5) * (h - 28);
          if (seen(ax, ay, 30, 30))
            Q.push([ay, cow ? A.cow[k % 2][k ? 'graze' : 'stand'][(i + k) & 1] : A.sheep[k % 3].get((i + k) & 1, k & 1 ? 'graze' : 'stand', 0), ax, ay, 0]);
        }
      }
  }

  // windows and lamps, for after dark
  const boat = [], // the paddle steamer’s, which only the new light knows about
    windows = [],
    pools = [],
    moths = [];

  const lights = () => {
    if (windows.length) return;
    for (const q of R.lots) {
      const im = picture1(q),
        x = Math.round(q.x + (q.w - im.width) / 2),
        y = q.y - im.height + 1;
      im.windows.forEach(([a, b, w, h], i) => {
        if (q.home && hash(q.x, i) < 0.4) return;
        windows.push([x + a, y + b, w, h, q.y, q.home ? 0.7 : 0.9]);
      });
    }
    // the train: its picture’s 202 wide and 60 high, its foot on the rails
    const N1 = N.train;
    L.train.spots.forEach((q, i) => {
      A.trainCar(q.k).windows.forEach(([a, b, w, h], n) => {
        if ((i * 5 + n * 3) % 7) windows.push([L.train.left(i) + 1 + a, N1.foot - 59 + b, w, h, N1.foot, 0.9]);
      });
      pools.push([q.x, N1.y - 2, 44, 0.5, '255,206,130']);
    });
    const S1 = A.lw.steamer;
    (S1.windows || []).forEach(([a, b, w, h], n) => {
      if (n % 5 !== 2) boat.push([1858 - (S1.width >> 1) + a, 1067 - S1.height + b, w, h, 1067, 0.8]);
    });
    for (const t of R.lamps) {
      pools.push([t.x - 1, t.y - 56, 26, 0.7, '255,226,160'], [t.x, t.y - 2, 84, 0.6]);
      moths.push([t.x, t.y - 56]);
    }
  };

  // in a quiet moment: first the buildings, one at a time, then the ground they’re on
  const idle = D.idle;
  let nth = 0;
  // (and the cars of the train after them)
  const first = R.lots.length,
    all = first + L.train.KS.length;
  D.idle = (ms) => {
    if (nth >= all) return idle(ms);
    if (nth < first) picture1(R.lots[nth]);
    else A.trainCar(L.train.KS[nth - first]);
    nth++;
    return 1;
  };

  Object.assign(picture, { pen, SH, put, gather, lights, windows, boat, pools, moths });
};
