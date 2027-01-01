// Outback: what people have put beside the road to Mullock: places to stop, signs, the power line, fences and gates; and Vern’s hubcaps.
P.parts.roadDraw.built = (picture) => {
  const { A, box, hyp, OUT, pen, R, S, sign, X } = picture;

  // a fence post: lit on the left, dark on the right, and the sawn top of it
  const stake = (picture.stake = (x, y, h, c) => {
    box(pen, x, y - h - 1, 3, h + 2, '#4d342c');
    box(pen, x, y - h, 2, h, c);
    box(pen, x + 1, y - h + 1, 1, h - 1, A.tone(c, 0.76));
    box(pen, x, y - h - 1, 2, 1, A.tone(c, 1.2));
  });

  // places to stop, signs, hubcaps, the power line, fences and gates go on the list
  function gatherBuilt({ seen, Q, cx, vw, cy }) {
    for (const p of R.PLACES)
      if (seen(p.x, p.y, 90) && p.k !== 'hole') {
        Q.push([p.y - 8, X[p.k], p.x, p.y - 7, 1]);
      }
    if (seen(1985, 430, 120)) Q.push([440, X.pelican, R.HOLE.x + 20 + Math.sin(picture.time * 0.2) * 30, 440 + Math.sin(picture.time * 1.3)]);
    for (const [x, y, s, ar] of R.SIGNS)
      if (seen(x, y)) Q.push([y, sign(s === 'Pop' ? `Welcome. Pop. ${S.seen.guest && !R.auto ? 63 : S.days > 20 ? 62 : 61}` : s, ar), x, y]);
    if ((S.step > 17 || (S.step === 17 && S.turn)) && seen(560, 1090, 130)) {
      Q.push([1090, A.bigEmu, 560, 1090]);
    }
    if (cx < 160) Q.push([1150, A.homes[S.fix], 24, 1150, 1]);
    if (cx + vw > 7050) {
      const T2 = A.town;
      Q.push([1046, T2.garage, 7168, 1046, 1]);
    }
    for (const c of R.caps)
      if (!(S.caps || {})[c.i] && seen(c.x, c.y, 20)) {
        Q.push([c.y, X.cap[Math.floor(picture.time * 5 + c.i) & 3], c.x, c.y - 2 - Math.round(Math.sin(picture.time * 3 + c.i))]);
      }
    for (let i = 0; i < R.poles.length - 1; i++) {
      const a = R.poles[i],
        b = R.poles[i + 1];
      if (b[0] - a[0] > 220 || !(seen(a[0], a[1], 160) || seen(b[0], b[1], 160))) continue;
      Q.push([
        Math.max(a[1], b[1]) + 60,
        () => {
          pen.fillStyle = '#4a3340';
          for (const o of [-10, 10])
            for (let x = Math.round(a[0]); x < b[0]; x++) {
              const t = (x - a[0]) / (b[0] - a[0]);
              pen.fillRect(x + o - cx, Math.round(a[1] + (b[1] - a[1]) * t - 64 + Math.sin(t * Math.PI) * 9 - cy), 1, 1);
            }
        },
        0,
        0,
        3,
      ]);
    }
    const wire = (L, post, col) => {
      for (const s of L)
        if (seen(s[0], s[1], 40))
          Q.push([
            s[1],
            () => {
              const n = Math.max(1, Math.round(hyp(s[2] - s[0], s[3] - s[1])));
              for (const [hh, c] of [
                [11, '#d9c9b4'],
                [6, col],
              ]) {
                pen.fillStyle = c;
                for (let i = 0; i <= n; i++)
                  pen.fillRect(Math.round(s[0] + ((s[2] - s[0]) * i) / n - cx), Math.round(s[1] + ((s[3] - s[1]) * i) / n - cy - hh), 1, 1);
              }
              stake(Math.round(s[0] - cx) - 1, Math.round(s[1] - cy), 13, post);
            },
          ]);
    };
    wire(R.segs, '#f4e6c6', '#a9a08f');
    wire(R.mine, '#8f6a50', '#8f7a70');
    for (const G of R.gates)
      if (seen(G[0], G[1]))
        Q.push([
          G[3] + 1,
          () => {
            const open = R.dotOpen(),
              x = Math.round(G[0] - cx),
              y0 = Math.round(G[1] - cy),
              y1 = Math.round(G[3] - cy);
            for (const y of [y0, y1]) {
              box(pen, x - 3, y - 20, 6, 21, OUT);
              box(pen, x - 2, y - 19, 4, 20, '#ecd6b0');
              box(pen, x - 2, y - 19, 1, 20, '#fffaf0');
              box(pen, x + 1, y - 17, 1, 18, '#a08160');
              box(pen, x - 2, y - 19, 4, 2, '#fffdf6');
            }
            if (open) {
              for (let i = 0; i < 40; i++) for (const hh of [4, 9, 13]) box(pen, x + i, y0 - hh - ((i * 0.1) | 0), 1, 1, '#d3d5d0');
            } else {
              for (let y = y0; y < y1; y++) for (const hh of [4, 9, 13]) box(pen, x, y - hh, 1, 1, '#d3d5d0');
              for (let y = y0 + 6; y < y1 - 6; y += 7) box(pen, x - 2, y - 11, 5, 3, '#8f7a70');
            }
          },
        ]);
  }

  Object.assign(picture, { gatherBuilt });
};
