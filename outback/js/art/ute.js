// Outback: the ute, and the bales that go on it. Drawn a panel at a time: every panel's a little rounded, lit from the top left, stepped into a few colours with a dither, and dusty along the bottom.
P.uteArt = function (A) {
  const { BAYER: B4, hash, clamp } = P;
  const { can, box, OUT, pic } = A;
  const CREAM = ['#7d5f4c', '#a98a6b', '#cfb48c', '#eadab4', '#fbf0d2', '#fffdf0'],
    WOOD = ['#4d3127', '#6d4833', '#8f6446', '#ad8059', '#c99f73'],
    JUTE = ['#8a6c4a', '#ab8b61', '#c9ab7c', '#e2caa0', '#f3e3c0'],
    GLASS = ['#2f4a5a', '#44707f', '#6d9aa6', '#a4cdcf', '#dff2ea'];
  // one panel: v runs 0 (dark) to 1 (light), and in says where it is
  const panel = (g, x0, y0, w, h, ramp, v, inside) => {
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        if (inside && !inside(x, y)) continue;
        const n = ramp.length,
          q = v(x / w, y / h, x, y) * n + (B4[((y + y0) & 3) * 4 + ((x + x0) & 3)] / 16 - 0.5) * 0.9;
        box(g, x0 + x, y0 + y, 1, 1, ramp[clamp(q | 0, 0, n - 1)]);
      }
  };
  const edge = (c) => {
    const w = c.width,
      h = c.height,
      g = c.getContext('2d'),
      d = g.getImageData(0, 0, w, h).data,
      on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 0;
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) box(g, x, y, 1, 1, OUT);
    return c;
  };
  const disc = (g, cx, cy, r, f) => {
    for (let y = -r; y <= r; y++)
      for (let x = -r; x <= r; x++) {
        const d = Math.sqrt(x * x + y * y);
        if (d <= r + 0.2) {
          const c = f(d, x, y);
          if (c) box(g, cx + x, cy + y, 1, 1, c);
        }
      }
  };
  const wheel = (g, x, y) => {
    disc(g, x, y, 9, (d, u, v) =>
      d > 8.2
        ? OUT
        : d > 5
          ? u + v < -5
            ? '#5b4d4c'
            : ((Math.atan2(v, u) * 9) | 0) & 1 && d > 7
              ? '#241a1d'
              : '#372b2d'
          : d > 4.2
            ? OUT
            : d > 2
              ? u + v < 0
                ? '#f0e6cc'
                : '#bfae8c'
              : d > 1.2
                ? '#7d6a5c'
                : '#d9d4c4',
    );
    for (let i = 0; i < 7; i++) box(g, (x - 7 + hash(i, x) * 14) | 0, (y + 4 + hash(i, 5) * 4) | 0, 2, 1, '#a5623f');
  };

  // ---------- the bale: jute, stencilled, packed so tight its sides have gone round, and a bit of wool getting out ----------
  const LET = [
    ['##.###.##..##.#.#', 0],
    ['#.##...#.##...#.#', 1],
    ['##.##..##..#...#.', 2],
    ['#..#...#.#.#...#.', 3],
    ['#..###.#.#..##.#.', 4],
  ];
  const wool = (g, x, y, r, s) => disc(g, x, y, r, (d, u, v) => (hash(u + s, v + s * 3) > 0.9 ? '#d9c6a4' : u + v < 0 ? '#fffdf2' : '#efe2c6'));
  A.balePercy = edge(
    pic(31, 30, (g) => {
      const F = 23,
        T = 6,
        H = 21;
      panel(
        g,
        1,
        T + 1,
        F,
        H,
        JUTE,
        (u, v, x, y) => 0.86 - Math.abs(u - 0.36) * 0.62 - v * 0.3 + ((x + y) & 1 ? 0.05 : -0.05) + (hash(x, y) - 0.5) * 0.12,
        (x, y) => !((x === 0 || x === F - 1) && (y < 3 || y > H - 3)),
      );
      for (let i = 0; i < 6; i++) {
        const y = T - i;
        panel(g, 1 + i, y, F, 1, JUTE, (u, v, x) => 0.98 - u * 0.16 - (x % 6 === 0 ? 0.18 : 0) + (hash(x, y) - 0.5) * 0.1);
      }
      for (let i = 0; i < 6; i++) panel(g, F + 1 + i, T - i + 1, 1, H - 1, JUTE, (u, v, x, y) => 0.34 - v * 0.22 + ((y + i) & 1 ? 0.06 : -0.04));
      box(g, 1, T + 1, F, 1, '#fff3d4');
      box(g, 1, T + H - 1, F, 1, '#7a5c3e');
      box(g, F, T + 2, 1, H - 2, '#9a7a53');
      for (let y = 0; y < H; y += 3) {
        box(g, 3, T + 2 + y, 1, 1, '#a78758');
        box(g, F - 3, T + 2 + y, 1, 1, '#8a6c4a');
      }
      // the flaps, pinned shut with clips, and the wool that didn't want to go in
      box(g, 8, T - 3, 14, 1, '#8a6c4a');
      wool(g, 9, T - 3, 1, 1);
      wool(g, 14, T - 3, 2, 2);
      wool(g, 20, T - 4, 1, 5);
      wool(g, 2, T + 1, 1, 7);
      wool(g, 23, T + 1, 2, 9);
      for (const x of [11, 17]) {
        box(g, x, T - 4, 2, 1, '#eef0ea');
        box(g, x, T - 3, 2, 1, '#74747c');
      }
      // who it's from, and what's in it
      for (const [r, i] of LET) [...r].forEach((c, x) => c === '#' && box(g, 4 + x, T + 6 + i, 1, 1, i < 2 ? '#4a2a28' : '#5b3630'));
      box(g, 4, T + 13, 17, 1, '#5b3630');
      for (const [x, w] of [
        [5, 2],
        [8, 1],
        [10, 3],
        [15, 1],
        [17, 3],
      ])
        box(g, x, T + 15, w, 3, '#6b4236');
      box(g, 11, T + 16, 1, 1, '#c9ab7c');
      box(g, 18, T + 16, 1, 1, '#c9ab7c');
    }),
  );
  // the same bale standing in the tray, from the end
  const inTray = pic(20, 23, (g) => {
    panel(
      g,
      0,
      2,
      20,
      21,
      JUTE,
      (u, v, x, y) => 0.9 - Math.abs(u - 0.36) * 0.6 - v * 0.34 + ((x + y) & 1 ? 0.05 : -0.05),
      (x, y) => !((x === 0 || x === 19) && y < 2),
    );
    panel(g, 1, 0, 19, 3, JUTE, (u, v, x) => 1 - u * 0.1 - (x % 5 === 0 ? 0.15 : 0));
    box(g, 1, 3, 18, 1, '#fff3d4');
    box(g, 19, 3, 1, 20, '#7a5c3e');
    wool(g, 5, 1, 1, 3);
    wool(g, 13, 1, 2, 4);
    for (const x of [8, 16]) box(g, x, 1, 1, 2, '#c6cac8');
    box(g, 3, 8, 14, 1, '#5b3630');
    for (const [x, w] of [
      [4, 3],
      [8, 3],
      [12, 1],
      [14, 2],
    ])
      box(g, x, 10, w, 4, '#4a2a28');
    box(g, 5, 11, 1, 1, '#c9ab7c');
    box(g, 9, 11, 1, 1, '#c9ab7c');
  });

  const crate = pic(18, 20, (g) => g.drawImage(A.crateBig, 0, 0, 26, 22, 0, 0, 18, 20));

  // ---------- the ute, side on, pointing left ----------
  const UW = 98,
    UH = 50,
    body = (g, y0) => {
      g.save();
      g.translate(0, y0);
      const DUST = (y) => (y > 34 ? 0.16 : y > 30 ? 0.07 : 0);
      // under it
      box(g, 10, 36, 80, 4, '#33262a');
      box(g, 46, 40, 14, 3, '#4d4a52');
      box(g, 46, 40, 14, 1, '#74747c');
      box(g, 92, 38, 4, 2, '#74747c');
      // bonnet and front guard
      panel(
        g,
        7,
        21,
        25,
        17,
        CREAM,
        (u, v) => 0.98 - v * 0.62 - u * 0.06 - DUST(21 + v * 17),
        (x, y) => !(x + y < 3) && Math.hypot(x + 7 - 21, y + 21 - 41) > 10.4,
      );
      box(g, 9, 21, 22, 1, '#fffdf0');
      box(g, 8, 26, 23, 1, '#cfb48c');
      box(g, 13, 23, 12, 1, '#dcc79e');
      for (let a = 0; a < 34; a++) {
        const t = Math.PI + (a / 33) * Math.PI,
          x = 21 + Math.cos(t) * 11,
          y = 41 + Math.sin(t) * 11;
        if (y < 38) {
          box(g, Math.round(x), Math.round(y), 1, 2, '#fbf0d2');
          box(g, Math.round(21 + Math.cos(t) * 9.8), Math.round(41 + Math.sin(t) * 9.8), 1, 1, OUT);
        }
      }
      // grille, lamp, and the bar that's met a few roos
      box(g, 6, 24, 3, 9, '#4d4a52');
      for (let y = 25; y < 33; y += 2) box(g, 6, y, 3, 1, '#c6cac8');
      disc(g, 9, 28, 2, (d) => (d > 1.6 ? '#9b9ea2' : '#fff2b0'));
      box(g, 9, 32, 2, 1, '#e8933c');
      for (const y of [19, 26, 34]) {
        box(g, 2, y, 6, 2, '#9b9ea2');
        box(g, 2, y, 6, 1, '#eef0ea');
      }
      box(g, 2, 17, 2, 22, '#c6cac8');
      box(g, 2, 17, 1, 22, '#eef0ea');
      box(g, 1, 36, 9, 3, '#74747c');
      box(g, 1, 36, 9, 1, '#c6cac8');
      box(g, 4, 14, 1, 5, '#74747c');
      // cab: roof, screen, window, door
      panel(
        g,
        33,
        4,
        20,
        4,
        CREAM,
        (u, v) => 1 - v * 0.4 - u * 0.1,
        (x, y) => !(y === 0 && (x < 2 || x > 18)),
      );
      panel(g, 28, 18, 26, 20, CREAM, (u, v) => 0.9 - v * 0.5 - u * 0.08 - DUST(18 + v * 20));
      for (let y = 0; y < 13; y++) {
        const x = 33 - y * 0.42;
        box(g, Math.round(x) - 1, 7 + y, 2, 1, '#cfb48c');
      }
      panel(
        g,
        28,
        8,
        24,
        10,
        GLASS,
        (u, v, x, y) => 0.28 + ((x + y * 1.4) % 19 < 5 ? 0.5 : 0) + (1 - v) * 0.16,
        (x, y) => x > 6 - y * 0.42 && !(x > 21 && y < 1),
      );
      box(g, 35, 8, 1, 10, '#eadab4');
      box(g, 51, 7, 3, 12, '#eadab4');
      box(g, 53, 7, 1, 12, '#a98a6b');
      // somebody's hat on the dash, and the wheel
      box(g, 38, 14, 7, 1, '#3a2a28');
      box(g, 39, 12, 5, 2, '#8f6446');
      box(g, 32, 14, 1, 4, '#241a1d');
      box(g, 34, 19, 1, 17, '#a98a6b');
      box(g, 52, 19, 1, 17, '#a98a6b');
      box(g, 34, 36, 19, 1, '#a98a6b');
      box(g, 28, 25, 26, 1, '#b4452f');
      box(g, 28, 26, 26, 1, '#d9785a');
      box(g, 46, 22, 5, 1, '#eef0ea');
      box(g, 46, 23, 5, 1, '#74747c');
      box(g, 29, 15, 4, 4, '#74747c');
      box(g, 29, 15, 3, 3, '#c6cac8');
      box(g, 38, 1, 10, 1, '#9b9ea2');
      for (const x of [38, 47]) box(g, x, 1, 1, 3, '#74747c');
      disc(g, 41, 2, 1, () => '#fff2b0');
      disc(g, 45, 2, 1, () => '#fff2b0');
      // rust, where the rust would be
      for (let i = 0; i < 18; i++) {
        const x = ([8, 28, 34, 50][i & 3] + hash(i, 2) * 5) | 0,
          y = (32 + hash(i, 3) * 5) | 0;
        if (Math.hypot(x - 21, y - 41) > 11.5) box(g, x, y, 1 + (i & 1), 1, i % 3 ? '#a5583c' : '#c9764a');
      }
      g.restore();
    };
  const tray = (g, y0) => {
    g.save();
    g.translate(0, y0);
    for (let x = 56; x < 95; x++)
      for (let y = 23; y < 34; y++) {
        const b = ((y - 23) / 5.5) | 0,
          e = (y - 23) % 5.5;
        box(
          g,
          x,
          y,
          1,
          1,
          e > 4.5 ? '#3a2420' : WOOD[clamp((3.4 - e * 0.42 - (hash(x >> 2, y + b * 40) - 0.5) * 1.3 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5)) | 0, 0, 4)],
        );
      }
    box(g, 55, 22, 41, 1, '#eef0ea');
    box(g, 55, 23, 41, 1, '#74747c');
    box(g, 55, 34, 41, 3, '#74747c');
    box(g, 55, 34, 41, 1, '#c6cac8');
    for (const x of [55, 68, 81, 94]) {
      box(g, x, 22, 2, 14, '#9b9ea2');
      box(g, x, 22, 1, 14, '#eef0ea');
      box(g, x, 28, 2, 1, '#4d4a52');
    }
    box(g, 94, 31, 2, 3, '#d0432e');
    for (let i = 0; i < 9; i++) box(g, (57 + hash(i, 8) * 36) | 0, 33, 2, 1, '#c9764a');
    wheel(g, 21, 41);
    for (let a = 0; a < 30; a++) {
      const t = Math.PI + (a / 29) * Math.PI,
        x = 77 + Math.cos(t) * 11,
        y = 41 + Math.sin(t) * 11;
      if (y > 33 || y < 34) {
        box(g, Math.round(x), Math.round(y) + 2, 2, 1, '#4d4a52');
      }
    }
    wheel(g, 77, 41);
    box(g, 88, 37, 2, 7, '#33262a');
    g.restore();
  };
  const rack = (g, y0) => {
    for (const x of [55, 57]) box(g, x, y0 + 5, 1, 18, x === 55 ? '#eef0ea' : '#74747c');
    for (const y of [5, 10, 15]) box(g, 55, y0 + y, 3, 1, '#c6cac8');
  };
  // what you see of it from above, behind its near side: the bonnet, the roof, and down into the tray
  const above = (g, y0) => {
    for (let j = 1; j <= 6; j++) {
      panel(g, 9 + (j >> 1), y0 + 21 - j, 21, 1, CREAM, (u) => 0.96 - (j === 3 ? 0.3 : 0) - (j === 6 ? 0.25 : 0) - u * 0.04);
      box(g, 8 + (j >> 1), y0 + 21 - j, 1, 1, '#cfb48c');
    }
    for (let j = 1; j <= 5; j++)
      panel(g, 34 + (j === 5 ? 1 : 0), y0 + 4 - j, 19 - (j === 5 ? 2 : 0), 1, CREAM, (u) => 0.93 - (j % 3 === 0 ? 0.14 : 0) - (u > 0.9 ? 0.4 : 0));
    for (let x = 58; x < 95; x++)
      for (let j = 0; j < 9; j++)
        box(g, x, y0 + 14 + j, 1, 1, j === 8 ? '#4d3127' : WOOD[clamp((j % 3 === 2 ? 1 : 3) - (j < 2 ? 1 : 0) - (hash(x >> 3, j) > 0.75 ? 1 : 0), 0, 4)]);
    box(g, 56, y0 + 9, 40, 1, '#eef0ea');
    box(g, 56, y0 + 10, 40, 2, '#9b9ea2');
    box(g, 56, y0 + 12, 40, 2, '#4d4a52');
    for (let j = 0; j < 13; j++) {
      box(g, 94, y0 + 9 + j, 1, 1, '#9b9ea2');
      box(g, 95, y0 + 9 + j, 1, 1, '#4d4a52');
    }
  };
  const made = {};
  A.uteWith = (item, n, roos = 0) => {
    n = Math.min(4, n);
    const id = item + n + '/' + roos;
    if (made[id]) return made[id];
    const up = 24,
      [c, g] = can(UW, UH + up);
    above(g, up);
    rack(g, up);
    const it = item === 'fleece' ? inTray : crate,
      [w, h] = [it.width, it.height];
    const at = [
      [56, 33 - h],
      [75, 33 - h],
      [59, 33 - h * 2 + 2],
      [77, 33 - h * 2 + 3],
    ];
    for (let i = 0; i < n; i++) {
      const [x, y] = item === 'fleece' ? at[i] : [57 + (i & 1) * 20 - (i > 1 ? 1 : 0), 33 - h - (i > 1 ? h - 1 : 0)];
      box(g, x - 1, up + y, w + 2, h, OUT);
      box(g, x, up + y - 1, w, 1, OUT);
      g.drawImage(it, x, up + y);
    }
    if (n) {
      for (const x of [65, 84].slice(0, Math.min(2, n))) {
        const y1 = 33 - h * (n > 2 ? 2 : 1);
        for (let y = y1; y < 24; y++) {
          box(g, x, up + y, 1, 1, y % 3 ? '#f0e0b4' : '#a98046');
        }
      }
    }
    for (let i = 0; i < roos; i++)
      g.drawImage(A.rooDown[i][1], Math.min(53 + i * 2, 97 - A.rooDown[i][1].width), up + 33 - A.rooDown[0][1].height - (n ? 10 : 0) - i * 5);
    body(g, up);
    tray(g, up);
    edge(c).deep = 9;
    return (made[id] = c);
  };
  A.uteSmall = A.ute;
  A.ute = A.uteWith('fleece', 0);
  return A;
};
