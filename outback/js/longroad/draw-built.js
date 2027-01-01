// Outback: what people have put beside the long road: signs, places to stop, fences, the power line, the bridge works or the bridge; and which picture goes with each kind of thing.
P.parts.longroadDraw.built = (picture) => {
  const { A, box, hyp, OUT, pen, R, rails, S, sign, MID } = picture,
    { V } = R,
    { far, trees } = A;

  // what each kind of thing looks like: [its pictures, 1 if dust and grass drift up its foot]
  const kinds = {
    river: [trees, 1],
    mallee: [trees, 1],
    poplar: [trees, 1],
    plane: [trees, 1],
    jacaranda: [trees, 1],
    palm: [trees, 1],
    orange: [trees, 1],
    vine: [trees, 0],
    reeds: [trees, 0],
    shrub: [trees, 0],
    hutch: [far, 1],
    beams: [far, 1],
    steel: [far, 1],
    crane: [far, 1],
    engine: [far, 0],
    hopper: [far, 0],
    farm: [far, 1],
    header: [far, 1],
    haystack: [far, 1],
    cross: [far, 1],
    pumphouse: [far, 1],
  };

  picture.kind = (t) => {
    const q = kinds[t.k];
    if (!q) return null;
    const L = q[0][t.k];
    return [L.length ? L[(t.v * L.length) | 0] : L, q[1]];
  };

  function gatherBuilt({ seen, Q, cx, vw, cy }) {
    for (const [x, y, s, ar] of R.SIGNS) if (seen(x, y) && !(s === 'Road closed' && S.bridge)) Q.push([y, sign(s, ar), x, y]);
    for (const p of R.PLACES)
      if (seen(p.x, p.y, 130)) {
        Q.push([p.y - 8, far[p.k], p.x, p.y - 7, 1]);
        if (p.k === 'mound')
          Q.push([p.y + 2, far.fowl, p.x + 44 + Math.round(Math.sin(picture.time * 0.4) * 6), p.y + 2 - (Math.sin(picture.time * 5) > 0.6 ? 1 : 0)]);
        if (p.k === 'silo') Q.push([p.y - 7, A.galah.stand[0], p.x - 18, p.y - 133]);
      }
    if (cx + vw > R.W - 160) Q.push([1056, A.homes[S.fix], R.W - 24, 1056, 1]);
    picture.opening(Q, cx, cy);
    if (Math.abs(MID - cx - vw / 2) < 620) {
      if (S.bridge) for (const [y, f] of rails((...a) => box(pen, ...a), cx, cy)) Q.push([y, f, 0, 0, 3]);
      else {
        const x = R.barrier[0][0];
        Q.push([V.y + 14, far.closed, x, V.y + 14]);
        // how deep it is. (They’re moved upstream once there’s something being built)
        const up = S.works ? 34 : 0;
        for (const q of [-1, 0, 1, 2]) Q.push([V.y - 26 - up, far.gauge, MID + 118 - q * 78, V.y - 22 - up + (q % 2 ? 9 : 15), 3]);
      }
    }
    for (let i = 0; i < R.poles.length - 1; i++) {
      const a = R.poles[i],
        b = R.poles[i + 1];
      if (a[0] - b[0] > 240 || !(seen(a[0], a[1], 170) || seen(b[0], b[1], 170))) continue;
      Q.push([
        Math.max(a[1], b[1]) + 60,
        () => {
          pen.fillStyle = '#4a3f44';
          for (const o of [-10, 10])
            for (let x = Math.round(b[0]); x < a[0]; x++) {
              const t = (x - b[0]) / (a[0] - b[0]);
              pen.fillRect(x + o - cx, Math.round(b[1] + (a[1] - b[1]) * t - 64 + Math.sin(t * Math.PI) * 9 - cy), 1, 1);
            }
        },
        0,
        0,
        3,
      ]);
    }
    for (const s of R.segs)
      if (seen(s[0], s[1], 40))
        Q.push([
          s[1],
          () => {
            const n = Math.max(1, Math.round(hyp(s[2] - s[0], s[3] - s[1])));
            for (const [hh, c] of [
              [12, '#d9d4c4'],
              [7, '#b3ab98'],
            ]) {
              pen.fillStyle = c;
              for (let i = 0; i <= n; i++)
                pen.fillRect(Math.round(s[0] + ((s[2] - s[0]) * i) / n - cx), Math.round(s[1] + ((s[3] - s[1]) * i) / n - cy - hh), 1, 1);
            }
            const x = Math.round(s[0] - cx) - 1,
              y = Math.round(s[1] - cy);
            box(pen, x, y - 15, 3, 16, OUT);
            box(pen, x, y - 14, 2, 14, '#c9b08a');
            box(pen, x + 1, y - 13, 1, 13, '#967a5a');
            box(pen, x, y - 15, 2, 1, '#f0e0c0');
          },
        ]);
  }

  Object.assign(picture, { gatherBuilt });
};
