// Outback: what the bunches do that isn’t following: cows get pushed, emus bolt, camels suit themselves.
P.parts.station.bunches = (station) => {
  const { act, BOT, clamp, ev, gate, GC, groups, grp, hop, hyp, kindNow, L, line, me, okay, on, R, rnd, S, TOP, YL, YR } = station;

  // ---------- what the bunches do that isn't following: cows get pushed, emus bolt, camels suit themselves ----------
  const F0 = () => line(S.from),
    D0 = () => (S.from ? -1 : 1),
    mouth = () => [F0() - D0() * 40, GC],
    roomy = (a, b) => [clamp(a, S.from ? YR + 46 : L + 46, S.from ? R - 46 : YL - 46), clamp(b, TOP + 46, BOT - 34)];

  function send(q, len, bend = 0) {
    const [mx, my] = mouth(),
      dx = mx - q.hx,
      dy = my - q.hy,
      d = hyp(dx, dy) + 0.01;
    if (d < len + 30) {
      if (gate.want) {
        q.st = 3;
        for (const i of act)
          if (grp[i] === q.id) {
            on[i] = 3;
            hop[i] = 0.3;
          }
      } else [q.hx, q.hy] = [mx - D0() * (14 + rnd() * 30), my + (rnd() - 0.5) * 90];
      return;
    }
    const a = Math.atan2(dy, dx) + bend;
    let [nx, ny] = roomy(q.hx + Math.cos(a) * len, q.hy + Math.sin(a) * len);
    for (let k = 0; k < 14 && !okay(nx, ny, 26); k++) [nx, ny] = roomy(nx + D0() * 12, ny + (ny < GC ? 9 : -9));
    q.hx = nx;
    q.hy = ny;
    for (const i of act) if (grp[i] === q.id) hop[i] = 0.3;
  }

  function lots(dt) {
    const K = kindNow();
    if (!K) return;
    for (const q of groups) {
      if (!q.mine || q.st === 9) continue;
      q.cool = Math.max(0, q.cool - dt);
      if (K === 2 && q.st === 0 && q.n && !q.cool) {
        const dx = q.x - me.x,
          dy = q.y - me.y,
          d = hyp(dx, dy) + 0.01;
        if (d < 54) {
          const [mx, my] = mouth(),
            g = hyp(mx - q.x, my - q.y) + 0.01,
            a = rnd() * 6.283;
          let [nx, ny] = roomy(
            q.x + ((dx / d) * 0.8 + ((mx - q.x) / g) * 0.35 + Math.cos(a) * 0.45) * 135,
            q.y + ((dy / d) * 0.8 + ((my - q.y) / g) * 0.35 + Math.sin(a) * 0.45) * 135,
          );
          if (hyp(nx - q.x, ny - q.y) < 60) {
            nx = q.x + D0() * 40;
            ny = GC + (rnd() - 0.5) * 330;
          }
          [q.hx, q.hy] = roomy(nx, ny);
          q.cool = 1.1;
          ev.push({ k: 'bolt', x: q.x, y: q.y });
        }
      }
      if (K === 3 && q.st === 1) {
        const d = hyp(q.x - me.x, q.y - me.y);
        q.slow = d > 128;
        if (!q.slow) {
          if (q.pause > 0) q.pause -= dt;
          else if (hyp(q.x - q.hx, q.y - q.hy) < 28) {
            if (q.route.length) {
              [q.hx, q.hy] = q.route.shift();
              q.pause = q.route.length ? 0.5 + rnd() * 0.7 : 0;
            } else if (gate.want) {
              q.st = 3;
              q.slow = false;
              for (const i of act) if (grp[i] === q.id) on[i] = 3;
            }
          }
        }
      }
    }
  }

  Object.assign(station, { F0, D0, mouth, roomy, send, lots });
};
