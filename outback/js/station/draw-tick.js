// Outback: moving the dust, the birds and the wind on (D.tick).
P.parts.stationDraw.tick = (picture) => {
  const { D, dust, flocks, hyp, puff, S, SPOTS } = picture;

  D.tick = (dt, snd, vw) => {
    picture.time += dt;
    picture.gust = 0.35 + 0.3 * Math.sin(picture.time * 0.31) + 0.22 * Math.sin(picture.time * 0.83 + 1);
    picture.fr += dt * (3 + picture.gust * 9);
    for (const i of S.active) {
      const v = hyp(S.vx[i], S.vy[i]);
      if (v > 26 && Math.random() < dt * v * (S.kind[i] ? 0.06 : S.active.length > 400 ? 0.015 : 0.024))
        puff(S.x[i] - S.vx[i] * 0.06, S.y[i], 1, v > 60 ? 2 : 1);
    }
    for (let n = 0; n < S.dogCount(); n++) {
      const q = S.dogs[n];
      if (hyp(q.vx, q.vy) > 80 && Math.random() < dt * 14) puff(q.x, q.y, 1, 0);
    }
    for (const r of S.roos) if (r.z < 2 && r.z > 0) puff(r.x, r.y, 0, 0);
    for (let i = dust.length - 1; i >= 0; i--) {
      const p = dust[i];
      p.t += dt;
      p.x += dt * (5 + picture.gust * 16) * (0.5 + p.w);
      p.z += dt * (5 + p.w * 7);
      if (p.t > p.l) {
        dust[i] = dust.at(-1);
        dust.pop();
      }
    }
    for (const F of flocks) {
      let scare =
        F.away <= 0 &&
        (hyp(S.me.x - F.x, S.me.y - F.y) < 74 ||
          hyp(S.dogs[0].x - F.x, S.dogs[0].y - F.y) < 66 ||
          (picture.time % 0.5 < dt && S.active.some((i) => S.on[i] && hyp(S.x[i] - F.x, S.y[i] - F.y) < 50)));
      if (scare) {
        const q = SPOTS.filter((s) => hyp(s[0] - F.x, s[1] - F.y) > 200 && hyp(s[0] - S.me.x, s[1] - S.me.y) > 170);
        const s = q[(Math.random() * q.length) | 0] || SPOTS[0];
        const d = Math.abs(F.x - S.me.x);
        if (d < vw) for (let i = 0; i < 4; i++) setTimeout(() => snd.galah((F.x - S.me.x) / vw, 0.5 - (d / vw) * 0.35), i * 170);
        F.x = s[0];
        F.y = s[1];
        F.away = 1;
        for (const b of F.b) {
          b.up = 1;
          b.t = -Math.random() * 0.5;
          b.tx = F.x + (Math.random() - 0.5) * 74;
          b.ty = F.y + (Math.random() - 0.5) * 36;
          b.a = Math.random() * 6;
        }
      }
      let up = 0;
      for (const b of F.b) {
        b.t += dt;
        if (b.up) {
          up++;
          if (b.t < 0) continue;
          const dx = b.tx - b.x,
            dy = b.ty - b.y,
            d = hyp(dx, dy),
            v = Math.min(150, 50 + b.t * 80);
          if (d > 5) {
            b.x += (dx / d) * v * dt + Math.sin(b.t * 3 + b.a) * 22 * dt;
            b.y += (dy / d) * v * dt + Math.cos(b.t * 2.3 + b.a) * 14 * dt;
            b.f = dx < 0 ? 1 : 0;
          }
          b.z += ((d > 90 ? 62 + Math.sin(b.a) * 16 : d * 0.6) - b.z) * Math.min(1, dt * 2);
          if (d < 6 && b.z < 6) {
            b.up = 0;
            b.z = 0;
            b.t = 0;
          }
        } else if (b.t > 1.2 + b.f) {
          b.t = -Math.random() * 2;
          if (Math.random() < 0.4) {
            b.f ^= 1;
            b.x += b.f ? -4 : 4;
          }
          b.pk = Math.random() < 0.7;
        }
      }
      F.away = up;
    }
  };
};
