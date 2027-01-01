// Outback: the moving picture behind the title.
P.parts.townDraw.title = (picture) => {
  const { A, box, D, DUSK, hash, LK, OUT, plain, put, range, S, sky, sunny, track1, WETD } = picture;

  const pen = LK.pen();
  pen.plain = 1;

  D.title = (g, w, h) => {
    LK.begin(!picture.begun);
    picture.begun = 1;
    LK.fresh(w, h);
    pen.to = g;
    const back = 1,
      off = picture.time * 60,
      gy = Math.round(h * 0.66);
    g.drawImage(sky(w, gy + 4, S.rain ? WETD : DUSK, 'drive'), 0, 0);
    if (!S.rain) {
      const sx = w * (back > 0 ? 0.74 : 0.3),
        sy = gy - 16;
      for (const [r, c] of [
        [19, '#fbd98c'],
        [15, '#fff0bd'],
      ]) {
        g.fillStyle = c;
        for (let j = -r; j <= r; j++) {
          const q = Math.sqrt(r * r - j * j);
          g.fillRect(Math.round(sx - q), sy + j, Math.round(q * 2), 1);
        }
      }
    }
    range(g, w, gy, 3, 34, '#8f5674', off * 0.04 + 900, 70);
    range(g, w, gy, 9, 17, '#6f4062', off * 0.1 + 900, 52);
    g.drawImage(plain(w, h - gy, S.wet > 0.4 ? 1 : 0), 0, gy);
    for (let i = 0; i < 60; i++) {
      const z = hash(i, 4),
        y = gy + 3 + z * z * (h - gy),
        x = ((((hash(i, 2) * (w + 80) - off * (0.3 + z)) % (w + 80)) + w + 80) % (w + 80)) - 40;
      const t = A.tuft[S.wet > 0.4 ? 2 : 0][z > 0.5 ? 2 : 1][i % 3];
      if (Math.abs(y - gy - 38) > 14) pen.drawImage(t, x | 0, y | 0);
    }
    const big = (im, sc, at) => {
      const x = ((((at - off * sc) % (w * 2.4)) + w * 2.4) % (w * 2.4)) - 70;
      put(pen, im, x, gy + 5);
    };
    if (S.step > 17 || S.done) big(A.bigEmu, 0.7, w * 1.25);
    big(A.gum[0], 0.7, w * 0.4);
    big(A.gum[2], 0.7, w * 2.02);
    big(A.mulga[2], 0.7, w * 1.7);
    g.drawImage(track1(w), 0, gy + 21);
    g.fillStyle = '#b36c4a';
    for (let i = 0; i < 26; i++) {
      const x = ((((i * 53 - off * 1.05) % (w + 60)) + w + 60) % (w + 60)) - 30;
      g.fillRect(x | 0, gy + 31 + (i % 3) * 7, 14, 1);
    }
    for (let i = 0; i < 9; i++) {
      const x = ((((i * 90 - off) % 810) + 810) % 810) - 40;
      box(pen, x, gy + 6, 3, 16, OUT);
      box(pen, x, gy + 6, 1, 15, '#b98a5c');
    }
    g.fillStyle = '#c9b2a0';
    g.fillRect(0, gy + 9, w, 1);
    g.fillRect(0, gy + 14, w, 1);
    const bob = Math.sin(picture.time * 17) > 0.3 ? 1 : 0,
      ux = Math.round(w / 2),
      uy = gy + 46 + bob;
    for (let i = 0; i < 9; i++) {
      const q = (picture.time * 2.2 + i / 9) % 1;
      g.globalAlpha = 0.45 * (1 - q);
      g.fillStyle = '#e6a87c';
      const r = 3 + q * 9;
      g.fillRect(Math.round(ux - back * (26 + q * 74) - r), Math.round(uy - 4 - q * 11 - r * 0.6), Math.round(r * 2), Math.round(r * 1.3));
    }
    g.globalAlpha = 1;
    pen.save();
    pen.translate(ux, 0);
    if (back > 0) pen.scale(-1, 1);
    const U = A.ute;
    put(pen, A.dog.a[1], 13, uy - 13 - (Math.sin(picture.time * 9) > 0.6 ? 1 : 0));
    put(pen, U, 0, uy);
    pen.restore();
    const rx = ux + 60 + Math.sin(picture.time * 0.21) * (w * 0.3),
      r = A.roo[1],
      hp = (picture.time * 1.7) % 1;
    put(pen, r.hop[P.hopAt(hp)][back > 0 ? 0 : 1], rx, gy + 20 - Math.sin(hp * Math.PI) * 13);
    // the sun’s low and on the right, behind it all, so everything’s lit along that edge
    LK.relight(g, w, h, {
      air: [255, 255, 255],
      sun: [-1.25, 0.12, S.rain ? 0.12 : 0.6, [255, 190, 110]],
      sky: S.rain ? [150, 144, 160] : [246, 182, 130],
      time: picture.time,
      cx: Math.round(off),
      wet: S.rain || (S.wet > 0.4 ? 0.6 : 0),
      rain: S.rain,
      inside: [0, 0, gy + 1, 0],
      lamps: [],
    });
    if (S.rain) D.rain(g, w, h, S.rain);
    sunny(g, w, h, w * 0.74, gy - 16, S.rain ? 0.08 : 0.3);
    return null;
  };
};
