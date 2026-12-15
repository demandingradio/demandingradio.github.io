/* Murmur — the flight. */
(function () {
  'use strict';
  const { W, LEG, LEGS, TOTAL, CH, legAt, paintChunk, build } = window.World;
  const F = window.Flock, S = window.Sound;
  const $ = (id) => document.getElementById(id);
  const cv = $('sky'), g = cv.getContext('2d');

  /* ---------- save ---------- */
  const KEY = 'murmur_v1';
  let save = { best: 0, flights: 0 };
  try { Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };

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

  /* ---------- game state ---------- */
  const CRUISE = 74;
  const START_BIRDS = 20;
  let phase = 'title';
  let camY = 0;            // world y at the top of the screen
  let flock, world, strays, hawks, strikes, feathers, flashes, lostLog;
  let tipIdx, spawnIdx, legNow, legStats, tStorm, finaleT, wind, peak;
  let lastT = 0, timeScale = 1;
  let song = 0, rings = [], ringT = 0;   // song: 0 held close, 1 let go and singing
  const CALL = 175;                      // how far the song carries to a resting bird
  const chunks = new Map();

  function newFlight(seed) {
    world = build(seed || 1);
    camY = -VH;
    flock = { birds: [], cruise: CRUISE, held: false, tx: W / 2, ty: 0 };
    const cy = camY + VH * 0.66;
    for (let i = 0; i < START_BIRDS; i++) {
      const a = Math.random() * 6.28, r = Math.random() * 40;
      const b = F.makeBird(W / 2 + Math.cos(a) * r, cy + Math.sin(a) * r * 0.7, 0, -CRUISE);
      b.calm = 99; flock.birds.push(b);
    }
    strays = world.strays.map((s) => ({ x: s.x, y: s.y, ph: Math.random() * 6, joined: false }));
    hawks = []; strikes = []; feathers = []; flashes = [];
    tipIdx = 0; spawnIdx = 0; legNow = -1; tStorm = 1.5; finaleT = 0; wind = 0; peak = START_BIRDS;
    legStats = LEGS.map(() => ({ lost: 0, joined: 0 }));
    lostLog = 0;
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

  /* ---------- the world's pull on each bird ---------- */
  function forces(b) {
    let fx = 0, fy = 0;
    // walls
    if (b.x < 16) fx += (16 - b.x) * 22;
    if (b.x > W - 16) fx -= (b.x - (W - 16)) * 22;
    // don't outrun the screen
    const top = camY + 70;
    if (b.y < top) fy += (top - b.y) * 14;
    const bot = camY + VH - 26;
    if (b.y > bot) fy -= (b.y - bot) * 16;
    // rocks: they flinch from what's close
    for (const r of world.rocks) {
      const dy = b.y - r.y;
      if (dy > 60 || dy < -60) continue;
      const dx = b.x - r.x, d = Math.hypot(dx, dy) || 0.01;
      const reach = r.r + 26;
      if (d < reach) { const k = (reach - d) / reach; fx += dx / d * k * 380; fy += dy / d * k * 200; }
    }
    // wind
    fx += wind * 1;
    // lighthouse
    for (const L of world.lights) {
      if (!L.on) continue;
      const dx = L.x - b.x, dy = L.y - b.y, d = Math.hypot(dx, dy) || 0.01;
      if (d > L.range) continue;
      const a = Math.atan2(-dy, -dx); // from the light to the bird
      let da = Math.abs(((a - L.ang) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI);
      if (da < L.half) {
        b.lure = Math.min(1, b.lure + 0.06);
      }
      if (b.lure > 0.01) {
        const pull = 330 * b.lure * (flock.held ? 0.42 : 1);
        fx += dx / d * pull; fy += dy / d * pull;
      }
    }
    b.lure *= 0.985;
    return [fx, fy];
  }

  /* ---------- losing and finding birds ---------- */
  function lose(b, fate) {
    if (!b.alive) return;
    b.alive = false; b.fate = fate; b.fateT = 0;
    b.fx = b.x; b.fy = b.y;
    const li = Math.max(0, legNow);
    legStats[li].lost++;
    legStats[li][fate] = (legStats[li][fate] || 0) + 1;
    lostLog++;
    const sx = Math.max(0, Math.min(1, b.x / W));
    S.lost(sx);
    buzz(18);
    for (let i = 0; i < 5; i++) feathers.push({ x: b.x, y: b.y, vx: (Math.random() - 0.5) * 60, vy: (Math.random() - 0.5) * 60 - CRUISE * 0.6, a: Math.random() * 6, t: 0 });
    bumpCount('drop');
  }

  function joinStray(s) {
    s.joined = true;
    const b = F.makeBird(s.x, s.y, s.vx || 0, s.vy || -CRUISE * 0.6);
    b.calm = 0;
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

  /* ---------- hawks ---------- */
  function spawnHawk(side) {
    hawks.push({
      x: side < 0 ? -40 : W + 40, y: camY + VH * 0.3, vx: 0, vy: -CRUISE, side,
      state: 'stalk', t: 0, target: null, misses: 0, prey: null, flap: 0,
    });
    S.hawk();
  }
  function updateHawk(h, dt) {
    h.t += dt; h.flap += dt * 6;
    const fl = flock;
    if (h.state === 'stalk') {
      // shadow the flock from the side for a moment, then commit
      const gx = fl.cx + h.side * 130, gy = fl.cy - 40;
      h.vx += ((gx - h.x) * 3 - h.vx) * dt * 2.5;
      h.vy += ((gy - h.y) * 3 - (h.vy + CRUISE)) * dt * 2.5 ;
      if (h.t > 1.8) { h.state = 'dive'; h.t = 0; pickPrey(h); }
    } else if (h.state === 'dive') {
      if (!h.target || !h.target.alive) pickPrey(h);
      if (!h.target) { h.state = 'leave'; return move(); }
      const dx = h.target.x - h.x, dy = h.target.y - h.y, d = Math.hypot(dx, dy) || 0.01;
      const sp = 250;
      h.vx += (dx / d * sp - h.vx) * dt * 4;
      h.vy += (dy / d * sp - (h.vy + CRUISE)) * dt * 4;
      if (d < 16) {
        // the confusion effect: a bird in a crowd is hard to single out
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
  function update(dt) {
    const D = flyD();
    const li = legAt(D);
    if (li !== legNow) enterLeg(li);

    // pace: the world scrolls on; in the finale it eases to a stop
    if (phase === 'finale') flock.cruise = Math.max(0, flock.cruise - dt * 18);
    camY -= flock.cruise * dt;

    // finger, or the finale's dance
    if (phase === 'finale') {
      finaleT += dt;
      flock.held = true;
      const t = finaleT;
      flock.tx = W / 2 + Math.sin(t * 0.7) * 120 + Math.sin(t * 1.9) * 30;
      flock.ty = camY + VH * 0.5 + Math.sin(t * 1.1) * VH * 0.18;
    } else if (pointer) {
      const [x, y] = toWorld(pointer.x, pointer.y);
      flock.held = true;
      flock.tx = Math.max(10, Math.min(W - 10, x));
      flock.ty = Math.min(camY + VH - 46, Math.max(camY + 80, y - 70));
    } else flock.held = false;

    // let go and they sing; hold them and they hush. The finale is all song.
    if (phase === 'finale') song = Math.min(1, song + dt);
    else song = flock.held ? Math.max(0, song - dt * 2.5) : Math.min(1, song + dt * 1.2);
    ringT -= dt;
    if (song > 0.45 && ringT <= 0 && flock.live) { ringT = 1.25; rings.push({ x: flock.cx, y: flock.cy, t: 0 }); }
    for (const rg of rings) { rg.t += dt; rg.y -= flock.cruise * dt; }
    rings = rings.filter((rg) => rg.t < 1.6);
    for (const b of flock.birds) if (b.singIn != null) { b.singIn -= dt; if (b.singIn <= 0) { b.glow = 1; b.singIn = null; } } else if (b.glow) b.glow = Math.max(0, b.glow - dt * 2.2);

    // tips
    while (tipIdx < world.tips.length && world.tips[tipIdx].d <= D + 60) { showTip(world.tips[tipIdx].text); tipIdx++; }
    // hawks
    while (spawnIdx < world.spawns.length && world.spawns[spawnIdx].d <= D) {
      const s = world.spawns[spawnIdx++];
      if (s.kind === 'hawk') spawnHawk(s.side);
    }
    // wind
    let w = 0;
    for (const gu of world.gusts) if (D > gu.from && D < gu.to) {
      const t = (D - gu.from) / (gu.to - gu.from);
      w += gu.dir * gu.force * Math.sin(t * Math.PI);
    }
    wind = w;
    // lighthouses sweep
    for (const L of world.lights) {
      L.on = D > L.from && D < L.to;
      if (L.on) L.ang += L.speed * dt;
    }
    // storms
    const storm = world.storms.find((s) => D > s.from && D < s.to);
    if (storm && phase === 'fly') {
      tStorm -= dt;
      if (tStorm <= 0) {
        tStorm = 2.2 + Math.random() * 1.2;
        // aim near the flock, sometimes right at it
        const off = Math.random() < 0.35 ? 0 : 40 + Math.random() * 60;
        const a = Math.random() * 6.28;
        strikes.push({ x: flock.cx + Math.cos(a) * off, y: flock.cy - CRUISE * 1.6 + Math.sin(a) * off * 0.6, t: 0, tel: 1.6, r: 36, hit: false });
        S.flash();
      }
    }

    F.step(flock, dt, forces);

    // the hard edges of the world
    for (const b of flock.birds) {
      if (!b.alive) { b.fateT += dt; continue; }
      if (b.y > camY + VH + 14) { lose(b, 'behind'); continue; }
      for (const r of world.rocks) {
        const dy = b.y - r.y;
        if (dy > r.r + 4 || dy < -r.r - 4) continue;
        if (Math.hypot(b.x - r.x, dy) < r.r * 0.82) { lose(b, 'struck'); break; }
      }
      if (!b.alive) continue;
      for (const L of world.lights) if (L.on && Math.hypot(b.x - L.x, b.y - L.y) < 15) lose(b, 'lured');
    }

    // strays rest on the ground. They join if the flock passes right over them,
    // or, if the flock is singing, they hear it from far off and fly in.
    for (const s of strays) {
      if (s.joined) continue;
      s.ph += dt;
      if (s.coming) {
        s.t += dt;
        const dx = flock.cx - s.x, dy = flock.cy - s.y, d = Math.hypot(dx, dy) || 0.01;
        const sp = 150 + s.t * 40;
        s.vx += ((dx / d) * sp - s.vx) * Math.min(1, dt * 3);
        s.vy += ((dy / d) * sp - flock.cruise - s.vy) * Math.min(1, dt * 3);
        s.x += s.vx * dt; s.y += s.vy * dt; s.flap += dt * 14;
      } else {
        if (s.y < camY - 40 || s.y > camY + VH + 40) continue;
        if (song > 0.5 && flock.live && Math.hypot(s.x - flock.cx, s.y - flock.cy) < CALL) {
          s.coming = true; s.t = 0; s.vx = 0; s.vy = -flock.cruise * 0.3; s.flap = 0;
          S.heard(Math.max(0, Math.min(1, s.x / W)));
          continue;
        }
      }
      for (const b of flock.birds) {
        if (!b.alive) continue;
        if (Math.abs(b.y - s.y) < 36 && Math.abs(b.x - s.x) < 36 && Math.hypot(b.x - s.x, b.y - s.y) < 34) { joinStray(s); break; }
      }
      if (s.coming && !s.joined && s.t > 5) joinStray(s);
    }

    // lightning
    for (const st of strikes) {
      st.t += dt;
      if (!st.hit && st.t >= st.tel) {
        st.hit = true;
        flashes.push({ t: 0 });
        let near = 0.4;
        for (const b of flock.birds) if (b.alive && Math.hypot(b.x - st.x, b.y - st.y) < st.r) { near = 1; if (Math.random() < 0.7) lose(b, 'struck'); }
        S.thunder(near);
        buzz(40);
      }
    }
    strikes = strikes.filter((s) => s.t < s.tel + 0.6);

    for (const h of hawks) updateHawk(h, dt);
    hawks = hawks.filter((h) => h.y > camY - 300 && h.y < camY + VH + 300 && h.x > -300 && h.x < W + 300);

    for (const f of feathers) { f.t += dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= 0.97; f.vy = f.vy * 0.97 + 8 * dt; f.a += dt * 3; }
    feathers = feathers.filter((f) => f.t < 1.6);
    for (const fl of flashes) fl.t += dt;
    flashes = flashes.filter((f) => f.t < 0.5);

    // drop the dead and gone once their little stories have played out
    flock.birds = flock.birds.filter((b) => b.alive || b.fateT < 1.6);

    const live = flock.birds.filter((b) => b.alive).length;
    if (live > peak) peak = live;
    $('count').textContent = live;
    progressDot(D);

    // the sound of it
    const leg = LEGS[Math.max(0, legNow)];
    S.mix({
      level: Math.min(1, live / 40),
      wind: Math.min(1, Math.abs(wind) / 180) + (leg.biome === 'mountains' ? 0.15 : 0.03),
      sea: leg.biome === 'sea' ? 1 : leg.biome === 'coast' ? 0.6 : leg.biome === 'estuary' ? 0.25 : 0,
      rain: storm ? 1 : 0,
      song,
    });

    if (phase === 'fly') {
      if (live === 0) return endFlight(false);
      if (D >= world.home) { phase = 'finale'; finaleT = 0; showTip(''); S.chime(); }
    } else if (phase === 'finale' && finaleT > 11) endFlight(true);
  }

  function enterLeg(li) {
    legNow = li;
    const L = LEGS[li];
    S.setKey(L.music);
    if (phase === 'fly' || phase === 'finale') {
      $('legNo').textContent = ['I', 'II', 'III', 'IV', 'V', 'VI'][li];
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
    // the reedbed's start: before distance 0 just repeat chunk 0's colour
    if (sy(0) < SH) { g.fillStyle = '#69623f'; g.fillRect(sx(0), sy(0), W * scale, SH - sy(0)); }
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

  function drawShadows() {
    const off = 12 * scale, offY = 18 * scale;
    g.fillStyle = 'rgba(20,12,10,0.22)';
    g.beginPath();
    for (const b of flock.birds) {
      if (!b.alive && b.fate !== 'struck') continue;
      const fall = b.alive ? 1 : Math.max(0, 1 - b.fateT);
      birdPath(sx(b.x) + off * fall, sy(b.y) + offY * fall, Math.atan2(b.vy + (b.alive ? 0 : 0), b.vx), 10 * scale, b.flap);
    }
    for (const h of hawks) birdPath(sx(h.x) + off * 1.6, sy(h.y) + offY * 1.6, Math.atan2(h.vy, h.vx), 17 * scale, h.flap);
    g.fill();
  }

  function drawRocks() {
    for (const r of world.rocks) {
      const y = sy(r.y);
      if (y < -60 || y > SH + 60) continue;
      const x = sx(r.x), rr = r.r * scale;
      // a sea stack (or crag) seen from above: dark base, lit top
      g.fillStyle = 'rgba(10,10,20,0.35)';
      g.beginPath(); g.ellipse(x + rr * 0.35, y + rr * 0.45, rr * 1.05, rr * 0.95, 0.4, 0, 7); g.fill();
      const gr = g.createRadialGradient(x - rr * 0.35, y - rr * 0.4, rr * 0.1, x, y, rr * 1.1);
      if (r.crag) { gr.addColorStop(0, '#a9a59c'); gr.addColorStop(0.5, '#77736c'); gr.addColorStop(1, '#4c4944'); }
      else { gr.addColorStop(0, '#8d877a'); gr.addColorStop(0.55, '#5e594f'); gr.addColorStop(1, '#38352f'); }
      g.fillStyle = gr;
      g.beginPath();
      for (let i = 0; i < 9; i++) {
        const a = i / 9 * 6.283, k = 0.85 + 0.2 * Math.sin(i * 2.7 + r.x);
        const px = x + Math.cos(a) * rr * k, py = y + Math.sin(a) * rr * k;
        i ? g.lineTo(px, py) : g.moveTo(px, py);
      }
      g.closePath(); g.fill();
      if (!r.crag) {
        g.fillStyle = 'rgba(120,150,90,0.55)';
        g.beginPath(); g.ellipse(x - rr * 0.2, y - rr * 0.25, rr * 0.45, rr * 0.35, 0.3, 0, 7); g.fill();
        // surf ring
        g.strokeStyle = 'rgba(235,240,245,0.35)'; g.lineWidth = Math.max(1, scale * 1.5);
        g.beginPath(); g.ellipse(x, y, rr * 1.18, rr * 1.1, 0, 0, 7); g.stroke();
      } else {
        g.fillStyle = 'rgba(245,245,250,0.7)';
        g.beginPath(); g.ellipse(x - rr * 0.2, y - rr * 0.3, rr * 0.35, rr * 0.25, 0.3, 0, 7); g.fill();
      }
    }
  }

  function drawRings(night) {
    // the song spreading out from the flock: how far it carries
    for (const rg of rings) {
      const k = rg.t / 1.6;
      const a = (1 - k) * 0.32 * Math.min(1, song * 1.6 + 0.2);
      g.strokeStyle = night ? `rgba(210,225,255,${a})` : `rgba(255,244,215,${a})`;
      g.lineWidth = Math.max(1, 1.6 * scale);
      g.beginPath(); g.arc(sx(rg.x), sy(rg.y), (30 + k * (CALL - 30)) * scale, 0, 7); g.stroke();
    }
  }

  function drawStrays(night) {
    for (const s of strays) {
      if (s.joined) continue;
      if (s.coming) {
        const x = sx(s.x), y = sy(s.y);
        g.fillStyle = night ? 'rgba(220,230,255,0.25)' : 'rgba(255,240,200,0.3)';
        g.beginPath(); g.arc(x, y, 9 * scale, 0, 7); g.fill();
        g.fillStyle = night ? '#cfd4e6' : '#2a2124';
        g.beginPath(); birdPath(x, y, Math.atan2(s.vy, s.vx), 10 * scale, s.flap); g.fill();
        continue;
      }
      const y = sy(s.y);
      if (y < -30 || y > SH + 30) continue;
      const x = sx(s.x);
      // resting birds: a little pool of calm light so you can find them
      const pulse = 0.5 + 0.5 * Math.sin(s.ph * 3);
      g.fillStyle = night ? `rgba(220,230,255,${0.10 + 0.08 * pulse})` : `rgba(255,240,200,${0.14 + 0.10 * pulse})`;
      g.beginPath(); g.arc(x, y, 20 * scale, 0, 7); g.fill();
      g.fillStyle = night ? '#cfd4e6' : '#2a2124';
      g.beginPath();
      birdPath(x, y, -Math.PI / 2 + Math.sin(s.ph * 1.3) * 0.3, 7 * scale, 1.6 + Math.sin(s.ph * 8) * 0.25);
      g.fill();
    }
  }

  function drawBirds(col) {
    g.fillStyle = col;
    g.beginPath();
    for (const b of flock.birds) {
      if (!b.alive) continue;
      birdPath(sx(b.x), sy(b.y), Math.atan2(b.vy, b.vx), 10 * scale, b.flap);
    }
    g.fill();
    // the ones singing right now light up
    for (const b of flock.birds) {
      if (!b.alive || !b.glow) continue;
      g.fillStyle = `rgba(255,246,215,${0.55 * b.glow})`;
      g.beginPath(); g.arc(sx(b.x), sy(b.y), (4 + (1 - b.glow) * 9) * scale, 0, 7); g.fill();
    }
    // new arrivals glow for a moment
    for (const b of flock.birds) {
      if (!b.alive || b.calm > 1.2) continue;
      g.fillStyle = `rgba(255,240,190,${0.5 * (1 - b.calm / 1.2)})`;
      g.beginPath(); g.arc(sx(b.x), sy(b.y), (6 + b.calm * 10) * scale, 0, 7); g.fill();
    }
    // the lost
    for (const b of flock.birds) {
      if (b.alive) continue;
      const t = b.fateT;
      if (b.fate === 'struck' || b.fate === 'behind') {
        g.save();
        g.globalAlpha = Math.max(0, 1 - t / 1.4);
        g.fillStyle = col;
        g.beginPath();
        birdPath(sx(b.fx + t * 8), sy(b.fy + t * 30), t * 9, 10 * scale * (1 - t * 0.4), 0);
        g.fill();
        g.restore();
      } else if (b.fate === 'lured') {
        g.fillStyle = `rgba(255,250,220,${Math.max(0, 0.8 - t)})`;
        g.beginPath(); g.arc(sx(b.fx), sy(b.fy), (4 + t * 30) * scale, 0, 7); g.fill();
      }
    }
  }

  function drawHawks(col) {
    for (const h of hawks) {
      const x = sx(h.x), y = sy(h.y), a = Math.atan2(h.vy, h.vx);
      g.fillStyle = col === '#d9dcec' ? '#e8d3c2' : '#4a3328';
      g.beginPath(); birdPath(x, y, a, 17 * scale, h.state === 'dive' ? 0.4 : h.flap); g.fill();
      if (h.prey) {
        g.fillStyle = col;
        g.beginPath(); birdPath(x - Math.cos(a) * 6 * scale, y - Math.sin(a) * 6 * scale, a + 0.5, 6 * scale, 0); g.fill();
      }
      // a warning chevron on the screen edge while it lines up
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
      // beam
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

  // clouds: soft, high, drifting faster than the ground; thick at every seam
  const clouds = [];
  for (let i = 0; i < 26; i++) clouds.push({ x: Math.random() * W, d: Math.random() * 2000, r: 50 + Math.random() * 90, a: 0.06 + Math.random() * 0.08 });
  function drawClouds(D, night) {
    const par = 1.6;
    const camD = -camY * par;
    for (const c of clouds) {
      // wrap clouds around a moving window
      while (c.d < camD - 400) { c.d += 2000 + Math.random() * 400; c.x = Math.random() * W; }
      const y = (camD - c.d) * scale + VH * scale * 0.1;
      if (y < -c.r * scale || y > SH + c.r * scale) continue;
      const x = sx(c.x), r = c.r * scale;
      const gr = g.createRadialGradient(x, y, 1, x, y, r);
      const col = night ? '180,190,220' : '255,248,240';
      gr.addColorStop(0, `rgba(${col},${c.a})`); gr.addColorStop(1, `rgba(${col},0)`);
      g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    // the bank between legs
    const li = legAt(D);
    const seam = (li + (D - li * LEG > LEG / 2 ? 1 : 0)) * LEG;
    const dist = Math.abs(D - seam);
    if (seam > 0 && seam < TOTAL && dist < 420) {
      const k = 1 - dist / 420;
      g.fillStyle = `rgba(250,244,236,${0.82 * k * k})`;
      g.fillRect(0, 0, SW, SH);
    }
  }

  // rain and storm dark
  const drops = [];
  for (let i = 0; i < 90; i++) drops.push({ x: Math.random(), y: Math.random(), s: 0.6 + Math.random() * 0.8 });
  function drawWeather(dt) {
    const D = flyD();
    const storm = world.storms.find((s) => D > s.from - 200 && D < s.to + 200);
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
    // wind streaks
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

  function drawFeathers(night) {
    g.fillStyle = night ? 'rgba(220,225,240,0.8)' : 'rgba(60,45,45,0.8)';
    for (const f of feathers) {
      g.save();
      g.globalAlpha = Math.max(0, 1 - f.t / 1.6);
      g.translate(sx(f.x), sy(f.y)); g.rotate(f.a);
      g.beginPath(); g.ellipse(0, 0, 3 * scale, 1 * scale, 0, 0, 7); g.fill();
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
    drawStrikes();
    drawShadows();
    drawRocks();
    drawRings(night);
    drawStrays(night);
    drawTint(D);
    drawLights();
    drawFeathers(night);
    drawBirds(leg.birdCol);
    drawHawks(leg.birdCol);
    drawFinger();
    drawClouds(D, night);
    drawWeather(dt);
    // vignette
    const v = g.createRadialGradient(SW / 2, SH / 2, SH * 0.3, SW / 2, SH / 2, SH * 0.75);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(10,5,15,0.35)');
    g.fillStyle = v; g.fillRect(0, 0, SW, SH);
  }

  /* ---------- loop ---------- */
  function frame(now) {
    const dt = Math.min(0.05, (now - lastT) / 1000 || 0.016);
    lastT = now;
    if (phase === 'fly' || phase === 'finale') for (let i = 0; i < timeScale && (phase === 'fly' || phase === 'finale'); i++) update(dt);
    else if (phase === 'title') titleUpdate(dt);
    else if (phase === 'end') endUpdate(dt);
    draw(phase === 'paused' ? 0 : dt);
    requestAnimationFrame(frame);
  }

  /* ---------- title: the flock idles over the reeds ---------- */
  function titleUpdate(dt) {
    camY -= CRUISE * 0.35 * dt;
    flock.cruise = CRUISE * 0.35;
    flock.held = true;
    const t = performance.now() / 1000;
    flock.tx = W / 2 + Math.sin(t * 0.5) * 110;
    flock.ty = camY + VH * 0.42 + Math.sin(t * 0.8) * 60;
    F.step(flock, dt, (b) => {
      let fx = 0;
      if (b.x < 16) fx += (16 - b.x) * 20;
      if (b.x > W - 16) fx -= (b.x - W + 16) * 20;
      return [fx, 0];
    });
  }
  function endUpdate(dt) {
    // after the flight the flock keeps circling while you read
    flock.cruise = 0; flock.held = true;
    const t = performance.now() / 1000;
    flock.tx = W / 2 + Math.sin(t * 0.6) * 100;
    flock.ty = camY + VH * 0.3 + Math.sin(t * 0.9) * 50;
    F.step(flock, dt, null);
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

  function bestLine() {
    $('bestLine').textContent = save.best ? `Most brought home: ${save.best}` : '';
  }

  function fly() {
    S.unlock();
    newFlight(1);
    phase = 'fly';
    panel(null);
    $('hud').classList.remove('hidden');
    S.setSingers(singers);
    S.setOnSing((id, delay) => { const b = flock.birds.find((o) => o.id === id); if (b) b.singIn = Math.max(0, delay); });
    S.setKey(LEGS[0].music);
    S.start();
    legNow = -1;
  }
  function singers() {
    const out = [];
    for (const b of flock.birds) if (b.alive) {
      const y = (b.y - camY) / VH;
      if (y < -0.1 || y > 1.1) continue;
      out.push({ x: Math.max(0, Math.min(1, b.x / W)), y: Math.max(0, Math.min(1, y)), id: b.id });
    }
    return out;
  }

  function endFlight(home) {
    phase = 'end';
    pointer = null;
    const live = flock.birds.filter((b) => b.alive).length;
    save.flights++;
    const isBest = home && live > (save.best || 0);
    if (isBest) save.best = live;
    persist();
    $('hud').classList.add('hidden');
    showTip('');
    $('endKicker').textContent = home ? 'sunrise · the estuary' : LEGS[Math.max(0, legNow)].name.toLowerCase();
    $('endTitle').textContent = home ? (live === 1 ? 'One came home.' : `${live} came home.`) : 'The sky is quiet.';
    const joined = legStats.reduce((a, s) => a + s.joined, 0);
    const lost = legStats.reduce((a, s) => a + s.lost, 0);
    $('endText').textContent = home
      ? `You set out with ${START_BIRDS}. ${joined} joined on the way; ${lost} didn’t make it.`
      : `Every bird is gone. ${joined} joined you, and you flew them as far as you could.`;
    const ol = $('legList'); ol.innerHTML = '';
    LEGS.forEach((L, i) => {
      const li = document.createElement('li');
      if (i > legNow) li.className = 'gone';
      const s = legStats[i];
      li.innerHTML = `<span>${L.name}</span><span>${i > legNow ? '—' : `+${s.joined}  −${s.lost}`}</span>`;
      ol.appendChild(li);
    });
    $('endBest').textContent = isBest && save.flights > 1 ? 'Your best flight yet.' : (save.best ? `Most brought home: ${save.best}` : '');
    setTimeout(() => panel('end'), home ? 300 : 900);
    if (!home) S.stop();
  }

  let before = 'fly';
  function pause() {
    if (phase !== 'fly' && phase !== 'finale') return;
    before = phase; phase = 'paused'; pointer = null;
    panel('paused'); S.stop();
  }
  function resume() {
    phase = before; panel(null); S.start(); lastT = performance.now();
  }
  $('flyBtn').addEventListener('click', fly);
  $('againBtn').addEventListener('click', () => { S.stop(); setTimeout(fly, 60); });
  $('pauseBtn').addEventListener('click', pause);
  $('resumeBtn').addEventListener('click', resume);
  $('restartBtn').addEventListener('click', () => { S.stop(); fly(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  window.addEventListener('resize', resize);

  /* ---------- go ---------- */
  resize();
  newFlight(1);
  camY = -VH * 1.2;
  // the title gets a proper murmuration
  for (let i = 0; i < 40; i++) { const b = F.makeBird(W / 2 + (Math.random() - 0.5) * 120, camY + VH * (0.3 + Math.random() * 0.3), 0, -CRUISE * 0.35); b.calm = 99; flock.birds.push(b); }
  for (const b of flock.birds) b.y = camY + VH * (0.3 + Math.random() * 0.25);
  bestLine();
  window.__murmur = { set timeScale(v) { timeScale = v; }, stats() { return { live: flock.birds.filter((b) => b.alive).length, legStats, D: Math.round(flyD()), phase }; }, jump(d) { const ny = -(d + VH * 0.62); const dy = ny - camY; camY = ny; for (const b of flock.birds) b.y += dy; while (tipIdx < world.tips.length && world.tips[tipIdx].d < d) tipIdx++; while (spawnIdx < world.spawns.length && world.spawns[spawnIdx].d < d) spawnIdx++; for (const s of strays) if (-s.y < d) s.joined = true; }, get strikes() { return strikes; }, get song() { return song; }, sim(n) { for (let i = 0; i < n && (phase === 'fly' || phase === 'finale'); i++) update(1 / 60); return phase; }, setPointer(p) { pointer = p; }, get VH() { return VH; }, get scale() { return scale; }, get strays() { return strays; }, get hawks() { return hawks; }, get flock() { return flock; }, get world() { return world; }, get camY() { return camY; }, set camY(v) { camY = v; }, fly, get phase() { return phase; }, flyD };
  requestAnimationFrame((t) => { lastT = t; frame(t); });
})();
