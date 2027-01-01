// Outback: the shed, the workshop, the noticeboard and the big emu, to the rule in solid.js. And boxes, iron and planks, for the older pictures.
P.parts.artMore.stationBuildings = (art) => {
  const { A, camel, can, cow, easel, emu, emuAt, INK, legs, pups, rnd, roo, shorn, shornDark, solid } = art;

  const box = (g, x, y, w, h, c) => {
    g.fillStyle = c;
    g.fillRect(x, y, w, h);
  };

  const iron = (g, x, y, w, h, P2, rust = 0.05) => {
      for (let i = 0; i < w; i++) {
        box(g, x + i, y, 1, h, P2[i % 4 === 0 ? 0 : i % 4 === 3 ? 2 : 1]);
        for (let j = 0; j < h; j++) if (rnd() < rust * (j / h + 0.2)) box(g, x + i, y + j, 1, (1 + rnd() * 3) | 0, '#a8623f');
      }
      for (let j = 9; j < h; j += 11) {
        g.globalAlpha = 0.28;
        box(g, x, y + j, w, 1, '#3a2a30');
        g.globalAlpha = 1;
      }
    },
    GAL = ['#dcdbd2', '#bcbcb8', '#92939a'],
    RED = ['#c8664a', '#a94d38', '#83392e'],
    planks = (g, x, y, w, h, P2) => {
      for (let j = 0; j < h; j++) box(g, x, y + j, w, 1, P2[j % 5 === 4 ? 2 : j % 5 === 0 ? 0 : 1]);
      for (let i = 0; i < (w * h) / 40; i++) box(g, (x + rnd() * (w - 3)) | 0, (y + rnd() * h) | 0, 3, 1, P2[2]);
    },
    GREY = ['#b7a596', '#9f8d80', '#7d6c64'],
    CRM = ['#fbeccb', '#eed9b2', '#cdb088'],
    OUT = '#3f2824';

  const ute = (() => {
    const [c, g] = can(50, 27);
    const B = ['#f2e6c8', '#d9c69f', '#a98f6c'];
    box(g, 14, 1, 17, 11, OUT);
    box(g, 15, 2, 15, 10, B[0]);
    box(g, 17, 4, 11, 6, '#6d9aa6');
    box(g, 17, 4, 5, 2, '#b7dbd2');
    box(g, 0, 10, 50, 11, OUT);
    box(g, 1, 11, 13, 9, B[1]);
    box(g, 1, 11, 13, 2, B[0]);
    box(g, 14, 11, 16, 9, B[0]);
    box(g, 14, 18, 16, 2, B[2]);
    box(g, 30, 9, 20, 12, OUT);
    box(g, 31, 10, 18, 10, '#8a6a52');
    for (let x = 33; x < 49; x += 4) box(g, x, 10, 1, 10, '#6b4d3c');
    box(g, 1, 14, 2, 3, '#ffe9a8');
    box(g, 25, 14, 3, 1, OUT);
    for (const x of [6, 36]) {
      box(g, x, 17, 9, 9, OUT);
      box(g, x + 2, 19, 5, 5, '#8d8c8f');
      box(g, x + 3, 20, 3, 3, '#d3d3cc');
    }
    return c;
  })();

  // the shearing shed: iron roof with a raised vent along the ridge, three bays you can see into, up on stumps, a ramp for the sheep and a landing for the bales
  const shed = solid(
    172,
    126,
    (s) => {
      s.deep = 46;
      const R = { ink: INK.gal, rust: 0.09, trim: INK.grey };
      s.roof(6, 72, 160, 50, R);
      // the vent
      s.wall(52, 22, 68, 11, INK.dark, { kind: 'iron', shade: 3, dust: 0 });
      for (let x = 56; x < 118; x += 6) s.box(x, 25, 1, 8, '#6d5358');
      s.shadow(54, 33, 72, 5, 0.38);
      s.roof(48, 22, 76, 15, R);
      s.wall(9, 74, 154, 36, INK.grey, { shade: 9 });
      s.footing(9, 110, 154, 'stump', 9);
      for (const x of [29, 71, 113]) s.bay(x, 111, 30, 28, { frame: INK.wood, bars: x === 71 ? 0 : 2 });
      // a window, a lamp, the bale hook and a stencil or two
      s.win(12, 88, 13, 11, { frame: INK.cream, across: 1 });
      s.box(63, 92, 5, 7, '#e5b45a');
      s.box(63, 92, 5, 1, '#fff2ba');
      s.box(64, 100, 3, 1, '#4f4440');
      for (let k = 0; k < 3; k++) s.box(148, 90 + k * 4, 9 - k * 2, 2, '#6c5e56');
      // the ramp, boards across it, and its rails
      for (let j = 0; j < 14; j++)
        for (let i = -((j / 4) | 0); i < 26 + ((j / 4) | 0); i++)
          s.lit(73 + i, 111 + j, INK.wood, j % 4 === 3 ? 0.3 : 0.8 - (j / 14) * 0.2 - (i > 23 ? 0.2 : 0), 0.15);
      for (const x of [70, 98]) {
        for (let j = 0; j < 12; j++) for (const h of [0, 5]) s.lit(x + (x > 80 ? (j / 4) | 0 : -((j / 4) | 0)), 101 + j + h, INK.wood, h ? 0.5 : 0.92, 0);
        s.post(x + (x > 80 ? 2 : -3), 108, 125, INK.wood);
      }
      // the landing the bales come out on
      s.deck(136, 109, 34, 7, 6, INK.wood);
      s.steps(142, 118, 14, 2, INK.wood);
      s.tuft(14, 119, 7);
      s.tuft(44, 119, 6);
    },
    51,
  );

  // the workshop: a red gable to the yard, a lean-to with the bench under it
  const work = solid(
    82,
    100,
    (s) => {
      s.deep = 40;
      s.gable(2, 55, 60, 21, 32, { rust: 0.06, wall: (rake) => s.wall(6, 32, 52, 26, INK.cream, { rake, shade: 0, dust: 0 }) });
      s.wall(6, 57, 52, 34, INK.cream, { shade: 0 });
      s.footing(6, 91, 52, 'brick');
      s.box(26, 45, 12, 8, '#fff6dc');
      s.box(27, 46, 10, 6, '#35242a');
      for (let j = 47; j < 52; j += 2) s.box(27, j, 10, 1, '#87776c');
      s.door(11, 94, 20, INK.wood, { h: 31, step: 0, two: 1 });
      s.win(37, 66, 16, 13, { across: 1, frame: INK.white });
      // the lean-to
      s.wall(58, 66, 18, 25, INK.dark, { shade: 6, dust: 0 });
      s.lean(55, 54, 26, 12, { ink: INK.gal, flare: 1, rust: 0.1, trim: INK.grey });
      s.crate(58, 81, 19, 4, 8, INK.wood, { slats: 0 });
      s.drum(63, 81, 3, 6, INK.paint);
      s.box(69, 79, 6, 3, '#777a80');
      s.box(69, 79, 6, 1, '#d6d5cb');
      s.post(76, 69, 97, INK.wood);
      s.drum(46, 98, 5, 10, INK.gal, { ribs: 4, inside: INK.glass });
      s.tyre(66, 98, 7);
      s.tuft(3, 98, 5);
    },
    52,
  );

  // the noticeboard, with a little roof of its own
  const board = solid(
    32,
    36,
    (s) => {
      s.post(4, 20, 35, INK.wood);
      s.post(25, 20, 35, INK.wood);
      for (let j = 0; j < 17; j++)
        for (let i = 0; i < 26; i++) s.lit(3 + i, 9 + j, INK.wood, j === 0 || i === 0 ? 0.16 : j === 16 ? 0.2 : i > 23 ? 0.2 : 0.42, 0.2);
      for (const [x, y, w, h] of [
        [6, 13, 9, 11],
        [18, 14, 8, 7],
      ]) {
        s.box(x + 1, y + 1, w, h, '#43291f');
        s.box(x, y, w, h, x < 9 ? '#f7ecd0' : '#e8d3a6');
        s.box(x, y, w, 1, '#fff9e6');
        s.box(x + (w >> 1), y, 1, 1, '#b4452f');
        for (let k = 3; k < h - 1; k += 2) s.box(x + 1, y + k, w - 3, 1, '#a07f6a');
      }
      s.shadow(4, 9, 24, 3, 0.45);
      s.lean(0, 1, 32, 6, { flare: 3 });
    },
    53,
  );

  // the big emu, on its stand
  const bigEmu = (() => {
    const e = emuAt(1, 0, 3)[0],
      base = solid(
        92,
        36,
        (s) => {
          s.crate(3, 0, 86, 14, 21, INK.stone, { slats: 0 });
          s.crate(12, 2, 68, 9, 3, INK.cream, { slats: 0 });
          for (let i = 0; i < 50; i++)
            for (let j = 0; j < 10; j++) s.lit(21 + i, 20 + j, INK.gold, j === 0 || i === 0 ? 0.95 : j === 9 || i === 49 ? 0.1 : 0.55, 0.1);
          for (const [x, w] of [
            [26, 11],
            [41, 9],
            [54, 12],
          ])
            s.box(x, 24, w, 2, '#7a5220');
        },
        54,
      ),
      [c, g] = can(92, 116);
    g.drawImage(base, 0, 80);
    // its feet’s shadow on the stand
    g.fillStyle = 'rgba(70,34,36,.4)';
    g.fillRect(36, 86, 34, 4);
    g.drawImage(e, 10, 0);
    c.deep = 14;
    return c;
  })();

  return Object.assign(A, {
    solid,
    INK,
    shades: art.shades,
    easel,
    legs,
    box,
    iron,
    planks,
    GAL,
    RED,
    GREY,
    CRM,
    OUT,
    cow,
    emu,
    camel,
    roo,
    pups,
    shorn,
    shornDark,
    shed,
    work,
    ute,
    board,
    bigEmu,
  });
};
