// Outback: the first day. Vern's truck in from the highway, the house with the sheets on, the yard, and your first two hundred sheep. S.tour says how far along you are; 0 is on your own.
//   1 in the house   2 in the yard, listening   3 moving the sheep   4 loading the ute   5 Vern's going
P.makeFirstDay = function (S, T, R, X) {
  const F = {},
    said = {};
  const once = (k, d) => {
    if (said[k]) return;
    said[k] = 1;
    X.voice('vern', P.TOUR.during[k], d);
  };
  let wait = 0,
    go = null,
    leaving = 0;
  // a truck being driven, a bit at a time, towards the next place on its list
  const steer = (dt) => {
    const q = S.truck,
      [tx, ty] = go[0],
      want = Math.atan2(ty - q.y, tx - q.x),
      off = Math.atan2(Math.sin(want - q.dir), Math.cos(want - q.dir)),
      d = Math.hypot(tx - q.x, ty - q.y),
      end = go.length === 1 && !leaving;
    q.v += ((end ? Math.max(14, Math.min(96, d * 2.2)) : leaving ? 110 : 90) - q.v) * Math.min(1, dt * (leaving ? 1.1 : 3));
    q.dir += Math.max(-2.7 * dt, Math.min(2.7 * dt, off));
    q.x += Math.cos(q.dir) * q.v * dt;
    q.y += Math.sin(q.dir) * q.v * dt;
    q.a = ((Math.round((q.dir / (Math.PI * 2)) * 32) % 32) + 32) % 32;
    q.dust = 1;
    if (d < 14 || (end && d < 22)) {
      go.shift();
      if (!go.length) {
        go = null;
        q.dust = 0;
        return true;
      }
    }
    return false;
  };
  // Vern coming, and Vern going. He drives off by himself, and you're left standing there
  F.drive = (dt) => {
    if (S.riding && go) {
      S.me.x = S.truck.x;
      S.me.y = Math.min(S.BOT - 12, S.truck.y);
      if (steer(dt)) {
        S.riding = 0;
        Object.assign(S.me, { x: 1040, y: 690, face: 0, vx: 0, vy: 0 });
        S.trail();
        S.guide = { x: 1034, y: 672, tx: 1078, ty: 664, face: 0, step: 0, go: 0 };
        T.say('vern', P.TOUR.arrive, () => {
          F.to(1108, 640);
          S.guide.in = 1;
        });
      }
      return;
    }
    if (leaving === 1) {
      const v = S.guide;
      if (!v) {
        leaving = 0;
        return;
      }
      step(v, dt, 84);
      if (!v.go) {
        S.guide = null;
        leaving = 2;
        go = [
          [994, 748],
          [991, 800],
          [991, 980],
        ];
        Object.assign(S.truck, { dir: Math.PI * 1.06, v: 0 });
        X.start && X.start();
      }
    } else if (leaving === 2) {
      if (steer(dt) || S.truck.y > 930) {
        S.truck = null;
        go = null;
        leaving = 0;
      }
    }
  };
  F.gone = () => {
    if (leaving) {
      S.truck = S.guide = null;
      go = null;
      leaving = 0;
    }
  };
  const step = (v, dt, sp) => {
    const dx = v.tx - v.x,
      dy = v.ty - v.y,
      d = Math.hypot(dx, dy);
    v.go = d > 3;
    if (v.go) {
      v.x += (dx / d) * sp * dt;
      v.y += (dy / d) * sp * dt;
      v.step += sp * dt;
      v.face = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 0 : 1) : dy > 0 ? 2 : 3;
    }
  };
  F.ride = () => {
    S.tour = 1;
    T.go('drive', { back: 1, auto: { v: 0.8 }, from: 5200 });
    R.hour = 8.2;
  };
  F.caption = () => {
    let q = null;
    for (const c of P.ARRIVE_RIDE) if (R.t >= c.t) q = c;
    return q && R.t < q.t + Math.max(5, q.s.length * 0.066 + 1.6) ? q : null;
  };
  F.last = () => !P.ARRIVE_RIDE.some((c) => c.t > R.t);
  F.hurry = () => {
    const n = P.ARRIVE_RIDE.find((c) => c.t > R.t);
    if (!n) return true;
    R.t = n.t;
    return false;
  }; // on to the next thing he says. After the last one, the button says Get out
  // up the track from the road, park, and there it is. You walk in yourself
  F.arrive = () => {
    T.at = null;
    T.ev.length = 0;
    S.tour = 1;
    S.riding = 1;
    S.clock.h = 8.3;
    S.guide = null;
    S.truck = { x: 991, y: 846, a: 24, dir: -Math.PI / 2, v: 96 };
    go = [
      [991, 740],
      [1010, 694],
    ];
    Object.assign(S.me, { x: 991, y: 770, face: 3, vx: 0, vy: 0 });
    S.dogs.forEach((d, i) => {
      d.x = 1108;
      d.y = 600;
    });
    S.trail();
  };
  F.house = () => {
    S.tour = 1;
    T.startTour();
  };
  // Vern in the yard, and his truck
  F.yard = (fresh) => {
    T.tour = null;
    S.truck = { x: 1010, y: 694, a: 17 };
    S.guide = { x: 1078, y: 664, tx: 1078, ty: 664, face: 0, step: 0, go: 0 };
    if (fresh) {
      S.tour = 2;
      S.clock.h = 9;
      Object.assign(S.me, { x: 1108, y: 646, face: 2 });
      S.dogs.forEach((d, i) => {
        d.x = 1122 + i * 9;
        d.y = 656;
      });
      S.trail();
      T.say('vern', P.TOUR.yard, () => {
        S.tour = 3;
        F.to(946, 494);
        X.keep();
      });
    } else {
      S.tour = 3;
      Object.assign(S.guide, { x: 946, y: 494, tx: 946, ty: 494 });
    }
  };
  F.to = (x, y) => {
    S.guide.tx = x;
    S.guide.ty = y;
  };
  F.off = () => {
    S.tour = 0;
    S.guide = S.truck = null;
  };
  F.tick = (dt) => {
    const v = S.guide,
      me = S.me;
    if (!v) return;
    if (v.in && Math.hypot(v.x - 1108, v.y - 640) < 6) {
      S.guide = null;
      if (X.door) X.door();
      return;
    }
    const dx = v.tx - v.x,
      dy = v.ty - v.y,
      d = Math.hypot(dx, dy);
    v.go = d > 3;
    if (v.go) {
      v.x += (dx / d) * 66 * dt;
      v.y += (dy / d) * 66 * dt;
      v.step += 66 * dt;
      v.face = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 0 : 1) : dy > 0 ? 2 : 3;
    } else {
      const a = me.x - v.x,
        b = me.y - v.y;
      v.face = Math.abs(a) > Math.abs(b) ? (a > 0 ? 0 : 1) : b > 0 ? 2 : 3;
    }
    if (S.tour === 3) {
      const left = S.idle().length;
      if (left < S.lots) once('first', 5);
      if (left <= S.lots - 9) once('some', 6);
      if (!left) once('all', 5.5);
      if (S.got > S.total * 0.4) once('dark', 6.5);
      if (S.got === S.total && S.gate.want && S.clear) once('through', 7);
      if (S.job.k === 'load') {
        S.tour = 4;
        F.to(1040, 560);
        X.voice('vern', P.TOUR.load[0], 6);
      }
    } else if (S.tour === 4 && S.sold) {
      S.tour = 5;
      wait = 1.3;
    } else if (S.tour === 5 && wait > 0 && (wait -= dt) <= 0)
      T.say('vern', P.TOUR.bye, () => {
        S.tour = 0;
        S.guide.tx = 1020;
        S.guide.ty = 700;
        leaving = 1;
        X.keep();
        X.left();
      });
  };
  // the first time in the shed, he leans on the wall and tells you what you're looking at
  F.shed = () => {
    const H = X.shed,
      L = P.TOUR.shed,
      tell = (k, d) => {
        if (said['s' + k]) return;
        said['s' + k] = 1;
        X.voice('vern', L[k], d);
      },
      h = S.hand;
    if (S.tour !== 3) return;
    tell('in', 7);
    if (H.work && !h.done) tell('cut', 6);
    if (h.done === 1) tell('one', 5);
    if (h.done === 3) tell('table', 5);
    if (h.done * 2 >= h.n) tell('half', 5.5);
    if (h.done === h.n) tell('pack', 6);
  };
  return F;
};
