// Outback: the creek when it’s up.
P.parts.roadDraw.flood = (picture) => {
  const { B4, box, clamp, hash, OUT, R, S } = picture;

  // the creek, when it's up. Brown water, deeper in the middle, with sticks going past, and a post that says how deep
  const MUD = ['#c48a5c', '#ad7650', '#976448', '#815443', '#6f4940'],
    STICK = Array.from({ length: 14 }, (_, i) => ({
      y: hash(i, 71) * R.H,
      o: (hash(i, 72) - 0.5) * 1.5,
      l: (3 + hash(i, 73) * 6) | 0,
      v: 26 + hash(i, 74) * 22,
    }));

  function flood(g, vw, vh, cx, cy, full, seen) {
    if (full && !(S.creek > 0.35)) {
      g.fillStyle = '#efe3c6';
      for (let i = 0; i < 40; i++) {
        const y = cy + hash(i, 61) * vh,
          x = R.creek(y) + (hash(i, 62) - 0.5) * 48,
          o = Math.sin(picture.time * 1.6 + i);
        if (o > 0.3 && seen(x, y)) g.fillRect((x - cx) | 0, (y - cy) | 0, o > 0.8 ? 4 : 2, 1);
      }
    }
    if (!(S.creek > 0.35) || cx > 2150 || cx + vw < 1640) return;
    for (let y = 0; y < vh; y++) {
      const wy = y + cy,
        m = R.creek(wy) - cx,
        w = R.sheet(wy) + (hash(wy, 3) - 0.5) * 3;
      g.fillStyle = 'rgba(110,52,38,.5)';
      g.fillRect(Math.round(m - w - 5), y, Math.round(w * 2 + 10), 1);
      for (let k = 0; k < 5; k++) {
        const f = w * (1 - k * 0.19) + (k ? Math.sin(wy / (11 + k * 5) + k * 2 + picture.time * 0.25) * 5 : 0) - (B4[(wy & 3) * 4 + ((k * 2) & 3)] / 16) * 5;
        if (f < 3 || k > 1 + S.creek * 1.4) break;
        g.fillStyle = MUD[k];
        g.fillRect(Math.round(m - f), y, Math.round(f * 2), 1);
      }
      if (hash(wy, 8) > 0.5) {
        g.fillStyle = '#e8c49a';
        const o = Math.sin(picture.time * 1.3 + wy * 0.4) * 1.5;
        g.fillRect(Math.round(m - w + o), y, 3, 1);
        g.fillRect(Math.round(m + w - 3 - o), y, 3, 1);
      }
    }
    const at = (i, v, n) => {
      const y = ((((hash(i, 61) * (vh + 60) + picture.time * v + cy * 97) % (vh + 60)) + vh + 60) % (vh + 60)) - 30,
        wy = y + cy;
      return [R.creek(wy) + (hash(i, n) - 0.5) * 1.7 * R.sheet(wy) - cx, y];
    };
    for (let i = 0; i < 70; i++) {
      const [x, y] = at(i, 34 + hash(i, 5) * 26, 62),
        b = Math.sin(picture.time * 2 + i * 1.7);
      if (b < -0.2) continue;
      g.fillStyle = b > 0.6 ? '#f4dcb8' : '#cf9a6c';
      g.fillRect(x | 0, y | 0, (2 + hash(i, 9) * 7) | 0, 1);
    }
    for (const s of STICK) {
      const wy = (s.y + picture.time * s.v) % R.H,
        y = wy - cy;
      if (y < -9 || y > vh + 9) continue;
      const x = R.creek(wy) + s.o * R.sheet(wy) * 0.6 - cx,
        r = Math.sin(picture.time * 0.7 + s.l) * 2;
      for (let i = 0; i < s.l; i++) box(g, Math.round(x + i), Math.round(y + i * r * 0.3), 2, 2, i % 3 ? '#4d342c' : '#8a6248');
    }
    // the depth post, by the road
    const px = (R.creek(1140) - 40 - cx) | 0,
      py = (1140 - cy) | 0,
      d = clamp((S.creek / P.FLOOD) * 15, 0, 20) | 0;
    if (px > -20 && px < vw + 20) {
      box(g, px - 3, py - 30, 7, 31 - d, OUT);
      box(g, px - 2, py - 29, 5, 29 - d, '#fff6e0');
      for (let i = 0; i < 29 - d; i += 5) box(g, px - 2, py - 29 + i, i % 10 ? 2 : 4, 1, i < 14 ? '#c9302a' : '#4a2f2a');
      box(g, px - 5, py - d, 11, 1, '#f4dcb8');
    }
  }

  // where the water is, for the light: it’s too brown for that to be worked out from its colour
  picture.waters = (q, cx, cy, vw, vh) => {
    if (!(S.creek > 0.35) || cx > 2150 || cx + vw < 1640) return;
    for (let y = 0; y < vh; y++) {
      const wy = y + cy,
        w = R.sheet(wy) - 2;
      q.fillRect(Math.round(R.creek(wy) - w - cx), y, Math.round(w * 2), 1);
    }
  };

  Object.assign(picture, { flood });
};
