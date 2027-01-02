// Outback: one picture of the shed (D.frame): everything that stands, back to front, then dust and the sun through the iron.
P.parts.shedDraw.frame = (picture) => {
  const { A, bare, box, clamp, D, FL, H, HH, JOINS, lightable, lightSheets, LK, machine, OUT, put, rail, relight, room, S, stuffPen, W } = picture;

  const KIND = ['wool', 'hide', 'feather', 'hide'],
    mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

  D.solid = 1; // the light in draw-light.js. 0: the old, flat way

  const beastFor = (i, k, go, st, f) =>
    k === 0
      ? (S.hand && i === S.DUCHESS ? A.sheep[3] : A.woolly).get(f, go ? 'walk' : 'stand', Math.floor(st / 5) & 3)
      : k === 1
        ? (go ? A.cow[i % 2].walk[Math.floor(st / 7) & 3] : A.cow[i % 2].stand)[f]
        : k === 2
          ? (go ? A.emu.walk[Math.floor(st / 9) & 3] : A.emu.stand)[f]
          : (go ? A.camel.walk[Math.floor(st / 9) & 3] : A.camel.stand)[f];

  const onTable = (g, x, y) => {
    const it = H.item(),
      n = H.table;
    for (let i = 0; i < n; i++) {
      const w = it === 'fleece' ? 22 : 13,
        per = it === 'fleece' ? 3 : 5,
        r = (i / per) | 0,
        c = i % per,
        X = x - (((per - 1) * w) / 2) * 0.9 + c * w * 0.9 + (r % 2) * 5,
        Y = y - r * (it === 'fleece' ? 7 : 5) - (i === n - 1 ? Math.round(H.thump * 2) : 0);
      if (it === 'fleece') put(g, A.fleece[(i * 7) % 3], X, Y + (c % 2) * 2);
      else put(g, A.icon[it], X, Y + (c % 2) * 2);
    }
  };

  // ---------- the whole picture ----------
  D.frame = (g, vw, vh) => {
    H.lift = (H.lift || 0) + ((H.voiced ? 40 : 0) - (H.lift || 0)) * (1 - 0.88 ** clamp((picture.time - (D.at || 0)) * 60, 0, 6)); // out of the way of somebody talking
    D.at = picture.time;
    const X = Math.round((vw - W) / 2),
      Y = Math.round(Math.max(14, (vh - HH) / 2 + 3) - H.lift),
      me = H.me,
      dim = clamp((S.clock.h - 17) / 1.6, 0, 1);
    D.cx = -X;
    D.cy = -Y;
    box(g, 0, 0, vw, vh, '#1c1018');
    const main = g,
      fine = D.solid && LK.solid && lightable(),
      [paint, stuff] = lightSheets;
    main.save();
    main.translate(X, Y);
    if (fine) {
      // onto two sheets of its own first: the colours, and what it’s all made of
      for (const [i, q] of lightSheets.entries()) {
        q.setTransform(1, 0, 0, 1, 10, 12);
        q.drawImage(bare()[i], -10, -12);
      }
      stuffPen.to = stuff;
      g = paint;
    } else g.drawImage(room, -10, -12);
    // the cords, swinging a bit
    const cords = (g) => {
      for (const [x, on] of [
        [H.STAND[0], H.st === 'up'],
        [H.MATE[0], H.mate && H.mate.on != null],
      ]) {
        const sw = Math.sin(picture.time * 1.3 + x) * 2,
          to = on ? 74 : 40;
        for (let y = 19; y < to; y++) box(g, x + Math.sin((y - 19) / 24) * sw, y, 2, 1, y % 3 ? '#4a464e' : '#8d9198');
        if (!on) {
          box(g, x + sw - 2, to, 6, 10, OUT);
          box(g, x + sw - 1, to + 1, 4, 8, '#b9bdbc');
        }
      }
    };
    cords(g);
    if (fine) cords(stuffPen);
    const Q = [],
      W1 = H.work;
    for (const q of H.pen)
      Q.push([
        q.y,
        () => {
          const on = W1 && W1.q === q,
            p = on ? W1.t / W1.d : 0,
            im = beastFor(q.i, H.K(), q.go, q.st, q.f),
            jig = on ? Math.round(Math.sin(picture.time * 40)) : 0;
          if (on && !H.K()) {
            const s = (q.i === S.DUCHESS ? A.shornDark : A.shorn).get(q.f, 'stand', 0);
            put(g, s, q.x + jig, q.y);
            const w = Math.round(im.width * (1 - p));
            if (w > 0) {
              const X = Math.round(q.x + jig - im.width / 2),
                Y = Math.round(q.y - im.height + 1),
                sx = W1.side < 0 ? im.width - w : 0;
              g.drawImage(im, sx, 0, w, im.height, X + sx, Y, w, im.height);
            }
          } else put(g, im, q.x + jig, q.y);
        },
        0,
        KIND[H.K()],
      ]);
    Q.push([H.PEN[1], () => rail(g, H.PEN[0] - 4, H.PEN[1] + 1, H.PEN[2] + 4)]);
    Q.push([H.PEN[3] + 4, () => rail(g, H.PEN[0] - 4, H.PEN[3] + 5, H.PEN[2] + 4)]);
    for (let y = H.PEN[1] + 12; y < H.PEN[3]; y += 14) {
      const gap = Math.abs(y - H.GATE[1]) < 17;
      if (gap) continue;
      Q.push([
        y,
        () => {
          box(g, H.PEN[2] + 1, y - 19, 5, 20, OUT);
          box(g, H.PEN[2] + 2, y - 18, 3, 18, '#94704e');
          if (!gap) {
            box(g, H.PEN[2] + 2, y - 17, 3, 14, '#c09a70');
            box(g, H.PEN[2] + 2, y - 17, 3, 2, '#e0bc8c');
          }
        },
      ]);
    }
    {
      const x = H.PEN[2] + 2,
        y = H.GATE[1] - 17;
      Q.push([
        y,
        () => {
          for (const [h, c] of [
            [17, '#d9b58a'],
            [10, '#c09a70'],
            [3, '#b0835a'],
          ])
            for (let i = 0; i < 24; i++) {
              box(g, x + i, y - h - 1 - (i >> 2), 1, 5, OUT);
              box(g, x + i, y - h - (i >> 2), 1, 3, c);
            }
        },
      ]);
    } // the pen gate, standing open
    if (H.st === 'up' && H.on !== undefined && H.up && H.up.i >= 0)
      Q.push([H.STAND[1], () => put(g, beastFor(H.on, H.K(), 0, 0, 1), H.STAND[0] - 8, H.STAND[1]), 0, KIND[H.K()]]);
    const m = H.mate;
    if (m) {
      Q.push([
        m.y,
        () => {
          const w = m.on != null ? Math.round(Math.sin(picture.time * 6) * 2) : 0;
          put(g, A.folk[m.id][2][m.on != null && Math.sin(picture.time * 6) > 0 ? 2 : 1], m.x + w, m.y);
          if (m.on != null) {
            const wool = clamp(m.t / 10, 0, 1);
            put(g, (wool > 0.4 ? A.woolly : A.shorn).get(0, 'stand', 0), m.x + 6, m.y + 6);
            if (!g.shade && Math.random() < 0.12) H.puff(m.x + 6, m.y - 4, 0);
          }
        },
        0,
        'cloth',
      ]);
    }
    for (const o of H.out)
      Q.push([
        o.y,
        () => {
          const k = H.K();
          put(
            g,
            k ? beastFor(o.i, k, 1, o.t * 60, 0) : (o.i === S.DUCHESS ? A.shornDark : A.shorn).get(o.via && !o.up ? 0 : 3, 'walk', Math.floor(o.t * 16) & 3),
            o.x,
            o.y - o.z,
          );
        },
        0,
        KIND[H.K()],
      ]);
    Q.push([
      H.TABLE[1] + 6,
      () => {
        put(g, A.furn('sorting'), H.TABLE[0], H.TABLE[1] + 24);
        onTable(g, H.TABLE[0], H.TABLE[1] + 2);
      },
    ]);
    Q.push([H.MACH[1] - 1, () => machine(g, H.mach(), H.MACH[0], H.MACH[1])]);
    // bales waiting by the door
    const pop = H.pack && H.pack.ph === 'pop' ? clamp((H.pack.t - 0.45) / 0.5, 0, 1) : 0,
      made = H.pack ? H.pack.boxes - (pop > 0 && pop < 1 ? 1 : 0) : S.dock;
    for (let i = 0; i < made; i++) Q.push([166, () => put(g, A.goods(H.item()), 196 + i * 28, 170)]);
    if (pop > 0 && pop < 1)
      Q.push([
        171,
        () =>
          put(
            g,
            A.goods(H.item()),
            H.MACH[0] + (196 + made * 28 - H.MACH[0]) * pop,
            H.MACH[1] + 4 + (170 - H.MACH[1] - 4) * pop - Math.abs(Math.sin(pop * 8)) * 14 * (1 - pop),
          ),
      ]);
    Q.push([150, () => put(g, A.dog.lie[1], 130, 150), 0, 'hide']);
    if (!(H.st === 'up' && H.up && H.up.i >= 0))
      Q.push([
        me.y,
        () => {
          put(g, A.you[me.face][me.moving ? Math.floor(me.step / 10) & 3 : 1], me.x, me.y);
          if (W1 && W1.t > 0.1) {
            const s = Math.sin(W1.t * 22) * 3,
              X = Math.round(me.x - W1.side * (9 + s * 0.4)),
              Y = Math.round(me.y - 13 + s);
            if (W1.C.tool === 'shear') {
              for (let i = 0; i < 26; i++) {
                const t = i / 25;
                box(g, X + (H.STAND[0] - X) * t, Y + (19 - Y) * t + Math.sin(t * 3.14) * 14, 1, 1, i % 2 ? '#6b7078' : '#a9adb2');
              }
              box(g, X - 3, Y - 2, 7, 5, OUT);
              box(g, X - 2, Y - 1, 5, 3, '#d9dbd8');
            } else if (W1.C.do !== 'milk' && W1.C.do !== 'look') {
              box(g, X - 4, Y - 2, 9, 5, OUT);
              box(g, X - 3, Y - 1, 7, 2, '#b3794a');
              box(g, X - 3, Y + 1, 7, 1, '#e6cf9a');
            }
          }
          if (H.arms) {
            const b = Math.round(Math.sin(me.step / 7));
            if (H.item() === 'fleece') put(g, A.fleece[0], me.x, me.y - 5 + b);
            else put(g, A.icon[H.item()], me.x, me.y - 3 + b);
          }
        },
        0,
        'cloth',
      ]);
    else Q.push([H.STAND[1] - 1, () => put(g, A.you[2][1], H.STAND[0], H.STAND[1] - 4), 0, 'cloth']);
    Q.sort((a, b) => a[0] - b[0]);
    {
      const real = g;
      LK.mute = fine; // (the shed has a light of its own)
      try {
        LK.stage(
          real,
          fine ? W + 20 : vw,
          fine ? HH + 24 : vh,
          fine ? 10 : X,
          fine ? 12 : Y,
          Q,
          (p, q) => {
            g = p;
            q[1]();
          },
          S.clock.h,
        );
      } finally {
        LK.mute = 0;
      }
      if (fine)
        for (const q of Q) {
          g = stuffPen;
          stuffPen.kind = q[3];
          q[1]();
        }
      stuffPen.kind = null;
      g = real;
    }
    const flying = (g) => {
      for (const f of H.fly) {
        const im = H.item() === 'fleece' ? A.fleece[f.v % 3] : A.icon[H.item()],
          sq = 1 + Math.sin(f.a * Math.PI) * 0.25;
        g.save();
        g.translate(Math.round(f.x), Math.round(f.y));
        g.scale(sq, 2 - sq);
        g.drawImage(im, (-im.width / 2) | 0, (-im.height / 2) | 0);
        g.restore();
      }
    };
    flying(g);
    if (fine) flying(stuffPen);
    for (const q of H.dust) {
      g.globalAlpha = 1 - q.t / 0.8;
      if (H.item() === 'fleece' && q.k === 0) g.drawImage(A.wool[q.v], q.x | 0, q.y | 0, 5, 4);
      else box(g, q.x | 0, q.y | 0, 2, 2, '#f4dfb8');
      g.globalAlpha = 1;
    }
    const dusk = LK.dusk(S.clock.h),
      day = (1 - dusk) * (1 - LK.dull() * 0.5),
      fl = 1 + Math.sin(picture.time * 7) * 0.02;
    if (fine) {
      const lamp = [1, 0.5, 0.17].map((v) => v * (0.5 + 1.9 * dusk) * fl);
      g = main;
      g.drawImage(
        relight({
          air: mix([0.1, 0.065, 0.15], [0.55, 0.42, 0.34], day),
          sky: mix([0.03, 0.03, 0.07], [1, 0.93, 0.78], day),
          sun: day * 2.6 * (1 - LK.dull() * 0.8),
          lamps: [
            [H.STAND[0], 74, 40, 150, lamp],
            [H.TABLE[0], 104, 40, 150, lamp],
            [H.CHUTE[0], 50, 16, 60, [0.5, 0.56, 0.58].map((v) => v * day * 1.6)],
            [H.DOOR[0], 182, 20, 90, [1, 0.72, 0.46].map((v) => v * day * 1.7)],
          ],
        }),
        -10,
        -12,
      );
    }
    // sun through the joins in the iron, and what's floating in it
    if (dim < 1) {
      // (with the new light the sun lies on the boards, and nothing soft goes over the top: INTERIORS.md)
      g.globalCompositeOperation = 'lighter';
      for (const x of fine ? [] : JOINS)
        for (let y = 8; y < 165; y++) {
          const w = 3 + (y - 8) * 0.13;
          g.fillStyle = `rgba(255,196,120,${(0.055 * (1 - dim) * (1 - y / 230)).toFixed(3)})`;
          const a = Math.round(x + (y - 8) * 0.36);
          if (a < W) g.fillRect(a, y, Math.min(Math.round(w), W - a), 1);
        }
      g.globalCompositeOperation = 'source-over';
      for (const q of picture.motes) {
        const x = (q.x + picture.time * (3 + q.s * 5)) % W,
          y = 14 + ((q.y + Math.sin(picture.time * 0.6 + q.s * 9) * 8 + 150) % 146);
        g.fillStyle = `rgba(255,240,205,${0.3 + 0.5 * Math.max(0, Math.sin(picture.time + q.s * 12))})`;
        g.fillRect(x | 0, y | 0, 1, 1);
      }
    }
    g.restore();
    if (fine) return void LK.edge(g, vw, vh, 0.3);
    LK.indoors(g, vw, vh, [X, Y, W, HH, FL], S.clock.h, picture.time, {
      crisp: 1,
      win: [],
      lamps: [
        [H.STAND[0], 74, 104, 1.1],
        [H.TABLE[0], 104, 104, 1.1],
      ],
    });
  };

  // the slow part of it, once, while the game’s loading and nobody’s waiting for the door to open
  D.warm = () => {
    if (!lightable()) return;
    bare();
    relight({ air: [0, 0, 0], sky: [0, 0, 0], sun: 0, lamps: [0, 0, 0, 0].map(() => [0, 0, 1, 1, [0, 0, 0]]) });
  };

  D.tick = (dt) => {
    picture.time += dt;
  };
};
