// Outback: what everything’s made of. Beside the picture of a place goes a second one nobody sees (K.stuff), drawn at the same time by the same pens: red is how high each dot stands, green how rough it is, blue how much it’s metal. relight.js lights the place from the two.
P.parts.look.stuff = (light) => {
  const { A, can, clamp, K } = light,
    { rgb } = P;

  // 1: everything’s lit by what it’s made of. 0: the old way, which is also what you get if a computer can’t
  K.solid = 1;

  // [how rough, how much it’s metal]. Above 0.94 it’s fluffy, and catches the light round its edge
  const STUFF = {
      iron: [0.4, 0.8],
      steel: [0.33, 1],
      brass: [0.3, 0.9],
      glass: [0.14, 0],
      enamel: [0.34, 0],
      paint: [0.6, 0],
      roof: [0.46, 0.25],
      wood: [0.76, 0],
      polish: [0.38, 0],
      leaf: [0.58, 0],
      stone: [0.9, 0],
      rubber: [0.66, 0],
      cloth: [0.9, 0],
      hide: [0.58, 0],
      feather: [0.5, 0],
      wool: [1, 0],
      dust: [0.96, 0],
    },
    DULL = [0.8, 0],
    // what the colours everything’s painted with are made of (A.INK, and a few of their own on the train)
    INKS = {
      gal: 'iron',
      gold: 'brass',
      glass: 'glass',
      red: 'roof',
      green: 'paint',
      blue: 'paint',
      navy: 'paint',
      paint: 'enamel',
      cream: 'paint',
      white: 'paint',
      pink: 'paint',
      plum: 'cloth',
      brick: 'stone',
      stone: 'stone',
      grey: 'stone',
      wood: 'wood',
      leaf: 'leaf',
      rubber: 'rubber',
    },
    TRAIN = { HOG: 'polish', CEDAR: 'polish', PLUM: 'cloth', OLIVE: 'cloth' },
    ODD = {
      steel:
        '#b9bdbc #c9ccca #74787f #8d9198 #d9dbd8 #a9adb2 #6b7078 #dfe2de #55565e #777a80 #999b9d #b9bab6 #d6d5cb #d3d5d0 #e9e6da #6e717a #c3c5c4 #b4c0c4 #7d8a90',
      brass: '#e2b85a #ecc058 #d9a84a',
      glass: '#6fb0c4 #d4f0f0 #8fbcc0',
      wool: '#eadcc0 #fffaec #cdb58f',
      enamel: '#c9302a #b4452f #c9543c',
    },
    // things that give off light of their own
    FIRE = new Set('#ffd77a #ff9a3c #ff9a4c #ffb04a #fff6d0 #ffe08a #ffe9b0 #ffd880 #fff3c0'.split(' ')),
    GLOW = 255,
    WATER = 215;

  const exact = new Map(),
    known = [],
    learn = (c, s) => {
      if (!exact.has(c)) {
        exact.set(c, s);
        known.push([...rgb(c), s]);
      }
    },
    hex = (r, g, b) => '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1),
    teach = () => {
      for (const k in ODD) for (const c of ODD[k].split(' ')) learn(c, STUFF[k]);
      for (const [T, M] of [
        [A.INK || {}, INKS],
        [A.TRAIN || {}, TRAIN],
      ])
        for (const k in M) for (const q of T[k] || []) learn(typeof q === 'string' ? q : hex(...q), STUFF[M[k]]);
    };

  // what a colour’s most likely to be: the same as the nearest one that’s known, if there’s one near enough
  const near = new Map(),
    what = (r, g, b) => {
      const n = ((r >> 2) << 12) | ((g >> 2) << 6) | (b >> 2);
      let s = near.get(n);
      if (!s) {
        if (!known.length) teach();
        let d = 30;
        s = DULL;
        for (const q of known) {
          const e = Math.abs(q[0] - r) + Math.abs(q[1] - g) + Math.abs(q[2] - b);
          if (e < d) {
            d = e;
            s = q[3];
          }
        }
        near.set(n, s);
      }
      return s;
    },
    lum = (r, g, b) => (r * 0.3 + g * 0.59 + b * 0.11) / 255;

  // ---------- a plain box of one colour ----------
  const inks = new Map(),
    ink = (K.ink = (c) => {
      let q = inks.get(c);
      if (q === undefined) {
        q = null;
        if (/^#[0-9a-f]{6}$/i.test(c)) {
          const k = rgb(c),
            [r, m] = what(...k);
          q = `rgb(${Math.round(255 * (0.4 + lum(...k) * 0.26))},${Math.round(r * 255)},${FIRE.has(c) ? GLOW : Math.round(m * 200)})`;
        }
        inks.set(c, q);
      }
      return q;
    });

  // ---------- a picture: rounded off towards its edges, and a light dot stands higher than a dark one ----------
  const made = new WeakMap(),
    ROUND = { wool: 8, hide: 6, feather: 5, cloth: 3 };
  let room = 0; // (working one out takes a moment, so there’s only so much time for it in each picture. Until it’s done a thing’s lit flat)

  K.made = (im) => {
    const kind = im.coat,
      had = made.get(im);
    if (had) return had;
    if (room <= 0 || !im.width || !im.getContext) return null;
    const t0 = performance.now(),
      w = im.width,
      h = im.height,
      R = Math.min(ROUND[kind] || 2.4, Math.max(1, Math.min(w, h) / 2.4)),
      [c, g] = can(w, h);
    g.drawImage(im, 0, 0);
    const q = g.getImageData(0, 0, w, h),
      d = q.data,
      W = w + 2,
      far = new Float32Array(W * (h + 2));
    // how far in from the edge, there and back. (One dot of nothing all the way round)
    for (let y = 0, i = W + 1, o = 3; y < h; y++, i += 2)
      for (let x = 0; x < w; x++, i++, o += 4) if (d[o] > 60) far[i] = Math.min(far[i - 1] + 1, far[i - W] + 1, far[i - W - 1] + 1.4, far[i - W + 1] + 1.4);
    for (let y = h - 1, i = W * (h + 1) - 2; y >= 0; y--, i -= 2)
      for (let x = w - 1; x >= 0; x--, i--) if (far[i]) far[i] = Math.min(far[i], far[i + 1] + 1, far[i + W] + 1, far[i + W + 1] + 1.4, far[i + W - 1] + 1.4);
    const own = STUFF[kind],
      deep = kind === 'wool' ? 0.34 : 0.24;
    for (let y = 0, i = W + 1, o = 0; y < h; y++, i += 2)
      for (let x = 0; x < w; x++, i++, o += 4) {
        if (!far[i]) {
          d[o + 3] = 0;
          continue;
        }
        const t = Math.min(1, far[i] / R),
          [r, m] = own || what(d[o], d[o + 1], d[o + 2]);
        d[o] = clamp(0.3 + 0.3 * Math.sqrt(1 - (1 - t) ** 2) + (lum(d[o], d[o + 1], d[o + 2]) - 0.5) * deep, 0.05, 1) * 255;
        d[o + 1] = r * 255;
        d[o + 2] = m * 200;
        d[o + 3] = 255;
      }
    g.putImageData(q, 0, 0);
    made.set(im, c);
    room -= performance.now() - t0;
    return c;
  };

  // ---------- the second picture ----------
  const [sheet, sg] = can(8, 8);
  let on = 0;

  // a new one, for a place this big
  K.fresh = (vw, vh) => {
    on = K.solid && !K.mute && K.lightable();
    room = K.first ? 50 : 2.5;
    K.dark = null;
    K.stuff = null;
    if (!on) return;
    if (sheet.width !== vw || sheet.height !== vh) {
      sheet.width = vw;
      sheet.height = vh;
    }
    sg.setTransform(1, 0, 0, 1, 0, 0);
    sg.globalAlpha = 1;
    sg.globalCompositeOperation = 'source-over';
    sg.imageSmoothingEnabled = false;
    sg.clearRect(0, 0, vw, vh);
  };

  // what a pen draws on beside g: in the same place, at the same size. Nothing, if it’s the old light
  K.beside = (g) => {
    K.stuff = null;
    if (!on) return null;
    sg.setTransform(g.getTransform());
    return (K.stuff = sg);
  };

  // a thing that’s just been drawn that strongly, put on the second picture too. r: where
  K.stamp = (im, strong, r) => {
    const q = K.made(im);
    if (!q) return;
    // (gone thin because you’re behind it: no shine, but no puddles through it either)
    sg.globalAlpha = strong > 0.55 ? 1 : 0.42;
    sg.drawImage(q, ...r);
    sg.globalAlpha = 1;
  };

  // where the shadows are, and what they do to the colour of the ground: where the sun doesn’t get, nothing shines
  K.shaded = (g, im, x, y, ink, d) => {
    if (!on) return;
    sg.setTransform(g.getTransform());
    sg.globalAlpha = 0.3;
    sg.drawImage(im, x, y);
    sg.globalAlpha = 1;
    // rugs and carpet, laid over that: they don’t shine, whatever the floor’s like
    for (const r of K.rugs || []) {
      sg.clearRect(...r);
      sg.fillStyle = 'rgba(90,240,0,0.5)';
      sg.fillRect(...r);
    }
    K.rugs = null;
    K.dark = rgb(ink).map((v) => (1 - 0.8 * d * (1 - v / 255)) * (1 - 0.3 * d * (1 - v / 255)) ** 3);
  };

  K.WATER = WATER;
  Object.assign(light, { stuffSheet: sheet, GLOW, WATER });
};
