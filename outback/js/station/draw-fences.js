// Outback: the fences and the gate.
P.parts.stationDraw.fences = (picture) => {
  const { BOT, GH, GY, L, R, S, TOP, YL, YR } = picture;

  // ---------- the fence, a length at a time ----------
  const WIRE = '#8f7a70',
    WLT = '#d9c9b4',
    post = (g, x, y, big) => {
      const h = big ? 19 : 13,
        w = big ? 5 : 3;
      const l = x - (w >> 1);
      g.fillStyle = '#4d342c';
      g.fillRect(l - 1, y - h - 2, w + 2, h + 3);
      // lit on the left, dark on the right, and the sawn top of it, paler than either
      g.fillStyle = big ? '#d6c4a6' : '#a87853';
      g.fillRect(l, y - h, w, h);
      g.fillStyle = big ? '#fbf0d8' : '#d2a87c';
      g.fillRect(l, y - h, big ? 2 : 1, h);
      g.fillStyle = big ? '#9c8468' : '#6d4833';
      g.fillRect(l + w - 1, y - h, 1, h);
      g.fillStyle = big ? '#fffaf0' : '#ecc99c';
      g.fillRect(l, y - h - 1, w, 2);
    };

  const segs = [];

  for (let x = L; x < R; x += 32) for (const y of [TOP, BOT]) if (!(y === BOT && x >= 960 && x < 1024)) segs.push({ y, x, k: 'h' });

  segs.push({ y: BOT, x: 961, k: 'p' }, { y: BOT, x: 1023, k: 'p' }); // the gap's for the mail truck. There's a cattle grid in it

  for (const x of [L, R, YL, YR])
    for (let y = TOP; y < BOT; y += 24) {
      if ((x === YL || x === YR) && y + 24 > GY && y < GY + GH) continue;
      segs.push({ y: y + 24, x, k: 'v', len: 24 });
    }

  for (const X of [YL, YR]) {
    segs.push({ y: GY + GH, x: X, k: 'p' }, { y: GY, x: X, k: 'p' });
    const y0 = TOP + Math.floor((GY - TOP) / 24) * 24;
    segs.push({ y: GY - 1, x: X, k: 'w', len: GY - y0 });
    const y1 = TOP + Math.ceil((GY + GH - TOP) / 24) * 24;
    segs.push({ y: y1, x: X, k: 'w', len: y1 - GY - GH });
  }

  const seg = (g, s, cx, cy) => {
    const x = s.x - cx,
      y = s.y - cy;
    if (s.k === 'h') {
      for (const [h, c] of [
        [11, WLT],
        [7, WIRE],
        [3, WIRE],
      ]) {
        g.fillStyle = c;
        g.fillRect(x, y - h, 32, 1);
      }
      post(g, x, y);
      if (s.x + 32 >= R) post(g, x + 32, y);
    } else if (s.k === 'p') post(g, x, y, true);
    else {
      g.fillStyle = WIRE;
      g.fillRect(x, y - s.len - 4, 1, s.len + 2);
      g.fillStyle = WLT;
      g.fillRect(x, y - s.len - 11, 1, s.len);
      if (s.k === 'v') post(g, x, y);
    }
  };

  const line = (g, x0, y0, x1, y1, c) => {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    g.fillStyle = c;
    for (let i = 0; i <= n; i++) g.fillRect(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), 1, 1);
  };

  const gateLeaf = (g, cx, cy, X, sg1) => {
    const e = S.gate.open,
      a = e * e * (3 - 2 * e) * 1.5,
      len = GH - 5,
      x0 = X - cx + 2 * sg1,
      y0 = GY - cy + 3,
      x1 = x0 + Math.sin(a) * len * sg1,
      y1 = y0 + Math.cos(a) * len;
    const at = (t, h) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - h];
    for (const [h, c] of [
      [13, '#e9e6da'],
      [10, '#a9adb2'],
      [7, '#a9adb2'],
      [4, '#8d9198'],
      [1, '#6e717a'],
    ])
      line(g, ...at(0, h), ...at(1, h), c);
    line(g, ...at(0.02, 1), ...at(0.98, 13), '#c3c5c4');
    for (const t of [0, 0.5, 1]) {
      line(g, ...at(t, 1), ...at(t, 13), t === 0.5 ? '#a9adb2' : '#d3d5d0');
    }
  };

  Object.assign(picture, { segs, seg, line, gateLeaf });
};
