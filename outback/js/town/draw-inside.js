// Outback: one picture of a room (X.room), and the piano keys.
P.parts.roomsDraw.inside = (picture) => {
  const { A, box, F, INK, OUT, put, S, shell, T, time, ui, X } = picture;

  // which bits hang on the wall, behind everybody
  const FLAT =
      /^(window|calendar|board|bottles|darts|honours|photos|black|bigmap|eye|glass|glass2|tools|boatp|cave|thermo|pubwall|barmat|apse|niche|banner|hymns|plaque|colours|tapestry|sign)$/,
    // and what’s over their heads
    OVER = /^(ceil|truss)$/;

  // how much each kind of floor shines. Next to nothing: these are old boards with a lot of boots over them, and any more looks wet
  const SHINE = { board: 0.05, dark: 0.07, tile: 0.18, check: 0.18, conc: 0.03, dirt: 0 },
    PANES = ['201,84,60', '226,150,90', '108,171,208', '127,163,92', '143,122,184', '255,224,138'];

  // what gives off a light of its own, besides the lamps: [x, y, how far, how bright, colour]
  const glowing = (r, h, LK) => {
    const t = time(),
      dusk = LK.dusk(h),
      sun = (1 - dusk) * (1 - LK.dull() * 0.8),
      L = [];
    for (const [k, x, y] of r.items) {
      if (k === 'pubwall' && Math.sin(t * 1.7) > -0.96) L.push([66, 52, 42, 0.55, '255,84,62'], [114, 52, 42, 0.55, '255,84,62']);
      else if (k === 'stubbies' || k === 'fridge') L.push([x, y - 18, 40, 0.3 + 0.3 * dusk, '150,214,255']);
      else if (k === 'pokie') L.push([x - 6, y - 20, 46, 0.35 + 0.3 * dusk, ['255,90,120', '120,220,255', '255,214,100'][Math.floor(t * 2.2) % 3]]);
      else if (k === 'pies') L.push([x, y - 8, 24, 0.3 + 0.3 * dusk, '255,190,110']);
      else if (k === 'case') {
        const a = t * 0.5 + x;
        L.push([x, y - 20, 30, 0.45, [0, 2, 4].map((n) => Math.round(165 + 90 * Math.sin(a + n))).join(',')]);
      } else if (k === 'glass' && sun > 0.1) PANES.forEach((c, i) => L.push([x - 40 + i * 16, 108 + (i % 2) * 20 + (i % 3) * 8, 27, 0.8 * sun, c]));
      else if (k === 'glass2' && sun > 0.1)
        for (let i = 0; i < 3; i++) L.push([x + (x < r.w / 2 ? 14 : -14) + i * 4, 92 + i * 20, 22, 0.9 * sun, PANES[[2, 5, 0][i]]]);
    }
    return L;
  };

  X.room = (D, V) => (g, vw, vh) => {
    const r = T.room,
      me = T.me,
      h = S.clock.h,
      dark = h > 17.8 || h < 5.8,
      wet = S.rain,
      X0 = Math.round((vw - r.w) / 2),
      Y0 = Math.round(Math.max(13, (vh - r.h) / 2 - 2));
    if (T.darts) {
      picture.dartsClose(g, vw, vh);
      return null;
    }
    D.cx = -X0;
    D.cy = -Y0;
    g.drawImage(V.back(vw, vh), 0, 0);
    const LK = V.LK,
      real = g;
    if (dark) V.tint(g, vw, vh, 'rgb(170,160,206)');
    g.save();
    g.translate(X0, Y0);
    g.drawImage(shell(r.k, r), -14, -14);
    const o = { out: dark ? 'dark' : wet ? 'wet' : 'day' },
      Q = [];
    // where the sun gets in: [x, y, how wide]. (The church’s coloured glass has its own: F.colours)
    const win = r.dug ? [] : r.items.filter(([k]) => /window|glass/.test(k)).map(([k, x, y]) => [x, y, { glass: 30, glass2: 14 }[k] || 28]);
    LK.sunlit(
      g,
      win.filter(([, , w]) => w === 28),
      64,
      h,
    );
    box(g, r.w / 2 - 12, r.h + 2, 24, 5, dark ? '#6b4668' : '#f0c08a');
    for (const [k, x, y, w] of r.items) {
      if (!F[k]) continue;
      if (OVER.test(k)) continue;
      if (FLAT.test(k) || k === 'lamp') F[k](g, x, y, w, o);
      else Q.push([k === 'stage' ? 60 : /till|jar|pies/.test(k) ? y + 14 : y, () => F[k](g, x, y, w, o), /till|jar|pies|stage/.test(k)]);
    }
    for (const p of T.inside())
      Q.push([
        p.y + (p.room === 'pub' && p.id !== 'bev' ? 0.5 : 0),
        () => {
          V.drawP(g, p.id, p.x, p.y, p.face, 1);
          if (!g.shade && !T.talk && T.ready(T.rec(p.id))) {
            const x = Math.round(p.x) - 6,
              y = Math.round(p.y) - 42 + (Math.sin(time() * 3 + p.t) > 0.5 ? 1 : 0);
            box(g, x, y, 13, 9, OUT);
            box(g, x + 1, y + 1, 11, 7, '#fff6e0');
            for (const k of [3, 6, 9]) box(g, x + k, y + 4, 1, 1, '#4a2f2a');
            box(g, x + 5, y + 9, 3, 1, OUT);
          }
        },
      ]);
    const d = T.dog;
    Q.push([d.y, () => put(g, (d.go ? (Math.floor(d.step / 10) & 1 ? A.dog.b : A.dog.c) : T.t > 9 && !me.moving ? A.dog.lie : A.dog.a)[d.f || 0], d.x, d.y)]);
    Q.push([me.y, () => put(g, A.you[me.face][me.moving ? Math.floor(me.step / 10) & 3 : 1], me.x, me.y)]);
    Q.sort((a, b) => a[0] - b[0]);
    LK.rugs = r.items.flatMap(([k, x, y]) => (k === 'rug' ? [[x - 32, y - 12, 64, 24]] : k === 'aisle' ? [[x - 9, 82, 18, y - 82]] : []));
    LK.stage(
      real,
      vw,
      vh,
      X0,
      Y0,
      Q,
      (p, q) => {
        g = p;
        q[1]();
      },
      h,
    );
    g = real;
    for (const [k, x, y, w] of r.items) if (OVER.test(k)) F[k](g, x, y, w || r.w, o);
    g.restore();
    // the light: soft in the day, and lamps at night
    LK.indoors(g, vw, vh, [X0, Y0, r.w, r.h, 64], h, time(), {
      gloss: SHINE[r.floor],
      glow: glowing(r, h, LK),
      // the sun through the church’s big window, lying on the floor: its colours go on again once it’s lit, so they’re light and not paint
      after: (g) => r.items.forEach((q) => q[0] === 'colours' && F.colours(g, q[1], q[2])),
      crisp: 1,
      win,
      lamps: [
        [r.w * 0.3, 62, 96, 0.85],
        [r.w * 0.72, 62, 96, 0.85],
        ...r.items
          .filter(([k]) => /fire|lamp|candle|kettle/.test(k))
          .map(([k, x, y]) =>
            k === 'kettle'
              ? [x, y - 5, 34, 0.9, '255,140,60']
              : k === 'fire'
                ? [x, y - 2, (62 + Math.sin(time() * 9) * 2) | 0, 1.4, '255,140,60']
                : [x, y + 14, 74, 1.6, '255,206,130'],
          ),
      ],
    });
    if (T.keys) keys(g, vw, vh, V);
    return null;
  };

  // sitting at the piano: a row of keys, and the letters that play them
  const NOTE = [
      ['A', 0],
      ['S', 2],
      ['D', 4],
      ['F', 5],
      ['G', 7],
      ['H', 9],
      ['J', 11],
      ['K', 12],
      ['L', 14],
    ],
    BLK = { W: 0, E: 1, T: 3, Y: 4, U: 5, O: 7 };

  function keys(g, vw, vh) {
    const K = T.keys,
      w = 20,
      W = NOTE.length * w + 12,
      x = Math.round((vw - W) / 2),
      y = vh - 66,
      b = { x, y, w: W, h: 60 };
    ui.wood(g, x, y, W, 60);
    if (ui.watch) ui.log.push({ page: 1, ...b });
    NOTE.forEach(([l], i) => {
      const on = K.d && K.d[l] > 0,
        X1 = x + 6 + i * w;
      box(g, X1, y + 6, w, 48, OUT);
      box(g, X1 + 1, y + 6, w - 2, on ? 45 : 47, on ? '#ffe9b0' : '#fffaf0');
      if (!on) box(g, X1 + 1, y + 50, w - 2, 3, '#d9cbb4');
      ui.ink(g, l, X1 + (w >> 1) - (ui.wide(l) >> 1), y + 38, INK, b);
    });
    for (const l in BLK) {
      const X1 = x + 6 + (BLK[l] + 1) * w - 6,
        on = K.d && K.d[l] > 0;
      box(g, X1, y + 5, 13, 28, OUT);
      box(g, X1 + 1, y + 5, 11, on ? 25 : 26, on ? '#7a4a5a' : '#3a2430');
      ui.ink(g, l, X1 + 6 - (ui.wide(l) >> 1), y + 19, '#f4e6c6', b);
    }
  }

  T.NOTES = { ...Object.fromEntries(NOTE), W: 1, E: 3, T: 6, Y: 8, U: 10, O: 13 };
};
