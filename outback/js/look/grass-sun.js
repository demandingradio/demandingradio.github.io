// Outback: grass in every size, dry to green, and which way the light’s coming from (K.sun).
P.parts.look.grassSun = (light) => {
  const { A, S } = light;

  const { clamp, hyp, hash, soft } = P;

  const K = { water: P.water, grass: P.grass, GRASS: null },
    { can, box } = A,
    mix = (a, b, t) => a + (b - a) * t,
    smooth = (a, b, v) => {
      const t = clamp((v - a) / (b - a), 0, 1);
      return t * t * (3 - 2 * t);
    },
    dith = P.DITH;

  const GRASS = [
    ['#6d4a24', '#94692e', '#bd8f3e', '#dfb75a', '#f5dc8c'],
    ['#5c4d24', '#7a6e2e', '#9c8f3e', '#c2b058', '#e4d488'],
    ['#3f5226', '#58702f', '#748f3c', '#98b052', '#c2d07a'],
  ];

  K.GRASS = GRASS;

  // ---------- grass, in every size, dry to green ----------
  const tuss = (K.tuss = (g, x, y, n, s, v, G = GRASS[0]) => {
    for (let i = 0; i < n; i++) {
      const a = -Math.PI * (0.12 + 0.76 * hash(i + v * 31, 5)),
        r = s * (0.55 + hash(i, v + 9) * 0.6),
        c = G[clamp((hash(i, v + 21) * 3.4 + (Math.cos(a) < 0 ? 1.4 : 0)) | 0, 0, 4)];
      for (let t = 0; t < r; t++) {
        const q = t / r;
        box(g, Math.round(x + Math.cos(a) * t * 0.8 + q * q * Math.cos(a) * 2), Math.round(y + Math.sin(a) * t), 1, 1, q < 0.25 ? G[0] : c);
      }
    }
  });

  A.tuft = GRASS.map((G, c) =>
    [
      [4, 3.4, 8, 6],
      [7, 5, 11, 8],
      [11, 7, 14, 10],
    ].map(([n, s, w, h], z) =>
      [0, 1, 2].map((v) => {
        const [q, g] = can(w, h);
        for (let i = 0; i < w * 0.8; i++) box(g, (1 + hash(i, v + z * 7) * (w - 3)) | 0, h - 1 - ((hash(i, v + 50) * 2) | 0), 2, 1, c ? '#7d4a2a' : '#94462a');
        tuss(g, w / 2, h - 1, n, s, v * 7 + z * 3 + c, G);
        return q;
      }),
    ),
  );

  // ---------- the light always comes from the left, over your shoulder, because everything’s drawn lit from the left. What changes is how low it is: long shadows early and late, short ones at noon,
  // and after dark the moon’s, short and faint. dull: how much the weather's in the way ----------
  K.sun = (h, dull = 0) => {
    const moon = Math.max(smooth(18.4, 19.4, h), 1 - smooth(5, 5.8, h)),
      lean = mix(0.34 + clamp((Math.abs(h - 12.3) - 1) / 5, 0, 1) * 1.06, 0.36, moon);
    return {
      lean,
      long: 0.13 + lean * 0.09,
      day: smooth(5.7, 6.9, h) * (1 - smooth(18.1, 18.8, h)) * (1 - dull * 0.72),
      low: (clamp(1 - Math.abs(h - 17.5) / 1.7, 0, 1) + clamp(1 - Math.abs(h - 6.7) / 1, 0, 1) * 0.7) * (1 - dull),
    };
  };

  K.dull = () => clamp(Math.max(S.rain, S.dust * 1.1, S.weatherNow && /cloud|mist/.test(S.weatherNow()) ? 0.55 : 0), 0, 1);

  Object.assign(light, { clamp, hyp, hash, soft, K, can, box, mix, smooth, dith, tuss });
};
