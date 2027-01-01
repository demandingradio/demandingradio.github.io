// Outback: the small pictures for the hand, the table and the toolbar, all sixteen across.
P.parts.artClose.icons = (art) => {
  const { A, curls, hash, HD, OUT, pic, ramp, sculpt } = art;

  // small ones, for the hand, the table and the toolbar (all sixteen across)
  const ic = (f) => pic(16, 16, f),
    I = (A.icon = {
      axe: ic((g, b) => {
        for (let i = 0; i < 12; i++) b((2 + i * 0.8) | 0, 14 - i, 3, 2, OUT);
        for (let i = 0; i < 12; i++) b((3 + i * 0.8) | 0, 14 - i, 1, 1, i % 4 ? '#d9a86c' : '#a9743f');
        b(7, 0, 8, 8, OUT);
        b(8, 1, 5, 5, '#b9bdbc');
        b(8, 1, 5, 1, '#eef0ea');
        b(12, 1, 2, 6, '#f7f8f2');
        b(8, 5, 4, 1, '#74787f');
        b(8, 2, 1, 3, '#c9543c');
      }),
      wood: ic((g, b) => {
        for (const [x, y] of [
          [1, 9],
          [8, 9],
          [4, 3],
        ]) {
          b(x, y, 7, 6, OUT);
          b(x + 1, y + 1, 5, 4, '#e6c08c');
          b(x + 2, y + 2, 3, 2, '#b98a5c');
          b(x + 1, y + 1, 5, 1, '#fbe3b8');
        }
      }),
      whistle: ic((g, b) => {
        b(1, 5, 12, 6, OUT);
        b(4, 4, 10, 9, OUT);
        b(2, 6, 6, 3, '#d9dbd8');
        b(5, 5, 8, 7, '#b9bdbc');
        b(5, 5, 7, 2, '#f4f4ec');
        b(8, 7, 3, 3, '#3a2a30');
        b(12, 2, 2, 3, '#c9543c');
        b(13, 1, 2, 2, '#c9543c');
      }),
      shovel: ic((g, b) => {
        for (let i = 0; i < 8; i++) {
          b((8 + i * 0.8) | 0, 8 - i, 3, 2, OUT);
        }
        for (let i = 0; i < 8; i++) b((9 + i * 0.8) | 0, 8 - i, 1, 1, '#d9a86c');
        b(13, 0, 3, 3, OUT);
        b(2, 7, 8, 8, OUT);
        b(3, 8, 6, 6, '#a9adb2');
        b(3, 8, 3, 3, '#e4e6e2');
        b(3, 13, 3, 1, '#74787f');
        b(1, 12, 3, 3, OUT);
      }),
      bucket: ic((g, b) => {
        b(2, 1, 12, 1, OUT);
        b(2, 1, 1, 5, OUT);
        b(13, 1, 1, 5, OUT);
        b(1, 5, 14, 3, OUT);
        b(2, 6, 12, 1, '#7fc0d0');
        b(2, 7, 12, 8, OUT);
        b(3, 8, 10, 6, '#a9adb2');
        b(3, 8, 3, 6, '#dfe2de');
        b(11, 8, 2, 6, '#7a7e86');
        b(3, 10, 10, 1, '#74787f');
      }),
      torch: ic((g, b) => {
        b(4, 6, 8, 10, OUT);
        b(5, 7, 6, 8, '#ffe08a');
        b(6, 9, 4, 5, '#fff8dc');
        b(3, 4, 10, 3, OUT);
        b(4, 5, 8, 1, '#c9543c');
        b(3, 14, 10, 2, OUT);
        b(4, 14, 8, 1, '#c9543c');
        b(6, 0, 4, 1, OUT);
        b(5, 1, 1, 3, OUT);
        b(10, 1, 1, 3, OUT);
      }),
      ball: ic((g, b) => {
        for (let y = -6; y <= 6; y++) {
          const w = Math.round(Math.sqrt(42 - y * y));
          b(8 - w, 8 + y, w * 2, 1, OUT);
          if (w > 1 && Math.abs(y) < 6) b(9 - w, 8 + y, w * 2 - 2, 1, y < -1 ? '#e2705a' : '#c4482f');
        }
        b(5, 4, 3, 2, '#ffd9b8');
        b(3, 8, 10, 1, '#fff0d2');
      }),
      opal: ic((g, b) => {
        for (let y = 0; y < 10; y++) {
          const w = [3, 5, 6, 6, 6, 6, 6, 5, 4, 2][y];
          b(8 - w, 3 + y, w * 2, 1, OUT);
          if (w > 2)
            for (let x = 9 - w; x < 7 + w; x++)
              b(x, 3 + y, 1, 1, ['#3a9ac0', '#5fd08c', '#f4e27a', '#f08a4c', '#e2566e', '#b8d8ee'][(x * 2 + y * 3 + ((hash(x, y) * 2) | 0)) % 6]);
        }
        b(5, 5, 2, 1, '#fff');
      }),
      bottle: ic((g, b) => {
        b(6, 0, 4, 5, OUT);
        b(7, 1, 2, 4, '#8fc7a4');
        b(4, 4, 8, 12, OUT);
        b(5, 5, 6, 10, '#5fa07c');
        b(5, 5, 2, 10, '#a4dcb8');
        b(5, 9, 6, 3, '#f4e6c6');
      }),
      shoe: ic((g, b) => {
        b(2, 1, 12, 11, OUT);
        b(3, 2, 10, 9, '#8d8c93');
        b(3, 2, 3, 9, '#c3c5c4');
        b(5, 5, 6, 7, OUT);
        g.clearRect(6, 6, 4, 10);
        b(2, 11, 4, 4, OUT);
        b(10, 11, 4, 4, OUT);
        b(3, 11, 2, 3, '#a9adb2');
        b(11, 11, 2, 3, '#8d8c93');
      }),
      coin: ic((g, b) => {
        for (let y = -5; y <= 5; y++) {
          const w = Math.round(Math.sqrt(30 - y * y));
          b(8 - w, 8 + y, w * 2, 1, OUT);
          if (w > 1 && Math.abs(y) < 5) b(9 - w, 8 + y, w * 2 - 2, 1, y < 0 ? '#f7d977' : '#d9a441');
        }
        b(7, 5, 2, 6, '#8f6426');
        b(6, 6, 1, 1, '#8f6426');
      }),
      bone: ic((g, b) => {
        b(3, 6, 10, 4, OUT);
        for (const [x, y] of [
          [1, 4],
          [1, 8],
          [11, 4],
          [11, 8],
        ]) {
          b(x, y, 5, 5, OUT);
          b(x + 1, y + 1, 3, 3, '#fff6e0');
        }
        b(4, 7, 8, 2, '#f4e6c6');
      }),
      fleece: ic((g) => g.drawImage(A.fleece[0], 0, 0, 26, 15, 0, 3, 16, 10)),
      docket: ic((g, b) => {
        b(3, 1, 10, 14, OUT);
        b(4, 2, 8, 12, '#fff6e0');
        b(5, 4, 6, 1, '#8a6047');
        b(5, 6, 5, 1, '#8a6047');
        b(5, 8, 6, 1, '#8a6047');
        b(8, 10, 3, 3, '#c9543c');
      }),
      egg: ic((g, b) => {
        for (let y = 0; y < 14; y++) {
          const w = Math.round(Math.sqrt(Math.max(0, 1 - ((y - 7.6) / 7) ** 2)) * (y < 7 ? 4.6 : 5.6));
          b(8 - w, y + 1, w * 2, 1, OUT);
          if (w > 1) b(9 - w, y + 1, w * 2 - 2, 1, y < 5 ? '#4f8f86' : '#1c4a4c');
        }
        b(6, 4, 2, 2, '#a4d8c8');
      }),
      feathers: ic((g, b) => {
        for (const [x, c] of [
          [3, '#6f5a4c'],
          [7, '#a78d78'],
          [11, '#54423a'],
        ]) {
          b(x - 1, 1, 4, 11, OUT);
          b(x, 2, 2, 9, c);
          b(x, 2, 1, 9, '#c9ad95');
          b(x, 11, 1, 4, OUT);
        }
      }),
      pail: ic((g, b) => {
        b(1, 3, 14, 4, OUT);
        b(2, 4, 12, 2, '#fffaf0');
        b(2, 6, 12, 9, OUT);
        b(3, 7, 10, 7, '#b9bdbc');
        b(3, 7, 3, 7, '#eef0ea');
      }),
      saddle: ic((g, b) => {
        b(1, 5, 14, 7, OUT);
        b(2, 6, 12, 5, '#a5583c');
        b(2, 6, 12, 2, '#d98f5e');
        b(1, 2, 4, 5, OUT);
        b(2, 3, 2, 4, '#c67a5c');
        b(11, 2, 4, 5, OUT);
        b(12, 3, 2, 4, '#a5583c');
        b(6, 11, 4, 4, OUT);
        b(7, 12, 2, 2, '#e2b85a');
      }),
      rosette: ic((g, b) => {
        b(4, 9, 3, 7, OUT);
        b(9, 9, 3, 7, OUT);
        b(5, 9, 1, 6, '#3f7fae');
        b(10, 9, 1, 6, '#3f7fae');
        for (let y = -5; y <= 5; y++) {
          const w = Math.round(Math.sqrt(30 - y * y));
          b(8 - w, 6 + y, w * 2, 1, OUT);
          if (w > 1 && Math.abs(y) < 5) b(9 - w, 6 + y, w * 2 - 2, 1, '#6cabd0');
        }
        b(6, 4, 4, 4, '#fff6e0');
      }),
      hand: ic((g, b) => {
        b(3, 6, 10, 9, OUT);
        for (const x of [3, 6, 9]) {
          b(x, 1, 4, 7, OUT);
          b(x + 1, 2, 2, 7, HD[2]);
        }
        b(4, 8, 8, 6, HD[1]);
        b(4, 8, 8, 1, HD[2]);
        b(0, 7, 4, 5, OUT);
        b(1, 8, 3, 3, HD[1]);
      }),
      home: ic((g, b) => {
        for (let i = 0; i < 7; i++) b(8 - i - 1, 1 + i, i * 2 + 2, 1, OUT);
        for (let i = 0; i < 6; i++) b(8 - i, 2 + i, i * 2, 1, '#c4482f');
        b(2, 8, 12, 7, OUT);
        b(3, 8, 10, 6, '#f4e0b8');
        b(7, 10, 3, 4, '#4f8a6a');
      }),
      bed: ic((g, b) => {
        b(0, 3, 3, 12, OUT);
        b(1, 4, 1, 10, '#b98a5c');
        b(2, 8, 14, 5, OUT);
        b(3, 9, 12, 3, '#c9705a');
        b(3, 6, 5, 4, OUT);
        b(4, 7, 3, 2, '#fffaf0');
        b(13, 12, 3, 3, OUT);
      }),
      ute: ic((g, b) => {
        b(5, 2, 5, 1, OUT);
        b(6, 2, 3, 1, '#ffe2a0');
        b(4, 3, 7, 6, OUT);
        b(5, 4, 5, 5, '#fbf0d2');
        b(5, 4, 4, 3, '#44707f');
        b(5, 4, 2, 1, '#a4cdcf');
        b(0, 5, 2, 7, OUT);
        b(0, 6, 1, 5, '#a9adb2');
        b(1, 6, 9, 6, OUT);
        b(5, 4, 4, 3, '#44707f');
        b(5, 4, 2, 1, '#a4cdcf');
        b(2, 7, 8, 4, '#eadab4');
        b(2, 7, 8, 1, '#fffdf0');
        b(2, 9, 8, 1, '#c9543c');
        b(10, 5, 6, 7, OUT);
        b(11, 7, 4, 3, '#8f6446');
        b(11, 7, 4, 1, '#c99f73');
        b(10, 6, 5, 1, '#c6cac8');
        b(2, 10, 4, 4, OUT);
        b(3, 11, 2, 2, '#6b6468');
        b(3, 11, 1, 1, '#b9bdbc');
        b(11, 10, 4, 4, OUT);
        b(12, 11, 2, 2, '#6b6468');
        b(12, 11, 1, 1, '#b9bdbc');
      }),
      paw: ic((g, b) => {
        b(5, 8, 6, 6, OUT);
        b(6, 9, 4, 4, '#a34f2a');
        for (const [x, y] of [
          [1, 5],
          [4, 2],
          [9, 2],
          [12, 5],
        ]) {
          b(x, y, 3, 4, OUT);
          b(x + 1, y + 1, 1, 2, '#c9743f');
        }
      }),
    });

  Object.assign(A, { sculpt, curls, ramp });
};
