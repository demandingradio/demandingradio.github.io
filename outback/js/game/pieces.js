// Outback: makes every piece of the game (the station S, the road R, everywhere else T, the shed H, the pictures, the sound) and joins them up.
P.parts.game.pieces = (game) => {
  const c = document.getElementById('c'),
    g = c.getContext('2d'),
    S = P.makeSim(),
    A = P.countryArt(P.uteArt(P.placeArt(P.closeArt(P.townArt(P.moreArt(P.makeArt())))))),
    ui = P.makeUI(),
    snd = P.makeSound(),
    R = P.makeRoad(S),
    LR = P.makeLongRoad(S),
    sky = P.makeSky(S, A),
    T = P.makePlaces(S, R, LR),
    H = P.makeShed(S, A),
    KEEP = P.STORE.farm,
    Q = location.search,
    TRAIN = /[?&]train\b/.test(Q),
    TRY = /[?&]fund\b/.test(Q), // trying out the bridge fund: a farm of its own, and nothing’s kept
    WEB = location.protocol !== 'file:',
    TOOLS = !WEB || /[?&](tools|fund|test|train)\b/.test(Q), // is the test page (T) there? On the website only with ?tools on the end of the address
    HOME = WEB && TOOLS ? '?tools' : ''; // the address of your own farm, keeping the test page if you had it

  ui.tuft = A.tuft;

  const hand = P.makeHand(S, A, snd),
    D = P.makeDraw(S, A, ui, sky, hand),
    Z = P.makePlacesDraw(S, T, A, ui, sky, D.look),
    RD = P.makeRoadDraw(S, R, A, ui, D.look, sky),
    LRD = P.makeLongRoadDraw(S, LR, A, ui, D.look, sky, RD.kit),
    // which road’s being drawn: T.road is the one you’re on
    roadDraw = () => (T.road === LR ? LRD : RD),
    HD = P.makeShedDraw(S, H, A, ui, D.look),
    hud = P.makeHud(S, A, ui),
    map = P.makeMap(S, T, R, A, ui, LR),
    mus = P.makeMusic(
      () => snd.ctx(),
      () => snd.dest(),
    );

  hand.draw(D);

  // lightning lights things up from one side
  D.look.flash = () => sky.K.flash;
  Object.defineProperty(sky, 'soft', { get: () => D.look.solid && D.look.lightable() }); // so the whole screen needn’t go as white

  D.rain = RD.rain = LRD.rain = Z.rain;

  A.truckIm = RD.truckIm;

  Z.drive = (q, w, h) => {
    const V = roadDraw();
    V.frame(q, w, h, D.light);
    sky.over(q, w, h, V.cx, V.cy);
  };

  const LW = P.makeLongwaterDraw(S, T, A, ui, D.look, sky, Z);

  Z.longwater = (q, w, h) => {
    LW.frame(q, w, h);
    Z.cx = LW.cx;
    Z.cy = LW.cy;
  };

  // the cars of the train are rooms too, but longer than the screen
  const inRoom = Z.room,
    inTrain = P.makeTrainDraw(S, T, A, ui, D.look, sky, Z);

  Z.room = (q, w, h) => (T.room.car ? inTrain : inRoom)(q, w, h);

  Z.shed = (q, w, h) => {
    HD.frame(q, w, h);
    if (H.up) HD.close(q, w, h);
  };

  Object.assign(game, { c, g, S, A, ui, snd, R, LR, sky, T, H, KEEP, Q, TRAIN, TRY, TOOLS, HOME, hand, D, Z, RD, LRD, LW, roadDraw, HD, hud, map, mus });
};
