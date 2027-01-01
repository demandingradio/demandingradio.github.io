// Outback: draws the station. P.makeDraw gives back D: D.frame draws one picture, D.tick moves the dust and the birds on, D.look is the light (js/look).
P.makeDraw = (S, A, ui, sky, hand) =>
  P.build('stationDraw', ['ground', 'fences', 'dustBirds', 'light', 'state', 'tick', 'chores', 'gather', 'paint', 'frame'], { S, A, ui, sky, hand }).D;
