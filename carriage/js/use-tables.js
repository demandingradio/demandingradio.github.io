// Carriage: the tables and the bar. Put down on them what you're holding; at a dining table, or the bar, order from
// the menu (the menus and the dishes are in use-food.js). use.js calls makeTables(kit) once (what's in kit is listed
// there); it gives back the list of surfaces.
import * as THREE from '../vendor/three.module.js';
import { DINNER, BAR } from './use-food.js';

export function makeTables(kit) {
  const { train, room, A, food, hitBox, act, sitting, nightNow } = kit;
  const surfaces = [];
  function seatedNear(x, z, r) { return sitting() && A.P.seat && Math.hypot(A.P.seat.eye.x - x, A.P.seat.eye.z - z) < r; }
  function addSurface(k, s) {
    surfaces.push(s);
    const m = hitBox(k, (s.x0 + s.x1) / 2, s.y - 0.012, (s.z0 + s.z1) / 2, s.x1 - s.x0, 0.04, s.z1 - s.z0);
    let hitPt = null;
    act(m, () => {
      if (food.held) return `put the ${food.heldName()} down`;
      if (s.dine && seatedNear((s.x0 + s.x1) / 2, (s.z0 + s.z1) / 2, 1.15)) return 'read the menu';
      if (s.bar) return 'order a drink';
      return null;
    }, () => {
      if (food.held) {
        const p = hitPt ? hitPt.clone() : new THREE.Vector3((s.x0 + s.x1) / 2, 0, (s.z0 + s.z1) / 2);
        p.x = Math.min(s.x1 - 0.06, Math.max(s.x0 + 0.06, p.x)); p.z = Math.min(s.z1 - 0.06, Math.max(s.z0 + 0.06, p.z));
        p.y = s.y + 0.001; food.putDown(p);
        return;
      }
      if (s.dine) dineMenu(s); else if (s.bar) barMenu(s);
    }, 1.9, { pick: (h) => { hitPt = h.point; } });
  }
  for (const car of train.cars) for (const it of car.items) {
    if (it.type === 'table') { const sw = Math.abs(Math.sin(it.face || 0)) > 0.5, hx = (sw ? it.d : it.w) / 2, hz = (sw ? it.w : it.d) / 2;
      addSurface(car.k, { x0: it.x - hx, x1: it.x + hx, z0: it.z - hz, z1: it.z + hz, y: it.h + (it.cloth ? 0.01 : 0), dine: car.k === 9 && it.cloth }); }
    if (it.type === 'bar') addSurface(car.k, { x0: it.x - it.box[0] / 2, x1: it.x + it.box[0] / 2, z0: it.z - it.box[2] / 2,
      z1: it.z + it.box[2] / 2, y: it.top, bar: true });
  }
  { const T = room.TABLE; addSurface(16, { x0: T.x0, x1: T.x1, z0: -T.z, z1: T.z, y: T.y }); }      // the compartment's own table
  function placeBefore(height) {      // the spot in front of you on the table
    const P = A.P, s = P.seat, yaw = s ? s.yaw : P.yaw, ex = s ? s.eye.x : P.x, ez = s ? s.eye.z : P.z;
    const fwd = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw)), right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
    return { pos: new THREE.Vector3(ex, height, ez).addScaledVector(fwd, 0.42), right };
  }
  function dineMenu(s) {
    const dinner = nightNow() || A.getHours() >= 17;
    food.menu('Dining car', dinner ? 'dinner is served' : 'luncheon is served', DINNER, (it) => {
      const { pos, right } = placeBefore(s.y + 0.001); clampTo(pos, s); food.serve(it, pos, right);
    },
      'Order as many courses as you like; they come to your place.');
  }
  function barMenu(s) {
    food.menu('The bar', 'mixed while you wait', BAR, (it) => {
      const P = A.P, ez = P.seat ? P.seat.eye.z : P.z;
      const pos = new THREE.Vector3(s.x0 + 0.12, s.y + 0.001, Math.min(s.z1 - 0.1, Math.max(s.z0 + 0.1, ez)));
      food.serve(it, pos, new THREE.Vector3(0, 0, 1), 'on the bar in front of you');
    }, 'Pick a glass up to carry it; F to sip.');
  }
  function clampTo(p, s) { p.x = Math.min(s.x1 - 0.08, Math.max(s.x0 + 0.08, p.x)); p.z = Math.min(s.z1 - 0.08, Math.max(s.z0 + 0.08, p.z)); }
  return surfaces;
}
