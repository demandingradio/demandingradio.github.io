// Outback: turning a written tune into a list of notes to play.
// one song, worked out into notes: [when, which instrument, how high, how long, how hard, left or right, does it wait for the mob]
P.score = (id) => {
  const Q = P.SONGS[id],
    U = 60 / Q.bpm / 2,
    out = [],
    up = Q.up || 0;
  let t0 = 0,
    s = 11;
  const rnd = () => {
      s = (s * 48271) % 2147483647;
      return s / 2147483647;
    },
    hum = () => (rnd() - 0.5) * 0.016;
  const add = (u, inst, m, len, v, pan = 0, lay = 0) =>
    out.push([Math.max(0, t0 + (u + (Q.swing && Math.floor(u) % 2 ? Q.swing : 0)) * U + hum()), inst, m + up, len * U, v * (0.9 + rnd() * 0.2), pan, lay]);
  const near = (pc, lo) => lo + ((((pc - lo) % 12) + 12) % 12);
  for (const F of Q.form) {
    const [cs, ms] = Q[F.p],
      C = cs.trim().split(/\s+/),
      bars = ms.split('|').map((b) => b.trim().split(/\s+/)),
      n = Q.bar;
    const at = (b, u) => {
      const c = C[b].split('/');
      return P.chord(c[c.length > 1 && u >= n / 2 ? 1 : 0]);
    };
    bars.forEach((B, b) => {
      let u = 0;
      const o = b * n,
        two = C[b].includes('/');
      for (const k of B) {
        const [p, l = 1] = k.split('/'),
          len = +l;
        if (p !== '-' && F.lead) {
          const m = P.midi(p),
            str = u === 0 ? 1 : u % 2 ? 0.8 : 0.9;
          add(
            o + u,
            F.lead,
            m + (F.lead === 'reedy' && m > 66 ? -12 : F.lead === 'whistle' && m < 74 && Q.bpm < 150 ? 12 : 0),
            len * 0.96,
            1.25 * str,
            F.lead === 'guitar' ? -0.1 : 0.05,
          );
          if (F.harm) {
            const ch = at(b, u);
            let h = m - 3;
            while (!ch.includes(((h % 12) + 12) % 12)) h--;
            if (len > 1 || Q.bpm > 150)
              add(
                o + u,
                F.harm,
                h + (F.harm === 'bell' ? 24 : F.harm === 'whistle' && h < 67 ? 12 : F.harm === 'strings' && h > 72 ? -12 : 0),
                len * 0.94,
                0.55,
                0.28,
              );
          }
        }
        u += len;
      }
      const c = at(b, 0),
        d = at(b, n - 1),
        low = near(c[0], 43),
        V = (ch) => {
          const v = [];
          for (let m = 54; v.length < 3; m++) if (ch.includes(m % 12)) v.push(m);
          return v;
        },
        a = V(c),
        e = V(d),
        L2 = Q.grows ? 1 : 0;
      if (F.pick) {
        const pat =
          n === 8
            ? [
                [0, low],
                [1, a[0]],
                [2, a[2]],
                [3, a[1]],
                [4, two ? near(d[0], 43) : near(c[2], 43)],
                [5, e[0]],
                [6, e[2]],
                [7, e[1]],
              ]
            : [
                [0, low],
                [1, a[1]],
                [2, a[2]],
                [3, near(c[2], 48)],
                [4, a[2]],
                [5, a[1]],
              ];
        for (const [q, m] of pat) add(o + q, 'guitar', m, q % (n / 2) ? 2 : 4, q % (n / 2) ? 0.38 : 0.56, -0.32);
      }
      if (F.roll)
        for (const [q, m] of n === 8
          ? [
              [0, low],
              [1, a[0]],
              [2, a[1]],
              [3, a[2]],
              [5, e[1]],
              [6, e[0]],
            ]
          : [
              [0, low],
              [1, a[0]],
              [2, a[1]],
              [3, a[2]],
              [4, a[1]],
            ])
          add(o + q, 'guitar', m, 5, q ? 0.32 : 0.48, -0.3);
      if (F.bass) {
        add(o, 'bass', near(c[0], 31), (n / 2) * 0.95, 0.9, 0, L2);
        add(o + n / 2, 'bass', near(two ? d[0] : c[2], 31), (n / 2) * 0.9, 0.7, 0, L2);
      }
      if (F.waltz) for (const q of [2, 4]) a.forEach((m, i) => add(o + q + i * 0.04, F.waltz, m, 1.4, 0.2, -0.25));
      if (F.chop) for (const q of Q.bpm > 150 ? [2, 6] : [2, 5, 6]) (q > 4 ? e : a).forEach((m, i) => add(o + q + i * 0.03, F.chop, m, 0.8, 0.34, -0.3));
      if (F.pad) {
        a.forEach((m, i) => add(o, 'strings', m, (two ? n / 2 : n) * 1.02, 0.34, i * 0.3 - 0.3));
        if (two) e.forEach((m, i) => add(o + n / 2, 'strings', m, (n / 2) * 1.02, 0.34, i * 0.3 - 0.3));
      }
      if (F.drops)
        for (let q = 0; q < 8; q++)
          if (rnd() < 0.62) {
            const v = (q > 3 ? e : a)[(rnd() * 3) | 0];
            add(o + q, 'bell', v + (rnd() < 0.5 ? 24 : 36), 2, 0.16 + rnd() * 0.22, rnd() * 1.4 - 0.7);
          }
      if (F.pulse) {
        add(o, 'bass', near(c[0], 31), 2, 0.7);
        add(o + 3, 'bass', near(c[0], 31), 1, 0.4);
        for (let q = 0; q < 8; q += 2) add(o + q, 'shake', 60, 1, q ? 0.4 : 0.7, 0.3);
      }
      if (F.brush)
        for (let q = 0; q < n; q++)
          if (n === 6 ? q % 2 === 0 && q : q % 2 === 0 || q === 7) add(o + q, 'brush', 60, 1, q === n / 2 || n === 6 ? 0.8 : 0.4, 0.2);
      if (F.stomp) {
        add(o, 'stomp', 60, 1, 0.6, 0, L2);
        add(o + n / 2, n === 6 ? 'brush' : 'stomp', 60, 1, 0.5, 0, L2);
        if (Q.bpm > 150) for (const q of [2, 6]) add(o + q, 'brush', 60, 1, 0.8, 0.2);
      }
      if (F.clap) for (const q of n === 6 ? [3] : [2, 6]) add(o + q, 'clap', 60, 1, 0.5, 0.25);
    });
    t0 += bars.length * n * U;
    if (F.end) {
      const ch = P.chord(F.end),
        l = near(ch[0], 43);
      [l, near(ch[2], l), l + 12, near(ch[1], l + 12), near(ch[2], l + 12), l + 24].forEach((m, i) => add(i * 0.34, 'guitar', m, 9, 0.5 - i * 0.03, -0.2));
      if (F.pad) add(0, 'strings', l + 12, 7, 0.3);
      t0 += 9 * U;
    }
  }
  return { ev: out.sort((a, b) => a[0] - b[0]), len: t0 + 0.6, join: t0 - (Q.form.at(-1).end ? 4.5 * U : 0) };
};
