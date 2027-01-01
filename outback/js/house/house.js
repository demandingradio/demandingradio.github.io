// Outback: the homestead: where everything in it stands, its walls, and the first morning with Vern and the dust sheets.
P.parts.town.house = (town) => {
  const { DY, hyp, lines, say, T } = town;

  // ---------- inside the homestead ----------
  T.ROOM = { w: 260, h: 150, floor: 66 };

  T.SPOTS = {
    stove: [30, 72],
    wireless: [66, 72],
    photos: [100, 72],
    calendar: [132, 72],
    shelf: [166, 72],
    bed: [216, 98],
    book: [88, 120],
    tin: [116, 120],
    pat: [168, 122],
    out: [130, 146],
  };

  // ---------- the first morning: everything's under a sheet, and Vern's showing you round ----------
  const SH = { stove: [58, 82], wireless: [92, 86], photos: [122, 86], book: [70, 128], bed: [186, 108] };

  T.startTour = () => {
    T.go('house');
    Object.assign(T.me, { x: 138, y: 120, face: 3 });
    T.tour = {
      left: ['stove', 'wireless', 'photos', 'book', 'bed'],
      n: 0,
      vern: { x: 160, y: 108, tx: 160, ty: 108, face: 2, step: 0, go: 0 },
      off: [],
      pup: 0,
      end: 0,
    };
    T.talk = { id: 'vern', L: lines('vern', P.TOUR.hello), i: 0, t: 0 };
    T.ev.push({ k: 'say', id: 'vern' });
  };

  const pull = (w) => {
    const U = T.tour;
    U.left = U.left.filter((q) => q !== w);
    U.off.push({ k: w, t: 0 });
    U.n++;
    const [vx, vy] = SH[w];
    U.vern.tx = vx;
    U.vern.ty = vy;
    if (w === 'bed') U.pup = 0.01;
    T.ev.push({ k: 'sheet', w });
    say(
      'vern',
      P.TOUR.sheets[w].map((s) => s.replace('{diary}', T.diaryKey || 'Press E.')),
      U.left.length
        ? null
        : () => {
            say('vern', P.TOUR.done, () => {
              U.end = 1;
              U.vern.tx = 130;
              U.vern.ty = 150;
            });
          },
    );
  };

  const tourTick = (dt) => {
    const U = T.tour,
      v = U.vern,
      dx = v.tx - v.x,
      dy = v.ty - v.y,
      d = hyp(dx, dy);
    for (const o of U.off) o.t += dt;
    if (U.pup) U.pup += dt;
    v.go = d > 3;
    if (v.go) {
      v.x += (dx / d) * 62 * dt;
      v.y += (dy / d) * 62 * dt;
      v.step += 62 * dt;
      v.face = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 0 : 1) : dy > 0 ? 2 : 3;
    } else {
      const mx = T.me.x - v.x,
        my = T.me.y - v.y;
      v.face = Math.abs(mx) > Math.abs(my) ? (mx > 0 ? 0 : 1) : my > 0 ? 2 : 3;
    }
    if (U.end && !v.go) v.gone = 1;
  };

  // ---------- one step ----------
  // what you can't walk through, in town
  T.wall = (a, b) => {
    const f = T.fete;
    if (T.field && T.field.wall(a, b)) return true;
    if (f && f.k === 'xmas' && a > 402 && a < 576 && b > 200 + DY && b < 228 + DY) return true;
    if (Math.abs(a - T.ute[0]) < 46 && b > T.ute[1] - 13 && b < T.ute[1] + 4) return true;
    for (const L of T.LOTS) if (a > L.x - 3 && a < L.x + L.w + 3 && b < L.y + 3 && b > L.y - ({ church: 62, dugout: 86 }[L.k] || 46)) return true;
    for (const [x, y] of T.COTS) if (a > x - 3 && a < x + 73 && b < y + 3 && b > y - 34) return true;
    for (const [x, y] of T.PUMPS) if (Math.abs(a - x) < 8 && b < y + 3 && b > y - 7) return true;
    for (const [k, x, y] of T.BITS) {
      const s = { phone: [10, 8], plane: [46, 12], bench: 0, shaft: [22, 14], caravan: [28, 14], tank: [18, 14], heap: [20, 10] }[k];
      if (s && Math.abs(a - x) < s[0] && b < y + 3 && b > y - s[1]) return true;
    }
    for (const [k, x, y] of T.PROPS) {
      const s = {
        trough: [21, 8],
        kegs: [16, 8],
        crate: [11, 8],
        truck: [34, 12],
        wreck: [32, 12],
        tyrepile: [13, 8],
        cart: [22, 10],
        bike: 0,
        planter: [9, 5],
        bin: [7, 5],
        fund: [20, 6],
        pole: [3, 3],
      }[k];
      if (s && Math.abs(a - x) < s[0] && b < y + 3 && b > y - s[1]) return true;
    }
    for (const [x, y] of T.TREES) if (Math.abs(a - x) < 6 && b < y + 2 && b > y - 6) return true;
    for (const [x, y] of T.GRAVES) if (Math.abs(a - x) < 6 && b < y + 2 && b > y - 4) return true;
    return false;
  };

  Object.assign(town, { pull, tourTick });
};
