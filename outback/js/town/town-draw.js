// Outback: draws the title, Mullock, the homestead (js/house) and the verandah. P.makePlacesDraw gives back Z: Z.frame draws wherever T.at says you are.
P.makePlacesDraw = (S, T, A, ui, S2, LK) =>
  P.build('townDraw', ['skyRain', 'title', 'ground', 'peopleSigns', 'gather', 'town', 'firstMorning', 'gifts', 'house', 'verandah', 'frame'], {
    S,
    T,
    A,
    ui,
    S2,
    LK,
  }).D;
