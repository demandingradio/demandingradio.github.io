// Outback: the station: the paddocks, the animals, the dogs, the days. No drawing and no sound in this folder, so it can be run and tested without a screen. Everything is in dots of the game’s own small screen (a tile is 16). P.makeSim(seed) gives back S; S.tick(dt, input) moves it on; what happens goes in S.ev.
P.makeSim = (seed = 7) =>
  P.build(
    'station',
    [
      'ground',
      'feed',
      'state',
      'herd',
      'animals',
      'bunches',
      'jobs',
      'press',
      'clearing',
      'money',
      'fund',
      'evening',
      'dogs',
      'you',
      'days',
      'saving',
      'step',
      'handle',
    ],
    { seed },
  ).S;
