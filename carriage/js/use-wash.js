// Carriage: water, steam and fire: the showers, the basins' taps, the washing machines, the sauna, the steam room and
// the lounge's fireplace. use.js calls makeWash(kit) once (what's in kit is listed there). It gives back
//   showers                 the list of them
//   items                   what E does to a washer, fireplace, sauna, steam room, basin and toilet (for use-items.js)
//   update(dt, t)           each frame; gives back the words for the corner of the screen ('' if you're in neither hot room)
//   wet()                   are you standing under a running shower (1 or 0)
//   showerSound(shower)     where the sound of water comes from; it's given the compartment's own shower
import * as THREE from '../vendor/three.module.js';

export function makeWash(kit) {
  const { scene, train, A, ui, fx, G, cars, hitBox, act, say } = kit;
  const tm = new THREE.Matrix4(), tq = new THREE.Quaternion(), tv = new THREE.Vector3(), ts = new THREE.Vector3();

  const real = () => { const s = A.snd(); return !!(s && s.real && s.real.beds.hearth.R.buf); };       // has the recording of the fire come?

  // ---------- showers ----------
  const showers = [];
  for (const car of train.cars) for (const it of car.items) if (it.type === 'shower') {
    const sh = { on: false, steam: 0, car: car.k, glass: it.glass.material, head: new THREE.Vector3(it.head.x, it.head.y, car.zf - it.head.u) };
    showers.push(sh);
    const m = hitBox(car.k, it.mixer.x, it.mixer.y, car.zf - it.mixer.u, 0.1, 0.16, 0.16);
    act(m, () => (sh.on ? 'turn the shower off' : 'turn the shower on'), () => { sh.on = !sh.on; fx.play('switch'); }, 2.2);
  }
  const NS = 360, streakGeo = new THREE.CylinderGeometry(0.0012, 0.0012, 0.09, 3, 1, true);
  const streaks = new THREE.InstancedMesh(streakGeo,
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.9, 0.95, 1.0), transparent: true, opacity: 0.35, depthWrite: false }),
    NS);
  streaks.frustumCulled = false; streaks.visible = false; scene.add(streaks);
  const drops = Array.from({ length: NS }, () => ({ x: 0, y: -1, z: 0, vy: 0 }));
  let streakAt = null;

  // ---------- taps and other short-lived things ----------
  const taps = [];
  const waterMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.85, 0.92, 1.0), transparent: true, opacity: 0.28, depthWrite: false });
  function tapAt(k, it) {
    const f = it.face || 0, sx = Math.sin(f), sz = Math.cos(f), lz = -0.12;
    const x = it.x + sx * lz, z = it.z - 0 + sz * lz;
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.003, 0.08, 6), waterMat); m.position.set(x, 0.88, z); m.visible = false; G[k].add(m);
    const tp = { m, t: 0 }; taps.push(tp); return tp;
  }
  const steamTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  })();
  function puffs(n, k) {
    const out = [];
    for (let i = 0; i < n; i++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: steamTex, transparent: true, opacity: 0, depthWrite: false }));
      s.scale.setScalar(0.5 + Math.random() * 0.5); s.userData.v = Math.random(); s.visible = false; G[k].add(s); out.push(s);
    }
    return out;
  }

  // ---------- the sauna, the steam room, the fire ----------
  let sauna = null, steamRoom = null, fire = null;
  const roomBox = (car, r) => [r[0], car.zf - r[3], r[2], car.zf - r[1]];
  const inside = (b) => b && A.P.x > b[0] && A.P.x < b[2] && A.P.z > b[1] && A.P.z < b[3];

  // ---------- what E does to each (see use-items.js for how a row is written) ----------
  const items = {
    washer: (k, it) => {
      it.on = 0;
      return [() => (it.on > 0 ? 'the wash is on' : 'run a wash'), () => {
        if (it.on > 0) { say('Still going.', 'Forty minutes, it says.'); return; } it.on = 40; fx.play('switch'); say('The drum turns over.', 'Forty minutes.');
      }];
    },
    fireplace: (k, it) => { fire = { it, k, heat: 0, flames: [] };
      const fm = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.0, 1.2, 0.3), transparent: true, opacity: 0.8,
        depthWrite: false, blending: THREE.AdditiveBlending });
      for (let i = 0; i < 7; i++) {
        const f = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.16, 8), fm);
        f.position.set(it.x - 0.06, 0.25, it.z - 0.28 + i * 0.09); f.userData.p = Math.random() * 6; G[k].add(f);
        fire.flames.push(f);
      }
      return ['stoke the fire', () => { fire.heat = 1; if (!real()) fx.play('fire'); say('The fire takes.', 'Warmth on your shins.'); }]; },
    sauna: (k, it) => { sauna = { box: roomBox(cars[k], it.room), heat: 0.7, puffs: puffs(10, k), stove: new THREE.Vector3(it.x, 0.65, it.z), k };
      return ['throw a ladle of water on the stones', () => {
        sauna.heat = Math.min(1.6, sauna.heat + 0.35); fx.play('loyly');
        for (const p of sauna.puffs) { p.position.copy(sauna.stove); p.userData.life = 1 + Math.random(); }
      }];
    },
    steam: (k, it) => { steamRoom = { box: roomBox(cars[k], it.room), level: 1, puffs: puffs(14, k), k, it };
      return [() => (steamRoom.level > 0.7 ? 'turn the steam down' : 'turn the steam up'), () => {
        steamRoom.level = steamRoom.level > 0.7 ? 0.45 : 1; fx.play('gas');
      }];
    },
    basin: (k, it) => { const tp = tapAt(k, it); return ['run the tap', () => { tp.t = 3; fx.play('tap'); }]; },
    toilet: () => ['flush', () => fx.play('flush')],
  };
  const washers = train.cars.flatMap((c) => c.items.filter((i) => i.type === 'washer'));

  // ---------- each frame ----------
  function update(dt, t) {
    const P = A.P;
    // showers: the water falls from the nearest one that's running
    let near = null, nd = 99;
    for (const sh of showers) {
      sh.steam += ((sh.on ? 1 : 0) - sh.steam) * dt * (sh.on ? 0.06 : 0.04); sh.glass.opacity = 0.14 + sh.steam * 0.5;
      sh.glass.roughness = 0.05 + sh.steam * 0.6;
      if (sh.on && G[sh.car].visible) { const dd = Math.hypot(P.x - sh.head.x, P.z - sh.head.z); if (dd < nd) { nd = dd; near = sh; } } }
    streakAt = near; streaks.visible = !!near;
    if (near) { for (let i = 0; i < NS; i++) { const d = drops[i];
      if (d.y < 0.07 || d.sh !== near) {
        const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * 0.1; d.sh = near;
        d.x = near.head.x + Math.cos(a) * r; d.z = near.head.z + Math.sin(a) * r; d.y = near.head.y - Math.random() * 2;
        d.vy = -3 - Math.random() * 2;
      }
      d.vy -= 9.8 * dt; d.y += d.vy * dt; tm.compose(tv.set(d.x, d.y, d.z), tq.identity(), ts.set(1, 1, 1)); streaks.setMatrixAt(i, tm); }
      streaks.instanceMatrix.needsUpdate = true; }
    for (const tp of taps) { tp.t = Math.max(0, tp.t - dt); tp.m.visible = tp.t > 0; }
    for (const w of washers) if (w.on > 0) w.on = Math.max(0, w.on - dt / 30);
    const nearWash = washers.some((w) => w.on > 0 && train.visible(3) && Math.hypot(P.x - w.x, P.z - w.z) < 4);
    fx.loop('wash', nearWash ? 0.05 : 0, 140, 1.2);
    // the fire: always burning low; stoked, it roars for a minute or so
    if (fire) { fire.heat = Math.max(0, fire.heat - dt / 80); const k = 0.45 + fire.heat;
      fire.it.fix.k = 0.5 + fire.heat * 1.2;
      for (const f of fire.flames) {
        const s = (0.6 + 0.4 * Math.sin(t * 9 + f.userData.p) + 0.2 * Math.sin(t * 23 + f.userData.p * 3)) * k;
        f.scale.set(1, Math.max(0.2, s), 1); f.position.y = 0.17 + 0.08 * f.scale.y;
      }
      // (a recording, heard all through the car; or if that hasn't come, a made-up one, close to)
      const far = Math.hypot(P.x - fire.it.x, P.z - fire.it.z), there = G[fire.k].visible, near = Math.max(0.3, 1.1 - Math.max(0, far - 1) * 0.08) * Math.min(1, Math.max(0, (15 - far) / 3));
      const taken = A.snd() && A.snd().real && A.snd().real.fire(there ? near * (0.85 + fire.heat * 0.6) : 0);
      fx.loop('fire', !taken && there && far < 4 ? 0.02 + fire.heat * 0.05 : 0, 1800 + Math.sin(t * 13) * 600, 1.5);
    }
    // the sauna and the steam room
    let tint = null, tintK = 0, hud = '';
    if (sauna) { sauna.heat += (0.7 - sauna.heat) * dt / 60;
      for (const p of sauna.puffs) {
        const l = p.userData.life || 0;
        if (l > 0) {
          p.userData.life = l - dt * 0.6; p.position.y += dt * 0.5; p.position.x += Math.sin(t + p.userData.v * 9) * dt * 0.1;
          p.material.opacity = Math.max(0, Math.min(1, p.userData.life)) * 0.25;
        }
        else p.material.opacity = 0;
        p.visible = p.material.opacity > 0;              // (no steam: nothing to draw)
      }
      if (inside(sauna.box)) {
        tint = 'radial-gradient(ellipse at center, rgba(255,140,40,0.05), rgba(200,70,10,0.5))';
        tintK = 0.25 + sauna.heat * 0.35; hud = `SAUNA   ${Math.round(68 + sauna.heat * 18)}°C`;
        fx.loop('stove', 0.025, 220, 0.8);
      }
      else fx.loop('stove', 0, 220);
    }
    if (steamRoom) { const sr = steamRoom, inn = inside(sr.box), [x0, z0, x1, z1] = sr.box;
      for (const p of sr.puffs) {
        p.position.y += dt * (0.1 + p.userData.v * 0.1);
        if (p.position.y > 2.1 || p.position.y < 0.1) {
          p.position.set(x0 + 0.2 + Math.random() * (x1 - x0 - 0.4), 0.2 + Math.random() * 0.4, z0 + 0.2 + Math.random() * (z1 - z0 - 0.4));
        }
        p.scale.setScalar(0.9 + p.userData.v * 0.6);
        p.material.opacity = 0.16 * sr.level * Math.sin(Math.PI * Math.min(1, p.position.y / 2.1));
        p.visible = p.material.opacity > 0;
      }
      if (inn) {
        tint = 'radial-gradient(ellipse at center, rgba(240,245,240,0.35), rgba(230,236,232,0.85))';
        tintK = 0.3 + 0.35 * sr.level;
        hud = `STEAM ROOM   ${Math.round(40 + sr.level * 6)}°C   ${sr.level > 0.7 ? 'thick' : 'gentle'}`;
      }
      fx.loop('steam', inn ? 0.05 * sr.level : G[sr.k].visible && Math.hypot(P.x - (x0 + x1) / 2, P.z - (z0 + z1) / 2) < 3 ? 0.012 : 0, 3200, 0.5); }
    ui.tint(tint || 'transparent', tint ? tintK : 0);
    return hud;
  }
  function wet() {
    const P = A.P;
    if (P.mode !== 'walk') return 0;
    for (const sh of showers) if (sh.on && G[sh.car].visible && Math.hypot(P.x - sh.head.x, P.z - sh.head.z) < 0.42) return 1;
    return 0;
  }
  function showerSound(roomShower) {       // the compartment's shower, or the nearest running one out on the train
    if (roomShower.on || !streakAt) return { pos: roomShower.head, on: roomShower.on };
    return { pos: streakAt.head, on: true };
  }
  // you're dripping for a few minutes after a shower, and after the sauna or the steam room
  let wetTill = 0;
  const dripping = () => { const now = performance.now(); if (wet() || inside(sauna && sauna.box) || inside(steamRoom && steamRoom.box)) wetTill = now + 240e3; return now < wetTill; };
  return { showers, items, update, wet, dripping, showerSound };
}
