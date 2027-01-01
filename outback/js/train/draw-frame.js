// Outback: one picture of the car you’re in: what’s outside, the shell, everything standing in it, and the light. It slides along with you, as the cars are longer than the screen.
P.parts.trainDraw.frame = (picture) => {
  const { A, gather, glows, LK, outside, put, S, shell, T, who, windows, floorOf, Z } = picture,
    { M } = P.trainRoom;

  let x0 = 0,
    car = null,
    at = 0;

  // the cars either side get drawn while you’re in this one, a picture or two at a time, so there’s no stutter when you walk through
  const ready = {},
    ahead = (i, ms) => {
      const t = performance.now();
      for (const k of [T.train.KS[i - 1], T.train.KS[i + 1]]) {
        if (!k || ready[k] === 1) continue;
        const r = T.train.car(k),
          L = (ready[k] ||= [
            () => shell(r),
            ...r.things.map((o) => () => A.trainThing(o.k, o.w, o.d, o.f, k)),
            ...T.train.crowd(k).map((p) => () => who(p.id)),
          ]);
        while (L.length && performance.now() - t < ms) L.shift()();
        if (!L.length) ready[k] = 1;
        return;
      }
    };

  picture.frame = (real, vw, vh) => {
    const r = T.room,
      me = T.me,
      time = performance.now() / 1000,
      h = S.clock.h,
      far = Math.max(0, M.w - vw),
      to = far ? Math.max(0, Math.min(far, me.x - vw / 2)) : (M.w - vw) / 2;
    if (car !== r.car) {
      car = r.car;
      x0 = to;
    }
    x0 += (to - x0) * (1 - 0.9 ** Math.min(6, Math.max(0, time - at) * 60));
    at = time;
    const cx = Math.round(x0),
      cy = -Math.round(Math.max(13, (vh - M.h) / 2 - 2)),
      X0 = -cx,
      Y0 = -cy,
      seen = (a, b) => b > cx - 8 && a < cx + vw + 8,
      Q = [];
    Z.cx = cx;
    Z.cy = cy;
    let g = real;
    g.fillStyle = '#231a20';
    g.fillRect(0, 0, vw, vh);
    // the roof over it and the dark under it
    g.fillStyle = '#3a383e';
    g.fillRect(X0, Y0 - 6, M.w, 6);
    g.fillStyle = '#7e7c86';
    g.fillRect(X0, Y0 - 6, M.w, 1);
    g.fillStyle = '#7a2220';
    g.fillRect(X0, Y0 + M.h, M.w, 7);
    g.fillStyle = '#ecc058';
    g.fillRect(X0, Y0 + M.h + 2, M.w, 1);
    g.fillStyle = '#17151a';
    g.fillRect(X0, Y0 + M.h + 7, M.w, 3);
    // what’s out of the window goes by a little slower than you do
    g.save();
    g.beginPath();
    g.rect(X0, Y0, M.w, M.wall);
    g.clip();
    const V = outside(h, S.rain);
    for (const k of [0, 1]) g.drawImage(V, X0 + Math.round(cx * 0.25) - 60 + k * V.width, Y0 + 4);
    g.restore();
    g.save();
    g.translate(X0, Y0);
    g.drawImage(shell(r), 0, 0);
    gather(r, Q, seen, time);
    const d = T.dog;
    Q.push([d.y, (p) => put(p, (d.go ? (Math.floor(d.step / 10) & 1 ? A.dog.b : A.dog.c) : T.t > 9 && !me.moving ? A.dog.lie : A.dog.a)[d.f || 0], d.x, d.y)]);
    Q.push([me.y, (p) => put(p, A.you[me.face][me.moving ? Math.floor(me.step / 10) & 3 : 1], me.x, me.y)]);
    Q.sort((a, b) => a[0] - b[0]);
    LK.stage(real, vw, vh, X0, Y0, Q, (p, q) => q[1](p), h);
    g = real;
    g.restore();
    const near = (L, m) => L.filter(([x]) => x > cx - m && x < cx + vw + m);
    LK.indoors(g, vw, vh, [X0, Y0, M.w, M.h, M.wall], h, time, {
      gloss: { rug: 0, tile: 0.85, bone: 0.8, board: 0.6, plate: 0.45 }[floorOf(r.car)[0]],
      win: near(
        windows(r).filter(([x]) => !(r.shut && x > r.shut[0] && x < r.shut[1])),
        60,
      ).map(([x, w]) => [x, 38, w]),
      lamps: near(glows(r, time), 90),
    });
    ahead(r.i, 2);
    return null;
  };
};
