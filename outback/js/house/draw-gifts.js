// Outback: what your friends have given you, each in the place it would end up.
P.parts.townDraw.gifts = (picture) => {
  const { box, OUT } = picture;

  // what your friends have given you, each in the place it would end up
  const curtains = (g) => {
      box(g, 183, 9, 36, 3, OUT);
      box(g, 184, 10, 34, 1, '#b98a5c');
      for (const [x, s] of [
        [185, 1],
        [210, -1],
      ]) {
        box(g, x, 12, 7, 26, OUT);
        box(g, x + 1, 12, 5, 25, '#d9a05c');
        for (let y = 0; y < 25; y++) {
          box(g, x + (s > 0 ? 2 : 4), 12 + y, 1, 1, '#c08748');
          if (y % 6 === 2) box(g, x + 3, 12 + y, 1, 1, '#c9543c');
          if (y % 6 === 5) box(g, x + 1 + (y % 4), 12 + y, 1, 1, '#fff0c8');
        }
      }
    },
    GIVEN = {
      ferris: (g) => {
        box(g, 45, 9, 40, 1, '#5b3a30');
        for (let i = 0; i < 14; i++) {
          const x = (46 + (i % 7) * 5.5) | 0,
            y = i < 7 ? 10 : 18;
          if (i === 7) box(g, 45, 17, 40, 1, '#5b3a30');
          box(g, x, y, 5, 6, '#fffaf0');
          box(g, x + 1, y + 1 + (i % 2), 3, 2, ['#6cabd0', '#c9543c', '#8fae82', '#e2b85a', '#7a3f63'][i % 5]);
          box(g, x + 1 + (i % 3), y + 4, 1, 1, '#5b3a30');
        }
      },
      dot: (g) => {
        box(g, 48, 27, 7, 9, '#fff6e0');
        box(g, 51, 26, 1, 2, '#c9543c');
        for (let y = 30; y < 35; y += 2) box(g, 49, y, 4 + ((y >> 1) & 1), 1, '#8a6047');
      },
      ronnie: (g) => {
        for (let i = 0; i < 6; i++) {
          box(g, 72 + (i >> 1), 25 + i, 2, 1, '#8f939a');
          box(g, 80 - (i >> 1), 25 + i, 2, 1, '#74787f');
        }
        box(g, 74, 30, 7, 4, OUT);
        box(g, 75, 31, 5, 2, '#8a5b2a');
      },
      stav: (g) => {
        box(g, 221, 5, 28, 3, OUT);
        box(g, 222, 6, 26, 1, '#c79a63');
        box(g, 244, 3, 13, 7, OUT);
        box(g, 245, 4, 11, 5, '#3f7fae');
        box(g, 245, 4, 11, 1, '#6cabd0');
      },
      tess: (g) => {
        box(g, 221, 14, 19, 15, OUT);
        box(g, 222, 15, 17, 13, '#f4e6c6');
        box(g, 224, 17, 13, 9, '#c4633c');
        box(g, 224, 17, 6, 9, '#7f9a50');
        box(g, 229, 17, 2, 9, '#e0a070');
        box(g, 230, 20, 3, 2, '#a5503c');
        box(g, 234, 23, 1, 1, '#2f2a34');
      },
      gaz: (g) => {
        box(g, 243, 14, 14, 17, OUT);
        box(g, 244, 15, 12, 15, '#fbf4e2');
        for (const [x, y, w, h] of [
          [249, 17, 2, 2],
          [248, 19, 3, 3],
          [247, 22, 5, 5],
          [251, 21, 2, 1],
          [246, 27, 3, 1],
          [250, 27, 3, 1],
          [252, 25, 3, 1],
        ])
          box(g, x, y, w, h, '#8d8c93');
        box(g, 249, 16, 1, 1, '#8d8c93');
      },
      doug: (g) => {
        box(g, 149, 16, 9, 10, OUT);
        box(g, 150, 17, 7, 8, '#fff6e0');
        box(g, 151, 18, 3, 1, '#b4452f');
        for (const y of [20, 22]) box(g, 151, y, 5, 1, '#8a6047');
      },
      nance: (g) => {
        box(g, 162, 17, 5, 2, OUT);
        box(g, 161, 19, 7, 6, OUT);
        box(g, 162, 19, 5, 5, '#e2b85a');
        box(g, 162, 19, 2, 5, '#f7dc8c');
        box(g, 164, 24, 1, 2, '#8a5b2a');
      },
      lou: (g) => {
        box(g, 172, 21, 8, 5, OUT);
        box(g, 173, 20, 5, 1, OUT);
        box(g, 173, 21, 6, 4, '#b9b3c0');
        box(g, 174, 21, 2, 1, '#e6e2ea');
        box(g, 176, 23, 2, 1, '#8fb0c8');
      },
      kids: (g) => {
        box(g, 150, 38, 11, 4, OUT);
        box(g, 152, 39, 7, 2, '#c9543c');
        box(g, 154, 41, 3, 2, '#ffd77a');
      },
      clarrie: (g) => {
        box(g, 166, 39, 13, 3, OUT);
        box(g, 167, 40, 11, 1, '#f1e6cc');
        box(g, 169, 39, 1, 2, '#8a6047');
        box(g, 176, 40, 1, 1, '#8a6047');
      },
    };

  Object.assign(picture, { curtains, GIVEN });
};
