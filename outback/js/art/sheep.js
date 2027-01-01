// Outback: the sheep, in letters: side on, grazing, front and back.
P.parts.art.sheep = (art) => {
  const { draw, R } = art;

  // ---------- sheep ----------
  const SIDE = R(`
    ..................
    ....oooooooo......
    ..ooWWWWWWWWoooo..
    .oWWWWwWWWWWwoFFo.
    .oWWwWWWWwWWWWFFFo
    oWWWWWWwWWWWwWFeFo
    oWwWWwWWWWwWWWfFFo
    oWWWWWWWwWWWWwoffo
    owwWwWWWWWwWwwo.o.
    .owwwwwwwwwwwo....
    .odddddddddddo....`);

  const GRAZE = R(`
    ..................
    ....oooooooo......
    ..ooWWWWWWWWoo....
    .oWWWWwWWWWWwWo...
    .oWWwWWWWwWWWWWo..
    oWWWWWWwWWWWwWWo..
    oWwWWwWWWWwWWWWoo.
    oWWWWWWWwWWWWwoFFo
    owwWwWWWWWwWwwoFFo
    .owwwwwwwwwwwoFeFo
    .odddddddddddofFfo`);

  const LEG = {
    a: R(`
    ..olo.....olo.....
    ..olo.....olo.....
    ..ooo.....ooo.....`),
    b: R(`
    .olo.o...olo.o....
    .olo.....olo......
    .oo......oo.......`),
    c: R(`
    ...olo..o..olo....
    ...olo.....olo....
    ....oo......oo....`),
    g: R(`
    ..olo.....olooffo.
    ..olo.....olo.oo..
    ..ooo.....ooo.....`),
  };

  const FRONT = R(`
    ..............
    ....oooooo....
    ..ooWWWWWWoo..
    .oWWWWwWWWWWo.
    .oWWwWWWWwWWo.
    oWwfFwwwwFfwWo
    oWWwFFFFFFwWWo
    oWWWeFFFFeWWWo
    owWWwFFFFwWWwo
    .owWwfoofwWwo.
    .oddowffwoddo.`);

  const FGRAZE = R(`
    ..............
    ....oooooo....
    ..ooWWWWWWoo..
    .oWWWWwWWWWWo.
    .oWWWWWWWWwWo.
    oWwWWWwWWWWWWo
    oWWWWWWWWwWWWo
    oWWwwwwwwwwWWo
    owWfFFFFFFfWwo
    .owwoeFFeowwo.
    .oddoFffFoddo.`);

  const BACK = R(`
    ..............
    ....oooooo....
    ..ooWWWWWWoo..
    .oWWWWWWWwWWo.
    .oWwWWWWWWWWo.
    oWWWWWwWWWWwWo
    oWWWwWWWWwWWWo
    oWWWWWWWWWWWWo
    owWwWwoowWWwwo
    .owwwwoowwwwo.
    .odddddddddo..`);

  const L2 = {
    a: R(`
    ..olo....olo..
    ..olo....olo..
    ..ooo....ooo..`),
    b: R(`
    ..olo....olo..
    ..ooo....olo..
    .........ooo..`),
    c: R(`
    ..olo....olo..
    ..olo....ooo..
    ..ooo.........`),
    g: R(`
    ..olooffoolo..
    ..olo.oo.olo..
    ..ooo....ooo..`),
  };

  const WOOL = [
    ['#f3e6cb', '#dcc6a2', '#bb8f6b'],
    ['#eadabb', '#d2b994', '#b08460'],
    ['#f0dfbf', '#d6bd97', '#c0885d'],
  ].map(([W, w, d]) => ({ W, w, d, o: '#6d4632', F: '#e9cdb4', f: '#c89a86', e: '#2b1a1a', l: '#9d7860' }));

  WOOL.push({ W: '#5d4a45', w: '#48383a', d: '#543a31', o: '#291b20', F: '#6b544d', f: '#4c393a', e: '#f0dcae', l: '#3a2b2c' });

  const sheepIn = (p) => {
      const mk = (b, l) => [draw([...b, ...l], p), draw([...b, ...l], p, 1)],
        sd = { walk: [LEG.b, LEG.a, LEG.c, LEG.a].map((l) => mk(SIDE, l)), stand: mk(SIDE, LEG.a), graze: mk(GRAZE, LEG.g) },
        two = (b, g) => ({
          walk: [L2.b, L2.a, L2.c, L2.a].map((l) => draw([...b, ...l], p)),
          stand: draw([...b, ...L2.a], p),
          graze: draw([...g, ...(g === FGRAZE ? L2.g : L2.a)], p),
        });
      const f = two(FRONT, FGRAZE),
        b = two(BACK, BACK);
      return {
        get: (dir, kind, fr) =>
          dir < 2 ? (kind === 'walk' ? sd.walk[fr] : sd[kind])[dir] : kind === 'walk' ? (dir === 2 ? f : b).walk[fr] : (dir === 2 ? f : b)[kind],
      };
    },
    sheep = WOOL.map(sheepIn);

  Object.assign(art, { sheepIn, sheep });
};
