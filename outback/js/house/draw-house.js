// Outback: one picture of the homestead’s inside (D.house), better at each fixing-up.
P.parts.townDraw.house = (picture) => {
  const { A, box, clamp, curtains, D, DUSK, GIVEN, LK, OUT, put, S, sky, T, touring, WETD, yardAt } = picture;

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
    box(g, -9, -11, w + 18, h + 22, OUT);
    for (let y = -10; y < h + 10; y += 5) {
      box(g, -8, y, 7, 4, '#8f6a4c');
      box(g, w + 1, y, 7, 4, '#8f6a4c');
    }
    box(g, -8, -10, w + 16, 9, n >= 1 ? '#a5503c' : '#8b7168');
    for (let x = -8; x < w + 8; x += 4) box(g, x, -10, 1, 9, n >= 1 ? '#c67a5c' : '#a88f82');
    box(g, -8, h + 1, w + 16, 9, '#8f6a4c');
    box(g, 0, 0, w, floor - 8, n >= 2 ? '#e6d3ac' : '#b3a08c');
    for (let y = 6; y < floor - 10; y += 9) box(g, 0, y, w, 1, n >= 2 ? '#d4bd92' : '#9c8a78');
    box(g, 0, floor - 14, w, 6, '#8f6a4c');
    for (let y = floor - 8; y < h; y += 8) {
      box(g, 0, y, w, 8, y % 16 < 8 ? '#b0835a' : '#a87b53');
      box(g, 0, y + 7, w, 1, '#8a6040');
      for (let x = (y * 17) % 60; x < w; x += 60) box(g, x, y, 1, 7, '#8a6040');
    }
    // a window with whatever's outside in it
    box(g, 186, 12, 30, 24, OUT);
    g.drawImage(
      sky(28, 22, S.rain ? WETD : S.clock.h > 18 ? DUSK : ['#8fc3d0', '#a9d3d6', '#c9e2d6'], 'win' + (S.clock.h > 18 ? 1 : 0) + (S.rain ? 1 : 0)),
      187,
      13,
    );
    box(g, 200, 13, 1, 22, '#f4e6c6');
    box(g, 187, 23, 28, 1, '#f4e6c6');
    if (S.rain) {
      g.fillStyle = 'rgba(220,230,240,.7)';
      for (let i = 0; i < 9; i++) g.fillRect(188 + i * 3, (14 + ((picture.time * 60 + i * 7) % 18)) | 0, 1, 3);
    }
    if (n >= 5) {
      box(g, 37, 0, 7, 26, OUT);
      box(g, 38, 0, 5, 26, '#322f38');
      box(g, 38, 0, 2, 26, '#5c5a62');
      put(g, A.furn('range'), 30, 65);
      box(g, 16, 46, 14, 8, Math.sin(picture.time * 9) > 0 ? '#ff9a4c' : '#f7843c');
      box(g, 19, 49, 8, 5, '#ffd77a');
    } else put(g, A.furn('camp'), 30, 65);
    put(g, A.furn('wireless'), 67, 65);
    for (let i = 0; i < 20; i++) {
      const x = 86 + (i % 5) * 7,
        y = 10 + ((i / 5) | 0) * 9;
      if (i < S.step + (S.bought || S.done ? 1 : 0)) {
        box(g, x, y, 6, 7, OUT);
        box(g, x + 1, y + 1, 4, 5, ['#d98f5e', '#c9b38a', '#8fb0a8', '#e2b85a'][i % 4]);
        box(g, x + 1, y + 4, 4, 2, '#a5583c');
      } else if (i < 20) box(g, x + 2, y, 1, 1, '#8a6040');
    }
    box(g, 125, 14, 15, 19, OUT);
    box(g, 126, 15, 13, 17, '#fff6e0');
    box(g, 126, 15, 13, 5, '#c9543c');
    for (let i = 0; i < 12; i++) box(g, 127 + (i % 4) * 3, 22 + ((i / 4) | 0) * 3, 1, 1, '#8a6047');
    box(g, 148, 26, 36, 3, OUT);
    box(g, 148, 42, 36, 3, OUT);
    curtains(g);
    const has = T.tour ? () => 0 : (id) => (S.chats[id] || 0) >= 6;
    for (const id in GIVEN) if (has(id)) GIVEN[id](g);
    if (S.seen.pine) {
      g.save();
      g.translate(166, 21);
      g.scale(0.42, 0.42);
      T.field.gem.pine(g, 0, 0, picture.time * 0.4, 3);
      g.restore();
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
          box(g, 98, 100, 9, 3, OUT);
          box(g, 99, 98, 7, 3, '#f0c94a');
          box(g, 100, 97, 3, 1, '#f7e08a');
          box(g, 99, 101, 7, 1, '#6da3a6');
        }
        if (has('bev')) {
          box(g, 100, 93, 5, 2, OUT);
          box(g, 101, 83, 3, 10, OUT);
          box(g, 102, 84, 1, 9, '#c9954e');
          box(g, 97, 76, 11, 8, OUT);
          box(g, 98, 77, 9, 6, lit ? '#ffe3a0' : '#e8c98c');
          box(g, 98, 77, 9, 1, '#fff2cc');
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
      box(g, 27, 8, 11, 11, OUT);
      box(g, 28, 9, 9, 9, '#d9dbdc');
      box(g, 31, 12, 3, 3, '#e2b85a');
    }
    box(g, 150, 106, 56, 28, '#a5583c');
    box(g, 152, 108, 52, 24, '#d98f5e');
    box(g, 155, 111, 46, 18, '#b4694a');
    if (!T.tour)
      for (let i = 0; i < S.dogCount(); i++)
        Q.push([118 + (i >> 2) * 11, () => put(g, (i ? A.pups[i - 1] : A.dog).lie[i & 1], 161 + (i % 4) * 12, 118 + (i >> 2) * 11)]);
    box(g, 118, h - 3, 24, 9, '#5b3a30');
    box(g, 120, h - 2, 20, 8, S.clock.h > 18 ? '#6b4668' : '#e8ae80');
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
            g.drawImage(A.furn('ownbed'), 2, 20, 46, 27 + b, 206, 62 - b, 46, 27 + b);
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
    P.makeRoomEdge(g, { w, h });
    Q.sort((a, b) => a[0] - b[0]);
    {
      const real = g;
      LK.rugs = [[150, 106, 56, 28]];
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
      gloss: 0.5, // polished boards
      win: [[201, 36, 28]],
      lamps: [
        [102, 74, 112, 0.95],
        ...(n >= 5 ? [[25, 50, (56 + Math.sin(picture.time * 8) * 1.4) | 0, 1.1, '255,140,60']] : []),
        ...(!T.tour && (S.chats.bev || 0) >= 6 ? [[102, 84, 54, 0.7, '255,205,120']] : []),
      ],
    });
    return null;
  };
};
