// Outback: H, everything the shed knows: where things stand, who’s in the pen, whose turn it is, and the job line (H.job).
P.parts.shed.state = (shed) => {
  const { S } = shed;

  const { hyp, clamp } = P;

  const R = Math.random,
    H = {
      w: 316,
      h: 176,
      floor: 66,
      me: { x: 160, y: 160, face: 3, step: 0, moving: 0 },
      act: null,
      work: null,
      ev: [],
      pen: [],
      st: 'walk',
      t: 0,
      arms: 0,
      table: 0,
      fly: [],
      out: [],
      mate: null,
      bench: null,
      up: null,
      pack: null,
      dust: [],
      mouse: null,
    };

  const PEN = [14, 88, 102, 158],
    GATE = [106, 122],
    STAND = [156, 108],
    CHUTE = [186, 72],
    TABLE = [252, 142],
    MACH = [292, 104],
    DOOR = [160, 172],
    MATE = [226, 104];

  Object.assign(H, { PEN, GATE, STAND, CHUTE, TABLE, MACH, DOOR, MATE });

  const K = () => S.step_[S.idx()].k,
    item = () => P.ITEM[S.idx()],
    care = () => P.CARE[item()],
    mach = () => P.MACH[S.idx()],
    round = () => S.step_[S.idx()].r;

  Object.assign(H, { K, item, care, mach });

  const nm = (i) => {
    if (i === S.DUCHESS) return ['Duchess', 'has waited all year for this.'];
    const k = S.kind[i],
      N = k ? P.BEASTS[k] : P.EWES,
      L = k ? P.BEASTSAY[k] : P.EWESAY;
    return [N[(k ? i - 600 : i) % N.length], L[(i * 7 + S.days) % L.length]];
  };

  H.nameOf = nm;

  // what the mate on the next stand gets through, so you're not at it all night. (Never more than two in five.)
  const mateFor = () => (K() ? null : S.tour ? 'vern' : S.days >= 14 && S.step < 19 ? 'ronnie' : null);

  // in the pen, in rows
  const stand = (L) =>
    L.map((i, n) => ({
      i,
      x: PEN[0] + 12 + (n % 4) * 21,
      y: PEN[1] + 16 + ((n / 4) | 0) * 19 + (n % 2) * 4,
      vx: 0,
      vy: 0,
      f: n % 2,
      st: 0,
      w: R() * 3,
    }));

  // (looking: just having a look in. Nothing to do in here: they aren’t all in yet, or it’s packed already. Whoever’s in the pen is only waiting)
  H.go = (looking = 0) => {
    const me = H.me;
    Object.assign(me, { x: 160, y: 158, face: 3, moving: 0 });
    Object.assign(H, { st: 'walk', t: 0, arms: 0, act: null, work: null, up: null, pack: null, bench: null });
    H.fly.length = H.out.length = H.dust.length = 0;
    const h = S.hand;
    H.idle = looking;
    H.table = looking && h.packed ? 0 : h.table || 0;
    if (H.idle) {
      H.pen = h.packed ? [] : stand(S.pack.filter((i) => S.on[i] === 5));
      H.mate = null;
    } else if (H.day !== S.days) {
      H.day = S.days;
      h.table = H.table = 0;
      h.by = 0;
      const inn = S.pack.filter((i) => S.on[i] === 5);
      H.pen = stand(inn.length ? inn : [...S.pack]);
      const id = mateFor();
      H.mate = id ? { id, t: 3, on: null, x: MATE[0], y: MATE[1] - 8 } : null;
    }
    H.ev.push({ k: 'in' });
  };

  const left = () => H.pen.length,
    busy = () => H.mate && H.mate.on;

  H.job = () => {
    const h = S.hand,
      C = care();
    if (h.packed && !S.sold) return ['Put it in the ute', `${S.aboard} of ${S.goods}`];
    if (H.idle) return ['The woolshed', h.packed ? 'all done for today' : left() ? 'the rest aren’t in yet' : 'nobody’s in yet'];
    if (H.pack || (!left() && !busy() && !H.fly.length && h.done >= h.n))
      return [P.MACHINE[mach()].job, H.pack && H.pack.boxes + 1 <= S.goods && S.goods > 1 ? `${H.pack.boxes} of ${S.goods}` : ''];
    return [
      {
        shear: 'Shear the sheep',
        brush: ['', 'Brush the cows down', '', 'Brush the camels down'][K()],
        comb: 'Comb the emus out',
        look: 'Look for eggs',
        milk: K() === 1 ? 'Milk the cows' : 'Milk the camels',
      }[C.do],
      `${h.done} of ${h.n}`,
    ];
  };

  Object.assign(shed, { hyp, clamp, R, H, PEN, GATE, STAND, CHUTE, TABLE, MACH, DOOR, MATE, K, care, mach, round, nm, busy });
};
