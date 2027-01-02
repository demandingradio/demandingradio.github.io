// Outback: the light in a room, and drawing what stands in it, shadows first.
P.parts.look.indoors = (light) => {
  const { clamp, fit, hash, K, mix, ng, night, pool } = light;

  // ---------- indoors. R: the room, [x, y, w, h] on the screen, and where its floor starts. L.win: [x, y, w], the foot of each window. L.lamps: [x, y, r, how bright, colour] ----------
  K.INSUN = { lean: 0.22, long: 0.13, day: 1, low: 0 };

  // the sun through each window, lying on the floor: four panes of it, in flat steps with hard edges. Drawn before anything stands there, so it’s on the boards and never over the furniture
  K.sunlit = (g, win, F, h) => {
    const day = (1 - K.dusk(h)) * (1 - K.dull() * 0.85),
      low = K.sun(h, K.dull()).low;
    if (day < 0.1) return;
    g.globalCompositeOperation = 'lighter';
    for (const [x, y, w] of win) {
      if (!w) continue;
      const lean = clamp((h - 12) / 6, -1, 1) * -0.55,
        half = Math.round(w * 0.5);
      for (let j = 0; j < 38; j++) {
        if (j > 17 && j < 21) continue; // the bar across
        const k = (0.2 + low * 0.1) * day * (j < 18 ? 1 : 0.72),
          x0 = Math.round(x + lean * (j + 12)) - half,
          y0 = Math.max(F + 6, y + 28) + j;
        g.fillStyle = `rgba(255,${low > 0.3 ? 176 : 206},${low > 0.3 ? 96 : 136},${k.toFixed(3)})`;
        g.fillRect(x0, y0, half - 1, 1);
        g.fillRect(x0 + half + 2, y0, half - 1, 1);
      }
    }
    g.globalCompositeOperation = 'source-over';
  };

  // L.crisp: nothing soft laid over the top of things (INTERIORS.md, rule 6). Their own sun goes down first, with K.sunlit
  K.indoors = (g, vw, vh, [X, Y, W, H, F], h, time, L) => {
    const wet = K.dull(),
      dusk = K.dusk(h),
      day = 1 - dusk,
      low = K.sun(h, wet).low,
      fl = 1 + Math.sin(time * 7) * 0.02;
    const solid = K.solid && !!K.stuff,
      half = solid ? 0.5 : 1;
    fit(vw, vh);
    const am = [
      [232, 210, 202],
      [124, 102, 148],
    ];
    const air = [0, 1, 2].map((i) => mix(am[0][i], am[1][i], dusk));
    ng.fillStyle = `rgb(${air.map((v) => Math.round(v * half))})`;
    ng.fillRect(0, 0, vw, vh);
    ng.globalCompositeOperation = 'lighter';
    for (const [x, y] of L.win || []) {
      pool(ng, X + x, Y + y + 34, 92, low > 0.3 ? '255,170,90' : '255,226,180', (0.52 - wet * 0.2) * day * half);
    }
    // what has a light of its own, only in the new light: a sign, a fridge, the sun through coloured glass
    if (solid) for (const [x, y, r, k, c] of L.glow || []) pool(ng, X + x, Y + y, r, c, k * half, 0.85);
    for (const [x, y, r, k, c] of L.lamps || []) pool(ng, X + x, Y + y, r, c || '255,186,104', k * mix(0.3, 1, dusk) * fl * half, 0.85);
    const lit =
      solid &&
      K.relight(g, vw, vh, {
        sun: [0.5, 0.2, mix(0.3, 0.12, dusk), [255, 236, 206]],
        sky: mix(0, 1, dusk) > 0.5 ? [150, 130, 190] : [220, 226, 232],
        air,
        map: night,
        cx: -X,
        cy: -Y,
        time,
        inside: [X, X + W, Y + F, Y + H],
        gloss: L.gloss ?? 0.5,
        shade: K.dark,
        lamps: [
          ...(L.win || []).map(([x, y, w = 24]) => [
            X + x,
            Y + Math.max(F + 2, y + 20),
            26,
            104,
            low > 0.3 ? [255, 180, 104] : [255, 232, 196],
            0.8 * day * (1 - wet * 0.5),
            w / 2.4,
          ]),
          ...(L.glow || []).map(([x, y, r, k, c]) => [X + x, Y + y, 22, r, c.split(','), k * 0.9, 5]),
          // (a fire’s never in quite the same place twice)
          ...(L.lamps || []).map(([x, y, r, k, c]) => {
            const fire = c === '255,140,60' ? 1 : 0;
            return [
              X + x + fire * Math.sin(time * 11) * 2.5,
              Y + y + fire * Math.sin(time * 17) * 1.5,
              26,
              r * 1.05,
              (c || '255,186,104').split(','),
              k * mix(0.3, 1, dusk) * 0.8,
              4,
            ];
          }),
        ],
      });
    if (!lit) {
      if (half < 1) ng.drawImage(night, 0, 0);
      g.globalCompositeOperation = 'multiply';
      g.drawImage(night, 0, 0);
    }
    g.save();
    g.beginPath();
    g.rect(X, Y, W, H);
    g.clip();
    g.globalCompositeOperation = 'lighter';
    if (day > 0.05)
      for (const [x, y, w] of L.win || []) {
        const k = (0.17 + low * 0.13) * day * (1 - wet * 0.85),
          sl = clamp((h - 12) / 6, -1, 1) * -16,
          y0 = Math.max(F + 4, y + 26),
          n = 40;
        if (k < 0.01 || !w) continue;
        for (let j = 0; j < n && !L.crisp; j++) {
          const t = j / n,
            a = k * (1 - t * 0.75);
          if (j > n * 0.44 && j < n * 0.52) continue;
          const Q = w * (1 + t * 0.25),
            x0 = X + x + sl * (0.6 + t) - Q / 2;
          g.fillStyle = `rgba(255,${low > 0.3 ? 176 : 214},${low > 0.3 ? 96 : 150},${a.toFixed(3)})`;
          g.fillRect(Math.round(x0), Y + y0 + j, Math.round(Q * 0.46), 1);
          g.fillRect(Math.round(x0 + Q * 0.54), Y + y0 + j, Math.round(Q * 0.46), 1);
        }
        for (let j = 0; j < 46 && !L.crisp; j++) {
          g.fillStyle = `rgba(255,214,150,${(k * 0.16).toFixed(3)})`;
          g.fillRect(Math.round(X + x - w / 2 + ((sl * j) / 46) * 0.6), Y + y - 14 + j, w, 1);
        }
        for (let i = 0; i < 9; i++) {
          const u = (hash(i, x) + time * 0.012 * (1 + (i % 3))) % 1,
            a = 0.5 + 0.5 * Math.sin(time * 1.1 + i * 2.3);
          g.fillStyle = `rgba(255,236,196,${(a * k * 3).toFixed(2)})`;
          g.fillRect(Math.round(X + x + (hash(i, 4) - 0.5) * w * 1.6 + sl * u + Math.sin(time * 0.4 + i) * 5), Math.round(Y + y - 10 + u * 70), 1, 1);
        }
      }
    // (what’s light and not paint goes on top, added to whatever the boards are)
    if (lit && L.after) {
      g.translate(X, Y);
      L.after(g);
      g.translate(-X, -Y);
    }
    if (!L.crisp) for (const [x, y, r, k, c] of L.lamps || []) pool(g, X + x, Y + y, r * 0.8, c || '255,160,70', k * 0.2 * mix(0.35, 1, dusk) * fl, 0.85);
    g.restore();
    g.globalCompositeOperation = 'source-over';
    K.edge(g, vw, vh, 0.3);
  };

  // and the same twice-round for a room: shadows first, short ones, then the things
  const isheet = K.sheet(),
    ipen = K.pen();

  K.stage = (g, vw, vh, X, Y, Q, run, h) => {
    K.begin(0);
    isheet.clear(vw, vh);
    ipen.sun = K.INSUN;
    ipen.to = isheet.g;
    ipen.shade = 1;
    for (const q of Q)
      if (!q[2]) {
        ipen.foot(q[0], -X, -Y);
        run(ipen, q);
      }
    ipen.shade = 0;
    isheet.lay(g, K.INSUN, h, 0.6, -X, -Y);
    ipen.to = g;
    for (const q of Q) run(ipen, q);
  };

  // a shadow in the corners of a room, where the walls meet the floor
  K.corners = (g, x, y, w, h) => {
    for (let i = 0; i < 12; i++) {
      g.fillStyle = `rgba(48,16,30,${(0.17 * (1 - i / 12) ** 1.6).toFixed(3)})`;
      g.fillRect(x, y + i, w, 1);
      g.fillRect(x + i, y, 1, h);
      g.fillRect(x + w - 1 - i, y, 1, h);
      if (i < 7) g.fillRect(x, y + h - 1 - i, w, 1);
    }
  };
};
