// Outback: making the list of everything that stands in the street: buildings, whatever’s on today, people.
P.parts.townDraw.gather = (picture) => {
  const { A, box, drawP, DY, floorIm, OUT, pen, put, signed, T } = picture;

  // you’re round the back of it: it goes thin, so you can see yourself
  const thin = (x, y, im) => {
    const { me } = T;
    pen.globalAlpha = me.y < y - 34 && me.y > y - im.height + 6 && Math.abs(me.x - x) < im.width / 2 + 2 ? 0.48 : 1;
  };

  // buildings, cottages, the odds and ends and the trees go on the list
  function gatherStreet({ seen, Q, skirt, f }) {
    for (const L of T.LOTS)
      if (seen(L.x + L.w / 2, L.w / 2 + 60))
        Q.push([
          L.y,
          () => {
            const im = signed(L);
            if (L.k !== 'dugout') thin(L.x + L.w / 2, L.y, im);
            pen.drawImage(im, Math.round(L.x + (L.w - im.width) / 2), L.y - im.height + 1);
            pen.globalAlpha = 1;
            if (L.k !== 'dugout') skirt(im, L.x + L.w / 2, L.y);
          },
        ]);
    for (const [x, y, k] of T.COTS)
      if (seen(x + 35))
        Q.push([
          y,
          () => {
            thin(x + 35, y, A.cottage[k]);
            pen.drawImage(A.cottage[k], x - 4, y - A.cottage[k].height + 1);
            pen.globalAlpha = 1;
            skirt(A.cottage[k], x + 35, y);
          },
        ]);
    for (const [k, x, y] of T.BITS)
      if (A.town[k] && seen(x) && !(k === 'plane' && f && f.k === 'races'))
        Q.push([
          y,
          () => {
            put(pen, A.town[k], x, y);
            if (/heap|caravan|tank|phone/.test(k)) skirt(A.town[k], x, y);
          },
        ]);
    for (const [x, y, i] of T.TREES)
      if (seen(x))
        Q.push([
          y,
          () => {
            put(pen, A.gum[i], x, y);
            skirt(A.gum[i], x, y);
          },
        ]);
  }

  // whatever’s on today goes on the list: bunting, the dance floor, the races, stalls
  function gatherFete({ f, Q, seen, g, r }) {
    if (f && /gym|show|races/.test(f.k)) {
      const [x0, n, foot] = f.k === 'races' ? [170, 7, 287 + DY] : [190, 5, 170 + DY],
        gap = 128,
        FL = ['#c9543c', '#fff6e0', '#3f7fae', '#e2b85a', '#5c8a50'];
      Q.push([
        foot,
        () => {
          for (let i = 0; i <= n; i++)
            if (seen(x0 + i * gap)) {
              box(pen, x0 + i * gap - 1, foot - 41, 3, 42, OUT);
              box(pen, x0 + i * gap, foot - 40, 1, 40, '#d9b58a');
            }
          for (let i = 0; i < n; i++)
            for (let k = 0; k <= 32; k++) {
              const x = x0 + i * gap + k * 4,
                u = k / 32,
                y = Math.round(foot - 38 + Math.sin(u * Math.PI) * 9);
              if (!seen(x)) continue;
              box(pen, x, y, 4, 1, OUT);
              if (k % 3 === 1) {
                const c = FL[(i * 11 + ((k / 3) | 0)) % 5],
                  s = Math.sin(picture.time * 3 + x * 0.3) > 0.3 ? 1 : 0;
                box(pen, x, y + 1, 5, 2, c);
                box(pen, x + 1, y + 3, 3, 1, c);
                box(pen, x + 1 + s, y + 4, 2, 1, c);
              }
            }
        },
      ]);
    }
    if (f) {
      if (f.k === 'dance') {
        g.drawImage(floorIm, 573, 178 + DY);
        Q.push([176 + DY, () => put(pen, A.town.piano, 700, 176 + DY)]);
      }
      if (f.k === 'xmas') Q.push([226 + DY, () => put(pen, A.town.table, 489, 226 + DY)]);
      if (f.k === 'races') {
        box(g, 120, 288 + DY, 1000, 1, '#f4e6c6');
        box(g, 120, 358 + DY, 1000, 1, '#f4e6c6');
        for (let x = 130; x < 1120; x += 66) Q.push([360 + DY, () => put(pen, A.peg, x, 360 + DY)]);
        for (const y of [292 + DY, 356 + DY])
          Q.push([
            y,
            () => {
              box(pen, 1090, y - 34, 3, 34, OUT);
            },
          ]);
        Q.push([
          357 + DY,
          () => {
            for (let i = 0; i < 9; i++) box(pen, 1091, 322 + DY - 40 + i * 7, 2, 4, i % 2 ? '#c9543c' : '#fff6e0');
          },
        ]);
        (r ? r.x : P.HORSES.map(() => 150)).forEach((x, i) => {
          const run = r && r.t > 0 && !r.order.includes(i),
            y = 304 + DY + i * 12,
            im = A.horse[i][run ? Math.floor(picture.time * 11 + i) & 3 : 1];
          Q.push([
            y,
            () => {
              put(pen, im, x, y - (run && Math.floor(picture.time * 11 + i) & 1 ? 1 : 0));
              if (r && r.mine === i && !pen.shade) {
                const b = Math.round(Math.sin(picture.time * 7) * 2);
                box(pen, x - 3, y - 46 + b, 7, 3, '#fff3d2');
                box(pen, x - 2, y - 43 + b, 5, 2, '#fff3d2');
                box(pen, x - 1, y - 41 + b, 3, 2, '#fff3d2');
              }
            },
          ]);
        });
      }
      f.spots.forEach((s, i) => {
        if (f.k === 'bee') {
          if (!s.done) Q.push([s.y - 8, () => put(pen, A.mud, s.x, s.y)]);
        } else if (f.k === 'gym') Q.push([s.y, () => put(pen, A.peg, s.x, s.y)]);
        else if (f.k === 'show')
          Q.push([
            s.y + 8,
            () => {
              put(pen, A.stall, s.x, s.y + 12);
              const c = ['#fffaf0', '#e08a3c', '#cfd8d0', '#5c3a2c', '#c9543c', '#92939a'][i];
              box(pen, s.x - 6, s.y - 14, 12, 7, OUT);
              box(pen, s.x - 5, s.y - 13, 10, 5, c);
              if (s.done) box(pen, s.x + 12, s.y - 13, 4, 6, '#3f7fae');
            },
          ]);
        else if (f.k === 'races' && !s.done)
          Q.push([
            s.y,
            () => {
              box(pen, s.x - 8, s.y - 6, 17, 3, OUT);
              box(pen, s.x - 5, s.y - 12, 11, 7, OUT);
              box(pen, s.x - 4, s.y - 11, 9, 5, '#c9b38a');
              box(pen, s.x - 7, s.y - 5, 15, 1, '#c9b38a');
              box(pen, s.x - 1, s.y - 14, 3, 4, '#fff6e0');
            },
          ]);
      });
    }
  }

  // somebody here’s got something to say
  const bubble = (x0, y0, t) => {
    const x = Math.round(x0) - 6,
      y = Math.round(y0) + (Math.sin(picture.time * 3 + t) > 0.5 ? 1 : 0);
    box(pen, x, y, 13, 9, OUT);
    box(pen, x + 1, y + 1, 11, 7, '#fff6e0');
    for (const k of [3, 6, 9]) box(pen, x + k, y + 4, 1, 1, '#4a2f2a');
    box(pen, x + 5, y + 9, 3, 1, OUT);
  };

  // people, the dog and you go on the list
  function gatherPeople({ seen, Q, me, f }) {
    // the same over the door, if they’re inside
    if (!T.talk)
      for (const k of new Set(T.newsy().map((p) => p.room)))
        for (const L of T.LOTS) if (L.k === k && seen(L.door)) Q.push([L.y + 1, () => pen.shade || bubble(L.door, L.y - 58, L.x)]);
    for (const p of T.people)
      if (!p.room && seen(p.x))
        Q.push([
          p.y,
          () => {
            const d = T.dance && T.dance.q === p;
            drawP(pen, p.id, p.x, p.y, p.face, d ? Math.floor(me.step / 9) & 3 : f && f.k === 'dance' && Math.sin(picture.time * 6 + p.t) > 0.4 ? 2 : 1);
            const F = T.rec(p.id);
            if (!pen.shade && !T.talk && !T.big() && !(f && !f.over) && T.ready(F)) bubble(p.x, p.y - 42, p.t);
          },
        ]);
    const q = T.dog;
    Q.push([
      q.y,
      () => {
        const w = q.loop > 0 || q.go;
        put(pen, (w ? (Math.floor(q.step / 10) & 1 ? A.dog.b : A.dog.c) : A.dog.a)[q.f], q.x, q.y - (q.hop ? Math.sin((q.hop / 0.3) * 3.14) * 6 : 0));
      },
    ]);
    if (!T.field.digger(Q, pen, put)) Q.push([me.y, () => put(pen, A.you[me.face][me.moving ? Math.floor(me.step / 11) & 3 : 1], me.x, me.y)]);
  }

  Object.assign(picture, { gatherStreet, gatherFete, gatherPeople });
};
