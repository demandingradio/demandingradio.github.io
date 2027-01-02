// Outback: a room cut out of the hill: broken faces of rock, bands of colour through it, pick marks, a rough arch over the top, and rock coming forward down both sides. Used for any room whose walls are ‘dug’.
P.parts.roomsDraw.rockWalls = (picture) => {
  const { hash } = picture,
    { rgb, BAYER } = P,
    OUT = '#2a1316',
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

  // s: the pen the room’s being drawn with (A.solid), M: how far in the room starts
  picture.rock = (s, r, M) => {
    const mid = r.w / 2;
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
        const n = Math.max(0, Math.min(7, Math.floor(v * 8 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.5)));
        s.dot(x + M, y + M, RAMP[n]);
      }
    const put = (x, y, w, h, c) => s.box((x | 0) + M, (y | 0) + M, w, h, c);
    // a seam nobody’s got to yet
    for (let i = 0; i < 34; i++) {
      const x = Math.round(r.w * 0.52 + i * 1.4),
        y = Math.round(20 + Math.sin(i * 0.5) * 2 + i * 0.32);
      put(x, y - 1, 2, 4, OUT);
      put(x, y, 2, 2, ['#7fd6c8', '#a7e08a', '#f2a7c0', '#8fb4f0'][(hash(i, 5) * 4) | 0]);
      if (i % 3 === 0) put(x, y, 1, 1, '#f4fff4');
    }
    // loose bits along the bottom of the walls
    for (let i = 0; i < 46; i++) {
      const L = i % 2,
        x = i < 26 ? 12 + hash(i, 1) * (r.w - 24) : L ? 9 + hash(i, 2) * 7 : r.w - 16 + hash(i, 2) * 7,
        y = i < 26 ? 64 + hash(i, 3) * 4 : 70 + hash(i, 3) * (r.h - 78),
        w = 2 + ((hash(i, 4) * 4) | 0);
      put(x, y + 2, w + 1, 1, OUT);
      put(x, y, w, 2, '#a86d4b');
      put(x, y + 1, w, 1, '#834f3b');
      put(x, y, w - 1, 1, '#f3d3a4');
    }
  };
};
