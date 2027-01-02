// Outback: how the bag and the shops answer you: a squish when pressed, a shake when it’s no good, and money that counts to where it’s going. Only how it looks: it never decides anything.
P.parts.ui.feel = (paper) => {
  const { ink, ui, wide } = paper;

  // how long each takes, in seconds
  const LONG = { press: 0.12, shake: 0.15, count: 0.3, rise: 0.7 };

  const soft = (p) => p * p * (3 - 2 * p),
    now = () => performance.now() / 1000,
    STILL = { dx: 0, dy: 0 };

  // what was pressed last: one thing at a time. `what` is anything that tells it from the others
  let last = null;
  ui.press = (what, bad) => {
    last = { what, bad, t: now() };
  };

  // how far through that it is, from 0 to 1, or -1 when it’s over (or something else was pressed)
  const through = (what) => {
    const p = last && last.what === what ? (now() - last.t) / (last.bad ? LONG.shake : LONG.press) : -1;
    return p < 1 ? p : -1;
  };
  ui.pressed = (what) => through(what) >= 0;

  // whole dots only, so nothing goes soft: how far along it’s shaken, and how far its top is pushed down
  ui.give = (what) => {
    const p = through(what);
    if (p < 0) return STILL;
    return last.bad ? { dx: Math.round(Math.sin(p * Math.PI * 4) * 2.6 * (1 - p)), dy: 0 } : { dx: 0, dy: Math.round(Math.sin(p * Math.PI) * 2.4) };
  };

  // q.shown goes gently to `to`. Whoever sets q.shown themselves is left alone: it starts again from there
  ui.count = (q, to, dt) => {
    const c = (q.purse ||= { to: q.shown, was: q.shown, t: LONG.count });
    if (q.shown !== c.was) Object.assign(c, { to: q.shown, t: LONG.count });
    if (to !== c.to) {
      c.rise = { v: to - c.to, t: 0 };
      Object.assign(c, { from: q.shown, to, t: 0 });
    } else if (c.rise && (c.rise.t += dt) >= LONG.rise) c.rise = null;
    if (c.t < LONG.count) {
      c.t += dt;
      q.shown = c.t < LONG.count ? c.from + (to - c.from) * soft(c.t / LONG.count) : to;
    }
    c.was = q.shown;
  };

  // the “+$50” or “-$50” going up from just over y, and ending at x. On paper it’s dark on light; over the country, light on dark
  ui.rise = (g, q, x, y, onPaper) => {
    const r = q.purse && q.purse.rise;
    if (!r) return;
    const p = Math.min(1, r.t / LONG.rise),
      s = (r.v < 0 ? '-' : '+') + P.cash(Math.abs(r.v)),
      X = Math.round(x - wide(s)),
      Y = Math.round(y - 9 - (1 - (1 - p) ** 2) * 10),
      was = ui.watch;
    ui.watch = false;
    g.save();
    g.globalAlpha = 1 - soft(Math.max(0, p * 2 - 1));
    for (const [a, b] of [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ])
      ink(g, s, X + a, Y + b, onPaper ? '#fff6dc' : '#4a1f18', null);
    ink(g, s, X, Y, onPaper ? (r.v < 0 ? '#b03a26' : '#2f7a3a') : r.v < 0 ? '#ffd0a0' : '#d4f2a4', null);
    g.restore();
    ui.watch = was;
  };
};
