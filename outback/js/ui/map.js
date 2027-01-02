// Outback: the map. Three sheets of it, drawn in ink on Nell's paper: the station, the town, and the road between them (and two more once you’ve been further: js/ui/map-far.js). M opens it.
P.makeMap = function (S, T, R, A, ui, LR) {
  const { hash, clamp } = P;
  const { box, OUT } = A,
    M = { on: false, tab: 0, tabs: [] },
    // the sheets you’ve got so far
    sheets = () => [
      ['Perseverance', station],
      ['Mullock', town],
      ['The road', road],
      ...(S.seen.far || S.seen.longwater ? [['The long road', far.road]] : []),
      ...(S.seen.longwater ? [[P.LONGWATER.name, far.town]] : []),
    ],
    { INK, FAINT, RED } = ui;
  let time = 0;
  M.open = () => {
    M.on = true;
    M.tab =
      T.at === 'longwater' || (T.at === 'room' && T.room.car) ? 4 : T.at === 'drive' ? (T.road === LR ? 3 : 2) : T.at === 'town' || T.at === 'room' ? 1 : 0;
    if (!sheets()[M.tab]) M.tab = 0;
  };
  M.turn = (d) => {
    const n = sheets().length;
    M.tab = (M.tab + d + n) % n;
  };
  M.hit = (x, y) => M.tabs.findIndex((b) => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h);
  const paper = (g, x, y, w, h) => {
    box(g, x, y, w, h, '#efd9a6');
    for (let i = 0; i < (w * h) / 90; i++) box(g, (x + hash(i, 1) * (w - 2)) | 0, (y + hash(i, 2) * h) | 0, 1 + (i % 3), 1, i % 2 ? '#e6cc92' : '#f6e6bc');
    for (const u of [0.25, 0.5, 0.75]) {
      box(g, (x + w * u) | 0, y, 1, h, '#ddc188');
      box(g, ((x + w * u) | 0) + 1, y, 1, h, '#f8ebc8');
    }
    box(g, x, y, w, 1, '#c9a870');
    box(g, x, y, 1, h, '#c9a870');
  };
  // a label that keeps itself inside the paper, with a pale edge so it reads over anything
  const label = (g, s, x, y, b, c = INK) => {
    const w = ui.wide(s);
    x = Math.round(clamp(x - w / 2, b.x + 3, b.x + b.w - w - 3));
    y = Math.round(clamp(y, b.y + 2, b.y + b.h - 11));
    const q = b.used || (b.used = []);
    for (let n = 0; n < 5; n++) {
      const o = q.find((r) => x < r.x + r.w + 2 && r.x < x + w + 2 && y < r.y + 10 && r.y < y + 10);
      if (!o) break;
      y = o.y + 11;
      if (y > b.y + b.h - 11) {
        y = o.y - 11;
      }
    }
    q.push({ x, y, w });
    for (const [i, j] of [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ])
      ui.ink(g, s, x + i, y + j, '#f6e6bc', { x: -99, y: -99, w: 9999, h: 9999 });
    ui.ink(g, s, x, y, c, b);
  };
  const you = (g, x, y) => {
      const b = Math.round(Math.abs(Math.sin(performance.now() / 220)) * 3);
      x = Math.round(x);
      y = Math.round(y);
      box(g, x - 3, y - 10 - b, 7, 7, OUT);
      box(g, x - 2, y - 9 - b, 5, 5, '#e0503c');
      box(g, x - 1, y - 8 - b, 2, 2, '#ffd0b8');
      box(g, x - 1, y - 3 - b, 3, 2, OUT);
      box(g, x, y - 1 - b, 1, 1, OUT);
    },
    flag = (g, x, y, c = '#e2a83c') => {
      x = Math.round(x);
      y = Math.round(y);
      box(g, x, y - 11, 1, 12, OUT);
      box(g, x + 1, y - 11, 7, 5, OUT);
      box(g, x + 1, y - 10, 6, 3, c);
    },
    tree = (g, x, y, z = 1) => {
      x |= 0;
      y |= 0;
      box(g, x, y - 1, 1, 3, '#7a5238');
      box(g, x - 1 - z, y - 4, 3 + z * 2, 3, '#6d8a4a');
      box(g, x - 1, y - 5, 3, 1, '#8fa552');
    },
    hut = (g, x, y, w, c, d) => {
      x |= 0;
      y |= 0;
      box(g, x - (w >> 1) - 1, y - 8, w + 2, 9, OUT);
      box(g, x - (w >> 1), y - 4, w, 4, '#fff0c8');
      box(g, x - (w >> 1), y - 7, w, 3, c);
      box(g, x - 1, y - 3, 3, 3, d || '#7a3d22');
    };
  const dot5 = (g, x, y, been) => {
    x = Math.round(x);
    y = Math.round(y);
    box(g, x - (been ? 2 : 1), y - (been ? 2 : 1), been ? 5 : 3, been ? 5 : 3, been ? OUT : '#c9a070');
    if (been) box(g, x - 1, y - 1, 3, 3, '#f0cf4a');
  };

  const far = P.makeFarMap(S, T, LR, { box, dot5, flag, hut, label, tree, you, OUT, FAINT });

  function station(g, b) {
    const kx = b.w / (S.W * 16),
      ky = b.h / (S.H * 16),
      X = (v) => b.x + v * kx,
      Y = (v) => b.y + v * ky,
      pad = (x0, x1, p) => {
        const f = S.padFeed(p);
        for (let y = 6; y < 49; y += 2)
          for (let x = x0; x < x1; x += 2) {
            const v = S.feed[y * S.W + x];
            if (v > 0.05) box(g, X(x * 16) | 0, Y(y * 16) | 0, Math.ceil(32 * kx), Math.ceil(32 * ky), v > 0.55 ? '#a9b75e' : v > 0.28 ? '#c9c47a' : '#dcc88a');
          }
        return f;
      };
    pad(4, 58, 0);
    pad(74, 128, 1);
    box(g, X(S.YL) | 0, Y(S.TOP) | 0, ((S.YR - S.YL) * kx) | 0, ((S.BOT - S.TOP) * ky) | 0, '#e2b684');
    box(g, X(S.L) | 0, (Y(S.GC) - 1) | 0, ((S.R - S.L) * kx) | 0, 3, '#d9a878');
    const D = S.dam;
    for (let j = -6; j <= 6; j++) {
      const w = Math.sqrt(1 - (j / 6.5) ** 2) * D.a * kx;
      box(g, (X(D.x) - w) | 0, (Y(D.y) + (j * D.b * ky) / 6) | 0, (w * 2) | 0, Math.ceil((D.b * ky) / 6), '#7fb0bc');
    }
    for (const t of S.things) if (!t.gone) if (t.k === 'mulga' || t.k === 'gum') tree(g, X(t.x), Y(t.y), t.k === 'gum' ? 1 : 0);
    for (const [x0, y0, x1, y1] of [
      [S.L, S.TOP, S.R, S.TOP],
      [S.L, S.BOT, S.R, S.BOT],
      [S.L, S.TOP, S.L, S.BOT],
      [S.R, S.TOP, S.R, S.BOT],
      [S.YL, S.TOP, S.YL, S.GY],
      [S.YL, S.GY + S.GH, S.YL, S.BOT],
      [S.YR, S.TOP, S.YR, S.GY],
      [S.YR, S.GY + S.GH, S.YR, S.BOT],
    ]) {
      const n = (Math.max(Math.abs(X(x1) - X(x0)), Math.abs(Y(y1) - Y(y0))) / 4) | 0;
      for (let i = 0; i <= n; i++) box(g, X(x0 + ((x1 - x0) * i) / n) | 0, Y(y0 + ((y1 - y0) * i) / n) | 0, x0 === x1 ? 1 : 3, x0 === x1 ? 3 : 1, '#8a5a3c');
    }
    {
      const i0 = X(700) | 0,
        j0 = Y(215) | 0;
      box(g, i0, j0 - 9, 1, 10, OUT);
      box(g, i0 - 3, j0 - 10, 7, 1, OUT);
      box(g, i0, j0 - 13, 1, 7, OUT);
    }
    hut(g, X(1010), Y(398), 16, '#b9705a');
    hut(g, X(1108), Y(622), 13, '#c9543c');
    hut(g, X(1136), Y(398), 7, '#a9b0b4');
    for (const q of S.groups)
      if (q.n) {
        const x = X(q.x) | 0,
          y = Y(q.y) | 0,
          c = ['#fffaf0', '#8f4a33', '#5b4a45', '#c9985f'][q.k];
        box(g, x - 2, y - 2, 5, 4, OUT);
        box(g, x - 1, y - 1, 3, 2, c);
      }
    label(g, 'Windmill Paddock', X(560), Y(120), b);
    label(g, 'Dam Paddock', X(1660), Y(330), b);
    label(g, 'Shed', X(1010), Y(270), b);
    label(g, 'Home', X(1108), Y(640), b);
    label(g, 'to Mullock', X(985), Y(800), b, FAINT);
    const j = !T.at && !S.tour && S.job && S.job.at;
    if (j) flag(g, X(j.x), Y(j.y));
    if (!T.at) you(g, X(S.me.x), Y(S.me.y));
    else if (T.at === 'house' || T.at === 'sit') you(g, X(1108), Y(610));
    else if (T.at === 'shed') you(g, X(1010), Y(390));
  }
  function town(g, b) {
    const k = Math.min(b.w / T.W, b.h / T.H),
      x0 = b.x + (b.w - T.W * k) / 2,
      y0 = b.y + (b.h - T.H * k) / 2,
      X = (v) => x0 + v * k,
      Y = (v) => y0 + v * k;
    for (const r of T.ROADS || [])
      for (let i = 1; i < r.p.length; i++) {
        const [a, c] = r.p[i - 1],
          [d, e] = r.p[i],
          n = Math.max(1, (Math.hypot(d - a, e - c) * k) | 0),
          w = Math.max(2, (r.w * 2 * k) | 0);
        for (let q = 0; q <= n; q++)
          box(g, (X(a + ((d - a) * q) / n) - w / 2) | 0, (Y(c + ((e - c) * q) / n) - w / 2) | 0, w, w, r.tar ? '#b9ab98' : '#dcb07c');
      }
    for (const [x, y] of P.TOWN.FIELD.heaps) box(g, (X(x) - 2) | 0, (Y(y) - 1) | 0, 4, 2, '#fffaf0');
    for (const h of S.holes) box(g, (X(h.x) - 1) | 0, Y(h.y) | 0, 2, 1, OUT);
    for (const [x, y] of T.TREES || []) tree(g, X(x), Y(y));
    const C = {
        church: '#a9b0b4',
        gems: '#8f7ab8',
        petrol: '#c9543c',
        garage: '#5b8fc0',
        pub: '#7f9a62',
        hall: '#c9a24c',
        school: '#d98f5e',
        clinic: '#e0503c',
        store: '#b9705a',
        agent: '#6d8a8a',
        dugout: '#ecd3a0',
      },
      all = T.LOTS.map((L) => [L, X(L.x + L.w / 2), Y(L.y)]);
    for (const [L, x, y] of all) hut(g, x, y, Math.max(7, (L.w * k * 0.8) | 0), C[L.k] || '#a9b0b4');
    const say = {
      church: 'Church',
      gems: 'Lou’s gems',
      petrol: 'Petrol',
      garage: 'Stav, mechanic',
      pub: 'Pub',
      hall: 'Hall',
      school: 'School',
      clinic: 'Clinic',
      store: 'Store',
      agent: 'Doug’s',
      dugout: 'Opal field',
    };
    for (const [L, x, y] of all) if (say[L.k]) label(g, say[L.k], x, y + 2, b);
    if (T.at === 'town' || T.at === 'room') {
      // who’s got news: a little speech bubble over the place they’re in, or over them
      for (const p of T.newsy()) {
        const L = p.room && T.LOTS.find((q) => q.k === p.room),
          x = Math.round(X(L ? L.x + L.w / 2 : p.x)) - 4,
          y = Math.round(Y(L ? L.y : p.y)) - (L ? 19 : 10);
        box(g, x - 1, y - 1, 11, 8, OUT);
        box(g, x, y, 9, 6, '#fffaf0');
        for (const i of [2, 4, 6]) box(g, x + i, y + 2, 1, 2, '#b4452f');
        box(g, x + 3, y + 7, 3, 1, OUT);
      }
      const n = T.next && T.next();
      if (n && T.at === 'town') flag(g, X(n.x), Y(n.y));
      const L = T.at === 'room' && T.LOTS.find((q) => q.k === T.room.k),
        p = L ? { x: L.x + L.w / 2, y: L.y } : T.me;
      you(g, X(p.x), Y(p.y));
    }
  }
  function road(g, b) {
    const k = Math.min(b.w / R.W, b.h / R.H),
      y0 = b.y + (b.h - R.H * k) / 2,
      X = (v) => b.x + (b.w - R.W * k) / 2 + v * k,
      Y = (v) => y0 + v * k,
      dot = (x, y, c, r = 1) => box(g, Math.round(X(x)) - (r >> 1), Math.round(Y(y)) - (r >> 1), r, r, c);
    for (let y = 0; y < R.H; y += 9) dot(R.creek(y), y, '#8fb8c0', 2);
    for (let j = -1; j <= 1; j += 0.05)
      for (let i = -1; i <= 1; i += 0.025) if (i * i + j * j < 1) dot(R.LAKE.x + i * R.LAKE.a, R.LAKE.y + j * R.LAKE.b, '#fbf4e0', 2);
    for (const t of [...R.tracks, ...(S.tip.gate ? [R.dotTrack] : [])]) for (let i = 0; i < t.length; i += 5) dot(...t[i], '#c9a070');
    for (const q of R.main) dot(...q, '#b0603c', 3);
    for (let i = 0; i < 60; i++) {
      const x = hash(i, 8) * R.W,
        y = hash(i, 9) * R.H;
      if (R.surface(x, y) === 'dirt') tree(g, X(x), Y(y), i % 3 ? 0 : 1);
    }
    for (const p of P.PLACES)
      if (S.seen['p_' + p.k]) {
        dot(p.x, p.y, OUT, 5);
        dot(p.x, p.y, '#f0cf4a', 3);
      } else {
        dot(p.x, p.y, '#c9a070', 3);
      }
    hut(g, X(120), Y(1150), 11, '#c9543c');
    hut(g, X(R.W - 160), Y(1050), 13, '#7f9a62');
    hut(g, X(R.W - 90), Y(1085), 9, '#c9a24c');
    label(g, 'Perseverance', X(120), Y(1190), b);
    label(g, 'Mullock', X(R.W - 120), Y(1120), b);
    const near = P.PLACES.filter((p) => S.seen['p_' + p.k]);
    for (const p of near) label(g, p.name.replace(/^The /, ''), X(p.x), Y(p.y) + 3, b, FAINT);
    if (T.at === 'drive' && T.road === R) you(g, X(R.x), Y(R.y));
    else you(g, X(T.at === 'town' || T.at === 'room' ? R.W - 120 : 120), Y(T.at === 'town' || T.at === 'room' ? 1050 : 1140));
  }
  M.draw = (g, vw, vh) => {
    const w = Math.min(440, vw - 14),
      h = Math.min(244, vh - 34),
      x = Math.round((vw - w) / 2),
      y = Math.round((vh - h) / 2) + 9;
    let tx = x + 8;
    M.tabs = sheets().map(([s], i) => {
      const on = i === M.tab,
        q = { x: tx, y: y - 19 + (on ? 0 : 2), w: ui.wide(s) + 16, h: 22 };
      ui.frame(g, q.x, q.y, q.w, q.h, 2);
      box(g, q.x + 2, q.y + 2, q.w - 4, q.h - 2, on ? '#f9e8c2' : '#e0bd84');
      ui.ink(g, s, q.x + 8, q.y + 6, on ? RED : INK, q);
      tx += q.w + 3;
      return q;
    });
    ui.wood(g, x, y, w, h);
    const b = { x: x + 7, y: y + 7, w: w - 14, h: h - 14 };
    paper(g, b.x, b.y, b.w, b.h);
    g.save();
    g.beginPath();
    g.rect(b.x, b.y, b.w, b.h);
    g.clip();
    sheets()[M.tab][1](g, b);
    g.restore();
  };
  return M;
};
