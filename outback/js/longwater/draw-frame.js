// Outback: one picture of Longwater (D.frame), in order: ground, river, shadows, everything that stands, light, rain.
P.parts.longwaterDraw.frame = (picture) => {
  const { ahead, boat, clamp, D, gather, K, lights, LK, moths, onRiver, pen, pools, put, R, S, SH, sky, square, T, water, windows, Z } = picture;

  let warmed = 0;

  D.tick = (dt) => {
    picture.time += dt;
  };

  D.frame = (g, vw, vh) => {
    const me = T.me,
      fx = me.x,
      fy = me.y - 34;
    if (!D.set) {
      D.x = fx;
      D.y = fy;
      D.set = 1;
    }
    const e = 1 - 0.92 ** clamp((picture.time - (D.at || 0)) * 60, 0, 6); // by the clock, so it’s the same on a fast screen
    D.at = picture.time;
    D.x += (fx - D.x) * e;
    D.y += (fy - D.y) * e;
    const cx = Math.round(clamp(D.x - vw / 2, 0, R.W - vw)),
      cy = Math.round(clamp(D.y - vh / 2, 0, R.H - vh)),
      seen = (x, y, m = 60, up = 60) => x > cx - m && x < cx + vw + m && y > cy - 8 && y < cy + vh + up;
    D.cx = cx;
    D.cy = cy;
    for (let j = (cy / K) | 0; j <= (cy + vh) / K; j++)
      for (let i = (cx / K) | 0; i <= (cx + vw) / K; i++) if (i * K < R.W && j * K < R.H) g.drawImage(square(i, j)[0], i * K - cx, j * K - cy);
    ahead(cx, cy, vw, vh);
    water(g, vw, vh, cx, cy);
    const SUN = LK.sun(S.clock.h, LK.dull());
    LK.begin(!warmed);
    warmed = 1;
    const Q = [];
    gather({ Q, cx, cy, vw, vh, seen, me });
    onRiver(Q, seen);
    Q.sort((a, b) => a[0] - b[0]);
    SH.clear(vw, vh);
    pen.sun = SUN;
    g.save();
    g.translate(-cx, -cy);
    pen.to = SH.g;
    pen.shade = 1;
    for (const q of Q) {
      if (q[4] === 3) continue;
      pen.foot(q[0], cx, cy);
      if (typeof q[1] === 'function') q[1]();
      else put(q[1], q[2], q[3]);
    }
    pen.shade = 0;
    SH.lay(g, SUN, S.clock.h, 1, cx, cy);
    LK.clouds(g, vw, vh, cx, cy, picture.time, SUN, 1, cx, cy);
    pen.to = g;
    for (const q of Q) {
      if (typeof q[1] === 'function') {
        q[1]();
        continue;
      }
      LK.turf = q[4] === 1 ? 1 : 4;
      // you’re round the back of it: it goes thin, so you can see yourself
      const im = q[1],
        hid = im.deep && me.y < q[3] - 20 && me.y > q[3] - im.height + 6 && Math.abs(me.x - q[2]) < im.width / 2 + 2;
      if (hid) g.globalAlpha = 0.48;
      put(im, q[2], q[3]);
      g.globalAlpha = 1;
      if (q[4] === 1) LK.skirt(g, q[1], q[2], q[3]);
    }
    LK.turf = 0;
    g.restore();
    const h = S.clock.h,
      c = sky.tint(LK.light(h));
    if (S.rain) {
      c[0] *= 1 - 0.3 * S.rain;
      c[1] *= 1 - 0.2 * S.rain;
    }
    if (LK.dusk(h) > 0.01) lights();
    LK.grade(g, vw, vh, cx, cy, h, picture.time, c, { me, lamp: S.lamp, win: LK.solid && LK.lightable() ? [...windows, ...boat] : windows, pools, moths });
    sky.over(g, vw, vh, cx, cy);
    if (S.rain) Z.rain(g, vw, vh, S.rain);
    return null;
  };
};
