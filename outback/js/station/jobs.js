// Outback: the one button (look: whatever’s nearest, S.act) and what there is to do next (job).
P.parts.station.jobs = (station) => {
  const {
    act,
    BOT,
    clamp,
    count,
    F0,
    gate,
    GC,
    groups,
    hyp,
    idle,
    kindNow,
    L,
    line,
    me,
    mouth,
    on,
    order,
    R,
    roos,
    S,
    side,
    St,
    take,
    things,
    TOP,
    vx,
    vy,
    x,
    y,
    YL,
    young,
    YR,
    zone,
  } = station;

  // ---------- one button: it does whatever is nearest ----------
  S.look = () => look();

  S.walk = (dt, inp) => station.walk(dt, inp);

  const RAMP = [1009, 408],
    AT = { shear: [1010, 410], // the foot of the steps, in front of the middle door
      load: [985, 524] },
    worth = () => S.load.reduce((a, q) => a + q.v, 0);

  function look() {
    count();
    const gd = Math.min(hyp((me.x - YL) * 1.1, me.y - GC), hyp((me.x - YR) * 1.1, me.y - GC));
    if (gd > 56 || (!gate.want && S.got < S.total && S.rest > 0.7)) gate.used = false;
    const j = (S.job = evenings(job())),
      K = kindNow();
    if (j.k === 'shut' && S.rest > 0.7) gate.used = false; // you may have stood at the gate the whole time
    let best = null,
      bd = [74, 86, 118, 70][K];
    if (S.tour === 1) {
      const [a, b, w, h] = SPOT.door;
      S.act = !S.riding && Math.abs(a - me.x) < w + 6 && Math.abs(b - me.y) < h + 12 ? { k: 'door', x: a, y: b - 20 } : null;
      return;
    }
    if (S.fish) {
      S.act = null;
      return;
    }
    if (j.k === 'move') {
      const I = idle(),
        pick = I.filter((q) => K === 0 || !q.cool || K === 1);
      let near = null;
      for (const q of pick) {
        const d = hyp(q.x - me.x, (q.y - me.y) * 1.1);
        if (d < bd) {
          bd = d;
          near = q;
        }
      }
      if (near && (zone(me.x) === zone(near.x) || gate.open > 0.8)) {
        const list = [near, ...pick.filter((q) => q !== near).sort((a, b) => hyp(a.x - near.x, a.y - near.y) - hyp(b.x - near.x, b.y - near.y))].slice(
          0,
          take(),
        );
        best = { k: 'bunch', kind: K, x: near.x, y: near.y, list };
      }
    }
    if (gd < 48 && !gate.used && !best) {
      const inside = act.some((i) => on[i] && on[i] !== 2 && on[i] !== 5);
      if (!gate.want || (!inside && !order.length)) best = { k: 'gate' };
    }
    if (gd < 40 && !gate.used && !gate.want && (order.length || (K && j.k === 'open'))) best = { k: 'gate' };
    if ((j.k === 'shear' || (S.clear && !S.tour && !S.hand.packed && !order.length)) && hyp(AT.shear[0] - me.x, (AT.shear[1] - me.y) * 1.2) < 34)
      best = { k: 'shear', x: AT.shear[0], y: AT.shear[1] };
    if (S.carry) best = Math.abs(AT.load[0] - me.x) < 66 && Math.abs(AT.load[1] - me.y) < 40 ? { k: 'stow', x: AT.load[0], y: AT.load[1] - 6 } : null;
    else if (S.dock && hyp(DOCK[0] - me.x, (DOCK[1] - me.y) * 1.2) < 30) best = { k: 'lug', x: DOCK[0], y: DOCK[1] };
    if (S.chore && !S.carry && !(best && best.k === 'gate' && j.k !== 'chore')) {
      let d0 = 34;
      for (const q of S.chore.spots)
        if (!q.done) {
          const d = hyp(q.x - me.x, (q.y - me.y) * 1.15);
          if (d < d0) {
            d0 = d;
            best = { k: 'chore', q, x: q.x, y: q.y };
          }
        }
    }
    if (!best && !S.carry) for (const g of S.glint) if (!g.done && hyp(g.x - me.x, (g.y - me.y) * 1.1) < 24) best = { k: 'dig', g, x: g.x, y: g.y };
    if (!best && !order.length && !S.carry)
      for (const k in SPOT) {
        if (S.tour && k !== 'mail' && !(k === 'drive' && S.tour > 8)) continue;
        const [a, b, w, h] = SPOT[k];
        if (Math.abs(a - me.x) < w && Math.abs(b - me.y) < h && (k !== 'drive' || S.sold || !S.tour) && (k !== 'mail' || letter()))
          best = { k, x: a, y: b - 20 };
      }
    if (S.eve && S.tags < P.TAGS && S.seen.torch && !S.carry) {
      let rd = 96;
      for (const r of roos)
        if (!r.gone) {
          const d = hyp(r.x - me.x, r.y - me.y);
          if (d < rd) {
            rd = d;
            best = { k: 'roo', r, x: r.x, y: r.y };
          }
        }
    }
    if (!S.carry) {
      let d0 = 34;
      for (const d of S.downed) {
        const o = hyp(d.x - me.x, (d.y - me.y) * 1.2);
        if (o < d0) {
          d0 = o;
          best = { k: 'haul', d, x: d.x, y: d.y };
        }
      }
    }
    if (S.visit && !S.visit.done && (S.visit.when !== 'eve' || S.eve) && hyp(S.visit.x - me.x, (S.visit.y - me.y) * 1.2) < 34 && !order.length)
      best = { k: 'visit', x: S.visit.x, y: S.visit.y };
    if (S.guide && S.guide.t && hyp(S.guide.x - me.x, (S.guide.y - me.y) * 1.2) < 34) best = { k: 'guide', x: S.guide.x, y: S.guide.y };
    // the shed’s yours: you can walk in whenever you like, work or no work
    if (!best && !S.tour && !S.carry && !order.length && hyp(AT.shear[0] - me.x, (AT.shear[1] - me.y) * 1.2) < 34)
      best = { k: 'shear', x: AT.shear[0], y: AT.shear[1] };
    if (!best && ((P.TOOLS || [])[S.tool] || [])[0] === 'axe' && !S.carry) {
      let d0 = 34;
      for (const L of [things, young])
        for (const t of L) {
          if (t.gone || t.fall || !station.CHOP[t.k] || (L === young && t.at >= S.land)) continue;
          const d = hyp(t.x - me.x, (t.y - me.y) * 1.2) - t.r;
          if (d < d0) {
            d0 = d;
            best = { k: 'chop', t, x: t.x, y: t.y };
          }
        }
    }
    if (!best && me.wire && me.climb <= 0) best = { k: 'climb', ...me.wire, x: me.x, y: me.y };
    S.act = best;
  }

  // a roo to bring in comes before going to bed
  const evenings = (j) =>
    S.carry === 2 ? { k: 'hang', at: { x: AT.load[0], y: AT.load[1] } } : j.k === 'sleep' && S.downed.length ? { k: 'fetch', at: S.downed[0] } : j;

  function job() {
    const K = kindNow(),
      I = idle(),
      gx = F0(),
      at = { x: gx, y: GC },
      dest = S.from ? 0 : 2;
    const C = S.chore,
      left = C && C.spots.filter((q) => !q.done),
      odd = () => {
        let q = left[0];
        for (const b of left) if (hyp(b.x - me.x, b.y - me.y) < hyp(q.x - me.x, q.y - me.y)) q = b;
        return { k: 'chore', n: C.spots.length - left.length, of: C.spots.length, at: q };
      };
    if (K && !gate.want && S.got < S.total) return { k: 'open', at };
    if (I.length || (K === 3 && S.got < S.total)) {
      const W2 = K === 3 ? groups.filter((q) => q.mine && q.st === 1) : [],
        from = W2.length ? W2 : I;
      let q = from[0];
      for (const b of from) if (hyp(b.x - me.x, b.y - me.y) < hyp(q.x - me.x, q.y - me.y)) q = b;
      if (K === 0) return { k: 'move', kind: 0, n: S.lots - I.length, of: S.lots, at: q };
      return { k: 'move', kind: K, n: S.got, of: S.total, at: q ? (K === 1 && q.st === 0 ? rear(q) : q) : null };
    }
    const lost =
      !K && S.got && S.total - S.got < 25 && act.find((i) => zone(x[i]) === (S.from ? 2 : 0) && hyp(x[i] - me.x, y[i] - me.y) > 230 && hyp(vx[i], vy[i]) < 14);
    if (lost !== false && lost !== undefined && lost !== 0) return { k: 'lead', kind: 0, n: S.got, of: S.total, at: { x: x[lost], y: y[lost] } };
    if (S.got < S.total)
      return {
        k: K ? 'move' : 'lead',
        kind: K,
        n: S.got,
        of: S.total,
        at: K ? null : side(me.x) === S.from || zone(me.x) === 1 ? { x: line(1 - S.from), y: GC } : null,
      };
    if (!S.clear) {
      S.clear = act.every((i) => zone(x[i]) === dest || on[i] === 5);
      if (!S.clear) return { k: K ? 'move' : 'lead', kind: K, n: S.got, of: S.total, at: null };
    }
    if (gate.want) return { k: 'shut', at: { x: hyp(me.x - YL, me.y - GC) < hyp(me.x - YR, me.y - GC) ? YL : YR, y: GC } };
    if (!S.hand.packed) return { k: 'shear', kind: K, n: S.hand.done, of: S.hand.n, at: { x: AT.shear[0], y: AT.shear[1] - 14 } };
    if (!S.sold) return { k: 'load', n: S.aboard, of: S.goods, at: S.carry ? { x: AT.load[0], y: AT.load[1] } : { x: DOCK[0], y: DOCK[1] - 6 } };
    if (left && left.length) return odd();
    if (S.bought) return { k: 'sleep', at: null };
    if (!S.tour && !S.cut && S.load.length && !S.seen.town) return { k: 'town', at: { x: SPOT.drive[0], y: SPOT.drive[1] } };
    if (!S.cut && (S.step < 19 && !S.done ? S.due() && S.money + worth() >= St[S.step + 1].cost : S.load.length && !S.done))
      return { k: 'town', at: { x: SPOT.drive[0], y: SPOT.drive[1] } };
    return { k: 'sleep', at: null };
  }

  const behind = (q) => {
      const [mx, my] = mouth(),
        a = q.x - me.x,
        b = q.y - me.y,
        c = mx - q.x,
        d = my - q.y;
      return (a * c + b * d) / (hyp(a, b) * hyp(c, d) + 0.01) > -0.25;
    },
    rear = (q) => {
      const [mx, my] = mouth(),
        d = hyp(q.x - mx, q.y - my) + 0.01;
      return { x: clamp(q.x + ((q.x - mx) / d) * 44, L + 14, R - 14), y: clamp(q.y + ((q.y - my) / d) * 44, TOP + 16, BOT - 6) };
    };

  const DOCK = [1097, 412];

  // the places in the yard that aren't work: the ute into town, the front door, the chair on the verandah, the mailbox
  const SPOT = { drive: [985, 536, 62, 36], door: [1108, 634, 15, 18], sit: [1146, 632, 16, 12], mail: [948, 604, 18, 16], board: [1062, 526, 18, 14] },
    letter = () => {
      const q = P.LETTERS[S.read];
      return q && q.when(S) && S.mailDay !== S.days ? q : null;
    };

  Object.assign(station, { RAMP, AT, worth, look, behind, DOCK, SPOT, letter });
};
