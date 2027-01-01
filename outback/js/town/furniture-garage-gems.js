// Outback: furniture: the workbench, the hoist, the fridge, Lou’s cases, and what’s in the dugout.
P.parts.roomsDraw.furnitureGarageGems = (picture) => {
  const { A, box, bx, F, goods, OUT, put, S, stand, time } = picture;

  Object.assign(F, {
    workb: (g, x, y) => stand(g, 'workb', x, y),
    hoist: (g, x, y) => {
      for (const s of [-37, 37]) stand(g, 'hoist', x + s, y);
      // the rail it lifts on: its top, and its edge
      box(g, x - 36, y - 21, 74, 6, OUT);
      box(g, x - 35, y - 20, 72, 2, '#f3cf6a');
      box(g, x - 35, y - 18, 72, 2, '#a5742a');
      put(g, A.uteSmall, x, y - 20 + Math.round(Math.sin(time() * 0.8) * 0.6));
      box(g, x - 26, y - 2, 52, 2, 'rgba(40,14,16,.3)');
    },
    tyres: (g, x, y) => stand(g, 'tyres', x, y),
    drum: (g, x, y) => stand(g, 'drum', x, y),
    boatp: (g, x, y) => {
      bx(g, x - 17, y - 26, 34, 24, '#4f86b0');
      for (let i = 0; i < 9; i++) box(g, x - 12 + i, y - 11 + ((i / 3) | 0), 24 - i * 2, 1, '#e6f0f4');
      box(g, x, y - 22, 1, 11, '#e6f0f4');
      for (let i = 0; i < 7; i++) box(g, x + 1, y - 21 + i, i, 1, '#e6f0f4');
    },
    fridge: (g, x, y) => stand(g, 'fridge', x, y),
    cards: (g, x, y) => stand(g, 'cards', x, y),
    case: (g, x, y, n) => {
      stand(g, 'case', x, y, n);
      for (let i = 0; i < 6; i++) if (Math.sin(time() * 2 + i * 1.7 + n) > 0.75) box(g, x - 14 + i * 5, y - 25, 1, 1, '#fff');
      if (n < 1 ? (S.gems || 0) > 0 : 0) box(g, x - 3, y - 29, 5, 2, '#a8f0d8');
    },
    wheel: (g, x, y) => {
      stand(g, 'wheel', x, y);
      const a = time() * 4;
      for (let j = -8; j <= 8; j++) {
        const w = Math.sqrt(72 - j * j) | 0;
        box(g, x - w - 1, y - 24 + j, w * 2 + 2, 1, OUT);
        if (Math.abs(j) < 8) for (let i = -w; i < w; i++) box(g, x + i, y - 24 + j, 1, 1, i + j < -6 ? '#e6dfd2' : i + j < 5 ? '#b9b0a4' : '#857b74');
      }
      box(g, x - 1, y - 25, 3, 3, OUT);
      for (let i = 0; i < 3; i++) box(g, (x + Math.cos(a + i * 2.1) * 5) | 0, (y - 24 + Math.sin(a + i * 2.1) * 5) | 0, 2, 2, '#fffaf0');
    },
    rocks: (g, x, y) => stand(g, 'rocks', x, y),
    crates: (g, x, y) => stand(g, 'crates', x, y),
    cave: (g, x, y) => {
      for (let j = 0; j < 13; j++) {
        const w = 20 - (j < 4 ? (4 - j) * 2 : 0);
        box(g, x - w - 1, y - 14 + j, w * 2 + 2, 1, '#94704e');
        box(g, x - w, y - 14 + j, w * 2, 1, j < 3 ? '#6b4a38' : '#a5805a');
      }
      goods(g, x - 17, y - 1, 34, 77, 9);
      box(g, x - 20, y - 1, 40, 2, '#fbeccb');
    },
    thermo: (g, x, y) => {
      bx(g, x - 5, y - 18, 11, 24, '#fff6e0');
      box(g, x, y - 14, 1, 12, '#b9bdc0');
      box(g, x, y - 8, 1, 7, '#c9372c');
      box(g, x - 1, y - 2, 3, 3, '#c9372c');
      for (let i = 0; i < 4; i++) box(g, x + 2, y - 13 + i * 3, 2, 1, '#8a6047');
    },
    kettle: (g, x, y) => {
      stand(g, 'kettle', x, y);
      box(g, x - 5, y - 9, 11, 4, Math.sin(time() * 9) > 0 ? '#ff9a4c' : '#f7843c');
      box(g, x - 3, y - 7, 7, 2, '#ffd77a');
      for (let i = 0; i < 3; i++) {
        const q = (time() * 0.5 + i / 3) % 1;
        g.globalAlpha = 0.5 * (1 - q);
        box(g, (x + 9 + Math.sin(q * 6 + i) * 3) | 0, (y - 31 - q * 16) | 0, 3, 3, '#fff6e0');
        g.globalAlpha = 1;
      }
    },
    lamp: (g, x, y) => {
      box(g, x, y - 20, 1, 22, OUT);
      box(g, x - 6, y + 1, 13, 5, OUT);
      box(g, x - 5, y + 2, 11, 3, '#4f7c6a');
      box(g, x - 3, y + 6, 7, 2, '#ffe9a0');
    },
  });
};
