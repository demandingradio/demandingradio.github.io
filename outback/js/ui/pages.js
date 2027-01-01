// Outback: laying a list of blocks out on pages cut to fit, and the plates and meters.
P.parts.ui.pages = (paper) => {
  const { bx, FAINT, frame, ink, INK, inlay, key, keyW, LINE, RED, studs, ui, wide, wrap } = paper;

  // ---------- blocks: each knows how tall it is at a given width, and can only draw inside that ----------
  const block = {
    text: (b, w) => {
      const L = wrap(b.s, w);
      return {
        h: L.length * LINE - 1,
        cut: (room) => {
          const n = Math.floor((room + 1) / LINE);
          return n < 1
            ? null
            : [
                { ...b, s: L.slice(0, n).join('\n') },
                { ...b, s: L.slice(n).join('\n') },
              ];
        },
        draw: (g, x, y, box) => L.forEach((l, i) => ink(g, l, b.mid ? x + ((w - wide(l)) >> 1) : x, y + i * LINE, b.c || INK, box)),
      };
    },
    keys: (b, w) => {
      const kw = b.k.reduce((t, k) => t + keyW(k) + 2, 0),
        col = Math.min(b.col || 62, (w * (b.col ? 0.75 : 0.45)) | 0),
        under = kw > col,
        tw = under ? w : w - col - 4,
        L = wrap(b.s, tw),
        h = under ? 16 + L.length * LINE : Math.max(15, L.length * LINE + 2);
      return {
        h,
        draw: (g, x, y, box) => {
          let q = x;
          for (const k of b.k) q = key(g, k, q, y, box) + 2;
          L.forEach((l, i) => ink(g, l, under ? x : x + col + 4, y + (under ? 16 : 2) + i * LINE, INK, box));
        },
      };
    },
    gap: (b) => ({ h: b.h, draw() {} }),
    pic: (b, w) => ({ h: b.h(w), draw: (g, x, y, box, room) => b.f(g, x, y, room, box) }),
    rule: () => ({
      h: 5,
      draw: (g, x, y, box, w) => {
        g.fillStyle = '#d9b592';
        g.fillRect(x, y + 2, w, 1);
      },
    }),
    feed: (b, w) => {
      const n = Math.min(12, Math.floor((w + 2) / 11));
      return {
        h: 9,
        draw: (g, x, y) => {
          for (let i = 0; i < n; i++) {
            g.globalAlpha = (i + 0.5) / n < b.v ? 1 : 0.16;
            g.drawImage(ui.tuft[(i + 0.5) / n < b.v ? 1 : 0][2][i % 3], x + i * 11, y + 2);
          }
          g.globalAlpha = 1;
        },
      };
    },
  };

  // lay blocks out on as many pages as they need; each page is { w, h, items }
  ui.lay = (blocks, vw, vh, maxW, padX = 14, padY = 11, foot = 0) => {
    const room = Math.min(maxW, vw - 12) - padX * 2,
      tall = vh - 12 - padY * 2 - foot,
      pages = [[]];
    let y = 0;
    const Q = [...blocks];
    while (Q.length) {
      const b = Q.shift(),
        m = block[b.t || 'text'](b, room);
      if (y + m.h > tall) {
        const c = m.cut && m.cut(tall - y);
        if (c) {
          const f = block.text(c[0], room);
          pages.at(-1).push({ m: f, y });
          Q.unshift(c[1]);
        } else if (y > 0) Q.unshift(b);
        else {
          pages.at(-1).push({ m, y });
        }
        if (Q.length) {
          pages.push([]);
          y = 0;
        }
        continue;
      }
      pages.at(-1).push({ m, y });
      y += m.h + (b.after ?? 4);
    }
    return pages
      .filter((p) => p.length)
      .map((items, i, all) => {
        const last = items.at(-1);
        return {
          w: room + padX * 2,
          h: last.y + last.m.h + padY * 2 + foot,
          foot,
          items,
          room,
          padX,
          padY,
          turn: all.length > 1 ? i + 1 + ' of ' + all.length : '',
        };
      });
  };

  ui.paper = (g, p, x, y, look = 'page') => {
    const { w, h } = p;
    g.fillStyle = 'rgba(40,14,16,.32)';
    g.fillRect(x + 2, y + 3, w, h);
    const t = look === 'tip' ? 2 : 3;
    frame(g, x, y, w, h, t);
    inlay(g, x + t + 1, y + t + 1, w - t * 2 - 2, h - t * 2 - 2);
    if (look === 'card') studs(g, x, y, w, h);
    const box = { x, y, w, h };
    if (ui.watch) ui.log.push({ page: 1, ...box });
    for (const i of p.items) i.m.draw(g, x + p.padX, y + p.padY + i.y, box, p.room);
    if (p.foot) {
      const s = p.say || 'Click',
        q = y + h - p.foot - 3;
      if (p.turn) ink(g, p.turn, x + p.padX, q, FAINT, box);
      ink(g, s, x + w - p.padX - wide(s), q, FAINT, box);
    }
    return box;
  };

  ui.slip = (g, blocks, vw, vh, maxW, at) => {
    const p = ui.lay(blocks, vw, vh, maxW, 9, 8)[0],
      tight = Math.min(
        p.w,
        Math.max(...blocks.map((b) => (b.t === 'keys' ? (b.col || 62) + 4 + wide(b.s) : Math.max(...String(b.s).split('\n').map(wide))))) + 18,
      );
    const q = ui.lay(blocks, vw, vh, Math.max(tight, 28), 9, 8)[0],
      x = Math.round(Math.max(4, Math.min(vw - q.w - 7, at(q.w, q.h)[0]))),
      y = Math.round(Math.max(4, Math.min(vh - q.h - 7, at(q.w, q.h)[1])));
    return ui.paper(g, q, x, y, 'slip');
  };

  // a button of its own, for moving on. It's the only thing that ever takes you somewhere you didn't walk
  ui.push = (g, s, x, y, w, h, on) => {
    bx(g, x + 2, y + 3, w, h, 'rgba(40,14,16,.32)');
    frame(g, x, y, w, h, 3);
    bx(g, x + 3, y + 3, w - 6, h - 6, on ? '#ffefb8' : '#f7cf7c');
    bx(g, x + 3, y + 3, w - 6, 2, '#fff6d8');
    bx(g, x + 3, y + h - 6, w - 6, 3, '#dca04c');
    const b = { x, y, w, h };
    if (ui.watch) ui.log.push({ page: 1, ...b });
    ink(g, s, x + 9, y + 7, '#6b2416', b);
    const q = x + w - 15 + Math.round(Math.sin(performance.now() / 220));
    for (let i = 0; i < 5; i++) bx(g, q + i, y + 7 + i, 1, 9 - i * 2, '#b03a26');
    return b;
  };

  ui.wood = (g, x, y, w, h) => {
    bx(g, x + 2, y + 3, w, h, 'rgba(40,14,16,.32)');
    frame(g, x, y, w, h, 4);
    bx(g, x + 5, y + 5, w - 10, h - 10, '#4a2a22');
    studs(g, x, y, w, h);
    if (ui.watch) ui.log.push({ page: 1, x, y, w, h });
  };

  ui.frame = frame;

  ui.inlay = inlay;

  ui.studs = studs;

  // a little brass plate with writing on it, lying on top of something else (so it isn't counted as a paper of its own)
  ui.plate = (g, L, x, y, maxW) => {
    const rows = [],
      one = L.length > 1 ? L[0] + ' ' + L[1] : L[0];
    for (const l of wrap(one, maxW - 12)) rows.push(l);
    const w = Math.max(...rows.map(wide)) + 12,
      h = rows.length * LINE + 6,
      box = { x, y, w, h };
    frame(g, x, y, w, h, 2);
    inlay(g, x + 2, y + 2, w - 4, h - 4);
    rows.forEach((l, i) => {
      if (!i && L.length > 1 && l.startsWith(L[0])) {
        ink(g, L[0], x + 6, y + 4, RED, box);
        ink(g, l.slice(L[0].length).trim(), x + 6 + wide(L[0] + ' ') + 1, y + 4, INK, box);
      } else ink(g, l, x + 6, y + 4 + i * LINE, INK, box);
    });
    return box;
  };

  ui.meter = (g, x, y, w, h, p, c) => {
    frame(g, x - 2, y - 2, w + 4, h + 4, 1);
    bx(g, x, y, w, h, '#3a2020');
    if (w > h) {
      const n = Math.round(w * p);
      bx(g, x, y, n, h, c);
      bx(g, x, y, n, 1, 'rgba(255,255,255,.4)');
    } else {
      const n = Math.round(h * p);
      bx(g, x, y + h - n, w, n, c);
      bx(g, x, y + h - n, 2, n, 'rgba(255,255,255,.35)');
    }
  };

  Object.assign(ui, { ink, wrap, INK, FAINT, RED });
};
