// Outback: what makes a room look lived in: everything nailed up and hung off the ceiling at the pub, the poker machine going round, and the church’s arch, banners, boards and roof beams.
P.parts.roomsDraw.trimmings = (picture) => {
  const { box, F, hang, hash, OUT, S, stand, T, time, ui } = picture;

  // a sign with words on it: a board with a lit edge, and its shadow on the wall
  const sign = (g, s, x, y) => {
    const w = ui.wide(s) + 10;
    box(g, x + 3, y + 3, w, 14, 'rgba(42,16,26,.46)');
    box(g, x, y, w, 14, '#2a1316');
    box(g, x + 1, y + 1, w - 2, 12, '#9c5f3a');
    box(g, x + 1, y + 1, w - 2, 1, '#fbdca4');
    box(g, x + 1, y + 1, 1, 12, '#e4ae72');
    box(g, x + 2, y + 2, w - 4, 10, '#6b3a28');
    box(g, x + 3, y + 3, w - 5, 9, '#f5dfae');
    box(g, x + 3, y + 3, w - 5, 1, '#cf9f66');
    ui.ink(g, s, x + 5, y + 3, '#5b2a22', { x, y, w, h: 14 });
    return w;
  };

  // ---------- the reels: what each picture on them looks like, seven dots by seven ----------
  const REEL = {
    sheep: (g, x, y) => (
      box(g, x, y + 2, 4, 3, '#fff6e0'),
      box(g, x + 3, y + 1, 1, 2, '#3a2430'),
      box(g, x, y + 5, 1, 1, '#3a2430'),
      box(g, x + 3, y + 5, 1, 1, '#3a2430')
    ),
    boot: (g, x, y) => (box(g, x, y + 1, 2, 4, '#7a4630'), box(g, x, y + 4, 4, 2, '#7a4630')),
    beer: (g, x, y) => (box(g, x, y + 2, 3, 4, '#e2a83c'), box(g, x, y + 1, 3, 1, '#fffaf0'), box(g, x + 3, y + 3, 1, 2, '#c98a3c')),
    ute: (g, x, y) => (box(g, x, y + 3, 4, 2, '#4f7c9a'), box(g, x + 1, y + 1, 2, 2, '#8ab4cc'), box(g, x, y + 5, 1, 1, OUT), box(g, x + 3, y + 5, 1, 1, OUT)),
    opal: (g, x, y) => (box(g, x, y + 2, 4, 3, '#7fd6c8'), box(g, x + 1, y + 1, 2, 5, '#a7e08a'), box(g, x + 1, y + 3, 1, 1, '#f2a7c0')),
    roo: (g, x, y) => (box(g, x + 1, y + 1, 2, 4, '#c4683f'), box(g, x + 2, y, 2, 2, '#c4683f'), box(g, x, y + 5, 4, 1, '#8a4630')),
  };

  Object.assign(F, {
    kegs: (g, x, y) => stand(g, 'kegs', x, y),
    pool: (g, x, y) => stand(g, 'pool', x, y),
    lunch: (g, x, y) => stand(g, 'lunch', x, y),
    stubbies: (g, x, y) => stand(g, 'fridge', x, y),
    pulpit: (g, x, y) => stand(g, 'pulpit', x, y),
    font: (g, x, y) => stand(g, 'font', x, y),
    pillar: (g, x, y) => stand(g, 'pillar', x, y),
    flowers: (g, x, y) => stand(g, 'flowers', x, y),
    candles: (g, x, y) => {
      stand(g, 'candles', x, y);
      if (g.shade) return;
      for (const [a, h] of [
        [-8, 37],
        [-1, 40],
        [7, 36],
      ]) {
        const f = Math.sin(time() * 9 + a * 3 + x) > 0 ? 1 : 0;
        box(g, x + a, y - h - f, 1, 3 + f, '#ffb04a');
        box(g, x + a, y - h + 1, 1, 1, '#fff2c0');
      }
    },
    pokie: (g, x, y) => {
      stand(g, 'pokie', x, y);
      if (g.shade) return;
      const X = x - 15,
        Y = y - 53,
        q = T.pokie || { t: 9, r: [0, 3, 1] },
        L = P.REELS;
      for (let i = 0; i < 3; i++) {
        const on = q.t < 0.9 + i * 0.5,
          k = on ? L[(Math.floor(time() * 14) + i * 2) % L.length] : L[q.r[i] % L.length];
        REEL[k](g, X + 7 + i * 5, Y + 16 + (on ? Math.floor(time() * 28 + i) % 2 : 0));
      }
      // lights round the sign, faster when it’s paid
      const fast = q.win && q.t > 1.9 && q.t < 5 ? 12 : 2.5;
      for (let i = 0; i < 7; i++) box(g, X + 4 + i * 3, Y + 8 - (i > 1 && i < 5 ? 5 : 2), 2, 2, Math.floor(time() * fast + i) % 2 ? '#fff6d0' : '#c9543c');
      // the arm
      const d = q.t < 0.45 ? Math.sin((q.t / 0.45) * Math.PI) * 12 : 0;
      box(g, X + 26, Y + 12 + d, 2, 14 - d * 0.8, '#c8d2d2');
      box(g, X + 28, Y + 12 + d, 1, 14 - d * 0.8, '#5c5a62');
      box(g, X + 25, Y + 8 + d, 5, 5, OUT);
      box(g, X + 26, Y + 9 + d, 3, 3, '#e0483a');
      box(g, X + 26, Y + 9 + d, 1, 1, '#ffb0a0');
    },

    // ---------- the pub: forty years of other people’s things, nailed up ----------
    pubwall: (g, x, y, w) => {
      hang(g, 'pubwall', x, y);
      for (const [X, Y, n] of [
        [136, 42, 4],
        [24, 42, 1],
        [38, 44, 5],
        [204, 32, 6],
        [204, 47, 7],
        [238, 30, 8],
      ])
        hang(g, 'photo', X, Y, n);
      // the beer sign, which hums
      const on = Math.sin(time() * 1.7) > -0.96,
        W = ui.wide('COLD BEER') + 8,
        X = 90 - (W >> 1);
      box(g, X, 45, W + 4, 14, 'rgba(42,16,26,.46)');
      box(g, X - 3, 40, W + 6, 17, '#1c0c10');
      box(g, X - 2, 41, W + 4, 15, '#743a2a');
      box(g, X - 2, 41, W + 4, 1, '#e8b088');
      box(g, X - 2, 55, W + 4, 1, '#4a211f');
      box(g, X, 43, W, 11, on ? '#3a1220' : '#22101a');
      ui.ink(g, 'COLD BEER', 94 - (W >> 1), 44, on ? '#ff9a7c' : '#7a4a4a', { x: 0, y: 0, w: 400, h: 200 });
      if (on) (box(g, X, 43, W, 1, '#ff6a5a'), box(g, X, 53, W, 1, '#a82c38'));
    },
    // over everybody’s heads: the beam, the hats, the caps, the lights and the fan
    ceil: (g, x, y, w) => {
      hang(g, 'beam', 0, 0, w);
      for (let i = 0, a = 10; a < w - 8; i++) {
        const sway = Math.sin(time() * 0.9 + i * 1.7) * 0.6,
          k = (hash(i, 21) * 5) | 0,
          L = 3 + ((hash(i, 22) * 5) | 0),
          n = (hash(i, 23) * 35) | 0;
        box(g, a, 5, 1, L + 1, '#2a1316');
        // hats mostly; a cap, one thong of a pair, a tin mug
        hang(g, k < 2 ? 'hat' : k === 2 ? 'cap' : k === 3 ? 'thong' : 'mug', Math.round(a + sway), 5 + L, k < 4 ? n : 0);
        a += 12 + ((hash(i, 27) * 7) | 0);
      }
      // coloured lights on a wire
      for (let i = 0; i < w / 11; i++) {
        const X = 4 + i * 11,
          Y = 6 + Math.round(Math.sin(((X % 82) / 82) * Math.PI) * 6);
        box(g, X, Y, 2, 1, '#3a2028');
        box(g, X, Y + 1, 2, 2, ['#ff8a6c', '#ffd77a', '#9ad8a0', '#8fc0f0'][i % 4]);
        if ((Math.floor(time() * 1.5) + i) % 4 === 0) box(g, X, Y + 1, 1, 1, '#ffffff');
      }
      // the fan, which has been about to fall down since 1971
      const X = 226,
        a = time() * 5;
      box(g, X - 1, 5, 3, 6, OUT);
      for (let b = 0; b < 4; b++) {
        const c = Math.cos(a + b * 1.571) * 25,
          s = Math.sin(a + b * 1.571) * 5;
        for (let i = 3; i < 14; i++) {
          const px = Math.round(X + (c * i) / 14) - 1,
            py = Math.round(12 + (s * i) / 14);
          box(g, px, py - 1, 3, 4, '#2a1316');
          box(g, px, py, 3, 1, s > 0 ? '#e4ae72' : '#9c5f3a');
          box(g, px, py + 1, 3, 1, s > 0 ? '#9c5f3a' : '#6b3a28');
        }
      }
      box(g, X - 3, 10, 7, 5, OUT);
      box(g, X - 2, 11, 5, 3, '#a8752c');
      box(g, X - 2, 11, 5, 1, '#fadd85');
      box(g, X - 2, 12, 2, 1, '#ecc058');
    },

    // what’s been dropped, spilt and left: shells, bottle tops, a boot, the dog’s bowl
    barmat: (g) => {
      for (let i = 0; i < 70; i++) {
        const X = 20 + ((hash(i, 61) * 290) | 0),
          Y = 106 + ((hash(i, 62) ** 1.6 * 58) | 0);
        box(g, X, Y, 2, 1, ['#d9a870', '#b98254', '#e6d2a4'][i % 3]);
        if (i % 9 === 0) box(g, X + 3, Y, 2, 2, ['#e2b85a', '#c9543c', '#8ab4cc'][i % 3]);
      }
      for (let j = 0; j < 5; j++) box(g, 214 - (j < 1 ? 5 : 7), 156 + j, j < 1 ? 11 : 15, 1, j < 1 ? '#8ab4cc' : j < 4 ? '#4f7c9a' : '#2a4358');
      box(g, 210, 157, 9, 2, '#b8d8e4');
    },

    // ---------- the church ----------
    // the arch behind the altar: deeper than the wall, so its left side’s in shade
    apse: (g, x) => hang(g, 'apse', x, 0),
    niche: (g, x, y) => hang(g, 'niche', x, y),
    banner: (g, x, y) => hang(g, 'banner', x, y),
    hymns: (g, x, y) => hang(g, 'hymns', x, y),
    plaque: (g, x, y) => hang(g, 'plaque', x, y, x % 5),
    // over everybody’s heads: the roof timbers, and the lamps on their chains
    truss: (g, x, y, w) => {
      hang(g, 'beam', 0, 0, w);
      hang(g, 'brace', 7, 4, 0);
      hang(g, 'brace', w - 41, 4, 1);
      for (const X of [w * 0.29, w * 0.71]) {
        const a = Math.round(X + Math.sin(time() * 0.7 + X) * 1.2);
        for (let j = 7; j < 22; j++) box(g, Math.round(X + ((a - X) * (j - 7)) / 15), j, 1, 1, j % 2 ? '#e2b85a' : '#6e4f24');
        box(g, a - 5, 22, 11, 3, OUT);
        box(g, a - 4, 22, 9, 2, '#e2b85a');
        box(g, a - 3, 25, 7, 6, OUT);
        box(g, a - 2, 25, 5, 5, '#e0574a');
        box(g, a - 1, 26, 2, 3, Math.sin(time() * 7 + X) > 0 ? '#ffe9a0' : '#ffc868');
        box(g, a - 1, 31, 3, 2, '#e2b85a');
      }
    },
    // the window’s colours, lying on the floor while the sun’s up
    colours: (g, x, y) => {
      const h = S.clock.h;
      if (h < 7 || h > 17.5 || S.rain > 0.3) return;
      const lean = (12 - h) * 3.5,
        C = ['#e0604c', '#f0a860', '#6cb8e0', '#8fc070', '#a890d0', '#f0d060'];
      for (let j = 0; j < 44; j++) {
        const q = j / 44,
          W = 15 + q * 9;
        for (let i = 0; i < 6; i++) {
          g.globalAlpha = 0.2 * (1 - q * 0.6);
          box(g, Math.round(x + lean * q * 2 + (i / 6 - 0.5) * W * 2), y + j, Math.ceil(W / 3), 1, C[(i + ((j / 11) | 0) * 2) % 6]);
        }
      }
      g.globalAlpha = 1;
      for (let i = 0; i < 12; i++) {
        const u = (hash(i, 4) + time() * 0.02 * (1 + (i % 3))) % 1;
        g.globalAlpha = 0.35 + 0.35 * Math.sin(time() + i * 2);
        box(g, Math.round(x + (hash(i, 6) - 0.5) * 46 + lean * u), Math.round(y + 30 - u * 62), 1, 1, '#fff2c8');
      }
      g.globalAlpha = 1;
    },
    // what they’ve hung up, underground
    tapestry: (g, x, y) => hang(g, 'tapestry', x, y),
  });

  F.sign = (g, x, y, s) => sign(g, s, x, y - 13);
};
