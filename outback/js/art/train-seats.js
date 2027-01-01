// Outback: things to sit and lie on in the train, each made to fit its place: A.trainThing(what, w along, d deep, which way it faces). Boxes with a depth and a height (B), so the top and the front come out right.
P.parts.artCountry.trainSeats = (art) => {
  const { A } = art,
    { solid, INK, shades } = A,
    { hash } = P;

  const C = {
    HOG: shades('#2c1517', '#452120', '#602f26', '#7c412d', '#96563a', '#bc8258'),
    LEATHER: shades('#300f14', '#4a171c', '#662226', '#822f2e', '#9c443a', '#c47660'),
    OLIVE: shades('#262b1c', '#3a4026', '#4f5732', '#687040', '#838b54', '#b0b47c'),
    PLUM: shades('#33202f', '#4a2f44', '#64405a', '#805674', '#a07894', '#c8a4bc'),
    LINEN: shades('#b0a089', '#cdbea4', '#e4d8c0', '#f4ecd8', '#fffaf0', '#ffffff'),
    STEEL: shades('#4a5560', '#6b7880', '#8d9a9e', '#aab6b8', '#c8d2d2', '#eef4f2'),
    WHITE: shades('#9aa6ac', '#b8c4c8', '#d2dcde', '#e6eef0', '#f6fafa', '#ffffff'),
    INKY: shades('#15131a', '#201d26', '#2e2a36', '#423e4c', '#625e70', '#a09cb0'),
    FELT: shades('#1f4030', '#2a563e', '#366c4c', '#46845c', '#62a074', '#90c49c'),
    CEDAR: shades('#6a3c26', '#8c5434', '#b07046', '#cc8c5a', '#e2aa76', '#f6cc9c'),
    TILE: shades('#4c7478', '#66908f', '#84acaa', '#a4c6c2', '#c4ded8', '#e8f6f0'),
  };

  // a picture w along and d deep on the floor, with room for things up to `up` high. B(x, y, z, w, d, h, ink) is a box x along, y in from the back, z off the floor
  const thing = (w, d, up, f, seed = w * 3 + d) =>
    solid(
      w + 4,
      d + up + 1,
      (s) => {
        s.clean = 1;
        const Y = (y, z) => up + 1 + y - z;
        s.Y = Y;
        s.B = (x, y, z, a, b, h, ink, o) =>
          s.crate(Math.round(x + 2), Math.round(Y(y, z + h)), Math.round(a), Math.max(1, Math.round(b)), Math.round(h), ink, { slats: 0, ...o });
        // a mark on the top of something z high
        s.T = (x, y, z, a, b, c) => s.box(x + 2, Y(y, z), a, b, c);
        s.R = (x, y, z, r, h, ink, o) => s.drum(x + 2, Y(y, z), r, h, ink, o);
        s.legs = (x, y, a, b, z, ink = C.HOG, n = 2) => {
          for (const j of [y + 1, y + b - 1])
            for (const i of [x, x + a - n])
              for (let k = 0; k < z; k++)
                for (let q = 0; q < n; q++) s.lit(Math.round(i + 2 + q), Math.round(Y(j, k + 1)), ink, 0.8 - q * 0.5 - (j < y + b - 1 ? 0.2 : 0), 0);
        };
        f(s);
      },
      seed,
    );

  // anything with a seat and a back. The back’s on the far side of whichever way you face
  const seat = (w, d, f, { ink = C.LEATHER, z = 7, back = 10, t = 3, arm = 0, wood = C.HOG, solidFoot = 0 } = {}) =>
    thing(w, d, z + back + 1, (s) => {
      if (solidFoot) s.B(0, 0, 0, w, d, z - 3, wood);
      else s.legs(1, 0, w - 2, d, z - 2, wood);
      const A1 = () => arm && (f === 'D' || f === 'U' ? [0, w - t].forEach((x) => s.B(x, 1, 2, t, d - 1, z + 1, ink)) : s.B(1, 0, 2, w - 2, t, z + 1, ink)),
        A2 = () => arm && f !== 'D' && f !== 'U' && s.B(1, d - t, 2, w - 2, t, z + 1, ink),
        cushion = () => {
          s.B(0, 0, z - 3, w, d, 3, ink);
          // buttons and seams on the top
          const across = f === 'D' || f === 'U' ? w : d;
          if (across > 30)
            for (let i = 1; i < Math.round(across / 21); i++)
              f === 'D' || f === 'U'
                ? s.box(2 + Math.round((i * w) / Math.round(w / 21)), s.Y(2, z), 1, d - 3, '#4a1a1e')
                : s.box(4, s.Y(Math.round((i * d) / Math.round(d / 21)), z), w - 5, 1, '#4a1a1e');
        };
      if (f === 'D') {
        s.B(0, 0, z - 2, w, t, back + 2, ink);
        cushion2(s, 0, t, w, d - t);
        A1();
      } else if (f === 'U') {
        cushion();
        A1();
        s.B(0, d - t, 2, w, t, z + back - 2, ink);
        for (let i = 4; i < w - 3; i += 6) for (const k of [5, 9]) if (back > 8) s.dim(i + 2, s.Y(d, z + back - k), 0.4);
      } else {
        const x = f === 'L' ? w - t : 0;
        A1();
        cushion();
        s.B(x, 0, z - 2, t, d, back + 2, ink);
        A2();
      }
      function cushion2(q, x, y, a, b) {
        q.B(x, y, z - 3, a, b, 3, ink);
        for (let i = 0; i < a; i++) q.dim(x + 2 + i, q.Y(y, z), 0.3);
        if (a > 30)
          for (let i = 1; i < Math.round(a / 21); i++) q.box(2 + Math.round((i * a) / Math.round(a / 21)), q.Y(0, z + back - 2), 1, d + back - 4, '#4a1a1e');
      }
    });

  // a mattress with its covers on, seen from above, the pillow at the back. z: how high
  const covers = (s, x, y, z, w, d, ink, { fold = 0.24, pillow = 1 } = {}) => {
    s.B(x, y, z - 3, w, d, 3, C.LINEN);
    const y0 = Math.round(d * fold);
    for (let j = y0; j < d; j++)
      for (let i = 0; i < w; i++)
        s.lit(x + 2 + i, s.Y(y + j, z), ink, 0.62 + (i < 2 ? 0.2 : i > w - 4 ? -0.24 : 0) + (j === y0 ? 0.25 : 0) - ((i + j * 2) % 13 === 0 ? 0.12 : 0), 0.15);
    for (let i = 0; i < w; i++) for (let k = 0; k < 3; k++) s.lit(x + 2 + i, s.Y(y + d, z - k), ink, 0.4 - k * 0.08, 0);
    for (let i = 0; i < w; i++) s.dim(x + 2 + i, s.Y(y + y0 - 1, z), 0.2);
    if (pillow)
      for (let n = 0; n < (w > 34 ? 2 : 1); n++) {
        const a = w > 34 ? w / 2 : w;
        s.ball(Math.round(x + 2 + a * (n + 0.5)), s.Y(y + Math.round(y0 / 2), z + 1), a / 2 - 3, Math.max(2.4, y0 / 2 - 1), C.LINEN, 0.1);
      }
  };

  const T = {
    chair: (w, d, f, car) => seat(w, d, f, car === 12 || car === 13 ? { ink: C.OLIVE, back: 9, t: 2 } : { back: 9, t: 2 }),
    typistChair: (w, d) => seat(w, d, 'U', { ink: C.INKY, back: 7, t: 2, wood: C.STEEL }),
    armchair: (w, d, f, car) => seat(w, d, f, { arm: 1, back: 9, z: 7, solidFoot: 1, ink: car === 13 || car === 11 ? C.OLIVE : C.LEATHER }),
    sofa: (w, d, f) => seat(w, d, f, { back: 9, t: 4, arm: 1, solidFoot: 1 }),
    bench: (w, d, f, car) => seat(w, d, f, { back: f === 'L' ? 0 : car === 14 ? 0 : 8, t: 2, ink: car === 3 || car === 14 ? C.HOG : C.LEATHER, solidFoot: 1 }),
    stool: (w, d) =>
      thing(w, d, 13, (s) => {
        s.R(w / 2, d - 1, 0, 3, 1, INK.gold, { ry: 1.4 });
        s.bar(w / 2 + 2, s.Y(d - 2, 9), w / 2 + 2, s.Y(d - 2, 0), 2, INK.gold);
        s.R(w / 2, d - 1, 8, w / 2 - 0.5, 3, C.LEATHER, { ry: 2.6 });
      }),
    picture: (w, d, f) => seat(w, d, f, { ink: C.PLUM, arm: 1, back: 10, t: 3, solidFoot: 1 }),
    deckLounger: (w, d) =>
      thing(w, d, 14, (s) => {
        s.legs(1, 0, w - 2, d, 4);
        s.B(0, 0, 4, w - 14, d, 3, C.OLIVE);
        // its back slopes up at the right-hand end
        for (let i = 0; i < 14; i++) s.B(w - 14 + i, 0, 4 + i * 0.5, 1, d, 3, C.OLIVE);
        s.B(w - 6, 2, 10, 5, d - 4, 2, C.LINEN);
        for (let i = 6; i < w - 15; i += 9) s.T(i, 0, 7, 1, d, '#454c2e');
      }),
    lounger: (w, d) =>
      thing(w, d, 10, (s) => {
        s.legs(0, 0, w, d, 4, C.CEDAR);
        s.B(0, 0, 4, w, d, 2, C.CEDAR);
        s.B(1, 1, 6, w - 2, d - 2, 2, C.LINEN);
        s.B(2, d - 9, 7, w - 4, 7, 2, C.TILE);
        for (let j = 8; j < d - 10; j += 7) s.T(1, j, 8, w - 2, 1, '#cdbea4');
      }),
    bunk: (w, d, f, car) =>
      thing(w, d, 31, (s) => {
        for (const x of [0, w - 2]) s.B(x, 0, 0, 2, 2, 28, C.HOG);
        s.B(0, 0, 0, w, d, 5, C.HOG);
        covers(s, 1, 1, 8, w - 2, d - 2, C.PLUM);
        // under the top one it’s dark
        for (let i = 0; i < w; i++) for (let j = 0; j < 14; j++) s.dim(i + 2, s.Y(d, 8) - j, 0.4);
        s.B(0, 0, 21, w, d, 3, C.HOG);
        covers(s, 1, 1, 26, w - 2, d - 2, C.OLIVE);
        for (const x of [0, w - 2]) s.B(x, d - 2, 0, 2, 2, 29, C.HOG);
        for (const z of [11, 16]) s.B(w - 9, d - 1, z, 8, 1, 1, INK.gold);
      }),
    // a bed: a big one in the suites, or the sofa in a sleeper let down for the night
    bed: (w, d, f, car) =>
      thing(w, d, w > 30 ? 20 : 12, (s) => {
        if (w > 30) s.B(0, 0, 0, w, 2, 18, C.HOG);
        s.B(0, 1, 0, w, d - 1, 5, C.HOG);
        covers(s, 1, 2, 9, w - 2, d - 3, w > 30 ? C.LEATHER : C.OLIVE);
      }),
    massage: (w, d) =>
      thing(w, d, 13, (s) => {
        s.legs(2, 1, w - 4, d - 2, 7, C.CEDAR);
        s.B(0, 0, 7, w, d, 4, C.LINEN);
        s.B(12, 0, 8, w - 24, d, 4, C.TILE);
        s.R(w - 6, d / 2 + 3, 10, 4, 2, C.LINEN, { ry: 4, inside: C.TILE });
      }),
    weightBench: (w, d) =>
      thing(w, d, 20, (s) => {
        s.legs(8, 1, w - 16, d - 2, 5, C.STEEL);
        s.B(6, 2, 5, w - 12, d - 4, 3, C.LEATHER);
        for (const y of [1, d - 2]) s.bar(8, s.Y(y, 15), 8, s.Y(y, 0), 2, C.STEEL);
        s.bar(7, s.Y(0, 17), 7, s.Y(d, 15), 2, C.STEEL);
        for (const y of [1, d - 1]) s.ball(8, s.Y(y, 16), 3, 5, C.INKY, 0);
      }),
    sauna: (w, d, f) =>
      f
        ? thing(w, d, 18, (s) => {
            s.B(0, 0, 0, w, d, 5, C.CEDAR);
            s.B(0, 0, 5, w, Math.round(d * 0.5), 7, C.CEDAR);
            for (const [y, z, n] of [
              [0, 12, Math.round(d * 0.5)],
              [Math.round(d * 0.5), 5, Math.round(d * 0.5)],
            ])
              for (let j = 3; j < n; j += 4) s.T(0, y + j, z, w, 1, '#8c5434');
            s.R(w - 9, d - 5, 5, 4, 5, C.CEDAR, { inside: C.TILE, hoops: [1, 4] });
          })
        : thing(w, d, 20, (s) => {
            s.B(0, 0, 0, w, d, 12, C.INKY);
            s.B(3, d - 1, 3, w - 6, 1, 4, INK.paint);
            for (let i = 0; i < 9; i++) s.ball(4 + (i % 4) * 3 + (i > 7 ? 2 : 0), s.Y(3 + (i >> 2) * 4, 13), 2.4, 2, INK.gal, 0.1);
          }),
    steam: (w, d) =>
      thing(w, d, 10, (s) => {
        s.B(0, 0, 0, w, d, 7, C.TILE);
        for (let i = 6; i < w; i += 7) s.box(i + 2, s.Y(0, 7), 1, d + 7, '#84acaa');
        s.box(2, s.Y(d, 4), w, 1, '#66908f');
      }),
    rower: (w, d) =>
      thing(w, d, 12, (s) => {
        s.B(0, 3, 2, w, 3, 2, C.STEEL);
        s.B(12, 1, 4, 9, d - 2, 2, C.INKY);
        s.ball(w - 6, s.Y(d - 2, 6), 6, 6, C.STEEL, 0);
        s.ball(w - 6, s.Y(d - 2, 6), 3, 3, C.INKY, 0);
        s.bar(30, s.Y(4, 6), w - 8, s.Y(4, 7), 1, C.STEEL);
        s.bar(31, s.Y(0, 7), 31, s.Y(7, 7), 2, C.CEDAR);
      }),
    bike: (w, d) =>
      thing(w, d, 18, (s) => {
        s.B(1, 2, 0, w - 2, 2, 2, C.STEEL);
        s.B(1, d - 3, 0, w - 2, 2, 2, C.STEEL);
        s.bar(w / 2 + 2, s.Y(3, 2), w / 2 + 2, s.Y(d - 3, 2), 3, C.INKY);
        s.bar(w / 2 + 2, s.Y(4, 17), w / 2 + 2, s.Y(4, 2), 2, C.STEEL);
        s.B(1, 3, 15, w - 2, 2, 2, C.INKY);
        s.ball(w / 2 + 2, s.Y(9, 5), 4, 6, C.STEEL, 0);
        s.bar(w / 2 + 2, s.Y(d - 6, 10), w / 2 + 2, s.Y(d - 6, 2), 2, C.STEEL);
        s.ball(w / 2 + 2, s.Y(d - 7, 11), 4, 3, C.LEATHER, 0);
      }),
    treadmill: (w, d) =>
      thing(w, d, 20, (s) => {
        s.B(0, 0, 0, w, d, 3, C.STEEL);
        for (let j = 3; j < d - 3; j++) for (let i = 2; i < w - 8; i++) s.lit(i + 2, s.Y(j, 3), C.INKY, i % 6 ? 0.36 : 0.56, 0.1);
        for (const y of [1, d - 2]) s.bar(w - 3, s.Y(y, 16), w - 3, s.Y(y, 3), 2, C.STEEL);
        s.B(w - 8, 0, 14, 5, d, 3, C.INKY);
        s.T(w - 6, 6, 17, 2, 6, '#8fd0a0');
      }),
    mat: (w, d) =>
      solid(w, d, (s) => {
        s.bare = 1;
        for (let j = 0; j < d; j++) for (let i = 0; i < w; i++) s.lit(i, j, C.TILE, 0.5 + (j === 0 ? 0.3 : j === d - 1 ? -0.3 : 0) + (i < 3 ? -0.14 : 0), 0.1);
      }),
  };

  const kept = {};
  A.trainThing = (k, w, d, f, car) => {
    const id = [k, w, d, f, /^(chair|armchair|bench|table|books|desk|cabinet|bed|lowbooks|luggage)$/.test(k) ? car : ''].join();
    if (!(id in kept)) kept[id] = T[k] ? T[k](Math.round(w), Math.round(d), f, car) : null;
    return kept[id];
  };
  A.TRAIN = C;

  Object.assign(art, { trainKit: { C, T, thing, covers, seat, hash } });
};
