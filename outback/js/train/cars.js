// Outback: the cars of the train at Longwater as rooms, laid out from js/data/train-made.js: which car comes next, where its walls and furniture are in dots, and what you can’t walk through.
P.parts.train.cars = (train) => {
  // seen from the platform: the front of the train is to the right, the windows are along the top and the corridor’s along the bottom
  const M = { along: 28, deep: 26, wall: 64, w: 644, h: 172, len: 23 },
    X = (u) => (M.len - u) * M.along,
    Y = (x) => M.wall + (1.3 - x) * M.deep,
    KS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 18.5, 19],
    NAME = {
      2: 'Power and luggage',
      3: 'Crew car',
      4: 'Sleeper car 1',
      5: 'Sleeper car 2',
      6: 'Sleeper car 3',
      7: 'Sleeper car 4',
      8: 'Sleeper car 5',
      9: 'Dining car',
      10: 'Bar car',
      11: 'Lounge car',
      12: 'Games car',
      13: 'Library car',
      14: 'Fitness car',
      15: 'Spa car',
      16: 'Luxury suites 1',
      17: 'Luxury suites 2',
      18: 'Luxury suites 3',
      18.5: 'Picture car',
      19: 'Observatory car',
    },
    // the way through between two cars, up and down the picture
    GATE = [Y(-0.13) + 2, Y(-1.32) + 3],
    // where you step off: in the porch at the back of each car, but the last, which is all windows there
    door = (k) => Math.round(X(k === 19 ? 0.78 : 22.25)),
    number = (k) => (k === 18.5 ? '18A' : String(k));

  // a thing: k what, f which way it faces, x the middle of it, y its foot, w along, d how deep
  const rect = ([a, u0, b, u1]) => ({ x0: Math.round(X(u1)), x1: Math.round(X(u0)), y0: Math.round(Y(b)), y1: Math.round(Y(a)) }),
    // you can walk on or through these
    SOFT = /^(mat|shower|kettle)/;

  const made = {},
    car = (k) => {
      if (made[k]) return made[k];
      const q = P.TRAIN_MADE.cars[k],
        walls = q.walls.map((r) => {
          const o = rect(r);
          // thin ones get a thickness you can see: the ones along the car, and the ones across it
          o.along = r[3] - r[1] >= r[2] - r[0];
          if (o.along) o.y0 = Math.min(o.y0, o.y1 - 2);
          else {
            o.x0 = Math.round((o.x0 + o.x1) / 2) - 2;
            o.x1 = o.x0 + 4;
          }
          return o;
        }),
        things = q.things.map(([s, ...r], i) => {
          const o = rect(r),
            [kind, f] = s.split(' ');
          return { k: kind, f, i, ...o, x: (o.x0 + o.x1) / 2, y: o.y1, w: o.x1 - o.x0, d: o.y1 - o.y0 };
        }),
        seats = q.seats.map(([kind, x, u, f]) => ({ k: kind, f, x: X(u), y: Y(x), x0: x, u }));
      return (made[k] = {
        car: k,
        k: 'car' + k,
        name: NAME[k],
        no: number(k),
        w: M.w,
        h: M.h,
        wall: 'train',
        floor: 'train',
        items: [],
        walls,
        things,
        seats,
        door: door(k),
      });
    };

  // solid, for your feet
  const solid = (r, x, y) => {
    for (const o of r.walls) if (x > o.x0 - 5 && x < o.x1 + 5 && y > o.y0 - 1 && y < o.y1 + 3) return true;
    for (const o of r.things) if (!SOFT.test(o.k) && x > o.x0 - 4 && x < o.x1 + 4 && y > o.y0 + 1 && y < o.y1 + 3) return true;
    return false;
  };

  P.trainRoom = { M, GATE }; // (the drawing wants these too)

  Object.assign(train, { M, X, Y, KS, NAME, GATE, car, solid, number });
};
