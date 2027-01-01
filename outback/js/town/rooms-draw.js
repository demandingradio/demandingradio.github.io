// Outback: draws the insides of the buildings, and the odds and ends of the street. P.townDraw gives back X for town-draw.js to use.
P.townDraw = (S, T, A, ui, U) =>
  P.build(
    'roomsDraw',
    [
      'streetBits',
      'rockWalls',
      'walls',
      'furnitureShops',
      'furniturePubHall',
      'furnitureSchoolClinicChurch',
      'furnitureGarageGems',
      'trimmings',
      'dartsClose',
      'inside',
    ],
    { S, T, A, ui, U },
  ).X;
// the dark that gathers along the walls and in the corners of a room
P.makeRoomEdge = (g, r, f = r.f || 64) => {
  for (let i = 0; i < 12; i++) {
    g.fillStyle = `rgba(48,16,30,${(0.17 * (1 - i / 12) ** 1.6).toFixed(3)})`;
    g.fillRect(0, f + i, r.w, 1);
    g.fillRect(i, 0, 1, r.h);
    g.fillRect(r.w - 1 - i, 0, 1, r.h);
    if (i < 7) g.fillRect(0, r.h - 1 - i, r.w, 1);
  }
};
