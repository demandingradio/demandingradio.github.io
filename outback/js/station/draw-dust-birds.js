// Outback: puffs of dust, and the galahs.
P.parts.stationDraw.dustBirds = (picture) => {
  const { can, hash, hyp, shade } = picture;

  // ---------- dust, birds, light ----------
  const puffs = [3, 4, 6, 8].map((r) =>
      [0, 1].map((v) => {
        const [c, g] = can(r * 2 + 1, r * 2 + 1);
        for (let y = -r; y <= r; y++)
          for (let x = -r; x <= r; x++) {
            const d = hyp(x, y * 1.25) / r + (hash(x + 9, y + r * 5 + v * 40) - 0.5) * 0.4;
            if (d < 0.95) shade(g, x + r, y + r, y < -r * 0.25 ? '#f0bd92' : '#dd9a6e');
          }
        return c;
      }),
    ),
    dust = [];

  const puff = (x, y, z, k = 1) => {
    if (dust.length < 620) dust.push({ x, y, z, t: 0, l: 0.8 + Math.random() * 1.1, r: k, v: Math.random() < 0.5 ? 0 : 1, w: Math.random() });
  };

  const flock = (x, y, n) => ({
      x,
      y,
      away: 0,
      b: Array.from({ length: n }, (_, i) => ({
        x: x + (Math.random() - 0.5) * 70,
        y: y + (Math.random() - 0.5) * 34,
        z: 0,
        t: Math.random() * 3,
        up: 0,
        f: Math.random() < 0.5 ? 0 : 1,
        sx: 0,
        sy: 0,
      })),
    }),
    flocks = [flock(1035, 330, 13), flock(1520, 640, 11)],
    SPOTS = [
      [1035, 330],
      [1520, 640],
      [720, 260],
      [1290, 470],
      [1840, 330],
      [380, 300],
    ];

  Object.assign(picture, { puffs, dust, puff, flocks, SPOTS });
};
