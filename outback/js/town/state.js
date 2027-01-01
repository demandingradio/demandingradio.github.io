// Outback: T, everything Mullock and the homestead know: where you are (T.at: town, room, house, sit), who’s about today, who has news, and what the next step on the ladder would cost.
P.parts.town.state = (town) => {
  const { R, S } = town;

  const { hyp, clamp } = P;

  const T = {
    at: null,
    t: 0,
    me: { x: 0, y: 0, face: 2, step: 0, moving: 0 },
    dog: { x: 0, y: 0, f: 0, step: 0, loop: 0 },
    act: null,
    ev: [],
    talk: null,
    people: [],
    fete: null,
    W: P.TOWN.W,
    H: P.TOWN.H,
    DY: P.TOWN.DY,
    ROADS: P.TOWN.ROADS,
    TREES: P.TOWN.TREES,
    COTS: P.TOWN.COTS,
    PROPS: P.TOWN.PROPS,
    GRAVES: P.TOWN.GRAVES,
    ute: [92, 512],
    room: null,
    keys: null,
    asked: 0,
    race: null,
    dance: null,
    road: R, // the road you’re driving, or drove last: Mullock’s (R) or the long one (LR)
  };

  // the street: buildings along the top, by their left edge; y is where their front step is
  const DY = P.TOWN.DY;

  T.LOTS = P.TOWN.LOTS;

  T.ROW = P.TOWN.ROW;

  T.BITS = P.TOWN.BITS;

  const HOME = Object.fromEntries(
      Object.entries({
        bev: [488, 166],
        doug: [340, 166],
        nance: [240, 166],
        stav: [150, 168],
        ferris: [820, 166],
        kids: [560, 214],
        clarrie: [520, 257],
        tess: [920, 166],
        vern: [262, 186],
        dot: [388, 236],
        lou: [1000, 186],
        gaz: [690, 236],
        ronnie: [432, 214],
        val: [180, 230],
      }).map(([k, [x, y]]) => [k, [x, y + DY]]),
    ),
    PUBROOM = [
      [40, 114],
      [66, 114],
      [114, 114],
      [140, 114],
      [184, 118],
      [312, 128],
    ],
    WORK = { doug: 'agent', nance: 'store', bev: 'pub', stav: 'garage', ferris: 'school', tess: 'clinic', lou: 'gems', val: 'petrol' };

  const ids = () => P.FOLK.filter((p) => P.about(p, S)),
    rec = (T.rec = (id) => P.FOLK.find((p) => p.id === id) || (id === 'val' ? P.VAL : P.ABOARD[id] || { name: 'Ash' }));

  const ready = (p) => {
    const c = p && p.chats && p.chats[S.chats[p.id] || 0];
    return c && !S.saw[p.id] && !(c.s && S.step + 1 < c.s) && !(c.d && S.days < c.d) && !(c.r && !S.rained) ? c : null;
  };

  T.ready = ready;

  T.price = () => {
    const v = S.step_[S.step].pays * 0.4,
      m = 10 ** Math.max(0, Math.floor(Math.log10(v)) - 1);
    return Math.max(20, Math.round(v / m) * m);
  };

  Object.assign(town, { hyp, clamp, T, DY, HOME, PUBROOM, WORK, ids, rec, ready });
};
