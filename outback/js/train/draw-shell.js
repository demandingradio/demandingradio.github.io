// Outback: the empty shell of each car: carpet, panelling, windows cut right through (what’s outside is drawn behind them), and the ways through at the ends.
P.parts.trainDraw.shell = (picture) => {
  const { A, T } = picture,
    { hash, DITH, rgb } = P,
    { M, GATE } = P.trainRoom,
    C = A.TRAIN,
    INK = A.INK;

  // carpets and floors, dark to light, and how each is laid
  const FLOOR = {
      2: ['plate', '#5a5c64', '#6a6c74', '#7c7e86'],
      3: ['tile', '#a89878', '#bcac8a', '#cebf9c'],
      9: ['rug', '#7a2a2c', '#8c3432', '#c49a4a'],
      10: ['bone', '#6a4030', '#80503a', '#946248'],
      11: ['rug', '#3c5040', '#48604c', '#b89c58'],
      13: ['rug', '#34504c', '#40605a', '#b89c58'],
      14: ['board', '#a87c54', '#bc9064', '#cca478'],
      15: ['tile', '#a4c0b8', '#bcd4cc', '#d2e4dc'],
      16: ['rug', '#a8806c', '#b8907a', '#e0c49c'],
      18.5: ['rug', '#343c5c', '#404a6e', '#8c86a0'],
      19: ['rug', '#2f3e64', '#3b4c76', '#b89c58'],
    },
    PLUM = ['rug', '#5c3850', '#6c445e', '#a8806c'],
    floorOf = (k) => FLOOR[k > 15 && k < 18.5 ? 16 : k] || PLUM,
    // walls: the top half, and the panels under it
    TOP = { 2: '#a4a49c', 3: '#e4d4ae', 14: '#d8d0b8', 15: '#dce8e0' },
    LOW = { 2: INK.gal, 3: INK.green, 15: C.CEDAR };

  // windows: [middle, width]. One to each stretch between the walls that come up to that side, wherever nothing tall is in the way
  const windows = (r) => {
    if (r.wins) return r.wins;
    const cuts = [0, ...r.walls.filter((o) => !o.along && o.y0 < M.wall + 8).map((o) => (o.x0 + o.x1) / 2), M.w].sort((a, b) => a - b),
      tall = r.things.filter((o) => o.y0 < M.wall + 9 && /^(backBar|books|luggage|coldStore|locker|wardrobe|screen|shower|cabinet|clock|tank)$/.test(o.k)),
      L = [];
    for (let i = 1; i < cuts.length; i++) {
      const a = cuts[i - 1] + 5,
        w = cuts[i] - cuts[i - 1] - 10;
      if (w < 38 || (cuts[i] < 50 && r.car !== 19)) continue;
      const big = r.car === 19,
        n = Math.max(1, Math.floor(w / (big ? 46 : 68))),
        q = big ? w / n - 5 : Math.min(42, w / n - 12);
      for (let j = 0; j < n; j++) {
        const x = Math.round(a + ((j + 0.5) * w) / n);
        if (Math.abs(x - r.door) < q / 2 + 14) continue;
        if (!tall.some((o) => o.x1 > x - q / 2 - 2 && o.x0 < x + q / 2 + 2)) L.push([x, Math.round(q / 2) * 2]);
      }
    }
    // in the cinema the curtains are drawn
    const P0 = r.things.filter((o) => o.k === 'picture').map((o) => o.x);
    r.shut = P0.length ? [Math.min(...P0) - 30, Math.max(...P0) + 70] : null;
    return (r.wins = L);
  };

  const shells = {},
    shell = (r) => {
      if (shells[r.car]) return shells[r.car];
      const [c, g] = A.can(M.w, M.h),
        im = g.createImageData(M.w, M.h),
        d = im.data,
        dot = (x, y, q, k = 1) => {
          if (x < 0 || y < 0 || x >= M.w || y >= M.h) return;
          const i = ((y | 0) * M.w + (x | 0)) * 4,
            v = typeof q === 'string' ? hue(q) : q;
          d[i] = v[0] * k;
          d[i + 1] = v[1] * k;
          d[i + 2] = v[2] * k;
          d[i + 3] = 255;
        },
        lit = (x, y, R, v, mess = 0.1) => dot(x, y, R[Math.max(0, Math.min(R.length - 1, (v * R.length + DITH(x, y) * mess) | 0))]),
        seen = {},
        hue = (q) => (seen[q] ||= rgb(q));
      const [kind, a, b, e] = floorOf(r.car),
        low = LOW[r.car] || C.HOG,
        top = TOP[r.car] || '#e6d6b4',
        big = r.car === 19,
        y0 = big ? 6 : 13,
        y1 = 38;
      // the floor
      const kitchen = r.car === 9 ? Math.max(...r.things.filter((o) => /sinks|range|coldStore/.test(o.k)).map((o) => o.x1)) + 6 : 0;
      for (let y = M.wall; y < M.h; y++)
        for (let x = 0; x < M.w; x++) {
          let q,
            how = kind,
            [A1, B1, E1] = [a, b, e];
          if (x < kitchen) [how, A1, B1, E1] = ['tile', '#9aa09c', '#b4bab4', '#ccd2ca'];
          if (how === 'rug') {
            const u = ((x + 6) % 24) - 12,
              v = ((y + (Math.floor((x + 6) / 24) & 1) * 9) % 18) - 9,
              n = Math.abs(u) * 0.75 + Math.abs(v);
            q = n < 1.6 ? E1 : n > 6 && n < 7.2 ? A1 : B1;
            // a border along the corridor
            if (y > M.h - 12 && y < M.h - 9) q = E1;
          } else if (how === 'tile') q = x % 12 === 0 || y % 10 === 0 ? A1 : (((x / 12) | 0) + ((y / 10) | 0)) & 1 ? B1 : E1;
          else if (how === 'plate') q = (x + y * 2) % 10 < 2 && (x >> 1) % 3 ? E1 : x % 64 === 0 ? A1 : B1;
          else if (how === 'board') q = y % 6 === 0 ? A1 : hash((x + ((y / 6) | 0) * 37) >> 5, (y / 6) | 0) > 0.5 ? B1 : E1;
          else {
            const z = Math.floor(y / 8) & 1 ? x + y * 2 : x - y * 2 + 1000;
            q = z % 12 < 1 || y % 8 === 0 ? A1 : Math.floor(z / 12) & 1 ? B1 : E1;
          }
          dot(x, y, q, 1 + (hash(x >> 1, y >> 1) - 0.5) * 0.05);
        }
      // the wall
      for (let y = 0; y < M.wall; y++)
        for (let x = 0; x < M.w; x++) {
          if (y < 4) lit(x, y, low, y === 3 ? 0.1 : 0.7);
          else if (y === 4) lit(x, y, INK.gold, 0.7);
          else if (y < 42) dot(x, y, top, 1 - (x % 14 === 0 ? 0.05 : 0) - Math.max(0, 12 - y) * 0.012);
          else {
            // panels, their top left edge dark and the bottom right one catching the light
            const p = x % 26,
              j = y - 44,
              edge = p === 3 || (j === 3 && p > 2 && p < 23) ? 0.1 : (p === 22 || j === 15) && p > 2 && p < 23 && j > 2 && j < 16 ? 0.86 : 0.52;
            lit(x, y, low, y === 42 ? 0.95 : y === 43 ? 0.2 : y > 61 ? 0.12 : j > 2 && j < 16 ? edge : 0.56);
          }
        }
      const W = windows(r);
      for (const [x, w] of W) {
        const x0 = Math.round(x - w / 2);
        for (let y = y0 - 2; y < y1 + 3; y++) for (let i = -3; i < w + 3; i++) lit(x0 + i, y, C.HOG, y < y0 ? 0.7 : y > y1 ? 0.98 : i < 0 ? 0.8 : 0.24);
        const shut = r.shut && x > r.shut[0] && x < r.shut[1];
        for (let y = y0; y < y1; y++)
          for (let i = 0; i < w; i++) {
            const o = (y * M.w + x0 + i) * 4;
            if (shut) lit(x0 + i, y, C.PLUM, 0.42 + Math.sin(i * 1.3) * 0.2, 0.1);
            else if (y === y0 + 7 && !big) lit(x0 + i, y, INK.gold, 0.6);
            else d[o + 3] = 0;
          }
        // curtains, tied back, and the shine on the glass
        if (!shut && r.car > 3 && !big)
          for (let y = y0; y < y1; y++) {
            const t = Math.round(7 - Math.max(0, y - y0 - 6) * 0.3 + (y > y0 + 15 ? (y - y0 - 15) * 0.4 : 0));
            for (let i = 0; i < t; i++) (lit(x0 + i, y, C.OLIVE, 0.64 - (i % 3) * 0.17), lit(x0 + w - 1 - i, y, C.OLIVE, 0.42 - (i % 3) * 0.14));
            if (y === y0 + 14) for (let i = 0; i < t + 1; i++) (dot(x0 + i, y, '#ecc058'), dot(x0 + w - 1 - i, y, '#b8862c'));
          }
        for (let i = -3; i < w + 3; i++) dot(x0 + i, y1 + 3, '#33191a');
      }
      // little brass lamps on the wall between them
      if (r.car > 2)
        for (let i = 1; i < W.length; i++) {
          const x = Math.round((W[i - 1][0] + W[i][0]) / 2);
          if (W[i][0] - W[i - 1][0] > 120 || W[i][0] - W[i - 1][0] < W[i][1] + 14) continue;
          for (let y = 0; y < 7; y++) for (let q = -3; q < 4; q++) if (Math.abs(q) <= 1.5 + y * 0.35) lit(x + q, 20 + y, INK.cream, 0.95 - q * 0.05);
          for (let y = 27; y < 31; y++) lit(x, y, INK.gold, 0.6);
        }
      // the door you got on by: panelled, a window in it
      const D = r.door;
      for (let y = 12; y < 64; y++)
        for (let x = -11; x < 11; x++) {
          const frame = y < 15 || x < -8 || x > 7;
          lit(
            D + x,
            y,
            frame ? C.HOG : INK.paint,
            frame ? (x < -9 || y === 12 ? 0.9 : 0.2) : x === -8 ? 0.7 : x === 7 ? 0.1 : y === 46 || y === 58 ? 0.6 : 0.24,
          );
        }
      for (let y = 19; y < 38; y++) for (let x = -5; x < 5; x++) d[(y * M.w + D + x) * 4 + 3] = 0;
      for (let y = 40; y < 45; y++) lit(D + 5, y, INK.gold, 0.8);
      for (let y = 64; y < 74; y++) for (let x = -11; x < 11; x++) lit(D + x, y, INK.wood, (x + y) % 3 ? 0.16 : 0.34);
      // the ends: the wall, and the way through to the next car
      for (const side of [0, 1]) {
        const open = side ? r.car !== 2 : r.car !== 19;
        for (let y = 40; y < M.h; y++)
          for (let i = 0; i < 6; i++) {
            const x = side ? M.w - 1 - i : i,
              gap = y > GATE[0] - 2 && y < GATE[1] + 2;
            if (gap && open) dot(x, y, i < 2 ? '#2a2026' : i % 2 ? '#54484e' : '#6a5c62');
            else if (gap) lit(x, y, side ? INK.gal : C.HOG, i === 5 ? 0.2 : 0.5);
            else if (y >= 58) lit(x, y, low, i === 5 ? (side ? 0.9 : 0.1) : y < 60 ? 0.9 : 0.6);
          }
        for (const y of [GATE[0] - 2, GATE[1] + 1]) for (let i = 0; i < 8; i++) lit(side ? M.w - 1 - i : i, y, INK.gold, 0.7);
      }
      g.putImageData(im, 0, 0);
      P.makeRoomEdge(g, { w: M.w, h: M.h });
      return (shells[r.car] = c);
    };

  // what’s outside: the platform, the backs of Longwater’s houses, trees. One long strip for the day, one for the dusk, one for the dark
  const OUT = {
      day: ['#8fc3d0', '#b4dad6', '#dcecd6', '#6d9068', '#547a56', '#b87058', '#d8b890', '#a88a78', '#5a4a4c'],
      dusk: ['#7a6a9c', '#c88890', '#f0b080', '#5a5a64', '#444858', '#844c54', '#a87c70', '#6e5a68', '#382c40'],
      night: ['#1c2040', '#262c54', '#343a66', '#222c44', '#1a2238', '#382c44', '#443c54', '#383450', '#1c1830'],
      wet: ['#8c9ca4', '#a4b0b2', '#b8c0bc', '#5c7668', '#486258', '#8c5c54', '#a89484', '#847874', '#4c4448'],
    },
    strips = {},
    outside = (h, wet) => {
      const k = h > 19.3 || h < 5.3 ? 'night' : h > 17.4 || h < 6.6 ? 'dusk' : wet > 0.3 ? 'wet' : 'day';
      if (strips[k]) return strips[k];
      const [a, b, e, tree, tree2, roof, wall, plat, dark] = OUT[k],
        [c, g] = A.can(M.w, 44),
        box = (x, y, w, q, col) => ((g.fillStyle = col), g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(q)));
      box(0, 0, M.w, 9, a);
      box(0, 9, M.w, 7, b);
      box(0, 16, M.w, 28, e);
      if (k === 'night') for (let i = 0; i < 70; i++) box(hash(i, 3) * M.w, hash(i, 4) * 17, 1, 1, i % 5 ? '#8c90b8' : '#fff6e0');
      for (let x = 0; x < M.w; x++) {
        const t = 6 + Math.sin(x / 23) * 3 + Math.sin(x / 7.3) * 1.6 + hash(x >> 1, 2) * 1.5;
        box(x, 26 - t, 1, t + 8, (x + ((x * 0.37) | 0)) % 5 ? tree : tree2);
      }
      for (let i = 0, x = 8; x < M.w; i++) {
        const w = 26 + hash(i, 7) * 20;
        box(x, 21, w, 13, wall);
        for (let j = 0; j < 6; j++) box(x - 2 + (5 - j), 15 + j, w + 4 - (5 - j) * 2, 1, j === 5 ? dark : roof);
        for (let q = 5; q < w - 5; q += 10) box(x + q, 24, 4, 5, k === 'night' || k === 'dusk' ? '#ffd880' : dark);
        x += w + 12 + hash(i, 9) * 34;
      }
      box(0, 33, M.w, 11, plat);
      box(0, 33, M.w, 1, dark);
      for (let x = 40; x < M.w; x += 128) {
        box(x, 12, 1, 22, dark);
        box(x - 2, 9, 5, 4, k === 'day' || k === 'wet' ? '#fff6e0' : '#ffd880');
      }
      return (strips[k] = c);
    };

  Object.assign(picture, { shell, outside, windows, floorOf });
};
