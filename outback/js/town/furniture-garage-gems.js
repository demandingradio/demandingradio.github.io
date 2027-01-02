// Outback: furniture: the workbench, the hoist, the fridge, Lou’s cases, and what’s in the dugout.
P.parts.roomsDraw.furnitureGarageGems = (picture) => {
  const { A, box, F, hang, put, S, stand, time } = picture;

  Object.assign(F, {
    workb: (g, x, y) => stand(g, 'workb', x, y),
    hoist: (g, x, y) => {
      for (const s of [-37, 37]) stand(g, 'hoist', x + s, y);
      // the rail it lifts on
      stand(g, 'liftrail', x + 1, y - 14);
      put(g, A.uteSmall, x, y - 20 + Math.round(Math.sin(time() * 0.8) * 0.6));
    },
    tyres: (g, x, y) => stand(g, 'tyres', x, y),
    drum: (g, x, y) => stand(g, 'drum', x, y),
    boatp: (g, x, y) => hang(g, 'boatp', x, y),
    fridge: (g, x, y) => stand(g, 'fridge', x, y),
    cards: (g, x, y) => stand(g, 'cards', x, y),
    case: (g, x, y, n) => {
      stand(g, 'case', x, y, n);
      for (let i = 0; i < 6; i++) if (Math.sin(time() * 2 + i * 1.7 + n) > 0.75) box(g, x - 14 + i * 5, y - 25, 1, 1, '#fff');
      if (n < 1 ? (S.gems || 0) > 0 : 0) box(g, x - 3, y - 29, 5, 2, '#a8f0d8');
    },
    wheel: (g, x, y) => {
      stand(g, 'wheel', x, y);
      // the stone going round: the same picture a few times over, turned
      const a = Math.floor(time() * 16) % 8;
      stand(g, 'grind', x, y - 14, a);
    },
    rocks: (g, x, y) => stand(g, 'rocks', x, y),
    crates: (g, x, y) => stand(g, 'crates', x, y),
    cave: (g, x, y) => hang(g, 'cave', x, y),
    thermo: (g, x, y) => hang(g, 'thermo', x, y),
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
    lamp: (g, x, y) => hang(g, 'lamp', x, y),
  });
};
