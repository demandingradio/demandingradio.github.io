// Outback: one picture of the drive (D.frame), in order.
P.parts.roadDraw.frame = (picture) => {
  const { ahead, beams, clamp, D, dust, flood, gatherBuilt, gatherCountry, gatherMoving, hash, K, LAMPS, LK, MOTHS, pen, puffs, R, S, SH, sky, square } =
    picture;

  let warmed = 0;

  // where the corner of the screen is: on the ute, and further ahead of it the faster you go
  function aim(vw, vh) {
    const look = clamp(R.v / 218, 0, 1),
      fx = R.x + Math.cos(R.a) * look * vw * 0.2 - (R.peek || 0) * vw,
      fy = R.y + Math.sin(R.a) * look * vh * 0.2;
    if (!D.set) {
      picture.camx = fx;
      picture.camy = fy;
      D.set = 1;
    }
    {
      const e = 1 - 0.955 ** clamp((picture.time - (D.at || 0)) * 60, 0, 6);
      D.at = picture.time;
      picture.camx += (fx - picture.camx) * e;
      picture.camy += (fy - picture.camy) * e;
    }
    picture.shake = R.bump * (Math.sin(picture.time * 41) > 0.2 ? 1 : 0);
    const cx = Math.round(clamp(picture.camx - vw / 2, 0, R.W - vw)),
      cy = Math.round(clamp(picture.camy - vh / 2, 0, R.H - vh));
    return { cx, cy };
  }

  // the squares of ground, dry and wet, the flood, and the light on the creek
  function groundAndWater({ cy, vh, cx, vw, g, wet, full, seen }) {
    for (let j = (cy / K) | 0; j <= (cy + vh) / K; j++)
      for (let i = (cx / K) | 0; i <= (cx + vw) / K; i++) {
        const [a, b] = square(i, j);
        g.drawImage(a, i * K - cx, j * K - cy);
        if (wet > 0) {
          g.globalAlpha = wet;
          g.drawImage(b, i * K - cx, j * K - cy);
          g.globalAlpha = 1;
        }
      }
    if (!D.bare) ahead(cx, cy, vw, vh);
    flood(g, vw, vh, cx, cy, full, seen);
  }

  // somebody’s home: the windows of every house in the picture, for after dark
  const homely = (Q, h) =>
    LK.dusk(h) > 0.01
      ? Q.filter((q) => q[1].deep && q[1].windows.length).flatMap(([, im, x, y]) =>
          im.windows.map(([a, b, w, k]) => [Math.round(x - im.width / 2) + a + 1, Math.round(y - im.height + 1) + b + 1, w - 2, k - 2, y, 0.8]),
        )
      : [];

  // back to front: first everything’s shadow, then the clouds’, then the things themselves
  function paintList({ Q, SUN, cx, cy, g, h, vw, vh, put }) {
    Q.sort((a, b) => a[0] - b[0]);
    pen.sun = SUN;
    {
      pen.to = SH.g;
      pen.shade = 1;
      for (const q of Q) {
        if (q[4] === 3) continue;
        if (q[4] === 2) {
          SH.g.setTransform(1, 0, 0, 1, 0, 0);
          LK.flat(SH.g, q[1], q[2] - cx, q[3] - cy, SUN);
          continue;
        }
        if (typeof q[1] === 'function') {
          const f = q[0] - cy,
            s = SUN;
          SH.g.setTransform(1, 0, -s.lean, -s.long, f * s.lean, f + f * s.long + 1);
          q[1]();
        } else LK.cast(SH.g, q[1], q[2] - cx, q[3] - cy, SUN);
      }
      pen.shade = 0;
    }
    SH.lay(g, SUN, h);
    const made = LK.beside(g);
    if (made && picture.waters) {
      made.fillStyle = `rgb(87,41,${LK.WATER})`;
      picture.waters(made, cx, cy, vw, vh);
    }
    LK.clouds(g, vw, vh, cx, cy, picture.time, SUN);
    pen.to = g;
    for (const q of Q)
      if (typeof q[1] === 'function') q[1]();
      else {
        LK.turf = R.turf ? R.turf(q[2]) : 0;
        put(q[1], q[2], q[3]);
        if (q[4] === 1) LK.skirt(g, q[1], q[2] - cx, q[3] - cy);
      }
    LK.turf = 0;
  }

  D.frame = (g, vw, vh, light) => {
    const { cx, cy } = aim(vw, vh);
    D.cx = cx;
    D.cy = cy;
    const seen = (x, y, m = 70) => x > cx - m && x < cx + vw + m && y > cy - 20 && y < cy + vh + m + 30,
      put = (im, x, y) => pen.drawImage(im, Math.round(x - cx - im.width / 2), Math.round(y - cy - im.height + 1)),
      h = R.hour,
      SUN = LK.sun(h, LK.dull());
    LK.begin(!warmed);
    warmed = 1;
    const wet = clamp((S.wet - 0.2) * 1.3, 0, 0.95),
      full = S.wet > 0.6;
    groundAndWater({ cy, vh, cx, vw, g, wet, full, seen });
    const Q = [],
      c0 = Math.max(0, (cx / 256) | 0),
      c1 = Math.min(R.COLS - 1, ((cx + vw) / 256 + 1) | 0),
      r0 = Math.max(0, (cy / 256 - 0.3) | 0),
      r1 = Math.min(R.ROWS - 1, ((cy + vh + 90) / 256) | 0);
    SH.clear(vw, vh);
    R.near = R.road(R.x, R.y);
    gatherCountry({ r0, r1, c0, c1, seen, Q });
    gatherBuilt({ seen, Q, cx, vw, cy });
    gatherMoving(seen, Q);
    paintList({ Q, SUN, cx, cy, g, h, vw, vh, put });
    for (const p of dust) {
      if (!seen(p.x, p.y, 20)) continue;
      const q = p.t / p.l,
        s = puffs[clamp(p.k + ((q * 3.2) | 0), 0, 5)][p.c];
      g.globalAlpha = 0.55 * (1 - q);
      g.drawImage(s, Math.round(p.x - cx - s.width / 2), Math.round(p.y - cy - p.z - s.height / 2));
    }
    g.globalAlpha = 1;
    const c = sky.tint(LK.light(h));
    if (S.rain) {
      c[0] *= 1 - 0.27 * S.rain;
      c[1] *= 1 - 0.17 * S.rain;
    }
    LK.grade(g, vw, vh, cx, cy, h, picture.time, c, {
      me: D.bare ? { x: -999, y: -999 } : R,
      lamp: 0,
      win: homely(Q, h),
      pools: LAMPS,
      moths: MOTHS,
      beam: beams,
      more: R.vern ? [[R.vern.x, R.vern.y]] : null,
    });
    if (S.rain && D.rain) D.rain(g, vw, vh, S.rain);
    return null;
  };
};
