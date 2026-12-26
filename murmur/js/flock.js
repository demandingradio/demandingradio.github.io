/* Murmur — the flock.
 * Boids in world units. The world scrolls up (y decreases) at `cruise`;
 * every bird wants to keep pace with it, and steers relative to that.
 * Holding a finger down calls the flock in tight around a point;
 * letting go lets it loosen and drift. */
(function () {
  'use strict';

  const TUNE = {
    maxRel: 170,      // top speed relative to the scrolling world
    maxForce: 520,
    sepR: 11, aliR: 30, cohR: 56,
    // touching: tight and obedient
    held: { sep: 2.3, ali: 1.0, coh: 0.9, seek: 1.7, swirl: 0.9, sepR: 10 },
    // released: loose, wandering
    free: { sep: 2.0, ali: 0.7, coh: 0.25, seek: 0, swirl: 0, sepR: 19 },
    nearR: 22, back: -1.2, wander: [70, 50], arrive: 70, swirlR: 90,
  };
  // a herd is heavy: slower to turn, slower to stop, wider apart
  const HERD = {
    maxRel: 125, maxForce: 300,
    sepR: 24, aliR: 60, cohR: 110,
    held: { sep: 2.6, ali: 1.2, coh: 0.9, seek: 1.5, swirl: 0.3, sepR: 24 },
    free: { sep: 2.2, ali: 0.8, coh: 0.35, seek: 0, swirl: 0, sepR: 36 },
    nearR: 44, back: -1.0, dodge: 900, wander: [30, 22], arrive: 90, swirlR: 110,
  };
  // a shoal is quick and tight, and turns as one
  const SHOAL = {
    maxRel: 200, maxForce: 760,
    sepR: 10, aliR: 30, cohR: 56,
    held: { sep: 2.3, ali: 1.1, coh: 1.0, seek: 1.8, swirl: 1.3, sepR: 10 },
    free: { sep: 2.0, ali: 0.9, coh: 0.3, seek: 0, swirl: 0, sepR: 19 },
    nearR: 20, back: -1.3, wander: [60, 44], arrive: 60, swirlR: 70,
  };
  const TUNES = { bird: TUNE, horse: HERD, fish: SHOAL };

  let nextId = 1;
  function makeBird(x, y, vx, vy) {
    return {
      id: nextId++, x, y, vx: vx || 0, vy: vy || 0,
      ax: 0, ay: 0,
      flap: Math.random() * 6.28, flapRate: 9 + Math.random() * 4,
      wander: Math.random() * 6.28,
      note: (Math.random() * 1000) | 0,
      alive: true, fate: null, fateT: 0,
      calm: 0,       // seconds since joining (new birds glow briefly)
      lure: 0,       // pull toward a lighthouse, 0..1
    };
  }

  function limit(x, y, m) {
    const d = Math.hypot(x, y);
    if (d > m) { const k = m / d; return [x * k, y * k]; }
    return [x, y];
  }

  // flock: {birds:[], cruise, held, tx, ty}
  // env: { push(b) → [fx, fy] extra force; } (wind, lure, avoidance)
  function step(flock, dt, env) {
    const B = flock.birds;
    const T = flock.tune || TUNE;
    const P = flock.held ? T.held : T.free;
    const n = B.length;
    const cruise = flock.cruise;
    // centroid of the living
    let cx = 0, cy = 0, live = 0;
    for (const b of B) if (b.alive) { cx += b.x; cy += b.y; live++; }
    if (live) { cx /= live; cy /= live; }
    flock.cx = cx; flock.cy = cy; flock.live = live;

    for (let i = 0; i < n; i++) {
      const b = B[i];
      if (!b.alive) continue;
      let sx = 0, sy = 0, ax = 0, ay = 0, ac = 0, hx = 0, hy = 0, hc = 0;
      let near = 0;
      for (let j = 0; j < n; j++) {
        if (i === j) continue;
        const o = B[j];
        if (!o.alive) continue;
        const dx = b.x - o.x, dy = b.y - o.y;
        const d2 = dx * dx + dy * dy;
        if (d2 > T.cohR * T.cohR) continue;
        const d = Math.sqrt(d2) || 0.001;
        if (d < P.sepR) { const k = (P.sepR - d) / P.sepR; sx += dx / d * k; sy += dy / d * k; }
        if (d < T.aliR) { ax += o.vx; ay += o.vy; ac++; }
        hx += o.x; hy += o.y; hc++;
        if (d < T.nearR) near++;
      }
      b.near = near;
      // relative velocity (to the scrolling world)
      const rvx = b.vx, rvy = b.vy + cruise;
      let fx = 0, fy = 0;
      const M = T.maxRel;
      // separation
      fx += sx * M * P.sep * 3; fy += sy * M * P.sep * 3;
      // alignment
      if (ac) { fx += (ax / ac - b.vx) * P.ali * 2; fy += (ay / ac - b.vy) * P.ali * 2; }
      // cohesion: to local neighbours, and a little to the whole flock
      if (hc) { fx += (hx / hc - b.x) * P.coh * 3; fy += (hy / hc - b.y) * P.coh * 3; }
      if (live > 1) { fx += (cx - b.x) * P.coh * 0.6; fy += (cy - b.y) * P.coh * 0.6; }

      if (flock.held) {
        // seek the finger with arrival, then swirl around it — the murmuration
        const dx = flock.tx - b.x, dy = flock.ty - b.y;
        const d = Math.hypot(dx, dy) || 0.001;
        const want = M * Math.min(1, d / T.arrive);
        const dvx = dx / d * want - rvx, dvy = dy / d * want - rvy;
        fx += dvx * P.seek * 2.2; fy += dvy * P.seek * 2.2;
        if (d < T.swirlR) {
          const s = P.swirl * (1 - d / T.swirlR) * M * 2.2 * (b.id % 2 ? 1 : 0.8);
          fx += -dy / d * s; fy += dx / d * s;
        }
      } else {
        // keep pace with the world, wander a touch
        b.wander += (Math.random() - 0.5) * dt * 6;
        fx += -rvx * 0.8 + Math.cos(b.wander) * T.wander[0];
        fy += -rvy * 0.8 + Math.sin(b.wander) * T.wander[1];
      }

      let e = null;
      if (env) { e = env(b); if (!T.dodge) { fx += e[0]; fy += e[1]; } }
      [fx, fy] = limit(fx, fy, T.maxForce * (flock.held ? 1.25 : 1));
      // a heavy herd still shies from what's in front of it, on its own budget
      if (e && T.dodge) { const [ex, ey] = limit(e[0], e[1], T.dodge); fx += ex; fy += ey; }
      b.vx += fx * dt; b.vy += fy * dt;
      // clamp relative speed, and never fly backwards against the world
      let rx = b.vx, ry = b.vy + cruise;
      [rx, ry] = limit(rx, ry, M);
      b.vx = rx; b.vy = ry - cruise;
      // held, they can turn and drop back down the screen, as a murmuration wheels
      // negative: held, they may wheel round and go back. At a slow pace, free ones may drift back too,
      // or their wandering only ever carries them forward.
      const floor = flock.held ? T.back : cruise < 50 ? -0.6 : 0.35;
      if (b.vy > -cruise * floor) b.vy = -cruise * floor;
      b.x += b.vx * dt; b.y += b.vy * dt;
      b.flap += dt * b.flapRate * (1 + Math.min(1, Math.hypot(fx, fy) / 400));
      b.calm += dt;
    }
  }

  // how alone is this bird? (for hawks)
  function isolation(flock, b) {
    let best = Infinity;
    for (const o of flock.birds) {
      if (o === b || !o.alive) continue;
      const d = Math.hypot(o.x - b.x, o.y - b.y);
      if (d < best) best = d;
    }
    return best;
  }

  window.Flock = { TUNE, TUNES, makeBird, step, isolation };
})();
