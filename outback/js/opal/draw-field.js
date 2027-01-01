// Outback: putting the field on the screen: what lies under everything, what stands, the digger, the washing, the lamps.
P.parts.opalDraw.field = (picture) => {
  const { A, box, clamp, dry, F, FD, gem, hash, heap, hole, HOT, lamp, LK, made, OLD, OUT, R, S, sign, T, winch } = picture;

  F.under = (g, seen, time) => {
    if (!seen(1755, 420)) return;
    const im = (c, x, y) => {
      if (seen(x)) g.drawImage(c, R(x - c.width / 2), R(y - c.height / 2));
    };
    for (const q of OLD) im(q.c, q.x, q.y);
    for (const h of S.holes) im(hole(h), h.x, h.y);
    if (made.size > S.holes.length + 6) for (const h of made.keys()) if (!S.holes.includes(h)) made.delete(h);
    for (const s of S.stones)
      if (s.f === undefined && seen(s.x)) {
        const c = dry[s.v % 5];
        box(g, s.x - 3, s.y, c.width - 1, 1, 'rgba(84,30,30,.42)');
        g.drawImage(c, s.x - 4, s.y - 6);
        if (T.act && T.act.s === s) {
          const b = Math.sin(time * 6) > 0 ? 1 : 0;
          for (const [a, e] of [
            [-1, -1],
            [1, -1],
            [-1, 1],
            [1, 1],
          ]) {
            const X = s.x + a * (7 + b),
              Y = s.y - 3 + e * (6 + b);
            box(g, a < 0 ? X : X - 2, Y, 3, 1, '#fffbe0');
            box(g, X, e < 0 ? Y : Y - 2, 1, 3, '#fffbe0');
          }
        }
      }
  };

  // everything that stands up. (Q: what's to be drawn, nearest last. g: the pen)
  F.show = (Q, g, seen, time, put, skirt) => {
    if (!seen(1755, 420)) return;
    const me = T.me,
      D = F.dig;
    for (const [x, y, k] of FD.heaps)
      if (seen(x))
        Q.push([
          y,
          () => {
            if (!g.shade) put(g, heap[k], x, y);
          },
        ]);
    if (seen(F.SIGN[0]))
      Q.push([
        F.SIGN[1],
        () => {
          put(g, sign, ...F.SIGN);
          skirt(sign, ...F.SIGN);
        },
      ]);
    for (const [i, [x, y]] of FD.winches.entries())
      if (seen(x))
        Q.push([
          y + 2,
          () => {
            winch(g, x, y + 2, 25, 1.1 + i, i ? 40 : 9, 0);
            lamp(g, x - 29, y - 14);
          },
        ]);
    for (const h of S.holes)
      if (h.n >= 7 && seen(h.x)) {
        const on = D && D.h === h ? D.t / D.d : 0,
          w = F.size(h.n)[0] + 1;
        Q.push([h.y + 2, () => winch(g, h.x, h.y + 2, w, on ? on * 19 : 1.1, on ? (on < 0.45 ? 6 + on * 60 : 33 - (on - 0.45) * 49) : 6, on > 0.45)]);
      }
    for (const s of S.stones)
      if (s.f !== undefined) {
        const t = clamp(s.f / 0.4, 0, 1),
          x = s.x0 + (s.x - s.x0) * t,
          y = s.y0 + (s.y - s.y0) * t,
          z = Math.sin(t * 3.1416) * 24;
        if (s.f > 0) Q.push([y + 1, () => g.drawImage(dry[s.v % 5], R(x) - 4, R(y - z) - 6)]);
      }
    for (const b of F.bits) Q.push([b.y + 3, () => box(g, R(b.x), R(b.y - b.z), b.c ? 2 : 3, 2, ['#c4633c', '#f0d9b2', '#fff6e4'][b.c])]);
    const p = F.pail;
    if (p)
      Q.push([
        p.y,
        () => {
          const x = R(p.x),
            y = R(p.y);
          box(g, x - 7, y - 11, 14, 12, OUT);
          box(g, x - 6, y - 10, 12, 10, '#7d8a90');
          box(g, x - 6, y - 10, 3, 10, '#b4c0c4');
          box(g, x - 8, y - 12, 16, 5, OUT);
          box(g, x - 7, y - 11, 14, 3, '#6fb0c4');
          box(g, x - 7 + (((time * 5) | 0) % 8), y - 10, 4, 1, '#d4f0f0');
        },
      ]);
    if (F.swing || D) {
      const it = D ? 1 - D.t / D.d : 1 - F.swing.t / 0.34,
        tool = D ? 'shovel' : F.swing.tool,
        st = D ? F.stage(D.n) : 1;
      if (st === 1) {
        const im = A.icon[tool],
          f = me.face,
          s = Math.sin(it * Math.PI),
          X = f === 0 ? 10 + s * 3 : f === 1 ? -10 - s * 3 : f === 2 ? 5 : -5,
          Y = f === 3 ? -19 : -13 + (tool === 'shovel' ? s * 6 : -s * 3);
        Q.push([
          me.y + (f === 3 ? -0.2 : 0.2),
          () => {
            g.save();
            g.translate(R(me.x + X), R(me.y + Y));
            if (f === 1) g.scale(-1, 1);
            if (tool === 'shovel') g.rotate(1.2 - it * 1.5);
            g.drawImage(im, -8, -8);
            g.restore();
          },
        ]);
      }
    }
  };

  // you, while you're digging: beside it, in it, or down it. True if that's you drawn
  F.digger = (Q, g, put) => {
    const D = F.dig;
    if (!D) return false;
    const st = F.stage(D.n),
      h = D.h,
      me = T.me,
      t = D.t / D.d;
    if (st === 1 || st === 4) return false;
    const im = A.you[2][1],
      hop = clamp(t < 0.5 ? t / 0.16 : (1 - t) / 0.16, 0, 1),
      [, b] = F.size(D.n),
      full = im.height,
      deep = st === 2 ? R(full * 0.62) : 12,
      y1 = h.y + R(b * 0.35);
    if (hop < 1) {
      const x = me.x + (h.x - me.x) * hop,
        y = me.y + (y1 - me.y) * hop - Math.sin(hop * 3.1416) * 11;
      Q.push([Math.max(me.y, y1) + 1, () => put(g, im, x, y)]);
      return true;
    }
    const bob = R(Math.sin(t * 25) * 1.6),
      vis = clamp(deep + bob, 5, full),
      X = R(h.x - im.width / 2);
    Q.push([
      y1,
      () => {
        g.drawImage(im, 0, 0, im.width, vis, X, y1 - vis, im.width, vis);
        if (st === 2 || bob > 0) {
          box(g, X + im.width - 2, y1 - vis - 3 + bob, 3, 9, OUT);
          box(g, X + im.width - 1, y1 - vis - 2 + bob, 1, 7, '#c79a63');
        }
      },
    ]);
    return true;
  };

  // on top of everything, and in its own light: the stone coming up out of the bucket
  F.over = (g, cx, cy, time) => {
    for (const w of F.wash) {
      const px = w.p.x - cx,
        py = w.p.y - cy;
      if (w.t < 0.3) {
        const t = w.t / 0.3,
          x = w.x - cx + (px - w.x + cx) * t,
          y = w.y - cy + (py - 10 - w.y + cy) * t - Math.sin(t * 3.1416) * 18;
        g.drawImage(dry[w.v % 5], R(x) - 4, R(y) - 5);
        continue;
      }
      if (w.t < 0.5) {
        const k = (w.t - 0.3) / 0.2;
        for (let i = 0; i < 6; i++) box(g, R(px + (i - 2.5) * 3 * (1 + k)), R(py - 13 - Math.sin(k * 3.1416) * (5 + hash(i, w.v) * 7)), 1, 2, '#d4f0f0');
        continue;
      }
      const u = w.t - 0.5,
        end = clamp((w.hold - u) / 0.16, 0, 1),
        up = clamp(u / 0.2, 0, 1),
        rise = (1 - (1 - up) ** 2) * (w.k === 'rock' ? 13 : w.k === 'potch' ? 17 : 26),
        x = R(px),
        y = R(py - 12 - rise),
        good = P.GEMS[w.k];
      if (w.k === 'rock' && end < 1) {
        g.globalAlpha = end;
        gem.rock(g, R(x + (1 - end) * 9), R(y + (1 - end) * 9), time, w.v);
        g.globalAlpha = 1;
        continue;
      }
      if (w.k !== 'rock' && w.k !== 'potch') {
        const r = (good ? 44 : 24) * up * end,
          n = good ? 12 : 8;
        g.save();
        g.globalCompositeOperation = 'lighter';
        LK.pool(g, x, y, R(r * 1.3) + 1, '120,220,220', 0.4 * end, 1);
        g.restore();
        for (let i = 0; i < n; i++) {
          const a = (i / n) * 6.283 + time * 0.5,
            l = r * (i % 2 ? 0.72 : 1),
            s = good ? 20 : 11;
          for (let k = s; k < l; k += 2)
            box(g, R(x + Math.cos(a) * k), R(y + Math.sin(a) * k), good && k < s + 8 ? 2 : 1, good && k < s + 8 ? 2 : 1, HOT[(i + ((time * 6) | 0)) % 7]);
        }
      }
      g.globalAlpha = end;
      gem[w.k](g, x, y, time, w.v);
      if (u < 0.5) for (let i = 0; i < 3; i++) box(g, x - 4 + i * 4, R(y + 7 + ((u * 60 + i * 5) % 16)), 1, 2, '#bfe6ee');
      g.globalAlpha = 1;
    }
  };

  F.lights = () =>
    FD.winches.flatMap(([x, y]) => [
      [x - 29, y - 18, 22, 0.8, '255,214,140'],
      [x - 29, y + 2, 66, 0.62],
    ]);

  // a good stone in the sun lights up whatever’s round it: you, the ground
  F.glow = (time) =>
    F.wash.flatMap((w) => {
      if (w.k === 'rock' || w.k === 'potch' || w.t < 0.5) return [];
      const u = clamp((w.t - 0.5) / 0.2, 0, 1) * clamp((w.hold + 0.5 - w.t) / 0.16, 0, 1),
        big = P.GEMS[w.k] ? 1 : 0;
      return [0, 1, 2].map((i) => {
        const a = time * 1.6 + i * 2.1;
        return [w.p.x + Math.cos(a) * 16, w.p.y - 20 + Math.sin(a) * 9, big ? 84 : 50, (big ? 1.1 : 0.7) * u, ['90,220,230', '255,120,110', '150,240,130'][i]];
      });
    });

  F.pale = [FD.x0, FD.y0, FD.x1, FD.y1];

  F.moths = FD.winches.map(([x, y]) => [x - 29, y - 18]);
};
