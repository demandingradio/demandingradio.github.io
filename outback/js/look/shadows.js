// Outback: shadows: the shape of whatever throws them, all falling the same way. And the pen, which draws a whole street twice, shadows first.
P.parts.look.shadows = (light) => {
  const { can, K } = light;

  // ---------- shadows ----------
  const sils = new WeakMap(),
    lits = new WeakMap(),
    feet = new WeakMap();

  const sil = (K.sil = (im) => {
    let c = sils.get(im);
    if (!c) {
      const [q, g] = can(im.width, im.height);
      g.drawImage(im, 0, 0);
      g.globalCompositeOperation = 'source-in';
      g.fillStyle = '#fff';
      g.fillRect(0, 0, im.width, im.height);
      sils.set(im, (c = q));
    }
    return c;
  });

  // how far apart to lay a building’s shape: closer when the sun’s low, or its long shadow ends in a comb
  const step = ({ lean, long }) => P.clamp(Math.round((3 * long) / Math.abs(lean || 0.01)), 1, 3);

  K.cast = (g, im, x, y, sun) => {
    const H = im.height;
    const X = Math.round(x - im.width / 2),
      l = sun.lean,
      s = sun.long;
    if (im.deep) {
      // a building: see the pen, below
      const k = (H - im.deep * 0.8) / H;
      for (let d = 3, n = step(sun); d <= im.deep; d += n) {
        g.setTransform(1, 0, -l, -s, X + l * H, y + 1 + s * H - d);
        g.drawImage(sil(im), 0, H * (1 - k), im.width, H * k);
      }
      g.setTransform(1, 0, 0, 1, 0, 0);
      return;
    }
    if (im.plan) {
      // something big that turns round: the ground it covers, again and again, further off for every bit higher
      const q = im.plan;
      for (let z = 0; z <= q.high; z += 2) g.drawImage(sil(q.im), Math.round(x - q.x + l * z), Math.round(y - q.y + s * z));
      return;
    }
    if (im.width > 90) y -= 5;
    g.setTransform(1, 0, -l, -s, X + l * H, y + 1 + s * H);
    g.drawImage(sil(im), 0, 0);
    g.setTransform(1, 0, 0, 1, 0, 0);
  };

  // for a thing seen from above, with wheels under it: its shape, pushed along a bit
  K.flat = (g, im, x, y, sun, z = 7) => g.drawImage(sil(im), Math.round(x - im.width / 2 + sun.lean * z), Math.round(y - im.height + 3 + z * sun.long));

  K.sheet = () => {
    const [c, sg] = can(8, 8),
      me = {
        c,
        g: sg,
        clear(vw, vh) {
          K.fresh(vw, vh);
          if (c.width !== vw || c.height !== vh) {
            c.width = vw;
            c.height = vh;
          }
          sg.setTransform(1, 0, 0, 1, 0, 0);
          sg.globalCompositeOperation = 'source-over';
          sg.clearRect(0, 0, vw, vh);
          sg.fillStyle = '#fff';
        },
        // all the shadows go down flat and together, a bit soft at the edge
        lay(g, sun, h, k = 1, ox = 0, oy = 0) {
          sg.setTransform(1, 0, 0, 1, 0, 0);
          sg.globalCompositeOperation = 'source-in';
          sg.fillStyle = me.ink || (h > 16 ? '#a8647e' : '#ae6a70'); // ink: for somewhere that isn’t red dirt
          sg.fillRect(0, 0, c.width, c.height);
          sg.globalCompositeOperation = 'source-over';
          g.globalCompositeOperation = 'multiply';
          const d = Math.max(sun.day, 0.3) * k;
          g.globalAlpha = 0.3 * d;
          for (const [a, b] of [
            [1, 0],
            [-1, 0],
            [0, 1],
          ])
            g.drawImage(c, ox + a, oy + b);
          g.globalAlpha = 0.8 * d;
          g.drawImage(c, ox, oy);
          g.globalAlpha = 1;
          g.globalCompositeOperation = 'source-over';
          K.shaded(g, c, ox, oy, me.ink || (h > 16 ? '#a8647e' : '#ae6a70'), d);
        },
      };
    return me;
  };

  // a pen for a whole street. Everything's told to draw itself with this, twice: the first time round only its shadow lands, and the second time it does, lit
  K.pen = () => {
    let to = null,
      by = null; // the same place on the picture of what things are made of
    const p = {
      get to() {
        return to;
      },
      set to(v) {
        to = v;
        by = p.shade ? null : K.beside(v);
      },
      shade: 0,
      plain: 0, // 1: draw it just as it is, with no sun painted down its side
      sun: null,
      foot(y, cx, cy) {
        const s = p.sun;
        p.at = [y, cx, cy];
        p.to.setTransform(1, 0, -s.lean, -s.long, y * s.lean - cx, y + y * s.long + 1 - cy);
      },
      get fillStyle() {
        return p.to.fillStyle;
      },
      set fillStyle(v) {
        if (!p.shade) p.to.fillStyle = v;
      },
      get globalAlpha() {
        return p.to.globalAlpha;
      },
      set globalAlpha(v) {
        if (!p.shade) p.to.globalAlpha = v;
      },
      fillRect(x, y, w, h) {
        to.fillRect(x, y, w, h);
        if (!by || p.shade || to.globalAlpha < 0.55) return; // (steam’s not a thing)
        const q = K.ink(to.fillStyle);
        if (!q) return;
        by.fillStyle = q;
        by.fillRect(x, y, w, h);
      },
      drawImage(im, ...r) {
        if (p.shade && im.deep && p.at) {
          // a building goes back as well as up. Its shape, no taller than it really is, laid down again and again from the front wall to the back
          const [y, cx, cy] = p.at,
            { lean, long } = p.sun,
            H = im.height,
            k = (H - im.deep * 0.8) / H;
          for (let d = 0, n = step(p.sun); d <= im.deep; d += n) {
            p.to.setTransform(1, 0, -lean, -long, y * lean - cx, y + y * long + 1 - cy - d);
            p.to.drawImage(sil(im), r[0], r[1] + H * (1 - k), im.width, H * k);
          }
          p.foot(y, cx, cy);
        } else if (p.shade) {
          if (im.width) p.to.drawImage(sil(im), ...r);
        } else {
          to.drawImage(r.length === 2 && !p.plain ? K.lit(im, p.sun) : im, ...r);
          if (by) K.stamp(im, to.globalAlpha, r);
        }
      },
    };
    for (const k of ['save', 'restore', 'translate', 'scale', 'rotate', 'beginPath', 'rect', 'clip', 'fill'])
      p[k] = (...a) => {
        const turn = /save|restore|translate|scale|rotate/.test(k);
        if (!p.shade || turn) to[k](...a);
        if (by && !p.shade) {
          if (k === 'fill') by.fillStyle = K.ink(to.fillStyle) || 'rgba(0,0,0,0)';
          by[k](...a);
        }
      };
    return p;
  };

  Object.assign(light, { lits, feet });
};
