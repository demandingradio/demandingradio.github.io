// Outback: the ground’s colours, dot by dot: red earth and the other kinds the roads go through, water, and grass seen from above. The colours run from one to the next instead of stepping.
// The ground runs from one colour to the next instead of stepping. Grass and dust creep up over the foot of whatever stands on it. Every shadow is the shape of the thing that throws it, and they all fall
// the same way. Things are lit from wherever the sun is. And the light has a time of day in it, down to the lamps coming on.
{
  const { rgb, BAYER: B4 } = P;
  const fine = (R) => {
    const n = R.length - 1;
    return Array.from({ length: n * 4 + 1 }, (_, i) => {
      const t = i / 4,
        a = Math.min(n - 1, t | 0),
        f = t - a;
      return R[a].map((v, k) => Math.round(v + (R[a + 1][k] - v) * f));
    });
  };
  // red earth; then the four other kinds the road goes through: grass plain, stones, dunes, clay. White is what comes up out of an opal shaft
  const SOIL = [
    ['#7c2f1f', '#983b25', '#b34a2c', '#c65c36', '#d57145', '#e28a59', '#eda677', '#f6c79c'],
    ['#7d4a24', '#96602f', '#ad7638', '#c18a43', '#d29f54', '#e0b56c', '#ecca8a', '#f6dfac'],
    ['#5f2f2c', '#76403a', '#8d5046', '#a26153', '#b57464', '#c68a78', '#d8a591', '#e8c2b0'],
    ['#96391f', '#ad4726', '#c2562c', '#d36836', '#e17d45', '#ec955a', '#f4b07a', '#facb9e'],
    ['#8f5a42', '#a66e52', '#ba8465', '#cb9a7b', '#d9af92', '#e4c2a8', '#eed4be', '#f7e6d5'],
    ['#9a6450', '#b98468', '#cfa181', '#e0bc9b', '#ecd3b5', '#f5e4cb', '#fcf0dc', '#fffaf0'],
    // and three that only the long road and Longwater have: 6 pasture and lawn, 7 dark river dirt, 8 wheat stubble
    ['#3f5a2c', '#4d6a33', '#5d7c3b', '#6f8f45', '#85a452', '#9eb865', '#b9cb7e', '#d2dc9c'],
    ['#46342a', '#5a4435', '#6f5642', '#846a51', '#9a7f62', '#b09676', '#c5ad8d', '#d9c5a7'],
    ['#94692c', '#ad7f35', '#c39641', '#d5aa50', '#e3bd63', '#eecd7b', '#f6dc96', '#fce9b4'],
  ].map((r) => fine(r.map(rgb)));
  P.DITH = (x, y) => B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47;
  // v runs from 0, dark, to 7, pale. och is how much yellow's in it
  P.soil = (d, i, v, x, y, k = 0, och = 0) => {
    const q = v * 4 + P.DITH(x, y) * 1.7,
      C = SOIL[k][q < 0 ? 0 : q > 28 ? 28 : q | 0];
    d[i] = C[0] + (222 - C[0]) * och * 0.5;
    d[i + 1] = C[1] + (142 - C[1]) * och * 0.6;
    d[i + 2] = C[2] + (70 - C[2]) * och * 0.5;
    d[i + 3] = 255;
  };
  // water: muddy at the edge, then the sky in it. deep runs from 0 at the edge to 1
  const WET = fine(['#a8603f', '#b98a72', '#b9a99a', '#a9c0bf', '#86aab4', '#6893a6'].map(rgb));
  P.water = (d, i, deep, x, y) => {
    const q = deep * 20 + P.DITH(x, y) * 2.4 + (Math.sin(y * 0.9 + Math.sin(x * 0.07) * 2) > 0.7 ? 1.4 : 0),
      C = WET[q < 0 ? 0 : q > 20 ? 20 : q | 0];
    d[i] = C[0];
    d[i + 1] = C[1];
    d[i + 2] = C[2];
    d[i + 3] = 255;
  };
  // grass seen from above, over the dirt: how thick, and what green
  const GRN = fine(['#5a5f2c', '#6b7434', '#7f893e', '#97a04c', '#b3b463', '#ccc67c'].map(rgb));
  P.grass = (d, i, thick, m, x, y) => {
    if (thick < P.DITH(x, y) + 0.47) return;
    const q = m * 6.4 + P.DITH(x, y) * 2.6,
      C = GRN[q < 0 ? 0 : q > 20 ? 20 : q | 0];
    d[i] = C[0];
    d[i + 1] = C[1];
    d[i + 2] = C[2];
    d[i + 3] = 255;
  };
}
