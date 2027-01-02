// Outback: the empty shell of each room: its walls, floor, rugs and skirting, all out of the shared kit (js/art/interior-kit.js) by the names in rooms-*.js.
P.parts.roomsDraw.walls = (picture) => {
  // which rug goes where: [main colour, second colour, pattern]
  const RUGS = [
    ['red', 'gold', { pattern: 'diamond' }],
    ['teal', 'cream', { pattern: 'stripe' }],
    ['plum', 'gold', { pattern: 'diamond' }],
  ];

  const shells = {},
    shell = (k, r) =>
      (shells[k] ||= picture.A.ROOM.shell({
        w: r.w,
        h: r.h,
        wall: r.wall,
        floor: r.floor,
        dais: r.dais,
        sprig: /cream|pink/.test(r.wall),
        rugs: r.items.flatMap(([q, a, b]) =>
          q === 'rug'
            ? [[a - 32, b - 12, 64, 24, ...RUGS[k.length % 3]]]
            : q === 'aisle'
              ? [[a - 9, 82, 18, r.h - 82, 'red', 'gold', { pattern: 'runner', fringe: 0 }]]
              : [],
        ),
        over: (s, M) => r.wall === 'dug' && picture.rock(s, r, M),
      }));

  // a piece of furniture from js/art/furniture.js, standing with its foot at x, y
  const stand = (g, k, x, y, n) => {
      const im = picture.A.furn(k, n);
      g.drawImage(im, Math.round(x - im.width / 2), Math.round(y - im.height + 1));
    },
    // something from js/art/wall-things.js, hung with the middle of its foot at x, y
    hang = (g, k, x, y, n) => {
      const im = picture.A.hang(k, n);
      g.drawImage(im, Math.round(x - im.mid), Math.round(y - im.foot));
    };

  Object.assign(picture, { shell, stand, hang });
};
