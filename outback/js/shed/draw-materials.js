// Outback: what everything in the shed is made of. Beside each picture goes a second one nobody sees: red is how high each dot stands, green how rough it is, blue how much it’s metal. draw-light.js lights the shed from the two.
P.parts.shedDraw.materials = (picture) => {
  const { A, clamp, FL, H, hash, HH, OUT, pic, room, W } = picture;

  const { rgb } = P;

  // [how rough, how much it’s metal]. Above 0.94 it’s fluffy, and catches the light round its edge
  const WOOD = [0.74, 0],
    STUFF = {
      steel: [0.33, 1],
      castIron: [0.5, 0.75],
      enamel: [0.34, 0],
      brass: [0.3, 0.9],
      wool: [1, 0],
      hide: [0.58, 0],
      feather: [0.5, 0],
      cloth: [0.9, 0],
      sack: [0.93, 0],
      wood: WOOD,
    },
    GLOWS = 255, // blue all the way up: it’s daylight, or a little light, and shines by itself
    COLOURS = {
      steel: '#b9bdbc #c9ccca #74787f #8d9198 #d9dbd8 #a9adb2 #6b7078 #dfe2de #55565e #777a80 #999b9d #b9bab6 #d6d5cb',
      castIron: '#4a464e #66626c #2a262c',
      enamel: '#a9624a #8f4a3a #d08a66 #e09a74 #f2b893 #b9705a #a55a46 #6b332a #5c8a7a #8fb8a4 #a5583c #4f7c6a #2c4a44 #cfe6d2',
      brass: '#e2b85a #a8752c',
      cloth: '#4d5a6b #6b7a8c #38424f #8d9db0 #c9543c #3f7fae #fff6e0',
      wool: '#eadcc0 #fffaec #cdb58f',
    },
    of = new Map();
  for (const k in COLOURS) for (const c of COLOURS[k].split(' ')) of.set(c, STUFF[k]);

  const hex = (r, g, b) => '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1),
    lum = (r, g, b) => (r * 0.3 + g * 0.59 + b * 0.11) / 255,
    guess = (c) => of.get(c) || WOOD,
    dark = lum(...rgb(OUT));

  // ---------- a plain box of one colour ----------
  const inks = new Map(),
    ink = (c) => {
      let q = inks.get(c);
      if (q === undefined) {
        q = null;
        if (/^#[0-9a-f]{6}$/.test(c)) {
          const l = lum(...rgb(c)),
            [r, m] = guess(c);
          q = `rgb(${Math.round(255 * (l <= dark + 0.02 ? 0.3 : 0.44 + l * 0.3))},${Math.round(r * 255)},${Math.round(m * 200)})`;
        }
        inks.set(c, q);
      }
      return q;
    };

  // ---------- a picture: rounded off towards its edges, and a light dot stands higher than a dark one ----------
  const made = new WeakMap(),
    ROUND = { wool: 8, hide: 7, feather: 7, cloth: 4, sack: 3 };

  const materialOf = (im, kind) => {
    let c = made.get(im);
    if (c) return c;
    const w = im.width,
      h = im.height,
      R = Math.min(ROUND[kind] || 2, Math.max(1, Math.min(w, h) / 2.4));
    c = pic(w, h, (g) => {
      g.drawImage(im, 0, 0);
      const q = g.getImageData(0, 0, w, h),
        d = q.data,
        far = new Float32Array(w * h),
        at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : far[y * w + x]);
      // how far in from the edge, there and back
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++)
          if (d[(y * w + x) * 4 + 3] > 60) far[y * w + x] = Math.min(at(x - 1, y) + 1, at(x, y - 1) + 1, at(x - 1, y - 1) + 1.4, at(x + 1, y - 1) + 1.4);
      for (let y = h - 1; y >= 0; y--)
        for (let x = w - 1; x >= 0; x--)
          far[y * w + x] = Math.min(far[y * w + x], at(x + 1, y) + 1, at(x, y + 1) + 1, at(x + 1, y + 1) + 1.4, at(x - 1, y + 1) + 1.4);
      for (let i = 0; i < w * h; i++) {
        const o = i * 4;
        if (!far[i]) {
          d[o + 3] = 0;
          continue;
        }
        const t = Math.min(1, far[i] / R),
          [r, m] = STUFF[kind] || guess(hex(d[o], d[o + 1], d[o + 2])),
          high = 0.3 + 0.36 * Math.sqrt(1 - (1 - t) ** 2) + (lum(d[o], d[o + 1], d[o + 2]) - 0.5) * (kind === 'wool' ? 0.34 : 0.24);
        d[o] = clamp(high, 0.05, 1) * 255;
        d[o + 1] = r * 255;
        d[o + 2] = m * 200;
        d[o + 3] = 255;
      }
      g.putImageData(q, 0, 0);
    });
    made.set(im, c);
    return c;
  };

  // ---------- a pen that’s told to draw things, and puts down what they’re made of. (shade: so nothing that only happens once happens twice) ----------
  const pen = { to: null, shade: 1, kind: null, fillStyle: '#000000', globalAlpha: 1 };
  pen.fillRect = (x, y, w, h) => {
    const q = ink(pen.fillStyle);
    if (!q) return;
    pen.to.fillStyle = q;
    pen.to.fillRect(x, y, w, h);
  };
  pen.drawImage = (im, ...r) => {
    if (im.width) pen.to.drawImage(materialOf(im, A.fleece.includes(im) ? 'wool' : im === A.balePercy ? 'sack' : pen.kind), ...r);
  };
  for (const k of ['save', 'restore', 'translate', 'scale', 'rotate', 'beginPath', 'rect', 'clip', 'fill']) pen[k] = (...a) => pen.to[k](...a);

  // ---------- the room: iron, boards and posts, without any light painted on them, and what they’re made of ----------
  const near = (d, o, L) => L.some((c) => Math.abs(d[o] - c[0]) + Math.abs(d[o + 1] - c[1]) + Math.abs(d[o + 2] - c[2]) < 22),
    IRON = ['#8f8276', '#7a6d64', '#665a54'].map(rgb),
    RUST = ['#9c6146', '#84503c'].map(rgb),
    CHALK = [rgb('#e6d8c0')],
    DAY = ['#ffe2b0', '#fff0cc', '#a9d3d6', '#ffd77a'].map(rgb),
    PLANK = ['#a5805f', '#8f6b4e', '#6d4f3a', '#c9a27a'].map(rgb),
    POST = ['#8a6045', '#b98a5c'].map(rgb),
    BEAM = ['#7a5238', '#a5784e', '#6b432c'].map(rgb),
    DARK = [rgb(OUT)];

  // where boots and wool have gone for eighty years, the boards are dark and shiny with the grease
  const worn = (x, y) => {
    let k = 0;
    for (const [[a, b], r] of [
      [H.STAND, 34],
      [H.MATE, 28],
      [H.GATE, 26],
      [H.TABLE, 46],
      [[160, 150], 30],
      [[132, 116], 26],
    ])
      k = Math.max(k, 1 - Math.hypot(x - a, (y - b - 6) * 1.7) / r);
    return clamp(k * 1.5, 0, 1);
  };

  const grain = (x, y, n) => hash((x / 7) | 0, y * 3 + n) * 0.6 + hash((x / 3) | 0, y * 5 + n) * 0.4 - 0.5;

  let rooms = null;
  const bare = () => {
    if (rooms) return rooms;
    const w = room.width,
      h = room.height,
      stuff = pic(w, h, (g) => g.fillRect(0, 0, w, h)),
      paint = pic(w, h, (g) => {
        g.drawImage(room, 0, 0);
        const q = g.getImageData(0, 0, w, h),
          d = q.data,
          M = stuff.getContext('2d'),
          m = M.getImageData(0, 0, w, h),
          e = m.data;
        for (let j = 0; j < h; j++)
          for (let i = 0; i < w; i++) {
            const x = i - 10,
              y = j - 12,
              o = (j * w + i) * 4,
              is = (L) => near(d, o, L),
              put = (c, k, high, rough, metal) => {
                if (c) for (const n of [0, 1, 2]) d[o + n] = clamp(c[n] * k, 0, 255);
                e[o] = clamp(high, 0, 1) * 255;
                e[o + 1] = rough * 255;
                e[o + 2] = metal === GLOWS ? GLOWS : metal * 200;
              },
              inside = x >= 0 && x < W,
              flap = Math.abs(x - H.CHUTE[0]) < 14 && y >= FL - 24 && y < FL + 3,
              door = Math.abs(x - H.DOOR[0]) < 15 && y >= HH - 2;
            if (door || (flap && is(DAY))) put(null, 1, 0.5, 0.8, GLOWS);
            else if (inside && y >= FL && y < HH && !flap) {
              // the floor. Every board a bit higher or lower than the next, rounded along its edges, nailed at its ends
              const r = ((y - FL) / 8) | 0,
                s = (y - FL) % 8,
                b = (x + r * 37) % 74,
                n = Math.floor((x + r * 37) / 74) + r * 9,
                g1 = grain(x, y, 1),
                k = worn(x, y),
                tone = 0.9 + hash(n, 3) * 0.2 + g1 * 0.16 - k * 0.12;
              if (s === 7) put([44, 27, 24], 1, 0.16, 0.95, 0);
              else if (b === 0) put([78, 50, 37], 1, 0.3, 0.9, 0);
              else if ((b === 3 || b === 71) && (s === 2 || s === 5)) put([98, 70, 54], 1, 0.6, 0.45, 0.4);
              else
                put(
                  [186, 134, 86],
                  // lit along its top edge, darker towards the next one, with the grain running down it
                  tone * (s === 0 ? 1.2 : s === 1 ? 1.06 : s > 4 ? 0.82 : 1) * (g1 > 0.3 ? 0.78 : g1 < -0.4 ? 1.1 : 1),
                  0.5 + hash(n, 5) * 0.05 + g1 * 0.05 * (1 - k * 0.6) - (s === 0 || s === 6 ? 0.06 : 0),
                  clamp(0.8 - k * 0.54 + g1 * 0.12, 0.2, 0.9),
                  0,
                );
            } else if (inside && y < FL && !flap && is(DAY)) put(null, 1, 0.5, 0.8, GLOWS);
            else if (inside && y >= 7 && y < FL - 23 && (is(IRON) || is(RUST) || is(CHALK))) {
              // corrugated iron, in sheets that lap over each other, spangled where it’s still bright and dull where it’s gone
              const wave = Math.cos(((x - 1) / 6) * Math.PI * 2),
                sheet = Math.floor(x / 52),
                lap = x % 52 < 2 ? 0.07 : 0,
                sp = hash((x / 2) | 0, (y / 3) | 0) - 0.5,
                high = 0.42 + wave * 0.17 + lap;
              if (is(CHALK)) put([250, 240, 220], 1, 0.6, 0.95, 0);
              else if (is(RUST)) put([128, 88, 66], 0.96 + sp * 0.14, high - 0.01, 0.92, 0.1);
              else if (x % 12 === 1 && (y === 12 || y === 36)) put([170, 166, 160], 1, high + 0.16, 0.35, 1);
              else put([146, 138, 130], (x % 6 < 1 ? 1.16 : x % 6 > 3 ? 0.8 : 1) * 0.92 + hash(sheet, 2) * 0.12 + sp * 0.12, high, 0.4 + sp * 0.12 + hash(sheet, 7) * 0.08, 0.72);
            } else if (inside && y >= FL - 23 && y < FL && is(PLANK)) {
              const s = (y - FL + 23) % 5,
                r = ((y - FL + 23) / 5) | 0,
                g1 = grain(x, y, 40);
              if (s === 4) put([70, 47, 35], 1, 0.3, 0.9, 0);
              else put([154, 106, 74], (0.92 + hash(r, 11) * 0.14 + g1 * 0.24) * (s === 0 ? 1.28 : s === 3 ? 0.76 : g1 > 0.3 ? 0.76 : 1), 0.52 + g1 * 0.07 - (s === 0 || s === 3 ? 0.05 : 0), 0.8 + g1 * 0.1, 0);
            } else if (inside && y < FL && y >= 0 && (is(POST) || is(BEAM))) {
              const g1 = y < 8 ? grain(x, y, 60) : grain(y, x, 60);
              put([150, 100, 64], (0.92 + g1 * 0.26) * (is([POST[1], BEAM[1]]) ? 1.34 : g1 > 0.28 ? 0.72 : 0.94), (y < 8 ? 0.84 - Math.abs(y - 3) * 0.03 : 0.74) + g1 * 0.06, 0.72 + g1 * 0.1, 0);
            } else {
              // everything else, by its colour: the shelf, the coat, the gear along the beam, the dark between things
              const c = hex(d[o], d[o + 1], d[o + 2]),
                l = lum(d[o], d[o + 1], d[o + 2]),
                [r, mt] = guess(c);
              put(null, 1, is(DARK) ? 0.3 : 0.5 + l * 0.34, r, mt);
            }
          }
        g.putImageData(q, 0, 0);
        M.putImageData(m, 0, 0);
      });
    return (rooms = [paint, stuff]);
  };

  Object.assign(picture, { bare, stuffPen: pen });
};
