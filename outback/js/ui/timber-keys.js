// Outback: the wooden frame round every box, and keys as they look on a keyboard.
P.parts.ui.timberKeys = (paper) => {
  const { EDGE, ink, INK, PAPER, wide } = paper;

  // ---------- timber: every box on the screen is set in the same frame, lit from the top left ----------
  const bx = (g, x, y, w, h, c) => {
      g.fillStyle = c;
      g.fillRect(x, y, w, h);
    },
    frame = (g, x, y, w, h, t = 3) => {
      bx(g, x + 1, y, w - 2, h, EDGE);
      bx(g, x, y + 1, w, h - 2, EDGE);
      bx(g, x + 1, y + 1, w - 2, h - 2, '#c9783f');
      bx(g, x + 1, y + 1, w - 2, 1, '#f4b56a');
      bx(g, x + 1, y + 1, 1, h - 2, '#f4b56a');
      bx(g, x + 1, y + h - 2, w - 2, 1, '#8a4726');
      bx(g, x + w - 2, y + 1, 1, h - 2, '#8a4726');
      if (t > 2) {
        for (let i = x + 6; i < x + w - 8; i += 13) {
          bx(g, i, y + 2, 5, 1, '#b3632f');
          bx(g, i + 4, y + h - 3, 5, 1, '#b3632f');
        }
      }
      bx(g, x + t, y + t, w - t * 2, h - t * 2, '#7a3d22');
    },
    inlay = (g, x, y, w, h) => {
      bx(g, x, y, w, h, PAPER);
      bx(g, x, y, w, 1, '#e3c48f');
      bx(g, x, y, 1, h, '#e3c48f');
      bx(g, x, y + h - 1, w, 1, '#fff6dc');
    },
    studs = (g, x, y, w, h) => {
      for (const [a, b] of [
        [x + 1, y + 1],
        [x + w - 5, y + 1],
        [x + 1, y + h - 5],
        [x + w - 5, y + h - 5],
      ]) {
        bx(g, a, b, 4, 4, '#7a3d22');
        bx(g, a, b, 3, 3, '#ffd98a');
        bx(g, a + 1, b + 1, 2, 2, '#d9973f');
      }
    };

  // ---------- keys, drawn as they look on a keyboard ----------
  const MB = /^[LR]MB$/,
    keyW = (k) => (MB.test(k) ? 12 : wide(k) + 8);

  const mouse = (g, k, x, y) => {
    const L = k === 'LMB';
    g.fillStyle = '#5b3a30';
    g.fillRect(x + 2, y - 1, 8, 16);
    g.fillRect(x + 1, y, 10, 14);
    g.fillRect(x, y + 2, 12, 10);
    g.fillStyle = '#fff6e0';
    g.fillRect(x + 2, y, 8, 14);
    g.fillRect(x + 1, y + 2, 10, 10);
    g.fillStyle = '#d9c09c';
    g.fillRect(x + 2, y + 12, 8, 2);
    g.fillStyle = '#e0432a';
    if (L) {
      g.fillRect(x + 2, y, 4, 7);
      g.fillRect(x + 1, y + 2, 1, 5);
    } else {
      g.fillRect(x + 6, y, 4, 7);
      g.fillRect(x + 10, y + 2, 1, 5);
    }
    g.fillStyle = '#ff9a7c';
    g.fillRect(L ? x + 2 : x + 7, y + 1, 1, 4);
    g.fillStyle = '#5b3a30';
    g.fillRect(x + 1, y + 7, 10, 1);
    g.fillRect(x + (L ? 6 : 5), y, 1, 7);
    return x + 12;
  };

  const key = (g, k, x, y, box) => {
    if (MB.test(k)) return mouse(g, k, x, y);
    const w = keyW(k);
    g.fillStyle = '#5b3a30';
    g.fillRect(x + 1, y, w - 2, 14);
    g.fillRect(x, y + 1, w, 12);
    g.fillStyle = '#c9a987';
    g.fillRect(x + 1, y + 1, w - 2, 11);
    g.fillStyle = '#fff6e0';
    g.fillRect(x + 1, y + 1, w - 2, 9);
    ink(g, k, x + 4, y + 2, INK, box);
    return x + w;
  };

  Object.assign(paper, { bx, frame, inlay, studs, keyW, key });
};
