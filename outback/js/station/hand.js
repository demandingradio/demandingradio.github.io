// Outback: what's in your hand. Left click uses it, and something small comes of it.
P.makeHand = function (S, A, snd) {
  const { hyp } = P;
  const { box, OUT } = A,
    H = { swing: 0, tool: 'whistle', ball: null, holes: [], drops: [], hearts: [], lamp: 0 };
  let D = null;
  H.draw = (d) => {
    D = d;
  };
  S.tool = 0;
  const DIR = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ],
    front = (k) => {
      const d = DIR[S.me.face];
      return [S.me.x + d[0] * k, S.me.y + d[1] * k * 0.8];
    };
  H.name = () => P.TOOLS[S.tool][0];
  const heart = (x, y) => H.hearts.push({ x, y, t: 0 });
  H.heart = heart;
  // aim: where the mouse is, if it's the mouse that asked
  H.use = (aim) => {
    const k = (H.tool = H.name()),
      me = S.me,
      ax = aim ? aim.x - me.x : 0,
      ay = aim ? aim.y - me.y + 8 : 0,
      ad = hyp(ax, ay);
    if (aim && ad > 6) me.face = Math.abs(ax) > Math.abs(ay) * 0.9 ? (ax < 0 ? 1 : 0) : ay < 0 ? 3 : 2;
    const [fx, fy] = front(18);
    H.swing = 0.34;
    if (k === 'whistle') {
      snd.whistle(['up', 'bring', 'heel', 'sit'][(Math.random() * 4) | 0]);
      for (let i = 0; i < S.dogCount(); i++) {
        S.dogs[i].jobs.length = 0;
        S.dogs[i].hop = 0.3;
        S.dogs[i].idle = 0;
      }
      return null;
    }
    if (k === 'shovel') {
      snd.dig();
      H.holes.push({ x: fx, y: fy, t: 0 });
      if (H.holes.length > 24) H.holes.shift();
      if (D) for (let i = 0; i < 6; i++) D.puff(fx + (Math.random() - 0.5) * 14, fy, 3, 0);
      if (Math.random() < 0.07) return P.FIND(Math.random());
      return null;
    }
    if (k === 'bucket') {
      snd.splash();
      for (let i = 0; i < 22; i++)
        H.drops.push({ x: fx + (Math.random() - 0.5) * 34, y: fy + (Math.random() - 0.5) * 22, z: 10 + Math.random() * 12, t: -Math.random() * 0.12 });
      for (let j = -1; j <= 1; j++)
        for (let i = -1; i <= 1; i++) {
          const x = ((fx / 16) | 0) + i,
            y = ((fy / 16) | 0) + j,
            q = y * S.W + x;
          if (S.cap[q] > 0.05) {
            S.feed[q] = Math.min(S.cap[q], S.feed[q] + 0.2);
            S.stale.add(q);
          }
        }
      return null;
    }
    if (k === 'torch') {
      H.lamp = S.lamp = H.lamp ? 0 : 1;
      snd.tock();
      return null;
    }
    if (k === 'axe') {
      snd.toss();
      return null;
    }
    if (k === 'ball' && !H.ball) {
      const p = Math.max(90, Math.min(330, ad * 1.3)),
        d = aim && ad > 6 ? [(ax / ad) * p, (ay / ad) * p] : [DIR[me.face][0] * 210 + me.vx * 0.4, DIR[me.face][1] * 170 + me.vy * 0.4];
      snd.toss();
      H.ball = { x: me.x, y: me.y, z: 16, vx: d[0], vy: d[1], vz: 92, ph: 0, t: 0 };
    }
    return null;
  };
  H.fire = () => {
    H.gun = 0.9;
  };
  // the rifle, up at your shoulder: whichever way you're facing
  const rifle = (g, x, y, f) => {
    const d = f === 1 ? -1 : 1,
      b = (a, c, w, h, col) =>
        box(
          g,
          f < 2 ? (d > 0 ? x + a : x - a - w) : x + c,
          f < 2 ? y + c : f === 2 ? y + a * 0.6 : y - a * 0.6 - w * 0.6,
          f < 2 ? w : h,
          f < 2 ? h : Math.ceil(w * 0.6),
          col,
        );
    b(-5, -1, 21, 4, OUT);
    b(-6, 0, 9, 4, OUT);
    b(-5, 0, 8, 2, '#a8683c');
    b(-5, 0, 8, 1, '#cf9058');
    b(3, 0, 6, 1, '#8f6446');
    b(4, -1, 11, 1, '#8f95a3');
    b(2, -3, 7, 2, OUT);
    b(3, -3, 5, 1, '#c3c9d3');
  };
  H.gun = 0;
  H.tick = (dt) => {
    H.gun = Math.max(0, H.gun - dt);
    H.swing = Math.max(0, H.swing - dt);
    for (const L of [H.drops, H.hearts])
      for (let i = L.length - 1; i >= 0; i--) {
        L[i].t += dt;
        if (L[i].t > (L === H.drops ? 0.5 : 1)) L.splice(i, 1);
      }
    for (const q of H.drops) if (q.t > 0) q.z = Math.max(0, q.z - 60 * dt);
    for (const q of H.holes) q.t += dt;
    const b = H.ball,
      dog = S.dogs[0];
    if (!b) return;
    b.t += dt;
    if (b.ph < 2) {
      b.vz -= 330 * dt;
      b.z += b.vz * dt;
      const nx = b.x + b.vx * dt,
        ny = b.y + b.vy * dt;
      b.x = Math.max(S.L + 14, Math.min(S.R - 14, nx));
      b.y = Math.max(S.TOP + 14, Math.min(S.BOT - 8, ny));
      for (const F of [S.YL, S.YR])
        if (Math.abs(b.x - F) < 9 && b.z < 15) {
          b.vx *= -0.5;
          b.x = F + (S.me.x < F ? -10 : 10);
        }
      if (b.z <= 0) {
        b.z = 0;
        if (Math.abs(b.vz) > 40) {
          snd.bounce(Math.min(1, Math.abs(b.vz) / 120));
          b.vz *= -0.52;
        } else b.vz = 0;
        b.vx *= 0.72;
        b.vy *= 0.72;
      }
      if (!b.vz) {
        b.vx *= 1 - dt * 3;
        b.vy *= 1 - dt * 3;
      }
    }
    if (b.ph === 0 && b.t > 0.12) {
      b.ph = 1;
      snd.bark(0, 0.4);
    }
    if (b.ph === 1) {
      dog.jobs.length = 0;
      dog.jobs.push([b.x, b.y]);
      dog.jt = 0;
      if (hyp(dog.x - b.x, dog.y - b.y) < 13 && b.z < 9) {
        b.ph = 2;
        dog.jobs.length = 0;
        snd.step(1);
      }
      if (b.t > 9) H.ball = null;
    } else if (b.ph === 2) {
      dog.jobs.length = 0;
      dog.idle = 0;
      b.x = dog.x + (dog.dir === 1 ? -9 : 9);
      b.y = dog.y;
      b.z = 7;
      if (hyp(dog.x - S.me.x, dog.y - S.me.y) < 34) {
        H.ball = null;
        snd.heart();
        heart(dog.x, dog.y - 14);
        S.seen.fetch = (S.seen.fetch || 0) + 1;
      }
    }
  };
  // for the paddock's picture: things on the ground, in the air, and in your hand
  H.show = (L0, g, cx, cy, time) => {
    const R = Math.round;
    for (const q of H.holes)
      L0.push([
        q.y - 14,
        13,
        () => {
          const x = R(q.x - cx),
            y = R(q.y - cy);
          box(g, x - 6, y - 2, 12, 4, '#8a4a30');
          box(g, x - 4, y - 3, 8, 6, '#8a4a30');
          box(g, x - 4, y - 2, 8, 3, '#5b2c22');
          box(g, x + 5, y - 1, 5, 3, '#e8ae80');
          box(g, x + 6, y - 2, 3, 1, '#f1c8a0');
        },
      ]);
    for (const q of S.glint)
      if (!q.done)
        L0.push([
          q.y,
          13,
          () => {
            const x = R(q.x - cx),
              y = R(q.y - cy),
              s = Math.sin(time * 3 + q.v * 9),
              z = s > 0.75 ? 3 : s > 0.2 ? 2 : s > -0.3 ? 1 : 0;
            box(g, x - 4, y, 9, 2, '#a4553a');
            box(g, x - 2, y - 1, 5, 2, '#c9744f');
            if (z) {
              box(g, x - z, y - 3, z * 2 + 1, 1, '#fffbe0');
              box(g, x, y - 3 - z, 1, z * 2 + 1, '#fffbe0');
            }
          },
        ]);
    if (H.ball) {
      const b = H.ball;
      L0.push([
        b.y + 1,
        13,
        () => {
          const x = R(b.x - cx),
            y = R(b.y - cy);
          if (b.ph < 2) box(g, x - 2, y, 5, 1, 'rgba(58,20,32,.35)');
          const z = R(b.z);
          box(g, x - 3, y - 6 - z, 6, 6, OUT);
          box(g, x - 2, y - 5 - z, 4, 4, '#d9432f');
          box(g, x - 2, y - 5 - z, 2, 1, '#ffb09a');
        },
      ]);
    }
    for (const q of H.drops)
      if (q.t > 0)
        L0.push([
          q.y,
          13,
          () => {
            if (q.z > 0) box(g, R(q.x - cx), R(q.y - cy - q.z), 1, 3, '#bfe6ee');
            else {
              box(g, R(q.x - cx) - 1, R(q.y - cy), 3, 1, '#7fc0d0');
            }
          },
        ]);
    for (const q of H.hearts)
      L0.push([
        q.y + 60,
        13,
        () => {
          const x = R(q.x - cx),
            y = R(q.y - cy - q.t * 16);
          g.globalAlpha = Math.min(1, (1 - q.t) * 2);
          for (const [c, o] of [
            ['#5b1a1a', 1],
            ['#e0503c', 0],
          ]) {
            box(g, x - 3 - o, y - o, 3 + o * 2, 3 + o * 2, c);
            box(g, x + 1 - o, y - o, 3 + o * 2, 3 + o * 2, c);
            box(g, x - 2 - o, y + 2 - o, 5 + o * 2, 2 + o * 2, c);
            box(g, x - 1 - o, y + 4 - o, 3 + o * 2, 1 + o * 2, c);
          }
          g.globalAlpha = 1;
        },
      ]);
    const me = S.me;
    if (S.carry) return;
    if (S.fish || H.gun) {
      const f = me.face;
      L0.push([me.y + (f === 3 ? -0.2 : 0.2), 13, () => rifle(g, R(me.x - cx + [4, -4, 2, -2][f]), R(me.y - cy - (H.gun > 0.84 ? 15 : 14)), f)]);
      return;
    }
    const it = H.swing > 0 ? H.swing / 0.34 : 0;
    if (it || (H.lamp && H.name() === 'torch')) {
      const im = A.icon[it ? H.tool : 'torch'],
        f = me.face,
        s = Math.sin(it * Math.PI),
        X = f === 0 ? 10 + s * 3 : f === 1 ? -10 - s * 3 : f === 2 ? 5 : -5,
        Y = f === 3 ? -19 : -13 + (H.tool === 'shovel' ? s * 6 : -s * 3);
      L0.push([
        me.y + (f === 3 ? -0.2 : 0.2),
        13,
        () => {
          const x = R(me.x - cx + X),
            y = R(me.y - cy + Y);
          g.save();
          g.translate(x, y);
          if (f === 1) g.scale(-1, 1);
          if (it && H.tool === 'shovel') g.rotate(1.2 - it * 1.5);
          if (it && H.tool === 'axe') {
            g.translate(2, -4);
            g.rotate(1.5 - it * 2.6);
          }
          g.drawImage(im, -8, -8);
          g.restore();
        },
      ]);
    }
  };
  return H;
};
