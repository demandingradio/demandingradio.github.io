/* Murmur — the journeys. Air, land and water: a flock, a herd, a shoal.
 * Hold your thumb down and they gather close and hush; let go and they sing,
 * and the lost ones hear and come. */
(function () {
  'use strict';
  const World = window.World;
  const { W, LEG, CH, legAt, paintChunk, build } = World;
  const F = window.Flock, S = window.Sound;
  const $ = (id) => document.getElementById(id);
  const cv = $('sky'), g = cv.getContext('2d');

  /* ---------- save ---------- */
  const KEY = 'murmur_v1';
  let save = { best: 0, flights: 0, moves: {} };
  try { Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  if (!save.moves) save.moves = {};
  // the first version only knew the air
  if (save.best && !save.moves.air) save.moves.air = { best: save.best, home: true };
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };
  const done = (id) => !!(save.moves[id] && save.moves[id].home);
  const isOpen = (id) => id === 'air' || (id === 'land' && done('air')) || (id === 'water' && done('land')) ||
    (id === 'together' && done('air') && done('land') && done('water'));
  const ORDER = ['air', 'land', 'water', 'together'];

  /* ---------- view ---------- */
  let SW = 0, SH = 0, dpr = 1, scale = 1, VH = 800;
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    SW = window.innerWidth; SH = window.innerHeight;
    cv.width = Math.round(SW * dpr); cv.height = Math.round(SH * dpr);
    scale = SW / W;
    // very wide screens: keep the world column readable, centred
    if (SH / SW < 1.15) scale = Math.min(scale, SH / 760);
    VH = SH / scale;
    chunks.clear();
  }
  const ox = () => (SW - W * scale) / 2; // horizontal letterbox offset in px

  /* ---------- the creatures ---------- */
  // size: drawn length. join: how close you pass to pick one up. call: how far the song carries.
  const KIND = {
    bird: { size: 10, join: 34, call: 175, flinch: 26, pred: 'hawk', predSize: 17, predSpeed: 250, word: ['bird', 'birds'] },
    horse: { size: 22, join: 48, call: 195, flinch: 38, pred: 'wolf', predSize: 16, predSpeed: 205, word: ['horse', 'horses'] },
    fish: { size: 11, join: 32, call: 170, flinch: 22, pred: 'shark', predSize: 44, predSpeed: 228, word: ['fish', 'fish'] },
  };
  const COATS = [
    { body: '#6b4026', mane: '#1e1410' }, { body: '#8a4a24', mane: '#5a2c14' }, { body: '#b9b3a8', mane: '#6d675d' },
    { body: '#2e2724', mane: '#121010' }, { body: '#a98a5c', mane: '#3a2a1a' }, { body: '#d8d2c6', mane: '#948d82' },
    { body: '#5a3a28', mane: '#1a1210' },
  ];
  const WOLF = { body: '#a29c92', mane: '#4e4a45' };
  const BASE = { reeds: '#69623f', moor: '#7b7650', shallows: '#d6c69c', estuary: '#7a6549' };

  /* ---------- game state ---------- */
  let MV = World.use('air'), LEGS = World.LEGS, CRUISE = MV.cruise;
  let phase = 'title';
  let camY = 0;            // world y at the top of the screen
  let flock, others = [], world, strays, preds, strikes, bits, flashes;
  let tipIdx, spawnIdx, legNow, legStats, tStorm, finaleT, wind, peak;
  let lastT = 0, timeScale = 1;
  let song = 0, rings = [], ringT = 0;   // song: 0 held close, 1 let go and singing
  const chunks = new Map();

  function makeFlock(kind) {
    return { birds: [], cruise: CRUISE, held: false, tx: W / 2, ty: 0, kind, tune: F.TUNES[kind], cx: W / 2, cy: 0, live: 0 };
  }
  function spawn(fl, n, x, y, spread) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.28, r = Math.random() * spread;
      const b = F.makeBird(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.7, 0, -CRUISE);
      b.kind = fl.kind; b.calm = 99; b.coat = COATS[b.id % COATS.length];
      if (fl.kind === 'horse') b.flapRate = 7 + Math.random() * 2;
      if (fl.kind === 'fish') b.flapRate = 10 + Math.random() * 6;
      fl.birds.push(b);
    }
  }
  const allFlocks = () => (others.length ? [flock, ...others] : [flock]);
  const clampN = (v, lo, hi) => Math.max(lo, Math.min(hi, v || 0));

  function newFlight(id, seed) {
    MV = World.use(id); LEGS = World.LEGS; CRUISE = MV.cruise;
    chunks.clear();
    world = build(seed || 1);
    camY = -VH;
    const cy = camY + VH * 0.66;
    others = [];
    if (MV.kind === 'all') {
      // everyone you brought home, together
      flock = makeFlock('bird');
      spawn(flock, clampN(save.moves.air && save.moves.air.best, 14, 60), W / 2, cy - 40, 50);
      const herd = makeFlock('horse');
      spawn(herd, clampN(save.moves.land && save.moves.land.best, 6, 26), W * 0.5, cy + 40, 40);
      const shoal = makeFlock('fish');
      const ch = World.channels(-cy)[1];
      spawn(shoal, clampN(save.moves.water && save.moves.water.best, 14, 60), ch.x, cy, 14);
      others = [herd, shoal];
    } else {
      flock = makeFlock(MV.kind);
      spawn(flock, MV.start, W / 2, cy, MV.kind === 'horse' ? 50 : 40);
    }
    strays = world.strays.map((s) => ({ x: s.x, y: s.y, ph: Math.random() * 6, joined: false, id: Math.random() * 999 | 0 }));
    preds = []; strikes = []; bits = []; flashes = [];
    tipIdx = 0; spawnIdx = 0; legNow = -1; tStorm = 1.5; finaleT = 0; wind = 0; peak = MV.start;
    legStats = LEGS.map(() => ({ lost: 0, joined: 0 }));
    song = 0; rings = []; ringT = 0;
  }

  // distance of the flock's "line" on screen
  const flyD = () => -(camY + VH * 0.62);

  /* ---------- input ---------- */
  let pointer = null;
  function toWorld(px, py) { return [(px - ox()) / scale, camY + py / scale]; }
  cv.addEventListener('pointerdown', (e) => {
    S.unlock();
    if (phase !== 'fly') return;
    pointer = { id: e.pointerId, x: e.clientX, y: e.clientY };
    try { cv.setPointerCapture(e.pointerId); } catch (er) {}
  });
  cv.addEventListener('pointermove', (e) => { if (pointer && e.pointerId === pointer.id) { pointer.x = e.clientX; pointer.y = e.clientY; } });
  const up = (e) => { if (pointer && e.pointerId === pointer.id) pointer = null; };
  cv.addEventListener('pointerup', up);
  cv.addEventListener('pointercancel', up);

  /* ---------- the world's pull on each one ---------- */
  function nearestChannel(x, d) {
    let best = null, bd = 1e9;
    for (const c of World.channels(d)) { const dd = Math.abs(c.x - x); if (dd < bd) { bd = dd; best = c; } }
    return best;
  }
  function forces(b) {
    let fx = 0, fy = 0;
    const K = KIND[b.kind];
    // walls
    if (b.x < 16) fx += (16 - b.x) * 22;
    if (b.x > W - 16) fx -= (b.x - (W - 16)) * 22;
    // don't outrun the screen, and don't fall off the bottom of it
    const top = camY + 70;
    if (b.y < top) fy += (top - b.y) * 14;
    const bot = camY + VH - 26;
    if (b.y > bot) fy -= (b.y - bot) * 16;
    // obstacles: they flinch from what's close
    for (const r of world.rocks) {
      const dy = b.y - r.y;
      if (dy > 60 || dy < -60) continue;
      const dx = b.x - r.x, d = Math.hypot(dx, dy) || 0.01;
      const reach = r.r + K.flinch;
      const shy = b.kind === 'horse' ? 2.6 : 1;
      if (d < reach) { const k = (reach - d) / reach; fx += dx / d * k * 380 * shy; fy += dy / d * k * 200 * shy; }
    }
    // wind in the air, current in the sea
    fx += wind;
    // a river's current, strongest midstream
    const bd = -b.y;
    for (const rv of world.rivers) {
      if (bd < rv.from || bd > rv.to) continue;
      fx += rv.dir * rv.force * Math.sin(Math.PI * (bd - rv.from) / (rv.to - rv.from));
    }
    // lights that pull
    for (const L of world.lights) {
      if (!L.on) continue;
      const dx = L.x - b.x, dy = L.y - b.y, d = Math.hypot(dx, dy) || 0.01;
      if (d > L.range) continue;
      if (L.kind === 'beam') {
        const a = Math.atan2(-dy, -dx); // from the light to the bird
        const da = Math.abs(((a - L.ang) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI);
        if (da < L.half) b.lure = Math.min(1, b.lure + 0.06);
      } else if (d < L.range * 0.62) b.lure = Math.min(1, b.lure + 0.022);
      if (b.lure > 0.01) {
        const pull = 330 * b.lure * (flock.held ? 0.42 : 1);
        fx += dx / d * pull; fy += dy / d * pull;
      }
    }
    b.lure *= 0.985;
    // together: the shoal keeps to the channels
    if (MV.kind === 'all' && b.kind === 'fish') {
      const c = nearestChannel(b.x, bd);
      const off = b.x - c.x, lim = Math.max(4, c.w * 0.7);
      if (Math.abs(off) > lim) fx -= (off - Math.sign(off) * lim) * 30;
    }
    return [fx, fy];
  }

  /* ---------- losing and finding them ---------- */
  function lose(b, fate) {
    if (!b.alive) return;
    b.alive = false; b.fate = fate; b.fateT = 0;
    b.fx = b.x; b.fy = b.y; b.fvx = b.vx; b.fvy = b.vy + CRUISE;
    const li = Math.max(0, legNow);
    legStats[li].lost++;
    legStats[li][fate] = (legStats[li][fate] || 0) + 1;
    const sx = Math.max(0, Math.min(1, b.x / W));
    S.lost(sx);
    buzz(18);
    if (b.kind === 'bird') for (let i = 0; i < 5; i++) bits.push({ kind: 'feather', x: b.x, y: b.y, vx: (Math.random() - 0.5) * 60, vy: (Math.random() - 0.5) * 60 - CRUISE * 0.6, a: Math.random() * 6, t: 0 });
    if (b.kind === 'fish') for (let i = 0; i < 6; i++) bits.push({ kind: 'bubble', x: b.x, y: b.y, vx: (Math.random() - 0.5) * 30, vy: -CRUISE - 20 - Math.random() * 30, a: 0, t: 0 });
    bumpCount('drop');
  }

  function joinStray(s) {
    s.joined = true;
    const b = F.makeBird(s.x, s.y, s.vx || 0, s.vy || -CRUISE * 0.6);
    b.kind = flock.kind; b.calm = 0; b.coat = COATS[b.id % COATS.length];
    if (b.kind === 'horse') b.flapRate = 7 + Math.random() * 2;
    if (b.kind === 'fish') b.flapRate = 10 + Math.random() * 6;
    flock.birds.push(b);
    legStats[Math.max(0, legNow)].joined++;
    S.join(Math.max(0, Math.min(1, s.x / W)));
    buzz(6);
    bumpCount('bump');
  }

  let bumpTimer = 0;
  function bumpCount(cls) {
    const c = document.querySelector('.count');
    c.classList.remove('bump', 'drop'); void c.offsetWidth; c.classList.add(cls);
    clearTimeout(bumpTimer); bumpTimer = setTimeout(() => c.classList.remove(cls), 700);
  }
  function buzz(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} }

  /* ---------- hunters: hawk, wolf, shark ---------- */
  function spawnPred(side) {
    const K = KIND[flock.kind];
    preds.push({
      kind: K.pred, x: side < 0 ? -40 : W + 40, y: camY + VH * 0.3, vx: 0, vy: -CRUISE, side,
      state: 'stalk', t: 0, target: null, misses: 0, prey: null, flap: 0, size: K.predSize, speed: K.predSpeed,
    });
    S.pred(K.pred);
  }
  function updatePred(h, dt) {
    h.t += dt; h.flap += dt * (h.kind === 'hawk' ? 6 : 9);
    const fl = flock;
    if (h.state === 'stalk') {
      // shadow the group from the side for a moment, then commit
      const gx = fl.cx + h.side * 130, gy = fl.cy - 40;
      h.vx += ((gx - h.x) * 3 - h.vx) * dt * 2.5;
      h.vy += ((gy - h.y) * 3 - (h.vy + CRUISE)) * dt * 2.5;
      if (h.t > 1.8) { h.state = 'dive'; h.t = 0; pickPrey(h); }
    } else if (h.state === 'dive') {
      if (!h.target || !h.target.alive) pickPrey(h);
      if (!h.target) { h.state = 'leave'; return move(); }
      const dx = h.target.x - h.x, dy = h.target.y - h.y, d = Math.hypot(dx, dy) || 0.01;
      const sp = h.speed;
      h.vx += (dx / d * sp - h.vx) * dt * 4;
      h.vy += (dy / d * sp - (h.vy + CRUISE)) * dt * 4;
      if (d < 16) {
        // the confusion effect: one in a crowd is hard to single out
        if ((h.target.near || 0) >= 3 && Math.random() < 0.85) {
          h.misses++; h.state = 'swerve'; h.t = 0;
          if (h.misses >= 2) h.state = 'leave';
        } else {
          h.prey = h.target; lose(h.target, 'caught'); h.state = 'leave'; h.t = 0;
        }
      }
      if (h.t > 3.5) { h.state = 'leave'; }
    } else if (h.state === 'swerve') {
      h.vx += (h.side * 220 - h.vx) * dt * 3; h.vy += (-60 - (h.vy + CRUISE)) * dt * 3;
      if (h.t > 0.9) { h.state = 'dive'; h.t = 0; pickPrey(h); }
    } else if (h.state === 'leave') {
      h.vx += (h.side * 260 - h.vx) * dt * 2; h.vy += (-200 - h.vy) * dt * 2;
    }
    move();
    function move() { h.x += h.vx * dt; h.y += h.vy * dt; }
  }
  function pickPrey(h) {
    let best = null, bs = -1;
    for (const b of flock.birds) {
      if (!b.alive) continue;
      const iso = F.isolation(flock, b);
      const reach = Math.hypot(b.x - h.x, b.y - h.y);
      const s = iso * 2 - reach * 0.15;
      if (s > bs) { bs = s; best = b; }
    }
    h.target = best;
  }

  /* ---------- a frame ---------- */
  function steer(fl, x, y, d) {
    fl.tx = Math.max(10, Math.min(W - 10, x));
    fl.ty = y;
    if (fl.kind === 'fish' && MV.kind === 'all') fl.tx = nearestChannel(fl.tx, d).x;
  }
  function update(dt) {
    const D = flyD();
    const li = legAt(D);
    if (li !== legNow) enterLeg(li);
    const fls = allFlocks();

    // pace: the world scrolls on; in the finale it eases to a stop
    if (phase === 'finale') for (const fl of fls) fl.cruise = Math.max(0, fl.cruise - dt * CRUISE * 0.24);
    camY -= flock.cruise * dt;

    // finger, or the finale's dance
    if (phase === 'finale') {
      finaleT += dt;
      const t = finaleT;
      fls.forEach((fl, i) => {
        fl.held = true;
        const x = W / 2 + Math.sin(t * 0.7 + i * 2) * 120 + Math.sin(t * 1.9) * 30;
        const y = camY + VH * (0.5 + i * 0.12) + Math.sin(t * 1.1 + i) * VH * (fl.kind === 'horse' ? 0.08 : 0.18);
        steer(fl, x, y, -y);
      });
    } else if (pointer) {
      const [x, y] = toWorld(pointer.x, pointer.y);
      const ty = Math.min(camY + VH - 46, Math.max(camY + 80, y - 70));
      // together: the flock at your thumb, the herd lower on the mud, the shoal in the nearest channel
      fls.forEach((fl, i) => { fl.held = true; const yy = Math.min(camY + VH - 46, ty + (i === 1 ? 130 : i === 2 ? 60 : 0)); steer(fl, x + (i === 1 ? (x < W / 2 ? 50 : -50) : 0), yy, -yy); });
    } else for (const fl of fls) fl.held = false;

    // let go and they sing; hold them and they hush. The finale is all song.
    if (phase === 'finale') song = Math.min(1, song + dt);
    else song = flock.held ? Math.max(0, song - dt * 2.5) : Math.min(1, song + dt * 1.2);
    ringT -= dt;
    if (song > 0.45 && ringT <= 0 && flock.live) { ringT = 1.25; rings.push({ x: flock.cx, y: flock.cy, t: 0 }); }
    for (const rg of rings) { rg.t += dt; rg.y -= flock.cruise * dt; }
    rings = rings.filter((rg) => rg.t < 1.6);
    for (const fl of fls) for (const b of fl.birds) {
      if (b.singIn != null) { b.singIn -= dt; if (b.singIn <= 0) { b.glow = 1; b.singIn = null; } }
      else if (b.glow) b.glow = Math.max(0, b.glow - dt * 2.2);
    }

    // tips
    while (tipIdx < world.tips.length && world.tips[tipIdx].d <= D + 60) { showTip(world.tips[tipIdx].text); tipIdx++; }
    // hunters
    while (spawnIdx < world.spawns.length && world.spawns[spawnIdx].d <= D) {
      const s = world.spawns[spawnIdx++];
      if (s.kind === 'pred') spawnPred(s.side);
    }
    // wind / current
    let w = 0;
    for (const gu of world.gusts) if (D > gu.from && D < gu.to) {
      const t = (D - gu.from) / (gu.to - gu.from);
      w += gu.dir * gu.force * Math.sin(t * Math.PI);
    }
    wind = w;
    // lights
    for (const L of world.lights) {
      L.on = D > L.from && D < L.to;
      if (L.on && L.kind === 'beam') L.ang += L.speed * dt;
    }
    // storms and diving gannets: warned strikes near the group
    const storm = world.storms.find((s) => D > s.from && D < s.to);
    if (storm && phase === 'fly') {
      tStorm -= dt;
      if (tStorm <= 0) {
        tStorm = 2.2 + Math.random() * 1.2;
        // aim near where they'll be, sometimes right at them
        const off = Math.random() < 0.35 ? 0 : 40 + Math.random() * 60;
        const a = Math.random() * 6.28;
        const dive = storm.kind === 'dive';
        strikes.push({ kind: storm.kind, x: flock.cx + Math.cos(a) * off, y: flock.cy - CRUISE * 1.6 + Math.sin(a) * off * 0.6, t: 0, tel: dive ? 1.5 : 1.6, r: dive ? 32 : 36, hit: false });
        if (dive) S.dive(); else S.flash();
      }
    }

    for (const fl of fls) F.step(fl, dt, forces);

    // the hard edges of the world
    for (const fl of fls) for (const b of fl.birds) {
      if (!b.alive) { b.fateT += dt; continue; }
      if (MV.kind === 'all') continue;
      if (b.y > camY + VH + 14) { lose(b, 'behind'); continue; }
      for (const r of world.rocks) {
        const dy = b.y - r.y;
        if (dy > r.r + 4 || dy < -r.r - 4) continue;
        if (Math.hypot(b.x - r.x, dy) < r.r * (b.kind === 'horse' ? 0.6 : 0.82)) { lose(b, 'struck'); break; }
      }
      if (!b.alive) continue;
      for (const L of world.lights) if (L.on && Math.hypot(b.x - L.x, b.y - L.y) < (L.kind === 'lamp' ? 20 : 15)) lose(b, 'lured');
      if (!b.alive) continue;
      // a river takes the ones crossing alone
      const bd = -b.y;
      for (const rv of world.rivers) {
        if (bd < rv.from || bd > rv.to) continue;
        const depth = Math.sin(Math.PI * (bd - rv.from) / (rv.to - rv.from));
        if (depth > 0.45 && (b.near || 0) < 2 && Math.random() < dt * 1.3 * depth) { b.sweep = rv.dir; lose(b, 'swept'); }
      }
    }

    // strays rest below. They join if you pass right over them, or, if
    // you're singing, they hear it from far off and come.
    const K = KIND[flock.kind];
    for (const s of strays) {
      if (s.joined) continue;
      s.ph += dt;
      if (s.coming) {
        s.t += dt;
        const dx = flock.cx - s.x, dy = flock.cy - s.y, d = Math.hypot(dx, dy) || 0.01;
        const sp = (flock.kind === 'horse' ? 110 : 150) + s.t * 40;
        s.vx += ((dx / d) * sp - s.vx) * Math.min(1, dt * 3);
        s.vy += ((dy / d) * sp - flock.cruise - s.vy) * Math.min(1, dt * 3);
        s.x += s.vx * dt; s.y += s.vy * dt; s.flap += dt * 14;
      } else {
        if (s.y < camY - 40 || s.y > camY + VH + 40) continue;
        if (song > 0.5 && flock.live && Math.hypot(s.x - flock.cx, s.y - flock.cy) < K.call) {
          s.coming = true; s.t = 0; s.vx = 0; s.vy = -flock.cruise * 0.3; s.flap = 0;
          S.heard(Math.max(0, Math.min(1, s.x / W)));
          continue;
        }
      }
      for (const b of flock.birds) {
        if (!b.alive) continue;
        if (Math.abs(b.y - s.y) < K.join + 2 && Math.abs(b.x - s.x) < K.join + 2 && Math.hypot(b.x - s.x, b.y - s.y) < K.join) { joinStray(s); break; }
      }
      if (s.coming && !s.joined && s.t > 5) joinStray(s);
    }

    // strikes land
    for (const st of strikes) {
      st.t += dt;
      if (!st.hit && st.t >= st.tel) {
        st.hit = true;
        let near = 0.4;
        const dive = st.kind === 'dive';
        for (const b of flock.birds) if (b.alive && Math.hypot(b.x - st.x, b.y - st.y) < st.r) { near = 1; if (Math.random() < (dive ? 0.6 : 0.7)) lose(b, dive ? 'caught' : 'struck'); }
        if (dive) { S.splash(near); for (let i = 0; i < 10; i++) bits.push({ kind: 'bubble', x: st.x + (Math.random() - 0.5) * 30, y: st.y + (Math.random() - 0.5) * 30, vx: (Math.random() - 0.5) * 40, vy: -CRUISE - 30 - Math.random() * 50, a: 0, t: 0 }); }
        else { flashes.push({ t: 0 }); S.thunder(near); }
        buzz(40);
      }
    }
    strikes = strikes.filter((s) => s.t < s.tel + 0.6);

    for (const h of preds) updatePred(h, dt);
    preds = preds.filter((h) => h.y > camY - 300 && h.y < camY + VH + 300 && h.x > -300 && h.x < W + 300);

    for (const f of bits) {
      f.t += dt; f.x += f.vx * dt; f.y += f.vy * dt;
      if (f.kind === 'bubble') { f.vx *= 0.96; f.x += Math.sin(f.t * 9 + f.y) * 0.3; }
      else { f.vx *= 0.97; f.vy = f.vy * 0.97 + 8 * dt; f.a += dt * 3; }
    }
    bits = bits.filter((f) => f.t < 1.6);
    for (const fl of flashes) fl.t += dt;
    flashes = flashes.filter((f) => f.t < 0.5);

    // drop the lost once their little stories have played out
    for (const fl of fls) fl.birds = fl.birds.filter((b) => b.alive || b.fateT < 1.6);

    let live = 0;
    const kinds = { bird: 0, horse: 0, fish: 0 };
    for (const fl of fls) { const n = fl.birds.filter((b) => b.alive).length; live += n; kinds[fl.kind] += n; }
    if (live > peak) peak = live;
    $('count').textContent = live;
    progressDot(D);

    // the sound of it
    const leg = LEGS[Math.max(0, legNow)];
    const bio = leg.biome;
    S.mix({
      level: Math.min(1, live / (MV.kind === 'horse' ? 22 : 40)),
      wind: Math.min(1, Math.abs(wind) / 180) * (MV.kind === 'bird' ? 1 : 0.4) + (bio === 'mountains' ? 0.15 : bio === 'moor' ? 0.1 : 0.03),
      sea: bio === 'sea' ? 1 : bio === 'coast' ? 0.6 : bio === 'estuary' ? 0.25 : bio === 'river' ? 0.45 : MV.kind === 'fish' ? 0.18 : 0,
      rain: storm && storm.kind === 'bolt' ? 1 : 0,
      song,
      kinds,
    });

    if (phase === 'fly') {
      if (live === 0) return endFlight(false);
      if (D >= world.home) { phase = 'finale'; finaleT = 0; showTip(''); S.chime(); }
    } else if (phase === 'finale' && finaleT > (MV.kind === 'all' ? 15 : 11)) endFlight(true);
  }

  const NUM = ['I', 'II', 'III', 'IV', 'V', 'VI'];
  function enterLeg(li) {
    legNow = li;
    const L = LEGS[li];
    S.setKey(L.music);
    if (phase === 'fly' || phase === 'finale') {
      $('legNo').textContent = MV.kind === 'all' ? 'IV' : NUM[li];
      $('legName').textContent = L.name;
      $('legWhen').textContent = L.when;
      const c = $('legCard');
      c.classList.add('show');
      setTimeout(() => c.classList.remove('show'), 3200);
      if (li > 0) S.cloud();
    }
  }

  let tipTimer = 0;
  function showTip(t) {
    const el = $('tip');
    clearTimeout(tipTimer);
    if (!t) { el.classList.remove('show'); return; }
    el.textContent = t; el.classList.add('show');
    tipTimer = setTimeout(() => el.classList.remove('show'), 4600);
  }

  function progressDot(D) {
    const p = $('progress');
    if (!p.firstChild) {
      for (let i = 1; i < LEGS.length; i++) { const t = document.createElement('i'); t.style.left = (i / LEGS.length * 100) + '%'; p.appendChild(t); }
      p.appendChild(document.createElement('b'));
    }
    p.lastChild.style.left = Math.max(0, Math.min(100, D / world.home * 100)) + '%';
  }

  /* ---------- drawing ---------- */
  function sx(x) { return ox() + x * scale; }
  function sy(y) { return (y - camY) * scale; }

  function drawGround() {
    const topD = -camY, botD = -(camY + VH);
    const k0 = Math.floor(botD / CH) - 1, k1 = Math.floor(topD / CH) + 1;
    const ps = Math.min(scale * dpr, 2.4); // chunk resolution
    for (let k = k0; k <= k1; k++) {
      if (k < 0) continue;
      let c = chunks.get(k);
      if (!c) { c = paintChunk(k, ps); chunks.set(k, c); }
      // chunk k spans distance k*CH .. (k+1)*CH → world y from -(k+1)*CH to -k*CH
      const y = Math.floor(sy(-(k + 1) * CH));
      g.drawImage(c, sx(0), y, W * scale, Math.ceil(CH * scale) + 2);
    }
    for (const k of chunks.keys()) if (k < k0 - 2 || k > k1 + 2) chunks.delete(k);
    // before the start: just carry on the first ground's colour
    if (sy(0) < SH) { g.fillStyle = BASE[LEGS[0].biome] || '#69623f'; g.fillRect(sx(0), sy(0), W * scale, SH - sy(0)); }
  }

  function birdPath(x, y, ang, size, flap) {
    // a chevron, wings beating
    const s = size;
    const w = s * (0.55 + 0.45 * Math.sin(flap));
    const c = Math.cos(ang), n = Math.sin(ang);
    const P = (fx, fy) => [x + fx * c - fy * n, y + fx * n + fy * c];
    const nose = P(s * 0.6, 0), tail = P(-s * 0.3, 0);
    const lw = P(-s * 0.35, -w), rw = P(-s * 0.35, w);
    const lm = P(s * 0.05, -s * 0.22), rm = P(s * 0.05, s * 0.22);
    g.moveTo(nose[0], nose[1]);
    g.quadraticCurveTo(lm[0], lm[1], lw[0], lw[1]);
    g.lineTo(tail[0], tail[1]);
    g.lineTo(rw[0], rw[1]);
    g.quadraticCurveTo(rm[0], rm[1], nose[0], nose[1]);
  }
  function fishPath(x, y, ang, s, ph) {
    // a slim fish from above, tail beating
    const c = Math.cos(ang), n = Math.sin(ang);
    const wag = Math.sin(ph) * 0.32;
    const P = (fx, fy) => [x + fx * c - fy * n, y + fx * n + fy * c];
    const nose = P(s * 0.62, 0), root = P(-s * 0.36, wag * s * 0.12);
    const ta = P(-s * 0.66, -s * 0.22 + wag * s * 0.5), tb = P(-s * 0.66, s * 0.22 + wag * s * 0.5), notch = P(-s * 0.52, wag * s * 0.35);
    const l = P(s * 0.1, -s * 0.2), r = P(s * 0.1, s * 0.2);
    g.moveTo(nose[0], nose[1]);
    g.quadraticCurveTo(l[0], l[1], root[0], root[1]);
    g.lineTo(ta[0], ta[1]); g.lineTo(notch[0], notch[1]); g.lineTo(tb[0], tb[1]); g.lineTo(root[0], root[1]);
    g.quadraticCurveTo(r[0], r[1], nose[0], nose[1]);
  }
  // a horse (or a wolf) from above: body, neck and head, a tail, legs reaching
  function drawQuad(x, y, ang, s, ph, coat, moving, wolf) {
    g.save(); g.translate(x, y); g.rotate(ang);
    const sw = moving * Math.sin(ph) * s * 0.22;
    g.strokeStyle = coat.mane; g.lineCap = 'round';
    g.lineWidth = s * 0.11;
    g.beginPath();
    g.moveTo(s * 0.3, -s * 0.15); g.lineTo(s * 0.38 + sw, -s * 0.27);
    g.moveTo(s * 0.3, s * 0.15); g.lineTo(s * 0.38 - sw, s * 0.27);
    g.moveTo(-s * 0.32, -s * 0.15); g.lineTo(-s * 0.4 - sw, -s * 0.27);
    g.moveTo(-s * 0.32, s * 0.15); g.lineTo(-s * 0.4 + sw, s * 0.27);
    g.stroke();
    // tail
    g.lineWidth = s * (wolf ? 0.16 : 0.1);
    g.beginPath(); g.moveTo(-s * 0.48, 0);
    g.quadraticCurveTo(-s * 0.68, Math.sin(ph * 0.5) * s * 0.08, -s * (wolf ? 0.78 : 0.86), Math.sin(ph) * s * 0.1); g.stroke();
    g.fillStyle = coat.body;
    g.beginPath(); g.ellipse(0, 0, s * 0.5, s * (wolf ? 0.17 : 0.2), 0, 0, 7); g.fill();
    if (wolf) { g.beginPath(); g.ellipse(s * 0.56, 0, s * 0.17, s * 0.12, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(s * 0.68, -s * 0.05); g.lineTo(s * 0.86, 0); g.lineTo(s * 0.68, s * 0.05); g.fill(); }
    else {
      g.beginPath(); g.ellipse(s * 0.55, 0, s * 0.22, s * 0.1, 0, 0, 7); g.fill();
      g.beginPath(); g.ellipse(s * 0.76, 0, s * 0.14, s * 0.085, 0, 0, 7); g.fill();
      g.strokeStyle = coat.mane; g.lineWidth = s * 0.07;
      g.beginPath(); g.moveTo(s * 0.12, 0); g.lineTo(s * 0.64, 0); g.stroke();
    }
    g.restore();
  }

  function shadowFor(kind) {
    if (kind === 'bird') return [12, 18, 0.22];
    if (kind === 'horse') return [3, 4, 0.25];
    const bio = LEGS[Math.max(0, legNow)].biome;
    return bio === 'blue' || bio === 'mouth' ? null : [9, 13, 0.16];
  }
  function drawShadows() {
    for (const fl of allFlocks()) {
      const sh = shadowFor(fl.kind);
      if (!sh) continue;
      const K = KIND[fl.kind];
      const off = sh[0] * scale, offY = sh[1] * scale;
      g.fillStyle = `rgba(20,12,10,${sh[2]})`;
      g.beginPath();
      for (const b of fl.birds) {
        if (!b.alive && b.fate !== 'struck') continue;
        const fall = b.alive ? 1 : Math.max(0, 1 - b.fateT);
        const x = sx(b.x) + off * fall, y = sy(b.y) + offY * fall, a = Math.atan2(b.vy, b.vx);
        if (fl.kind === 'bird') birdPath(x, y, a, K.size * scale, b.flap);
        else if (fl.kind === 'fish') fishPath(x, y, a, K.size * scale, b.flap);
        else { g.moveTo(x + K.size * scale * 0.6, y); g.ellipse(x, y, K.size * scale * 0.6, K.size * scale * 0.24, a, 0, 7); }
      }
      if (fl === flock) for (const h of preds) {
        if (h.kind === 'hawk') birdPath(sx(h.x) + off * 1.6, sy(h.y) + offY * 1.6, Math.atan2(h.vy, h.vx), h.size * scale, h.flap);
        else if (h.kind === 'shark') fishPath(sx(h.x) + off * 1.3, sy(h.y) + offY * 1.3, Math.atan2(h.vy, h.vx), h.size * scale, h.flap);
      }
      g.fill();
    }
  }

  // a stable pseudo-random per thing, for colours that don't flicker
  const hash = (v) => { const r = Math.sin(v * 91.7) * 43758.5; return r - Math.floor(r); };
  const CORALS = [['#e58f70', '#f6c2a8'], ['#d8b35a', '#f3dc95'], ['#b57aa8', '#dcb2d3'], ['#7fb9a6', '#bfe3d4'], ['#c9615f', '#ef9d93']];

  function drawRocks() {
    for (const r of world.rocks) {
      const y = sy(r.y);
      if (y < -60 || y > SH + 60) continue;
      const x = sx(r.x), rr = r.r * scale, kind = r.kind || 'stack';
      if (kind === 'tree') {
        g.fillStyle = 'rgba(15,20,8,0.35)';
        g.beginPath(); g.arc(x + rr * 0.3, y + rr * 0.4, rr * 1.05, 0, 7); g.fill();
        g.fillStyle = '#29381d'; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill();
        const h = hash(r.x + r.y);
        for (let i = 0; i < 6; i++) {
          const a = i / 6 * 6.28 + h * 3, d = rr * 0.5;
          g.fillStyle = i % 2 ? '#3a4d26' : '#344822';
          g.beginPath(); g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, rr * 0.52, 0, 7); g.fill();
        }
        g.fillStyle = 'rgba(160,190,100,0.28)'; g.beginPath(); g.arc(x - rr * 0.3, y - rr * 0.35, rr * 0.45, 0, 7); g.fill();
        continue;
      }
      if (kind === 'wall') {
        g.fillStyle = 'rgba(20,20,15,0.3)'; g.beginPath(); g.ellipse(x + rr * 0.25, y + rr * 0.4, rr * 1.05, rr * 0.8, 0, 0, 7); g.fill();
        const h = hash(r.x * 3.1 + r.y);
        g.fillStyle = h < 0.33 ? '#8f8b80' : h < 0.66 ? '#a29d90' : '#7d796f';
        g.beginPath(); g.ellipse(x, y, rr * 1.0, rr * 0.78, h * 2, 0, 7); g.fill();
        g.fillStyle = 'rgba(235,232,220,0.3)'; g.beginPath(); g.ellipse(x - rr * 0.25, y - rr * 0.25, rr * 0.45, rr * 0.3, 0.3, 0, 7); g.fill();
        g.fillStyle = 'rgba(150,170,90,0.35)'; g.beginPath(); g.arc(x + rr * 0.3, y + rr * 0.1, rr * 0.25, 0, 7); g.fill();
        continue;
      }
      if (kind === 'coral') {
        const c = CORALS[(hash(r.x + r.y * 1.3) * CORALS.length) | 0];
        g.fillStyle = 'rgba(30,40,50,0.25)'; g.beginPath(); g.arc(x + rr * 0.3, y + rr * 0.45, rr * 1.05, 0, 7); g.fill();
        g.fillStyle = 'rgba(40,30,35,0.55)';
        g.beginPath(); g.arc(x, y, rr * 1.06, 0, 7); g.fill();
        g.fillStyle = c[0];
        for (let i = 0; i < 7; i++) {
          const a = i / 7 * 6.28 + hash(r.x) * 4, d = rr * (i ? 0.48 : 0);
          g.beginPath(); g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, rr * 0.5, 0, 7); g.fill();
        }
        g.fillStyle = c[1];
        g.globalAlpha = 0.6;
        for (let i = 0; i < 9; i++) { const a = i * 2.4, d = rr * 0.7 * hash(i + r.x); g.beginPath(); g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, rr * 0.13, 0, 7); g.fill(); }
        g.globalAlpha = 1;
        continue;
      }
      // a sea stack, crag, boulder or reef rock, seen from above: dark base, lit top
      g.fillStyle = 'rgba(10,10,20,0.35)';
      g.beginPath(); g.ellipse(x + rr * 0.35, y + rr * 0.45, rr * 1.05, rr * 0.95, 0.4, 0, 7); g.fill();
      const gr = g.createRadialGradient(x - rr * 0.35, y - rr * 0.4, rr * 0.1, x, y, rr * 1.1);
      if (kind === 'crag') { gr.addColorStop(0, '#a9a59c'); gr.addColorStop(0.5, '#77736c'); gr.addColorStop(1, '#4c4944'); }
      else if (kind === 'boulder') { gr.addColorStop(0, '#b4b0a4'); gr.addColorStop(0.5, '#827e74'); gr.addColorStop(1, '#55524b'); }
      else if (kind === 'reefrock') { gr.addColorStop(0, '#9d9078'); gr.addColorStop(0.55, '#6f6553'); gr.addColorStop(1, '#4a4336'); }
      else { gr.addColorStop(0, '#8d877a'); gr.addColorStop(0.55, '#5e594f'); gr.addColorStop(1, '#38352f'); }
      g.fillStyle = gr;
      g.beginPath();
      for (let i = 0; i < 9; i++) {
        const a = i / 9 * 6.283, k = 0.85 + 0.2 * Math.sin(i * 2.7 + r.x);
        const px = x + Math.cos(a) * rr * k, py = y + Math.sin(a) * rr * k;
        i ? g.lineTo(px, py) : g.moveTo(px, py);
      }
      g.closePath(); g.fill();
      if (kind === 'stack') {
        g.fillStyle = 'rgba(120,150,90,0.55)';
        g.beginPath(); g.ellipse(x - rr * 0.2, y - rr * 0.25, rr * 0.45, rr * 0.35, 0.3, 0, 7); g.fill();
        // surf ring
        g.strokeStyle = 'rgba(235,240,245,0.35)'; g.lineWidth = Math.max(1, scale * 1.5);
        g.beginPath(); g.ellipse(x, y, rr * 1.18, rr * 1.1, 0, 0, 7); g.stroke();
      } else if (kind === 'crag') {
        g.fillStyle = 'rgba(245,245,250,0.7)';
        g.beginPath(); g.ellipse(x - rr * 0.2, y - rr * 0.3, rr * 0.35, rr * 0.25, 0.3, 0, 7); g.fill();
      } else if (kind === 'boulder') {
        // wet, with the river breaking round it
        g.strokeStyle = 'rgba(230,240,240,0.4)'; g.lineWidth = Math.max(1, scale * 1.4);
        g.beginPath(); g.ellipse(x, y, rr * 1.2, rr * 1.12, 0, 0, 7); g.stroke();
      } else if (kind === 'reefrock') {
        g.fillStyle = 'rgba(110,150,80,0.5)';
        g.beginPath(); g.ellipse(x - rr * 0.1, y - rr * 0.2, rr * 0.5, rr * 0.3, 0.6, 0, 7); g.fill();
      }
    }
  }

  function ringCol(a) {
    if (MV.kind === 'fish') return LEGS[Math.max(0, legNow)].night ? `rgba(170,230,255,${a})` : `rgba(235,250,255,${a})`;
    return LEGS[Math.max(0, legNow)].night ? `rgba(210,225,255,${a})` : `rgba(255,244,215,${a})`;
  }
  function drawRings() {
    // the song spreading out from them: how far it carries
    const call = KIND[flock.kind].call;
    for (const rg of rings) {
      const k = rg.t / 1.6;
      g.strokeStyle = ringCol((1 - k) * 0.32 * Math.min(1, song * 1.6 + 0.2));
      g.lineWidth = Math.max(1, 1.6 * scale);
      g.beginPath(); g.arc(sx(rg.x), sy(rg.y), (30 + k * (call - 30)) * scale, 0, 7); g.stroke();
    }
  }

  function drawOne(kind, x, y, ang, ph, coat, moving, col) {
    const s = KIND[kind].size * scale;
    if (kind === 'horse') { drawQuad(x, y, ang, s, ph, coat, moving, false); return; }
    g.fillStyle = col;
    g.beginPath();
    if (kind === 'fish') fishPath(x, y, ang, s, ph); else birdPath(x, y, ang, s, ph);
    g.fill();
  }
  function drawStrays(night) {
    const kind = flock.kind;
    const col = kind === 'fish' ? creatureCol('fish', LEGS[Math.max(0, legNow)]) : (night ? '#cfd4e6' : '#2a2124');
    for (const s of strays) {
      if (s.joined) continue;
      const x = sx(s.x), y = sy(s.y);
      if (s.coming) {
        g.fillStyle = night ? 'rgba(220,230,255,0.25)' : 'rgba(255,240,200,0.3)';
        g.beginPath(); g.arc(x, y, 9 * scale, 0, 7); g.fill();
        drawOne(kind, x, y, Math.atan2(s.vy, s.vx), s.flap, COATS[s.id % COATS.length], 1, col);
        continue;
      }
      if (y < -30 || y > SH + 30) continue;
      // resting: a little pool of calm light so you can find them
      const pulse = 0.5 + 0.5 * Math.sin(s.ph * 3);
      g.fillStyle = night ? `rgba(220,230,255,${0.10 + 0.08 * pulse})` : `rgba(255,240,200,${0.14 + 0.10 * pulse})`;
      g.beginPath(); g.arc(x, y, (kind === 'horse' ? 26 : 20) * scale, 0, 7); g.fill();
      if (kind === 'bird') {
        g.fillStyle = col; g.beginPath();
        birdPath(x, y, -Math.PI / 2 + Math.sin(s.ph * 1.3) * 0.3, 7 * scale, 1.6 + Math.sin(s.ph * 8) * 0.25);
        g.fill();
      } else if (kind === 'horse') {
        // grazing, head down, turning slowly
        drawQuad(x, y, -Math.PI / 2 + Math.sin(s.ph * 0.4 + s.id) * 0.9, KIND.horse.size * scale * 0.95, s.ph * 2, COATS[s.id % COATS.length], 0.15, false);
      } else {
        drawOne('fish', x, y, -Math.PI / 2 + Math.sin(s.ph * 0.7 + s.id) * 0.6, s.ph * 5, null, 1, col);
      }
    }
  }

  function creatureCol(kind, leg) {
    if (MV.kind === 'all') return kind === 'fish' ? '#3c5868' : '#221c1e';
    return leg.birdCol || leg.col || MV.col;
  }
  function drawFlock(fl, leg) {
    const K = KIND[fl.kind], s = K.size * scale;
    const col = creatureCol(fl.kind, leg);
    const night = !!leg.night;
    if (fl.kind === 'horse') {
      // splashes where they're crossing water
      for (const b of fl.birds) {
        if (!b.alive) continue;
        const bd = -b.y;
        if (world.rivers.some((rv) => bd > rv.from && bd < rv.to)) {
          g.strokeStyle = 'rgba(235,245,245,0.5)'; g.lineWidth = Math.max(1, scale * 1.2);
          g.beginPath(); g.ellipse(sx(b.x), sy(b.y), s * 0.7, s * 0.45, Math.atan2(b.vy, b.vx), 0, 7); g.stroke();
        }
      }
      for (const b of fl.birds) if (b.alive) drawQuad(sx(b.x), sy(b.y), Math.atan2(b.vy, b.vx), s, b.flap, b.coat, 1, false);
    } else {
      g.fillStyle = col;
      g.beginPath();
      for (const b of fl.birds) {
        if (!b.alive) continue;
        if (fl.kind === 'fish') fishPath(sx(b.x), sy(b.y), Math.atan2(b.vy, b.vx), s, b.flap);
        else birdPath(sx(b.x), sy(b.y), Math.atan2(b.vy, b.vx), s, b.flap);
      }
      g.fill();
      if (fl.kind === 'fish') {
        // silver flanks catching the light; brighter when they're let go
        const sh = 0.25 + 0.5 * (fl === flock ? song : 1);
        g.strokeStyle = night ? `rgba(170,235,255,${0.5 * sh + 0.15})` : `rgba(235,245,250,${0.55 * sh})`;
        g.lineWidth = Math.max(0.8, scale * 1.1);
        g.beginPath();
        for (const b of fl.birds) {
          if (!b.alive) continue;
          if (Math.sin(b.flap * 0.23 + b.id) < 0.2) continue;
          const a = Math.atan2(b.vy, b.vx), c = Math.cos(a), n = Math.sin(a), x = sx(b.x), y = sy(b.y);
          g.moveTo(x + c * s * 0.4, y + n * s * 0.4); g.lineTo(x - c * s * 0.25, y - n * s * 0.25);
        }
        g.stroke();
      }
    }
    // the ones singing right now light up
    for (const b of fl.birds) {
      if (!b.alive || !b.glow) continue;
      g.fillStyle = fl.kind === 'fish' ? `rgba(190,240,255,${0.6 * b.glow})` : `rgba(255,246,215,${0.55 * b.glow})`;
      g.beginPath(); g.arc(sx(b.x), sy(b.y), (4 + (1 - b.glow) * 9) * scale * (fl.kind === 'horse' ? 1.5 : 1), 0, 7); g.fill();
    }
    // new arrivals glow for a moment
    for (const b of fl.birds) {
      if (!b.alive || b.calm > 1.2) continue;
      g.fillStyle = `rgba(255,240,190,${0.5 * (1 - b.calm / 1.2)})`;
      g.beginPath(); g.arc(sx(b.x), sy(b.y), (6 + b.calm * 10) * scale, 0, 7); g.fill();
    }
    // the lost
    for (const b of fl.birds) {
      if (b.alive) continue;
      const t = b.fateT;
      const a = Math.max(0, 1 - t / 1.4);
      if (b.fate === 'lured') {
        g.fillStyle = `rgba(255,250,220,${Math.max(0, 0.8 - t)})`;
        g.beginPath(); g.arc(sx(b.fx), sy(b.fy), (4 + t * 30) * scale, 0, 7); g.fill();
        continue;
      }
      if (b.fate === 'caught') continue; // the hunter carries it
      g.save(); g.globalAlpha = a;
      if (fl.kind === 'bird') {
        g.fillStyle = col; g.beginPath();
        birdPath(sx(b.fx + t * 8), sy(b.fy + t * 30), t * 9, s * (1 - t * 0.4), 0);
        g.fill();
      } else if (fl.kind === 'horse') {
        // swept downstream, or bolting off on its own
        const dx = b.fate === 'swept' ? b.sweep * t * 90 : (b.fx < W / 2 ? -1 : 1) * t * 110;
        const dy = b.fate === 'swept' ? t * 20 : t * 40;
        drawQuad(sx(b.fx + dx), sy(b.fy + dy), b.fate === 'swept' ? t * 2 : (b.fx < W / 2 ? Math.PI : 0), s, t * 20, b.coat, 1, false);
      } else {
        // darting away into the blue
        const dx = (b.fvx || 0) * t * 0.6 + (b.fx < W / 2 ? -1 : 1) * t * 60;
        g.fillStyle = col; g.beginPath();
        fishPath(sx(b.fx + dx), sy(b.fy + t * 20), b.fx < W / 2 ? Math.PI : 0, s, t * 30);
        g.fill();
      }
      g.restore();
    }
  }

  function drawPreds(leg) {
    const night = !!leg.night;
    for (const h of preds) {
      const x = sx(h.x), y = sy(h.y), a = Math.atan2(h.vy, h.vx), s = h.size * scale;
      if (h.kind === 'hawk') {
        g.fillStyle = night ? '#e8d3c2' : '#4a3328';
        g.beginPath(); birdPath(x, y, a, s, h.state === 'dive' ? 0.4 : h.flap); g.fill();
      } else if (h.kind === 'wolf') {
        drawQuad(x, y, a, s * 1.25, h.flap, WOLF, 1, true);
      } else {
        // a shark: a long grey shape with fins out to the side
        g.fillStyle = night ? '#8ea0aa' : '#3d4d55';
        g.beginPath(); fishPath(x, y, a, s, h.flap * 0.5); g.fill();
        const c = Math.cos(a), n = Math.sin(a);
        g.beginPath();
        for (const side of [-1, 1]) {
          g.moveTo(x + c * s * 0.15 - n * s * 0.12 * side, y + n * s * 0.15 + c * s * 0.12 * side);
          g.lineTo(x - c * s * 0.1 - n * s * 0.42 * side, y - n * s * 0.1 + c * s * 0.42 * side);
          g.lineTo(x - c * s * 0.05 - n * s * 0.1 * side, y - n * s * 0.05 + c * s * 0.1 * side);
        }
        g.fill();
      }
      if (h.prey) {
        if (h.kind === 'wolf') { g.save(); g.globalAlpha = 0.9; drawQuad(x - Math.cos(a) * 10 * scale, y - Math.sin(a) * 10 * scale, a + 1.2, KIND.horse.size * scale * 0.8, 0, h.prey.coat, 0, false); g.restore(); }
        else {
          g.fillStyle = creatureCol(flock.kind, leg);
          g.beginPath();
          const px = x - Math.cos(a) * 6 * scale, py = y - Math.sin(a) * 6 * scale;
          if (h.kind === 'shark') fishPath(px + Math.cos(a) * s * 0.55, py + Math.sin(a) * s * 0.55, a + 1.4, 6 * scale, 0); else birdPath(px, py, a + 0.5, 6 * scale, 0);
          g.fill();
        }
      }
      // a warning mark on the screen edge while it lines up
      if (h.state === 'stalk' && (x < 10 || x > SW - 10)) {
        const ex = x < 10 ? 14 : SW - 14;
        g.fillStyle = 'rgba(255,170,140,0.8)';
        g.beginPath();
        const d = x < 10 ? -1 : 1;
        g.moveTo(ex + d * 8, y); g.lineTo(ex - d * 4, y - 9); g.lineTo(ex - d * 4, y + 9); g.closePath(); g.fill();
      }
    }
  }

  function drawStrikes() {
    for (const st of strikes) {
      const x = sx(st.x), y = sy(st.y), r = st.r * scale;
      if (st.kind === 'dive') {
        if (!st.hit) {
          // the gannet's shadow on the water, darkening as it falls
          const k = st.t / st.tel;
          g.fillStyle = `rgba(10,25,40,${0.1 + 0.3 * k})`;
          g.beginPath(); g.arc(x, y, r * (0.5 + 0.5 * k), 0, 7); g.fill();
          g.fillStyle = `rgba(250,250,245,${0.25 + 0.6 * k})`;
          g.beginPath(); birdPath(x, y, -Math.PI / 2, (26 - 16 * k) * scale, 0.2 + k); g.fill();
          g.strokeStyle = `rgba(240,248,255,${0.25 + 0.5 * k})`; g.lineWidth = 2;
          g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke();
        } else {
          const k = (st.t - st.tel) / 0.6;
          g.strokeStyle = `rgba(255,255,255,${0.8 * (1 - k)})`; g.lineWidth = 3 * (1 - k) + 1;
          g.beginPath(); g.arc(x, y, r * (0.6 + k * 0.9), 0, 7); g.stroke();
          g.fillStyle = `rgba(240,250,255,${0.5 * (1 - k)})`;
          g.beginPath(); g.arc(x, y, r * 0.7 * (1 - k * 0.5), 0, 7); g.fill();
        }
        continue;
      }
      if (!st.hit) {
        const k = st.t / st.tel;
        const flick = 0.5 + 0.5 * Math.sin(st.t * (20 + k * 30));
        g.fillStyle = `rgba(230,235,255,${0.08 + 0.22 * k * flick})`;
        g.beginPath(); g.arc(x, y, r * (0.4 + 0.6 * k), 0, 7); g.fill();
        g.strokeStyle = `rgba(240,245,255,${0.3 + 0.5 * k})`; g.lineWidth = 2;
        g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke();
      } else {
        const k = (st.t - st.tel) / 0.6;
        g.fillStyle = `rgba(255,255,255,${0.7 * (1 - k)})`;
        g.beginPath(); g.arc(x, y, r * (1 + k * 0.4), 0, 7); g.fill();
        // the bolt, from off the top
        g.strokeStyle = `rgba(250,250,255,${1 - k})`; g.lineWidth = 3;
        g.beginPath(); let px = x, py = y; g.moveTo(px, py);
        while (py > -20) { px += (Math.random() - 0.5) * 40; py -= 30 + Math.random() * 30; g.lineTo(px, py); }
        g.stroke();
      }
    }
  }

  function drawLights() {
    for (const L of world.lights) {
      const y = sy(L.y);
      if (y < -L.range * scale || y > SH + L.range * scale) continue;
      const x = sx(L.x);
      if (L.kind === 'lamp') {
        // a fishing boat with its lamp hung over the water
        if (L.on) {
          g.save(); g.globalCompositeOperation = 'lighter';
          const R = L.range * scale * (0.62 + 0.04 * Math.sin(performance.now() / 300));
          const gr = g.createRadialGradient(x, y, 4, x, y, R);
          gr.addColorStop(0, 'rgba(255,225,150,0.5)'); gr.addColorStop(0.4, 'rgba(255,210,130,0.16)'); gr.addColorStop(1, 'rgba(255,200,120,0)');
          g.fillStyle = gr; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill();
          g.restore();
        }
        g.fillStyle = 'rgba(0,0,0,0.3)'; g.beginPath(); g.ellipse(x + 5 * scale, y + 7 * scale, 13 * scale, 30 * scale, 0, 0, 7); g.fill();
        g.fillStyle = '#3d2c22';
        g.beginPath(); g.moveTo(x, y - 32 * scale); g.quadraticCurveTo(x + 15 * scale, y - 8 * scale, x + 11 * scale, y + 26 * scale);
        g.lineTo(x - 11 * scale, y + 26 * scale); g.quadraticCurveTo(x - 15 * scale, y - 8 * scale, x, y - 32 * scale); g.fill();
        g.fillStyle = '#6a5442'; g.fillRect(x - 6 * scale, y - 4 * scale, 12 * scale, 14 * scale);
        g.strokeStyle = 'rgba(230,220,200,0.25)'; g.lineWidth = 1;
        for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(x + 11 * scale, y + i * 6 * scale); g.lineTo(x + 34 * scale, y + i * 9 * scale + 10 * scale); g.stroke(); }
        g.fillStyle = 'rgba(255,240,190,0.95)'; g.beginPath(); g.arc(x, y - 14 * scale, 3 * scale, 0, 7); g.fill();
        continue;
      }
      if (L.on) {
        g.save();
        g.globalCompositeOperation = 'lighter';
        const R = L.range * scale;
        const gr = g.createRadialGradient(x, y, 4, x, y, R);
        gr.addColorStop(0, 'rgba(255,240,190,0.45)'); gr.addColorStop(1, 'rgba(255,240,190,0)');
        g.fillStyle = gr;
        g.beginPath(); g.moveTo(x, y); g.arc(x, y, R, L.ang - L.half, L.ang + L.half); g.closePath(); g.fill();
        g.beginPath(); g.moveTo(x, y); g.arc(x, y, R * 0.7, L.ang + Math.PI - L.half * 0.8, L.ang + Math.PI + L.half * 0.8); g.closePath(); g.fill();
        g.restore();
      }
      // the island and tower
      g.fillStyle = '#2c3a35'; g.beginPath(); g.ellipse(x, y + 6 * scale, 26 * scale, 18 * scale, 0, 0, 7); g.fill();
      g.fillStyle = '#e9e2d6'; g.beginPath(); g.arc(x, y, 7 * scale, 0, 7); g.fill();
      g.fillStyle = '#b8473a'; g.beginPath(); g.arc(x, y, 4 * scale, 0, 7); g.fill();
      g.fillStyle = 'rgba(255,245,200,0.95)'; g.beginPath(); g.arc(x, y, 2.4 * scale, 0, 7); g.fill();
    }
  }

  function drawTint(D) {
    // crossfade the time of day across each seam
    const li = legAt(D);
    const into = D - li * LEG;
    let t0 = LEGS[li].tint, t1 = null, k = 0;
    if (into > LEG - 300 && li < LEGS.length - 1) { t1 = LEGS[li + 1].tint; k = (into - (LEG - 300)) / 600; }
    else if (into < 300 && li > 0) { t1 = LEGS[li - 1].tint; k = (300 - into) / 600; }
    const mix = (a, b) => (t1 ? a + (b - a) * k : a);
    const c = [0, 1, 2, 3].map((i) => mix(t0[i], t1 ? t1[i] : 0));
    g.fillStyle = `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${c[3]})`;
    g.fillRect(0, 0, SW, SH);
    // a low sun / moon glow at the top of the screen
    const glow = g.createRadialGradient(SW * 0.5, -SH * 0.1, 10, SW * 0.5, -SH * 0.1, SH * 0.9);
    glow.addColorStop(0, `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},0.22)`);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = glow; g.fillRect(0, 0, SW, SH);
  }

  // underwater: light dancing on the bottom, drifting motes, shafts in the blue
  const motes = [];
  for (let i = 0; i < 50; i++) motes.push({ x: Math.random() * 400, y: Math.random() * 2000, s: 0.5 + Math.random() });
  function drawSea(leg) {
    if (MV.kind !== 'fish') return;
    const t = performance.now() / 1000;
    const k = { shallows: 1, reef: 0.75, blue: 0.3, mouth: 0.12 }[leg.biome] || 0.5;
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 16; i++) {
      const x = sx(((i * 83 + Math.sin(t * 0.31 + i) * 50) % W + W) % W);
      const yy = ((i * 211 + Math.cos(t * 0.23 + i * 2) * 60 - camY * 0.0) % (VH + 240) + VH + 240) % (VH + 240) - 120;
      const r = (40 + (i % 5) * 16) * scale;
      const gr = g.createRadialGradient(x, yy * scale, 1, x, yy * scale, r);
      gr.addColorStop(0, `rgba(210,245,255,${0.12 * k})`); gr.addColorStop(1, 'rgba(210,245,255,0)');
      g.fillStyle = gr; g.fillRect(x - r, yy * scale - r, r * 2, r * 2);
    }
    if (leg.biome === 'blue' || leg.biome === 'reef') {
      // shafts of light slanting down
      for (let i = 0; i < 4; i++) {
        const x0 = (((i * 140 + t * 12) % 560) - 80) * scale;
        g.fillStyle = `rgba(200,235,255,${0.035 + 0.015 * Math.sin(t * 0.5 + i)})`;
        g.beginPath(); g.moveTo(x0, 0); g.lineTo(x0 + 50 * scale, 0); g.lineTo(x0 - 40 * scale, SH); g.lineTo(x0 - 110 * scale, SH); g.closePath(); g.fill();
      }
    }
    g.restore();
    g.fillStyle = leg.night ? 'rgba(170,220,255,0.35)' : 'rgba(240,250,255,0.35)';
    for (const m of motes) {
      const yw = m.y - ((-camY * 0.6) % 2000);
      const y = ((yw % 2000) + 2000) % 2000 / 2000 * (SH + 40) - 20;
      g.beginPath(); g.arc(sx(m.x + Math.sin(t * 0.4 + m.y) * 6), y, m.s * scale, 0, 7); g.fill();
    }
  }

  // clouds (or mist): soft, high, drifting faster than the ground; thick at every seam
  const clouds = [];
  for (let i = 0; i < 26; i++) clouds.push({ x: Math.random() * W, d: Math.random() * 2000, r: 50 + Math.random() * 90, a: 0.06 + Math.random() * 0.08 });
  function drawClouds(D, night) {
    if (MV.kind !== 'fish') {
      const par = 1.6;
      const camD = -camY * par;
      const fade = MV.kind === 'horse' ? 0.6 : 1;
      for (const c of clouds) {
        // wrap clouds around a moving window
        while (c.d < camD - 400) { c.d += 2000 + Math.random() * 400; c.x = Math.random() * W; }
        const y = (camD - c.d) * scale + VH * scale * 0.1;
        if (y < -c.r * scale || y > SH + c.r * scale) continue;
        const x = sx(c.x), r = c.r * scale;
        const gr = g.createRadialGradient(x, y, 1, x, y, r);
        const col = night ? '180,190,220' : '255,248,240';
        gr.addColorStop(0, `rgba(${col},${c.a * fade})`); gr.addColorStop(1, `rgba(${col},0)`);
        g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
      }
    }
    // the bank between legs
    const li = legAt(D);
    const seam = (li + (D - li * LEG > LEG / 2 ? 1 : 0)) * LEG;
    const dist = Math.abs(D - seam);
    if (seam > 0 && seam < World.TOTAL && dist < 420) {
      const k = 1 - dist / 420;
      g.fillStyle = MV.kind === 'fish' ? `rgba(190,225,235,${0.8 * k * k})` : `rgba(250,244,236,${0.82 * k * k})`;
      g.fillRect(0, 0, SW, SH);
    }
  }

  // rain and storm dark
  const drops = [];
  for (let i = 0; i < 90; i++) drops.push({ x: Math.random(), y: Math.random(), s: 0.6 + Math.random() * 0.8 });
  function drawWeather(dt) {
    const D = flyD();
    const storm = world.storms.find((s) => s.kind === 'bolt' && D > s.from - 200 && D < s.to + 200);
    if (storm) {
      const k = Math.min(1, Math.min(D - (storm.from - 200), storm.to + 200 - D) / 300);
      g.fillStyle = `rgba(5,8,20,${0.35 * k})`; g.fillRect(0, 0, SW, SH);
      g.strokeStyle = `rgba(190,205,235,${0.35 * k})`; g.lineWidth = 1;
      g.beginPath();
      for (const r of drops) {
        r.y += dt * 1.6 * r.s; r.x += dt * 0.12;
        if (r.y > 1) { r.y -= 1; r.x = Math.random(); }
        const x = (r.x % 1) * SW, y = r.y * SH;
        g.moveTo(x, y); g.lineTo(x + 3, y + 12 * r.s);
      }
      g.stroke();
    }
    for (const f of flashes) { g.fillStyle = `rgba(235,240,255,${0.55 * (1 - f.t / 0.5)})`; g.fillRect(0, 0, SW, SH); }
    // wind streaks / current
    if (Math.abs(wind) > 20) {
      g.strokeStyle = `rgba(255,255,255,${Math.min(0.3, Math.abs(wind) / 600)})`; g.lineWidth = 1;
      g.beginPath();
      for (let i = 0; i < 14; i++) {
        const y = ((i * 97 + performance.now() * 0.05) % SH);
        const x = ((i * 53 + performance.now() * wind * 0.004) % SW + SW) % SW;
        g.moveTo(x, y); g.lineTo(x + Math.sign(wind) * 40, y + 2);
      }
      g.stroke();
    }
  }

  function drawBits(night) {
    for (const f of bits) {
      g.save();
      g.globalAlpha = Math.max(0, 1 - f.t / 1.6);
      if (f.kind === 'bubble') {
        g.strokeStyle = 'rgba(235,250,255,0.8)'; g.lineWidth = 1;
        g.beginPath(); g.arc(sx(f.x), sy(f.y), (1.5 + f.t * 1.5) * scale, 0, 7); g.stroke();
      } else {
        g.fillStyle = night ? 'rgba(220,225,240,0.8)' : 'rgba(60,45,45,0.8)';
        g.translate(sx(f.x), sy(f.y)); g.rotate(f.a);
        g.beginPath(); g.ellipse(0, 0, 3 * scale, 1 * scale, 0, 0, 7); g.fill();
      }
      g.restore();
    }
  }

  function drawFinger() {
    if (!pointer || phase !== 'fly') return;
    // a faint ring where you've asked them to gather
    const x = sx(flock.tx), y = sy(flock.ty);
    g.strokeStyle = 'rgba(255,255,255,0.18)'; g.lineWidth = 1.5;
    g.beginPath(); g.arc(x, y, 26 * scale, 0, 7); g.stroke();
  }

  function draw(dt) {
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = '#1b1620'; g.fillRect(0, 0, SW, SH);
    const D = flyD();
    const leg = LEGS[legAt(D)];
    const night = !!leg.night;
    drawGround();
    if (MV.kind === 'all') {
      // the shoal is down in the channels, the herd on the mud, the flock above
      const [herd, shoal] = others;
      drawShadows();
      drawFlock(shoal, leg);
      drawFlock(herd, leg);
      drawRings();
      drawTint(D);
      drawFlock(flock, leg);
    } else {
      drawStrikes();
      drawShadows();
      drawRocks();
      drawSea(leg);
      drawRings();
      drawStrays(night);
      drawTint(D);
      drawLights();
      drawBits(night);
      drawFlock(flock, leg);
      drawPreds(leg);
    }
    drawFinger();
    drawClouds(D, night);
    drawWeather(dt);
    // vignette
    const v = g.createRadialGradient(SW / 2, SH / 2, SH * 0.3, SW / 2, SH / 2, SH * 0.75);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, MV.kind === 'fish' ? 'rgba(5,20,35,0.4)' : 'rgba(10,5,15,0.35)');
    g.fillStyle = v; g.fillRect(0, 0, SW, SH);
  }

  /* ---------- loop ---------- */
  function frame(now) {
    const dt = Math.min(0.05, (now - lastT) / 1000 || 0.016);
    lastT = now;
    if (phase === 'fly' || phase === 'finale') for (let i = 0; i < timeScale && (phase === 'fly' || phase === 'finale'); i++) update(dt);
    else if (phase === 'title') idle(dt, true);
    else if (phase === 'end') idle(dt, false);
    draw(phase === 'paused' ? 0 : dt);
    requestAnimationFrame(frame);
  }

  /* ---------- title and end: they idle while you read ---------- */
  function idle(dt, moving) {
    const sp = moving ? CRUISE * 0.35 : 0;
    camY -= sp * dt;
    const t = performance.now() / 1000;
    allFlocks().forEach((fl, i) => {
      fl.cruise = sp; fl.held = true;
      const x = W / 2 + Math.sin(t * 0.5 + i * 2) * (fl.kind === 'horse' ? 70 : 110);
      const y = camY + VH * (moving ? 0.42 + i * 0.14 : 0.3 + i * 0.12) + Math.sin(t * 0.8 + i) * (fl.kind === 'horse' ? 30 : 60);
      steer(fl, x, y, -y);
      F.step(fl, dt, (b) => {
        let fx = 0;
        if (b.x < 16) fx += (16 - b.x) * 20;
        if (b.x > W - 16) fx -= (b.x - W + 16) * 20;
        if (MV.kind === 'all' && b.kind === 'fish') { const c = nearestChannel(b.x, -b.y); const off = b.x - c.x, lim = Math.max(4, c.w * 0.7); if (Math.abs(off) > lim) fx -= (off - Math.sign(off) * lim) * 30; }
        return [fx, 0];
      });
    });
  }

  /* ---------- panels ---------- */
  function panel(id) { for (const p of document.querySelectorAll('.panel')) p.classList.toggle('show', p.id === id); }
  function paintSound() {
    const on = '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 010 7"/></svg> sound on';
    const off = '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M17 10l4 4M21 10l-4 4"/></svg> sound off';
    $('soundBtn').innerHTML = S.muted ? off : on;
    $('soundBtn2').innerHTML = S.muted ? off : on;
  }
  for (const id of ['soundBtn', 'soundBtn2']) $(id).addEventListener('click', () => { S.unlock(); S.setMuted(!S.muted); paintSound(); });
  paintSound();

  const ICONS = {
    bird: '<path d="M2 13c4-1 7-4 10-8 3 4 6 7 10 8-4 0-7 1-10 4-3-3-6-4-10-4z"/>',
    horse: '<path d="M6 20c0-5 1-8 4-10l-2-4 4 2c3-1 6 0 8 3l-2 2-3-1c0 3-1 5-3 8z"/>',
    fish: '<path d="M2 12c3-4 8-6 13-4l5-3-1 7 1 7-5-3c-5 2-10 0-13-4z"/>',
    all: '<path d="M2 13c4-1 7-4 10-8 3 4 6 7 10 8-4 0-7 1-10 4-3-3-6-4-10-4z"/>',
  };
  function lockNote(id) {
    if (id === 'land') return 'after you bring the flock home';
    if (id === 'water') return 'after you bring the herd home';
    return 'when all three are home';
  }
  function paintMoves() {
    const box = $('moves');
    box.innerHTML = '';
    for (const id of ORDER) {
      const M = World.MOVES[id];
      if (id === 'together' && !isOpen('together')) continue;
      const btn = document.createElement('button');
      const open = isOpen(id), m = save.moves[id];
      btn.className = 'move' + (open ? '' : ' locked') + (id === 'together' ? ' together' : '');
      btn.disabled = !open;
      const best = m && m.best ? (id === 'together' ? 'home' : `best ${m.best}`) : '';
      btn.innerHTML = `<span class="mn">${M.no}</span><span class="mt">${M.title}</span><span class="ms">${open ? M.who + (best ? ' · ' + best : '') : lockNote(id)}</span>`;
      if (open) btn.addEventListener('click', () => fly(id));
      box.appendChild(btn);
    }
  }
  // the title shows the next journey you haven't finished
  function titleMove() {
    for (const id of ORDER) if (isOpen(id) && !done(id)) return id;
    return isOpen('together') ? 'together' : 'air';
  }
  function showTitle() {
    phase = 'title'; pointer = null;
    S.stop();
    $('hud').classList.add('hidden');
    showTip('');
    newFlight(titleMove(), 1);
    camY = -VH * 1.2;
    // the title gets a proper gathering
    if (MV.kind !== 'all') spawn(flock, MV.kind === 'horse' ? 10 : 40, W / 2, camY + VH * 0.45, 60);
    for (const fl of allFlocks()) for (const b of fl.birds) b.y = camY + VH * (0.3 + Math.random() * 0.25);
    paintMoves();
    panel('title');
  }

  let current = 'air';
  function fly(id) {
    current = id || current;
    S.unlock();
    newFlight(current, 1);
    phase = 'fly';
    panel(null);
    $('hud').classList.remove('hidden');
    $('progress').innerHTML = '';
    $('countIcon').innerHTML = ICONS[MV.kind];
    S.setKind(flock.kind);
    S.setSingers(singers);
    S.setOnSing((id2, delay) => { for (const fl of allFlocks()) { const b = fl.birds.find((o) => o.id === id2); if (b) { b.singIn = Math.max(0, delay); return; } } });
    S.setKey(LEGS[0].music);
    S.start();
    legNow = -1;
  }
  function singers() {
    const out = [];
    for (const fl of allFlocks()) for (const b of fl.birds) if (b.alive) {
      const y = (b.y - camY) / VH;
      if (y < -0.1 || y > 1.1) continue;
      out.push({ x: Math.max(0, Math.min(1, b.x / W)), y: Math.max(0, Math.min(1, y)), id: b.id, kind: fl.kind });
    }
    // shuffle a little so every kind gets a voice in the chorus
    if (others.length) out.sort(() => Math.random() - 0.5);
    return out;
  }

  function endFlight(home) {
    phase = 'end';
    pointer = null;
    let live = 0;
    const counts = {};
    for (const fl of allFlocks()) { const n = fl.birds.filter((b) => b.alive).length; live += n; counts[fl.kind] = n; }
    save.flights++;
    const id = MV.id;
    const wasOpen = ORDER.map(isOpen);
    const m = save.moves[id] || (save.moves[id] = { best: 0, home: false });
    const isBest = home && live > (m.best || 0);
    if (home) m.home = true;
    if (isBest) m.best = live;
    if (id === 'air' && isBest) save.best = live;
    persist();
    const opened = ORDER.filter((o, i) => isOpen(o) && !wasOpen[i]);
    $('hud').classList.add('hidden');
    showTip('');
    $('endKicker').textContent = home ? MV.homeKicker : LEGS[Math.max(0, legNow)].name.toLowerCase();
    const word = KIND[flock.kind].word;
    const ol = $('legList'); ol.innerHTML = '';
    if (MV.kind === 'all') {
      $('endTitle').textContent = 'They came home together.';
      $('endText').textContent = `${counts.bird} starlings over the water, ${counts.horse} horses on the mud, ${counts.fish} herring in the channels. Thank you for bringing them.`;
    } else {
      $('endTitle').textContent = home ? (live === 1 ? 'One came home.' : `${live} came home.`) : MV.lost;
      const joined = legStats.reduce((a, s) => a + s.joined, 0);
      const lost = legStats.reduce((a, s) => a + s.lost, 0);
      $('endText').textContent = home
        ? `You set out with ${MV.start}. ${joined} joined on the way; ${lost} didn’t make it.`
        : `Every ${word[0]} is gone. ${joined} joined you, and you led them as far as you could.`;
      LEGS.forEach((L, i) => {
        const li = document.createElement('li');
        if (i > legNow) li.className = 'gone';
        const s = legStats[i];
        li.innerHTML = `<span>${L.name}</span><span>${i > legNow ? '—' : `+${s.joined}  −${s.lost}`}</span>`;
        ol.appendChild(li);
      });
    }
    const next = { land: 'Land is open: a herd of wild horses.', water: 'Water is open: a shoal of herring.', together: 'All three are home. Together is open.' };
    $('endBest').textContent = opened.length ? next[opened[0]] : isBest && save.flights > 1 && MV.kind !== 'all' ? 'Your best yet.' : (m.best && MV.kind !== 'all' ? `Most brought home: ${m.best}` : '');
    $('againBtn').textContent = MV.kind === 'all' ? 'Once more' : 'Again';
    clearTimeout(endTimer);
    endTimer = setTimeout(() => { if (phase === 'end') panel('end'); }, home ? 300 : 900);
    if (!home) S.stop();
  }

  let endTimer = 0;
  let before = 'fly';
  function pause() {
    if (phase !== 'fly' && phase !== 'finale') return;
    before = phase; phase = 'paused'; pointer = null;
    panel('paused'); S.stop();
  }
  function resume() {
    phase = before; panel(null); S.start(); lastT = performance.now();
  }
  $('againBtn').addEventListener('click', () => { S.stop(); setTimeout(() => fly(current), 60); });
  $('menuBtn').addEventListener('click', showTitle);
  $('leaveBtn').addEventListener('click', showTitle);
  $('pauseBtn').addEventListener('click', pause);
  $('resumeBtn').addEventListener('click', resume);
  $('restartBtn').addEventListener('click', () => { S.stop(); fly(current); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  window.addEventListener('resize', resize);

  /* ---------- go ---------- */
  resize();
  showTitle();
  window.__murmur = {
    set timeScale(v) { timeScale = v; },
    stats() { let live = 0; for (const fl of allFlocks()) live += fl.birds.filter((b) => b.alive).length; return { live, legStats, D: Math.round(flyD()), phase }; },
    jump(d) {
      const ny = -(d + VH * 0.62); const dy = ny - camY; camY = ny;
      for (const fl of allFlocks()) for (const b of fl.birds) b.y += dy;
      while (tipIdx < world.tips.length && world.tips[tipIdx].d < d) tipIdx++;
      while (spawnIdx < world.spawns.length && world.spawns[spawnIdx].d < d) spawnIdx++;
      for (const s of strays) if (-s.y < d) s.joined = true;
    },
    sim(n) { for (let i = 0; i < n && (phase === 'fly' || phase === 'finale'); i++) update(1 / 60); return phase; },
    setPointer(p) { pointer = p; },
    unlockAll() { for (const id of ['air', 'land', 'water']) if (!done(id)) save.moves[id] = { best: 30, home: true }; persist(); paintMoves(); },
    get strikes() { return strikes; }, get song() { return song; }, get VH() { return VH; }, get scale() { return scale; },
    get strays() { return strays; }, get preds() { return preds; }, get flock() { return flock; }, get others() { return others; },
    get world() { return world; }, get camY() { return camY; }, set camY(v) { camY = v; },
    fly, showTitle, get phase() { return phase; }, flyD, get MV() { return MV; },
  };
  requestAnimationFrame((t) => { lastT = t; frame(t); });
})();
