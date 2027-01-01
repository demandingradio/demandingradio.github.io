// Outback: dust behind the wheels (D.tick), headlamps, and the animals’ pictures as they run.
P.parts.roadDraw.dustLamps = (picture) => {
  const { A, box, can, clamp, D, hash, hyp, OUT, pic, R, S } = picture;

  // ---------- light and dust ----------
  const dust = [],
    puffs = [3, 4, 6, 8, 11, 14].map((r) =>
      [
        ['#f0bd92', '#dd9a6e'],
        ['#ffffff', '#eadfce'],
        ['#dfe8e6', '#a9c4c4'],
      ].map(([a, b]) => {
        const [c, g] = can(r * 2 + 1, r * 2 + 1);
        for (let y = -r; y <= r; y++)
          for (let x = -r; x <= r; x++)
            if (hyp(x, y * 1.25) / r + (hash(x + 9, y + r * 5) - 0.5) * 0.4 < 0.95) box(g, x + r, y + r, 1, 1, y < -r * 0.25 ? a : b);
        return c;
      }),
    ),
    puff = (x, y, z, k, c, l = 0.7) => {
      if (dust.length < 420) dust.push({ x, y, z, k, c, t: 0, l: l + Math.random() * 0.9, w: Math.random() });
    };

  D.tick = (dt) => {
    picture.time += dt;
    if (!R.on) return;
    if (R.v > 50 && R.surf !== 'tar') {
      const c = R.surf === 'salt' ? 1 : R.surf === 'water' ? 2 : 0;
      if (!(S.wet > 0.7 && c === 0) && Math.random() < dt * (R.v / 9 + R.slide * 0.5))
        for (const s of [-1, 1])
          puff(R.x - Math.cos(R.a) * 17 - Math.sin(R.a) * 6 * s, R.y - Math.sin(R.a) * 12 + Math.cos(R.a) * 5 * s, 1, R.v > 150 ? 1 : 0, c);
      // on dry dirt a long plume hangs behind you: thicker the faster you go, and thickest when the back slides out
      if (c === 0 && S.wet <= 0.7 && Math.random() < dt * (R.v / 7 + R.slide * 0.9)) {
        const back = 15 + Math.random() * 12,
          side = (Math.random() - 0.5) * 16;
        puff(
          R.x - Math.cos(R.a) * back - Math.sin(R.a) * side,
          R.y - Math.sin(R.a) * back * 0.75 + Math.cos(R.a) * side * 0.8,
          1 + Math.random() * 4,
          R.v > 130 ? 2 : 1,
          c,
          1.4 + Math.min(1.2, R.v / 160),
        );
      }
    }
    if (R.vern && Math.random() < dt * 14) puff(R.vern.x - Math.cos(R.vern.a) * 20, R.vern.y - Math.sin(R.vern.a) * 14, 1, 1, 0);
    if (R.devil && Math.random() < dt * 30) {
      const a = Math.random() * 6.28;
      puff(R.devil.x + Math.cos(a) * 14, R.devil.y + Math.sin(a) * 8, Math.random() * 70, 1, 0);
    }
    for (let i = dust.length - 1; i >= 0; i--) {
      const p = dust[i];
      p.t += dt;
      p.x += dt * 12 * p.w;
      p.z += dt * (6 + p.w * 7);
      if (p.t > p.l) {
        dust[i] = dust.at(-1);
        dust.pop();
      }
    }
  };

  // two headlamps' worth: brightest down the middle, and gone by the edges
  const cones = {},
    cone = (col) =>
      cones[col] ||
      (cones[col] = (() => {
        const [c, g] = can(216, 200),
          im = g.createImageData(216, 200),
          C = col.split(',').map(Number);
        for (let y = 0; y < 200; y++)
          for (let x = 0; x < 216; x++) {
            const r = hyp(x + 6, y - 99.5),
              an = Math.abs(Math.atan2(y - 99.5, x + 6)),
              e = clamp(1 - an / 0.5, 0, 1),
              k = Math.min(1, e * 1.7) ** 1.4 * clamp(1 - r / 214, 0, 1) ** 0.8 * clamp((r - 4) / 10, 0, 1);
            im.data.set([...C, clamp(k * 255 + P.DITH(x, y) * 14, 0, 255)], (y * 216 + x) * 4);
          }
        g.putImageData(im, 0, 0);
        return c;
      })());

  const beams = (g, dusk, map) => {
      const one = (x0, y0, a0, len) => {
        g.save();
        g.globalAlpha = (map ? 0.95 * map : 0.2) * dusk;
        g.translate(Math.round(x0), Math.round(y0));
        g.scale(1, 0.76);
        g.rotate(a0);
        g.drawImage(cone(map ? '255,232,190' : '255,190,90'), 0, (-100 * len) / 200, (216 * len) / 200, len);
        g.restore();
      };
      if (D.bare !== 1) one(R.x - D.cx + Math.cos(R.a) * 17, R.y - D.cy - 5 + Math.sin(R.a) * 12, R.a, 200, 0.42);
      if (R.vern) one(R.vern.x - D.cx + Math.cos(R.vern.a) * 20, R.vern.y - D.cy, R.vern.a, 150, 0.4);
    },
    LAMPS = [
      [3158, 1236, 60, 0.7],
      [3202, 1236, 60, 0.7],
      [7190, 1060, 130, 0.9],
      [3640, 542, 40, 0.9],
      [20, 1160, 120, 0.8],
    ],
    MOTHS = [[3640, 542]];

  const HB = {
    roo: (b) => {
      const r = A.rooRoad[(b.v * 3) | 0];
      return b.go ? r.hop[P.hopAt(b.st / 26)][b.f] : r.look[b.f];
    },
    emu: (b) => (b.go ? A.emu.walk[Math.floor(b.st / 9) & 3] : A.emu.stand)[b.f],
    goat: (b) => A.goat[b.f][b.go ? Math.floor(b.st / 7) & 1 : 0],
    sheep: (b) => A.sheep[(b.v * 3) | 0].get(b.f, b.go ? 'walk' : 'stand', Math.floor(b.st / 5.5) & 3),
    cow: (b) => {
      const c = A.cow[(b.v * 2) | 0];
      return (b.go ? c.walk[Math.floor(b.st / 7) & 3] : c.stand)[b.f];
    },
    camel: (b) => (b.go ? A.camel.walk[Math.floor(b.st / 9) & 3] : A.camel.stand)[b.f],
  };

  const bubble = pic(13, 11, (g) => {
    box(g, 0, 0, 13, 9, OUT);
    box(g, 1, 1, 11, 7, '#fff6e0');
    box(g, 6, 2, 2, 3, '#b4452f');
    box(g, 6, 6, 2, 1, '#b4452f');
    box(g, 5, 9, 3, 1, OUT);
  });

  Object.assign(picture, { dust, puffs, beams, LAMPS, MOTHS, HB, bubble });
};
