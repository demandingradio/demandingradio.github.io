// Outback: making the list of everything that stands on the screen.
P.parts.roadDraw.gather = (picture) => {
  const { A, bubble, D, HB, LK, R, S, truck, truckOr, turned, uteIm, X } = picture;

  const pen = LK.pen(),
    SH = LK.sheet();

  // trees, rocks and whatever else is standing about goes on the list
  function gatherCountry({ r0, r1, c0, c1, seen, Q }) {
    // Q: everything that stands, as [how far down its foot is, the picture (or a function that draws it), x, y, what sort of foot]
    // (last in each row: what sort of foot it's got. 1, dust and grass drift up it. 2, it's on wheels. 3, it's up in the air)
    for (let j = r0; j <= r1; j++)
      for (let i = c0; i <= c1; i++)
        for (const t of R.cells[j * R.COLS + i])
          if (seen(t.x, t.y, 90)) {
            const v = t.v;
            let im = null,
              foot = /graze|mill|heap|spin|slab|cone/.test(t.k) ? 0 : 1;
            const own = picture.kind && picture.kind(t); // the long road has kinds of its own
            if (own) {
              [im] = own;
              foot = own[1];
            } else if (t.k === 'mulga') {
              im = A.mulga[(v * 5) | 0];
            } else if (t.k === 'gum') {
              im = A.gum[(v * 3) | 0];
            } else if (t.k === 'salt') {
              im = A.salt[(v * 6) | 0];
            } else if (t.k === 'rock') {
              im = X.rock[(v * 3) | 0];
            } else if (t.k === 'palm') {
              im = X.palm;
            } else if (t.k === 'heap') im = X.heap[(v * 2) | 0];
            else if (t.k === 'spin') {
              im = X.spin[(v * 3) | 0];
            } else if (t.k === 'dead') {
              im = X.dead[(v * 2) | 0];
            } else if (t.k === 'graze') {
              im = A.cow[(v * 2) | 0].stand[(v * 7) & 1];
            } else if (t.k === 'mill') {
              im = A.mill[Math.floor(picture.time * 7) % 4];
            } else if (X[t.k] && t.k[0] !== '_') {
              im = X[t.k];
            } else if (t.k === '_house') {
              im = A.homes[4];
            }
            if (im) Q.push([t.y, im, t.x, t.y + (t.k === 'mulga' || t.k === 'gum' ? 2 : 1), foot]);
          }
  }

  // animals on the road, people wanting a lift, Vern, galahs and the ute go on the list
  function gatherMoving(seen, Q) {
    for (const h of R.herds)
      for (const b of h.L)
        if (seen(b.x, b.y, 40)) {
          Q.push([b.y + h.L.indexOf(b) * 0.002, HB[h.k](b), b.x, b.y - b.z - (b.go && Math.floor(b.st / 6) & 1 ? 1 : 0)]);
        }
    if (R.stop && seen(R.stop.x, R.stop.y)) {
      const s = R.stop;
      if (s.car) {
        Q.push([s.y + 3, truckOr(s.car), s.x + 30, s.y + 16, 2]);
      }
      const f = s.id === 'kids' ? A.folk.kit : A.folk[s.id];
      Q.push([s.y, f[R.x < s.x - 20 ? 1 : R.x > s.x + 20 ? 0 : R.y < s.y ? 3 : 2][1], s.x, s.y]);
      if (!s.helped && Math.sin(picture.time * 4) > -0.5) Q.push([s.y + 1, bubble, s.x, s.y - 30, 3]);
    }
    if (R.vern) {
      Q.push([R.vern.y + 8, truck[turned(R.vern.a)], R.vern.x, R.vern.y + 21, 2]);
    }
    for (const F of R.birds)
      for (const b of F.b) {
        const x = F.x + b.x,
          y = F.y + b.y;
        if (!seen(x, y - b.z, 20)) continue;
        const im = F.k === 'crow' ? A.wild.crow : A.galah;
        if (F.up) Q.push([y + 300, im.fly[Math.floor(picture.time * 9 + b.a) & 1][Math.cos(b.a) < 0 ? 1 : 0], x, y - b.z, 3]);
        else Q.push([y, im[Math.sin(picture.time * 1.5 + b.a) > 0.2 ? 'peck' : 'stand'][b.f], x, y]);
      }
    // an eagle’s too high up to throw its shadow where things on the ground do: that’s put down here, by itself
    for (const e of R.eagles) {
      const im = A.wild.eagle[((Math.round((e.dir / (Math.PI * 2)) * 16) % 16) + 16) % 16];
      if (seen(e.x + 30, e.y, 40)) SH.g.drawImage(LK.sil(im), Math.round(e.x + 30 - D.cx - im.width / 2), Math.round(e.y - D.cy - im.height / 2));
      if (seen(e.x, e.y - e.z, 40)) Q.push([e.y + 400, im, e.x, e.y - e.z + im.height / 2, 3]);
    }
    if (!D.bare) {
      const im = (R.auto ? truck : uteIm(
              Math.min(
                3,
                (S.load || []).reduce((a, q) => a + S.parcels(q), 0),
              ),
              1,
            ))[turned(R.a)];
      Q.push([R.y + 8, im, R.x, R.y + 21 - picture.shake, 2]);
    }
  }

  Object.assign(picture, { pen, SH, gatherCountry, gatherMoving });
};
