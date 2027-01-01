// Outback: what makes a room look lived in: everything nailed up and hung off the ceiling at the pub, the poker machine going round, and the church’s arch, banners, boards and roof beams.
P.parts.roomsDraw.trimmings = (picture) => {
  const { A, box, bx, F, hash, INK, OUT, S, stand, T, time, ui } = picture;

  // a sign with words on it
  const sign = (g, s, x, y, back, ink, edge = OUT) => {
      const w = ui.wide(s) + 8;
      box(g, x + 1, y + 2, w, 13, 'rgba(40,14,20,.35)');
      box(g, x, y, w, 13, edge);
      box(g, x + 1, y + 1, w - 2, 11, back);
      box(g, x + 1, y + 1, w - 2, 1, 'rgba(255,255,255,.35)');
      ui.ink(g, s, x + 4, y + 2, ink, { x, y, w, h: 13 });
      return w;
    },
    hat = (g, x, y, c, k) => {
      box(g, x - 7, y + 4, 15, 2, OUT);
      box(g, x - 6, y + 4, 13, 1, c);
      box(g, x - 4, y - 1, 9, 5, OUT);
      box(g, x - 3, y, 7, 4, c);
      box(g, x - 3, y, 3, 2, 'rgba(255,255,255,.3)');
      box(g, x - 3, y + 3, 7, 1, k);
    },
    plate = (g, x, y, a, b, c) => {
      box(g, x, y, 21, 9, OUT);
      box(g, x + 1, y + 1, 19, 7, a);
      for (let i = 0; i < 5; i++) if (i !== 2 || c) (box(g, x + 3 + i * 3, y + 3, 2, 3, hash(i, x) > 0.3 ? b : a), box(g, x + 3 + i * 3, y + 3, 2, 1, b));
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
      // banknotes and cards, pinned any old how
      for (let i = 0; i < 34; i++) {
        const X = x + 4 + ((hash(i, 1) * (w - 16)) | 0),
          Y = 6 + ((hash(i, 2) * 40) | 0),
          c = ['#8fb08a', '#c9a0b4', '#e8dcc0', '#a8c0d0', '#e2c07a'][(hash(i, 3) * 5) | 0];
        box(g, X, Y, 9, 6, 'rgba(50,16,20,.4)');
        box(g, X, Y, 8, 5, c);
        box(g, X + 2, Y + 1, 3, 3, 'rgba(70,40,50,.45)');
        box(g, X + 6, Y + 1, 1, 1, '#fff6e0');
      }
      plate(g, 154, 8, '#f4e6c6', '#3a5e7a', 1);
      plate(g, 286, 44, '#e2b85a', '#2a1a1e');
      plate(g, 154, 44, '#d8e0d8', '#48704e', 1);
      // a yellow road sign that used to be on a road
      for (let j = -13; j < 14; j++) {
        const k = 13 - Math.abs(j);
        box(g, 163 - k, 30 + j, k * 2 + 1, 1, OUT);
        if (k > 1) box(g, 164 - k, 30 + j, k * 2 - 1, 1, j < -4 ? '#f6cf5a' : '#e2ac3a');
      }
      for (const [a, b, c, d] of [
        [161, 24, 3, 3],
        [160, 27, 5, 5],
        [158, 31, 5, 3],
        [156, 34, 4, 1],
        [160, 34, 5, 2],
        [164, 24, 1, 1],
      ])
        box(g, a, b, c, d, OUT);
      // the fish that Clarrie caught
      box(g, 244, 8, 36, 12, OUT);
      box(g, 245, 9, 34, 10, '#7a4a30');
      box(g, 245, 9, 34, 1, '#a5714a');
      for (let i = 0; i < 24; i++) {
        const h = Math.round(Math.sin(((i + 2) / 27) * Math.PI) * 3.4);
        box(g, 249 + i, 14 - h, 1, h * 2, i % 5 ? '#7d9a7a' : '#5f7a62');
        box(g, 249 + i, 13 + (h >> 1), 1, Math.max(1, h >> 1), '#d8dcb8');
      }
      for (let j = -3; j < 4; j++) box(g, 273, 14 + j, 1 + Math.abs(j), 1, '#5f7a62');
      box(g, 252, 12, 1, 1, OUT);
      // a great pair of horns over the fire
      for (const s of [-1, 1])
        for (let i = 0; i < 17; i++) {
          const Y = 19 - Math.round((i / 16) ** 2 * 11) + (i < 5 ? 1 : 0);
          box(g, 184 + s * i - (s < 0 ? 1 : 0), Y, 2, Math.max(1, 5 - (i >> 2)), OUT);
          box(g, 184 + s * i - (s < 0 ? 1 : 0), Y, 2, Math.max(1, 3 - (i >> 2)), i > 12 ? '#5a4640' : '#f0e2c4');
        }
      box(g, 180, 17, 9, 12, OUT);
      box(g, 181, 18, 7, 10, '#e4d3b2');
      box(g, 181, 21, 2, 2, OUT);
      box(g, 186, 21, 2, 2, OUT);
      box(g, 183, 26, 3, 1, '#8a6a58');
      // a football jumper in a frame, and who’s won the meat
      bx(g, 292, 7, 27, 27, '#7a4a30');
      box(g, 294, 9, 23, 23, '#e8dcc0');
      box(g, 298, 12, 15, 16, '#2f5a7a');
      box(g, 295, 13, 21, 5, '#2f5a7a');
      for (let i = 0; i < 3; i++) box(g, 298 + i * 6, 12, 3, 16, '#e2b85a');
      box(g, 303, 12, 5, 3, '#e8dcc0');
      // photos of teams nobody can name, a clock that’s wrong, and a row of trophies
      for (const [X, Y, W, H] of [
        [136, 42, 13, 11],
        [24, 42, 14, 11],
        [38, 44, 11, 9],
        [204, 32, 10, 13],
        [204, 47, 12, 8],
        [238, 30, 9, 12],
      ]) {
        box(g, X + 1, Y + 2, W, H, 'rgba(40,14,20,.35)');
        bx(g, X, Y, W, H, '#8a5a3c');
        box(g, X + 2, Y + 2, W - 4, H - 4, '#e6d2a4');
        for (let i = 0; i < (W - 5) / 3; i++)
          (box(g, X + 3 + i * 3, Y + H - 6, 2, 3, i % 2 ? '#4f7c9a' : '#b84c3a'), box(g, X + 3 + i * 3, Y + H - 7, 1, 1, '#c98f5e'));
      }
      for (let j = -6; j < 7; j++) {
        const k = Math.round(Math.sqrt(40 - j * j));
        box(g, 290 - k, 36 + j, k * 2 + 1, 1, OUT);
        if (k > 2) box(g, 292 - k, 36 + j, k * 2 - 3, 1, Math.abs(j) < 5 ? '#fff6e0' : OUT);
      }
      box(g, 290, 32, 1, 5, OUT);
      box(g, 290, 36, 3, 1, '#c43a20');
      // the beer sign, which hums
      const on = Math.sin(time() * 1.7) > -0.96;
      const W = ui.wide('COLD BEER') + 8;
      box(g, 90 - (W >> 1) - 2, 41, W + 4, 15, OUT);
      box(g, 90 - (W >> 1), 43, W, 11, on ? '#4a1e2c' : '#2c1820');
      ui.ink(g, 'COLD BEER', 94 - (W >> 1), 44, on ? '#ff9a7c' : '#7a4a4a', { x: 0, y: 0, w: 400, h: 200 });
      if (on) box(g, 90 - (W >> 1), 43, W, 1, '#ff6a5a');
    },
    // over everybody’s heads: the beam, the hats, the caps, the lights and the fan
    ceil: (g, x, y, w) => {
      box(g, 0, 0, w, 6, OUT);
      box(g, 0, 0, w, 5, '#6b3f2c');
      box(g, 0, 0, w, 1, '#a5714a');
      for (let i = 0; i < w; i += 41) box(g, i, 1, 1, 4, '#4a2820');
      const H = ['#c98f5e', '#5a4640', '#e6d2a4', '#8a5a40', '#4f7c6a', '#b84c3a', '#3a5e7a'];
      for (let i = 0, a = 10; a < w - 8; i++) {
        const sway = Math.sin(time() * 0.9 + i * 1.7) * 0.6,
          k = (hash(i, 21) * 5) | 0,
          L = 3 + ((hash(i, 22) * 5) | 0);
        box(g, a, 5, 1, L, '#3a2028');
        if (k < 2) hat(g, Math.round(a + sway), 6 + L, H[(hash(i, 23) * 7) | 0], H[(hash(i, 24) * 7) | 0]);
        else if (k === 2) {
          // a cap
          box(g, a - 4, 5 + L, 9, 6, OUT);
          box(g, a - 3, 6 + L, 7, 4, H[4 + ((hash(i, 25) * 3) | 0)]);
          box(g, a + 3, 9 + L, 5, 2, OUT);
        } else if (k === 3) {
          // a thong, one of a pair
          box(g, a - 2, 5 + L, 5, 10, OUT);
          box(g, a - 1, 6 + L, 3, 8, H[4 + ((hash(i, 26) * 3) | 0)]);
          box(g, a - 1, 7 + L, 3, 1, '#fff6e0');
        } else {
          // a tin mug
          box(g, a - 3, 5 + L, 6, 6, OUT);
          box(g, a - 2, 6 + L, 4, 4, '#c8d2d2');
          box(g, a + 3, 7 + L, 2, 3, OUT);
        }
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
        for (let i = 3; i < 14; i++) box(g, Math.round(X + (c * i) / 14) - 1, Math.round(12 + (s * i) / 14), 3, 2, s > 0 ? '#a5714a' : '#6b3f2c');
      }
      box(g, X - 3, 10, 7, 5, OUT);
      box(g, X - 2, 11, 5, 2, '#e2b85a');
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
    apse: (g, x) => {
      const R = 40;
      for (let y = 1; y < 64; y++) {
        const w = y < 26 ? Math.round(Math.sqrt(Math.max(0, 1 - ((26 - y) / 25) ** 2)) * R) : R;
        if (w < 2) continue;
        box(g, x - w - 4, y, w * 2 + 8, 1, '#8a6a4c');
        box(g, x - w - 3, y, w * 2 + 6, 1, '#f0dcb6');
        box(g, x - w, y, w * 2, 1, y > 53 ? '#7a5c48' : '#b0916c');
        box(g, x - w, y, Math.min(9, w), 1, '#8a6a50');
        box(g, x - w, y, 2, 1, '#5b3f38');
        if (y % 6 === 5 && y < 53) box(g, x - w + 9, y, w * 2 - 9, 1, '#9c7e5c');
        // the stones the arch is made of
        if (y % 9 === 4) for (const s of [-1, 1]) box(g, x + s * (w + 2) - 1, y, 3, 1, '#a08562');
      }
      box(g, x - 4, 0, 9, 7, '#a08562');
      box(g, x - 3, 0, 7, 6, '#fbeccb');
      for (const s of [-1, 1]) {
        // a little column each side, and a niche with a saint nobody’s been able to name
        box(g, x + s * 45 - 3, 24, 7, 40, '#6e5540');
        box(g, x + s * 45 - 2, 25, 5, 39, '#d9c4a0');
        box(g, x + s * 45 - 2, 25, 2, 39, '#fbeccb');
        box(g, x + s * 45 - 5, 21, 11, 4, '#6e5540');
        box(g, x + s * 45 - 4, 21, 9, 3, '#f0dcb6');
      }
    },
    niche: (g, x, y) => {
      for (let j = 0; j < 27; j++) {
        const w = j < 7 ? Math.round(Math.sqrt(49 - (7 - j) ** 2)) : 7;
        box(g, x - w - 1, y - 27 + j, w * 2 + 2, 1, '#6e5540');
        box(g, x - w, y - 27 + j, w * 2, 1, '#8a6a50');
        box(g, x - w, y - 27 + j, 2, 1, '#5b3f38');
      }
      box(g, x - 9, y, 18, 3, '#6e5540');
      box(g, x - 8, y, 16, 1, '#fbeccb');
      box(g, x - 3, y - 14, 7, 14, '#4f7c9a');
      box(g, x - 3, y - 14, 2, 14, '#8ab4cc');
      box(g, x - 1, y - 13, 3, 13, '#fff6e0');
      box(g, x - 2, y - 20, 5, 6, '#e8b890');
      box(g, x - 3, y - 21, 7, 3, '#4f7c9a');
      box(g, x - 4, y - 24, 9, 1, '#e2b85a');
    },
    banner: (g, x, y, c = '#8a3448') => {
      box(g, x - 9, y - 35, 19, 2, '#e2b85a');
      box(g, x - 7, y - 33, 16, 30, 'rgba(50,16,20,.35)');
      for (let i = 0; i < 15; i++) {
        const h = 28 + (i < 7 ? i >> 1 : (14 - i) >> 1);
        box(g, x - 7 + i, y - 33, 1, h, i % 5 === 4 ? '#6e2438' : c);
        box(g, x - 7 + i, y - 34 + h, 1, 2, '#e2b85a');
      }
      box(g, x, y - 28, 2, 14, '#f0cf6a');
      box(g, x - 3, y - 24, 8, 2, '#f0cf6a');
      for (const [a, b] of [
        [-4, -10],
        [4, -10],
        [-4, -29],
        [4, -29],
      ])
        box(g, x + a, y + b, 1, 2, '#f0cf6a');
    },
    hymns: (g, x, y) => {
      bx(g, x - 11, y - 34, 23, 32, '#6b3f2c');
      box(g, x - 9, y - 32, 19, 1, '#a5714a');
      ['41', '7', '203'].forEach((s, i) => {
        box(g, x - 8, y - 30 + i * 9, 17, 8, '#fff6e0');
        box(g, x - 8, y - 23 + i * 9, 17, 1, '#b9a07c');
        for (let q = 0; q < s.length; q++) {
          const X = x - (s.length * 4) / 2 + 1 + q * 4;
          box(g, X, y - 28 + i * 9, 3, 1, INK);
          box(g, X + 2, y - 28 + i * 9, 1, 4, INK);
          if (s[q] !== '7') box(g, X, y - 26 + i * 9, 3, 1, INK);
          if (s[q] !== '7' && s[q] !== '1') box(g, X, y - 25 + i * 9, 3, 1, INK);
        }
      });
    },
    plaque: (g, x, y) => {
      bx(g, x - 10, y - 14, 20, 16, '#c9a24c');
      box(g, x - 9, y - 13, 18, 1, '#f6dc8c');
      for (let i = 0; i < 4; i++) box(g, x - 6, y - 10 + i * 3, 9 + ((hash(i, x) * 4) | 0), 1, '#6e4f24');
    },
    // over everybody’s heads: the roof timbers, and the lamps on their chains
    truss: (g, x, y, w) => {
      box(g, 0, 0, w, 7, OUT);
      box(g, 0, 0, w, 6, '#6b3f2c');
      box(g, 0, 0, w, 1, '#b87850');
      box(g, 0, 5, w, 1, '#4a2820');
      for (const X of [12, w - 12])
        for (let i = 0; i < 26; i++) {
          const s = X < w / 2 ? 1 : -1;
          box(g, X + s * i - 2, 30 - i, 5, 3, OUT);
          box(g, X + s * i - 2, 30 - i, 5, 2, i % 9 === 0 ? '#4a2820' : '#7a4630');
          box(g, X + s * i - 2, 30 - i, 5, 1, '#a5714a');
        }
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
    tapestry: (g, x, y) => {
      box(g, x - 15, y - 26, 31, 2, '#6b3f2c');
      box(g, x - 13, y - 24, 28, 27, 'rgba(40,14,20,.4)');
      const C = ['#a83c38', '#e2b85a', '#3a5e7a', '#e2b85a', '#a83c38', '#fff6e0', '#4f7c6a'];
      for (let j = 0; j < 24; j++) box(g, x - 13, y - 24 + j, 26, 1, C[((j * 7) / 24) | 0]);
      for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) box(g, x - 11 + i * 4, y - 13 + Math.abs(2 - j), 2, 1, '#a83c38');
      for (let i = 0; i < 9; i++) box(g, x - 13 + i * 3, y, 1, 3, '#e2b85a');
    },
  });

  F.sign = (g, x, y, s) => sign(g, s, x, y - 13, '#f0d8a4', '#5b2a22');
};
