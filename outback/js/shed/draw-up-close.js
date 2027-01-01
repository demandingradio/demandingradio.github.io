// Outback: the close-up panel: polishing an opal.
P.parts.shedDraw.upClose = (picture) => {
  const { A, B4, box, clamp, D, H, hash, OUT, oval, pic, S, ui } = picture;

  // ---------- up close ----------
  const panel = {};

  function frameUp(g, vw, vh) {
    const u = H.up,
      wid = 236,
      hi = 168,
      pw = Math.min(vw - 10, wid),
      ph = Math.min(vh - 8, hi),
      x0 = Math.round((vw - pw) / 2),
      y0 = Math.round((vh - ph) / 2),
      pop = clamp(u.t / 0.16, 0, 1),
      s = u.end > 1.32 ? clamp((1.5 - u.end) / 0.18, 0, 1) : pop;
    g.fillStyle = `rgba(24,12,18,${0.55 * s})`;
    g.fillRect(0, 0, vw, vh);
    if (s < 1) {
      const w = pw * s,
        h = ph * s;
      box(g, (vw - w) / 2, (vh - h) / 2, w, h, OUT);
      return;
    }
    D.panel = { x: x0, y: y0, w: pw, h: ph };
    ui.wood(g, x0, y0, pw, ph);
    const ix = x0 + 6,
      iy = y0 + 6,
      iw = pw - 12,
      ih = ph - 12,
      key = u.what === 'opal' ? 'o' : 's',
      bg =
        panel[key + iw + ih] ||
        (panel[key + iw + ih] = pic(iw, ih, (q) => {
          if (key === 'o') {
            for (let y = 0; y < ih; y++)
              for (let x = 0; x < iw; x++) {
                const d = Math.hypot((x - iw / 2) / iw, (y - ih / 2) / ih) * 5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.8;
                box(q, x, y, 1, 1, ['#5b3f6e', '#4a3260', '#3a2650', '#2b1c3e', '#20142e'][clamp(d | 0, 0, 4)]);
              }
            return;
          }
          for (let y = 0; y < ih - 34; y++)
            for (let x = 0; x < iw; x++) {
              const c = Math.hypot((x - iw * 0.42) / iw, (y - ih * 0.3) / ih) * 4.4 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5);
              box(q, x, y, 1, 1, ['#d9a878', '#c49063', '#a97650', '#8f6044', '#744c3a'][clamp(c | 0, 0, 4)]);
            }
          for (let x = 0; x < iw; x += 26) {
            box(q, x, 0, 1, ih - 34, '#6b4535');
            box(q, x + 1, 0, 1, ih - 34, '#e0b484');
          }
          for (let y = ih - 34; y < ih; y++) {
            const r = (y - ih + 34) % 9;
            box(q, 0, y, iw, 1, r === 8 ? '#4a2c22' : r === 0 ? '#e0b484' : r > 5 ? '#b3875a' : '#c69a6c');
          }
        }));
    g.save();
    g.beginPath();
    g.rect(ix, iy, iw, ih);
    g.clip();
    g.drawImage(bg, ix, iy);
    const wob = u.end
        ? Math.sin(u.end * 38) * 3 * Math.max(0, 1 - u.end * 1.7)
        : u.kick > 0
          ? Math.sin(u.kick * 40) * 1.6
          : u.on > 0.4
            ? Math.sin(picture.time * 34) * 0.5
            : 0,
      breathe = Math.sin(picture.time * 2.2) > 0.5 ? 1 : 0,
      hopY = u.end ? -Math.abs(Math.sin(Math.min(1, u.end * 2.2) * Math.PI)) * 7 : 0,
      bx = Math.round(x0 + (pw - u.pic.w) / 2 + wob),
      by = Math.round(y0 + 23 + breathe + hopY);
    D.up = [bx, by];
    const gy = by + 110 - breathe - hopY;
    if (key === 's') oval(g, bx + 78, gy, 62, 6, 'rgba(60,26,26,.32)');
    g.drawImage(u.pic.base, bx, by);
    if (!u.milk) g.drawImage(u.pic.over, bx, by);
    if (u.blink < 0 && u.i >= 0 && u.what !== 'nest') {
      const e = { sheep: [121, 27, 5, 6, '#e3c1a8'], cow: [125, 25, 6, 7, '#dcc3aa'], camel: [127, 13, 5, 6, '#c9985f'], emu: [116, 7, 6, 6, '#40343a'] }[
        u.what
      ];
      if (e) {
        box(g, bx + e[0], by + e[1], e[2], e[3], u.what === 'sheep' && u.i === S.DUCHESS ? '#66525a' : e[4]);
        box(g, bx + e[0], by + e[1] + e[3] - 2, e[2], 1, OUT);
      }
    }
    // what's on the floor
    if (u.C.tool === 'shear') {
      const n = clamp(u.cut / u.pic.n, 0, 1) * (u.end ? 1 : 0.9);
      if (n > 0.05) {
        const w = Math.round(56 * (0.4 + n * 1.5)),
          h = Math.round(22 * (0.3 + n * 1.1));
        g.drawImage(A.fleeceOut, (bx + 74 - w / 2) | 0, gy + 9 - h, w, h);
      }
    } else if (u.C.tool === 'comb')
      for (let i = 0; i < Math.min(40, u.pile); i++) box(g, bx + 20 + hash(i, 3) * 116, gy + 2 + hash(i, 4) * 8, 5, 1, i % 2 ? '#6f5a4c' : '#c9ad95');
    else
      for (let i = 0; i < Math.min(90, u.pile); i++)
        box(g, bx + 10 + hash(i, 3) * 136, gy + 2 + hash(i, 4) * 9, 2, 1, u.C.tool === 'hand' ? '#e6c078' : key === 'o' ? '#b39b86' : '#cf9263');
    for (const q of u.fell) {
      const X = (bx + q.x) | 0,
        Y = (by + q.y) | 0;
      if (u.C.tool === 'shear') g.drawImage(A.wool[q.v], X - 4, Y - 4);
      else if (u.C.tool === 'comb') {
        box(g, X - 3, Y, 7, 1, '#54423a');
        box(g, X - 2, Y - 1, 5, 1, '#c9ad95');
      } else if (u.C.tool === 'hand') box(g, X, Y, 6, 1, q.v % 2 ? '#e6c078' : '#c99a52');
      else box(g, X, Y, 2, 2, key === 'o' ? (q.v % 2 ? '#d0b89f' : '#8f7a6a') : q.v % 2 ? '#e2ad7c' : '#b3774e');
    }
    if (u.milk && !u.end) {
      const px = bx + 78,
        py = gy + 2;
      const fl = Math.round(u.fill * 14);
      box(g, px - 15, py - 20, 30, 22, OUT);
      box(g, px - 14, py - 19, 28, 20, '#8d9198');
      box(g, px - 14, py - 19, 7, 20, '#dfe2de');
      box(g, px - 12, py - 19, 24, 4, OUT);
      box(g, px - 11, py - 18 + Math.max(0, 2 - (fl >> 2)), 22, 3, '#fffaf0');
      box(g, px + 9, py - 1 - fl, 4, fl, '#fffaf0');
      for (const s of [-1, 1]) {
        const on = u.side === s && u.side0 > 0;
        g.save();
        g.translate(px + s * 9, py - 36 + (on ? 3 : 0));
        g.drawImage(A.hold.hand, -9, -18, 18, 21);
        g.restore();
        if (on) box(g, px + s * 7, py - 32, 1, 15, '#fff');
      }
    } else if (!u.end) {
      const im = A.hold[u.C.tool],
        jx = u.C.tool === 'shear' ? (Math.sin(picture.time * 90) > 0 ? 1 : 0) : 0,
        X = Math.round(bx + u.x - 17 + jx),
        Y = Math.round(by + u.y - 6);
      if (u.C.tool === 'shear') {
        const ax = x0 + pw - 26,
          ay = iy;
        for (let i = 0; i <= 40; i++) {
          const t = i / 40,
            cx = X + 17 + (ax - X - 17) * t + Math.sin(t * Math.PI) * 14,
            cy = Y + 38 + (ay - Y - 38) * t + Math.sin(t * Math.PI) * 20;
          box(g, cx - 1, cy - 1, 4, 4, OUT);
        }
        for (let i = 0; i <= 40; i++) {
          const t = i / 40,
            cx = X + 17 + (ax - X - 17) * t + Math.sin(t * Math.PI) * 14,
            cy = Y + 38 + (ay - Y - 38) * t + Math.sin(t * Math.PI) * 20;
          box(g, cx, cy, 2, 2, i % 3 ? '#6b7078' : '#a9adb2');
        }
      }
      g.drawImage(im, X, Y);
      if (u.on > 0.3 && u.C.tool !== 'shear' && Math.sin(picture.time * 20) > 0) box(g, X + 4 + hash((picture.time * 30) | 0, 2) * 24, Y - 3, 2, 2, '#fff6e0');
    }
    if (u.end)
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * 6.28,
          r = 26 + u.end * 60,
          q = 1 - u.end / 0.9;
        if (q > 0) {
          const X = bx + 76 + Math.cos(a) * r * 1.2,
            Y = by + 54 + Math.sin(a) * r * 0.8,
            z = q > 0.6 ? 3 : q > 0.3 ? 2 : 1;
          box(g, X - z, Y, z * 2 + 1, 1, '#fff6d0');
          box(g, X, Y - z, 1, z * 2 + 1, '#fff6d0');
        }
      }
    g.restore();
    // how far you've got
    const p = u.milk ? u.fill : clamp(u.cut / u.pic.n / 0.93, 0, 1),
      gx = x0 + pw - 17,
      gh = ph - 54,
      gy0 = y0 + 26;
    ui.meter(g, gx, gy0, 9, gh, p, p > 0.66 ? '#7fb35c' : p > 0.33 ? '#e2a83c' : '#c9543c');
    const N = u.name;
    if (N) ui.plate(g, [N[0], N[1]], x0 + 10, y0 + 9, pw - 30);
    return { u, x: x0, y: y0, w: pw, h: ph };
  }

  D.close = (g, vw, vh) => frameUp(g, vw, vh);
};
