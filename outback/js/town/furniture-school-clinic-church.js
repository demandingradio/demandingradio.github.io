// Outback: furniture: school desks, books, bones, the bed, the altar, the organ, pews.
P.parts.roomsDraw.furnitureSchoolClinicChurch = (picture) => {
  const { box, F, hang, OUT, stand, T, time } = picture;

  Object.assign(F, {
    sdesk: (g, x, y) => stand(g, 'sdesk', x, y),
    books: (g, x, y) => stand(g, 'books', x, y),
    eye: (g, x, y) => hang(g, 'eye', x, y),
    bones: (g, x, y) => stand(g, 'bones', x, y),
    bed: (g, x, y) => stand(g, 'bed', x, y),
    scales: (g, x, y) => stand(g, 'scales', x, y),
    glass: (g, x, y) => hang(g, 'glass', x, y),
    glass2: (g, x, y) => hang(g, 'glass2', x, y),
    altar: (g, x, y) => {
      stand(g, 'altar', x, y);
      for (const s of [-20, 19]) box(g, x + s, y - 33 - (Math.sin(time() * 8 + s) > 0 ? 1 : 0), 1, 3, '#ffc04a');
    },
    organ: (g, x, y) => stand(g, 'organ', x, y),
    rope: (g, x, y) => {
      const s = T.rung ? Math.sin(time() * 5) * 2 : 0;
      for (let j = 0; j < 62; j++) box(g, x + (((j / 62) * s) | 0), y - 84 + j, 2, 1, j % 3 ? '#e6cfa4' : '#a88a5c');
      box(g, (x - 2 + s) | 0, y - 26, 6, 10, OUT);
      box(g, (x - 1 + s) | 0, y - 25, 4, 8, '#c9543c');
    },
    pew: (g, x, y) => stand(g, 'pew', x, y),
    aisle: 0,
    rug: 0,
    tools: (g, x, y) => hang(g, 'tools', x, y),
  });
};
