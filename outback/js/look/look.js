// Outback: one sun, one set of shadows and one kind of lamplight, used by the station, the town, the road and every room. P.makeLook gives back K, called LK where it’s used. The ground’s colours are in soil.js.
P.makeLook = (S, A) =>
  P.build('look', ['grassSun', 'stuff', 'card', 'relight', 'shadows', 'sunlit', 'feet', 'hoursClouds', 'lamps', 'evening', 'indoors'], { S, A }).K;
