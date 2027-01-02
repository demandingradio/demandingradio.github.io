// Outback: the long road to Longwater. Its own country (this folder), driven by the same rules as the road to Mullock (js/road). P.makeLongRoad(S) gives back R, the same sort of thing as Mullock’s.
P.makeLongRoad = (S) => {
  const trip = P.build('longroad', ['route', 'scenery'], { S });
  P.build('road', ['state'], trip);
  P.build('longroad', ['surface'], trip);
  P.build('road', ['herds', 'birds', 'cars'], trip);
  P.build('longroad', ['meet'], trip);
  P.build('road', ['begin', 'steering', 'step'], trip);
  return P.build('longroad', ['handle'], trip).R;
};
// and how it’s drawn: the same pictures of the ute and the animals, over its own ground
P.makeLongRoadDraw = (S, R, A, ui, LK, sky, kit) => {
  const picture = P.build('longroadDraw', ['ground'], { S, R, A, ui, LK, sky });
  P.build('roadDraw', ['squares'], picture);
  Object.assign(picture, kit);
  P.build('roadDraw', ['dustLamps'], picture);
  P.build('longroadDraw', ['crossing'], picture);
  P.build('roadDraw', ['gather'], picture);
  P.build('longroadDraw', ['works', 'built'], picture);
  return P.build('roadDraw', ['frame'], picture).D;
};
