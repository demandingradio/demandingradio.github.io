// Outback: the other birds along the road: crows, and wedge-tailed eagles going round on the warm air.
P.parts.artCountry.crowEagle = (country) => {
  const { A } = country,
    { can } = A,
    BLACK = { k: '#17141d', K: '#2b2937', b: '#464860', B: '#6a7090', e: '#f2ecdc', n: '#3c3a44' };

  // a small picture out of letters, either way round
  const both = (rows) => {
    const L = rows.trim().split(/\s+/),
      w = Math.max(...L.map((l) => l.length));
    return [0, 1].map((flip) => {
      const [c, g] = can(w, L.length);
      L.forEach((l, y) =>
        [...l].forEach((q, x) => {
          if (!BLACK[q]) return;
          g.fillStyle = BLACK[q];
          g.fillRect(flip ? w - 1 - x : x, y, 1, 1);
        }),
      );
      return c;
    });
  };

  const crow = () => {
    const c = {
      peck: both(`
    ...............
    ...kkkk........
    ..kbBBbkk......
    kkKbBbbKKkk....
    kKKKbbKKKKbkk..
    .kkkKKKKkkkbkk.
    .....kKk..kkekn
    .....k.k...kk.n`),
      stand: both(`
    .........kkk...
    ........kbBkk..
    ........kBekknn
    ......kkkKkkn..
    ....kkbBbKKk...
    ..kkbBbbKKkk...
    kkKKbbKKKkk....
    kkkkkkkkkk.....
    ......k.k......`),
      fly: [
        both(`
    k..............
    kk.........kk..
    .kKk.....kkbk..
    .kkKKk.kkbbk...
    ..kkKbbKbbk....
    kkkkKBBBKkkkk..
    .kkkkKKKkkekknn
    .......kkkkk...`),
        both(`
    .kkk...........
    kkkkkKKkkkkkk..
    .kkkKBBbKkekknn
    ...kKbBbKkkk...
    ..kKKbbKk......
    .kKKKKk........
    kkkkk..........`),
      ],
    };
    P.coat('feather', c);
    return c;
  };

  // from above, sixteen ways round. Put together a dot at a time: wings held up a little, spread at the tips, and that tail
  const eagle = () =>
    Array.from({ length: 16 }, (_, q) => {
      const a = (q / 16) * Math.PI * 2,
        co = Math.cos(a),
        si = Math.sin(a),
        W = 54,
        H = 48,
        px = new Array(W * H).fill(null),
        high = new Array(W * H).fill(-99);
      const dot = (f, s, z, c) => {
        const x = Math.round(W / 2 + f * co - s * si),
          y = Math.round(H / 2 + (f * si + s * co) * 0.78 - z),
          i = y * W + x;
        if (x < 1 || y < 1 || x >= W - 1 || y >= H - 1 || high[i] > z) return;
        high[i] = z;
        px[i] = c;
      };
      const D = ['#2a1a18', '#432a22', '#5f3d2b', '#83583a', '#b0814f', '#d8ae72'],
        pick = (v) => D[P.clamp(Math.round(v), 0, 5)];
      for (let s = -22; s <= 22; s += 0.35)
        for (let f = -15; f <= 13; f += 0.35) {
          const o = Math.abs(s),
            z = o * o * 0.014,
            // the sun’s on the left of the picture, so the wing that’s tipped that way gets it
            sun = -(-s * si) * 0.035 * Math.min(1, o / 6);
          // wings: the front edge comes forward a bit, then back; the last third’s in fingers
          const front = o < 11 ? 3.4 + o * 0.16 : 5.2 - (o - 11) * 0.42,
            back = o < 12 ? -4.4 + o * 0.05 : -3.8 + (o - 12) * 0.16,
            finger = o > 16.5 && Math.floor((f + o * 0.42) * 0.75) % 2;
          if (o > 1.5 && f < front && f > back && !finger)
            dot(f, s, z, pick(1.3 + sun + (f > front - 1.1 ? 1 : 0) + (f < front - 2.4 && f > front - 4.4 && o < 15 ? 1.7 : 0) - (f < back + 1.5 ? 0.9 : 0)));
          // the tail: a wedge, widest two thirds of the way down
          const t = -f - 5,
            wide = t < 6 ? 1.5 + t * 0.42 : 4 - (t - 6) * 1.1;
          if (t > 0 && t < 9.6 && o < wide) dot(f, s, 0.4, pick(1 + (o < 1 ? 1 : 0) - (o > wide - 0.8 ? 1 : 0)));
          // the body, and a tawny neck
          if ((f / 7.5) ** 2 + (s / 2.5) ** 2 < 1) dot(f, s, 1.6, pick(1.8 - s * co * 0.3 + s * si * 0.4));
          if (((f - 7.6) / 2.9) ** 2 + (s / 1.9) ** 2 < 1) dot(f, s, 1.8, pick(4 + s * si * 0.4 - (f > 9 ? 1 : 0)));
          if (f > 10 && f < 12.2 && o < 0.8) dot(f, s, 1.8, '#e6d3a2');
        }
      const [c, g] = can(W, H);
      for (let y = 0; y < H; y++)
        for (let x = 0; x < W; x++) {
          const i = y * W + x,
            p = px[i] || ((px[i - 1] && x) || px[i + 1] || px[i - W] || px[i + W] ? '#1c1113' : null);
          if (!p) continue;
          g.fillStyle = p;
          g.fillRect(x, y, 1, 1);
        }
      P.coat('feather', c);
      return c;
    });

  A.wild = P.whenAsked({ crow, eagle });
};
