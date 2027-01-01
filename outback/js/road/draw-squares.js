// Outback: the ground is painted a square at a time, a few rows at a time, a little ahead of where you’re going (and near each end while you’re elsewhere).
P.parts.roadDraw.squares = (picture) => {
  const { clamp, D, K, paint, R } = picture;

  const squares = new Map();

  const half = new Map(),
    done = (id, q) => {
      half.delete(id);
      squares.set(id, q);
      if (squares.size > 130) squares.delete(squares.keys().next().value);
      return q;
    },
    wip = (i, j) => {
      const id = i + ',' + j;
      if (!half.has(id)) half.set(id, paint(i, j));
      return half.get(id);
    };

  function square(i, j) {
    const id = i + ',' + j,
      q = squares.get(id);
    if (q) {
      squares.delete(id);
      squares.set(id, q);
      return q;
    }
    const w = wip(i, j);
    let r;
    do r = w.next();
    while (!r.done);
    return done(id, r.value);
  }

  // the squares you're coming to, nearest first, with whatever's left over of this moment
  function ahead(cx, cy, vw, vh) {
    const t0 = performance.now(),
      sx = Math.abs(R.vx || 0) > 12 ? Math.sign(R.vx) : 0,
      sy = Math.abs(R.vy || 0) > 12 ? Math.sign(R.vy) : 0,
      x0 = Math.floor(cx / K),
      x1 = Math.floor((cx + vw) / K),
      y0 = Math.floor(cy / K),
      y1 = Math.floor((cy + vh) / K),
      L = [];
    for (let j = y0 - 1; j <= y1 + 1; j++)
      for (let i = x0 - 2; i <= x1 + 2; i++) {
        if (i < 0 || j < 0 || i * K >= R.W || j * K >= R.H || squares.has(i + ',' + j)) continue;
        const dx = i < x0 ? -1 : i > x1 ? 1 : 0,
          dy = j < y0 ? -1 : j > y1 ? 1 : 0,
          ox = dx < 0 ? cx - (i + 1) * K : dx > 0 ? i * K - cx - vw : 0,
          oy = dy < 0 ? cy - (j + 1) * K : dy > 0 ? j * K - cy - vh : 0;
        if (Math.abs(i < x0 ? x0 - i : i - x1) > 1 && dx && dx !== sx) continue;
        L.push([Math.max(ox * (dx === -sx ? 5 : 1), oy * (dy === -sy ? 5 : 1.6)), i, j]);
      }
    if (!L.length) return;
    L.sort((p, q) => p[0] - q[0]);
    const room = L[0][0] < 50 ? 5 : 2.2;
    for (const [, i, j] of L) {
      const w = wip(i, j);
      while (performance.now() - t0 < room) {
        const r = w.next();
        if (r.done) {
          done(i + ',' + j, r.value);
          break;
        }
      }
      if (performance.now() - t0 >= room) return;
    }
  }

  // and while you're at home or in town, the whole way there gets painted, a little at a time, so it's all waiting when you set off
  let way = null;

  D.idle = (ms) => {
    if (!way) {
      way = [];
      const has = new Set();
      for (const [x, y] of R.ends || R.main)
        for (const v of [0, -170, 170]) {
          const i = (x / K) | 0,
            j = clamp(((y + v) / K) | 0, 0, Math.ceil(R.H / K) - 1),
            id = i + ',' + j;
          if (i >= 0 && i * K < R.W && !has.has(id)) {
            has.add(id);
            way.push([i, j]);
          }
        }
    }
    const t0 = performance.now();
    while (way.length && performance.now() - t0 < ms) {
      const [i, j] = way[0];
      if (squares.has(i + ',' + j)) {
        way.shift();
        continue;
      }
      const r = wip(i, j).next();
      if (r.done) {
        done(i + ',' + j, r.value);
        way.shift();
      }
    }
    return way.length;
  };

  D.square = square;

  Object.assign(picture, { square, ahead });
};
