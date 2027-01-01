// Outback: the light over a whole outdoor picture (K.grade), and darker edges.
P.parts.look.evening = (light) => {
  const { can, clamp, hash, K, keep, mix, pool, S, spill } = light;

  const GOLD = [255, 190, 110];

  // how much of the light is the sun’s, or the moon’s, and what colour the sky is, for whatever it shines in
  const sunAndSky = (h, sun, dusk) => {
    const dull = K.dull(),
      red = clamp(sun.low, 0, 1),
      hue = [0, 1, 2].map((i) => mix(mix([255, 244, 214][i], [255, 176, 88][i], red), [170, 190, 255][i], dusk)),
      day = [0, 1, 2].map((i) => mix([172, 214, 232][i], [198, 206, 212][i], dull));
    return {
      sun: [sun.lean, sun.long, mix(0.5 + 0.18 * red, 0.42, dusk) * (1 - dull * 0.8), hue],
      sky: [0, 1, 2].map((i) => mix(mix(day[i], [255, 168, 128][i], red * 0.8), [128, 138, 188][i], dusk)),
    };
  };

  // ---------- the whole picture, once everything's in it ----------
  // L.win: windows, [x, y, w, h, where the wall meets the ground, how bright]. L.pools: [x, y, r, how bright, colour]. L.lamp: is there a lantern in your hand. L.moths: where they'd go
  const [night, ng] = can(8, 8),
    fit = (vw, vh) => {
      if (night.width !== vw || night.height !== vh) {
        night.width = vw;
        night.height = vh;
      }
      ng.setTransform(1, 0, 0, 1, 0, 0);
      ng.globalAlpha = 1;
      ng.globalCompositeOperation = 'source-over';
    };

  K.grade = (g, vw, vh, cx, cy, h, time, c, L) => {
    const sun = K.sun(h, K.dull()),
      dusk = K.dusk(h),
      me = L.me,
      lamp = L.lamp,
      fl = 1 + Math.sin(time * 9) * 0.02 + Math.sin(time * 23) * 0.015,
      seen = (x, y, m) => x > cx - m && x < cx + vw + m && y > cy - m && y < cy + vh + m,
      win = dusk > 0.02 ? (L.win || []).filter((w) => seen(w[0] + w[2] / 2, w[4], 90)) : [],
      pools = dusk > 0.02 ? (L.pools || []).filter((p) => seen(p[0], p[1], p[2])) : [];
    // the new light works it out itself from this same map of the lamps, at half brightness so there’s room above
    const solid = K.solid && !!K.stuff,
      half = solid ? 0.5 : 1;
    fit(vw, vh);
    ng.fillStyle = `rgb(${c.map((v) => Math.round(v * half))})`;
    ng.fillRect(0, 0, vw, vh);
    if (dusk > 0.02 || lamp) {
      ng.globalCompositeOperation = 'lighter';
      for (const [x, y, w, hh, foot, k = 1] of win) {
        const X = x + w / 2 - cx,
          up = foot - y - hh > 40;
        pool(ng, X, (up ? y + hh / 2 : foot + 4) - cy, up ? 44 : 78, '255,170,86', (up ? 0.4 : 0.5) * dusk * fl * k * half);
        if (!up) spill(ng, X, foot - 6 - cy, w, 64, 0.62 * dusk * k * half, (X - vw / 2) / vw);
      }
      for (const [x, y, r, k, col] of pools) pool(ng, x - cx, y - cy, r, col || '255,180,100', k * dusk * fl * half);
      pool(ng, me.x - cx, me.y - cy - 8, lamp ? 104 : 34, '255,190,112', (lamp ? 0.8 * Math.max(dusk, 0.2) * fl : 0.2 * dusk) * half);
      if (L.beam) L.beam(ng, dusk, half);
    }
    // what has a light of its own at any hour, only in the new light: a fire, a shot, an opal coming up out of the bucket
    const own = (solid && L.glow) || [];
    if (own.length) {
      ng.globalCompositeOperation = 'lighter';
      for (const [x, y, r, k, col] of own) pool(ng, x - cx, y - cy, r, col, k * half);
    }
    const lit =
      solid &&
      K.relight(g, vw, vh, {
        ...sunAndSky(h, sun, dusk),
        air: c,
        map: dusk > 0.02 || lamp || own.length ? night : null,
        cx,
        cy,
        time,
        wet: clamp(Math.max(S.rain, S.wet - 0.35), 0, 1),
        rain: S.rain,
        flash: K.flash ? K.flash() : 0,
        eye: [me.x, me.y],
        field: L.field,
        shade: K.dark,
        lamps: [
          ...win.map(([x, y, w, hh, foot, k = 1]) =>
            foot - y - hh > 40
              ? [x + w / 2 - cx, y + hh / 2 - cy, 14, 44, GOLD, 0.5 * dusk * k, w / 3]
              : [x + w / 2 - cx, foot + 1 - cy, 20, 84, GOLD, 0.9 * dusk * k, w / 2.4],
          ),
          ...pools.map(([x, y, r, k, col]) => [x - cx, y - cy, 26, r * 1.1, col ? col.split(',') : GOLD, k * dusk, 2.5]),
          ...(lamp ? [[me.x - cx + 6, me.y - cy - 8, 18, 110, GOLD, Math.max(dusk, 0.2) * fl, 3]] : []),
          ...own.map(([x, y, r, k, col]) => [x - cx, y - cy, 18, r, col.split(','), k, 2]),
          ...(L.more && dusk > 0.02 ? L.more.map(([x, y]) => [x - cx, y - cy - 4, 12, 160, GOLD, 0.7 * dusk, 4]) : []),
          ...(L.beam && dusk > 0.02 ? [[me.x - cx, me.y - cy - 4, 12, 210, GOLD, 0.8 * dusk, 4]] : []),
        ],
      });
    if (!lit) {
      if (half < 1) {
        // (the card’s been taken away this very moment: the map at its full brightness, this once)
        ng.globalCompositeOperation = 'lighter';
        ng.drawImage(night, 0, 0);
      }
      g.globalCompositeOperation = 'multiply';
      g.drawImage(night, 0, 0);
    }
    // the low sun: gold from the side it's on, violet on the other
    if (sun.low > 0.02 && sun.day > 0.05) {
      const k = Math.min(1, sun.low) * sun.day,
        R = sun.lean > 0,
        q = g.createLinearGradient(R ? 0 : vw, vh * 0.2, R ? vw : 0, vh * 0.8);
      q.addColorStop(0, `rgba(255,186,84,${0.42 * k})`);
      q.addColorStop(0.45, `rgba(255,140,80,${0.2 * k})`);
      q.addColorStop(1, 'rgba(90,30,120,0)');
      g.globalCompositeOperation = 'screen';
      g.fillStyle = q;
      g.fillRect(0, 0, vw, vh);
      const p = g.createLinearGradient(R ? vw : 0, vh, R ? vw * 0.35 : vw * 0.65, vh * 0.3);
      p.addColorStop(0, `rgba(196,150,214,${0.5 * k})`);
      p.addColorStop(1, 'rgba(255,255,255,0)');
      g.globalCompositeOperation = 'multiply';
      g.fillStyle = p;
      g.fillRect(0, 0, vw, vh);
      g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 34; i++) {
        const x = ((hash(i, 81) * vw * 1.2 + time * (5 + hash(i, 82) * 9)) % (vw + 20)) - 10,
          y = (hash(i, 83) * vh + Math.sin(time * 0.5 + i * 2) * 9 + vh) % vh,
          a = (0.5 + 0.5 * Math.sin(time * 1.3 + i * 3)) * 0.6 * k;
        g.fillStyle = `rgba(255,200,120,${a.toFixed(2)})`;
        g.fillRect(x | 0, y | 0, 1 + (i & 1), 1);
      }
    }
    if (dusk > 0.02) {
      // red dirt goes brown in the dark if you let it. It ought to go blue
      g.globalCompositeOperation = 'screen';
      g.fillStyle = `rgba(34,40,112,${0.5 * dusk})`;
      g.fillRect(0, 0, vw, vh);
      g.globalCompositeOperation = 'multiply';
      g.fillStyle = `rgba(150,160,235,${0.4 * dusk})`;
      g.fillRect(0, 0, vw, vh);
      g.globalCompositeOperation = 'lighter';
      for (const [x, y, w, hh, foot, k = 1] of win) {
        const X = x + w / 2 - cx,
          Y = y - cy,
          up = foot - y - hh > 40;
        g.fillStyle = `rgba(255,150,30,${0.5 * dusk * fl * k})`;
        g.fillRect(Math.round(x - cx), Y, w, hh);
        g.fillStyle = `rgba(255,200,70,${0.24 * dusk * k})`;
        g.fillRect(Math.round(x - cx + w * 0.16), Y + ((hh * 0.3) | 0), Math.round(w * 0.5), Math.round(hh * 0.55));
        pool(g, X, Y + hh / 2, 40, '255,150,60', 0.18 * dusk * k, 1);
        if (!up) spill(g, X, foot + 4 - cy, w, 54, 0.26 * dusk * k, (X - vw / 2) / vw);
      }
      for (const [x, y, r, k, col] of pools) pool(g, x - cx, y - cy, r, col || '255,150,60', k * 0.34 * dusk);
      if (lamp) {
        pool(g, me.x - cx, me.y - cy - 6, 112, '255,150,34', 0.27 * dusk * fl);
        pool(g, me.x - cx, me.y - cy - 6, 46, '255,180,70', 0.08 * dusk * fl);
      }
      if (L.beam) L.beam(g, dusk, 0);
      const mo = (L.moths || []).filter((m) => seen(m[0], m[1], 20));
      for (const [n, [x, y]] of mo.entries())
        for (let i = 0; i < 5; i++) {
          const a = time * (1.7 + hash(i, 5 + n)) + i * 2,
            r = 5 + 8 * hash(i, 6 + n) + Math.sin(time * 3 + i) * 4;
          g.fillStyle = `rgba(255,232,180,${0.75 * dusk})`;
          g.fillRect(Math.round(x - cx + Math.cos(a) * r * 1.3), Math.round(y - cy + Math.sin(a * 1.3) * r * 0.8), 1, 1);
        }
    }
    K.edge(g, vw, vh);
  };

  // darker at the edges of the picture, only just
  K.edge = (g, vw, vh, k = 0.34) => {
    const im = keep('v' + vw + 'x' + vh + k, () => {
      const [c, b] = can(vw, vh),
        v = b.createRadialGradient(vw / 2, vh / 2, vh * 0.45, vw / 2, vh / 2, vw * 0.66);
      v.addColorStop(0, 'rgba(255,255,255,0)');
      v.addColorStop(1, `rgba(120,70,110,${k})`);
      b.fillStyle = v;
      b.fillRect(0, 0, vw, vh);
      return c;
    });
    g.globalCompositeOperation = 'multiply';
    g.drawImage(im, 0, 0);
    g.globalCompositeOperation = 'source-over';
  };

  Object.assign(light, { night, ng, fit });
};
