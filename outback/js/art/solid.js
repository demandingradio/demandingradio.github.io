// Outback: THE RULE FOR EVERY PICTURE, and the tools that keep to it. Seen from above and in front, so a thing shows its top and its front at once. Lit from the top left, so left is lighter and right is darker.
// Whatever sticks out throws a shadow on what’s under it. Nothing ends in a hard line where it meets the ground. A.solid(w, h, (s) => …) makes a picture; s has the tools, and more are added by solid-building and solid-things.
P.parts.artMore.solid = (art) => {
  const { can } = art;
  const { rgb, clamp } = P;

  // colours, dark to light. Every surface picks from one of these by how much light it gets
  const shades = (...c) => c.map(rgb),
    INK = {
      gal: shades('#55565e', '#777a80', '#999b9d', '#b9bab6', '#d6d5cb', '#ecebe0'),
      red: shades('#5c231f', '#7d3329', '#9c4433', '#bb5940', '#d67452', '#ec9a74'),
      grey: shades('#4f4440', '#6c5e56', '#87776c', '#a29184', '#bcab9b', '#d4c5b3'),
      cream: shades('#8a6a50', '#b08f6c', '#d0b48c', '#e8d3a8', '#f6e6c2', '#fff6dc'),
      blue: shades('#4c5f62', '#6a8082', '#88a09f', '#a8bfbb', '#c5d6d1', '#dfeae4'),
      pink: shades('#7e4c44', '#a56d60', '#c48d7c', '#dcab98', '#eec7b4', '#fae0d0'),
      white: shades('#857a72', '#ada196', '#cfc4b6', '#e8dfd0', '#f7f0e4', '#fffdf6'),
      brick: shades('#54281f', '#753a2b', '#95503a', '#b1674a', '#c98262', '#e0a382'),
      stone: shades('#7c6046', '#a08160', '#c0a07a', '#d9bd94', '#ecd6b0', '#f8eaca'),
      wood: shades('#43291f', '#64402e', '#865a3f', '#a87853', '#c7996d', '#e2bd90'),
      green: shades('#1f3a30', '#2f5546', '#40705c', '#558c74', '#77aa90', '#a2c9b0'),
      navy: shades('#1f2f50', '#2e4670', '#3f5f8f', '#567bab', '#7a9dc6', '#a9c4e0'),
      paint: shades('#5c1f1a', '#83302a', '#b0432f', '#cf5e46', '#e58364', '#f6ae8e'),
      plum: shades('#33284c', '#4b3d6b', '#665689', '#8372a6', '#a596c2', '#c9bedd'),
      glass: shades('#2c4654', '#42697a', '#6494a0', '#8fbcc0', '#bddcd5', '#eaf7ec'),
      dark: shades('#1c1218', '#281a20', '#35242a', '#453036', '#584046', '#6d5358'),
      rubber: shades('#1d171c', '#2a2329', '#393138', '#4c434a', '#645a60', '#81767a'),
      leaf: shades('#26402c', '#355838', '#4b7443', '#6b9450', '#93b364', '#c0d284'),
      gold: shades('#7a5220', '#a8752c', '#d09a3c', '#ecc058', '#fadd85', '#fff2ba'),
    },
    OUT = '#3f2824';

  const seen = new Map(),
    col = (c) => {
      if (typeof c !== 'string') return c;
      let q = seen.get(c);
      if (!q) seen.set(c, (q = rgb(c)));
      return q;
    };

  const tools = {}; // what every s can do: (s, …) => …

  const solid = (w, h, f, seed = 1) => {
    const [c, g] = can(w, h),
      im = g.createImageData(w, h),
      d = im.data,
      s = { w, h, rnd: P.dice(seed * 7 + 11), windows: [] };
    // s.up: measure from this far down, so a roof can go up past nought
    s.up = 0;
    const at = (x, y) => ((y += s.up), x >= 0 && y >= 0 && x < w && y < h ? ((y | 0) * w + (x | 0)) * 4 : -1);
    s.on = (x, y) => {
      const i = at(x, y);
      return i >= 0 && d[i + 3] > 0;
    };
    s.dot = (x, y, q) => {
      const i = at(x, y);
      if (i < 0) return;
      const k = col(q);
      d[i] = k[0];
      d[i + 1] = k[1];
      d[i + 2] = k[2];
      d[i + 3] = 255;
    };
    s.wipe = (x, y) => {
      const i = at(x, y);
      if (i >= 0) d[i + 3] = 0;
    };
    s.box = (x, y, a, b, q) => {
      for (let j = Math.round(y); j < Math.round(y + b); j++) for (let i = Math.round(x); i < Math.round(x + a); i++) s.dot(i, j, q);
    };
    // one dot of a surface: which colours, and how much light, 0 to 1. mess: how rough the step from one colour to the next is
    s.lit = (x, y, R, v, mess = 0.55) => s.dot(x, y, R[clamp((v * R.length + P.DITH(x, y) * mess) | 0, 0, R.length - 1)]);
    // a whole surface: only where inside(x, y) says so
    s.face = (x, y, a, b, R, v, inside) => {
      for (let j = Math.floor(y); j < y + b; j++)
        for (let i = Math.floor(x); i < x + a; i++) if (!inside || inside(i, j)) s.lit(i, j, R, typeof v === 'number' ? v : v(i, j));
    };
    // shadow falling on what’s already there. k: how dark, 0 to 1
    s.dim = (x, y, k = 0.42) => {
      const i = at(x, y);
      if (i < 0 || !d[i + 3]) return;
      d[i] *= 1 - k;
      d[i + 1] *= 1 - k * 1.12;
      d[i + 2] *= 1 - k * 0.88;
    };
    // a colour laid thinly over what’s there: light on glass
    s.wash = (x, y, a, b, q, k) => {
      const c = col(q);
      for (let j = 0; j < b; j++)
        for (let i = 0; i < a; i++) {
          const o = at(x + i, y + j);
          if (o >= 0 && d[o + 3]) for (const n of [0, 1, 2]) d[o + n] += (c[n] - d[o + n]) * k;
        }
    };
    // a band of it, with its bottom edge broken up
    s.shadow = (x, y, a, b, k = 0.42) => {
      for (let j = 0; j < b + 1; j++) for (let i = 0; i < a; i++) if (j < b || ((x + i + y) & 1) === 0) s.dim(x + i, y + j, j < b ? k : k * 0.7);
    };
    for (const k in tools) s[k] = (...a) => tools[k](s, ...a);
    f(s);
    const up = s.up;
    s.up = 0;
    // the line round the outside: along the top and the sides, never along the bottom
    const a0 = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) a0[i] = d[i * 4 + 3] ? 1 : 0;
    const on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && a0[y * w + x];
    if (!s.bare)
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) if (!on(x, y) && (on(x, y + 1) || on(x - 1, y) || on(x + 1, y) || (s.under && on(x, y - 1)))) s.dot(x, y, s.line || OUT);
    g.putImageData(im, 0, 0);
    c.windows = s.windows.map(([x, y, a, b]) => [x, y + up, a, b]); // what lights up at night
    if (up) c.up = up;
    if (s.sign) c.sign = [s.sign[0], s.sign[1] + up, s.sign[2]]; // [middle, top, which look]: where the name goes
    if (s.smoke) c.smoke = s.smoke; // [x, y]: the top of a chimney with a fire under it
    if (s.deep) c.deep = s.deep; // how far back it goes: its shadow is thrown from all of that
    return c;
  };

  solid.tools = tools; // (for the insides: interior-kit.js adds to them)
  Object.assign(art, { solid, tools, INK, shades });
};
