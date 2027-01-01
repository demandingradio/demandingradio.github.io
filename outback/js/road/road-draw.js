// Outback: draws the drive. P.makeRoadDraw gives back RD: RD.frame draws one picture, RD.idle paints ground ahead of time, RD.reset forgets where the camera was.
P.makeRoadDraw = (S, R, A, ui, LK, sky) =>
  P.build('roadDraw', ['ground', 'squares', 'ute', 'things', 'dustLamps', 'flood', 'gather', 'built', 'frame'], { S, R, A, ui, LK, sky }).D;
