// Outback: the jigsaw in the games car of the train at Longwater. You put the last piece in, the picture comes up close, and you go into it: back to Carriage, the game this one’s inside.
P.parts.game.jigsaw = (game) => {
  const { A, G, g, keep, S, snd, T, TRAIN } = game;

  // the picture on it: a train in the snow, with the bits and the lines between them
  const W = 264,
    H = 176,
    BIT = 22,
    GAP = [6, 4];
  let picture = null,
    lines = null,
    piece = null;

  // which way the knob goes on the edge between two bits, and how far out the edge is at t along it
  const knob = (t, n) => (Math.abs(t - 11) < 3.4 ? (P.hash(n, 5) > 0.5 ? 1 : -1) * Math.sqrt(12 - (t - 11) ** 2) * 1.2 : 0),
    bitAt = (x, y) => {
      let i = Math.floor(x / BIT),
        j = Math.floor(y / BIT);
      const at = (v, n) => Math.round(v * BIT + n),
        L = (a, b) => (a > 0 && a < W / BIT ? at(a, knob(y - b * BIT, a * 31 + b)) : a * BIT),
        U = (a, b) => (b > 0 && b < H / BIT ? at(b, knob(x - a * BIT, a * 17 + b * 57 + 400)) : b * BIT);
      if (x < L(i, j)) i--;
      else if (x >= L(i + 1, j)) i++;
      else if (y < U(i, j)) j--;
      else if (y >= U(i, j + 1)) j++;
      return i + j * 100;
    };

  const make = () => {
    const { hash, DITH } = P,
      INK = A.INK,
      sh = A.TRAIN,
      SNOW = ['#8fa6c0', '#acc0d4', '#c8d8e4', '#e0eaf0', '#f2f8fa', '#ffffff'].map(P.rgb),
      SKY = ['#5c8cb8', '#74a4c8', '#90bcd6', '#b0d2e0', '#d0e4e6', '#ecf0e4'].map(P.rgb),
      ROCK = ['#3c4a5c', '#4e6072', '#667a8a', '#8496a2', '#a4b2ba', '#c8d2d6'].map(P.rgb),
      PINE = ['#16302c', '#204038', '#2c5446', '#3c6a54', '#5a8468', '#c8dce0'].map(P.rgb);
    picture = A.solid(
      W,
      H,
      (s) => {
        s.bare = 1;
        const peak = (x, m, w, h) => h * Math.max(0, 1 - Math.abs(x - m) / w);
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) s.lit(x, y, SKY, 0.1 + y / 90, 0.5);
        for (let x = 0; x < W; x++) {
          const n = Math.sin(x / 5) * 2 + Math.sin(x / 11 + 2) * 3 + hash(x >> 1, 3) * 3,
            t = Math.max(peak(x, 58, 74, 74), peak(x, 142, 88, 92), peak(x, 224, 66, 66)) + n;
          for (let y = Math.round(108 - t); y < 112; y++) {
            const m = [58, 142, 224].sort((a, b) => Math.abs(a - x) - Math.abs(b - x))[0],
              face = x < m + Math.sin(y / 7) * 5,
              deep = y - (108 - t),
              snow = deep < 16 + Math.sin(x / 3) * 7 + (hash(x >> 1, y >> 2) - 0.5) * 10;
            s.lit(x, y, snow ? SNOW : ROCK, (face ? 0.86 : 0.36) + (hash(x >> 1, y >> 1) - 0.5) * 0.22 - deep / 400, 0.4);
          }
        }
        const pine = (x, y, h) => {
          for (let j = 0; j < h; j++) {
            const w = ((j % 5) + j * 0.7) * 0.42 + 0.6;
            for (let i = -w; i <= w; i++)
              s.lit(Math.round(x + i), y - h + j, PINE, i < -w * 0.3 && j % 5 < 2 ? 0.98 : 0.5 - (i / w) * 0.28 - (j % 5 === 4 ? 0.2 : 0), 0.3);
          }
        };
        for (let y = 100; y < H; y++)
          for (let x = 0; x < W; x++) if (y > 108 + Math.sin(x / 40) * 5) s.lit(x, y, SNOW, 0.84 - (y - 108) / 210 + Math.sin(x / 26 + y / 9) * 0.1, 0.5);
        for (let i = 0; i < 46; i++) pine(hash(i, 1) * W, 112 + hash(i, 2) * 8, 12 + hash(i, 4) * 9);
        // a stone bridge, and the train on it
        for (let y = 141; y < 171; y++)
          for (let x = 0; x < W; x++) {
            const a = ((x + 8) % 44) - 22,
              hole = y > 149 && Math.hypot(a, Math.min(0, y - 163) * 1.2) < 16;
            if (hole) s.lit(x, y, ROCK, a < 0 ? 0.02 : 0.16, 0.2);
            else
              s.lit(
                x,
                y,
                INK.stone,
                y < 143 ? 0.98 : 0.56 - ((x + ((y / 5) | 0) * 5) % 11 === 0 || y % 5 === 0 ? 0.2 : 0) + (hash(x >> 2, y >> 2) - 0.5) * 0.14,
                0.2,
              );
          }
        const body = (x0, w, n) => {
          for (let x = x0; x < x0 + w; x++) {
            for (let y = 117; y < 122; y++) s.lit(x, y, SNOW, y < 119 ? 0.95 : 0.4, 0);
            for (let y = 122; y < 137; y++)
              s.lit(x, y, y > 123 && y < 131 ? INK.cream : INK.paint, y === 131 ? 0.9 : 0.42 - (y === 136 ? 0.2 : 0) + (x === x0 ? 0.2 : 0), 0);
            for (let y = 137; y < 141; y++) if ((x - x0) % 12 < 8) s.lit(x, y, sh.INKY, 0.3, 0);
          }
          for (let x = x0 + 4; x < x0 + w - 6; x += 8) if (n) (s.box(x, 125, 5, 4, '#ffd880'), s.box(x, 125, 5, 1, '#a8752c'));
        };
        for (let i = 0; i < 4; i++) body(-6 + i * 53, 51, 1);
        body(206, 40, 0);
        for (let i = 0; i < 11; i++) for (let y = 119 + (i * i) / 9; y < 138; y++) s.lit(246 + i, y | 0, INK.paint, 0.4, 0);
        s.box(237, 124, 8, 5, '#42697a');
        s.box(253, 132, 3, 3, '#fff2ba');
        for (let i = 0; i < 14; i++) pine(6 + hash(i, 8) * 252, H + 4 + hash(i, 9) * 10, 22 + hash(i, 6) * 14);
      },
      31,
    );
    const src = picture.getContext('2d').getImageData(0, 0, W, H).data,
      want = GAP[0] + GAP[1] * 100,
      [c, q] = A.can(W, H),
      im = q.createImageData(W, H),
      [c2, q2] = A.can(BIT * 2, BIT * 2),
      one = q2.createImageData(BIT * 2, BIT * 2);
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const b = bitAt(x, y),
          o = (y * W + x) * 4,
          edge = bitAt(x + 1, y) !== b || bitAt(x, y + 1) !== b,
          light = bitAt(x - 1, y) !== b || bitAt(x, y - 1) !== b;
        if (b === want) {
          // the hole, with the table in it, and the piece that goes there
          im.data.set([79, 40, 34, 255], o);
          const p = ((y - GAP[1] * BIT + BIT / 2) * BIT * 2 + x - GAP[0] * BIT + BIT / 2) * 4;
          for (const n of [0, 1, 2]) one.data[p + n] = Math.min(255, src[o + n] * (edge ? 0.7 : light ? 1.16 : 1));
          one.data[p + 3] = 255;
        } else if (edge) im.data.set([50, 26, 34, 96], o);
        else if (light) im.data.set([255, 250, 230, 60], o);
      }
    q.putImageData(im, 0, 0);
    q2.putImageData(one, 0, 0);
    lines = c;
    piece = c2;
  };

  // where Carriage is: round this game if it was opened from there, beside it if they’re kept together, or where it lives
  const HOME = 'https://mondayjeffrey.com/carriage/';
  let beside = null;
  const look = () => {
    if (beside !== null || TRAIN || !/^http/.test(location.protocol)) return;
    beside = '';
    const u = new URL('../carriage/index.html', location.href).href;
    fetch(u, { method: 'HEAD' }).then(
      (r) => r.ok && (beside = u),
      () => {},
    );
  };
  const away = () => {
    if (TRAIN && window.parent !== window) {
      // the same as getting up from the picture in Carriage
      const w = window.parent;
      w.dispatchEvent(new w.KeyboardEvent('keydown', { code: 'KeyQ', key: 'q', bubbles: true, cancelable: true }));
    } else game.jigsaw.go(beside || HOME);
  };

  const begin = () => {
    if (!picture) make();
    look();
    G.note = G.voice = null;
    G.jig = { t: 0, ph: 'in' };
    snd.paper();
  };

  const T0 = { in: 0.5, piece: 1.1, hold: 0.7, zoom: 1.7, gone: 1.2 };
  const tick = (dt) => {
    const J = G.jig;
    game.tap = game.lef = 0;
    J.t += dt;
    if (J.t < T0[J.ph]) return;
    J.t = 0;
    if (J.ph === 'in') J.ph = 'piece';
    else if (J.ph === 'piece') {
      J.ph = 'hold';
      snd.tock();
    } else if (J.ph === 'hold') J.ph = 'zoom';
    else if (J.ph === 'zoom') {
      J.ph = 'gone';
      if (S.sold && !S.tour) keep();
      away();
    } else {
      // if you ever come back, you’re standing by the table
      G.jig = null;
      T.t = 0;
    }
  };

  const draw = () => {
    const J = G.jig;
    if (!J) return;
    const { vw, vh } = game,
      soft = (k) => k * k * (3 - 2 * k),
      k = Math.min(1, J.t / T0[J.ph]),
      up = J.ph === 'in' ? soft(k) : 1,
      z = J.ph === 'zoom' ? 1 + soft(k) * 5 : J.ph === 'gone' ? 6 : 1,
      fit = Math.min(1, (vw - 12) / W, (vh - 12) / H);
    g.fillStyle = `rgba(28,16,24,${0.72 * up})`;
    g.fillRect(0, 0, vw, vh);
    g.save();
    g.imageSmoothingEnabled = false;
    // in towards the train on its bridge
    g.translate(vw / 2, vh / 2 + (1 - up) * vh);
    g.scale(fit * z, fit * z);
    const sl = J.ph === 'zoom' ? soft(k) : J.ph === 'gone' ? 1 : 0;
    g.translate(-W / 2 - sl * 26, -H / 2 - sl * 38);
    g.fillStyle = '#4f2822';
    g.fillRect(-5, -5, W + 10, H + 10);
    g.fillStyle = '#8f4e34';
    g.fillRect(-4, -4, W + 8, H + 8);
    g.drawImage(picture, 0, 0);
    const done = J.ph === 'zoom' || J.ph === 'gone';
    if (!done) g.drawImage(lines, 0, 0);
    if (J.ph === 'in' || J.ph === 'piece' || J.ph === 'hold') {
      const q = J.ph === 'piece' ? soft(Math.max(0, k * 1.3 - 0.3)) : J.ph === 'hold' ? 1 : 0,
        x = GAP[0] * BIT - BIT / 2,
        y = GAP[1] * BIT - BIT / 2;
      if (q < 1) {
        g.globalAlpha = 0.3;
        g.fillStyle = '#1c1018';
        g.fillRect(Math.round(x + (1 - q) * 74 + 12 + (1 - q) * 4), Math.round(y + (1 - q) * 52 + 14 + (1 - q) * 5), BIT, BIT);
        g.globalAlpha = 1;
      }
      g.drawImage(piece, Math.round(x + (1 - q) * 74), Math.round(y + (1 - q) * 52));
    }
    g.restore();
    if (J.ph === 'zoom' || J.ph === 'gone') {
      g.fillStyle = `rgba(255,250,240,${J.ph === 'gone' ? 1 : Math.max(0, k * 2 - 1)})`;
      g.fillRect(0, 0, vw, vh);
    }
  };

  game.jigsaw = { begin, tick, draw, go: (u) => location.assign(u) };
};
