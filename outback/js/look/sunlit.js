// Outback: the thing itself, lit from one side.
P.parts.look.sunlit = (light) => {
  const { can, clamp, dith, K, lits, mix } = light;

  // ---------- the thing itself, lit from one side: the edge nearest the sun warm, the far side cool, and red light coming up off the dirt at its feet ----------
  let room = 0;

  K.begin = (first) => {
    room = first ? 60 : 3;
    K.first = first;
  }; // (working one out takes a moment, so there's only so much time for it in each picture)

  K.lit = (im, sun) => {
    if (im.height < 9 || im.width > 400) return im;
    const side = sun.day < 0.1 ? 0 : -1,
      low = sun.day < 0.1 ? 0 : sun.low > 0.35 ? 2 : 1,
      id = side + ',' + low + (K.turf ? ',' + K.turf : ''),
      up1 = [
        [205, 98, 58],
        [126, 142, 74],
        [220, 180, 100],
        [212, 166, 128],
        [200, 184, 156],
      ][K.turf];
    if (!low) return im;
    let m = lits.get(im);
    if (!m) lits.set(im, (m = {}));
    if (m[id]) return (m.last = m[id]);
    if (room <= 0) return m.last || im;
    const t0 = performance.now(),
      w = im.width,
      h = im.height,
      [c, g] = can(w, h);
    g.drawImage(im, 0, 0);
    const q = g.getImageData(0, 0, w, h),
      d = q.data,
      a0 = new Uint8Array(w * h),
      on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && a0[y * w + x] > 0;
    for (let i = 0; i < w * h; i++) a0[i] = d[i * 4 + 3] > 60 ? 1 : 0;
    const dx = side || 0;
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        if (!on(x, y)) continue;
        let sunny = 0,
          shade = 0;
        for (let k = 1; k <= 3; k++) {
          if (!sunny && (!on(x + dx * k, y - (side ? 0 : k)) || (!on(x, y - k) && k < 3))) sunny = k;
          if (side && !shade && !on(x - side * k, y)) shade = k;
        }
        const i = (y * w + x) * 4,
          dark = d[i] + d[i + 1] + d[i + 2] < 215,
          warm = low === 2 ? [74, 38, -6] : [30, 24, 12];
        let k = 0;
        if (sunny === 1) k = dark ? 0.95 : 1;
        else if (sunny === 2) k = 0.75;
        else if (sunny === 3) k = dith(x, y) > 0 ? 0.5 : 0.15;
        if (k) for (let j = 0; j < 3; j++) d[i + j] = clamp(d[i + j] + warm[j] * k, 0, 255);
        else if (shade && shade + dith(x, y) * 2 < 3) {
          d[i] *= 0.84;
          d[i + 1] *= 0.8;
          d[i + 2] *= 0.92;
        }
        const up = h - 1 - y;
        if (up < 5 && h > 14) {
          const t = ((5 - up) / 5) * 0.32;
          d[i] = mix(d[i], up1[0], t);
          d[i + 1] = mix(d[i + 1], up1[1], t);
          d[i + 2] = mix(d[i + 2], up1[2], t);
        }
      }
    g.putImageData(q, 0, 0);
    room -= performance.now() - t0;
    return (m.last = m[id] = c);
  };
};
