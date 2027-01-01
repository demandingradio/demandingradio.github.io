// Outback: the little pictures of the seasons and the weather.
P.parts.hud.hudWeather = (topbar) => {
  const { A } = topbar;

  const { clamp } = P;

  const { pic, box, OUT } = A,
    H = {};

  const three = [
    '###,#.#,#.#,#.#,###',
    '.#.,##.,.#.,.#.,###',
    '##.,..#,.#.,#..,###',
    '##.,..#,.#.,..#,##.',
    '#.#,#.#,###,..#,..#',
    '###,#..,##.,..#,##.',
    '.##,#..,###,#.#,###',
    '###,..#,.#.,.#.,.#.',
    '###,#.#,###,#.#,###',
    '###,#.#,###,..#,##.',
  ].map((s) => s.split(','));

  const tiny = (H.tiny = (g, n, x, y, c, edge) => {
    let q = x;
    for (const ch of String(n)) {
      const r = three[+ch];
      for (const [o, col] of edge
        ? [
            [1, edge],
            [0, c],
          ]
        : [[0, c]])
        r.forEach((l, j) => {
          for (let i = 0; i < 3; i++)
            if (l[i] === '#') {
              if (o) box(g, q + i - 1, y + j - 1, 3, 3, col);
              else box(g, q + i, y + j, 1, 1, col);
            }
        });
      q += 4;
    }
    return q;
  });

  // ---------- the weather, in a square ----------
  const sun = (b, x = 7, y = 7) => {
      b(x - 3, y - 3, 7, 7, '#d98a2c');
      b(x - 2, y - 3, 5, 7, '#ffd35c');
      b(x - 3, y - 2, 7, 5, '#ffd35c');
      b(x - 2, y - 2, 3, 2, '#fff3b0');
      for (const [i, j] of [
        [0, -6],
        [0, 5],
        [-6, 0],
        [5, 0],
      ])
        b(x + i, y + j, i ? 2 : 1, j ? 2 : 1, '#f0a83c');
      for (const [i, j] of [
        [-4, -4],
        [4, -4],
        [-4, 4],
        [4, 4],
      ])
        b(x + i, y + j, 1, 1, '#f0a83c');
    },
    cloud = (b, y = 5, c = '#f4f4f0', d = '#a9b7c4') => {
      b(3, y, 9, 5, OUT);
      b(1, y + 2, 13, 4, OUT);
      b(5, y - 1, 5, 2, OUT);
      b(4, y + 1, 7, 3, c);
      b(2, y + 3, 11, 2, c);
      b(5, y, 4, 1, c);
      b(2, y + 4, 11, 1, d);
    };

  const W = (H.weather = {
    clear: pic(15, 15, (g, b) => sun(b)),
    cloud: pic(15, 15, (g, b) => {
      sun(b, 9, 5);
      cloud(b, 7);
    }),
    rain: pic(15, 15, (g, b) => {
      cloud(b, 2, '#c9d3dc', '#8794a4');
      for (const [x, y] of [
        [3, 10],
        [7, 9],
        [11, 10],
        [5, 12],
        [9, 12],
      ])
        b(x, y, 1, 3, '#4f9ad0');
    }),
    storm: pic(15, 15, (g, b) => {
      cloud(b, 1, '#8d93a8', '#5b6076');
      b(8, 7, 3, 3, '#ffe04a');
      b(6, 9, 3, 2, '#ffe04a');
      b(7, 10, 2, 2, '#ffe04a');
      b(5, 12, 2, 2, '#ffe04a');
      b(2, 10, 1, 3, '#4f9ad0');
      b(12, 10, 1, 3, '#4f9ad0');
    }),
    dust: pic(15, 15, (g, b) => {
      for (const [x, y, w] of [
        [2, 3, 9],
        [4, 5, 9],
        [1, 7, 11],
        [3, 9, 10],
        [2, 11, 7],
      ]) {
        b(x, y, w, 2, '#d08a50');
        b(x, y, w, 1, '#f0b880');
      }
    }),
    mist: pic(15, 15, (g, b) => {
      for (const [x, y, w] of [
        [2, 3, 9],
        [4, 6, 9],
        [1, 9, 11],
        [4, 12, 8],
      ]) {
        b(x, y, w, 2, '#a9bcc8');
        b(x, y, w, 1, '#f0f6f8');
      }
    }),
    moon: pic(15, 15, (g, b) => {
      for (let j = -6; j <= 6; j++)
        for (let i = -6; i <= 6; i++) {
          const d = i * i + j * j;
          if (d < 40 && (i + 4) ** 2 + (j + 2) ** 2 > 30) b(7 + i, 7 + j, 1, 1, d > 30 ? '#8d86a8' : '#5b5f9a');
        }
      b(3, 4, 1, 1, '#b48a3c');
      b(1, 9, 1, 1, '#b48a3c');
      b(5, 8, 1, 1, '#b48a3c');
    }),
    frost: pic(15, 15, (g, b) => {
      b(7, 1, 1, 13, '#6cabd0');
      b(1, 7, 13, 1, '#6cabd0');
      for (let i = -4; i <= 4; i++) {
        b(7 + i, 7 + i, 1, 1, '#8fc8e8');
        b(7 + i, 7 - i, 1, 1, '#8fc8e8');
      }
      b(6, 6, 3, 3, '#e4f4ff');
      for (const [x, y] of [
        [5, 2],
        [9, 2],
        [5, 12],
        [9, 12],
        [2, 5],
        [2, 9],
        [12, 5],
        [12, 9],
      ])
        b(x, y, 1, 1, '#6cabd0');
    }),
    heat: pic(15, 15, (g, b) => {
      sun(b, 7, 5);
      for (const x of [2, 7, 12]) {
        b(x, 11, 1, 1, '#d9543a');
        b(x - 1, 12, 1, 1, '#d9543a');
        b(x, 13, 1, 1, '#d9543a');
      }
    }),
  });

  Object.assign(topbar, { clamp, pic, box, OUT, H, tiny, W });
};
