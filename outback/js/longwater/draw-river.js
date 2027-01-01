// Outback: Longwater’s river: the light on it, the wharf, the paddle steamer, boats and birds, and the rails of the bridges.
P.parts.longwaterDraw.river = (picture) => {
  const { A, box, hash, N, OUT, pen, R } = picture;

  // straight on to the ground: glints, and a line of light at the edge
  function water(g, vw, vh, cx, cy) {
    const t = picture.time;
    if (cy > N.river.y + 190 || cy + vh < N.river.y - 190) return;
    for (let i = 0; i < 150; i++) {
      const x = cx + ((((hash(i, 41) * (vw + 60) + t * (5 + hash(i, 44) * 9) - cx) % (vw + 60)) + vw + 60) % (vw + 60)) - 30,
        y = R.mid(x) + (hash(i, 42) - 0.5) * 1.8 * R.half(x),
        b = Math.sin(t * 1.6 + i * 1.9);
      if (b < 0 || R.bridge(x, 8)) continue;
      g.fillStyle = b > 0.65 ? '#e6f2ea' : '#a9cac6';
      g.fillRect(Math.round(x - cx), Math.round(y - cy), 3 + ((hash(i, 9) * 9) | 0), 1);
    }
    for (let x = 0; x < vw; x++) {
      const wx = x + cx;
      if (hash(wx >> 1, 8) < 0.5 || R.bridge(wx)) continue;
      const m = R.mid(wx) - cy,
        h = R.half(wx) - 3 + Math.sin(t * 1.2 + wx * 0.3) * 1.5;
      g.fillStyle = '#dfe8d8';
      g.fillRect(x, Math.round(m - h), 1, 1);
      g.fillRect(x, Math.round(m + h), 1, 1);
    }
    wharf(g, cx, cy, vw);
  }

  // timber, out over the water, with the steamer tied up at it
  const [X0, Y0, X1, Y1] = N.wharf;

  function wharf(g, cx, cy, vw) {
    if (X1 < cx - 10 || X0 > cx + vw + 10) return;
    const x = X0 - cx,
      y = Y0 - cy,
      w = X1 - X0,
      h = Y1 - Y0;
    for (let i = 6; i < w; i += 32) {
      box(g, x + i, y + h - 2, 9, 18, OUT);
      box(g, x + i + 1, y + h - 2, 7, 17, '#6b4d3c');
      box(g, x + i + 1, y + h - 2, 2, 17, '#a07a58');
    }
    box(g, x - 1, y - 1, w + 2, h + 6, OUT);
    box(g, x, y + h, w, 4, '#8a6040');
    for (let i = 0; i < w; i += 7) {
      const k = hash(i, 6);
      box(g, x + i, y, 6, h, k > 0.66 ? '#cfa678' : k > 0.33 ? '#c1966a' : '#b3885e');
      box(g, x + i, y, 1, h, '#dfbc90');
      box(g, x + i + 2, y + 6, 1, 1, '#6b4d3c');
      box(g, x + i + 2, y + h - 8, 1, 1, '#6b4d3c');
    }
  }

  function onRiver(Q, seen) {
    const bob = Math.sin(picture.time * 1.1) > 0 ? 1 : 0;
    if (seen(1858, 1072, 150, 120)) {
      Q.push([1060, A.lw.steamer, 1858, 1066 + bob, 3]);
      // its smoke
      for (let i = 0; i < 6; i++) {
        const u = (picture.time * 0.22 + i / 6) % 1;
        Q.push([
          1061,
          () => {
            const c = pen.to;
            if (pen.shade) return;
            c.globalAlpha = 0.5 * (1 - u);
            const r = 2 + u * 6,
              x = 1855 + u * 26 + Math.sin(u * 7 + i) * 3,
              y = 968 - u * 44;
            box(c, Math.round(x - r), Math.round(y - r * 0.7), Math.round(r * 2), Math.round(r * 1.4), '#e8dfd6');
            box(c, Math.round(x - r * 0.7), Math.round(y - r), Math.round(r * 1.4), Math.round(r * 2), '#f4eee6');
            c.globalAlpha = 1;
          },
          0,
          0,
          3,
        ]);
      }
    }
    [
      [1700, 1012, 0],
      [1652, 1002, 1],
      [1610, 1014, 2],
      [930, 1196, 1],
      [985, 1202, 0],
      [3380, 1202, 2],
    ].forEach(([x, y, k], i) => {
      if (seen(x, y, 40, 30)) Q.push([y, A.lw.dinghy[k], x, y + (Math.sin(picture.time * 1.3 + i * 2) > 0 ? 1 : 0), 3]);
    });
    for (const b of R.ducks)
      if (seen(b.x, b.y, 30, 40)) {
        const im = (b.big ? A.lw.pelican : A.lw.duck)[0][b.v > 0 ? 0 : 1];
        Q.push([b.y, im, b.x, b.y, 3]);
        Q.push([
          b.y + 1,
          () => {
            if (pen.shade) return;
            box(pen, Math.round(b.x - b.v * 14 - 5), Math.round(b.y + 1), 10, 1, '#cfe4de');
            box(pen, Math.round(b.x - 6), Math.round(b.y + 1), 13, 1, '#e6f2ea');
          },
          0,
          0,
          3,
        ]);
      }
    // the bridges’ rails, a post at a time, so you’re behind the ones below you and in front of the ones above
    for (const [bx, hw, kind] of N.bridges) {
      if (!seen(bx, N.river.y, 90, 330)) continue;
      const big = kind === 'big',
        y0 = Math.round(R.mid(bx) - R.half(bx)) - 30,
        y1 = Math.round(R.mid(bx) + R.half(bx)) + 34,
        gap = big ? 26 : 20;
      for (let y = y0; y <= y1; y += gap)
        for (const s of [-1, 1]) {
          const x = bx + s * (hw + 1),
            end = y === y0 || y + gap > y1;
          if (!seen(x, y, 20, 60)) continue;
          Q.push([
            y,
            () => {
              if (big && end) {
                box(pen, x - 7, y - 34, 15, 35, OUT);
                box(pen, x - 6, y - 33, 13, 33, '#e4cfa6');
                box(pen, x - 6, y - 33, 4, 33, '#f6e8ca');
                box(pen, x - 8, y - 37, 17, 5, OUT);
                box(pen, x - 7, y - 36, 15, 3, '#f6e8ca');
                box(pen, x - 3, y - 45, 7, 8, OUT);
                box(pen, x - 2, y - 44, 5, 6, '#fff3c0');
                return;
              }
              const c = big ? ['#3f7a68', '#7fb8a0'] : ['#e8dcc4', '#fffaf0'];
              if (!end) {
                box(pen, x - 1, y - 17, 3, gap + 1, OUT);
                box(pen, x, y - 17, 2, gap + 1, c[0]);
                box(pen, x, y - 17, 1, gap + 1, c[1]);
              }
              box(pen, x - 2, y - 19, 5, 20, OUT);
              box(pen, x - 1, y - 18, 3, 18, c[0]);
              box(pen, x - 1, y - 18, 1, 18, c[1]);
            },
            0,
            0,
            0,
          ]);
        }
    }
  }

  Object.assign(picture, { water, onRiver });
};
