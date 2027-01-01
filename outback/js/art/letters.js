// Outback: how a picture is made from letters: one letter, one dot of colour.
P.parts.art.letters = (art) => {
  const can = (w, h) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    return [c, g];
  };

  const rnd = P.dice(99);

  const draw = (rows, pal, flip) => {
    const w = Math.max(...rows.map((r) => r.length)),
      [c, g] = can(w, rows.length);
    rows.forEach((r, y) => {
      for (let x = 0; x < r.length; x++) {
        const q = pal[r[x]];
        if (q) {
          g.fillStyle = q;
          g.fillRect(flip ? w - 1 - x : x, y, 1, 1);
        }
      }
    });
    return c;
  };

  const R = (t) =>
    t
      .split('\n')
      .filter((l) => l.trim())
      .map((l) => l.trim());

  Object.assign(art, { can, rnd, draw, R });
};
