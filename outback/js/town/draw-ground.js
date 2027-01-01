// Outback: the ground of Mullock, painted once: how far everything is from a road, tar, dirt, grass.
P.parts.townDraw.ground = (picture) => {
  const { box, can, clamp, hash, hex, hyp, LK, soft, T } = picture;

  // ---------- Mullock ----------
  const DY = T.DY,
    TW = T.W,
    TH = T.H,
    [street, sg] = can(TW, TH),
    [lush, lg] = can(TW, TH),
    near = new Float32Array(TW * TH).fill(99),
    tarred = new Uint8Array(TW * TH);

  // how far every bit of ground is from the nearest road, measured in road widths
  for (const r of [...T.ROADS].sort((a, b) => (b.tar || 0) - (a.tar || 0)))
    for (let n = 1; n < r.p.length; n++) {
      const [ax, ay] = r.p[n - 1],
        [bx, by] = r.p[n],
        M = r.w * 2.1,
        dx = bx - ax,
        dy = by - ay,
        LL = dx * dx + dy * dy;
      for (let y = Math.max(0, (Math.min(ay, by) - M) | 0); y < Math.min(TH, Math.max(ay, by) + M); y++)
        for (let x = Math.max(0, (Math.min(ax, bx) - M) | 0); x < Math.min(TW, Math.max(ax, bx) + M); x++) {
          const u = clamp(((x - ax) * dx + (y - ay) * dy) / LL, 0, 1),
            d = (Math.sqrt((x - ax - dx * u) ** 2 + (y - ay - dy * u) ** 2) + Math.sin(x / 31 + y / 17) * (r.tar ? 0.6 : 2.4)) / r.w,
            i = y * TW + x;
          if (r.tar ? d < 1 || (!tarred[i] && d < near[i]) : !tarred[i] && d < near[i]) {
            near[i] = d;
            if (r.tar && d < 1) tarred[i] = 1;
          }
        }
    }

  const FD = P.TOWN.FIELD,
    near4 = (F) => {
      const n = Math.ceil(TW / 4) + 1,
        m = Math.ceil(TH / 4) + 2,
        a = new Float32Array(n * m);
      for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) a[j * n + i] = F(i * 4, j * 4);
      return (x, y) => {
        const i = x >> 2,
          j = y >> 2,
          u = (x & 3) / 4,
          v = (y & 3) / 4,
          k = j * n + i;
        return (a[k] * (1 - u) + a[k + 1] * u) * (1 - v) + (a[k + n] * (1 - u) + a[k + n + 1] * u) * v;
      };
    };

  {
    const TAR = ['#5d5350', '#6b605c', '#7a6e69', '#8a7d76', '#a08d80'].map(hex),
      im = sg.createImageData(TW, TH),
      im2 = lg.createImageData(TW, TH),
      st = [...T.LOTS.filter((L) => L.k !== 'dugout').map((L) => [L.x + L.w / 2, L.y, L.w / 2, 44]), ...T.COTS.map(([x, y]) => [x + 35, y, 35, 40])];
    const big = near4(
        (x, y) => 2.55 + soft(x, y * 1.4, 60) * 1.5 + soft(x + 300, y * 1.6, 17) * 0.8 + (soft(x + 40, y * 1.4, 130) - 0.5) * 1.3 - LK.press(st, x, y),
      ),
      och = near4((x, y) => clamp((soft(x + 90, y * 1.2, 64) - 0.56) * 2.6, 0, 0.5)),
      grn = near4(
        (x, y) =>
          soft(x + 300, y * 1.3, 58) * 1.5 +
          soft(x, y * 1.4, 17) * 0.7 -
          0.5 +
          clamp((near[Math.min(TH - 1, y) * TW + Math.min(TW - 1, x)] - 1.3) * 2.2, -4, 0.3) -
          (x > FD.x0 - 30 && y > FD.y0 - 60 && y < FD.y1 + 14 ? 0.75 : 0),
      ),
      gm = near4((x, y) => soft(x + 50, y, 29) * 2.4 + soft(x, y, 9) * 0.8);
    // white dirt: thick round every heap and shaft, and thin all over the field
    const pale = near4((x, y) => {
      if (x < FD.x0 - 60) return 0;
      let p = soft(x, y, 46) * 0.5 - 0.1;
      for (const [a, b] of FD.heaps) p = Math.max(p, 1.25 - hyp(x - a, (y - b + 3) * 1.5) / 46);
      for (const [a, b] of [...FD.shafts, ...FD.winches]) p = Math.max(p, 1.1 - hyp(x - a, (y - b) * 1.4) / 36);
      return p * clamp((x - FD.x0 + 60) / 70, 0, 1) * clamp((FD.y1 + 26 - y) / 40, 0, 1) * clamp((y - 380) / 40, 0, 1);
    });
    for (let y = 0; y < TH; y++)
      for (let x = 0; x < TW; x++) {
        const n = y * TW + x,
          d = near[n],
          i = n * 4,
          dz = P.DITH(x, y),
          gr = hash(x, y);
        if (tarred[n] && d + dz * 0.16 + (soft(x, y, 11) - 0.5) * 0.16 < 0.95) {
          const q = 1.6 + (soft(x, y, 7) - 0.5) * 1.4 + (gr > 0.97 ? 1.2 : 0) + clamp((d - 0.72) * 5, 0, 1.6) - clamp(0.14 - Math.abs(d - 0.45), 0, 0.14) * 6,
            C = Math.abs(d) < 0.05 && x % 44 < 22 && gr > 0.16 ? [232, 212, 172] : TAR[clamp(Math.floor(q + dz), 0, 4)];
          im.data[i] = C[0];
          im.data[i + 1] = C[1];
          im.data[i + 2] = C[2];
          im.data[i + 3] = 255;
          continue;
        }
        let v = big(x, y) + (soft(x, y, 7) - 0.5) * 0.42;
        if (gr > 0.985) v += 1;
        else if (gr < 0.012) v -= 1;
        const tar = tarred[n],
          w = tar ? 0 : clamp((1.16 - d) / 0.3, 0, 1);
        if (w) {
          const rut = Math.abs(d - 0.34);
          v += w * (5.35 - v * 0.55 - v * 0.15) + (rut < 0.1 && hash(x >> 2, y) > 0.3 ? -(0.1 - rut) * 9 : 0) + (hash(x >> 1, y) > 0.985 ? -1.2 : 0);
        }
        if (d > 0.98 && d < 1.5) v -= (1.5 - d) * 0.9 * (tar ? 0.5 : 1);
        v += 0.7 * clamp(Math.min(y - 280 - DY, 372 + DY - y, x - 100, 1140 - x) / 26, 0, 1) * (1 - w);
        const p = pale(x, y);
        if (p > (dz + 0.47) * 0.5 + soft(x, y, 5) * 0.5) P.soil(im.data, i, 2.6 + v * 0.55 + p, x, y, 5, 0);
        else P.soil(im.data, i, v, x, y, 0, och(x, y) * (1 - w));
        const g1 = grn(x, y);
        if (g1 > 0 && d > 1.05) LK.grass(im2.data, i, g1 * 1.5, gm(x, y), x, y);
      }
    sg.putImageData(im, 0, 0);
    lg.putImageData(im2, 0, 0);
    LK.stones(sg, 900, TW, TH, 411, (x, y) => near[y * TW + x] > 1.05);
    for (let i = 0; i < 700; i++) {
      const x = (FD.x0 - 20 + hash(i, 415) * (FD.x1 - FD.x0 + 40)) | 0,
        y = (FD.y0 - 10 + hash(i, 416) * (FD.y1 - FD.y0 + 20)) | 0,
        w = hash(i, 417) > 0.8 ? 3 : 2;
      if (near[y * TW + x] < 1.1) continue;
      box(sg, x, y + 1, w + 1, 1, '#9a6450');
      box(sg, x, y, w, 1, i % 3 ? '#fff6e4' : '#dcbc90');
    }
    // grass: up against the walls, round the trees, and in the places nobody walks. Green in the second picture
    const spots = [];
    for (let i = 0; i < 5200; i++) {
      const x = hash(i, 431) * TW,
        y = hash(i, 432) * TH,
        r = hash(i, 433),
        n = (y | 0) * TW + (x | 0);
      if (near[n] < 1.22 || T.wall(x, y + 2)) continue;
      const w = st.some(([a, b, q, h]) => Math.abs(x - a) < q + 11 && y < b + 11 && y > b - h - 8),
        tr = T.TREES.some(([a, b]) => hyp(x - a, (y - b) * 1.6) < 22),
        fd = x > FD.x0 - 20 && y > FD.y0 - 20 && y < FD.y1,
        pat = soft(x, y * 1.3, 46);
      if (!((w && r < 0.7) || (tr && r < 0.8) || (pat > (fd ? 0.8 : 0.52) && r < 0.6) || (near[n] < 1.45 && !fd && r < 0.4))) continue;
      spots.push([x, y, i, w || tr ? 1 : 0]);
    }
    spots.sort((a, b) => a[1] - b[1]);
    for (const [x, y, i, b] of spots) {
      LK.clump(sg, x, y, b, i);
      LK.tuss(lg, x, y, b ? 13 : 8, b ? 8 : 5.5, i, LK.GRASS[2]);
    }
  }

  Object.assign(picture, { DY, TW, TH, street, lush });
};
