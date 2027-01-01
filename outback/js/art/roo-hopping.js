// Outback: the kangaroos close enough to matter: crouched, pushing off, stretched out, landing.
P.parts.artClose.rooHopping = (art) => {
  const { A, hair, ramp, sculpt } = art;

  // ---------- kangaroos ----------
  const RO = ['#c4683f', '#a39a94', '#8b7462', '#7a5f57'],
    OLD = '#a8452c', // the Old Man: a darker red, and a good deal bigger
    BELLY = ['#a98a74', '#d1b49c', '#ecd6c0', '#fbeedd'],
    RL = '#33201c';

  let Z = 1;
  const lower = (G, k = 4) =>
      G.map((q) => ({
        ...q,
        e: q.e && q.e.map(([a, b, r, s, ...z]) => [a * Z, (b + k) * Z, r * Z, s * Z, ...z]),
        l: q.l && q.l.map(([a, b, c, d, r, s, ...z]) => [a * Z, (b + k) * Z, c * Z, (d + k) * Z, r * Z, s * Z, ...z]),
        dots: q.dots && q.dots.map(([a, b, ...r]) => [(a * Z) | 0, ((b + k) * Z) | 0, ...r]),
      })),
    size = (n) => Math.ceil(n * Z);

  const one = (c) => {
    const C = ramp(c, 5),
      hr = hair(0.7),
      D = C[0],
      ear = (x, y, a) => ({ p: C.slice(1), l: [[x, y, x + a, y - 7, 1.9, 0.9]], line: RL, dots: [[x + a * 0.5, y - 4, '#d99a86', 1, 3]] }),
      head = (x, y) => [
        ear(x - 2.6, y - 2, -2.4),
        ear(x + 0.4, y - 2.4, 0.4),
        {
          p: C,
          e: [
            [x, y, 3.9, 3.3],
            [x + 3.6, y + 1.4, 2.8, 1.9],
          ],
          line: RL,
          tex: hr,
          dots: [
            [(x + 0.6) | 0, (y - 1) | 0, '#1a0f12', 2, 2],
            [(x + 0.6) | 0, (y - 1) | 0, '#fff3e0'],
            [(x + 5) | 0, (y + 0.4) | 0, '#1a0f12', 2, 1],
            [(x + 2) | 0, (y + 2) | 0, BELLY[2], 3, 1],
          ],
        },
      ];
    const sit = (look) => {
      const y = look ? 0 : 4,
        lean = look ? 0 : 2;
      return [0, 1].map((f) =>
        sculpt(
          size(40),
          size(45),
          lower([
            {
              p: C,
              l: [
                [13, 32, 5, 37, 3, 2.2],
                [5, 37, 0, 37.5, 2.2, 1.2],
              ],
              line: RL,
              tex: hr,
            },
            { p: C, l: [[20, 28, 22 + lean, 17 + y, 7, 4.6]], e: [[17, 30, 8, 7.6]], line: RL, tex: hr },
            { p: BELLY, l: [[24.4, 28, 25 + lean, 19 + y, 3.2, 2.2]], tex: hr },
            { p: C, l: [[23 + lean, 17 + y, 25 + lean, 11 + y, 3.6, 2.6]], tex: hr, line: 0 },
            { p: C.slice(0, 4), e: [[17, 31, 6.4, 6]], tex: hr, line: D },
            { p: C.slice(0, 4), l: [[14, 38.4, 25, 38.6, 1.8, 1.4]], line: RL },
            {
              p: C.slice(0, 4),
              l: [
                [24 + lean, 19 + y, 27.6 + lean, 23 + y, 1.6, 1.3],
                [27.6 + lean, 23 + y, 28 + lean, 26 + y, 1.3, 1],
              ],
              line: RL,
            },
            ...head(27 + lean, 9 + y),
          ]),
          f,
        ),
      );
    };
    // crouched, pushing off, stretched right out, and reaching for the ground
    const hop = (q) => {
      const M = [
        {
          b: [17, 25, 23, 19],
          tail: [
            [10, 26, 3, 29],
            [3, 29, 0, 33],
          ],
          leg: [
            [16, 28, 11, 33],
            [11, 33, 20, 37],
          ],
          arm: [[25, 21, 27, 25]],
          h: [29, 13],
        },
        {
          b: [15, 20, 24, 14],
          tail: [
            [9, 21, 2, 25],
            [2, 25, 0, 29],
          ],
          leg: [
            [13, 23, 9, 30],
            [9, 30, 7, 38],
          ],
          arm: [[25, 17, 28, 20]],
          h: [31, 9],
        },
        {
          b: [15, 17, 26, 14],
          tail: [
            [9, 17, 3, 15],
            [3, 15, 0, 11],
          ],
          leg: [
            [13, 20, 8, 26],
            [8, 26, 0, 29],
          ],
          arm: [[27, 17, 30, 20]],
          h: [33, 10],
        },
        {
          b: [16, 18, 26, 16],
          tail: [
            [10, 17, 4, 13],
            [4, 13, 1, 8],
          ],
          leg: [
            [16, 21, 21, 27],
            [21, 27, 28, 32],
          ],
          arm: [[28, 19, 31, 22]],
          h: [33, 12],
        },
      ][q];
      return [0, 1].map((f) =>
        sculpt(
          size(42),
          size(45),
          lower([
            { p: C, l: M.tail.map(([a, b, x, y], i) => [a, b, x, y, i ? 2.2 : 3.4, i ? 1.1 : 2.2]), line: RL, tex: hr },
            { p: C, l: [[M.b[0], M.b[1], M.b[2], M.b[3], 7, 4.6]], line: RL, tex: hr },
            { p: BELLY, l: [[M.b[0] + 4, M.b[1] + 4, M.b[2] + 1, M.b[3] + 3, 2.6, 1.6]] },
            { p: C, l: [[M.b[2], M.b[3], M.h[0] - 1, M.h[1] + 1, 4, 2.6]], tex: hr },
            { p: C.slice(0, 4), l: M.leg.map(([a, b, x, y], i) => [a, b, x, y, i ? 1.9 : 4.6, i ? 1.4 : 2.2]), line: RL, tex: hr },
            { p: C.slice(0, 4), l: M.arm.map(([a, b, x, y]) => [a, b, x, y, 1.5, 1.1]), line: RL },
            ...head(...M.h),
          ]),
          f,
        ),
      );
    };
    // on its side: tail out behind, legs together, head down
    const lying = () =>
      [0, 1].map((f) =>
        sculpt(
          46,
          20,
          [
            {
              p: C,
              l: [
                [13, 12, 5, 15, 3.2, 2.2],
                [5, 15, 0, 17, 2, 1.1],
              ],
              line: RL,
              tex: hr,
            },
            { p: C, l: [[15, 11, 29, 12, 6.4, 4.2]], line: RL, tex: hr },
            { p: BELLY, l: [[18, 14.4, 28, 14.6, 2.4, 1.8]], tex: hr },
            {
              p: C.slice(0, 4),
              l: [
                [14, 13, 21, 16, 4, 2.2],
                [21, 16, 30, 17.6, 1.9, 1.4],
              ],
              line: RL,
              tex: hr,
            },
            { p: C.slice(0, 4), l: [[30, 14, 35, 17.4, 1.5, 1.1]], line: RL },
            { p: C.slice(1), l: [[37, 11, 32.6, 7.6, 1.8, 0.9]], line: RL },
            {
              p: C,
              e: [
                [38, 13.4, 3.8, 3],
                [41.4, 15, 2.8, 1.8],
              ],
              line: RL,
              tex: hr,
              dots: [
                [38, 13, '#1a0f12', 2, 1],
                [43, 15, '#1a0f12', 1, 1],
              ],
            },
          ],
          f,
        ),
      );
    return { sit: sit(0), look: sit(1), hop: [0, 1, 2, 3].map(hop), lying: lying() };
  };
  A.roo = RO.map(one);
  A.rooDown = A.roo.map((r) => r.lying);
  Z = 1.24;
  A.roo.push(one(OLD));
  // the ones on the road, where the ute’s drawn half as big and so is everything else
  const small = P.whenAsked({
    rooRoad: () => {
      Z = 0.64;
      const road = RO.map(one);
      P.coat('hide', road);
      return road;
    },
  });
  Object.defineProperties(A, Object.getOwnPropertyDescriptors(small));
  // and everybody’s coat. (A new animal goes in here. People get theirs in people.js)
  P.coat('wool', A.sheep, A.woolly, A.shorn, A.shornDark, A.lamb);
  P.coat('hide', A.dog, A.pups, A.cow, A.camel, A.roo, A.goat, A.horse);
  P.coat('feather', A.emu, A.galah);
  P.coat('cloth', A.you);
};
