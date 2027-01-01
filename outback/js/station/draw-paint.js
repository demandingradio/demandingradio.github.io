// Outback: painting that list, back to front, and the corners round whatever’s nearest.
P.parts.stationDraw.paint = (picture) => {
  const { A, CH, clamp, fade, gateLeaf, hyp, LK, OUTL, S, seg, sg, SH, SPR } = picture;

  const pen = LK.pen();
  pen.plain = 1; // (the sunny side’s put on by put; everything else here is drawn just as it is)

  // the corners round whichever bunch the button would whistle, the way a farm game marks the square in front of you
  const frame = (g, x, y, a, b) => {
    x = Math.round(x);
    y = Math.round(y);
    for (const [o, c] of [
      [1, '#5b2a22'],
      [0, '#fff3d2'],
    ]) {
      g.fillStyle = c;
      for (const sx of [-1, 1])
        for (const sy of [-1, 1]) {
          const px = x + sx * a,
            py = y + sy * b + o;
          g.fillRect(sx < 0 ? px : px - 8, py - (sy > 0 ? 1 : 0), 9, 2);
          g.fillRect(sx < 0 ? px : px - 1, sy < 0 ? py : py - 8, 2, 9);
        }
    }
  };

  // the corners round whatever the button would do something to
  function markWhatsNear(g, cx, cy) {
    const beat = Math.round(Math.sin(picture.time * 5) * 1.2);
    if (S.act && S.act.k === 'bunch') {
      const [a, b, up] = [
        [30, 25, 5],
        [36, 28, 9],
        [27, 28, 11],
        [27, 28, 14],
      ][S.act.kind];
      for (const q of S.act.list) frame(g, q.x - cx, q.y - up - cy, a + beat, b + beat);
    }
    if (S.act && S.act.k === 'chore') frame(g, S.act.x - cx, S.act.y - 7 - cy, 15 + beat, 14 + beat);
    if (S.act && S.act.k === 'chop') frame(g, S.act.x - cx, S.act.y - 6 - cy, 15 + beat, 12 + beat);
    if (S.act && /^(dig|lug)$/.test(S.act.k))
      frame(g, S.act.x - cx, S.act.y - (S.act.k === 'lug' ? 9 : 3) - cy, (S.act.k === 'lug' ? 15 : 11) + beat, (S.act.k === 'lug' ? 13 : 9) + beat);
    if (S.act && S.act.k === 'haul') frame(g, S.act.x - cx, S.act.y - 6 - cy, 25 + beat, 12 + beat);
    if (S.act && S.act.k === 'roo') frame(g, S.act.x - cx, S.act.y - 11 - cy, 17 + beat, 19 + beat);
  }

  // back to front, everything on the list goes round twice: once for its shadow, and once for itself. The number says what kind of thing it is: 0 tree or tank, 1 fence, 2 gate, 3 animal, 4 dog, 5 you, 6 galah, 7 any plain picture, 9 roo, 10 odd job, 11 lamb, 12 somebody wants a word, 13 draws itself
  function paintList({ L0, V, g, SUN, h, vw, vh, cx, cy, put, me }) {
    L0.sort((a, b) => a[0] - b[0]);
    // everything goes round twice: once for its shadow, and once for itself
    for (V.pass = 0; V.pass < 2; V.pass++) {
      const { pass } = V;
      if (pass) {
        SH.lay(g, SUN, h);
        LK.clouds(g, vw, vh, cx, cy, picture.time, SUN);
        pen.to = g;
      }
      for (const [L0y, k, o] of L0) {
        if (!pass) {
          if (k === 1) {
            const x = o.x - cx,
              y = o.y - cy;
            for (let i = 0; i < 13; i++) sg.fillRect(Math.round(x - 1 + i * SUN.lean), Math.round(y + i * SUN.long), 3, 1);
            if (o.k === 'h') sg.fillRect(Math.round(x + 11 * SUN.lean), Math.round(y + 11 * SUN.long), 32, 1);
            continue;
          }
          if (/^(1|2|12|13|11)$/.test(k) || (k === 10 && !SPR[S.chore.k]) || (k === 0 && o.fall)) continue;
        }
        if (k === 0) {
          const v = o.v;
          if (o.fall || o.shake > 0) {
            const im = o.k === 'mulga' ? A.mulga[(v * 5) | 0] : o.k === 'gum' ? A.gum[(v * 3) | 0] : o.k === 'log' ? A.log : A.salt[(v * 6) | 0],
              a = o.fall ? o.fall ** 2.4 * 1.5 * o.way : Math.sin(o.shake * 60) * 0.03;
            pen.save();
            pen.translate(Math.round(o.x - cx), Math.round(o.y - cy));
            pen.rotate(a);
            pen.globalAlpha = o.fall > 0.9 ? (1 - o.fall) * 10 : 1;
            pen.drawImage(im, (-im.width / 2) | 0, 3 - im.height);
            pen.restore();
            pen.globalAlpha = 1;
            continue;
          }
          if (o.k === 'mulga') {
            const im = A.mulga[(v * 5) | 0];
            put(im, o.x, o.y + 2);
            if (pass) LK.skirt(g, im, o.x - cx, o.y + 2 - cy);
          } else if (o.k === 'gum') {
            const im = A.gum[(v * 3) | 0];
            put(im, o.x, o.y + 2);
            if (pass) LK.skirt(g, im, o.x - cx, o.y + 2 - cy);
          } else if (o.k === 'salt') {
            const im = A.salt[(v * 6) | 0];
            put(im, o.x, o.y + 1);
            if (pass) LK.skirt(g, im, o.x - cx, o.y + 1 - cy);
          } else if (o.k === 'mill') put(A.mill[S.chore && S.chore.k === 'mill' && !S.chore.spots[0].done ? 4 : Math.floor(picture.fr * 2) % 12], o.x, o.y + 3);
          else {
            put(A[o.k], o.x, o.y + 1);
            if (pass) LK.skirt(g, A[o.k], o.x - cx, o.y + 1 - cy);
          }
        } else if (k === 10) {
          const C = S.chore,
            x = Math.round(o.x - cx),
            y = Math.round(o.y - cy);
          if (CH[C.k]) CH[C.k](C.k === 'smoulder' ? g : pen, o, x, y, C.spots.indexOf(o));
          else if (SPR[C.k]) {
            const im = SPR[C.k](o);
            if (im) put(im, o.x, o.y + 1);
          }
        } else if (k === 11) put(A.lamb[o.f][o.go ? Math.floor(picture.time * 9 + o.x) & 1 : 0], o.x, o.y - o.z);
        else if (k === 12) {
          const x = Math.round(o.x - cx) - 6,
            y = Math.round(o.y - cy) - 42 + (Math.sin(picture.time * 3) > 0.3 ? 1 : 0);
          pen.fillStyle = OUTL;
          pen.fillRect(x, y, 13, 9);
          pen.fillRect(x + 5, y + 9, 3, 1);
          pen.fillStyle = '#fff6e0';
          pen.fillRect(x + 1, y + 1, 11, 7);
          pen.fillStyle = OUTL;
          for (const q of [3, 6, 9]) pen.fillRect(x + q, y + 4, 1, 1);
        } else if (k === 13) o(pen);
        else if (k === 1) seg(pen, o, cx, cy);
        else if (k === 2) gateLeaf(pen, cx, cy, o[0], o[1]);
        else if (k === 7) {
          const im = o[0],
            back = L0y - im.height + 6,
            hid = me.y < L0y - 2 && me.y > back && Math.abs(me.x - o[1]) < im.width / 2 + 3 && im.height > 30;
          if (pass) fade[o[1]] = clamp((fade[o[1]] || 0) + (hid ? 0.07 : -0.07), 0, 1);
          g.globalAlpha = 1 - 0.65 * fade[o[1]];
          put(im, o[1], L0y + (o[2] || 0));
          if (pass && im.width > 44 && im.width !== 98 && im.height > 30 && L0y !== (S.truck && S.truck.y)) LK.skirt(g, im, o[1] - cx, L0y + (o[2] || 0) - cy);
          g.globalAlpha = 1;
        } else if (k === 9) {
          const r = A.roo[o.old ? 4 : o.t];
          put((o.z || hyp(o.hx - o.x, o.hy - o.y) > 6 ? r.hop[P.hopAt(o.st)] : o.up ? r.look : r.sit)[o.f], o.x, o.y - o.z + 1);
        } else if (k === 3) {
          const i = o,
            sp = hyp(S.vx[i], S.vy[i]),
            K = S.kind[i];
          if (K) {
            const s = K === 1 ? A.cow[i % 7 === 3 ? 2 : i % 2] : K === 2 ? A.emu : A.camel,
              w = sp > (K === 2 ? 9 : 6),
              f = Math.floor(S.stepAt[i] / [0, 7, 9, 9][K]) & 3,
              d = S.face[i] & 1;
            put(
              (w ? s.walk[f] : S.head[i] ? s.graze : s.stand)[d],
              S.x[i],
              S.y[i] - (w && f & 1 ? 1 : 0) - (S.hop[i] > 0 ? Math.round(Math.sin((S.hop[i] / 0.3) * Math.PI) * 4) : 0),
            );
            continue;
          }
          const s = S.bare[i] ? (i === S.DUCHESS ? A.shornDark : A.shorn) : S.pk[i] && i !== S.DUCHESS ? A.woolly : A.sheep[i === S.DUCHESS ? 3 : i % 3],
            walk = sp > 6,
            f = Math.floor(S.stepAt[i] / 5.5) & 3;
          put(
            s.get(S.face[i], walk ? 'walk' : S.head[i] && S.fear[i] < 0.12 ? 'graze' : 'stand', f),
            S.x[i],
            S.y[i] - (walk && sp > 48 && f & 1 ? 1 : 0) - (S.hop[i] > 0 ? Math.round(Math.sin((S.hop[i] / 0.3) * Math.PI) * 5) : 0),
          );
        } else if (k === 4) {
          const q = S.dogs[o],
            DG = o ? A.pups[o - 1] : A.dog,
            v = hyp(q.vx, q.vy),
            d = q.dir,
            f = Math.floor(q.step / (v > 90 ? 11 : 7)),
            up = q.hop > 0 ? Math.sin(((0.38 - q.hop) / 0.38) * Math.PI) * 15 : 0;
          const on = 0;
          let im;
          if (q.lie > 0.6) im = d === 2 ? DG.fl : d === 3 ? DG.kl : DG.lie[d];
          else if (d > 1) im = DG[d === 2 ? 'f' : 'k'][v > 8 ? f & 1 : 0];
          else im = v < 8 ? (q.mode === 'heel' ? DG.a : DG.sneak)[d] : v < 52 && q.mode !== 'heel' ? (f & 1 ? DG.sneak : DG.a)[d] : (f & 1 ? DG.b : DG.c)[d];
          put(im, q.x, q.y - up - on);
        } else if (k === 5) {
          if (S.riding) continue;
          const v = hyp(me.vx, me.vy),
            f = Math.floor(me.step / (me.run ? 15 : 11)) & 3;
          put(
            A.you[me.face][(me.moved > 0.2 && v > 8) || me.climb > 0 ? f : 1],
            me.x,
            me.y + 1 - (me.climb > 0 ? Math.sin((me.climb / 0.45) * Math.PI) * 7 : 0),
          );
        } else put(A.galah[o.pk && o.t < 0 ? 'peck' : 'stand'][o.f], o.x, o.y);
      }
    }
  }

  Object.assign(picture, { markWhatsNear, paintList });
};
