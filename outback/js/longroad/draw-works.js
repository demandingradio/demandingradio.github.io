// Outback: the bridge going up, a bit at a time as it’s paid for; and the day it’s opened: a ribbon across the road, and half of Mullock.
P.parts.longroadDraw.works = (picture) => {
  const { A, box, deckIm, MID, OUT, pen, R, S } = picture,
    { V } = R,
    L = Math.round(V.half + 52),
    X = R.ribbonX;

  // as much of it as there is, lying over the water
  picture.works = (g, cx, cy) => {
    const x = Math.round(MID - L - cx),
      y = V.y - V.deck - cy;
    if (S.bridge) g.drawImage(deckIm(), x, y);
    else if (S.works) {
      g.drawImage(A.works(Math.min(2, S.works), L * 2, V.deck * 2), x, y);
      // half a deck, from this side
      if (S.works > 2) {
        const im = deckIm(),
          from = L - 6;
        g.drawImage(im, from, 0, im.width - from, im.height, x + from, y, im.width - from, im.height);
        box(g, x + from - 9, y + 9, 9, 5, OUT);
        box(g, x + from - 9, y + 10, 9, 3, '#cda274');
        box(g, x + from - 15, y + 27, 15, 5, OUT);
        box(g, x + from - 15, y + 28, 15, 3, '#c09468');
      }
    }
  };

  // the ribbon, until you’ve been through it; then the ends of it, and everybody jumping up and down
  picture.opening = (Q, cx, cy) => {
    const cut = R.cut || 0;
    if (!(cut || (S.ribbon() && !R.back)) || Math.abs(X - R.x) > 900) return;
    for (const s of [-1, 1]) Q.push([V.y + s * 30, A.ribbonPost(), X, V.y + s * 30]);
    Q.push([
      V.y + 29,
      () => {
        const t = picture.time;
        for (let y = -29; y <= 29; y++) {
          const u = (y + 29) / 58;
          // it hangs from each post once it’s cut
          if (cut && Math.abs(y) < 29 - Math.max(5, 24 - cut * 60)) continue;
          const sag = cut ? (29 - Math.abs(y)) * 1.6 : Math.sin(u * Math.PI) * 5,
            f = Math.sin(t * 4 + y * 0.3) * 1.5;
          box(pen, Math.round(X + f - cx), Math.round(V.y + y - 24 + sag - cy), 3, 3, (y + 60) % 8 < 4 ? '#cf5e46' : '#b0432f');
        }
      },
      0,
      0,
      3,
    ]);
    P.FUNDCROWD.forEach(([id, along, s], i) => {
      const x = X + along,
        y = V.y + s * (38 + (i % 2) * 6),
        up = cut && cut < 9 ? Math.round(Math.abs(Math.sin(cut * 7 + i * 1.3)) * 6) : 0,
        look = Math.abs(R.x - x) < 26 ? (s < 0 ? 2 : 3) : R.x > x ? 0 : 1;
      Q.push([y, A.folk[id][look][up > 3 ? 2 : 1], x, y - up]);
    });
  };
};
