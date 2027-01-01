// Outback: one picture of the station (D.frame), in order.
P.parts.stationDraw.frame = (picture) => {
  const {
    A,
    cam,
    clamp,
    D,
    damp,
    dust,
    flocks,
    gatherLife,
    gatherPlace,
    ground,
    H,
    hash,
    lightAndWeather,
    LK,
    markWhatsNear,
    paintList,
    patch,
    puffs,
    S,
    sg,
    SH,
    T,
    tile,
    W,
  } = picture;

  // repaint the ground that has changed: a few rows at a time as it gets wet or dries, and the tiles that have been eaten or grown
  function refresh() {
    {
      const w = Math.abs(damp() - picture.wetAt);
      if (w > 0.12) {
        picture.wetAt = damp();
        picture.row = H;
        patch(0, 0, W, H);
        S.stale.clear();
      } else if (picture.row < H) {
        patch(0, picture.row, W, picture.row + 6);
        picture.row += 6;
      } else if (w > 0.025) {
        picture.wetAt = damp();
        picture.row = 0;
      }
    }
    let left = 60;
    for (const k of S.stale) {
      if (left-- < 0) break;
      S.stale.delete(k);
      tile(k);
    }
  }

  // where the corner of the screen is on the station: on you, leaning towards the mob behind you
  function aim(vw, vh, dt) {
    const me = S.me,
      M = { x: me.x, y: me.y };
    if (S.order.length > 30) {
      let n = 0,
        a = 0,
        b = 0;
      for (let k = 0; k < S.order.length; k += 9) {
        a += S.x[S.order[k]];
        b += S.y[S.order[k]];
        n++;
      }
      M.x = a / n;
      M.y = b / n;
    }
    {
      const fx = me.x + clamp((M.x - me.x) * 0.45, -vw * 0.16, vw * 0.16),
        fy = me.y - 8 + clamp((M.y - me.y) * 0.45, -vh * 0.16, vh * 0.16),
        e = cam.set ? Math.min(1, dt * 3.2) : 1;
      cam.x += (fx - cam.x) * e;
      cam.y += (fy - cam.y) * e;
      cam.set = true;
    }
    const cx = Math.round(clamp(cam.x - vw / 2, 0, W * T - vw)),
      cy = Math.round(clamp(cam.y - vh / 2, 0, H * T - vh));
    return { cx, cy, me };
  }

  // the light on the dam, and Stav’s boat once you know him
  function water({ g, cx, cy, dt }) {
    g.fillStyle = '#efe3c6';
    for (let i = 0; i < 26; i++) {
      const a = hash(i, 1) * 6.28,
        r = Math.sqrt(hash(i, 2)) * 0.84,
        on = Math.sin(picture.time * (1 + hash(i, 4)) + i * 2);
      if (on > 0.35) {
        const x = S.dam.x + Math.cos(a) * r * S.dam.a - cx,
          y = S.dam.y + Math.sin(a) * r * S.dam.b - cy;
        g.fillRect(x | 0, y | 0, on > 0.8 ? 4 : 2, 1);
      }
    }
    if ((S.chats.stav || 0) >= 6) {
      picture.boatA += dt * 0.12;
      pen.to = g;
      pen.drawImage(
        A.boat,
        Math.round(S.dam.x + Math.cos(picture.boatA) * S.dam.a * 0.5 - cx - 19),
        Math.round(S.dam.y + Math.sin(picture.boatA) * S.dam.b * 0.42 - cy - 12 + Math.sin(picture.time * 1.4)),
      );
    }
  }

  const pen = LK.pen();
  pen.plain = 1;

  D.frame = (g, vw, vh, dt) => {
    refresh();
    const { cx, cy, me } = aim(vw, vh, dt);
    D.cx = cx;
    D.cy = cy;
    const seen = (x, y, m = 60) => x > cx - m && x < cx + vw + m && y > cy - 14 && y < cy + vh + m + 50;
    g.drawImage(ground, cx, cy, vw, vh, 0, 0, vw, vh);
    const SUN = LK.sun(S.clock.h, LK.dull());
    LK.begin(!picture.warmed);
    picture.warmed = 1;
    water({ g, cx, cy, dt });
    // shadows go down flat and all together, so a mob throws one shadow and not three hundred dark patches
    SH.clear(vw, vh);
    const h = S.clock.h,
      lean = clamp((h - 12.4) / 5.4, -1.15, 1.25),
      sh = (x, y, r, tall) => {
        if (SUN.day > 0.02) return;
        const k = lean * tall,
          w = r + Math.abs(k) * 0.5,
          n = Math.max(1, (r * 0.42) | 0);
        for (let q = -n; q <= n; q++) {
          const e = Math.sqrt(1 - (q / (n + 0.5)) ** 2) * w;
          sg.fillRect(Math.round(x - cx + k * 0.5 - e), Math.round(y - cy + q), Math.round(e * 2), 1);
        }
      };
    // V.pass: 0 while the shadows go down, 1 while the things themselves do. Outside of that it’s 1
    const V = { pass: 1 };
    const put = (im, x, y) => {
      if (!V.pass) LK.cast(sg, im, Math.round(x - cx), Math.round(y - cy), SUN);
      else {
        const at = [Math.round(x - cx - im.width / 2), Math.round(y - cy - im.height + 1)];
        g.drawImage(LK.lit(im, SUN), ...at);
        if (LK.stuff) LK.stamp(im, g.globalAlpha, at);
      }
    };
    // L0: everything that stands, as [how far down the screen its foot is, what kind of thing, the thing]
    const L0 = [];
    gatherPlace({ seen, L0, sh, lean, me });
    gatherLife({ sh, L0, me, put, g, cx, cy, seen, dt });
    markWhatsNear(g, cx, cy);
    paintList({ L0, V, g, SUN, h, vw, vh, cx, cy, put, me });
    for (const p of dust) {
      if (!seen(p.x, p.y, 20)) continue;
      const q = p.t / p.l,
        s = puffs[clamp(p.r + ((q * 2.2) | 0), 0, 3)][p.v];
      g.globalAlpha = 0.3 * (1 - q);
      g.drawImage(s, Math.round(p.x - cx - s.width / 2), Math.round(p.y - cy - p.z - s.height / 2));
    }
    g.globalAlpha = 1;
    for (const F of flocks) for (const b of F.b) if (b.up) put(A.galah.fly[Math.floor(b.t * 9 + b.a) & 1 ? 1 : 0][b.f], b.x, b.y - b.z);
    lightAndWeather({ h, g, vw, vh, cx, cy, me, seen, dt });
  };
};
