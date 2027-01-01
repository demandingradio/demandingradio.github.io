// Outback: Longwater, the big town at the end of the long road (it’s all outside, so far: the doors are shut). P.makeLongwater(S, T) gives back L, which is T.longwater: L.go when you arrive, L.tick each step, L.wall for what’s in the way.
P.makeLongwater = (S, T) => P.build('longwater', ['lie', 'growing', 'people', 'walk'], { S, T }).L;
// and how it’s drawn: picture.frame is one picture of it
P.makeLongwaterDraw = (S, T, A, ui, LK, sky, D) => {
  const picture = P.build('longwaterDraw', ['ground'], { S, T, A, ui, LK, sky, Z: D });
  P.build('roadDraw', ['squares'], picture);
  return P.build('longwaterDraw', ['things', 'river', 'frame'], picture).D;
};
