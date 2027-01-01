// Outback: a real game of darts at the pub: 301 or 101 against whoever’s in, or just throwing. You aim, your hand wanders, and it steadies if you hold still. T.darts is the game that’s on. (How it looks: darts-draw.js.)
P.parts.rooms.darts = (insides) => {
  const { go, line, S, T, turn } = insides;

  // the board, as parts of its own width: round it goes, and where the rings are
  const ROUND = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5],
    RING = { bull: 0.055, twenty5: 0.125, t0: 0.55, t1: 0.635, d0: 0.915, d1: 1 };
  P.DARTS = { ROUND, RING };
  // where it hangs on the screen
  T.dartboard = (vw, vh) => ({ x: Math.round(vw / 2), y: Math.round(vh * 0.43), r: Math.round(Math.min(vh * 0.32, vw * 0.24)) });

  // what a dart at x, y is worth: [points, what to call it]
  const worth = (x, y) => {
      const d = Math.hypot(x, y),
        n = ROUND[Math.round(((Math.atan2(x, -y) + Math.PI * 2) % (Math.PI * 2)) / (Math.PI / 10)) % 20];
      if (d > RING.d1) return [0, d > 1.24 ? 'The wall' : 'Off the edge'];
      if (d < RING.bull) return [50, 'Bullseye'];
      if (d < RING.twenty5) return [25, 'Twenty-five'];
      if (d > RING.d0) return [n * 2, `Double ${n}`];
      if (d > RING.t0 && d < RING.t1) return [n * 3, `Treble ${n}`];
      return [n, `${n}`];
    },
    spot = (n, r) => {
      const a = ROUND.indexOf(n) * (Math.PI / 10);
      return [Math.sin(a) * r, -Math.cos(a) * r];
    };

  // how steady everybody is: a small number’s a good one
  const HAND = {
      bev: 0.09,
      doug: 0.2,
      stav: 0.17,
      vern: 0.13,
      lou: 0.12,
      gaz: 0.24,
      ronnie: 0.15,
      clarrie: 0.21,
      tess: 0.11,
      nance: 0.16,
      ferris: 0.14,
      dot: 0.1,
    },
    name = (id) => T.rec(id).name,
    bell = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;

  // what they go for with this many left
  const aims = (left, id) => {
    if (left === 50 || (left === 25 && HAND[id] < 0.12)) return [0, 0];
    if (left <= 20) return spot(left, 0.77);
    if (left <= 40 && left % 2 === 0 && HAND[id] < 0.16) return spot(left / 2, 0.955);
    if (left <= 40) return spot(left - 20, 0.77);
    return HAND[id] < 0.13 ? spot(20, 0.6) : HAND[id] < 0.18 ? spot(19, 0.6) : [0, 0];
  };

  // Bev’s always there. Anybody else who’s in for a drink might fancy it
  const rival = () => {
    const q = T.inside().filter((p) => p.id !== 'bev' && HAND[p.id]);
    return q.length ? q[S.days % q.length].id : 'bev';
  };

  const start = (up, id) => {
    T.darts = {
      up,
      id,
      name: id && name(id),
      left: [up, up],
      who: 0,
      n: 0,
      sum: 0,
      from: up,
      aim: [0.3, 0.5],
      hand: [0.3, 0.5],
      calm: 0,
      stuck: [],
      rows: [[], []],
      fly: null,
      wait: 0.25,
      t: 0,
      say: '',
      thrown: 0,
    };
    T.me.moving = 0;
    T.act = null;
    go('snd', { s: 'open' });
  };
  T.oche = () => {
    const id = rival();
    go('menu', {
      b: [{ s: 'Darts', head: 1 }, { s: `${name(id)} will give you a game. First to get down to nothing, exactly.` }],
      items: [
        { s: 'A quick one, from 101', f: () => start(101, id) },
        { s: 'A proper game, from 301', f: () => start(301, id) },
        { s: 'Just throw a few', f: () => start(0, null) },
      ],
      no: 'Not now',
    });
  };

  const over = (won) => {
      const q = T.darts;
      q.won = won;
      q.over = 1;
      q.wait = 0.6;
      if (won) {
        S.seen.darts = (S.seen.darts || 0) + 1;
        q.say = turn('dwin', ['You’ve won!', 'You’ve won! Somebody claps, once.', 'Game! That’s going on the board.', 'You’ve won! Bev writes it down.']);
        go('snd', { s: 'ching' });
      } else
        q.say = turn('dlose', [
          `${q.name} wins. “Next time, love.”`,
          `${q.name} wins, and doesn’t say much. Which is worse.`,
          `${q.name} wins. It was close, nearly.`,
        ]);
    },
    // three thrown, or no more needed: whose go it is next
    swap = () => {
      const q = T.darts;
      if (q.id) {
        q.rows[q.who].push(q.from);
        q.who = 1 - q.who;
        q.from = q.left[q.who];
      }
      q.n = q.sum = q.done = 0;
      q.stuck = [];
      q.calm = 0;
      q.say = q.who ? `${q.name} throws.` : '';
      q.wait = q.who ? 0.9 : 0.15;
      go('snd', { s: 'tock' });
    },
    lands = ([x, y]) => {
      const q = T.darts,
        [v, call] = worth(x, y);
      q.n++;
      q.thrown++;
      q.stuck.push([x, y, q.who, v ? 0 : 1]);
      q.shake = 0.12;
      go('snd', { s: 'dart', a: [v] });
      q.sum += v;
      q.say = v ? `${call}.` : `${call}. Nothing.`;
      q.wait = q.who ? 0.75 : 0.2;
      if (q.id) {
        const left = q.left[q.who] - v;
        if (left < 0) {
          q.left[q.who] = q.from;
          q.say = `${call}. Too many! Back to ${q.from}.`;
          q.n = 3;
        } else {
          q.left[q.who] = left;
          if (!left) {
            over(!q.who);
            return;
          }
        }
      }
      if (q.n >= 3) {
        q.done = 1;
        q.wait = q.who ? 1.4 : 0.7;
        if (!/Too many/.test(q.say)) q.say += ` ${q.sum} with three.`;
      }
    };

  // one step of it. k: the keys. k.mouse: [x, y] on the board, when the mouse has moved
  T.dartTick = (dt, k) => {
    const q = T.darts;
    q.t += dt;
    if (q.shake) q.shake = Math.max(0, q.shake - dt);
    if (q.wait > 0) q.wait -= dt;
    // your hand
    const was = [...q.aim];
    if (k.mouse) q.aim = [...k.mouse];
    const mx = (k.r ? 1 : 0) - (k.l ? 1 : 0),
      my = (k.d ? 1 : 0) - (k.u ? 1 : 0);
    if (mx || my) {
      q.go = Math.min(1, (q.go || 0) + dt * 2.2);
      q.aim[0] += mx * dt * (0.16 + q.go * 0.62);
      q.aim[1] += my * dt * (0.16 + q.go * 0.62);
    } else q.go = 0;
    q.aim = q.aim.map((v) => Math.max(-1.35, Math.min(1.35, v)));
    q.calm = Math.max(0, Math.min(1, q.calm + dt / 1.6 - Math.hypot(q.aim[0] - was[0], q.aim[1] - was[1]) * 2.4));
    const A = 0.17 - 0.125 * q.calm * (2 - q.calm),
      t = q.t;
    q.hand = [q.aim[0] + A * (Math.sin(t * 1.9) * 0.7 + Math.sin(t * 3.1 + 1) * 0.4), q.aim[1] + A * (Math.sin(t * 2.3 + 2) * 0.7 + Math.sin(t * 3.7) * 0.4)];
    q.wide = A;
    // a dart in the air
    if (q.fly) {
      q.fly.t += dt / 0.2;
      if (q.fly.t >= 1) {
        const to = q.fly.to;
        q.fly = null;
        lands(to);
      }
      return;
    }
    if (q.wait > 0) return;
    if (q.over) {
      if (k.act) T.leaveDarts();
      return;
    }
    if (q.who) {
      if (q.done) return swap();
      const s = HAND[q.id],
        [x, y] = aims(q.left[1], q.id);
      q.fly = { t: 0, to: [x + bell() * s * 1.7, y + bell() * s * 1.7], who: 1 };
      go('snd', { s: 'toss' });
      return;
    }
    if (k.act) {
      if (q.done) return swap();
      q.fly = { t: 0, from: [...q.hand], to: [q.hand[0] + bell() * 0.02, q.hand[1] + bell() * 0.02], who: 0 };
      q.calm = 0.35;
      go('snd', { s: 'toss' });
    }
  };
  T.leaveDarts = () => {
    const q = T.darts;
    if (!q) return;
    T.darts = null;
    T.t = 1;
    if (q.over)
      line(
        q.won
          ? turn('dwon', [
              `${q.name} buys the lemonades. Cold, both of them.`,
              'Your name goes up on the wall, in chalk, under a drawing of a duck.',
              `${q.name} asks to see your darts. They’re the pub’s darts.`,
            ])
          : turn('dlost', ['You buy nobody anything. Bev says it was the light.', `${q.name} shows you how to stand. It’s how you were standing.`]),
        'cup',
      );
    else if (!q.id && q.thrown)
      line(turn('dfew', ['You pull them out of the board. The board doesn’t mind.', 'You put the darts back in their glass.']), 'tock');
  };

  Object.assign(insides, { worth });
  T.dartWorth = worth;
};
