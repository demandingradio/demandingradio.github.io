// Outback: the yard outside the homestead’s walls, the dust sheets, Vern and the pup.
P.parts.townDraw.firstMorning = (picture) => {
  const { A, box, can, clamp, hash, LK, put, soft, T } = picture;

  // ---------- the inside of the homestead ----------
  const yards = {},
    yardAt = (w, h) => {
      const k = w + 'x' + h;
      if (yards[k]) return yards[k];
      for (const q in yards) delete yards[q];
      const [c, g] = can(w, h);
      {
        const im = g.createImageData(w, h);
        for (let y = 0; y < h; y++)
          for (let x = 0; x < w; x++)
            P.soil(
              im.data,
              (y * w + x) * 4,
              2.5 + soft(x, y * 1.4, 60) * 1.5 + soft(x + 300, y * 1.6, 17) * 0.8 + (soft(x, y, 7) - 0.5) * 0.4 + (hash(x, y) > 0.985 ? 1 : 0),
              x,
              y,
              0,
              clamp((soft(x + 90, y, 64) - 0.56) * 2.6, 0, 0.5),
            );
        g.putImageData(im, 0, 0);
        LK.stones(g, 70, w, h, 77, () => 1);
        const sp = Array.from({ length: Math.round((w * h) / 1700) }, (_, i) => [hash(i, 71) * w, hash(i, 72) * h, i]).sort((a, b) => a[1] - b[1]);
        for (const [x, y, i] of sp) LK.clump(g, x, y, i % 5 === 0 ? 1 : 0, i);
      }
      put(g, A.gum[0], w * 0.07, h * 0.52);
      put(g, A.mulga[1], w * 0.93, h * 0.9);
      put(g, A.salt[2], w * 0.95, h * 0.3);
      put(g, A.mulga[3], w * 0.1, h * 0.98);
      g.globalCompositeOperation = 'multiply';
      g.fillStyle = 'rgb(176,146,150)';
      g.fillRect(0, 0, w, h);
      g.globalCompositeOperation = 'source-over';
      return (yards[k] = c);
    };

  // the first morning: a sheet over everything, and Vern
  // [x, y, across, down, how much of that is the top of what’s under it]
  const SHEETS = {
      stove: [9, 30, 41, 37, 12],
      wireless: [51, 30, 32, 37, 8],
      photos: [83, 6, 41, 41, 0],
      book: [74, 80, 56, 36, 17],
      bed: [202, 39, 56, 64, 46],
    },
    cloth = {};

  const clothOf = (k) =>
    cloth[k] ||
    (cloth[k] = (() => {
      const [, , w, h, deep] = SHEETS[k],
        [c, g] = can(w, h + 3);
      for (let x = 0; x < w; x++) {
        const top = Math.round(3 * Math.max(0, 1 - x / 4) + 3 * Math.max(0, 1 - (w - 1 - x) / 4) + Math.sin(x / 7) * 1.2 + 1),
          bot = h + Math.round(Math.sin(x / 3.1) * 1.4),
          f = Math.sin(x / 2.9 + Math.sin(x / 9));
        for (let y = top; y < bot; y++) {
          const edge = y === top || y === bot - 1 || x === 0 || x === w - 1,
            on = y < top + deep, // lying on top, nearly flat, or hanging down in front
            fold = f * Math.min(1, ((y - top) / h) * 1.7),
            v = !deep
              ? fold + (y < top + 5 ? 0.5 : 0)
              : !on
                ? fold - 0.2 - (y < top + deep + 2 ? 0.5 : 0)
                : x > w - 8 || (f > 0.9 && hash(x >> 3, y >> 4) > 0.45)
                  ? 0
                  : 1;
          box(g, x, y, 1, 1, edge ? '#6f5f66' : v > 0.55 ? '#fffaf0' : v > -0.35 ? '#e9ddd2' : '#cbbabb');
        }
      }
      return c;
    })());

  const touring = (g, X, Y) => {
    const U = T.tour,
      v = U.vern;
    const lift = Object.fromEntries(U.off.map((o) => [o.k, o.t])),
      mid = Math.min(1, Math.max(0, (U.pup - 0.9) / 0.7)),
      lying = U.pup > 1.7;
    for (const k in SHEETS) {
      const [x, y] = SHEETS[k],
        t = lift[k];
      if (t === undefined) g.drawImage(clothOf(k), X + x, Y + y);
    }
    if (U.pup) {
      const x = 231 + (164 - 231) * mid,
        y = 88 + (120 - 88) * mid - Math.sin(mid * Math.PI) * 12;
      put(g, lying ? A.dog.lie[0] : mid > 0 ? A.dog.b[1] : A.dog.lie[1], X + x, Y + y);
    }
    for (const k in lift) {
      const t = lift[k],
        [x, y] = SHEETS[k],
        c = clothOf(k);
      if (t < 0.7) {
        g.globalAlpha = 1 - t / 0.7;
        g.save();
        g.translate(X + x + c.width / 2, Y + y);
        g.scale(1 + t * 0.5, 1 - t * 0.5);
        g.drawImage(c, -c.width / 2, -t * 60);
        g.restore();
        g.globalAlpha = 1;
        for (let i = 0; i < 9; i++) box(g, X + x + hash(i, 5) * c.width, Y + y + c.height - t * (30 + hash(i, 6) * 40), 2, 2, '#e9d9c4');
      }
    }
    const me = T.me;
    if (!v.gone) {
      const im = A.folk.vern[v.face][v.go ? Math.floor(v.step / 11) & 3 : 1];
      put(g, im, X + v.x, Y + v.y);
    }
    if (me.y > v.y || v.gone) put(g, A.you[me.face][me.moving ? Math.floor(me.step / 9) & 3 : 1], X + me.x, Y + me.y);
  };

  Object.assign(picture, { yardAt, touring });
};
