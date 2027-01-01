// Outback: the first of Mullock’s buildings, and their signs, windows and doors.
P.parts.artTown.townBuildings = (art) => {
  const { A, bale, boat, box, bucket, drift, faces, folk, goat, home, horse, lamb, lantern, mailbox, mound, mud, OUT, peg, pic, sand, stand, tone, tree } = art;

  // ---------- Mullock ----------
  const sign = (g, x, y, w, c = '#f4e6c6') => {
      box(g, x, y, w, 11, OUT);
      box(g, x + 1, y + 1, w - 2, 9, c);
    },
    win = (g, x, y, w = 14, h = 12) => {
      box(g, x, y, w, h, OUT);
      box(g, x + 1, y + 1, w - 2, h - 2, '#7fa8ad');
      box(g, x + 1, y + 1, ((w - 2) / 2) | 0, 3, '#b7dbd2');
      box(g, x + (w >> 1), y + 1, 1, h - 2, '#f4e6c6');
    },
    door = (g, x, y, c = '#6b4a3a', w = 14) => {
      box(g, x, y, w, 23, OUT);
      box(g, x + 1, y + 1, w - 2, 22, c);
      box(g, x + 3, y + 3, w - 6, 8, tone(c, 0.75));
      box(g, x + w - 4, y + 12, 2, 2, '#e2b85a');
    };

  // the buildings themselves: mullock-shops.js, mullock-bits.js, church-gems-petrol.js and dugout.js put them in here
  const town = {};

  return Object.assign(A, {
    folk,
    faces,
    lamb,
    goat,
    horse,
    mailbox,
    lantern,
    bucket,
    mound,
    sand,
    drift,
    bale,
    peg,
    mud,
    boat,
    stand,
    lemon: tree,
    homes: home,
    town,
    tone,
    sign,
    win,
    door,
    pic,
  });
};
