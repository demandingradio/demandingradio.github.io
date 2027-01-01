// Outback: evening shadows, the torch, lit windows, dust and rain.
P.parts.stationDraw.light = (picture) => {
  const { A, can, clamp, hand, hash, LK, puff, S, sky } = picture;

  const SH = LK.sheet(),
    sg = SH.g,
    HRS = [
      [5.7, 232, 200, 206],
      [6.2, 252, 222, 200],
      [7.2, 255, 236, 214],
      [9, 255, 246, 232],
      [12, 255, 255, 255],
      [15, 255, 247, 226],
      [16.8, 255, 228, 178],
      [18, 255, 194, 134],
      [18.8, 222, 146, 140],
      [19.5, 146, 116, 176],
      [20.6, 98, 92, 164],
      [22, 74, 76, 148],
      [24, 62, 66, 136],
    ];

  const light = (P.lightAt = (h) => {
    let i = 1;
    while (i < HRS.length - 1 && HRS[i][0] < h) i++;
    const a = HRS[i - 1],
      b = HRS[i],
      t = clamp((h - a[0]) / (b[0] - a[0]), 0, 1);
    return [1, 2, 3].map((k) => Math.round(a[k] + (b[k] - a[k]) * t));
  });

  // the spotlight: everything goes dark but a round of light on the roo, steadier the better you're holding it
  const fade = {}; // a building goes see-through while you're behind it

  const [dark, dg] = can(8, 8);

  // a round of light on the ground, a bit flat
  const pool = (g, x, y, rs, col) => {
    g.globalCompositeOperation = 'lighter';
    g.fillStyle = col;
    for (const r of rs)
      for (let j = Math.ceil(-r * 0.8); j <= r * 0.8; j++) {
        const w = Math.sqrt(Math.max(0, r * r - (j / 0.8) ** 2));
        g.fillRect(Math.round(x - w), Math.round(y) + j, Math.round(w * 2), 1);
      }
    g.globalCompositeOperation = 'source-over';
  };

  // the shot: the flash at the end of the rifle, and the light staying where it was for a breath
  const after = (g) => {
    const d = S.downed.at(-1),
      cx = picture.D.cx,
      cy = picture.D.cy;
    if (d && d.fell < 1.3) {
      const v = Math.min(1, (1.3 - d.fell) * 2),
        im = d.fell < 0.16 ? A.roo[d.t].sit[d.f] : A.rooDown[d.t][d.f];
      pool(g, d.x - cx, d.y - 8 - cy, [34, 26], `rgba(120,84,44,${0.3 * v})`);
      g.globalAlpha = 0.8 * v;
      g.drawImage(im, Math.round(d.x - im.width / 2 - cx), Math.round(d.y + 1 - im.height - cy));
      g.globalAlpha = 1;
    }
    if (hand.gun > 0.8) {
      const f = S.me.face,
        x = Math.round(S.me.x - cx + [25, -25, 2, -2][f]),
        y = Math.round(S.me.y - cy - 14 + [0, 0, 14, -14][f]);
      pool(g, x, y, [44, 24], 'rgba(130,86,40,.4)');
      g.fillStyle = '#ffb04a';
      g.fillRect(x - 4, y - 2, 9, 5);
      g.fillRect(x - 2, y - 4, 5, 9);
      g.fillStyle = '#fff6d0';
      g.fillRect(x - 3, y - 1, 7, 3);
      g.fillRect(x - 1, y - 3, 3, 7);
    }
  };

  const torch = (g, vw, vh) => {
    const f = S.fish;
    if (dark.width !== vw || dark.height !== vh) {
      dark.width = vw;
      dark.height = vh;
    }
    dg.globalCompositeOperation = 'source-over';
    dg.clearRect(0, 0, vw, vh);
    dg.fillStyle = `rgba(16,12,34,${Math.min(0.46, f.t * 1.4)})`;
    dg.fillRect(0, 0, vw, vh);
    dg.globalCompositeOperation = 'destination-out';
    const off = f.in || f.st ? 0 : clamp((f.b + f.size / 2 - f.y) * 60, -34, 34),
      x = f.r.x - picture.D.cx + off + Math.sin(picture.time * 7) * 1.5,
      y = f.r.y - picture.D.cy - 12 + Math.cos(picture.time * 5) * 1.2;
    for (const [r, a] of [
      [40, 0.35],
      [34, 0.5],
      [28, 1],
    ]) {
      dg.fillStyle = `rgba(0,0,0,${a})`;
      for (let j = -r; j <= r; j++) {
        const w = Math.sqrt(r * r - j * j);
        dg.fillRect(Math.round(x - w), Math.round(y + j * 0.8), Math.round(w * 2), 1);
      }
    }
    g.drawImage(dark, 0, 0);
    // what the light's on is lit: the ground a little, the roo properly, and its eyes most of all
    const on = Math.min(1, f.t * 3) * (f.in || f.st ? 1 : 0.35);
    pool(g, x, y, [34, 26], `rgba(120,84,44,${0.3 * Math.min(1, f.t * 3)})`);
    const old = f.r.old,
      im = A.roo[old ? 4 : f.r.t].look[f.r.f],
      u = Math.round(f.r.x - im.width / 2 - picture.D.cx),
      v = Math.round(f.r.y - f.r.z + 1 - im.height - picture.D.cy);
    g.globalAlpha = 0.85 * on;
    g.drawImage(im, u, v);
    g.globalAlpha = 1;
    if (on === 1) {
      g.fillStyle = '#fff6c8';
      g.fillRect(u + (f.r.f ? im.width - (old ? 36 : 29) : old ? 34 : 27), v + (old ? 15 : 12), 2, old ? 2 : 1);
    }
  };

  // the house as it is now, and where the corner of its picture is
  const house = () => {
      const im = A.homes[S.fix];
      return [im, 1108 - im.width / 2, 625 - im.height];
    },
    // [x, y, w, h, the foot of the wall, how bright]: the house’s windows and the three bays of the shed
    BAYS = [968, 1010, 1052].map((x) => [x - 13, 384, 26, 0, 398, 0.65]),
    MOTHS = [
      [1079, 599],
      [1139, 599],
      [1026, 380],
    ];

  // the light of the hour, lamps, dust, rain, and the torch
  function lightAndWeather({ h, g, vw, vh, cx, cy, me, seen, dt }) {
    const c = sky.tint(LK.light(h)),
      R1 = S.rain,
      U1 = S.dust;
    if (R1) {
      c[0] *= 1 - 0.27 * R1;
      c[1] *= 1 - 0.17 * R1;
      c[2] = c[2] * (1 - R1) + Math.max(c[2], h > 7 && h < 17.5 ? 214 : c[2]) * R1;
    }
    if (U1) {
      c[1] *= 1 - 0.16 * U1;
      c[2] *= 1 - 0.36 * U1;
    }
    LK.grade(g, vw, vh, cx, cy, h, picture.time, c, {
      me,
      lamp: hand.lamp,
      win: [...house()[0].windows.map(([x, y, w, k]) => [house()[1] + x + 1, house()[2] + y + 1, w - 2, k - 2, 622]), ...BAYS],
      pools: [
        [1108, 628, 46, 0.4],
        [1026, 404, 84, 0.42, '255,160,76'],
        ...(S.guide ? [[S.guide.x, S.guide.y - 6, 30, 0.2]] : []),
        ...(S.chore && S.chore.k === 'lantern' ? S.chore.spots.filter((o) => o.done).map((o) => [o.x, o.y - 14, 40, 0.6]) : []),
      ],
      moths: MOTHS,
      glow: [
        ...(hand.gun > 0.8 ? [[me.x + [25, -25, 2, -2][me.face], me.y - 14 + [0, 0, 14, -14][me.face], 130, 1.6, '255,206,140']] : []),
        ...(S.chore && S.chore.k === 'smoulder'
          ? S.chore.spots
              .filter((o) => !o.done)
              .map((o) => [o.x + Math.sin(picture.time * 11 + o.x) * 2, o.y - 3, 44, 0.8 + Math.sin(picture.time * 8 + o.y) * 0.12, '255,130,50'])
          : []),
      ],
    });
    if (h > 17.8) {
      const q = clamp((h - 17.8) / 0.8, 0, 1);
      if (S.fix >= 6)
        for (let i = 0; i < 16; i++) {
          const x = house()[1] + 8 + i * 7.7 - cx,
            y = house()[2] + 76 + Math.sin((i / 15) * Math.PI * 4) ** 2 * 4 - cy;
          if (x < -20 || x > vw + 20) continue;
          g.globalCompositeOperation = 'lighter';
          g.fillStyle = ['rgba(255,200,110,.12)', 'rgba(255,140,110,.12)', 'rgba(130,220,170,.12)', 'rgba(255,180,210,.12)'][i % 4];
          g.globalAlpha = q;
          for (const r of [6, 4])
            for (let j = -r; j <= r; j++) {
              const w = Math.sqrt(r * r - j * j);
              g.fillRect(Math.round(x - w), Math.round(y + j), Math.round(w * 2), 1);
            }
        }
      g.globalAlpha = 1;
      g.globalCompositeOperation = 'source-over';
    }
    const [im, hx, hy] = house();
    if (S.fix >= 5 && seen(1134, 530) && Math.random() < dt * 5) puff(hx + im.smoke[0], hy + im.smoke[1] + 8, 8, 1);
    if (U1 > 0.02) {
      g.fillStyle = `rgba(214,150,96,${0.2 * U1})`;
      g.fillRect(0, 0, vw, vh);
      g.fillStyle = `rgba(246,206,158,${0.3 * U1})`;
      for (let i = 0; i < 90 * U1; i++) {
        const x = ((hash(i, 51) * vw * 2 + picture.time * (150 + hash(i, 52) * 170)) % (vw + 60)) - 30,
          y = (hash(i, 53) * vh + Math.sin(picture.time * 2 + i) * 7) | 0;
        g.fillRect(x | 0, y, (5 + hash(i, 54) * 14) | 0, 1);
      }
    }
    if (R1 && picture.D.rain) picture.D.rain(g, vw, vh, R1);
    sky.over(g, vw, vh, cx, cy);
    if (S.fish) torch(g, vw, vh);
    else after(g);
  }

  Object.assign(picture, { SH, sg, light, fade, lightAndWeather });
};
