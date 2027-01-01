// Outback: how the animals get about, every step: grazing, following you, through the gate, up the ramp.
P.parts.station.animals = (station) => {
  const {
    all,
    BOT,
    clamp,
    dam,
    ev,
    face,
    fear,
    feed,
    gate,
    GC,
    GH,
    groups,
    grp,
    GY,
    H,
    head,
    hold,
    hop,
    hx,
    hy,
    hyp,
    kind,
    L,
    line,
    me,
    N,
    on,
    order,
    pk,
    R,
    RAD,
    rnd,
    S,
    setFeed,
    side,
    solid,
    step,
    T,
    tile,
    TOP,
    vx,
    vy,
    W,
    wait,
    x,
    y,
    YL,
    YR,
    zone,
  } = station;

  // ---------- where you've walked, which is where the sheep walk ----------
  const px = [],
    py = [];

  const mark = () => {
    const n = px.length;
    if (!n || hyp(me.x - px[n - 1], me.y - py[n - 1]) >= 3) {
      px.push(me.x);
      py.push(me.y);
      if (n > 900) {
        px.splice(0, 200);
        py.splice(0, 200);
      }
    }
  };

  const back = (d) => {
    const n = px.length - 1,
      i = n - d / 3;
    if (i >= n) return [me.x, me.y, 0, 0];
    if (i <= 1) {
      const ux = px[0] - px[4],
        uy = py[0] - py[4],
        u = hyp(ux, uy) + 0.01,
        m = (1 - i) * 3;
      return [clamp(px[0] + (ux / u) * m, L + 12, R - 12), clamp(py[0] + (uy / u) * m, TOP + 14, BOT - 6), -ux / u, -uy / u];
    }
    const a = i | 0,
      j = Math.max(0, a - 3),
      k = Math.min(n, a + 3),
      ux = px[k] - px[j],
      uy = py[k] - py[j],
      u = hyp(ux, uy) + 0.01;
    return [px[a], py[a], ux / u, uy / u];
  };

  const WIDE = 7,
    wide = () => (order.length > 360 ? 10 : WIDE),
    ROW = 9.5;

  // the way through: to the mouth of the near gate, in, along the track, out the far one
  const through = (i) => {
    const d = S.from ? -1 : 1,
      F1 = line(S.from),
      z = zone(x[i]);
    if (z !== 1 && z === (S.from ? 2 : 0)) {
      if (Math.abs(y[i] - GC) < 17) return [F1 + d * 40, GC + clamp(y[i] - GC, -14, 14)];
      const near = Math.abs(x[i] - F1);
      return [F1 - d * (near < 60 ? 15 : 34), GC + clamp(y[i] - GC, -8, 8)];
    }
    return [line(1 - S.from) + d * 40, clamp(y[i], GC - 15, GC + 15)];
  };

  const CELL = 30,
    GW = Math.ceil((W * T) / CELL) + 1,
    GHH = Math.ceil((H * T) / CELL) + 1,
    first = new Int32Array(GW * GHH),
    next = new Int32Array(N),
    place = new Int32Array(N);

  // an animal that wants to be somewhere and hasn't got anywhere for a second stops minding the trees, the others and you for a moment. (Otherwise one can balance between a tree and the dam for ever.)
  const jam = new Float32Array(N),
    jx = new Float32Array(N),
    jy = new Float32Array(N);

  function animals(dt) {
    decide(dt);
    stride(dt);
  }

  // first, everybody makes up their mind which way to go: following you, off through the gate, or grazing about
  function decide(dt) {
    first.fill(-1);
    for (const i of all) {
      if (on[i] === 5) continue;
      const c = ((y[i] / CELL) | 0) * GW + ((x[i] / CELL) | 0);
      next[i] = first[c];
      first[c] = i;
    }
    order.forEach((i, r) => {
      place[i] = r;
    });
    const mp = side(me.x),
      zf = S.from ? 2 : 0,
      dir = S.from ? -1 : 1,
      wd = wide();
    for (const i of all) {
      const k = kind[i],
        q = groups[grp[i]],
        z = zone(x[i]),
        o = on[i];
      if (o === 5) {
        vx[i] = vy[i] = 0;
        continue;
      }
      let far = 0,
        sx = 0,
        sy = 0,
        wx = 0,
        wy = 0,
        top = 0;
      hop[i] = Math.max(0, hop[i] - dt);
      hold[i] = Math.max(0, hold[i] - dt);
      if (q.mine || head[i] === 0) {
        const cx0 = (x[i] / CELL) | 0,
          cy0 = (y[i] / CELL) | 0;
        for (let gy = Math.max(0, cy0 - 1); gy <= cy0 + 1; gy++)
          for (let gx = Math.max(0, cx0 - 1); gx <= cx0 + 1; gx++)
            for (let j = first[gy * GW + gx]; j >= 0; j = next[j]) {
              if (j === i) continue;
              const dx = x[i] - x[j],
                dy = (y[i] - y[j]) * 1.15,
                room = RAD[k] + RAD[kind[j]] + (o ? -0.5 : 2),
                dq = dx * dx + dy * dy;
              if (dq < room * room) {
                const d = Math.sqrt(dq),
                  w = (room - d) / room / (d + 0.01);
                sx += dx * w;
                sy += dy * w;
              }
            }
      }
      const FAST = [104, 66, 150, 64][k];
      if (o === 1 && !hold[i]) {
        // ---- a sheep behind you
        const r = place[i],
          lane = ((r % wd) - (wd - 1) / 2) * 10.5 + (((i * 37) % 7) - 3),
          [tx0, ty0, ux, uy] = back(24 + ((r / wd) | 0) * ROW + ((i * 53) % 9));
        let tx = tx0,
          ty = ty0;
        const tz = zone(tx);
        if ((z === zf && tz !== zf) || (z === 1 && mp !== S.from)) [tx, ty] = through(i);
        else if (z === 1) {
          ty = clamp(ty, GC - 14, GC + 14);
          if (tz === zf) tx = line(S.from) - dir * 40;
        } else {
          const w = clamp((Math.abs(tx - line(S.from)) - 14) / 70, 0, 1) * 0.75 + 0.25;
          tx += -uy * lane * w;
          ty += ux * lane * w;
          if (z === zf) tx = S.from ? Math.max(tx, YR + 14) : Math.min(tx, YL - 14);
        }
        const dx = tx - x[i],
          dy = ty - y[i],
          d = hyp(dx, dy) + 0.01;
        top = z === 1 ? 118 : Math.min(me.run ? 214 : 172, 24 + d * 2.1);
        if (d > 7) {
          wx = dx / d;
          wy = dy / d;
        } else top = 30;
        far = d > 40;
        fear[i] = d > 12 ? 1 : 0;
        head[i] = me.still > 1.6 && d < 16 && (i * 7) % 5 < 3 ? 1 : 0;
      } else if (o === 1) head[i] = 0;
      else if (o === 4) {
        const near = Math.abs(x[i] - station.RAMP[0]) < 12,
          tx = station.RAMP[0],
          ty = near ? station.RAMP[1] - 14 : GC - 12,
          dx = tx - x[i],
          dy = ty - y[i],
          d = hyp(dx, dy) + 0.01;
        wx = dx / d;
        wy = dy / d;
        top = [92, 58, 96, 54][k];
        head[i] = 0;
        fear[i] = 1;
        far = 1;
        sx *= 0.3;
        sy *= 0.3;
      } else if (o === 3 || (o === 2 && z !== (S.from ? 0 : 2))) {
        const [tx, ty] = through(i),
          dx = tx - x[i],
          dy = ty - y[i],
          d = hyp(dx, dy) + 0.01;
        wx = dx / d;
        wy = dy / d;
        top = FAST;
        head[i] = 0;
        fear[i] = 1;
        far = 1;
      } else {
        // ---- grazing about where it lives, or walking there
        const dx = q.hx - x[i],
          dy = q.hy - y[i],
          d = hyp(dx, dy);
        fear[i] = 0;
        if (d > [30, 34, 26, 7][k]) {
          head[i] = 0;
          wx = dx / d;
          wy = dy / d;
          far = d > 50;
          top = o === 2 ? [58, 40, 90, 44][k] : [30, 62, 150, 62][k];
          if (k > 1 && !o) top = q.slow ? 0 : top;
        } else {
          wait[i] -= dt;
          if (wait[i] < 0) {
            if (head[i]) {
              head[i] = 0;
              wait[i] = 0.4 + rnd();
              const a = rnd() * 6.283;
              hx[i] = Math.cos(a) + dx / 30;
              hy[i] = Math.sin(a) + dy / 30;
            } else {
              head[i] = 1;
              wait[i] = 1.6 + rnd() * 5;
            }
          }
          if (!head[i] && k < 3) {
            wx = hx[i];
            wy = hy[i];
          }
          top = 13;
        }
      }
      {
        const dx = x[i] - me.x,
          dy = y[i] - me.y,
          d = hyp(dx, dy) + 0.01,
          m = RAD[k] + 10;
        if (d < m && jam[i] >= 0) {
          wx += (dx / d) * 2.4;
          wy += (dy / d) * 2.4;
          top = Math.max(top, 62);
        }
      }
      if ((sx || sy) && jam[i] >= 0) {
        const w = o ? 3 : 1.6;
        wx += sx * w;
        wy += sy * w;
        top = Math.max(top, 14);
      }
      if (far && top > 20 && jam[i] >= 0) {
        if (hyp(x[i] - jx[i], y[i] - jy[i]) > 9) {
          jx[i] = x[i];
          jy[i] = y[i];
          jam[i] = 0;
        } else if ((jam[i] += dt) > 1) jam[i] = -1.4;
      } else if (jam[i] < 0) jam[i] = Math.min(0, jam[i] + dt);
      else jam[i] = 0;
      if (z !== 1 && jam[i] >= 0) {
        for (const t of solid) {
          const ox = x[i] - t.x;
          if (ox > 46 || ox < -46) continue;
          const oy = (y[i] - t.y) * 1.5,
            m = hyp(ox, oy),
            b = t.r + RAD[k] + 7;
          if (m < b) {
            const w = (((b - m) / 13) * 2.4) / (m + 0.01);
            wx += (ox - oy * 0.5) * w;
            wy += (oy + ox * 0.5) * w;
          }
        }
        const ox = (x[i] - dam.x) / (dam.a + 6),
          oy = (y[i] - dam.y) / (dam.b + 6),
          m = hyp(ox, oy);
        if (m < 1.12) {
          const w = ((1.12 - m) * 14) / (m + 0.01);
          wx += (ox - oy * 0.6) * w;
          wy += (oy + ox * 0.6) * w;
        }
      }
      const w = hyp(wx, wy),
        v = Math.min(1, w) * top;
      if (w > 0.001) {
        wx = (wx / w) * v;
        wy = (wy / w) * v;
      }
      const e = Math.min(1, dt * [7, 4, 8, 4][k]);
      vx[i] += (wx - vx[i]) * e;
      vy[i] += (wy - vy[i]) * e;
    }
  }

  // second, everybody takes a step: fences, the gate, the ramp, and who's through
  function stride(dt) {
    const open = gate.open > 0.8;
    for (let n = 0; n < all.length; n++) {
      const i = all[n],
        o = on[i];
      if (o === 5) continue;
      const was = side(x[i]);
      let nx = clamp(x[i] + vx[i] * dt, L + 7, R - 7),
        ny = clamp(y[i] + vy[i] * dt * 0.9, TOP + 9, BOT - 2);
      if (open && o && o !== 4 && x[i] > YL - 2 && x[i] < YR + 2) ny = clamp(ny, GY + 6, GY + GH - 3); // already in the yard: never caught behind a gatepost
      for (const F1 of [YL, YR])
        if (Math.abs(nx - F1) < 7 || (x[i] - F1) * (nx - F1) < 0) {
          const lane = open && o && ny > GY + 5 && ny < GY + GH - 2;
          if (!lane) {
            if (open && o && Math.abs(x[i] - F1) < 7) ny = clamp(ny, GY + 6, GY + GH - 3);
            else {
              nx = x[i] < F1 ? F1 - 7 : F1 + 7;
              vx[i] *= 0.3;
            }
          }
        }
      if (nx > YL + 7 && nx < YR - 7 && o) ny = clamp(ny, o === 4 && Math.abs(nx - station.RAMP[0]) < 16 ? station.RAMP[1] - 16 : GY + 5, GY + GH - 2);
      x[i] = nx;
      y[i] = ny;
      if (pk[i] && (o === 1 || o === 3) && x[i] > YL + 16 && x[i] < YR - 16) {
        on[i] = 4;
        hold[i] = 0;
        if (o === 1) order.splice(order.indexOf(i), 1);
        S.got++;
        S.walked++;
        groups[grp[i]].st = 9;
        ev.push({ k: 'ramp', i, kind: kind[i] });
      }
      if (on[i] === 4 && y[i] < station.RAMP[1] - 9) {
        on[i] = 5;
        x[i] = station.RAMP[0];
        y[i] = station.RAMP[1] - 20;
        ev.push({ k: 'in', i, n: S.pack.filter((j) => on[j] === 5).length, of: S.pack.length });
      }
      if (side(x[i]) !== was && (o === 1 || o === 3)) {
        on[i] = 2;
        hold[i] = 0;
        if (o === 1) order.splice(order.indexOf(i), 1);
        S.got++;
        S.walked++;
        const q = groups[grp[i]];
        if (q.st !== 9) {
          q.st = 9;
          [q.hx, q.hy] = q.next || [q.hx, q.hy];
        }
        ev.push({ k: 'through', i, kind: kind[i] });
      }
      const sp = hyp(vx[i], vy[i]);
      step[i] += sp * dt;
      if (sp > 7) {
        const ax = Math.abs(vx[i]),
          ay = Math.abs(vy[i]),
          hor = face[i] < 2 ? ax > ay * 0.75 : ax > ay * 1.35;
        if (kind[i]) {
          if (ax > 4) face[i] = vx[i] < 0 ? 1 : 0;
        } else face[i] = hor ? (vx[i] < 0 ? 1 : 0) : vy[i] < 0 ? 3 : 2;
      }
      if (head[i] && sp < 4) {
        const k = tile(x[i], y[i]);
        if (feed[k] > 0.012) setFeed(k, Math.max(0.01, feed[k] - dt * 0.003 * (0.25 + feed[k])));
      }
    }
  }

  Object.assign(station, { px, py, mark, back, wide, ROW, animals });
};
