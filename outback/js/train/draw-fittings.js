// Outback: everything that stands in a car, as a list to sort by foot: walls cut down so you can see in, furniture, and the people, sitting, standing or asleep.
P.parts.trainDraw.fittings = (picture) => {
  const { A, S, T, outside } = picture,
    { M } = P.trainRoom,
    { C, thing } = A.trainKit,
    INK = A.INK;

  const put = (g, im, x, y) => g.drawImage(im, Math.round(x - im.width / 2), Math.round(y - im.height + 1));

  // the walls inside a car are only knee high in the picture, or you’d see nothing behind them
  const CUT = 11,
    walls = {},
    // back and front: whether this length of it is where the wall starts, and where it ends
    wall = (w, d, back = 1, front = 1) =>
      (walls[[w, d, back, front]] ||= thing(w, d, CUT + 1, (s) => {
        s.B(0, 0, 0, w, d, CUT, C.HOG);
        if (!back || !front) {
          s.bare = 1;
          for (let j = -CUT; j < d; j++) for (const x of [1, w + 2]) if (back || j >= 0) s.dot(x, s.Y(j + CUT, CUT), '#3f2824');
          if (back) for (let i = 1; i < w + 3; i++) s.dot(i, s.Y(-1, CUT), '#3f2824');
        }
        for (let i = 0; i < w; i++)
          for (let j = 0; j < d; j++) s.lit(i + 2, s.Y(j, CUT), INK.wood, 0.56 + ((j === 0 && back) || i === 0 ? 0.24 : 0) - (i === w - 1 ? 0.24 : 0), 0);
        if (w > 20)
          for (let i = 0; i < w; i++)
            for (const [z, v] of [
              [8, 0.12],
              [3, 0.8],
            ])
              if (i % 20 > 2 && i % 20 < 18) s.lit(i + 2, s.Y(d, z), C.HOG, v, 0);
      }));

  // each person’s pictures, made the first time you see them: walking, sitting, and with their eyes shut
  const folk = {},
    who = (id) => {
      if (folk[id]) return folk[id];
      const lids = A.person(id, 2)[2][1],
        [c, g] = A.can(16, 11);
      g.drawImage(lids, Math.round((16 - lids.width) / 2), -2);
      return (folk[id] = { walk: A.person(id), sit: A.person(id, 1), head: c });
    };

  const under = (r, p) =>
    r.things.find(
      (o) =>
        p.x > o.x0 - 3 &&
        p.x < o.x1 + 3 &&
        p.y > o.y0 - 3 &&
        p.y < o.y1 + 3 &&
        /chair|sofa|bench|stool|bunk|bed|lounger|picture|mat|rower|bike|treadmill|massage|sauna|steam|Lounger/.test(o.k),
    );

  const gather = (r, Q, seen, time) => {
    const night = S.clock.h > 21.5 || S.clock.h < 6.5,
      beds = new Map(),
      sat = new Set();
    for (const p of T.people) {
      p.on = under(r, p);
      if (p.lie && p.on) beds.set(p.on, [...(beds.get(p.on) || []), p]);
      else if (p.on) sat.add(p.on);
    }
    for (const o of r.walls) {
      if (o.along) {
        if (seen(o.x0, o.x1)) Q.push([o.y1, (g) => put(g, wall(o.x1 - o.x0, 3), (o.x0 + o.x1) / 2, o.y1)]);
      } else if (seen(o.x0, o.x1))
        // the ones across the car in short lengths, so you can be in front of one part and behind another
        for (let y = o.y0; y < o.y1; y += 14) {
          const n = Math.min(14, o.y1 - y);
          Q.push([y + n, (g) => put(g, wall(4, n, +(y === o.y0), +(y + n >= o.y1)), o.x0 + 2, y + n)]);
        }
    }
    for (const o of r.things) {
      if (!seen(o.x0 - 10, o.x1 + 10)) continue;
      const asleep = beds.get(o),
        bed = o.k === 'sofa' && r.car < 9 && (asleep || (night && !sat.has(o))),
        im = A.trainThing(bed ? 'bed' : o.k, o.w, o.d, o.f, r.car);
      if (!im) continue;
      Q.push([
        o.k === 'mat' || o.k === 'shower' ? o.y0 + 2 : o.y1,
        (g) => {
          put(g, im, o.x, o.y1);
          if (asleep)
            asleep.forEach((p, i) => {
              const wide = o.w > 34,
                top = o.k === 'bunk' && i;
              g.drawImage(who(p.id).head, Math.round(o.x - 8 + (wide ? (i ? 11 : -11) : 0)), Math.round(o.y0 + (o.k === 'bunk' ? (top ? -26 : -8) : -9)));
            });
          if (o.k === 'toy' && !g.shade)
            // round and round
            for (let i = 0; i < 4; i++) {
              const a = time * 0.9 - i * 0.24;
              g.fillStyle = i ? '#8c2024' : '#241c22';
              g.fillRect(Math.round(o.x + Math.cos(a) * (o.w / 2 - 6)) - 1, Math.round(o.y1 - o.d / 2 - 11 + Math.sin(a) * (o.d / 2 - 5)), 3, 2);
            }
        },
        o.k === 'mat',
      ]);
    }
    for (const p of T.people) {
      if (!seen(p.x - 12, p.x + 12) || (p.lie && p.on)) continue;
      const w = who(p.id),
        o = p.on;
      if (o && o.k !== 'treadmill') {
        const back = p.f0 === 3 && /chair|picture|sofa|bench/i.test(o.k),
          y = p.f0 === 2 && !/^(mat|sauna|steam)$/.test(o.k) ? o.y1 - 1 : p.y + (p.f0 < 2 ? 4 : o.k === 'stool' ? 1 : 2);
        Q.push([
          back ? o.y1 - 0.5 : o.y1 + 0.5,
          (g) => put(g, w.sit[p.f0], p.x, o.k === 'mat' ? p.y + 4 : Math.min(y, o.y1 + 1) - (/bike|massage|stool/.test(o.k) ? 5 : 0)),
          1,
        ]);
      } else Q.push([o ? o.y1 + 0.5 : p.y, (g) => put(g, w.walk[o ? 0 : p.face][o ? Math.floor(time * 7) & 3 : 1], p.x, p.y - (o ? 3 : 0))]);
    }
  };

  // the lamps that are lit, and what else gives light: [x, y, how far, how bright, colour]
  const glows = (r, time) => {
    const L = [];
    for (const o of r.things) {
      if (o.k === 'lamp') L.push([o.x, o.y - 26, 70, 1.3, '255,206,130']);
      else if (o.k === 'desk' || (o.k === 'table' && r.car > 3 && r.car < 10)) L.push([o.x, o.y - 16, 46, 1, '255,206,130']);
      else if (o.k === 'fireplace') L.push([o.x, o.y0 - 4, 66 + Math.sin(time * 9) * 2, 1.6, '255,140,60']);
      else if (o.k === 'screen') L.push([o.x - 40, o.y - 34, 74 + Math.sin(time * 5) * 3, 1.3 + Math.sin(time * 13) * 0.12, '190,214,255']);
      else if (o.k === 'computer') L.push([o.x - 8, o.y - 8, 32, 1, '130,240,160']);
    }
    for (let x = 60; x < M.w; x += 131) L.push([x, 92, 92, r.car === 18.5 && r.shut && x > r.shut[0] && x < r.shut[1] ? 0.2 : 0.8, '255,196,120']);
    return L;
  };

  Object.assign(picture, { put, gather, glows, outside, who });
};
