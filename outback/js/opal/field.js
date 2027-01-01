// Outback: the opal field, off the right-hand end of town. You dig, it throws up stones, you drop the stones in a bucket, and now and then there's colour. It's luck, all of it.
// The rules only. It’s part of the town: P.makeField gives T.field, called F in here.
P.makeField = function (S, T) {
  const { hyp, clamp } = P;
  const FD = P.TOWN.FIELD,
    R = Math.random,
    F = { dig: null, wash: [], pail: null, bits: [], swing: null, DEEP: 14 },
    go = (k, o) => T.ev.push({ k, ...o }),
    line = (s) => go('line', { s });
  S.holes = [];
  S.stones = [];
  S.washed = -1;
  // how big a hole is, after so many goes: a scrape, one you stand in, one you disappear into, and a shaft
  F.size = (n) => (n < 2 ? [9, 5] : n < 4 ? [12 + n, 7 + n * 0.6] : n < 7 ? [14 + n * 1.7, 8 + n] : [Math.min(35, 24 + n), Math.min(21, 13 + n * 0.6)]);
  F.stage = (n) => (n < 2 ? 1 : n < 4 ? 2 : n < 7 ? 3 : 4);
  F.near = () => T.at === 'town' && T.me.x > FD.x0 - 12 && T.me.y > FD.y0 - 6 && T.me.y < FD.y1 + 10;
  const inside = (h, x, y, p) => {
    const [a, b] = F.size(h.n);
    return ((x - h.x) / (a + p)) ** 2 + ((y - h.y) / (b + p * 0.8)) ** 2 < 1;
  };
  F.wall = (x, y) => {
    if (x < FD.x0 - 40) return false;
    for (const h of S.holes) if (h.n > 1 && inside(h, x, y, 2)) return true;
    for (const [a, b] of FD.heaps) if (Math.abs(x - a) < 25 && y < b + 2 && y > b - 12) return true;
    for (const [a, b] of [...FD.shafts, ...FD.winches]) if (((x - a) / 25) ** 2 + ((y - b) / 14) ** 2 < 1) return true;
    return Math.abs(x - F.SIGN[0]) < 5 && Math.abs(y - F.SIGN[1] + 2) < 4;
  };
  F.SIGN = [1428, 540];
  const track = (x, y, m) => {
    for (const r of T.ROADS)
      for (let i = 1; i < r.p.length; i++) {
        const [a, b] = r.p[i - 1],
          [c, d] = r.p[i],
          t = clamp(((x - a) * (c - a) + (y - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2), 0, 1);
        if (hyp(x - a - (c - a) * t, y - b - (d - b) * t) < r.w + m) return true;
      }
    return false;
  };
  // why you can't dig there, if you can't
  F.no = (x, y) => {
    if (x < FD.x0 || x > FD.x1 || y < FD.y0 || y > FD.y1) return 'That’s not the field. It’s only opal on this side of the sign.';
    for (const [a, b] of [...FD.shafts, ...FD.winches])
      if (((x - a) / 46) ** 2 + ((y - b) / 28) ** 2 < 1) return 'Somebody’s been there already. In 1961, by the look of the boots.';
    if (track(x, y, 7)) return 'People drive on that bit.';
    for (const [a, b] of FD.heaps)
      if (((x - a) / 38) ** 2 + ((y - b + 4) / 21) ** 2 < 1) return 'That’s somebody’s heap. You can look on top of it, after rain.';
    for (const [a, b] of T.TREES) if (hyp(x - a, (y - b) * 1.5) < 30) return 'There’s a tree using that.';
    return T.wall(x, y) ? 'Not there.' : null;
  };
  // what's in a stone. It's settled when it's thrown up, and it's the same luck wherever you dig. Deeper is a bit better, and that's all
  F.roll = (n, k = 1) => {
    const m = (1 + 0.05 * (n - 1)) * k;
    let r = R();
    if (!S.pine && (r -= 0.0007 * m) < 0) {
      S.pine = 1;
      return 'pine';
    }
    if ((r -= 0.0005 * m) < 0) return 'shell';
    if ((r -= 0.003 * m) < 0) return 'seam';
    if ((r -= 0.015 * m) < 0) return 'chip';
    return r < 0.27 ? 'potch' : 'rock';
  };
  const free = (x, y) =>
    x > FD.x0 - 8 && x < FD.x1 + 8 && y > FD.y0 - 2 && y < FD.y1 + 14 && !T.wall(x, y) && !S.stones.some((q) => Math.abs(q.x - x) < 9 && Math.abs(q.y - y) < 6);
  const fling = (h, n) => {
    const [a, b] = F.size(h.n);
    for (let i = 0; i < n; i++) {
      let x, y;
      for (let j = 0; j < 12; j++) {
        const w = R() * 6.283,
          d = 1.35 + R() * 0.5;
        x = h.x + Math.cos(w) * (a + 5) * d;
        y = h.y + Math.sin(w) * (b + 5) * d + 2;
        if (free(x, y)) break;
      }
      S.stones.push({ x: Math.round(x), y: Math.round(y), k: F.roll(h.n), v: (R() * 1000) | 0, f: -i * 0.05, x0: h.x, y0: h.y });
    }
    while (S.stones.length > 90) {
      const i = S.stones.findIndex((q) => q.k === 'rock' || q.k === 'potch');
      if (i < 0) break;
      S.stones.splice(i, 1);
    }
  };
  const DIR = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ],
    face = (x, y) => {
      const dx = x - T.me.x,
        dy = y - T.me.y;
      T.me.face = Math.abs(dx) > Math.abs(dy) * 1.1 ? (dx > 0 ? 0 : 1) : dy > 0 ? 2 : 3;
    };
  // left click, with whatever's in your hand. (aim: where the mouse is, if it's the mouse that asked)
  F.use = (tool, aim) => {
    const me = T.me;
    if (F.dig) return;
    if (tool !== 'shovel') {
      F.swing = { tool, t: 0 };
      if (aim) face(aim.x, aim.y + 8);
      if (tool === 'ball') line('Midge looks at the ball. She looks at all the holes. She’d rather not.');
      else if (tool === 'axe') line('There’s nothing here that wants chopping.');
      else if (tool === 'whistle') T.dog.hop = 0.3;
      go('hand', { tool });
      return;
    }
    let ux = aim ? aim.x - me.x : DIR[me.face][0],
      uy = aim ? aim.y - me.y : DIR[me.face][1];
    const far = hyp(ux, uy) || 1,
      ax = aim && far < 60 ? aim.x : me.x + (ux / far) * 34,
      ay = aim && far < 60 ? aim.y : me.y + (uy / far) * 30,
      reach = (h) => inside(h, me.x, me.y, 28);
    let h = S.holes.find((q) => inside(q, ax, ay, 9) && reach(q));
    if (!h && !aim) h = S.holes.filter(reach).sort((a, b) => hyp(a.x - me.x, a.y - me.y) - hyp(b.x - me.x, b.y - me.y))[0];
    if (!h) {
      const x = me.x + (ux / far) * 34,
        y = me.y + (uy / far) * 28;
      h = S.holes.find((q) => ((x - q.x) / 60) ** 2 + ((y - q.y) / 38) ** 2 < 1);
      if (h && !reach(h)) {
        line('Too close to your other hole. You’d end up with one hole and no floor.');
        return;
      }
      if (!h) {
        const no = F.no(x, y);
        if (no) {
          line(no);
          return;
        }
        h = { x: Math.round(x), y: Math.round(y), n: 0, v: (R() * 1000) | 0 };
      }
    }
    if (S.clock.h >= 23.5) {
      line('It’s the middle of the night. The opal’s been there a hundred million years. It’ll keep.');
      return;
    }
    if (h.n >= F.DEEP) {
      line('That’s all the rope there is. Time to start another one.');
      return;
    }
    F.dig = { h, t: 0, d: h.n >= 6 ? 1.05 : 0.8, x: me.x, y: me.y, n: h.n + 1 };
    face(h.x, h.y);
    go('dig1', { n: h.n + 1 });
  };
  const SAY = {
    2: 'You can stand in it now.',
    4: 'All anybody can see of you is the hat.',
    7: 'That’s a shaft. You’ve put a winch over it, like a proper miner.',
    14: 'That’s as deep as the rope goes.',
  };
  F.tick = (dt) => {
    if (F.swing && (F.swing.t += dt) > 0.34) F.swing = null;
    for (const q of S.stones)
      if (q.f !== undefined && (q.f += dt) > 0.45) {
        delete q.f;
        delete q.x0;
        delete q.y0;
      }
    for (let i = F.bits.length - 1; i >= 0; i--) {
      const b = F.bits[i];
      b.t += dt;
      b.x += b.vx * dt;
      b.z += b.vz * dt;
      b.vz -= 260 * dt;
      if (b.z < 0 || b.t > 1) F.bits.splice(i, 1);
    }
    for (let i = F.wash.length - 1; i >= 0; i--) {
      const w = F.wash[i],
        was = w.t;
      w.t += dt;
      if (was < 0.3 && w.t >= 0.3) go('snd', { s: 'cup' });
      if (was < 0.5 && w.t >= 0.5) go('stone', { w });
      if (w.t > 0.5 + w.hold) F.wash.splice(i, 1);
    }
    if (F.pail) {
      F.pail.t += dt;
      if (!F.wash.length && F.pail.t > 2.2) F.pail = null;
    }
    const me = T.me;
    if (F.near())
      for (const h of S.holes)
        if (h.n > 1 && inside(h, me.x, me.y, 4)) {
          const dx = me.x - h.x || 0.1,
            dy = (me.y - h.y) * 1.5,
            d = hyp(dx, dy);
          me.x += (dx / d) * 70 * dt;
          me.y += (dy / d) * 46 * dt;
        }
    {
      const g = T.dog;
      if (g.hop) g.hop = Math.max(0, g.hop - dt);
      for (const h of S.holes)
        if (h.n > 1 && inside(h, g.x, g.y, 3)) {
          const dx = g.x - h.x || 0.1,
            dy = g.y - h.y || 0.1,
            d = hyp(dx, dy);
          g.x += (dx / d) * 150 * dt;
          g.y += (dy / d) * 120 * dt;
        }
    }
    if (F.near() && !F.was) {
      F.was = 1;
      if (S.washed !== (S.rained || 0)) {
        const first = S.washed < 0;
        S.washed = S.rained || 0;
        F.rinse();
        if (!first) line('The rain’s been at the heaps. There are a few stones showing, for anybody who wants them.');
      }
      if (!S.seen.field) {
        S.seen.field = 1;
        S.tool = 1;
        line('Left click digs, anywhere you like. Right click drops a stone in your bucket, to see what it is.');
      }
    } else if (!F.near()) F.was = 0;
    const q = F.dig;
    if (!q) return;
    const was = q.t;
    q.t += dt;
    const at = q.d * 0.55;
    if (was < at && q.t >= at) {
      const h = q.h;
      if (!h.n) S.holes.push(h);
      h.n = q.n;
      S.seen.dug = (S.seen.dug || 0) + 1;
      S.skip(1 / 6);
      fling(h, 2 + ((R() * 2.4) | 0));
      go('dig2', { n: h.n, x: h.x, y: h.y });
      for (let i = 0; i < 16; i++) F.bits.push({ x: h.x + (R() - 0.5) * 12, y: h.y, z: 4, vx: (R() - 0.5) * 110, vz: 60 + R() * 80, t: 0, c: i % 3 });
      if (SAY[h.n] && !S.seen['h' + h.n]) {
        S.seen['h' + h.n] = 1;
        line(SAY[h.n]);
      }
    }
    if (q.t >= q.d) F.dig = null;
  };
  // after rain: a few on the front of the old heaps
  F.rinse = () => {
    const L = FD.heaps
      .map((h) => [R(), h])
      .sort((a, b) => a[0] - b[0])
      .slice(0, 6);
    for (const [, [x, y]] of L) S.stones.push({ x: Math.round(x + (R() - 0.5) * 26), y: Math.round(y + 1 - R() * 5), k: F.roll(1, 1.4), v: (R() * 1000) | 0 });
  };
  // right click: into the bucket with it. (It's yours from the moment you pick it up. The bucket's only for looking)
  F.pick = (s) => {
    const i = S.stones.indexOf(s),
      me = T.me;
    if (i < 0) return;
    S.stones.splice(i, 1);
    const b = F.pail;
    if (!b || hyp(b.x - me.x, b.y - me.y) > 34) F.pail = { x: me.x + (s.x < me.x ? 17 : -17), y: me.y + 3, t: 0 };
    F.pail.t = 0;
    F.wash.push({ k: s.k, v: s.v, x: s.x, y: s.y, p: F.pail, t: 0, hold: { rock: 0.42, potch: 0.65, chip: 1.15, seam: 2.1, shell: 2.6, pine: 3 }[s.k] });
    go('snd', { s: 'toss' });
    S.seen.wash = (S.seen.wash || 0) + 1;
    const B = S.bag;
    if (s.k === 'potch') B.potch = (B.potch || 0) + 1;
    else if (s.k === 'chip') {
      const q = (B.small = B.small || { n: 0, v: 0 });
      q.n++;
      q.v += Math.max(5, Math.round(S.step_[S.step].pays * (0.07 + R() * 0.08)));
    } else if (P.GEMS[s.k]) {
      const [a, b2] = P.GEMS[s.k][2],
        v = S.step_[S.step].pays * (a + R() * (b2 - a)),
        m = 10 ** Math.max(0, Math.floor(Math.log10(v)) - 1);
      (B.big = B.big || []).push({ k: s.k, v: s.v, p: Math.round(v / m) * m });
    }
  };
  const DOWN = [
    'You drop a pebble. One, two, three, four, five, six. Somebody says “Ow.”',
    'There’s a boot down there. Just the one. It looks comfortable.',
    'It breathes out at you. It’s cool, and it smells of candles.',
    'Somebody’s written “NOT HERE” on the wall, about ten feet down.',
    'It goes down, then along, then you can’t see. You step back the way you came.',
    'The winch still turns. The rope’s been gone for years.',
    'You shout “Hello”. It says it back, a bit lower.',
  ];
  // the nearest thing here to right click
  F.act = () => {
    const me = T.me;
    if (me.x < FD.x0 - 60) return null;
    let b = null,
      bd = 25;
    if (!F.dig)
      for (const s of S.stones) {
        if (s.f !== undefined) continue;
        const d = hyp(s.x - me.x, (s.y - me.y) * 1.15);
        if (d < bd) {
          bd = d;
          b = s;
        }
      }
    if (b) return { k: 'stone', s: b, x: b.x, y: b.y, say: 'wash it' };
    if (hyp(me.x - F.SIGN[0], me.y - F.SIGN[1] - 6) < 24)
      return {
        k: 'line',
        say: 'read the sign',
        s: 'Opal field. Dig where you like. Look where you’re going, and look behind you when you’re going backwards.',
        x: F.SIGN[0],
        y: F.SIGN[1],
      };
    for (const [i, [x, y]] of [...FD.shafts, ...FD.winches].entries())
      if (((me.x - x) / 38) ** 2 + ((me.y - y) / 27) ** 2 < 1) return { k: 'line', say: 'look down', s: DOWN[i], x, y };
    for (const [i, x] of [1668, 1928].entries())
      if (Math.abs(me.x - x) < 13 && me.y > 434 && me.y < 453)
        return {
          k: 'line',
          say: 'knock',
          s: ['“Mind the step,” says a voice, a long way in.', 'A note on the door: “Gone down the other hole.”'][i],
          x,
          y: 436,
        };
    return null;
  };
  return F;
};
