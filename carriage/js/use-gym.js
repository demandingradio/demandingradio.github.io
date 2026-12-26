// Carriage: the gym's machines: the rower, the bike, the treadmill and the weights. use.js calls makeGym(kit) once
// (what's in kit is listed there). It gives back
//   sitOn(seat)                      you've sat down on this, or got up (null): starts afresh if it's a machine
//   update(dt, t, seat)              each frame: hold W and it goes; the noise it makes; the dumbbells in your hands
//   hud()                            what the machine's dial says
//   view(v)                          adds how it moves your eyes to v (metres and radians)
//   key(e), keyUp(e), letGo()        the keys; letGo when the window's lost
//   on                               what you're doing, { kind, t, dist, n, ph, eff, speed }, or null
import * as THREE from '../vendor/three.module.js';

export function makeGym(kit) {
  const { scene, room, A, fx, sitting } = kit, RM = room.M, tv = new THREE.Vector3();
  const down = new Set();          // the keys held down
  let gym = null;
  const dumbbells = (() => { const g = new THREE.Group(), steel = RM.mChrome, rub = new THREE.MeshStandardMaterial({ color: 0x1a1a1b, roughness: 0.9 });
    for (const s of [-1, 1]) {
      const d = new THREE.Group(); const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 8), steel);
      bar.rotation.z = Math.PI / 2; d.add(bar);
      for (const e of [-1, 1]) {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.035, 14), rub); w.rotation.z = Math.PI / 2; w.position.x = e * 0.07; d.add(w);
      }
      d.userData.s = s; g.add(d);
    }
    g.visible = false; scene.add(g); return g; })();

  function sitOn(s) {
    gym = s && ['rower', 'bike', 'treadmill', 'weightBench'].includes(s.kind) ? { kind: s.kind, t: 0, dist: 0, n: 0, ph: 0, eff: 0, speed: 0 } : null;
    dumbbells.visible = false;
  }
  function update(dt, t, s) {
    const P = A.P;
    if (gym && s && P.sit >= 1) gymStep(dt, t); else { fx.loop('machine', 0, 300); }
  }
  // ---- the machines ----
  function gymStep(dt, t) {
    const g = gym, w = down.has('KeyW');
    g.t += dt;
    if (g.kind === 'treadmill') {
      if (w) g.speed = Math.min(14, g.speed + dt * 2.2);
      if (down.has('KeyS')) g.speed = Math.max(0, g.speed - dt * 4);
      g.eff = g.speed / 14; g.ph += dt * (g.speed > 0.2 ? 1.2 + g.speed * 0.18 : 0) * Math.PI * 2; g.dist += g.speed / 3.6 * dt;
      fx.loop('machine', g.speed > 0.1 ? 0.03 + g.eff * 0.05 : 0, 180 + g.speed * 25, 1.2);
      return;
    }
    g.eff += ((w ? 1 : 0) - g.eff) * Math.min(1, dt * (w ? 1.6 : 1.0));
    const prev = g.ph;
    if (g.kind === 'rower') {
      g.ph += dt * (0.35 + 0.25 * g.eff) * Math.PI * 2 * (g.eff > 0.05 ? 1 : 0); g.speed = 4.2 * g.eff; g.dist += g.speed * dt;
      fx.loop('machine', g.eff * 0.07 * (0.4 + 0.6 * Math.abs(Math.sin(g.ph))), 420, 0.6);
    }
    else if (g.kind === 'bike') {
      g.ph += dt * (1.5 * g.eff) * Math.PI * 2; g.speed = 34 * g.eff; g.dist += g.speed / 3.6 * dt; fx.loop('machine', g.eff * 0.04, 900 + g.eff * 900, 2);
    }
    else if (g.kind === 'weightBench') { g.ph += dt * (0.55 * g.eff) * Math.PI * 2 * (g.eff > 0.1 ? 1 : 0); fx.loop('machine', 0, 300); }
    if (Math.floor(prev / (Math.PI * 2)) !== Math.floor(g.ph / (Math.PI * 2))) { g.n++; if (g.kind === 'weightBench') fx.play('clink'); }
    if (g.kind === 'weightBench') {
      dumbbells.visible = true; const lift = (1 - Math.cos(g.ph)) / 2 * (g.eff > 0.1 ? 1 : 0);
      for (const d of dumbbells.children) {
        tv.set(d.userData.s * 0.2, -0.32 + lift * 0.2, -0.42 + lift * 0.08); d.position.copy(tv); d.rotation.set(0, 0, lift * 0.3 * d.userData.s);
      }
      dumbbells.position.copy(A.cam.position); dumbbells.quaternion.copy(A.cam.quaternion);
    }
  }
  const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  function gymHud() {
    const g = gym;
    if (g.kind === 'rower') {
      const split = g.speed > 0.3 ? mmss(500 / g.speed) : '-:--';
      return `ROWING MACHINE   ${mmss(g.t)}\n${Math.round(g.dist)} m   ${g.n} strokes\nsplit ${split} /500 m`;
    }
    if (g.kind === 'bike') return `BIKE   ${mmss(g.t)}\n${(g.dist / 1000).toFixed(2)} km   ${Math.round(g.speed)} km/h\ncadence ${Math.round(90 * g.eff)} rpm`;
    if (g.kind === 'treadmill') return `TREADMILL   ${mmss(g.t)}\n${(g.dist / 1000).toFixed(2)} km   ${g.speed.toFixed(1)} km/h\n${g.speed > 9 ? 'running'
      : g.speed > 0.2 ? 'walking' : 'standing'}`;
    return `DUMBBELLS   ${mmss(g.t)}\n${g.n} curls`;
  }
  function view(v) {
    if (gym && sitting() && A.P.seat && A.P.sit >= 1) { const g = gym, s = A.P.seat, fx_ = -Math.sin(s.yaw), fz = -Math.cos(s.yaw);
      if (g.kind === 'rower') {
        const o = -Math.cos(g.ph) * 0.24 * Math.min(1, g.eff * 1.5); v.x += fx_ * o; v.z += fz * o;
        v.p += Math.cos(g.ph) * 0.04 * g.eff; v.y -= (1 + Math.cos(g.ph)) * 0.02 * g.eff;
      }
      if (g.kind === 'bike') { v.roll += Math.sin(g.ph) * 0.02 * g.eff; v.y += Math.abs(Math.sin(g.ph)) * 0.012 * g.eff; }
      if (g.kind === 'treadmill') { v.y += -Math.abs(Math.sin(g.ph)) * (0.012 + g.eff * 0.03); v.roll += Math.sin(g.ph) * 0.006 * g.eff; }
      if (g.kind === 'weightBench') { v.p += (1 - Math.cos(g.ph)) * 0.015 * g.eff; } }
  }

  function key(e) {
    if (gym) {
      if (e.code === 'KeyW' || e.code === 'KeyS' || e.code === 'ArrowUp' || e.code === 'ArrowDown') {
        down.add(e.code === 'ArrowUp' ? 'KeyW' : e.code === 'ArrowDown' ? 'KeyS' : e.code); e.preventDefault(); return true;
      }
    }
    return false;
  }
  function keyUp(e) {
    down.delete(e.code); if (e.code === 'ArrowUp') down.delete('KeyW'); if (e.code === 'ArrowDown') down.delete('KeyS');
  }
  function letGo() { down.clear(); }

  return { sitOn, update, hud: gymHud, view, key, keyUp, letGo, get on() { return gym; } };
}
