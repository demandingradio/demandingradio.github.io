// Outback: the windmill, the tank, the trough, the galahs, and tufts of feed.
P.parts.art.windmillGalahs = (art) => {
  const { BB, BF, BS, can, dog, dogIn, draw, gum, HATF, HATS, LF, log, LS, mulga, R, rnd, salt, shade, sheep, sheepIn, you, YP } = art;

  // ---------- windmill, tank, trough ----------
  const mill = Array.from({ length: 12 }, (_, f) => {
    const [c, g] = can(64, 104),
      IR = '#8d9198',
      DK = '#54555f',
      LT = '#d3d6d2',
      px = (x, y, q) => shade(g, x, y, q),
      ln = (a, b, x, y, q) => {
        const n = Math.max(Math.abs(x - a), Math.abs(y - b));
        for (let i = 0; i <= n; i++) px(Math.round(a + ((x - a) * i) / n), Math.round(b + ((y - b) * i) / n), q);
      };
    ln(33, 26, 44, 100, DK);
    ln(31, 26, 20, 100, IR);
    ln(30, 26, 25, 93, DK);
    ln(34, 26, 39, 93, IR);
    for (let i = 0; i < 5; i++) {
      const y0 = 38 + i * 13,
        w0 = 2 + (y0 - 26) * 0.15,
        w1 = 2 + (y0 - 13) * 0.15;
      ln(32 - w1, y0 + 13, 32 + w1, y0 + 13, IR);
      ln(32 - w0, y0, 32 + w1, y0 + 13, DK);
      ln(32 + w0, y0, 32 - w1, y0 + 13, DK);
    }
    ln(32, 25, 52, 22, DK);
    for (let i = 0; i < 11; i++)
      ln(49 + i, 17 - (i > 6 ? 0 : 0) + (i < 3 ? 3 - i : 0), 49 + i, 27 - (i < 3 ? 3 - i : 0), i === 0 || i === 10 ? DK : i % 4 === 2 ? '#a8553d' : LT);
    const B = 16;
    for (let i = 0; i < B; i++) {
      const a = ((i + f / 12) / B) * 6.2832;
      for (let r = 7; r < 22; r++)
        for (let q = -0.13; q <= 0.13; q += 0.065) {
          const k = a + q * (r / 22) * 1.15;
          px(28 + Math.cos(k) * r * 0.82, 23 + Math.sin(k) * r, q < -0.05 ? LT : q > 0.08 ? DK : IR);
        }
    }
    for (let a = 0; a < 6.3; a += 0.05) {
      px(28 + Math.cos(a) * 12 * 0.82, 23 + Math.sin(a) * 12, DK);
    }
    for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) if (Math.hypot(x, y) < 2.6) px(28 + x, 23 + y, x + y < 0 ? '#e9e4d6' : DK);
    return c;
  });

  const tank = (() => {
    const [c, g] = can(56, 44);
    for (let y = 0; y < 44; y++)
      for (let x = 0; x < 56; x++) {
        const u = (x - 27.5) / 27,
          e = Math.sqrt(Math.max(0, 1 - u * u)),
          t = 10 - e * 9,
          b = 33 + e * 9.5;
        if (Math.abs(u) > 1 || y < t || y > b) continue;
        const m = 10 + e * 9;
        let q;
        if (y < m) {
          const w = Math.hypot(u, (y - 10) / 9);
          q = w > 0.93 ? '#e3e2d6' : y < 10 - e * 5 ? '#4f7f8b' : w < 0.5 && (x + y) % 9 === 0 ? '#a9d0cb' : '#6da3a6';
        } else {
          const rib = (y - ((e * 9) | 0)) % 4,
            L = u < -0.55 ? 1 : u < 0.1 ? 0 : u < 0.62 ? 1 : 2;
          q = [
            ['#d9d8cf', '#bdbdb8', '#8c8d92'],
            ['#bdbdb8', '#a2a3a4', '#73747c'],
            ['#c9c8c1', '#b0b0ae', '#808188'],
          ][rib === 0 ? 0 : rib === 2 ? 1 : 2][L];
          if (rnd() < 0.035 && y > m + 12) q = '#a8674a';
        }
        if (y > b - 1) q = '#54555f';
        shade(g, x, y, q);
      }
    return c;
  })();

  const trough = draw(
    R(`
    .oooooooooooooooooooooooooooooooooooo.
    oGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGo
    oGaaaaaaaaAAaaaaaaaaaaaaAAAaaaaaaaaaGo
    oGaaaAAaaaaaaaaaaaaaaaaaaaaaaaaaaaaaGo
    oGbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbGo
    oGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGo
    ogggggggggggggggggggggggggggggggggggo.
    ogggkggggggggggkkggggggggggggkggggggo.
    oggggggggggggggggggggggggggggggggggo..
    .ooooooooooooooooooooooooooooooooooo..`),
    { o: '#5b4740', G: '#d8ccb8', g: '#aa9a88', k: '#8d7c6e', a: '#6da3a6', A: '#b7dbd2', b: '#4f7f8b' },
  );

  // ---------- galahs ----------
  const GP = { p: '#e58c96', P: '#c96a7c', g: '#a9adb8', G: '#7e828f', w: '#f4d9d3', e: '#2a1c22', k: '#e9dfc6', o: '#5a3c48' };

  const galah = {
    peck: [0, 1].map((f) =>
      draw(
        R(`
    ..........
    ..gggg....
    .gGGGgp...
    gGGGGppww.
    GGggpppppw
    .G..ppppek
    ....k..pk.`),
        GP,
        f,
      ),
    ),
    stand: [0, 1].map((f) =>
      draw(
        R(`
    .....www..
    ....wppep.
    ....pppPkk
    ...gpppPk.
    ..gGgppP..
    .gGGgpp...
    gG..k.k...`),
        GP,
        f,
      ),
    ),
    fly: [
      R(`
    g.........g.
    gGg.....gGg.
    .gGGgwwgGg..
    ..gGgpppek..
    ....gppPk...
    ..gG........`),
      R(`
    .....ww.....
    ..gggppepk..
    .gGGgppPkk..
    gGGggpP.....
    .GG..gGG....
    ......G.....`),
    ].map((r) => [draw(r, GP), draw(r, GP, 1)]),
  };

  // ---------- tufts of feed, in three sizes, from straw to green ----------
  const TU = [
    [
      R(`
    .a.
    a.b`),
      R(`
    a..
    .ba`),
      R(`
    ..a
    ab.`),
    ],
    [
      R(`
    a..a.
    .a.b.
    .bab.
    ..bc.`),
      R(`
    ..a.a
    a.b.a
    .bab.
    .cbc.`),
      R(`
    .a..a
    .b.a.
    a.bb.
    .bcb.`),
    ],
    [
      R(`
    a..a..a
    .a.a.a.
    .b.b.b.
    a.bab.a
    .bbcbb.
    ..bcb..`),
      R(`
    ..a.a..
    a.a.b.a
    .b.ab.b
    .abb.b.
    ..bcbb.
    ..ccb..`),
      R(`
    .a...a.
    a.a.a.a
    .b.ab.b
    .bab.b.
    ..bbcb.
    ..bcb..`),
    ],
  ];

  const STRAW = [
    { a: '#e2c07a', b: '#c0965a', c: '#8f6239' },
    { a: '#d8c27a', b: '#a99c5c', c: '#76693f' },
    { a: '#c3c480', b: '#8f9c5e', c: '#5f6c42' },
  ];

  const tuft = STRAW.map((p) => TU.map((z) => z.map((r) => draw(r, p))));

  const A = {
    parts: { HATF, HATS, BF, BB, BS, LF, LS, YP },
    can,
    draw,
    R,
    rnd,
    shade,
    sheep,
    sheepIn,
    dog,
    dogIn,
    you,
    mulga,
    gum,
    salt,
    log,
    mill,
    tank,
    trough,
    galah,
    tuft,
  };

  Object.assign(art, { A });
};
