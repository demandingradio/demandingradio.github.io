// Outback: round light, and the light that falls out of a window.
P.parts.look.lamps = (light) => {
  const { can, clamp, K } = light;

  // round light, and the light that falls out of a window: made once each, and kept
  const kept = new Map(),
    keep = (id, f) => {
      let c = kept.get(id);
      if (!c) {
        c = f();
        if (kept.size > 90) kept.delete(kept.keys().next().value);
        kept.set(id, c);
      }
      return c;
    };

  const pool = (K.pool = (g, x, y, r, c, a, sq = 0.72) => {
    if (a <= 0.004) return;
    r = Math.round(r);
    const im = keep('p' + r + c + sq, () => {
      const [q, b] = can(r * 2, Math.max(2, Math.round(r * 2 * sq)));
      b.setTransform(1, 0, 0, sq, r, r * sq);
      const G = b.createRadialGradient(0, 0, 0, 0, 0, r);
      G.addColorStop(0, `rgba(${c},1)`);
      G.addColorStop(0.35, `rgba(${c},.55)`);
      G.addColorStop(0.7, `rgba(${c},.16)`);
      G.addColorStop(1, `rgba(${c},0)`);
      b.fillStyle = G;
      b.fillRect(-r, -r, r * 2, r * 2);
      return q;
    });
    g.globalAlpha = Math.min(1, a);
    g.drawImage(im, Math.round(x - r), Math.round(y - im.height / 2));
    g.globalAlpha = 1;
  });

  const spill = (K.spill = (g, x, y, w, len, a, slant) => {
    if (a <= 0.004) return;
    const s = clamp(Math.round(slant * 2) / 2, -2, 2),
      W0 = Math.round(w * 2.5 + 32),
      im = keep('s' + w + ',' + len + ',' + s, () => {
        const [q, b] = can(W0, len);
        for (let j = 0; j < len; j++) {
          const t = j / len,
            W = w * (1 + t * 1.5),
            k = (1 - t) ** 1.5;
          if (t > 0.3 && t < 0.36) continue;
          const X = W0 / 2 + s * t * 14 - W / 2;
          for (const [u, v] of [
            [0, 0.46],
            [0.54, 1],
          ]) {
            b.fillStyle = `rgba(255,186,70,${k.toFixed(3)})`;
            b.fillRect(Math.round(X + W * u), j, Math.round(W * (v - u)), 1);
          }
        }
        return q;
      });
    g.globalAlpha = Math.min(1, a);
    g.drawImage(im, Math.round(x - W0 / 2), Math.round(y));
    g.globalAlpha = 1;
  });

  Object.assign(light, { keep, pool, spill });
};
