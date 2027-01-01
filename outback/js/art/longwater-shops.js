// Outback: Longwater’s row of shops, all made from the one recipe: the roof behind, the front with a name along the top, the awning, the window and what’s in it.
P.parts.artCountry.longwaterShops = (art) => {
  const {
    OUT,
    INK,
    REDS,
    DEEP,
    STONE,
    SAND,
    ROSE,
    PALE,
    GLASS,
    TILE,
    SLATE,
    GRN,
    tone,
    front,
    box,
    block,
    wall,
    base,
    quoins,
    ledge,
    pane,
    panel,
    show,
    awning,
    crown,
    round,
    name,
  } = art;

  // [wall, the shopfront’s paint, its awning’s two stripes, its roof, which is slate or tile if there’s a 1]
  const LOOKS = [
    [REDS, '#2f5f52', ['#3f7a68', '#fff6e0'], INK.gal],
    [STONE, '#7a3a34', ['#b5483a', '#fff6e0'], TILE, 1],
    [ROSE, '#2f5575', ['#3f77a0', '#fff6e0'], SLATE, 1],
    [SAND, '#5c4030', ['#d98a34', '#fff6e0'], GRN],
    [DEEP, '#4a4460', ['#7a6aa0', '#f6ead8'], INK.red],
  ];

  // what’s in the window of each kind of shop: (g, x, y of the sill, w)
  const row = (g, x, y, w, gap, f) => {
      for (let i = 0; i * gap < w - gap + 2; i++) f(Math.round(x + 2 + i * gap), y, i);
    },
    STUFF = {
      tyres: (g, x, y, w) => row(g, x, y, w, 12, (a) => (round(g, a + 5, y - 6, 5, '#4a4350'), round(g, a + 5, y - 6, 2, '#a9a2a8'))),
      bread: (g, x, y, w) =>
        row(g, x, y, w, 8, (a, _, i) => {
          box(g, a, y - 5, 7, 4, '#8a5a34');
          box(g, a + 1, y - 6, 5, 3, i % 2 ? '#e0a860' : '#f0c888');
          box(g, a, y - 13, 7, 3, '#d9984e');
        }),
      fish: (g, x, y, w) =>
        row(g, x, y, w, 13, (a, _, i) => {
          box(g, a + 2, y - 6 - (i % 2) * 5, 7, 4, '#dfe9e6');
          box(g, a, y - 7 - (i % 2) * 5, 2, 6, '#a9c4c6');
          box(g, a + 7, y - 5 - (i % 2) * 5, 1, 1, OUT);
        }),
      bottles: (g, x, y, w) =>
        row(g, x, y, w, 9, (a, _, i) => {
          const c = ['#c9432c', '#3f8a5a', '#3f6fae'][i % 3];
          box(g, a + 1, y - 9, 6, 9, c);
          box(g, a + 3, y - 13, 2, 4, tone(c, 1.3));
          box(g, a + 2, y - 8, 1, 6, '#fff6e0');
        }),
      wash: (g, x, y, w) => row(g, x, y, w, 14, (a) => (box(g, a, y - 14, 12, 14, '#f2ead6'), round(g, a + 6, y - 6, 4, '#7fb0c8'))),
      cones: (g, x, y, w) =>
        row(g, x, y, w, 9, (a, _, i) => {
          for (let k = 0; k < 6; k++) box(g, a + 1 + (k >> 1), y - 6 + k, 6 - (k >> 1) * 2, 1, '#d9a05c');
          round(g, a + 4, y - 8, 3, ['#f6b8c4', '#fff6e0', '#a9d8b0', '#8a5a40'][i % 4]);
        }),
      pig: (g, x, y, w) => {
        for (let k = 0; k < w - 4; k += 7) box(g, x + 2 + k, y - 15, 3, 6, k % 2 ? '#c9543c' : '#e08a6a');
        box(g, x + 6, y - 7, 11, 6, '#f0a8a8');
        box(g, x + 16, y - 8, 4, 5, '#f6bcbc');
        box(g, x + 7, y - 2, 2, 2, '#c98080');
        box(g, x + 14, y - 2, 2, 2, '#c98080');
      },
      papers: (g, x, y, w) =>
        row(g, x, y, w, 9, (a, _, i) => {
          box(g, a, y - 12 + (i % 2) * 2, 7, 10, '#fff6e0');
          box(g, a + 1, y - 11 + (i % 2) * 2, 5, 2, OUT);
          for (let k = 0; k < 3; k++) box(g, a + 1, y - 7 + k * 2 + (i % 2) * 2, 5, 1, '#b3a894');
        }),
      cloth: (g, x, y, w) =>
        row(g, x, y, w, 6, (a, _, i) => {
          const c = ['#c9543c', '#e2b85a', '#3f7fae', '#5c8a50', '#a583c2', '#f2ead6'][i % 6];
          box(g, a, y - 15, 5, 15, c);
          box(g, a, y - 15, 1, 15, tone(c, 1.25));
        }),
      cakes: (g, x, y, w) =>
        row(g, x, y, w, 12, (a, _, i) => {
          box(g, a, y - 2, 10, 1, '#fff6e0');
          box(g, a + 1, y - 7, 8, 5, ['#f6b8c4', '#fff0c8', '#8a5a40'][i % 3]);
          box(g, a + 1, y - 5, 8, 1, '#fff6e0');
          box(g, a + 4, y - 9, 2, 2, '#c9432c');
        }),
      books: (g, x, y, w) =>
        row(g, x, y, w, 3, (a, _, i) => {
          for (const q of [0, 8])
            box(
              g,
              a,
              y - 6 - q + ((i * 7 + q) % 3),
              2,
              6 - ((i * 7 + q) % 3),
              ['#c9543c', '#3f5f8f', '#e2b85a', '#4f7c6a', '#7a3f63', '#f2ead6'][(i * 5 + q) % 6],
            );
        }),
      shoes: (g, x, y, w) =>
        row(g, x, y, w, 9, (a, _, i) => {
          for (const q of [0, 8]) {
            box(g, a, y - 6 - q, 3, 5, i % 2 ? '#6b4030' : '#3a2f38');
            box(g, a, y - 3 - q, 7, 2, i % 2 ? '#8a5640' : '#54464e');
          }
        }),
      radio: (g, x, y, w) =>
        row(g, x, y, w, 15, (a, _, i) => {
          if (i % 2) return (round(g, a + 6, y - 7, 6, '#3a2f38'), round(g, a + 6, y - 7, 2, '#e2b85a'));
          box(g, a, y - 10, 13, 9, '#8a5640');
          box(g, a + 1, y - 9, 6, 7, '#e2c890');
          box(g, a + 9, y - 8, 2, 2, '#fff6e0');
        }),
      chairs: (g, x, y, w) =>
        row(g, x, y, w, 20, (a, _, i) => {
          const c = ['#c9543c', '#4f7c6a', '#3f5f8f'][i % 3];
          box(g, a + 1, y - 14, 13, 8, c);
          box(g, a, y - 8, 15, 5, tone(c, 1.2));
          box(g, a + 1, y - 3, 2, 3, '#5d4336');
          box(g, a + 12, y - 3, 2, 3, '#5d4336');
        }),
      toys: (g, x, y, w) =>
        row(g, x, y, w, 12, (a, _, i) => {
          if (i % 3 === 0)
            return (
              box(g, a, y - 6, 10, 4, '#c9543c'),
              box(g, a + 6, y - 10, 4, 4, '#3f7fae'),
              box(g, a + 1, y - 2, 2, 2, OUT),
              box(g, a + 7, y - 2, 2, 2, OUT)
            );
          if (i % 3 === 1) return round(g, a + 4, y - 5, 4, '#e2b85a');
          box(g, a + 1, y - 9, 6, 8, '#a8704e');
          box(g, a, y - 12, 3, 3, '#a8704e');
          box(g, a + 5, y - 12, 3, 3, '#a8704e');
        }),
      bikes: (g, x, y, w) =>
        row(g, x, y, w, 24, (a, _, i) => {
          round(g, a + 4, y - 5, 4, GLASS);
          round(g, a + 16, y - 5, 4, GLASS);
          box(g, a + 4, y - 10, 11, 1, ['#c9543c', '#e2b85a'][i % 2]);
          box(g, a + 14, y - 12, 1, 7, OUT);
          box(g, a + 3, y - 12, 4, 1, OUT);
        }),
      barber: (g, x, y, w) => {
        box(g, x + 3, y - 12, w - 6, 9, '#dcefec');
        box(g, x + (w >> 1) - 3, y - 7, 7, 6, '#c9543c');
        for (let i = 0; i < 12; i++) box(g, x + w - 5, y - 14 + i, 3, 1, i % 4 < 2 ? '#c9432c' : '#fff6e0');
      },
      saddles: (g, x, y, w) =>
        row(g, x, y, w, 15, (a) => {
          box(g, a, y - 11, 12, 4, '#8a5640');
          box(g, a + 2, y - 8, 7, 6, '#a86a4c');
          box(g, a + 9, y - 13, 3, 3, '#6b4030');
        }),
      wool: (g, x, y, w) =>
        row(g, x, y, w, 9, (a, _, i) => {
          for (const q of [0, 8]) round(g, a + 3, y - 4 - q, 3, ['#f6b8c4', '#fff6e0', '#7fb0c8', '#e2b85a', '#a583c2'][(i * 3 + q) % 5]);
        }),
      paint: (g, x, y, w) =>
        row(g, x, y, w, 9, (a, _, i) => {
          for (const q of [0, 8]) {
            box(g, a, y - 7 - q, 7, 7, '#b9c0c0');
            box(g, a, y - 5 - q, 7, 3, ['#c9543c', '#fff6e0', '#3f7fae', '#e2b85a', '#5c8a50'][(i * 2 + q) % 5]);
          }
        }),
      hats: (g, x, y, w) =>
        row(g, x, y, w, 13, (a, _, i) => {
          const c = ['#d8c9a4', '#6d5646', '#a5795a'][i % 3];
          box(g, a, y - 4, 11, 2, c);
          box(g, a + 3, y - 8, 5, 4, c);
          box(g, a + 3, y - 5, 5, 1, OUT);
        }),
      pumps: (g, x, y, w) =>
        row(g, x, y, w, 16, (a, _, i) => {
          box(g, a, y - 6, 13, 5, i % 2 ? '#3f7fae' : '#4f8a6a');
          round(g, a + 5, y - 8, 4, '#b9c0c0');
        }),
    };

  // one shop, or a shop with somebody living over it. The lettering’s put on later (see js/longwater/draw-things.js)
  const shop = (w, look, stuff, two) => {
    const [C, paint, stripes, roof, slate] = LOOKS[look],
      up = two ? 38 : 0,
      H = 84 + up,
      R = two ? 32 : 28;
    return front(w, H, R, 40, (s) => {
      const Y = 30 + up;
      s.roof(2, 24, w - 4, 24 + R - 3 - (w % 3) * 2, { ink: roof, hl: 12, hr: 12, rust: slate ? 'slate' : 0.05, trim: PALE });
      if (w % 2 || two) s.chimney(look % 2 ? 9 : w - 19, 4, 9, 14, look === 4 ? STONE : INK.brick);
      wall(s, 0, 16, w, H - 16, C);
      quoins(s, 0, 20, w, H - 20, C === STONE ? INK.white : PALE);
      crown(s, 0, 16, w, (w * 7 + look) % 4, C);
      ledge(s, 0, 28, w, 3);
      if (two) {
        const n = Math.max(2, Math.floor((w - 16) / 24)),
          gap = (w - 16) / n;
        for (let i = 0; i < n; i++) pane(s, Math.round(8 + gap * (i + 0.5) - 5), 42, 10, 16, (w + look) % 3 === 0 ? 1 : 0);
      }
      // the shopfront: painted timber, two windows, a door set in between
      const y = Y + 16,
        dw = 15,
        side = (w - 12 - dw - 4) >> 1,
        dx = 7 + side + 2;
      block(s, 4, Y + 3, w - 8, H - Y - 9, paint, 0.5);
      for (const x of [7, w - 7 - side]) {
        show(s, x, y, side, H - y - 13, (a, b, q) => STUFF[stuff](s, a, b + 1, q));
        block(s, x + 1, H - 11, side - 2, 4, paint, 0.42);
      }
      base(s, 1, H, w - 2);
      for (let j = y; j < H; j++) for (let i = -1; i < dw + 1; i++) s.lit(dx + i, j, INK.dark, 0.1, 0);
      panel(s, dx + 1, y, dw - 2, H - y - 2, tone(paint, 1.35));
      for (const j of [2, 1]) for (let i = 0; i < dw; i++) s.lit(dx + i, H - j, STONE, j === 2 ? 0.96 : 0.4, 0);
      awning(s, 0, Y, w, 17, stripes);
      name(s, w >> 1, two ? 21 : 18, look);
    });
  };

  Object.assign(art, { shop });
};
