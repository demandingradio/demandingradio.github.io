// Outback: one picture of the street (D.town), in order.
P.parts.townDraw.town = (picture) => {
  const {
    A,
    box,
    clamp,
    D,
    DY,
    gatherFete,
    gatherPeople,
    gatherStreet,
    GLOW,
    hash,
    hex,
    LK,
    lush,
    MOTHS,
    pen,
    POLES,
    put,
    S,
    S2,
    SH,
    street,
    T,
    TH,
    town2,
    TW,
  } = picture;

  // the strings of bulbs: [from, to, how high, how far it hangs]. The pub’s are always up
  const STRINGS = {
      dance: [
        [560, 760, 158 + DY, 14],
        [560, 760, 250 + DY, 6],
      ],
      xmas: [[392, 590, 168 + DY, 12]],
    },
    strings = (f) => [[402, 572, 101 + DY, 5], ...((f && STRINGS[f.k]) || [])];

  // and as lights: every second one, or there’d be too many to add up
  const bulbs = (f, k) =>
    strings(f).flatMap(([x0, x1, y0, dip]) =>
      Array.from({ length: 11 }, (_, n) => {
        const i = n * 2 + 1;
        return [x0 + ((x1 - x0) * i) / 22, y0 + 2 + Math.sin(((i % 11) / 11) * Math.PI) * dip, 15, 0.7 * k, hex(GLOW[i % 4]).join(',')];
      }),
    );

  // the light of the hour, lamps, strings of bulbs, rain
  function lightAndWeather({ g, vw, vh, cx, cy, me, f, seen }) {
    const h1 = S.clock.h,
      c1 = S2.tint(LK.light(h1)),
      night = LK.dusk(h1);
    if (S.rain) {
      c1[0] *= 1 - 0.3 * S.rain;
      c1[1] *= 1 - 0.2 * S.rain;
    }
    LK.grade(g, vw, vh, cx, cy, h1, picture.time, c1, {
      me,
      lamp: S.lamp,
      win: town2.windows,
      pools: [
        ...POLES,
        ...(f && f.k === 'dance' ? [[658, 214 + DY, 130, 0.8]] : []),
        ...(f && f.k === 'xmas' ? [[489, 214 + DY, 120, 0.8]] : []),
        ...(T.field ? T.field.lights() : []),
      ],
      moths: MOTHS,
      glow: [...T.field.glow(picture.time), ...(night > 0.02 || f ? bulbs(f, Math.max(night, 0.15)) : [])],
      field: T.field.pale,
    });
    S2.over(g, vw, vh, cx, cy);
    T.field.over(g, cx, cy, picture.time);
    const string = (x0, x1, y0, dip) => {
      for (let i = 0; i <= 22; i++) {
        const x = x0 + ((x1 - x0) * i) / 22,
          y = y0 + Math.sin(((i % 11) / 11) * Math.PI) * dip;
        if (!seen(x)) continue;
        const c = GLOW[i % 4];
        box(g, Math.round(x - cx), Math.round(y - cy), 2, 3, c);
        if (night > 0.02) LK.pool(g, x - cx, y - cy + 1, 9, hex(c).join(','), 0.35 * night, 1);
      }
      g.globalCompositeOperation = 'source-over';
    };
    if (night > 0 || f) for (const s of strings(f)) string(...s);
    if (S.rain) D.rain(g, vw, vh, S.rain);
    return null;
  }

  D.town = (g, vw, vh) => {
    const me = T.me,
      r = T.race;
    let fx = me.x,
      fy = me.y - 44 + clamp((me.x - 1330) / 160, 0, 1) * clamp((me.y - 440) / 60, 0, 1) * 68;
    if (r) {
      fx = Math.max(...r.x) - 40;
      fy = 270 + DY;
    }
    if (!D.set) {
      D.x = fx;
      D.y = fy;
      D.set = 1;
    }
    const e = 1 - 0.92 ** clamp((picture.time - (D.at || 0)) * 60, 0, 6); // by the clock, so it’s the same on a fast screen
    D.at = picture.time;
    D.x += (fx - D.x) * e;
    D.y += (fy - D.y) * e;
    const cx = Math.round(vw >= TW ? (TW - vw) / 2 : clamp(D.x - vw / 2, 0, TW - vw)),
      cy = Math.round(vh >= TH ? (TH - vh) / 2 : clamp(D.y - vh / 2, 0, TH - vh)),
      f = T.fete,
      seen = (x, m = 100) => x > cx - m && x < cx + vw + m;
    D.cx = cx;
    D.cy = cy;
    box(g, 0, 0, vw, vh, '#ca764a');
    g.drawImage(street, -cx, -cy);
    const gr = Math.max(S.wet, S.green ? S.green() : 0);
    if (gr > 0.3) {
      g.globalAlpha = Math.min(0.8, gr);
      g.drawImage(lush, -cx, -cy);
      g.globalAlpha = 1;
    }
    const SUN = LK.sun(S.clock.h, LK.dull());
    LK.begin(!picture.warmed);
    picture.warmed = 1;
    g.save();
    g.translate(-cx, -cy);
    // (with the new light the puddles are its job)
    if (S.wet > 0.75 && !(LK.solid && LK.lightable()))
      for (let i = 0; i < 9; i++) {
        const x = 100 + hash(i, 21) * 1100,
          y = 192 + DY + hash(i, 22) * 44;
        for (let j = -4; j <= 4; j++) {
          const w = Math.sqrt(1 - (j / 5) ** 2) * (12 + hash(i, 23) * 12);
          box(g, x - w, y + j, w * 2, 1, j < -1 ? '#8f6a70' : '#d59a86');
        }
      }
    if (T.field) T.field.under(g, seen, picture.time);
    // Q: everything that stands, as [how far down its foot is, what draws it]. They all draw with the pen, which goes round twice: shadows, then the things
    const skirt = (im, x, y) => {
        if (!pen.shade) LK.skirt(g, im, x, y);
      },
      Q = [];
    gatherStreet({ seen, Q, skirt, f });
    if (T.field) T.field.show(Q, pen, seen, picture.time, put, skirt);
    Q.push([T.ute[1] + 1, () => put(pen, A.ute, T.ute[0], T.ute[1] + 1)]);
    town2.bits(pen, Q, seen, f);
    gatherFete({ f, Q, seen, g, r });
    gatherPeople({ seen, Q, me, f });
    // first the shadows, then the things. After dark it’s the moon’s, short and faint
    Q.sort((a, b) => a[0] - b[0]);
    SH.clear(vw, vh);
    pen.sun = SUN;
    pen.to = SH.g;
    pen.shade = 1;
    for (const o of Q) {
      pen.foot(o[0], cx, cy);
      o[1]();
    }
    pen.shade = 0;
    SH.lay(g, SUN, S.clock.h, 1, cx, cy);
    LK.clouds(g, vw, vh, cx, cy, picture.time, SUN, 1, cx, cy);
    pen.to = g;
    for (const o of Q) o[1]();
    g.restore();
    lightAndWeather({ g, vw, vh, cx, cy, me, f, seen });
  };
};
