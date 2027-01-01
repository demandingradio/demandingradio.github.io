// Outback: lamp posts and moths, names on the buildings, and drawing somebody (drawP). The rooms’ and the opal field’s drawing are started here.
P.parts.townDraw.peopleSigns = (picture) => {
  const { A, box, can, hash, LK, put, S, T, ui } = picture;

  const POLES = T.PROPS.filter(([k]) => k === 'pole').flatMap(([, x, y]) => [
      [x - 2, y - 52, 26, 0.7, '255,214,140'],
      [x - 2, y - 2, 76, 0.62],
    ]),
    MOTHS = T.PROPS.filter(([k]) => k === 'pole').map(([, x, y]) => [x - 2, y - 52]),
    pen = LK.pen(),
    SH = LK.sheet();

  picture.warmed = 0;

  P.fieldDraw(S, T, A, ui, LK);

  MOTHS.push(...T.field.moths);

  // washing on the line, a fence out the front, a chook who has got out
  const town2 = P.townDraw(S, T, A, ui, { put, box, hash, clock: () => picture.time });

  const signs = {};

  const signed = (L) => {
    if (signs[L.k]) return signs[L.k];
    const im = A.town[L.k],
      [c, g] = can(im.width, im.height);
    g.drawImage(im, 0, 0);
    c.deep = im.deep;
    if (!im.sign) return (signs[L.k] = c);
    const s = L.k === 'school' ? 'School' : L.sign,
      w = ui.wide(s) + 10,
      y = im.sign[1],
      x = Math.round(im.sign[0] - w / 2);
    // the board stands out from the wall, so it’s got a shadow
    g.fillStyle = 'rgba(52,24,34,0.34)';
    g.fillRect(x + 2, y + 3, w, 12);
    A.sign(g, x, y, w, L.k === 'pub' ? '#f4e6c6' : '#fff6e0');
    ui.ink(g, s, x + 5, y + 2, '#6b2f2a', { x, y, w, h: 11 });
    return (signs[L.k] = c);
  };

  const floorIm = A.pic(170, 76, (g) => {
    box(g, 0, 0, 170, 76, '#6b432c');
    for (let y = 1; y < 75; y += 5) {
      box(g, 1, y, 168, 4, y % 2 ? '#c09a70' : '#b38c62');
      for (let x = (y * 13) % 40; x < 168; x += 40) box(g, x + 1, y, 1, 4, '#8f6a48');
    }
  });

  const drawP = (g, id, x, y, f, st) => {
    if (id === 'kids') {
      put(g, A.folk.posy[f][st], x - 8, y);
      put(g, A.folk.kit[f][st], x + 7, y + 2);
      if ((S.chats.kids || 0) < 6) put(g, A.lamb[0][0], x + 22, y + 5);
    } else put(g, A.folk[id][f][st], x, y);
    if (id === 'ronnie') put(g, A.folk.tiny[2][1], x - 20, y - 1);
  };

  Object.assign(picture, { POLES, MOTHS, pen, SH, town2, signed, floorIm, drawP });
};
