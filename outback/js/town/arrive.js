// Outback: going somewhere (T.go) and leaving it: who’s standing where today, and what’s on.
P.parts.town.arrive = (town) => {
  const { DY, HOME, ids, LR, PUBROOM, R, S, T, WORK } = town;

  // ---------- going somewhere ----------
  T.big = () => !S.done && S.load.some((q) => q.i === 19);

  T.go = (to, o = {}) => {
    T.at = to;
    T.t = 0;
    T.talk = T.act = null;
    const me = T.me;
    me.moving = 0;
    if (to === 'drive') {
      T.road = o.way === 'longwater' ? LR : R;
      T.road.begin(o);
    } else if (T.road) T.road.on = 0;
    T.bed = null;
    if (to === 'longwater') T.longwater.go();
    if (to === 'house') {
      Object.assign(me, { x: 130, y: 136, face: 3 });
      if (o.wake) {
        Object.assign(me, { x: 194, y: 96, face: 2 });
        T.bed = { t: 0, dir: -1 };
      }
    }
    if (to === 'town') {
      Object.assign(me, { x: 142, y: 230 + DY, face: 0 });
      Object.assign(T.dog, { x: 122, y: 234 + DY, loop: 0 });
      T.ute = [92, 512];
      T.room = null;
      T.keys = T.darts = null;
      T.fill = null;
      T.asked = 0;
      T.offered = 0;
      T.race = T.dance = null;
      const e = !T.big() && S.today && !S.been[S.today.k] ? S.today : null;
      let pub = 0;
      const late = S.clock.h > 17.6,
        out = !!e || T.big();
      T.people = [...ids(), P.VAL].map((p, i) => {
        let [x, y] = HOME[p.id],
          room = null,
          f0,
          gap = 0;
        if (!out) {
          const w = WORK[p.id];
          if (w && !(late && !/bev|val/.test(p.id))) {
            room = w;
            [x, y, f0] = T.ROOMS[w].who[p.id];
            gap = 26;
            if (/stav|ferris/.test(p.id)) gap = 0;
          } else if ((late || (S.days + i * 3) % 5 === 0) && !/kids/.test(p.id) && pub < 6) {
            room = 'pub';
            [x, y] = PUBROOM[pub++];
            f0 = 3;
          } else if (p.id === 'clarrie' && S.days % 4 === 2) {
            room = 'church';
            [x, y] = [138, 118];
            f0 = 3;
          }
        }
        return { id: p.id, x, y, room, f0, gap, face: f0 ?? 2, told: 0, t: i * 1.7 };
      });
      if (T.big()) {
        const n = T.people.length;
        T.people.forEach((p, i) => {
          const a = Math.PI * (1.12 + (0.76 * i) / (n - 1));
          [p.x, p.y] = p.id === 'doug' ? [530, 200 + DY] : [530 + Math.cos(a) * (150 - (i % 2) * 34), 262 + DY + Math.sin(a) * 76 + (i % 2) * 14];
          p.told = 1;
        });
      }
      T.fete = e && { ...e, left: e.n, spots: [], hits: 0, over: 0 };
      const at = (f) =>
        T.people.forEach((p, i) => {
          [p.x, p.y] = f(i, T.people.length);
        });
      if (e) {
        if (e.k === 'bee')
          T.fete.spots = [
            [606, 178],
            [640, 200],
            [690, 176],
            [728, 206],
            [668, 226],
            [584, 214],
          ];
        if (e.k === 'gym')
          T.fete.spots = [
            [300, 196],
            [380, 236],
            [460, 196],
            [540, 236],
            [620, 196],
            [700, 236],
          ];
        if (e.k === 'show')
          T.fete.spots = [
            [250, 254],
            [350, 254],
            [450, 254],
            [580, 254],
            [680, 254],
            [780, 254],
          ];
        if (e.k === 'races') T.fete.spots = [[488, 212]];
        T.fete.spots = T.fete.spots.map(([x, y]) => ({ x, y: y + DY, done: 0 }));
        if (e.k === 'dance')
          at((i, n) => {
            const a = (i / n) * 6.283 + 0.4;
            return [658 + Math.cos(a) * 118, 216 + DY + Math.sin(a) * 40];
          });
        if (e.k === 'xmas') at((i) => [402 + (i >> 1) * 25, (i % 2 ? 236 : 194) + DY]);
        if (e.k === 'races') at((i, n) => [330 + i * 26, 226 + DY + (i % 2) * 14]);
        if (e.k === 'show' || e.k === 'gym')
          at((i) => {
            const [x, y] = HOME[T.people[i].id];
            return [x, Math.min(y, 190 + DY)];
          });
      }
    }
  };

  T.leave = () => {
    const w = T.at;
    T.at = null;
    T.talk = T.act = null;
    T.ev.push({ k: 'left', w });
  };
};
