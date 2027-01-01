// Outback: the chair on the verandah (D.sit): the sun goes down and the stars come out.
P.parts.townDraw.verandah = (picture) => {
  const { A, box, can, clamp, D, DUSK, glow, GLOW, hash, hex, LK, NIGHT, plain, put, range, S, sky, T, WETD } = picture;

  // ---------- the chair on the verandah: nothing to do here ----------
  const tintBelow = (g, y, w, h, k) => {
    g.globalCompositeOperation = 'multiply';
    g.fillStyle = `rgb(${[230, 190, 200].map((v, i) => Math.round(v + ([34, 34, 82][i] - v) * k))})`;
    g.fillRect(0, y, w, h - y);
    g.globalCompositeOperation = 'source-over';
  };

  const pen = LK.pen();
  pen.plain = 1;

  D.sit = (g, w, h) => {
    LK.begin(0);
    LK.fresh(w, h);
    const t = T.t,
      dark = clamp((t - 6) / 45, 0, 1),
      gy = Math.round(h * 0.68),
      wet = S.rain > 0;
    g.drawImage(sky(w, gy + 2, wet ? WETD : DUSK, 'sitA'), 0, 0);
    if (dark > 0) {
      g.globalAlpha = dark * (wet ? 0.7 : 1);
      g.drawImage(sky(w, gy + 2, NIGHT, 'sitB'), 0, 0);
      g.globalAlpha = 1;
    }
    if (!wet) {
      const sy = gy - 22 + t * 1.6,
        sx = w * 0.3;
      if (sy < gy + 20)
        for (const [r, c] of [
          [17, '#fbd98c'],
          [13, '#fff0bd'],
        ]) {
          g.fillStyle = c;
          for (let j = -r; j <= r; j++)
            if (sy + j < gy) {
              const q = Math.sqrt(r * r - j * j);
              g.fillRect(Math.round(sx - q), Math.round(sy + j), Math.round(q * 2), 1);
            }
        }
      const N = Math.round((w * h) / 420);
      for (let i = 0; i < N; i++) {
        const on = clamp((dark - 0.25 - hash(i, 33) * 0.6) * 5, 0, 1);
        if (!on) continue;
        const band = i % 3 === 0,
          x = band ? hash(i, 31) * w : hash(i, 31) * w,
          y = band ? clamp(gy * (0.75 - (x / w) * 0.6) + (hash(i, 32) + hash(i, 35) - 1) * 44, 0, gy) : hash(i, 32) * gy * 0.96,
          tw = 0.6 + 0.4 * Math.sin(picture.time * (1 + hash(i, 34) * 2) + i);
        g.globalAlpha = on * tw * (band ? 0.55 : 0.95);
        g.fillStyle = i % 7 ? '#dfe0ff' : '#ffe9c0';
        const z = i % 31 ? 1 : 2;
        g.fillRect(x | 0, y | 0, z, z);
      }
      g.globalAlpha = 1;
      const m = t % 23;
      if (dark > 0.6 && m < 0.5) {
        g.fillStyle = '#fff6e0';
        const x = w * (0.3 + hash((t / 23) | 0, 3) * 0.5) + m * 150,
          y = 20 + hash((t / 23) | 0, 4) * 40 + m * 60;
        for (let i = 0; i < 12; i++) g.fillRect(Math.round(x - i * 2.4), Math.round(y - i), 1, 1);
      }
    }
    const mix = (a, b) => {
      const p = hex(a),
        q = hex(b);
      return `rgb(${p.map((v, i) => Math.round(v + (q[i] - v) * dark))})`;
    };
    range(g, w, gy, 3, 26, mix('#8f5674', '#1a1738'), 340, 80);
    g.drawImage(plain(w, h - gy, S.wet > 0.4 ? 1 : 0), 0, gy);
    tintBelow(g, gy, w, h, dark);
    if (!wet && dark < 1) {
      g.globalCompositeOperation = 'lighter';
      LK.pool(g, w * 0.3, gy + 4, Math.round(h * 0.5), '255,120,50', 0.4 * (1 - dark), 0.7);
      g.globalCompositeOperation = 'source-over';
    }
    g.fillStyle = mix('#7e3f35', '#120f24');
    for (let i = 0; i < 70; i++) {
      const y = gy + 3 + hash(i, 41) ** 2 * (h - gy);
      g.fillRect((hash(i, 42) * w) | 0, y | 0, (3 + hash(i, 43) * 9) | 0, 1);
    }
    if (S.read >= 8 || S.chats.dot >= 4) {
      box(g, (w * 0.82) | 0, gy - 2, 2, 2, '#ffd77a');
      glow(g, w * 0.82 + 1, gy - 1, 6, '255,200,110', 0.1 + dark * 0.1);
    }
    const mx = Math.round(w * 0.62),
      SI = mix('#4a2338', '#0c0a1c');
    g.fillStyle = SI;
    for (let j = 0; j < 62; j++) {
      const q = 2 + j * 0.13;
      g.fillRect(Math.round(mx - q), gy - 58 + j, 1, 1);
      g.fillRect(Math.round(mx + q), gy - 58 + j, 1, 1);
      if (j % 12 === 0) g.fillRect(Math.round(mx - q), gy - 58 + j, Math.round(q * 2), 1);
    }
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * 6.283 + picture.time * 0.5;
      for (let r = 3; r < 15; r++) g.fillRect(Math.round(mx + Math.cos(a) * r), Math.round(gy - 58 + Math.sin(a) * r), r > 8 ? 2 : 1, r > 8 ? 2 : 1);
    }
    g.fillRect(mx - 22, gy - 59, 20, 1);
    g.fillRect(mx - 26, gy - 63, 6, 8);
    g.fillRect(mx + 22, gy - 14, 26, 18);
    g.fillRect(mx + 20, gy - 16, 30, 2);
    for (let i = 0; i < 14; i++) {
      const x = (w * 0.06 + i * 17 + Math.sin(i * 9) * 8 + t * 0.4 * (i % 3)) | 0,
        y = gy + 5 + (i % 4) * 3;
      g.fillStyle = mix('#e8c0a0', '#4a4468');
      g.fillRect(x, y, 5, 3);
      g.fillStyle = SI;
      g.fillRect(x + (i % 2 ? 5 : -2), y, 2, 2);
      g.fillRect(x, y + 3, 1, 1);
      g.fillRect(x + 4, y + 3, 1, 1);
    }
    if (wet) D.rain(g, w, h, 0.8);
    const real = g;
    g = pen; // from here on it’s the verandah itself, and what you can touch
    pen.to = real;
    const WD = mix('#5b3440', '#181326'),
      WL = mix('#8a5048', '#2a2138'),
      n = S.fix;
    box(g, 0, 0, w, 15, WD);
    for (let x = 0; x < w; x += 5) box(g, x, 13, 3, 3, WL);
    if (wet) {
      g.fillStyle = 'rgba(214,226,240,.8)';
      for (let x = 2; x < w; x += 5) {
        const y = (picture.time * 150 + hash(x, 3) * 200) % (h * 0.9);
        g.fillRect(x, (16 + y) | 0, 1, 4);
      }
    }
    for (const x of [(w * 0.1) | 0, (w * 0.9) | 0]) {
      box(g, x, 14, 9, h, WD);
      box(g, x, 14, 2, h, WL);
    }
    const ry = Math.round(h * 0.8);
    if (n >= 3) {
      box(g, 0, ry, w, 6, WD);
      box(g, 0, ry, w, 2, WL);
      for (let x = 12; x < w; x += 21) box(g, x, ry + 6, 3, h, WD);
      box(g, 0, h - 9, w, 9, WD);
    } else {
      box(g, 0, h - 12, w, 12, WD);
      box(g, 0, h - 12, w, 2, WL);
    }
    const bx = Math.round(w * 0.44),
      by = n >= 3 ? ry : h - 12,
      boot = (x, l) => {
        g.save();
        g.translate(x, by + 1);
        g.rotate(l + Math.sin(picture.time * 0.7 + l * 9) * 0.02);
        box(g, -6, -22, 12, 22, '#2a1518');
        box(g, -5, -21, 10, 15, mix('#8a5a3c', '#3a2838'));
        box(g, -5, -21, 4, 15, mix('#b07a50', '#4a3444'));
        box(g, -5, -6, 10, 5, mix('#5b3a2c', '#241a28'));
        g.restore();
      };
    boot(bx - 7, -0.16);
    boot(bx + 8, 0.13);
    const dg = A.dog.lie[1];
    const [dk, dq] = can(dg.width, dg.height);
    dq.drawImage(dg, 0, 0);
    dq.globalCompositeOperation = 'source-atop';
    dq.fillStyle = `rgba(20,16,42,${0.55 * dark})`;
    dq.fillRect(0, 0, dg.width, dg.height);
    g.save();
    g.translate(Math.round(w * 0.24), h - 6);
    g.scale(2, 2);
    const up = Math.sin(picture.time * 1.6) > 0.6 ? -1 : 0;
    put(g, dg, 0, up); // (once as it is, so the light knows what it is)
    put(real, dk, 0, up);
    g.restore();
    g = real;
    // the last of the sun along the rail, and then the lights along the eave
    const bulb = (i) => [i * 15 + 7, 21 + Math.sin(i * 0.9) ** 2 * 6];
    LK.relight(g, w, h, {
      air: [255, 255, 255],
      sun: [0.9, 0.1, wet ? 0.1 : 0.55 * (1 - dark) + 0.12, dark > 0.7 ? [170, 190, 255] : [255, 170, 90]],
      sky: [0, 1, 2].map((i) => [246, 168, 120][i] + ([50, 54, 110][i] - [246, 168, 120][i]) * dark),
      time: picture.time,
      wet: wet ? 1 : 0,
      rain: wet ? 0.8 : 0,
      inside: [0, 0, gy + 1, 0],
      lamps:
        n >= 6 ? Array.from({ length: Math.ceil(w / 45) }, (_, j) => j * 3 + 1).map((i) => [...bulb(i), 14, 70, hex(GLOW[i % 4]), 0.25 + dark * 0.5, 2]) : [],
    });
    if (n >= 6)
      for (let i = 0; i < w / 15; i++) {
        const x = i * 15 + 6,
          y = 19 + Math.sin(i * 0.9) ** 2 * 6;
        box(g, x, y, 2, 3, GLOW[i % 4]);
        glow(g, x + 1, y + 1, 9, hex(GLOW[i % 4]).join(','), 0.05 + dark * 0.05);
      }
    return null;
  };
};
