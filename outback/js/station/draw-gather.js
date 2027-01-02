// Outback: making the list of everything that stands on the screen.
P.parts.stationDraw.gather = (picture) => {
  const { A, flocks, GH, GY, hand, hyp, kid, lambing, S, segs, YL, YR } = picture;

  // everything that stands still goes on the list, with its evening shadow: trees, fences, the yard, visitors
  function gatherPlace({ seen, L0, sh, lean, me }) {
    for (const t of S.things)
      if (t.gone && seen(t.x, t.y, 30)) {
        if (t.k !== 'salt') L0.push([t.y - 6, 7, [A.stump[t.k === 'gum' ? 1 : 0], t.x, 7]]);
      } else if (!t.gone && seen(t.x, t.y, 90)) {
        L0.push([t.y, 0, t]);
        if (t.k === 'mulga') {
          sh(t.x, t.y, 9, 8);
          sh(t.x + lean * 30, t.y - 2, 21, 12);
        } else if (t.k === 'gum') {
          sh(t.x, t.y, 8, 20);
          sh(t.x + lean * 48, t.y - 2, 29, 14);
        } else if (t.k === 'salt') sh(t.x, t.y, 7, 7);
        else if (t.k === 'tank') sh(t.x, t.y - 6, 27, 26);
        else if (t.k === 'mill') {
          sh(t.x, t.y - 3, 11, 30);
          sh(t.x + lean * 62, t.y - 3, 17, 14);
        } else if (t.k === 'trough') sh(t.x, t.y - 1, 19, 6);
        else sh(t.x, t.y, 12, 6);
      }
    for (const t of S.young)
      if (!t.gone && t.at < S.land && seen(t.x, t.y, 30)) {
        sh(t.x, t.y, 6, t.k === 'sapling' ? 12 : 6);
        const v = t.v;
        L0.push([t.y, 7, [t.k === 'salt' ? A.salt[(v * 6) | 0] : t.k === 'bloom' ? A.bloom[(v * 6) | 0] : A.sapling[(v * 3) | 0], t.x, 1]]);
      }
    const folk = (p, id) => {
      sh(p.x, p.y, 5, 17);
      if (id === 'kids') {
        L0.push([p.y, 7, [A.folk.posy[p.face ?? 2][1], p.x - 9]], [p.y + 2, 7, [A.folk.kit[p.face ?? 2][1], p.x + 8]]);
      } else L0.push([p.y, 7, [A.folk[id][p.face ?? 2][p.go ? Math.floor(p.step / 11) & 3 : 1], p.x]]);
      if (id === 'ronnie') L0.push([p.y - 1, 7, [A.folk.tiny[2][1], p.x + 20]]);
    };
    if (S.guide) folk(S.guide, 'vern');
    if (S.extra) folk(S.extra, S.extra.id);
    if (S.truck) {
      sh(S.truck.x, S.truck.y - 10, 54, 26);
      const im = A.vernTruck(S.truck.a || 0);
      L0.push([S.truck.y, 7, [im, S.truck.x, im.low - 17]]); // (side on, its near wheels are that far in front of its middle)
    }
    if (S.visit && !S.visit.gone && (S.visit.when === 'any' || (S.visit.when === 'morn' ? !S.eve : S.eve)) && !S.tour) {
      const V = S.visit;
      V.face = Math.abs(me.x - V.x) > 14 ? (me.x > V.x ? 0 : 1) : me.y < V.y ? 3 : 2;
      folk(V, V.id);
      if (!V.done && V.when !== 'any') L0.push([V.y + 1, 12, V]);
    }
    for (const s of segs)
      if (seen(s.x, s.y)) {
        L0.push([s.y - 0.5, 1, s]);
        if (s.k !== 'h') {
          sh(s.x, s.y, 2, 14);
        } else {
          sh(s.x, s.y, 2, 14);
        }
      }
    for (const [X, d] of [
      [YL, 1],
      [YR, -1],
    ])
      L0.push([GY + 1 + Math.cos(S.gate.open * 1.5) * (GH - 6), 2, [X, d]]);
    for (const k in S.yard) {
      const [x, y, w] = S.yard[k];
      if (seen(x, y, 110)) {
        L0.push([
          y,
          7,
          [k === 'home' ? A.homes[S.fix] : k === 'ute' ? A.uteWith(P.ITEM[S.idx()], S.aboard, S.hung) : A[k], x, { home: 2, shed: 6, work: 2 }[k] || 0],
        ]);
        sh(x, y - 5, w / 2, k === 'board' ? 8 : 26);
      }
    }
    if (S.fix > 3) L0.push([632, 7, [A.lemon, 1032]]); // the lemon tree
    if (S.step > 17 || (S.step === 17 && !S.bought)) {
      L0.push([700, 7, [A.bigEmu, 1010]]);
      sh(1010, 697, 34, 50);
    }
  }

  // everything that moves goes on the list: animals, dogs, you, roos, lambs, galahs, what you’re carrying
  function gatherLife({ sh, L0, me, put, g, cx, cy, seen, dt }) {
    {
      const it = A.goods(P.ITEM[S.idx()]);
      for (let i = 0; i < S.dock; i++) {
        sh(S.DOCK[0] + i * 25, S.DOCK[1] - 2, 14, 4);
        L0.push([S.DOCK[1] + i * 0.01, 7, [it, S.DOCK[0] + i * 25]]);
      }
      if (S.carry)
        L0.push([me.y + 0.3, 13, () => put(S.carry === 2 ? A.rooDown[S.roo.t][0] : it, me.x, me.y - 21 + Math.round(Math.abs(Math.sin(me.step / 9)) * 1.6))]);
      hand.show(L0, g, cx, cy, picture.time);
      for (const q of S.groups)
        if (q.ready && q.st === 0 && q.n && seen(q.x, q.y))
          L0.push([
            9000,
            13,
            (g) => {
              const x = Math.round(q.x - cx) - 9,
                y = Math.round(q.y - cy) - 44 + Math.round(Math.sin(picture.time * 3) * 1.4);
              g.fillStyle = '#4a2a22';
              g.fillRect(x + 1, y, 18, 20);
              g.fillRect(x, y + 1, 20, 18);
              g.fillRect(x + 7, y + 20, 6, 1);
              g.fillRect(x + 8, y + 21, 4, 1);
              g.fillStyle = '#fff3d2';
              g.fillRect(x + 1, y + 1, 18, 18);
              g.drawImage(A.icon[P.ITEM[S.idx()]], x + 2, y + 2);
            },
          ]);
    }
    for (const i of S.all)
      if (S.on[i] !== 5 && seen(S.x[i], S.y[i], 24)) {
        const k = S.kind[i];
        L0.push([S.y[i], 3, i]);
        sh(S.x[i], S.y[i], [7, 12, 7, 13][k], [9, 14, 20, 26][k]);
      }
    for (let n = 0; n < S.dogCount(); n++) {
      const q = S.dogs[n];
      sh(q.x, q.y, 7, 7);
      L0.push([q.y, 4, n]);
    }
    if (!S.riding) sh(me.x, me.y, 5, 17);
    L0.push([me.y, 5]);
    for (const d of S.downed)
      if (seen(d.x, d.y, 30)) {
        sh(d.x, d.y, 15, 5);
        // going down: a moment on its haunches, then on its side
        L0.push([d.y, 7, [d.fell < 0.16 ? A.roo[d.t].sit[d.f] : A.rooDown[d.t][d.f], d.x, 1]]);
      }
    for (const r of S.roos)
      if (seen(r.x, r.y, 24)) {
        sh(r.x, r.y, 6, 12);
        L0.push([r.y, 9, r]);
      }
    if (S.chore)
      for (const q of S.chore.spots)
        if (seen(q.x, q.y, 30) && !(S.chore.k === 'mill')) {
          L0.push([S.chore.k === 'sand' ? q.y + 6 : q.y, 10, q]);
          if (/goats|lambs|lantern|bales|smoko|shade/.test(S.chore.k)) sh(q.x, q.y, 6, 6);
        }
    L0.push([604, 7, [A.mailbox[S.letter() ? 1 : 0], 948]]);
    sh(948, 603, 4, 14);
    if ((S.chats.kids || 0) >= 6)
      L0.push([
        662,
        7,
        [A.lamb[Math.sin(picture.time * 0.3) > 0 ? 1 : 0][Math.sin(picture.time * 1.1) > 0.7 ? 1 : 0], 1062 + Math.sin(picture.time * 0.3) * 12],
      ]);
    if (lambing())
      for (let n = 0; n < S.all.length; n += 3) {
        const i = S.all[n];
        if (S.kind[i] || i === S.DUCHESS || !seen(S.x[i], S.y[i], 30)) continue;
        const q = kid[i] || (kid[i] = { x: S.x[i], y: S.y[i], f: 0, z: 0 }),
          tx = S.x[i] + (i % 2 ? 11 : -11),
          ty = S.y[i] + 4,
          dx = tx - q.x,
          dy = ty - q.y,
          d = hyp(dx, dy);
        if (d > 200) {
          q.x = tx;
          q.y = ty;
        }
        q.go = d > 7;
        if (q.go) {
          const v = Math.min(1, dt * (d > 30 ? 4 : 2.4));
          q.x += dx * v;
          q.y += dy * v;
          q.f = dx < 0 ? 1 : 0;
        }
        q.z = q.go && d > 14 ? Math.abs(Math.sin(picture.time * 9 + i)) * 5 : 0;
        sh(q.x, q.y, 4, 3);
        L0.push([q.y, 11, q]);
      }
    for (const F of flocks)
      for (const b of F.b)
        if (seen(b.x, b.y, 30)) {
          sh(b.x, b.y, 3, 3);
          if (!b.up) L0.push([b.y, 6, b]);
        }
  }

  Object.assign(picture, { gatherPlace, gatherLife });
};
