// Outback: one picture of the homestead’s inside (D.house), better at each fixing-up.
P.parts.townDraw.house = (picture) => {
  const { A, box, clamp, D, GIVEN, LK, OUT, put, S, T, touring, yardAt } = picture;

  // the walls and the floor, for each stage of fixing it up: bare boards and grey iron, a red roof, then paint
  const RUG = [150, 106, 56, 28],
    WIN = [[201, 36, 28]],
    shells = {},
    shell = (n) =>
      (shells[Math.min(n, 2)] ||= A.ROOM.shell({
        w: T.ROOM.w,
        h: T.ROOM.h,
        wall: n >= 2 ? 'cream' : 'raw',
        floor: 'board',
        rail: [T.ROOM.floor - 18, T.ROOM.floor - 8],
        lid: n >= 1 ? 'red' : 'grey',
        logs: 1,
        rugs: [[...RUG, 'red', 'gold', { pattern: 'diamond' }]],
      })),
    nail = (g, k, x, y, n) => g.drawImage(A.hang(k, n), x, y);

  D.house = (g, vw, vh) => {
    const lit = S.clock.h > 17.8;
    const { w, h, floor } = T.ROOM,
      X = Math.round((vw - w) / 2),
      Y = Math.round(Math.max(13, (vh - h) / 2 - 14)),
      me = T.me,
      n = S.fix;
    D.cx = -X;
    D.cy = -Y;
    g.drawImage(yardAt(vw, vh), 0, 0);
    g.save();
    g.translate(X, Y);
    g.drawImage(shell(n), -A.ROOM.M, -A.ROOM.M);
    LK.sunlit(g, WIN, floor - 8, S.clock.h);
    box(g, w / 2 - 12, h + 2, 24, 5, S.clock.h > 18 ? '#6b4668' : '#f0c08a');
    nail(g, 'window', 181, 10, S.clock.h > 18 ? 'dark' : S.rain ? 'wet' : 'day');
    if (S.rain) {
      g.fillStyle = 'rgba(220,230,240,.7)';
      for (let i = 0; i < 9; i++) g.fillRect(188 + i * 3, (14 + ((picture.time * 60 + i * 7) % 18)) | 0, 1, 3);
    }
    if (n >= 5) {
      // the flue, and its collar
      box(g, 36, 0, 9, 26, '#2a1316');
      [['#5c5a64', 1], ['#84828e', 2], ['#403d48', 2], ['#26232c', 2]].reduce((x, [c, q]) => (box(g, x, 0, q, 26, c), x + q), 37);
      box(g, 35, 4, 11, 4, '#2a1316');
      box(g, 36, 5, 9, 1, '#84828e');
      box(g, 36, 6, 9, 1, '#403d48');
      put(g, A.furn('range'), 30, 65);
      box(g, 16, 46, 14, 8, Math.sin(picture.time * 9) > 0 ? '#ff9a4c' : '#f7843c');
      box(g, 19, 49, 8, 5, '#ffd77a');
    } else put(g, A.furn('camp'), 30, 65);
    put(g, A.furn('wireless'), 67, 65);
    for (let i = 0; i < 20; i++) {
      const x = 86 + (i % 5) * 7,
        y = 10 + ((i / 5) | 0) * 9;
      if (i < S.step + (S.bought || S.done ? 1 : 0)) nail(g, 'tally', x - 1, y - 1, i % 4);
      else {
        box(g, x + 2, y + 1, 1, 1, '#2a1316');
        box(g, x + 2, y, 1, 1, n >= 2 ? '#a8764a' : '#d8c6ac');
      }
    }
    nail(g, 'calendar', 124, 12);
    nail(g, 'ledge', 148, 25, 34);
    nail(g, 'ledge', 148, 41, 34);
    nail(g, 'curtains', 181, 7);
    const has = T.tour ? () => 0 : (id) => (S.chats[id] || 0) >= 6;
    for (const id in GIVEN) if (has(id)) GIVEN[id](g);
    if (S.seen.pine) {
      // (drawn small, not shrunk: every dot indoors is the same size)
      nail(g, 'pine', 157, 11, Math.floor(picture.time * 1.5) % 4);
    }
    const Q = [];
    Q.push([
      102,
      () => {
        put(g, A.furn('ownbed'), 230, 101);
      },
    ]);
    Q.push([
      114,
      () => {
        put(g, A.furn('kitchen'), 102, 114);
        if (n >= 4 && !T.tour) {
          put(g, A.furn('loaf'), 111, 103);
        }
        if (has('bev')) {
          put(g, A.furn('tablelamp', lit ? 1 : 0), 103, 95);
        }
      },
    ]);
    Q.push([
      88,
      () => {
        for (const x of n >= 3 && !T.tour ? [88, 116] : [88]) put(g, A.furn('seat'), x, 94);
      },
    ]);
    if (has('vern'))
      Q.push([
        100,
        () => {
          put(g, A.furn('gift'), 195, 101);
        },
      ]);
    if (S.seen.guest)
      Q.push([
        140,
        () => {
          put(g, A.furn('case2'), 157, 141);
        },
      ]);
    if (S.seen.caps) {
      nail(g, 'hubcap', 25, 7);
    }
    if (!T.tour)
      for (let i = 0; i < S.dogCount(); i++)
        Q.push([118 + (i >> 2) * 11, () => put(g, (i ? A.pups[i - 1] : A.dog).lie[i & 1], 161 + (i % 4) * 12, 118 + (i >> 2) * 11)]);
    const bd = T.bed;
    if (bd)
      Q.push([
        103,
        () => {
          // getting in, and getting out again
          const t = bd.t,
            inn = bd.dir > 0,
            lie = inn ? t > 0.75 : t < 1.5,
            hop = inn ? clamp((t - 0.35) / 0.4, 0, 1) : clamp((t - 1.5) / 0.4, 0, 1);
          if (lie) {
            const b = Math.round(Math.sin(picture.time * 1.8) * 0.6 + 0.5),
              hy = 55 - (inn ? 0 : t > 1 ? 2 : 0),
              up = !inn && t > 0.9;
            box(g, 214, hy, 11, 8, OUT);
            box(g, 215, hy + 1, 9, 7, '#e8a878');
            box(g, 215, hy + 1, 9, 2, '#6b4028');
            box(g, 215, hy + 2, 2, 3, '#6b4028');
            box(g, 223, hy + 2, 1, 2, '#6b4028');
            if (up) {
              box(g, 217, hy + 5, 1, 1, OUT);
              box(g, 221, hy + 5, 1, 1, OUT);
            } else {
              box(g, 217, hy + 5, 2, 1, '#a8603c');
              box(g, 221, hy + 5, 2, 1, '#a8603c');
            }
            box(g, 236, 54, 13, 2, OUT);
            box(g, 237, 54, 11, 1, '#c9975c');
            box(g, 239, 50, 7, 4, OUT);
            box(g, 240, 51, 5, 3, '#c9975c');
            // the bedclothes again, over the top of you, going up and down
            g.drawImage(A.furn('ownbed'), 3, 21, 46, 27 + b, 206, 62 - b, 46, 27 + b);
            box(g, 215, 69 - b, 11, 20, 'rgba(255,250,230,.18)');
            if (!inn && t < 1)
              for (let i = 0; i < 2; i++) {
                const q = (t * 0.8 + i * 0.5) % 1,
                  x = (232 + i * 5 + q * 6) | 0,
                  y = (54 - q * 18) | 0;
                box(g, x, y, 4, 1, '#fff6e0');
                box(g, x + 2, y + 1, 1, 1, '#fff6e0');
                box(g, x + 1, y + 2, 1, 1, '#fff6e0');
                box(g, x, y + 3, 4, 1, '#fff6e0');
              }
          } else {
            const a = inn ? [me.x, me.y] : [218, 78],
              b = inn ? [218, 78] : [me.x, me.y];
            put(g, A.you[inn ? 0 : 2][1], a[0] + (b[0] - a[0]) * hop, a[1] + (b[1] - a[1]) * hop - Math.sin(hop * Math.PI) * 13);
          }
        },
      ]);
    else Q.push([me.y, () => put(g, A.you[me.face][me.moving ? Math.floor(me.step / 9) & 3 : 1], me.x, me.y)]);
    Q.sort((a, b) => a[0] - b[0]);
    {
      const real = g;
      LK.rugs = [RUG];
      LK.stage(
        real,
        vw,
        vh,
        X,
        Y,
        Q,
        (p, q) => {
          g = p;
          q[1]();
        },
        S.clock.h,
      );
      g = real;
    }
    g.restore();
    if (T.tour) touring(g, X, Y);
    LK.indoors(g, vw, vh, [X, Y, w, h, floor], S.clock.h, picture.time, {
      gloss: 0.05, // old boards, swept
      crisp: 1,
      win: WIN,
      lamps: [
        [102, 74, 112, 0.95],
        ...(n >= 5 ? [[25, 50, (56 + Math.sin(picture.time * 8) * 1.4) | 0, 1.1, '255,140,60']] : []),
        ...(!T.tour && (S.chats.bev || 0) >= 6 ? [[102, 84, 54, 0.7, '255,205,120']] : []),
      ],
    });
    return null;
  };
};
