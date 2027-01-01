// Outback: what buildings are made of, to the rule in solid.js: roofs that slope back, walls, footings, windows and doors set in, verandahs that stick out, chimneys.
P.parts.artMore.solidBuilding = (art) => {
  const { tools, INK } = art;
  const { hash } = P,
    OUT = '#3f2824';

  // iron, by which rib you’re on (u) and how far down the sheet (j)
  const iron = (s, u, j, x, y, rust) => {
      const lap = ((j % 13) + 13) % 13,
        rib = ((Math.round(u) % 4) + 4) % 4;
      return (
        [0.13, 0.03, -0.04, -0.15][rib] +
        (lap === 0 ? -0.2 : lap === 1 ? 0.09 : 0) +
        (hash((u / 16) | 0, (j / 13) | 0) - 0.5) * 0.12 -
        (hash((u / 2 + 90) | 0, (j / 6 + 40) | 0) < rust * 2.2 && hash(x, y * 3) < 0.35 + lap / 20 ? 9 : 0)
      );
    },
    // slates, in rows, each row half a slate along from the last
    slate = (u, j) => {
      const r = Math.floor(j / 4),
        i = Math.round(u) + (r & 1) * 3;
      return (
        (((j % 4) + 4) % 4 === 3 ? -0.2 : ((j % 4) + 4) % 4 === 0 ? 0.06 : 0) +
        (((i % 6) + 6) % 6 === 0 ? -0.13 : 0) +
        (hash(Math.floor(i / 6) + 70, r + 50) - 0.5) * 0.22
      );
    },
    RUST = ['#8a4a30', '#a8623f', '#b9744c'].map(P.rgb),
    sheet = (s, x, y, R, v, u, j, rust) => {
      if (rust === 'slate') return s.lit(x, y, R, v + slate(u, j), 0.3);
      const q = v + iron(s, u, j, x, y, rust);
      if (q < -4) s.dot(x, y, RUST[(hash(x, y) * 3) | 0]);
      else s.lit(x, y, R, q, 0.4);
    };

  // ---------- roofs. y is the eave: the roof goes up from there ----------
  // sloping up and away from you, h high, its ends cut back to hips (hl on the left, hr on the right; 0 for a plain gable end)
  tools.roof = (s, x, y, w, h, { ink = INK.red, hl = 0, hr = 0, rust = 0.03, drop = 0.34, trim = INK.cream } = {}) => {
    for (let j = 0; j < h; j++) {
      const t = j / (h - 1),
        Y = y - h + j,
        L = x + hl * (1 - t),
        R = x + w - 1 - hr * (1 - t),
        l0 = hl ? x + Math.max(0, hl * (1 - t / drop)) : x,
        r0 = hr ? x + w - 1 - Math.max(0, hr * (1 - t / drop)) : x + w - 1;
      for (let X = Math.round(l0); X <= Math.round(r0); X++) {
        if (X < L - 0.5) sheet(s, X, Y, ink, 0.76, Y * 1 + (X - x) * 0.7, L - X + 3, rust);
        else if (X > R + 0.5) sheet(s, X, Y, ink, 0.24, Y * 1 - (X - x) * 0.7, X - R + 3, rust);
        else sheet(s, X, Y, ink, 0.62 - t * 0.1, X, j, rust);
      }
      // the caps where the slopes meet
      if (hl && t > 0.04) {
        s.lit(Math.round(L), Y, ink, 0.98, 0);
        s.lit(Math.round(L) + 1, Y, ink, 0.34, 0);
      }
      if (hr && t > 0.04) {
        s.lit(Math.round(R), Y, ink, 0.8, 0);
        s.lit(Math.round(R) + 1, Y, ink, 0.1, 0);
      }
    }
    // the ridge
    for (let X = Math.round(x + hl); X < Math.round(x + w - hr); X++) {
      s.lit(X, y - h - 1, ink, 0.99, 0);
      s.lit(X, y - h, ink, 0.86, 0);
      s.lit(X, y - h + 1, ink, 0.2, 0);
    }
    s.eave(x, y, w, ink, trim);
  };

  // the front edge of a roof: the ends of the iron, then the board they’re nailed to
  tools.eave = (s, x, y, w, ink, trim = INK.cream) => {
    for (let X = x; X < x + w; X++) {
      s.lit(X, y - 1, ink, (((X % 4) + 4) % 4 < 2 ? 0.95 : 0.62) - (X > x + w - 6 ? 0.15 : 0), 0);
      s.lit(X, y, ink, 0.05, 0);
      s.lit(X, y + 1, trim, X > x + w - 5 ? 0.4 : 0.66, 0);
      s.dot(X, y + 2, OUT);
    }
  };

  // a gable facing you: the roof runs back from it, one slope in the light and one out of it. y is the eave, up is how high the point is, back how far it runs
  tools.gable = (s, x, y, w, up, back, { ink = INK.red, wall, trim = INK.cream, rust = 0.03, lip = 3 } = {}) => {
    // it stands out from whatever roof is behind it
    for (let j = 0; j < back + 3; j++) {
      s.dim(x - 1, y - j, 0.45);
      for (let k = 0; k < 4; k++) s.dim(x + w + k, y - j + 2 + k, k < 3 ? 0.4 : 0.2);
    }
    const m = x + (w - 1) / 2,
      k = up / (w / 2),
      rake = (X) => y - up + Math.abs(X - m) * k;
    if (wall) wall(rake);
    for (let X = x; X < x + w; X++) {
      const e = Math.round(rake(X)),
        left = X < m;
      for (let j = 0; j < back; j++) sheet(s, X, e - 1 - j, ink, left ? 0.7 : 0.27, j + 2, Math.abs(X - m) + 2, rust);
      s.lit(X, e - back, ink, left ? 0.95 : 0.6, 0);
      // the board along the front of it, and the shadow that throws on the wall
      for (let j = 0; j < lip; j++) s.lit(X, e + j, trim, (left ? 0.86 : 0.58) - (j === lip - 1 ? 0.32 : 0), 0);
      s.dot(X, e + lip, OUT);
      if (wall) for (let j = 1; j < (left ? 5 : 3); j++) if (e + lip + j < y + 3) s.dim(X, e + lip + j, 0.4);
    }
    for (let j = 0; j <= back; j++) {
      s.lit(Math.floor(m), Math.round(y - up) - j, ink, 0.98, 0);
      s.lit(Math.ceil(m) + (m % 1 ? 0 : 1), Math.round(y - up) - j, ink, 0.12, 0);
    }
  };

  // a lower roof stuck on the front: a verandah or an awning, its corners flaring out as it comes towards you. Curves over at the edge
  tools.lean = (s, x, y, w, h, { ink = INK.red, flare = 3, rust = 0.03, trim = INK.cream, stripe } = {}) => {
    for (let j = 0; j < h; j++) {
      const t = j / (h - 1),
        a = Math.round(flare * (1 - t));
      for (let X = x + a; X < x + w - a; X++) {
        const v = (t < 0.75 ? 0.66 + t * 0.14 : 0.8 - (t - 0.75) * 1.1) - (X > x + w - a - 4 ? 0.2 : 0) + (X < x + a + 2 ? 0.1 : 0);
        if (stripe) s.lit(X, y + j, ((X - x) / stripe[2]) & 1 ? stripe[0] : stripe[1], v, 0.3);
        else sheet(s, X, y + j, ink, v, X, j + 4, rust);
      }
    }
    if (stripe) {
      for (let X = x; X < x + w; X++) {
        const q = ((X - x) / stripe[2]) | 0,
          m = (X - x) % stripe[2];
        for (let j = 0; j < (m === 0 || m === stripe[2] - 1 ? 2 : 3); j++) s.lit(X, y + h + j, q & 1 ? stripe[0] : stripe[1], 0.5, 0);
      }
    } else s.eave(x, y + h, w, ink, trim);
  };

  // ---------- walls ----------
  // kind: board, brick, stone, iron. shade: how far down the roof’s shadow comes. rake: for the bit under a gable, where the top of it is
  tools.wall = (s, x, y, w, h, ink, { kind = 'board', shade = 6, rake, trim = 1, dust = 5 } = {}) => {
    for (let Y = y; Y < y + h; Y++)
      for (let X = x; X < x + w; X++) {
        if (rake && Y < rake(X)) continue;
        const i = X - x,
          up = y + h - 1 - Y;
        let v = 0.66 + (i < 3 ? 0.08 : 0) - (i > w - 9 ? (i - w + 9) * 0.022 : 0);
        if (kind === 'board')
          v +=
            [0.12, 0.02, 0, -0.03, -0.26][((up % 5) + 5) % 5 === 4 ? 0 : 4 - (((up % 5) + 5) % 5)] -
            (hash((X / 5) | 0, Y * 3) > 0.93 ? 0.1 : 0) -
            (up % 5 && (i + ((up / 5) | 0) * 29) % 47 === 0 ? 0.2 : 0);
        else if (kind === 'brick')
          v +=
            (up % 4 === 3 ? 0.14 : (i + ((up / 4) & 1) * 4) % 8 === 0 ? 0.1 : -0.06 + (hash(((i + ((up / 4) & 1) * 4) / 8) | 0, (up / 4) | 0) - 0.5) * 0.24) -
            0.03;
        else if (kind === 'stone') {
          const r = (up / 6) | 0,
            z = (i + (r % 2) * 6 + ((hash(r, 3) * 3) | 0)) % 12;
          v += up % 6 === 0 || z === 0 ? -0.26 : up % 6 === 5 || z === 1 ? 0.12 : (hash(((i + (r % 2) * 6) / 12) | 0, r) - 0.5) * 0.22;
        } else if (kind === 'iron') v += [0.12, 0, -0.05, -0.16][i & 3];
        s.lit(X, Y, ink, v, 0.16);
        // red dust, splashed up the bottom
        if (!s.clean && up < dust && hash(X, Y * 7) > 0.25 + up / dust) s.lit(X, Y, INK.brick, 0.62, 0.5);
      }
    if (trim && kind === 'board' && !rake)
      for (let Y = y; Y < y + h; Y++) {
        for (const k of [0, 1]) s.lit(x + k, Y, ink, 0.96 - k * 0.2, 0);
        s.lit(x + 2, Y, ink, 0.34, 0);
        for (const k of [0, 1]) s.lit(x + w - 1 - k, Y, ink, 0.42 + k * 0.12, 0);
        s.lit(x + w - 3, Y, ink, 0.24, 0);
      }
    if (shade) s.shadow(x, y, w, shade, 0.44);
  };

  // what a wall stands on. y is its top; it’s five high. stone, brick, or stumps with the dark showing between them
  tools.footing = (s, x, y, w, kind = 'stone', h = 5) => {
    for (let X = x; X < x + w; X++)
      for (let j = 0; j < h; j++) {
        const i = X - x;
        if (kind === 'stump') {
          const k = i % 16;
          if (k < 4 || i > w - 4) s.lit(X, y + j, INK.wood, [0.7, 0.55, 0.4, 0.2][k & 3], 0);
          else s.lit(X, y + j, INK.dark, 0.1 + j * 0.07, 0.3);
        } else {
          const r = (j / 3) | 0,
            k = (i + r * 4 + ((hash(r, 9) * 4) | 0)) % 9;
          s.lit(
            X,
            y + j,
            kind === 'brick' ? INK.brick : INK.stone,
            j % 3 === 2 || k === 0 ? 0.12 : (j % 3 ? 0.42 : 0.68) + (hash((i / 9) | 0, r) - 0.5) * 0.24,
            0.2,
          );
        }
        if (!s.clean && j >= h - 2 && hash(X, j * 3 + 1) > 0.62) s.lit(X, y + j, INK.brick, 0.6, 0.4);
      }
    for (let X = x - 1; X < x + w + 1; X++) s.lit(X, y - 1, INK.stone, kind === 'stump' ? 0.3 : 0.8, 0);
  };

  // ---------- windows and doors: set back into the wall, so the top and the left of the hole are in shadow, and the sill catches the light ----------
  tools.win = (s, x, y, w, h, { frame = INK.cream, bars = 1, across = 0, blind = 0, sill = 1, dim = 0, box } = {}) => {
    for (let Y = y; Y < y + h; Y++)
      for (let X = x; X < x + w; X++) {
        const i = X - x,
          j = Y - y,
          e = Math.min(i, j, w - 1 - i, h - 1 - j);
        if (e === 0) s.lit(X, Y, frame, i === 0 || j === 0 ? 0.9 : 0.55, 0);
        else if (i === 1 || j === 1) s.lit(X, Y, INK.glass, 0.02, 0);
        else {
          const z = (i + j * 1.0) % 15;
          s.lit(X, Y, INK.glass, 0.56 - (j / h) * 0.22 + (z > 4 && z < 7 ? 0.34 : z > 8 && z < 9.5 ? 0.24 : 0) - dim, 0.3);
          if (blind && j < 2 + blind) s.lit(X, Y, INK.cream, j === 1 + blind ? 0.3 : 0.74 - (j & 1) * 0.12, 0);
        }
      }
    for (let b = 1; b <= bars; b++) {
      const X = x + Math.round((w * b) / (bars + 1));
      for (let Y = y + 1; Y < y + h - 1; Y++) {
        s.lit(X, Y, frame, 0.86, 0);
        s.dim(X + 1, Y, 0.25);
      }
    }
    if (across) for (let X = x + 1; X < x + w - 1; X++) s.lit(X, y + (h >> 1), frame, 0.78, 0);
    for (let X = x; X < x + w; X++) s.dot(X, y - 1, '#5b3a30');
    if (sill) {
      for (let X = x - 1; X < x + w + 1; X++) {
        s.lit(X, y + h, frame, 0.98, 0);
        s.lit(X, y + h + 1, frame, 0.36, 0);
      }
      s.shadow(x, y + h + 2, w + 1, 1, 0.36);
    }
    if (box) {
      for (let X = x - 1; X < x + w + 1; X++) for (let j = 0; j < 4; j++) s.lit(X, y + h + j, INK.wood, j === 0 ? 0.9 : 0.5 - (X > x + w - 3 ? 0.2 : 0), 0);
      s.posies(x - 1, y + h - 1, w + 2, box);
      s.shadow(x, y + h + 4, w + 1, 1, 0.36);
    }
    s.windows.push([x, y, w, h]);
  };

  // y is where its foot is
  tools.door = (s, x, y, w, ink, { h = 26, frame = INK.cream, pane = 0, two = 0, step = 1, lamp = 0 } = {}) => {
    const t = y - h;
    for (let Y = t; Y < y; Y++)
      for (let X = x; X < x + w; X++) {
        const i = X - x,
          j = Y - t;
        if (i === 0 || j === 0 || i === w - 1) s.lit(X, Y, frame, i === w - 1 ? 0.5 : 0.88, 0);
        else if (i === 1 || j === 1) s.lit(X, Y, ink, 0.02, 0);
        else s.lit(X, Y, ink, 0.52 - (i / w) * 0.14 + (i === 2 ? 0.14 : 0), 0.3);
      }
    const leaf = (a, b) => {
      for (const [p, q] of [
        [t + 4, (h * 0.36) | 0],
        [t + 7 + ((h * 0.36) | 0), h - 10 - ((h * 0.36) | 0)],
      ]) {
        const glass = pane && p === t + 4;
        for (let Y = p; Y < p + q; Y++)
          for (let X = a; X < a + b; X++)
            s.lit(
              X,
              Y,
              glass ? INK.glass : ink,
              glass ? 0.5 + ((X + Y) % 9 < 2 ? 0.34 : 0) : Y === p || X === a ? 0.16 : Y === p + q - 1 || X === a + b - 1 ? 0.8 : 0.42,
              0,
            );
      }
    };
    if (two) {
      const m = x + (w >> 1);
      leaf(x + 4, m - x - 6);
      leaf(m + 2, m - x - 6);
      for (let Y = t + 2; Y < y; Y++) {
        s.lit(m - 1, Y, ink, 0.75, 0);
        s.lit(m, Y, ink, 0.02, 0);
      }
      s.box(m - 3, y - 12, 1, 3, '#f0cf6a');
      s.box(m + 1, y - 12, 1, 3, '#e2b85a');
    } else {
      leaf(x + 4, w - 8);
      s.box(x + w - 4, y - 12, 2, 2, '#f0cf6a');
      s.box(x + w - 4, y - 10, 2, 1, '#7a5220');
    }
    for (let X = x - 1; X < x + w + 1; X++) s.lit(X, t - 1, frame, 0.98, 0);
    if (step)
      for (let X = x - 1; X < x + w + 1; X++) {
        s.lit(X, y, INK.stone, 0.9, 0);
        s.lit(X, y + 1, INK.stone, 0.72, 0);
        s.lit(X, y + 2, INK.stone, 0.24, 0);
      }
    if (lamp) s.box(x + w + 2, t + 5, 3, 4, '#ffe9a0');
  };

  // a wide opening with the dark of the inside showing: you see a bit of the floor. y is its foot
  tools.bay = (s, x, y, w, h, { frame = INK.wood, floor = INK.wood, bars = 0 } = {}) => {
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const X = x + i,
          Y = y - h + j,
          up = h - 1 - j;
        if (i < 2 || i > w - 3) s.lit(X, Y, frame, i === 0 ? 0.9 : i === 1 ? 0.6 : i === w - 2 ? 0.44 : 0.2, 0);
        else if (up < 5) s.lit(X, Y, floor, 0.24 + (5 - up) * 0.07 - (i < 7 ? 0.12 : 0), 0.2);
        else s.lit(X, Y, INK.dark, 0.3 - (i < 6 || j < 6 ? 0.24 : 0) + (up < 9 ? 0.12 : 0), 0.4);
      }
    for (let k = 1; k <= bars; k++) for (let i = 2; i < w - 2; i++) s.lit(x + i, y - 3 - k * 4, frame, i % 9 === 0 ? 0.3 : 0.62, 0);
    for (let i = -1; i <= w; i++) {
      s.lit(x + i, y - h - 2, frame, 0.94, 0);
      s.lit(x + i, y - h - 1, frame, 0.5, 0);
    }
  };

  // ---------- what sticks out ----------
  // a floor of boards, d deep, seen from above, with its front edge f high
  tools.deck = (s, x, y, w, d, f = 4, ink = INK.wood) => {
    for (let X = x; X < x + w; X++) {
      for (let j = 0; j < d; j++)
        s.lit(X, y + j, ink, (X - x) % 6 === 5 ? 0.36 : 0.7 + (hash(((X - x) / 6) | 0, 4) - 0.5) * 0.16 + (j === d - 1 ? 0.16 : 0), 0.1);
      for (let j = 0; j < f; j++) s.lit(X, y + d + j, ink, (X - x) % 24 < 3 ? 0.44 : j ? 0.1 : 0.34, 0);
    }
  };
  tools.steps = (s, x, y, w, n = 2, ink = INK.wood) => {
    for (let k = 0; k < n; k++)
      for (let X = x; X < x + w; X++) {
        s.lit(X, y + k * 3, ink, 0.9, 0);
        s.lit(X, y + k * 3 + 1, ink, 0.72, 0);
        s.lit(X, y + k * 3 + 2, ink, 0.2, 0);
      }
  };
  // a post, three across, from one height to another. arm: brackets at the top
  tools.post = (s, x, y0, y1, ink = INK.cream, arm = 0) => {
    for (let Y = y0; Y < y1; Y++) {
      s.lit(x, Y, ink, 0.95, 0);
      s.lit(x + 1, Y, ink, 0.6, 0);
      s.lit(x + 2, Y, ink, 0.14, 0);
    }
    for (let X = x - 1; X < x + 4; X++) s.lit(X, y1 - 1, ink, 0.4, 0);
    for (let k = 1; k <= arm; k++) {
      s.lit(x - k, y0 + arm - k, ink, 0.86, 0);
      s.lit(x + 2 + k, y0 + arm - k, ink, 0.5, 0);
    }
  };
  // a railing from post to post
  tools.rail = (s, x, y, w, h = 9, ink = INK.cream) => {
    for (let X = x; X < x + w; X++) {
      s.lit(X, y, ink, 0.98, 0);
      s.lit(X, y + 1, ink, 0.4, 0);
      s.lit(X, y + h, ink, 0.7, 0);
      if ((X - x) % 4 === 1) for (let j = 2; j < h; j++) s.lit(X, y + j, ink, 0.8, 0);
    }
  };
  // a front standing up above the eaves with the name on it. You see the top of it too
  tools.parapet = (s, x, y, w, h, ink, { kind = 'board', cap = 3, step = 0 } = {}) => {
    const top = (X) => (step && (X < x + step || X >= x + w - step) ? 5 : 0);
    s.wall(x, y, w, h, ink, { kind, shade: 0, dust: 0, trim: 0, rake: (X) => y + top(X) });
    for (let X = x - 1; X < x + w + 1; X++) {
      const t = y + top(Math.max(x, Math.min(x + w - 1, X)));
      for (let j = 0; j < cap; j++) s.lit(X, t - cap + j, ink, j === cap - 1 ? 0.7 : 0.99, 0);
      s.lit(X, t, ink, 0.12, 0);
      s.dim(X, t + 1, 0.3);
      if (X > x + w - 4) for (let j = t + 1; j < y + h; j++) s.dim(X, j, 0.25);
    }
    // its shadow, on the roof beside it
    for (let j = 0; j < h - 3; j++) for (let k = 0; k < 4; k++) s.dim(x + w + 1 + k, y + 4 + j, k < 3 ? 0.36 : 0.2);
  };
  // y is where it comes out of the roof
  tools.chimney = (s, x, y, w, h, ink = INK.brick, pot = 1) => {
    // its shadow, lying down the roof to the right
    for (let k = 1; k < h * 0.7; k++) for (let j = 0; j < h * 0.8 - k * 0.3; j++) s.dim(x + w - 1 + k, y - ((h * 0.8) | 0) + j + ((k * 0.6) | 0), 0.32);
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const cap = j < 6,
          v = i > w - 4 ? 0.2 : 0.62 + (i === 0 ? 0.2 : 0);
        s.lit(x + i, y - h + j, ink, v + (cap ? 0.12 : (j % 3 === 2 ? -0.16 : 0) + ((i + ((j / 3) & 1) * 2) % 4 === 0 ? -0.1 : 0)), 0.2);
      }
    for (let i = -1; i <= w; i++) {
      for (let j = 0; j < 3; j++) s.lit(x + i, y - h - 3 + j, ink, 0.96 - (i > w - 3 ? 0.2 : 0), 0);
      s.lit(x + i, y - h, ink, 0.5, 0);
      s.lit(x + i, y - h + 1, ink, 0.1, 0);
    }
    if (pot) s.box(x + 2, y - h - 2, w - 4, 1, '#2a1a1e');
  };
};
