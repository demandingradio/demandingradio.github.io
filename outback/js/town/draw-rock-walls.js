// Outback: a room cut out of the hill: broken faces of rock, bands of colour through it, pick marks, a rough arch over the top, and rock coming forward down both sides. Used for any room whose walls are ‘dug’.
P.parts.roomsDraw.rockWalls = (picture) => {
  const { can, hash, OUT } = picture,
    { rgb, BAYER } = P,
    RAMP = ['#3b2028', '#5e3530', '#834f3b', '#a86d4b', '#c98f62', '#e2b482', '#f3d3a4', '#fdebc8'].map(rgb);

  // the nearest broken face at this spot, how close its edge is, and which way it leans
  const face = (x, y, s) => {
    const X = Math.floor(x / s),
      Y = Math.floor(y / (s * 0.72));
    let a = 1e9,
      b = 1e9,
      k = 0;
    for (let j = -1; j < 2; j++)
      for (let i = -1; i < 2; i++) {
        const p = (X + i + 0.15 + hash(X + i, Y + j + 40) * 0.7) * s,
          q = (Y + j + 0.15 + hash(X + i + 70, Y + j) * 0.7) * s * 0.72,
          d = (x - p) ** 2 + ((y - q) * 1.25) ** 2;
        if (d < a) {
          b = a;
          a = d;
          k = (X + i) * 131 + (Y + j) * 17;
        } else if (d < b) b = d;
      }
    return [Math.sqrt(b) - Math.sqrt(a), hash(k, 3) - 0.5, hash(k, 9) - 0.5];
  };

  // how light the rock is here, 0 to 1. near: rock that’s come forward, so it’s in its own shade
  const rock = (x, y, near) => {
    const [e, lx, ly] = face(x, y, 17),
      [e2, mx, my] = face(x + 400, y + 90, 7),
      band = Math.sin((y + Math.sin(x * 0.045) * 5 + hash((x / 9) | 0, 2) * 2) * 0.42);
    let v = 0.6 - lx * 0.42 - ly * 0.3 - mx * 0.16 - my * 0.12 + band * 0.045;
    if (e < 1.1) v -= 0.3;
    else if (e < 2.2) v += 0.1;
    if (e2 < 0.7) v -= 0.1;
    // where the pick went in: short slanting cuts, a light side and a dark side
    const p = (((x + y * 0.6) % 23) + 23) % 23;
    if (hash(((x + y * 0.6) / 23) | 0, (y / 9) | 0) > 0.52 && y % 9 > 1 && y % 9 < 8) v += p < 1 ? -0.26 : p < 2 ? 0.14 : 0;
    return near ? v * 0.66 : v;
  };

  picture.rock = (g, r) => {
    const [c, q] = can(r.w, r.h),
      im = q.createImageData(r.w, r.h),
      D = im.data,
      mid = r.w / 2;
    for (let y = 0; y < r.h; y++)
      for (let x = 0; x < r.w; x++) {
        // the opening: a rough arch at the back, and the sides
        const u = Math.abs(x - mid) / mid,
          rough = (face(x, y, 13)[1] + hash(x >> 2, y >> 2) * 0.3) * 7,
          top = 5 + u ** 5 * 34 + rough,
          side = 7 + rough * 0.8 + Math.max(0, (y - r.h + 26) / 5),
          front = y > r.h - 5 + rough * 0.3 && Math.abs(x - mid) > 17,
          near = y < top || x < side || x > r.w - side - 1 || front;
        if (y >= 64 && !near) continue;
        let v = rock(x, y, near);
        if (!near) {
          // the arch throws its shade on the wall behind it, and the wall’s darker where it meets the floor
          const d = Math.min(y - top, x - side, r.w - side - 1 - x);
          if (d < 6) v -= 0.22 * (1 - d / 6);
          if (y > 58) v -= (y - 58) * 0.05;
          v += 0.1 * (1 - u);
        } else if (y > 60 && Math.min(Math.abs(x - side), Math.abs(r.w - side - 1 - x)) < 1.6) v = 0.72;
        const i = (y * r.w + x) * 4,
          n = Math.max(0, Math.min(7, Math.floor(v * 8 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.5))),
          C = RAMP[n];
        D[i] = C[0];
        D[i + 1] = C[1];
        D[i + 2] = C[2];
        D[i + 3] = 255;
      }
    // a seam nobody’s got to yet
    q.putImageData(im, 0, 0);
    for (let i = 0; i < 34; i++) {
      const x = Math.round(r.w * 0.52 + i * 1.4),
        y = Math.round(20 + Math.sin(i * 0.5) * 2 + i * 0.32);
      q.fillStyle = OUT;
      q.fillRect(x, y - 1, 2, 4);
      q.fillStyle = ['#7fd6c8', '#a7e08a', '#f2a7c0', '#8fb4f0'][(hash(i, 5) * 4) | 0];
      q.fillRect(x, y, 2, 2);
    }
    // loose bits along the bottom of the walls
    for (let i = 0; i < 46; i++) {
      const L = i % 2,
        x = i < 26 ? 12 + hash(i, 1) * (r.w - 24) : L ? 9 + hash(i, 2) * 7 : r.w - 16 + hash(i, 2) * 7,
        y = i < 26 ? 64 + hash(i, 3) * 4 : 70 + hash(i, 3) * (r.h - 78),
        w = 2 + ((hash(i, 4) * 4) | 0);
      q.fillStyle = 'rgba(60,24,28,.35)';
      q.fillRect(x | 0, (y | 0) + 2, w + 1, 1);
      q.fillStyle = '#834f3b';
      q.fillRect(x | 0, y | 0, w, 2);
      q.fillStyle = '#f3d3a4';
      q.fillRect(x | 0, y | 0, w - 1, 1);
    }
    g.drawImage(c, 0, 0);
  };
};
