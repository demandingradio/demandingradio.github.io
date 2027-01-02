// Outback: top right: the date, the clock, the weather, the money, and the two buttons under them.
P.parts.hud.hudClock = (topbar) => {
  const { A, box, clamp, H, OUT, pic, S, ui, W } = topbar;

  // ---------- top right ----------
  const time = (H.time = (h) => {
    const m = Math.floor(h * 6) * 10,
      a = Math.floor(m / 60) % 24,
      b = String(m % 60).padStart(2, '0');
    return `${a % 12 || 12}:${b} ${a < 12 ? 'am' : 'pm'}`;
  });

  // a small one for indoors: the season, the time and the weather
  const strip = (g, vw, o) => {
    const w = 92,
      h = 24,
      x = vw - w - 5,
      y = 5,
      s = S.season(),
      Q = P.SEAS[s],
      bx = { x, y, w, h };
    box(g, x + 2, y + 3, w, h, 'rgba(40,14,16,.32)');
    ui.frame(g, x, y, w, h, 3);
    ui.inlay(g, x + 4, y + 4, w - 8, h - 8);
    if (ui.watch) ui.log.push({ page: 1, ...bx });
    box(g, x + 5, y + 5, 14, 14, Q[1]);
    box(g, x + 5, y + 5, 14, 5, Q[2]);
    leafIcon(g, s, x + 7, y + 7);
    ui.ink(g, time(S.clock.h), x + 23, y + 8, S.clock.h > 21 ? ui.RED : ui.INK, bx);
    g.drawImage(now(), x + w - 20, y + 5);
    if (!o.shop) return bx;
    // in a shop, what you’ve got on you as well, beside the two buttons
    const w2 = ui.wide(o.cash) + 27,
      x2 = vw - 54 - w2,
      b2 = { x: x2, y: 32, w: w2, h: 20 };
    box(g, x2 + 2, 35, w2, 20, 'rgba(40,14,16,.32)');
    ui.frame(g, x2, 32, w2, 20, 3);
    ui.inlay(g, x2 + 4, 36, w2 - 8, 12);
    if (ui.watch) ui.log.push({ page: 1, ...b2 });
    g.drawImage(A.icon.coin, x2 + 5, 35, 14, 14);
    ui.ink(g, o.cash, x2 + 20, 38, ui.RED, b2);
    ui.rise(g, o.purse, x2 - 5, 47);
    return { ...bx, x: Math.min(x, x2) };
  };

  const now = () => {
    const w = S.weatherNow(),
      n = S.clock.h > 18.8 || S.clock.h < 5.7;
    return W[n && /clear|heat/.test(w) ? 'moon' : w] || W.clear;
  };

  H.clock = (g, vw, o) => {
    if (o.small) return strip(g, vw, o);
    const w = 104,
      h = 62,
      x = vw - w - 5,
      y = 5,
      s = S.season(),
      Q = P.SEAS[s],
      h1 = S.clock.h,
      bx = { x, y, w, h };
    box(g, x + 2, y + 3, w, h, 'rgba(40,14,16,.32)');
    ui.frame(g, x, y, w, h, 3);
    ui.inlay(g, x + 4, y + 4, w - 8, 16);
    ui.studs(g, x, y, w, h);
    if (ui.watch) ui.log.push({ page: 1, ...bx });
    box(g, x + 5, y + 5, 14, 14, Q[1]);
    box(g, x + 5, y + 5, 14, 5, Q[2]);
    leafIcon(g, s, x + 7, y + 7);
    const d = `${Q[0]} ${S.dayOf()}`;
    ui.ink(g, d, x + 22 + ((w - 28 - ui.wide(d)) >> 1), y + 7, ui.INK, bx);
    // the sky, going over
    const px = x + 5,
      py = y + 23,
      pw = 28,
      ph = 19;
    box(g, px - 1, py - 1, pw + 2, ph + 2, OUT);
    const day = h1 > 5.6 && h1 < 18.6,
      C =
        h1 < 6.4 || (h1 > 17.4 && h1 < 18.8) ? ['#5b4a86', '#c9708a', '#f7b36a'] : day ? ['#5fb0d8', '#8fd0e4', '#d4eee8'] : ['#141642', '#23235c', '#3a3078'];
    C.forEach((c, i) => box(g, px, py + i * 5, pw, 6, c));
    const t = day ? (h1 - 5.6) / 13 : ((h1 + 24 - 18.6) % 24) / 11,
      X = Math.round(px + 2 + t * (pw - 8)),
      Y = Math.round(py + 12 - Math.sin(clamp(t, 0, 1) * Math.PI) * 10);
    if (day) {
      box(g, X, Y + 1, 6, 4, '#ffe27a');
      box(g, X + 1, Y, 4, 6, '#ffe27a');
      box(g, X + 1, Y + 1, 2, 2, '#fffbe0');
    } else {
      box(g, X, Y + 1, 6, 4, '#f4f0dc');
      box(g, X + 1, Y, 4, 6, '#f4f0dc');
      box(g, X + 3, Y + 1, 2, 2, '#c9c4b4');
      for (let i = 0; i < 6; i++) box(g, px + 3 + i * 4, py + 2 + ((i * 7) % 9), 1, 1, '#fff');
    }
    box(g, px, py + 15, pw, 4, S.step > 0 || s === 2 ? '#8a9a4c' : '#b8623c');
    box(g, px, py + 15, pw, 1, '#d98a5a');
    ui.inlay(g, x + 36, y + 22, w - 40, 21);
    ui.ink(g, ui.heavy ? time(h1).replace(' ', '') : time(h1), x + (ui.heavy ? 39 : 40), y + 28, h1 > 21 ? ui.RED : ui.INK, bx);
    g.drawImage(now(), x + w - 21, y + 25);
    ui.inlay(g, x + 4, y + 45, w - 8, 13);
    g.drawImage(A.icon.coin, x + 6, y + 44, 14, 14);
    const m = o.cash;
    ui.ink(g, m, x + w - 7 - ui.wide(m), y + 47, ui.RED, bx);
    ui.rise(g, o.purse, x - 5, y + 56);
    return bx;
  };

  function leafIcon(g, s, x, y) {
    if (s === 0) {
      box(g, x + 4, y, 3, 3, '#7a3018');
      box(g, x + 1, y + 2, 7, 5, '#7a3018');
      box(g, x + 2, y + 3, 5, 3, '#ffe0a0');
      box(g, x + 1, y + 7, 2, 2, '#7a3018');
    } else if (s === 1) {
      box(g, x + 4, y, 1, 9, '#fff');
      box(g, x, y + 4, 9, 1, '#fff');
      for (let i = 1; i < 8; i++) {
        box(g, x + i, y + i, 1, 1, '#fff');
        box(g, x + i, y + 8 - i, 1, 1, '#fff');
      }
    } else if (s === 2) {
      for (const [a, b] of [
        [3, 0],
        [3, 6],
        [0, 3],
        [6, 3],
      ])
        box(g, x + a, y + b, 3, 3, '#fff6f0');
      box(g, x + 3, y + 3, 3, 3, '#ffd35c');
    } else {
      box(g, x + 2, y + 2, 5, 5, '#fff8d0');
      for (const [a, b] of [
        [4, 0],
        [4, 8],
        [0, 4],
        [8, 4],
        [1, 1],
        [7, 1],
        [1, 7],
        [7, 7],
      ])
        box(g, x + a, y + b, 1, 1, '#fff8d0');
    }
  }

  // two small buttons under the clock: the diary, and the map
  H.at2 = H.at3 = null;

  H.buttons = (g, vw, m, small) => {
    const x = vw - 5 - 46,
      y = small ? 32 : 71,
      b = { x, y, w: 46, h: 22 };
    [
      ['book', 'E'],
      ['map', 'M'],
    ].forEach(([k, l], i) => {
      const X = x + i * 24,
        q = { x: X, y, w: 22, h: 22 },
        on = m && m.x >= X && m.x < X + 22 && m.y >= y && m.y < y + 22;
      box(g, X + 2, y + 3, 22, 22, 'rgba(40,14,16,.32)');
      ui.frame(g, X, y, 22, 22, 3);
      box(g, X + 3, y + 3, 16, 16, on ? '#ffe9b4' : '#f4d9a4');
      g.drawImage(little[k], X + 3, y + 3);
      tiny2(g, l, X + 15, y + 13);
      H[i ? 'at3' : 'at2'] = q;
    });
    if (ui.watch) ui.log.push({ page: 1, ...b });
    return b;
  };

  const tiny2 = (g, l, x, y) => {
      const r = { E: ['###', '#..', '##.', '#..', '###'], M: ['#.#', '###', '###', '#.#', '#.#'] }[l];
      r.forEach((q, j) => {
        for (let i = 0; i < 3; i++) if (q[i] === '#') box(g, x + i, y + j, 1, 1, '#a8432c');
      });
    },
    little = {
      book: pic(16, 16, (g, b) => {
        b(2, 3, 10, 11, OUT);
        b(3, 4, 8, 9, '#b4452f');
        b(3, 4, 2, 9, '#8f3324');
        b(6, 6, 4, 3, '#ffe2a0');
        b(10, 5, 1, 8, '#fff6e0');
      }),
      map: pic(16, 16, (g, b) => {
        b(1, 3, 12, 10, OUT);
        b(2, 4, 10, 8, '#fff0c4');
        b(5, 4, 1, 8, '#e0c48c');
        b(9, 4, 1, 8, '#e0c48c');
        b(3, 9, 2, 1, '#b4452f');
        b(5, 8, 2, 1, '#b4452f');
        b(7, 7, 2, 1, '#b4452f');
        b(9, 6, 2, 1, '#b4452f');
        b(3, 5, 2, 2, '#7fb35c');
      }),
    };
};
