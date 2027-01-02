// Outback: Vern’s truck, standing in the yard: as big beside your ute as it ought to be. Canvas over hoops at the back, a round-nosed cream cab in front. Made in blocks, so it can be drawn from any side.
P.parts.artCountry.vernTruck = (country) => {
  const { A } = country,
    { can } = A,
    { BAYER, hash } = P,
    L = 112,
    W = 44,
    H = 56;

  // every colour it’s painted, by number, so a picture of it’s quick to make (they’re made as it turns)
  const PAINT = [null],
    number = {},
    numbered = (c) => number[c] || ((number[c] = PAINT.length), PAINT.push([1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16))), number[c]);

  // what’s at each spot: nose at the far end of u, v across, z up
  const blocks = () => {
    const V = new Uint8Array(L * W * H),
      set = (u, v, z, c) => {
        if (u >= 0 && v >= 0 && z >= 0 && u < L && v < W && z < H) V[(z * W + v) * L + u] = numbered(c);
      },
      box = (u0, v0, z0, u1, v1, z1, c) => {
        for (let z = z0; z <= z1; z++) for (let v = v0; v <= v1; v++) for (let u = u0; u <= u1; u++) set(u, v, z, typeof c === 'function' ? c(u, v, z) : c);
      },
      wheel = (u0, v0, v1) => {
        for (let z = 0; z < 18; z++)
          for (let u = -9; u <= 9; u++) {
            const d = Math.hypot(u, z - 8.5);
            if (d > 9) continue;
            for (let v = v0; v <= v1; v++) {
              const out = v === v0 || v === v1;
              set(u0 + u, v, z, d > 5 || !out ? (d > 8 && (u + z) % 3 === 0 ? '#4b3f3f' : '#2f2729') : d > 4 ? '#1f191b' : d > 1.6 ? '#e6d6b2' : '#8d8478');
            }
          }
      };
    // underneath, and the tray
    box(2, 9, 9, 108, 34, 12, '#3a3032');
    box(0, 1, 13, 66, 42, 17, (u, v, z) => (z === 17 || u % 16 === 0 ? '#8a6246' : '#6f4c38'));
    box(0, 1, 14, 0, 42, 15, '#c6cac8');
    for (const v of [3, 38]) box(0, v, 11, 0, v + 2, 13, '#c9543c');
    // canvas, pulled tight over its hoops and laced along the bottom
    for (let u = 1; u <= 65; u++)
      for (let v = 1; v <= 42; v++) {
        const e = Math.abs(v - 21.5) / 20.5,
          hoop = u % 16 === 1,
          top = Math.round(53 - e ** 3 * 9 - (hoop ? 0 : Math.sin(((u % 16) / 16) * Math.PI) * 1.4));
        for (let z = 18; z <= top; z++) {
          const edge = v === 1 || v === 42 || u === 1 || u === 65 || z > top - 2;
          if (!edge) {
            set(u, v, z, '#5f7d68');
            continue;
          }
          const fold = hash(u >> 1, v >> 2) > 0.8 ? 0.93 : 1,
            c = z < 20 ? (u % 4 ? '#55705e' : '#e9dcbc') : z > 27 && z < 33 && (v === 1 || v === 42) && u > 8 && u < 59 ? '#ecdcb6' : hoop ? '#9ab79f' : '#7d9f88';
          set(u, v, z, fold < 1 ? '#74957f' : c);
        }
      }
    box(1, 14, 20, 1, 29, 46, '#3d4f44'); // the back’s open a bit
    // the cab
    for (let u = 69; u <= 88; u++)
      for (let v = 3; v <= 40; v++)
        for (let z = 11; z <= 45; z++) {
          const e = Math.abs(v - 21.5) / 18.5,
            slope = z > 30 ? (z - 30) * 0.34 : 0,
            top = 45 - e ** 4 * 4 - (u < 71 ? 1 : 0);
          if (u > 88 - slope || z > top) continue;
          const side = v <= 4 || v >= 39,
            glassSide = side && z > 29 && z < 40 && u > 72 && u < 84 - (z - 30) * 0.3,
            glassFront = u > 87 - slope - 1.4 && z > 30 && z < 41 && e < 0.86 && Math.abs(v - 21.5) > 0.8,
            glassBack = u === 69 && z > 31 && z < 40 && e < 0.6;
          let c = z > 41 ? '#fff3d6' : '#f1e3c2';
          if (glassSide || glassFront || glassBack) c = (u + z + v) % 17 < 4 ? '#bfe0dc' : z > 36 ? '#5d8b99' : '#6d9aa6';
          else if (side && z > 13 && (u === 71 || u === 86)) c = '#bfa884';
          else if (side && z === 25 && u > 73 && u < 78) c = '#8d9198';
          else if (z === 27 || z === 28) c = '#4f7562';
          else if (z < 15) c = '#d2ae84';
          set(u, v, z, c);
        }
    // mirrors out on their arms
    for (const v of [0, 43]) box(83, v, 31, 84, v, 37, '#d9dad4');
    // the nose: rounded, with a guard over each front wheel
    for (let u = 88; u <= 108; u++)
      for (let v = 2; v <= 41; v++)
        for (let z = 10; z <= 30; z++) {
          const e = Math.abs(v - 21.5),
            r = (u - 88) / 20,
            bonnet = e < 13.5 - r ** 3 * 3 && z <= 29 - r * r * 4 - (e / 13) ** 4 * 4,
            guard = e > 11 && z <= 22 - ((u - 97) / 12) ** 2 * 7 && z > 11;
          if (!bonnet && !guard) continue;
          const grille = u >= 107 && e < 9 && z < 25;
          set(u, v, z, grille ? (v % 3 ? '#4a4446' : '#d9dad4') : bonnet && e < 0.8 ? '#fffaf0' : z === 27 && bonnet && e > 11 ? '#4f7562' : guard && !bonnet ? '#4f7562' : '#ecdcb8');
        }
    for (const v of [6, 33]) box(106, v, 17, 109, v + 4, 21, (u) => (u === 109 ? '#fff2b0' : '#c6cac8'));
    box(109, 1, 10, 111, 42, 13, (u, v, z) => (z === 13 ? '#eef0ea' : '#9b9ea2'));
    for (const v of [13, 29]) box(110, v, 13, 111, v + 1, 24, '#c6cac8');
    box(110, 13, 23, 111, 30, 24, '#eef0ea');
    for (const u of [18, 97])
      for (const [a, b] of [
        [1, 6],
        [37, 42],
      ])
        wheel(u, a, b);
    return V;
  };

  let V = null;
  const made = [],
    WIDE = 132,
    TALL = 128,
    LOW = 82; // how far down the picture the middle of it stands

  // a: which way it points, 32 to the circle, 0 to the right
  A.vernTruck = (a) => {
    if (made[a]) return made[a];
    V ||= blocks();
    const th = (a / 32) * Math.PI * 2,
      co = Math.cos(th),
      si = Math.sin(th),
      at = (u, v, z) => (u < 0 || v < 0 || z >= H || u >= L || v >= W ? 0 : V[(z * W + v) * L + u]),
      SIDES = [
        [1, 0, co, si],
        [-1, 0, -co, -si],
        [0, 1, -si, co],
        [0, -1, si, -co],
      ].sort((p, q) => q[3] - p[3]),
      data = new ImageData(WIDE, TALL),
      px = data.data,
      dust = PAINT[numbered('#c98a5c')],
      dot = (i, q, k) => {
        for (let n = 0; n < 3; n++) px[i * 4 + n] = q[n] * k;
        px[i * 4 + 3] = 255;
      };
    for (let sy = 0; sy < TALL; sy++)
      for (let sx = 0; sx < WIDE; sx++) {
        const rx = sx - WIDE / 2;
        for (let z = H - 1; z >= 0; z--) {
          const ry = (sy + z * 0.9 - LOW) / 0.72,
            u = Math.floor(rx * co + ry * si + L / 2),
            v = Math.floor(-rx * si + ry * co + W / 2),
            q = at(u, v, z);
          if (!q) continue;
          // the top of something, or whichever of its sides you can see: lit from the left
          let k = 1.1;
          if (at(u, v, z + 1)) {
            const s = SIDES.find((p) => p[3] > -0.05 && !at(u + p[0], v + p[1], z)) || SIDES[0];
            k = 0.86 - s[2] * 0.2 - (z < 20 ? (20 - z) * 0.008 : 0);
            // under the lip of whatever sticks out above it
            for (let n = 1; n < 5; n++) if (at(u + s[0] * 2, v + s[1] * 2, z + n)) k -= 0.035;
          }
          k = Math.round((k + (BAYER[(sy & 3) * 4 + (sx & 3)] / 16 - 0.5) * 0.05) * 14) / 14;
          dot(sy * WIDE + sx, z < 15 && z > 8 && hash(u >> 1, z + v) > 0.62 ? dust : PAINT[q], k);
          break;
        }
      }
    // and a dark line all round it
    const on = (x, y) => x >= 0 && y >= 0 && x < WIDE && y < TALL && px[(y * WIDE + x) * 4 + 3] === 255,
      line = [];
    for (let y = 0; y < TALL; y++)
      for (let x = 0; x < WIDE; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) line.push(y * WIDE + x);
    for (const i of line) dot(i, [51, 32, 30], 1);
    // trimmed to what’s there, the same off each side, so its shadow starts at its wheels
    let edge = 0,
      top = TALL,
      low = 0;
    for (let y = 0; y < TALL; y++)
      for (let x = 0; x < WIDE; x++)
        if (on(x, y)) {
          edge = Math.max(edge, Math.abs(x - WIDE / 2 + 0.5) + 0.5);
          top = Math.min(top, y);
          low = y;
        }
    const [c, g] = can(edge * 2, low + 1 - top);
    g.putImageData(data, edge - WIDE / 2, -top);
    c.low = low - LOW; // from its middle down to its wheels
    // the ground it covers: its shadow’s that shape, pulled out away from the sun
    const [f, fg] = can(WIDE, TALL);
    for (let y = 0; y < TALL; y++)
      for (let x = 0; x < WIDE; x++) {
        const rx = x - WIDE / 2,
          ry = (y - LOW) / 0.72;
        if (Math.abs(rx * co + ry * si) < L / 2 - 3 && Math.abs(-rx * si + ry * co) < W / 2 - 1) fg.fillRect(x, y, 1, 1);
      }
    c.plan = { im: f, x: WIDE / 2, y: LOW + c.low, high: 46 };
    return (made[a] = c);
  };
};
