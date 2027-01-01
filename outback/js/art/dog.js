// Outback: the kelpie, in letters.
P.parts.art.dog = (art) => {
  const { draw, R } = art;

  // ---------- the kelpie: red, with tan points ----------
  const KP = { R: '#a34f2a', r: '#7c3820', o: '#3a1c18', t: '#dba262', e: '#1a1012', n: '#2a1514', p: '#e58a86', w: '#f0d9b0' };

  const DS = {
    a: R(`
    ..............oo.oo..
    ..............oRoRo..
    .............oRRRRRo.
    .............oRRReRoo
    .oo...........RRRRtno
    oRo..oooooooooRRRttoo
    oRRooRRRRRRRRRRRto...
    .orRRRRRRRRRRRRRto...
    ..oRRRRRRRRRRRRto....
    ...oRRRrrrrrRRtto....
    ...orRooooooortto....
    ...oro......oroto....
    ...oro......oroto....
    ...oto......otoo.....`),
    b: R(`
    ..............oo.oo..
    ..............oRoRo..
    .............oRRRRRo.
    .............oRRReRoo
    .o............RRRRtno
    oRo..oooooooooRRRttoo
    oRRooRRRRRRRRRRRto...
    .orRRRRRRRRRRRRRto...
    ..oRRRRRRRRRRRRto....
    ..orRRRrrrrrRRttoo...
    .orroorooooooroottoo.
    oroo.oro....oro.ooto.
    oto...oto..oro....oo.
    .o.....oo...oo.......`),
    c: R(`
    ..............oo.oo..
    ..............oRoRo..
    .............oRRRRRo.
    .............oRRReRoo
    oo............RRRRtno
    oRoo.oooooooooRRRttoo
    .oRRoRRRRRRRRRRRto...
    ..orRRRRRRRRRRRRto...
    ..oRRRRRRRRRRRRto....
    ...oRRRrrrrrRRtto....
    ....orroooorrtto.....
    .....orrooorroto.....
    ......otooroooo......
    .......oo.oo.........`),
    sneak: R(`
    ......................
    ......................
    ......................
    ...............oo.oo..
    ...............oRoRo..
    ....oooooooooooRRRRRo.
    .ooRRRRRRRRRRRRRRReRoo
    oRRRRRRRRRRRRRRRRRRtno
    orRRRRRRRRRRRRRRoottoo
    .orRRRrrrrrrRRtto.oo..
    ..orRRoooooorrttoo....
    ..oroor.....oro.oto...
    .oro.oto....oro..oo...
    .oo...oo....oto.......`),
    lie: R(`
    .....................
    .....................
    .....................
    ..............oo.oo..
    ..............oRoRo..
    .............oRRRRRo.
    .............oRRReRoo
    ....ooooooooooRRRRtno
    ..ooRRRRRRRRRRRRRttoo
    .oRRRRRRRRRRRRRRto...
    oRrRRRrRRRRRRRRto....
    orrRRRrrRRRrrtttttoo.
    oroorrttoooooottttto.
    .oo..ooooo...oooooo..`),
    stand: null,
  };

  const DF = {
    a: R(
      `
    ..oo...oo..
    .oRRo.oRRo.
    .oRRRRRRRo.
    .oReRRReRo.
    .oRRtttRRo.
    ..ottnttо..
    ..oRtttRo..
    .oRRtttRRo.
    .oRRtttRRo.
    .oRrtttrRo.
    ..orotoro..
    ..oto.oto..
    ..oto.ooo..
    ..ooo......`.replace(/о/g, 'o'),
    ),
    lie: R(`
    ...........
    ...........
    ...........
    ..oo...oo..
    .oRRo.oRRo.
    .oRRRRRRRo.
    .oReRRReRo.
    .oRRtttRRo.
    ooottntttoo
    oRRotttoRRo
    oRRRtttRRRo
    orttotottro
    .otto.otto.
    ..oo...oo..`),
  };

  const DB = {
    a: R(`
    ..oo...oo..
    .oRRo.oRRo.
    .oRRRRRRRo.
    .oRRRRRRRo.
    .orRRRRRro.
    ..oRRRRRo..
    ..oRRRRRo..
    .oRRRRRRRo.
    .oRRRoRRRo.
    .orRoRoRro.
    ..rroRorr..
    ..oroRoro..
    ..oto.ooo..
    ..ooo......`),
    lie: R(`
    ...........
    ...........
    ...........
    ..oo...oo..
    .oRRo.oRRo.
    .oRRRRRRRo.
    .oRRRRRRRo.
    .orRRRRRro.
    .oRRRRRRRo.
    oRRRRRRRRRo
    oRRRRoRRRRo
    orrRoRoRrro
    .oooRRoooo.
    ....ooo....`),
  };

  const dogIn = (KP) => {
      const two = (a) => [draw(a, KP), draw(a, KP, 1)];
      return {
        a: two(DS.a),
        b: two(DS.b),
        c: two(DS.c),
        sneak: two(DS.sneak),
        lie: two(DS.lie),
        f: two(DF.a),
        fl: draw(DF.lie, KP),
        k: two(DB.a),
        kl: draw(DB.lie, KP),
      };
    },
    dog = dogIn(KP);

  Object.assign(art, { dogIn, dog });
};
