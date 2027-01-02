// Outback: what your friends have given you, each in the place it would end up. The pictures: KEPT in js/art/wall-things.js.
P.parts.townDraw.gifts = (picture) => {
  const { A, box } = picture;

  const WHERE = {
      ferris: [43, 8],
      dot: [47, 25],
      ronnie: [69, 24],
      stav: [220, 1],
      tess: [221, 13],
      gaz: [243, 13],
      doug: [148, 14],
      nance: [160, 16],
      lou: [171, 20],
      kids: [149, 37],
      clarrie: [165, 37],
    },
    GIVEN = Object.fromEntries(
      Object.entries(WHERE).map(([id, [x, y]]) => [
        id,
        (g) => {
          if (id === 'ferris') for (const j of [9, 18]) box(g, 42, j, 44, 1, '#4a2a24');
          g.drawImage(A.hang('gift', id), x, y);
        },
      ]),
    );

  Object.assign(picture, { GIVEN });
};
