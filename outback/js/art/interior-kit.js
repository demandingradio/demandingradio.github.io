// Outback: THE RULES FOR EVERY INSIDE, and the walls, floors and rugs every room shares. (In words: INTERIORS.md.) Six tones to everything, dark edge to highlight. A surface shows what it’s made of. Everything has a dark line round it and a shadow under it. A.ROOM has the colours; A.ROOM.shell draws a whole empty room from the names of its wall and its floor.
P.parts.artCountry.interiorKit = (art) => {
  const { A } = art,
    { solid, INK, shades } = A,
    { tools } = solid,
    { hash, clamp } = P;

  // ---------- the colours: [near-black edge, shadow, low, base, light, highlight] ----------
  const LINE = '#2a1316', // round everything indoors
    WOOD = {
      oak: shades('#35191a', '#6b3a28', '#9c5f3a', '#c6894f', '#e4ae72', '#fbdca4'),
      dark: shades('#220f13', '#4a211f', '#743a2a', '#9a5439', '#be7a54', '#e8b088'),
      raw: shades('#33232a', '#564343', '#7a6359', '#9a8171', '#b8a08a', '#d8c6ac'),
    },
    WALL = {
      cream: shades('#5e3424', '#a8764a', '#cf9f66', '#e8c88e', '#f5dfae', '#fff2d0'),
      blue: shades('#2c444c', '#587c82', '#82a6a4', '#a4c4bc', '#c2dcd2', '#e6f4e8'),
      pink: shades('#6e3430', '#ae6c5c', '#d29480', '#eab89e', '#f6d0b8', '#ffe8d6'),
      white: shades('#6a7c7a', '#a0b0a8', '#cacfc0', '#e8e6d6', '#f6f2e6', '#fffdf6'),
      green: shades('#33513a', '#66885a', '#90ae7a', '#b2cc9a', '#cce0b4', '#e8f2d2'),
      raw: shades('#2e2228', '#5e4c48', '#857066', '#a8927e', '#c2ae96', '#dccdb2'),
      brick: shades('#33141a', '#6e2e26', '#964632', '#b86242', '#d48460', '#f2b48c'),
      stone: shades('#5a3c2e', '#94704e', '#bf9a6e', '#dcbd90', '#eed8ac', '#fdf0d0'),
      iron: shades('#302a34', '#5a5459', '#7f7978', '#a29c96', '#c0bcb2', '#e4e0d2'),
      dug: shades('#3b2028', '#5e3530', '#a86d4b', '#c98f62', '#e2b482', '#f3d3a4'),
    },
    // the skirting, the rail along the top and the wall’s own thickness
    TRIM = {
      cream: WOOD.dark,
      blue: shades('#101f26', '#233f46', '#3a5f62', '#557f7e', '#7ba49e', '#aecdc2'),
      pink: shades('#2e1018', '#54242a', '#7e3c3a', '#a25a50', '#c67e6c', '#eab49c'),
      white: shades('#1c3432', '#3a5e58', '#5b867c', '#7ea698', '#a6c8b8', '#d6eadc'),
      green: shades('#3c0c10', '#701e1c', '#a23428', '#cc5238', '#e87c58', '#fdb48c'),
      brick: shades('#1c0c10', '#3e1a1a', '#623024', '#844a34', '#a86a4a', '#d49a70'),
      stone: shades('#2c1a18', '#54382c', '#7e5a40', '#a47c58', '#c69e74', '#ecca9c'),
      iron: shades('#1a141a', '#352b31', '#52454a', '#706264', '#908280', '#b8aaa2'),
      raw: WOOD.raw,
    },
    FLOOR = {
      board: shades('#54301f', '#82502f', '#a0683c', '#b87e4a', '#cc955c', '#e6b67c'),
      dark: shades('#2a1214', '#4c2722', '#66382b', '#7d4a35', '#946046', '#b88264'),
      tile: [shades('#4e5a5a', '#7e8c86', '#a6b4a8', '#bccabc', '#d0dccc', '#e8efe0'), shades('#6a6e68', '#a8aca0', '#d0d0c2', '#ece8da', '#f8f4e8', '#fffdf6')],
      check: [shades('#4a1c18', '#8a4030', '#b0583e', '#c87050', '#dc8c68', '#f4b48c'), shades('#6a5240', '#b49a78', '#dcc49c', '#f0deb8', '#faeccc', '#fffae6')],
      conc: shades('#3c3236', '#6a5f60', '#877b78', '#9e928c', '#b4a8a0', '#d0c6ba'),
      dirt: shades('#5c3428', '#94603f', '#b88054', '#d09c6c', '#e2b684', '#f6d8a8'),
    },
    // what’s woven or sewn
    CLOTH = {
      red: shades('#4a1318', '#842a26', '#b04434', '#d06248', '#e88a66', '#fac09a'),
      teal: shades('#162c30', '#28504e', '#40766a', '#609a88', '#8cbca6', '#c6e2cc'),
      plum: shades('#2a1834', '#4e3258', '#74507a', '#98709a', '#bc98b8', '#e4cade'),
      gold: shades('#5a3414', '#98641e', '#c8902e', '#e8b84c', '#f8d87c', '#fff4c0'),
      cream: shades('#7a5a44', '#b49474', '#d8bc96', '#f0dcb8', '#fbf0d6', '#fffcf0'),
    },
    NAILS = '#4a2a24';

  // ---------- what a surface is made of: how light it is at each dot, 0 to 1 ----------
  // floorboards, running across: every one its own length and its own tone, a lit edge, a dark seam, grain, a knot here and there, nails
  const board = (x, y, high = 8) => {
      const r = Math.floor(y / high),
        s = ((y % high) + high) % high,
        L = 54,
        at = (k) => k * L + Math.floor(hash(k + 90, r + 7) * 26) + ((r * 31) % L);
      let k = Math.floor((x - ((r * 31) % L)) / L);
      if (x < at(k)) k--;
      else if (x >= at(k + 1)) k++;
      const a = x - at(k),
        b = at(k + 1) - x,
        n = k * 7 + r * 13;
      if (s === high - 1) return 0.03;
      if (a === 0) return 0.05;
      let v = 0.58 + (hash(n, 3) - 0.5) * 0.2;
      if (s === 0) v += 0.2;
      else if (s === high - 2) v -= 0.16;
      if (a === 1) v += 0.14;
      if (b === 1) v -= 0.12;
      if ((a === 3 || b === 4) && (s === 2 || s === high - 3)) return 0.1;
      if (s > 0 && s < high - 2) {
        // the grain: long thin strokes, darker, with a light one under some of them
        const g = hash(((x + n * 5) / 11) | 0, y * 7 + n);
        if (g > 0.84) v -= 0.17;
        else if (g < 0.1) v += 0.13;
        if (hash(n, 11) > 0.7) {
          const u = (a - 12 - hash(n, 12) * 24) / 4.6,
            w = (s - (high - 2) / 2) / 2.4,
            q = u * u + w * w;
          if (q < 0.16) v -= 0.3;
          else if (q > 0.5 && q < 1.1) v -= 0.2;
        }
      }
      return v;
    },
    // wall boards, standing up: a lit edge, a shaded one and a dark join. fresh: painted, so the grain only just shows
    upright = (x, y, wide = 10, fresh = 1) => {
      const k = Math.floor(x / wide),
        s = ((x % wide) + wide) % wide;
      if (s === 0) return fresh ? 0.24 : 0.04;
      let v = 0.63 + (hash(k, 21) - 0.5) * (fresh ? 0.1 : 0.24);
      if (s === 1) v += 0.24;
      else if (s === wide - 1) v -= 0.22;
      else if (s === wide - 2) v -= 0.08;
      else {
        const g = hash(x * 3 + k, ((y + k * 17) / 13) | 0);
        if (g > (fresh ? 0.84 : 0.7)) v -= fresh ? 0.11 : 0.18;
        else if (g < 0.1) v += 0.12;
        if (!fresh) {
          const u = (s - wide / 2) / 2.2,
            w = (((y + k * 23) % 47) - 20) / 3.4,
            q = u * u + w * w;
          if (q < 0.2) v -= 0.34;
          else if (q > 0.55 && q < 1.15) v -= 0.18;
        }
      }
      return v;
    },
    // bricks or blocks: each its own tone, lit along the top and the left, in dark mortar
    brick = (x, y, wide = 14, high = 6, seed = 0) => {
      const r = Math.floor(y / high),
        X = x + (((r % 2) + 2) % 2) * (wide >> 1),
        k = Math.floor(X / wide),
        i = X - k * wide,
        j = y - r * high;
      if (j === high - 1 || i === 0) return 0.06;
      let v = 0.55 + (hash(k + seed, r + 31) - 0.5) * 0.34;
      if (j === 0) v += 0.22;
      else if (i === 1) v += 0.14;
      if (j === high - 2 || i === wide - 1) v -= 0.16;
      if (hash(x + seed, y * 3) > 0.9) v -= 0.14;
      return v;
    },
    // corrugated iron, in sheets that lap
    ribbed = (x, y, seed = 0) => {
      const s = ((x % 6) + 6) % 6,
        k = Math.floor(x / 42);
      let v = [0.86, 0.7, 0.52, 0.3, 0.14, 0.5][s] + (hash(k + seed, 5) - 0.5) * 0.12;
      if (((x % 42) + 42) % 42 === 0) v -= 0.3;
      if (y % 27 === 0) v -= 0.22;
      else if (y % 27 === 1) v += 0.1;
      return v;
    },
    // tiles, each with a lit edge and a shaded one
    tile = (x, y, wide = 14, high = 10) => {
      const i = ((x % wide) + wide) % wide,
        j = ((y % high) + high) % high;
      if (i === wide - 1 || j === high - 1) return 0.18;
      let v = 0.62 + (hash(Math.floor(x / wide), Math.floor(y / high) + 60) - 0.5) * 0.12;
      if (j === 0 || i === 0) v += 0.3;
      else if (i === wide - 2 || j === high - 2) v -= 0.18;
      else if (i - j > 2 && i - j < 5 && j < 5) v += 0.14;
      if (hash(x, y * 7) > 0.965) v -= 0.16;
      return v;
    },
    // old concrete, poured in slabs
    slab = (x, y) => {
      const W = 62,
        H = 30,
        i = ((x % W) + W) % W,
        j = ((y % H) + H) % H,
        k = Math.floor(x / W) + Math.floor(y / H) * 5;
      if (i === 0 || j === 0) return 0.08;
      let v = 0.55 + (hash(k, 17) - 0.5) * 0.12 + (hash((x / 7) | 0, (y / 4) | 0) - 0.5) * 0.1;
      if (i === 1 || j === 1) v += 0.2;
      if (hash(x >> 1, y) > 0.95) v -= 0.18;
      else if (hash(x >> 1, y + 300) > 0.97) v += 0.16;
      // a crack wandering across one in three
      if (hash((k * 29) % 23, (k * 11) % 17) > 0.74 && Math.abs(j - 4 - hash(k * 5, 9) * 8 - i * 0.3 - Math.sin(i * 0.5) * 2 - (hash(i >> 1, k) - 0.5) * 2) < 0.6 && i > 8 && i < 52) v = 0.16;
      return v;
    },
    // trodden dirt, with scuffs and small stones
    earth = (x, y) => {
      let v = 0.56 + (hash((x / 9) | 0, (y / 4) | 0) - 0.5) * 0.1 + Math.sin(x * 0.05 + y * 0.13) * 0.05;
      const g = hash((x / 5) | 0, y * 3);
      if (g > 0.9) v -= 0.17;
      else if (g < 0.07) v += 0.16;
      const a = (x / 11) | 0,
        b = (y / 9) | 0;
      if (hash(a, b + 50) > 0.72) {
        // a stone: lit on top, dark under
        const i = x - a * 11 - 2 - ((hash(a, b) * 5) | 0),
          j = y - b * 9 - 2 - ((hash(b, a) * 4) | 0);
        if (i >= 0 && i < 3 && j >= 0 && j < 3) return [0.95, 0.66, 0.1][j] - (i === 2 ? 0.16 : 0);
      }
      return v;
    },
    // grain along a length of timber. i along it, j across
    grain = (i, j, n = 0) => {
      const g = hash(((i + n * 7) / 7) | 0, j * 5 + n);
      return g > 0.74 ? -0.13 : g < 0.14 ? 0.1 : 0;
    };

  // ---------- rugs. Every one: a dark line, a bound edge, a woven middle with a pattern in it, and a fringe ----------
  tools.rug = (s, x, y, w, h, ink, two, { pattern = 'diamond', fringe = 2 } = {}) => {
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const e = Math.min(i - fringe, w - 1 - fringe - i, j, h - 1 - j);
        if (e < 0) {
          if (j > 0 && j < h - 1 && j % 2) s.lit(x + i, y + j, CLOTH.cream, i < w / 2 ? 0.78 : 0.5, 0);
          continue;
        }
        if (e === 0) {
          s.lit(x + i, y + j, ink, 0, 0);
          continue;
        }
        // (the weave: every other thread a touch lower)
        const thread = ((i + j) & 1 ? -0.05 : 0.05) + (j % 2 ? -0.03 : 0.03);
        if (e < 4) {
          // the border: little scallops along it
          const along = j < 4 || j > h - 5 ? i : j,
            on = e === 2 || (e === 3 && along % 4 < 2);
          s.lit(x + i, y + j, on ? two : ink, (on ? 0.72 : 0.42) + thread + (j < 4 || i < fringe + 4 ? 0.1 : -0.06), 0);
          continue;
        }
        if (e === 4) {
          s.lit(x + i, y + j, ink, 0.14, 0);
          continue;
        }
        const u = i - (w - 1) / 2,
          v = j - (h - 1) / 2;
        let c = ink,
          l = 0.56 + thread;
        if (pattern === 'diamond') {
          const p = ((((u + 7) % 14) + 14) % 14) - 7,
            d = Math.abs(p) + Math.abs(v) * 1.5;
          if (d < 2.2) ((c = CLOTH.cream), (l = 0.72 + thread));
          else if (d < 5.2) ((c = two), (l = 0.68 + thread - (p > 0 ? 0.12 : 0)));
          else if (d < 6.6) l = 0.24;
        } else if (pattern === 'stripe') {
          const k = Math.abs(Math.round(u)) % 12;
          if (k < 2) ((c = two), (l = 0.66 + thread));
          else if (k === 3 || k === 11) l = 0.26;
          else if (k === 7 && Math.abs(Math.round(v)) % 4 < 2) ((c = CLOTH.cream), (l = 0.7));
        } else if (pattern === 'runner') {
          const d = Math.abs(u) + Math.abs((((j + 8) % 16) + 16) % 16 - 8) * 0.9;
          if (d < 1.6) ((c = two), (l = 0.84));
          else if (d > 3 && d < 4.4) ((c = two), (l = 0.5));
        }
        s.lit(x + i, y + j, c, l - (j > h - 7 ? 0.05 : 0), 0.06);
      }
  };

  // ---------- a whole empty room ----------
  const M = 14; // how much there is round the outside of it, for its walls seen from above
  // a length of the wall’s own top, seen from above
  const ledge = (s, x, y, w, h, ink, across) => {
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const a = across ? i : j,
          b = across ? j : i,
          deep = across ? h : w;
        let v = 0.5 + grain(a, b, 3) + (hash(Math.floor(a / 46), 9) - 0.5) * 0.12;
        if (b === 0) v = 0.86;
        else if (b === 1) v += 0.16;
        else if (b === deep - 1) v = 0.06;
        else if (b === deep - 2) v -= 0.2;
        if (a % 46 === 0) v = 0.08;
        s.lit(x + i, y + j, ink, v, 0);
      }
  };

  // w, h: the floor and the back wall together. rail: [top, foot] of the skirting; the floor starts at its foot. lid: how the top of the back wall looks, if it isn’t timber ('red' or 'grey' iron, 'logs' down the sides)
  const shell = ({ w, h, wall, floor, rail = [54, 64], lid, logs, sprig, dais, rugs = [], bare, over }) => {
    const im = solid(
      w + M * 2,
      h + M * 2,
      (s) => {
        s.bare = 1;
        const [sk, F] = rail,
          W = WALL[wall],
          R = TRIM[wall] || WOOD.dark,
          X = (x) => x + M;
        // the walls’ own thickness, in a dark line
        s.box(M - 10, M - 12, w + 20, h + 24, LINE);
        if (lid) {
          const L = lid === 'red' ? INK.red : WALL.iron;
          for (let y = 0; y < 10; y++) for (let x = 0; x < w + 18; x++) s.lit(M - 9 + x, M - 11 + y, L, ribbed(x, 5) - (y > 7 ? 0.3 : 0) + (y === 0 ? 0.2 : 0), 0.05);
        } else ledge(s, M - 9, M - 11, w + 18, 10, R, 1);
        if (logs)
          for (const x of [M - 9, M + w + 1])
            for (let y = 0; y < h + 2; y++)
              for (let i = 0; i < 8; i++) {
                const j = y % 6,
                  n = Math.floor(y / 6);
                s.lit(x + i, M - 1 + y, WOOD.dark, j === 5 ? 0 : [0.9, 0.66, 0.52, 0.4, 0.2][j] + (hash(n, x) - 0.5) * 0.2 - (i > 5 ? 0.16 : 0) + (i === 0 ? 0.1 : 0), 0);
              }
        else {
          ledge(s, M - 9, M - 1, 8, h + 2, R, 0);
          ledge(s, M + w + 1, M - 1, 8, h + 2, R, 0);
        }
        ledge(s, M - 9, M + h + 1, w + 18, 10, R, 1);

        // the back wall
        const made = {
          brick: (x, y) => brick(x, y, 14, 6),
          stone: (x, y) => brick(x, y, 18, 9, 4),
          iron: (x, y) => ribbed(x, y),
          raw: (x, y) => upright(x, y, 10, 0),
        }[wall];
        for (let y = 0; y < sk; y++) for (let x = 0; x < w; x++) s.lit(X(x), M + y, W, made ? made(x, y) : upright(x, y), 0);
        if (wall === 'iron')
          for (let x = 0; x < w; x++)
            if (hash((x / 2) | 0, 3) > 0.84) {
              // rust, running down from a nail
              const t = (hash(x >> 1, 4) * 36) | 0,
                n = 8 + hash(x >> 1, 6) * 12;
              for (let j = 0; j < n; j++) s.lit(X(x), M + t + j, WALL.brick, 0.66 - j / n / 2 + (x & 1 ? -0.14 : 0.06), 0.2);
            }
        if (wall === 'raw')
          // the last of somebody’s whitewash
          for (let y = 6; y < sk; y++) for (let x = 0; x < w; x++) if (hash((x / 5) | 0, (y / 7) | 0) > 0.86 && hash(x, y) > 0.3 && x % 10) s.lit(X(x), M + y, WALL.raw, 0.9, 0.2);
        if (sprig)
          // a small stencilled flower, every other board
          for (let a = 0; a * 20 + 5 < w; a++)
            for (let b = 0; b < 3; b++) {
              const x = X(a * 20 + 5 + (b & 1) * 10),
                y = M + 11 + b * 15;
              if (x > X(w - 4)) continue;
              for (const [i, j, l] of [
                [0, -1, 0.5],
                [-1, 0, 0.5],
                [1, 0, 0.36],
                [0, 1, 0.36],
                [0, 2, 0.24],
                [-1, 3, 0.3],
                [1, 2, 0.3],
              ])
                s.lit(x + i, y + j, W, l, 0);
              s.lit(x, y, W, 0.98, 0);
            }
        // the rail along the top, and its shadow
        for (let x = 0; x < w; x++) {
          [0.1, 0.92, 0.66, 0.46, 0].forEach((v, j) => s.lit(X(x), M + j, R, v + (j === 2 || j === 3 ? grain(x, j, 5) : 0), 0));
          [0.44, 0.3, 0.16].forEach((k, j) => (j < 2 || x % 2) && s.dim(X(x), M + 5 + j, k));
        }
        // the skirting: a lit edge on top, grain down its face, dark where it meets the floor
        for (let x = 0; x < w; x++) {
          s.dim(X(x), M + sk - 1, 0.2);
          for (let y = sk; y < F; y++) {
            const j = y - sk,
              n = F - sk;
            s.lit(
              X(x),
              M + y,
              R,
              j === 0 ? 0 : j === 1 ? 0.98 : j === 2 ? 0.74 : j === n - 1 ? 0 : j === n - 2 ? 0.24 : x % 52 === 0 ? 0.1 : 0.52 + grain(x, j, 8) + (x % 52 === 1 ? 0.2 : 0),
              0.04,
            );
          }
        }

        // the floor
        for (let y = F; y < h; y++)
          for (let x = 0; x < w; x++) {
            const y0 = y - F;
            if (floor === 'tile' || floor === 'check') s.lit(X(x), M + y, FLOOR[floor][(Math.floor(x / 14) + Math.floor(y0 / 10)) & 1], tile(x, y0), 0.04);
            else s.lit(X(x), M + y, FLOOR[floor], { conc: slab, dirt: earth }[floor]?.(x, y0) ?? board(x, y0), 0);
          }
        if (floor === 'conc')
          // where a great many sumps have been drained
          for (const [a, b, r] of [
            [0.62, 0.62, 17],
            [0.22, 0.78, 10],
            [0.86, 0.86, 12],
          ])
            for (let j = -r; j <= r; j++)
              for (let i = -r * 2; i <= r * 2; i++) {
                const q = Math.hypot(i / 2, j) / r + (hash((i + 90) >> 2, (j + 50) >> 1) - 0.5) * 0.4,
                  x = Math.round(a * w + i),
                  y = Math.round(b * h + j);
                if (q < 1 && y > F && y < h && x > 0 && x < w) s.dim(X(x), M + y, q < 0.6 ? 0.3 : 0.16);
              }
        if (dais) {
          // a stone step up, in front of the back wall: its top, its face, and its shadow
          const [x0, x1, y1] = dais;
          for (let y = F; y < y1; y++) for (let x = x0; x < x1; x++) s.lit(X(x), M + y, WALL.stone, y === y1 - 1 ? 0.98 : brick(x - x0, y - F, 24, 9, 8) + 0.1, 0.05);
          for (let y = y1; y < y1 + 6; y++) for (let x = x0; x < x1; x++) s.lit(X(x), M + y, WALL.stone, y === y1 + 5 ? 0 : (x - x0) % 24 === 0 ? 0.06 : 0.36 - (y - y1) * 0.05, 0.05);
          for (let y = F; y < y1 + 6; y++) for (const x of [x0 - 1, x1]) s.dot(X(x), M + y, LINE);
          s.shadow(X(x0 + 1), M + y1 + 6, x1 - x0 + 3, 3, 0.42);
        }
        for (const [x, y, a, b, c, d, o] of rugs) {
          s.rug(X(x), M + y, a, b, CLOTH[c], CLOTH[d], o);
          for (let i = 1; i < a + 1; i++) y + b < h && s.dim(X(x + i), M + y + b, 0.42);
          for (let j = 1; j < b; j++) s.dim(X(x + a), M + y + j, 0.34);
        }
        // the dark along the foot of the wall and in the corners, in steps
        for (let x = 0; x < w; x++) [0.5, 0.36, 0.24, 0.13, 0.13].forEach((k, j) => (j < 4 || (x & 1) === 0) && s.dim(X(x), M + F + j, k));
        for (let y = 5; y < h; y++)
          [0.4, 0.3, 0.2, 0.2, 0.1, 0.1].forEach((k, i) => {
            if (i > 3 && (y + i) & 1) return;
            s.dim(X(i), M + y, k * 0.7);
            s.dim(X(w - 1 - i), M + y, k);
          });
        for (let x = 0; x < w; x++) [0.34, 0.18].forEach((k, j) => s.dim(X(x), M + h - 1 - j, k));
        for (let y = -1; y <= h; y++) for (const x of [-1, w]) s.dot(X(x), M + y, LINE);
        for (let x = -1; x <= w; x++) for (const y of [-1, h]) s.dot(X(x), M + y, LINE);
        // the way out: a worn step, and a mat
        if (!bare) {
          const a = w / 2 - 14;
          s.box(X(a), M + h - 1, 28, 13, LINE);
          for (let j = 0; j < 11; j++) for (let i = 0; i < 26; i++) s.lit(X(a + 1 + i), M + h + j, WOOD.oak, j === 0 ? 0.96 : 0.6 + grain(i, j, 2) - (i > 22 ? 0.2 : 0), 0.05);
        }
        over?.(s, M);
      },
      w + h,
    );
    return im;
  };

  // ---------- timber furniture: a top seen from above and a front, like ‘crate’, but with the grain showing and a dark line where the top overhangs ----------
  tools.chest = (s, x, y, w, d, h, ink = WOOD.oak, o = {}) => {
    const wood = o.grain ?? (Object.values(WOOD).includes(ink) ? 1 : 0),
      n = x * 3 + y + w;
    for (let i = 0; i < w; i++) {
      const X = x + i,
        end = i === w - 1;
      for (let j = 0; j < d; j++)
        s.lit(
          X,
          y + j,
          ink,
          j === 0
            ? 0.98
            : end
              ? 0.5
              : 0.74 + (i === 0 ? 0.2 : 0) + (wood ? grain(i, j, n) + (d > 6 && j % 5 === 4 ? -0.34 : d > 6 && j % 5 === 0 ? 0.1 : 0) : j > d - 3 ? -0.06 : 0) - (i / w) * 0.08,
          0.04,
        );
      s.lit(X, y + d, ink, end ? 0.4 : 0.99, 0); // the front edge of the top
      for (let j = 1; j < h; j++) {
        const low = j >= h - 1;
        s.lit(
          X,
          y + d + j,
          ink,
          h < 5
            ? low
              ? 0.06
              : 0.42 - (end ? 0.2 : 0)
            : low || end
              ? 0.05
              : j === 1
                ? 0.1
                : i === 0
                  ? 0.72
                  : 0.5 - (j / h) * 0.12 + (wood ? grain(j, i, n + 4) : 0) - (i > w - 4 ? 0.16 : 0) - (j === 2 ? 0.14 : 0),
          0.04,
        );
      }
    }
  };
  // a leg: lit, plain and dark down its length, its foot nearly black
  tools.leg = (s, x, y0, y1, ink, w = 3) => {
    for (let y = y0; y < y1; y++) for (let k = 0; k < w; k++) s.lit(x + k, y, ink, y === y1 - 1 ? 0.1 : 0.9 - (k / Math.max(1, w - 1)) * 0.72, 0);
  };
  // a flat picture, a sign, anything in a frame: the frame lit along its top and left
  tools.frame = (s, x, y, w, h, ink = WOOD.dark, t = 2) => {
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const e = Math.min(i, j, w - 1 - i, h - 1 - j);
        if (e >= t) continue;
        const up = j === e || i === e;
        s.lit(x + i, y + j, ink, t > 1 && e === t - 1 ? (up ? 0.16 : 0.66) : up ? 0.9 : 0.34, 0);
      }
  };

  // a piece of furniture: A.solid with the line indoors, and its foot darkened where it stands
  const piece = (w, h, f, seed) => {
    const im = solid(
        w,
        h,
        (s) => {
          s.bare = 1;
          f(s);
          for (let x = 0; x < w; x++)
            for (let y = h - 1; y > h - 4 && y > 0; y--)
              if (s.on(x, y)) {
                s.dim(x, y, 0.5);
                break;
              }
        },
        seed,
      ),
      // one dot bigger at the top and the sides, so there’s always room for its line. The foot stays where it was
      [c, g] = A.can(w + 2, h + 1);
    for (const [x, y] of [
      [0, 1],
      [2, 1],
      [1, 0],
    ])
      g.drawImage(im, x, y);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = LINE;
    g.fillRect(0, 0, w + 2, h + 1);
    g.globalCompositeOperation = 'source-over';
    g.drawImage(im, 1, 1);
    return c;
  };
  // something on a wall: the same, with a line all the way round and its shadow on the wall, down and to the right. pad: how far that goes
  const hung = (w, h, f, { seed, cast = 2, line = LINE } = {}) => {
    const im = solid(w, h, (s) => ((s.line = line), (s.under = 1), f(s)), seed),
      [c, g] = A.can(w + cast, h + cast),
      [t, q] = A.can(w, h);
    q.drawImage(im, 0, 0);
    q.globalCompositeOperation = 'source-in';
    q.fillStyle = 'rgba(42,16,26,.46)';
    q.fillRect(0, 0, w, h);
    for (let k = cast; k > 0; k--) if (k === cast) g.drawImage(t, k, k);
    g.drawImage(im, 0, 0);
    return c;
  };

  A.ROOM = { LINE, WOOD, WALL, TRIM, FLOOR, CLOTH, NAILS, M, shell, piece, hung, board, upright, brick, ribbed, tile, slab, earth, grain, clamp };
};
