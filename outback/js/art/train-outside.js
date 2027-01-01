// Outback: the train from outside, standing at Longwater: crimson below, cream round the windows, gold lines, a long grey roof. A.trainCar(which) and A.train.engine, A.train.step.
P.parts.artCountry.trainOutside = (art) => {
  const { A } = art,
    { solid, INK, shades } = A,
    { hash } = P;

  const RED = shades('#3c1014', '#5a181a', '#7a2220', '#943028', '#b4483a', '#d87860'),
    CREAM = shades('#8a7450', '#a89068', '#c8b088', '#dcc8a0', '#ecdcb8', '#fff4d8'),
    ROOF = shades('#2a282e', '#3a383e', '#4c4a50', '#62606a', '#7e7c86', '#a4a2aa'),
    IRON = shades('#17151a', '#221f26', '#302c34', '#423e46', '#5a565e', '#8a868e'),
    BRASS = INK.gold;

  const wheels = (s, w, foot, at) => {
      s.box(3, foot - 13, w - 6, 5, '#221f26');
      for (const x of at) {
        for (let i = -13; i < 14; i++) for (let j = 0; j < 4; j++) s.lit(x + i, foot - 9 + j, IRON, j ? 0.3 : 0.7, 0);
        for (const q of [-8, 8]) s.wheel(x + q, foot, 5);
      }
      for (let i = w * 0.36; i < w * 0.62; i++) for (let j = 0; j < 6; j++) s.lit(i | 0, foot - 9 + j, IRON, j ? 0.26 : 0.66, 0.1);
    },
    // the side, from under the roof to the sill. y: its top
    side = (s, x, y, w, h) => {
      for (let j = 0; j < h; j++)
        for (let i = 0; i < w; i++) {
          const cream = j > 3 && j < h * 0.6,
            line = j === 3 || j === Math.floor(h * 0.6) || j === h - 4;
          s.lit(
            x + i,
            y + j,
            line ? BRASS : cream ? CREAM : RED,
            (line ? 0.66 : cream ? 0.62 : 0.56) -
              (i / w) * 0.1 -
              (j < 3 ? 0.2 : 0) -
              (j === h - 1 ? 0.3 : 0) +
              (i < 2 ? 0.2 : i > w - 3 ? -0.24 : 0) +
              (cream && i % 22 === 0 ? -0.2 : 0),
            0.08,
          );
        }
    },
    roof = (s, w, y, d) => {
      for (let j = 0; j < d; j++)
        for (let i = 1; i < w - 1; i++)
          s.lit(i, y + j, ROOF, 0.3 + Math.sin(((j + 1.5) / d) * 2.2) * 0.5 - (j > d - 3 ? 0.36 : 0) - (i % 34 === 0 ? 0.2 : 0) - (i / w) * 0.08, 0.2);
    };

  // where the windows go: from the rooms inside. [x, w] of each
  const panes = (k) => {
    const L = [];
    if (k === 2) for (const x of [30, 88, 146]) L.push([x, 16]);
    else if (k === 19) for (let x = 4; x < 130; x += 13) L.push([x, 11]);
    else if (k === 18.5) for (const x of [28, 48, 150, 166]) L.push([x, 10]);
    else if (k >= 4 && k <= 8) for (let i = 0; i < 7; i++) L.push([28 + i * 22, 14]);
    else if (k >= 16) for (const x of [30, 47, 70, 108, 125, 148]) L.push([x, x % 5 ? 13 : 13]);
    else for (let i = 0; i < 7; i++) L.push([30 + i * 21, 16]);
    return L;
  };

  const W = 202,
    H = 60,
    car = (k) =>
      solid(
        W,
        H,
        (s) => {
          s.clean = 1;
          s.deep = 20;
          const foot = H - 1;
          wheels(s, W, foot, [32, W - 34]);
          roof(s, W, 1, 15);
          side(s, 1, 16, W - 2, 32);
          for (let i = 1; i < W - 1; i++) (s.dim(i, 16, 0.5), s.dim(i, 17, 0.28));
          // what’s on the roof
          if (k === 9) for (const x of [34, 44]) s.drum(x, 8, 3, 4, IRON, { ry: 1.6, inside: INK.dark });
          else if (k === 2) for (const x of [40, 60, 160]) s.crate(x, 2, 14, 5, 3, IRON, { slats: 0 });
          else if (k !== 19) for (let x = 24; x < W - 20; x += 44) s.crate(x, 4, 9, 3, 2, ROOF, { slats: 0 });
          if (k === 19)
            for (let j = 2; j < 14; j++)
              for (let i = 4; i < 132; i++) s.lit(i, j, INK.glass, i % 14 < 2 ? 0.1 : 0.5 + ((i + j * 2) % 28 < 6 ? 0.3 : 0) - (j / 14) * 0.14, 0.1);
          // the windows, and their curtains
          for (const [x, w] of panes(k)) {
            s.box(x - 1, 21, w + 2, 13, '#8f4e34');
            for (let j = 0; j < 11; j++)
              for (let i = 0; i < w; i++) s.lit(x + i, 22 + j, INK.glass, 0.3 + ((i + j) % 12 < 3 ? 0.24 : 0) - (j < 2 ? 0.2 : 0), 0.1);
            if (k > 2 && k !== 19)
              for (const i of [0, w - 3]) for (let j = 0; j < 11; j++) s.lit(x + i + (j > 6 && i ? 1 : 0), 22 + j, A.TRAIN.OLIVE, i ? 0.3 : 0.6, 0);
            s.box(x - 1, 34, w + 2, 1, '#fff4d8');
            s.windows.push([x, 22, w, 11]);
          }
          // the door you get on by
          const x = A.trainDoor(k);
          s.box(x - 7, 19, 14, 30, '#3c1014');
          for (let j = 0; j < 28; j++) for (let i = -6; i < 6; i++) s.lit(x + i, 20 + j, RED, (i === -6 ? 0.8 : i === 5 ? 0.1 : 0.42) + (j === 0 ? 0.2 : 0), 0);
          for (let j = 0; j < 9; j++) for (let i = -3; i < 3; i++) s.lit(x + i, 23 + j, INK.gold, 0.92 - j * 0.03, 0);
          s.windows.push([x - 3, 23, 6, 9]);
          s.box(x + 3, 35, 1, 3, '#ecc058');
          for (const q of [-8, 7]) for (let j = 0; j < 12; j++) s.lit(x + q, 26 + j, BRASS, q < 0 ? 0.9 : 0.5, 0);
          // its board
          s.box(W / 2 - 24, 39, 48, 4, '#ecc058');
          s.box(W / 2 - 23, 40, 46, 2, '#5a181a');
          for (let i = 0; i < 40; i += 2) if (hash(i, k) > 0.3) s.box(W / 2 - 20 + i, 40, 1, 2, '#ecdcb8');
        },
        200 + k * 2,
      ),
    engine = () =>
      solid(
        214,
        H,
        (s) => {
          s.clean = 1;
          s.deep = 20;
          wheels(s, 206, H - 1, [30, 100, 170]);
          roof(s, 182, 1, 15);
          // the nose slopes away at the front
          for (let i = 0; i < 30; i++)
            for (let j = 0; j < 40 - Math.max(0, 14 - i) * 0; j++)
              if (8 + (i * i) / 34 + j < 49)
                s.lit(180 + i, Math.round(8 + (i * i) / 34 + j), j < 6 ? ROOF : RED, j < 6 ? 0.7 - i * 0.012 : 0.52 - i * 0.012, 0.1);
          side(s, 1, 16, 182, 32);
          for (let i = 180; i < 211; i++) for (const [y, c] of [[45, BRASS]]) if (8 + (i - 180) ** 2 / 34 < y) s.lit(i, y, c, 0.6, 0);
          for (let i = 1; i < 182; i++) (s.dim(i, 16, 0.5), s.dim(i, 17, 0.28));
          for (const x of [24, 62, 100]) {
            s.box(x, 21, 26, 14, '#5a181a');
            for (let j = 0; j < 12; j += 1) for (let i = 1; i < 25; i++) s.lit(x + i, 22 + j, IRON, j % 3 ? 0.2 : 0.7, 0);
          }
          for (const x of [30, 66, 102]) s.drum(x, 9, 9, 3, IRON, { ry: 4, inside: INK.dark });
          // the driver’s window and door
          s.box(152, 20, 11, 28, '#3c1014');
          for (let j = 0; j < 26; j++) for (let i = 0; i < 9; i++) s.lit(153 + i, 21 + j, RED, i ? 0.44 : 0.8, 0);
          for (const [x, a] of [
            [154, 7],
            [168, 16],
          ]) {
            for (let j = 0; j < 11; j++) for (let i = 0; i < a; i++) s.lit(x + i, 22 + j, INK.glass, 0.34 + ((i + j) % 9 < 3 ? 0.26 : 0), 0);
            s.windows.push([x, 22, a, 11]);
          }
          s.ball(206, 36, 3, 4, INK.gold, 0);
          s.box(206, 35, 3, 2, '#fffdf0');
          s.crate(204, 46, 8, 2, 5, IRON, { slats: 0 });
        },
        199,
      ),
    // a strip of carpet and a little step, on the platform by a door
    step = () =>
      solid(26, 12, (s) => {
        s.bare = 1;
        for (let j = 0; j < 12; j++) for (let i = 0; i < 26; i++) s.lit(i, j, RED, i < 2 || i > 23 ? 0.85 : 0.5 + (hash(i, j) - 0.5) * 0.1, 0.1);
        for (const i of [2, 23]) s.box(i, 0, 1, 12, '#ecc058');
        s.crate(7, 5, 12, 4, 3, INK.gold, { slats: 0 });
      });

  // how far along the picture of a car its door is
  A.trainDoor = (k) => P.LONGWATER.train.doors[k === 19 ? 1 : 0];
  A.train = P.whenAsked({ engine, step });
  const cars = {};
  A.trainCar = (k) => (cars[k] ||= car(k));
};
