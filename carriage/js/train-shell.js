// Carriage: a car's shell: floors, the vaulted ceiling, walls with windows and doorways, the ends and the
// gangways between cars; ceiling lights, brass plates and pictures; and the two plans most cars follow
// (corridorCar: rooms off a corridor; openCar: windows both sides).
import * as THREE from '../vendor/three.module.js';
import { makeDrops } from './weather.js';
import { SILL, WTOP } from './room.js';
import { XW, XC, CX, HW, WT, H, VR, LEN, PITCH, XK, DH, GATE, vaultY, F_FWD, F_BACK, CARS, label } from './train-measure.js';
import { M, PL, paintings } from './train-materials.js';
import { c, BOX, put, mesh, box, rbox, cyl, pb, prb, pc, place, solid, uvScale, fix, item } from './train-blocks.js';

// ---------- the shell: floor, vaulted ceiling, side walls with windows, end walls, partitions ----------
export function floor(mat, u0, u1, x0 = XC, x1 = XW, tile = mat === M.lino || mat === M.rubber ? [1.4, 1.4] : [2.6, 5.2]) {
  const g = uvScale(new THREE.PlaneGeometry(x1 - x0, u1 - u0), (x1 - x0) / tile[0], (u1 - u0) / tile[1]);
  const m = mesh(g, mat, (x0 + x1) / 2, 0, (u0 + u1) / 2); m.rotation.x = -Math.PI / 2; m.castShadow = false;
}
export function ceiling(u0, u1) {
  const half = Math.asin(HW / VR), g = new THREE.CylinderGeometry(VR, VR, u1 - u0, 40, 1, true, -half, half * 2);
  g.rotateX(-Math.PI / 2); uvScale(g, (2 * HW) / 2.6, (u1 - u0) / 5.2);
  const m = new THREE.Mesh(g, M.mCeil); m.receiveShadow = true; m.position.set(CX, H - VR * Math.cos(half), c.Z((u0 + u1) / 2)); c.g.add(m);
  for (const xx of [XW - 0.03, XC + 0.03]) rbox(0.06, 0.09, u1 - u0, 0.02, c.st.trim, xx, H - 0.04, (u0 + u1) / 2);
}
// a run of wall panels along the train (none longer than about 2.6 m: the veneer is painted per panel)
export function runZ(x, u0, u1, y0, y1, mat, th = WT) {
  if (u1 - u0 < 0.005 || y1 - y0 < 0.005) return;
  const n = Math.ceil((u1 - u0) / 2.6 - 1e-6);
  for (let i = 0; i < n; i++) {
    const a = u0 + (u1 - u0) * i / n, b = u0 + (u1 - u0) * (i + 1) / n; box(th, y1 - y0, b - a, mat, x, (y0 + y1) / 2, (a + b) / 2);
  }
}
const curtGeo = {};
export function curtainGeo(side) {
  if (curtGeo[side]) return curtGeo[side];
  const cw = 0.3, ch = 1.55, geo = new THREE.PlaneGeometry(cw, ch, 12, 14), pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i) / cw + 0.5, v = pos.getY(i) / ch + 0.5, tie = Math.exp(-Math.pow((v - 0.38) * 4, 2));
    pos.setXYZ(i, (u - 0.5) * cw * (1 - tie * 0.55) + side * tie * 0.04, pos.getY(i), Math.sin(u * Math.PI * 7) * 0.03 * (1 + tie) + 0.02);
  }
  geo.computeVertexNormals(); return (curtGeo[side] = geo);
}
let seed = 11;
// side: +1 the compartment's window side (x = XW), -1 the corridor side (x = XC)
export function windowAt(side, u0, u1, s, t, o = {}) {
  const len = u1 - u0, uc = (u0 + u1) / 2, xin = side > 0 ? XW : XC, xf = xin + side * 0.05, fr = 0.06;
  const W = { side, u0, u1, s, t, x: xin, door: !!o.door }; c.wins.push(W);
  rbox(0.16, fr, len + fr * 2, 0.015, M.mWalnutDark, xf, s - fr / 2 + 0.005, uc);
  rbox(0.16, fr, len + fr * 2, 0.015, M.mWalnutDark, xf, t + fr / 2 - 0.005, uc);
  rbox(0.16, t - s, fr, 0.015, M.mWalnutDark, xf, (s + t) / 2, u0 - fr / 2 + 0.005);
  rbox(0.16, t - s, fr, 0.015, M.mWalnutDark, xf, (s + t) / 2, u1 + fr / 2 - 0.005);
  if (!o.door) rbox(0.14, 0.03, len + 0.2, 0.01, M.mWalnutDark, xin - side * 0.04, s - 0.005, uc);
  const gx = xin + side * 0.09, geo = new THREE.PlaneGeometry(len, t - s);
  const p = new THREE.Mesh(geo, M.mGlass); p.rotation.y = -Math.PI / 2; p.position.set(gx, (s + t) / 2, c.Z(uc));
  p.renderOrder = 2; p.userData.keep = true; c.g.add(p);
  const dm = new THREE.Mesh(geo, makeDrops(len, t - s, (seed += 7.31))); dm.rotation.y = -Math.PI / 2; dm.position.set(gx + side * 0.004, (s + t) / 2, c.Z(uc));
  dm.renderOrder = 1; dm.visible = false; dm.userData.keep = true; c.g.add(dm); c.drops.push(dm);
  W.glass = p; W.drops = dm;
  if (o.curtains) {
    for (const end of [-1, 1]) {      // end -1 at the window's lower z
      const zEnd = end < 0 ? c.Z(u1) - 0.08 : c.Z(u0) + 0.08;
      const m = new THREE.Mesh(curtainGeo(side > 0 ? end : -end), M.mCurtain); m.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
      m.scale.y = (t - s + 0.73) / 1.73; m.position.set(xin - side * 0.06, t + 0.11 - 1.55 * m.scale.y / 2, zEnd);
      m.castShadow = m.receiveShadow = true; c.g.add(m);
    }
    rbox(0.12, 0.14, len + 0.6, 0.02, M.mWalnutDark, xin - side * 0.06, Math.min(t + 0.13, H - 0.1), uc);
  }
  if (o.door) {        // an outside door: a frame round the whole leaf, a grab rail
    const df = (w, h, d, x, y, u) => box(w, h, d, M.mBrass, x, y, u);
    const xd = xin - side * 0.005, ua = u0 - 0.12, ub = u1 + 0.12;
    df(0.012, 1.95, 0.02, xd, 0.98, ua); df(0.012, 1.95, 0.02, xd, 0.98, ub); df(0.012, 0.02, ub - ua, xd, 1.95, (ua + ub) / 2);
    df(0.012, 0.02, ub - ua, xd, 0.02, (ua + ub) / 2);
    box(0.012, s - 0.08, len + 0.2, c.st.trim, xd, s / 2, uc);
    const rail = cyl(0.014, 0.014, 0.6, M.mBrass, xin - side * 0.06, 1.1, ub + 0.08); rail.castShadow = false;
  }
}
// wins: [{u0, u1, s?, t?, door?, curtains?}]
export function sideWall(side, u0, u1, wins = [], o = {}) {
  const xin = side > 0 ? XW : XC, xw = xin + side * WT / 2, mat = o.wall || c.st.wall;
  const ws = wins.filter((w) => w.u1 > u0 && w.u0 < u1).sort((a, b) => a.u0 - b.u0);
  let at = u0;
  for (const w of ws) {
    const s = w.s ?? o.s ?? SILL, t = w.t ?? o.t ?? WTOP;
    runZ(xw, at, w.u0, 0, H + 0.03, mat); runZ(xw, w.u0, w.u1, 0, s, mat); runZ(xw, w.u0, w.u1, t, H + 0.03, mat);
    windowAt(side, w.u0, w.u1, s, t, { curtains: w.curtains ?? o.curtains, door: w.door });
    at = w.u1;
  }
  runZ(xw, at, u1, 0, H + 0.03, mat);
  box(0.025, 0.08, u1 - u0, c.st.trim, xin - side * 0.012, 0.04, (u0 + u1) / 2);       // skirting
  solid(xin, u0, xin + side * 0.15, u1);
}
// a wall along the train inside it (the corridor wall): doorways [{u0, u1}]
export function longWall(x, u0, u1, doors = [], mat = c.st.wall, top = vaultY(x) + 0.01) {
  const ds = doors.filter((d) => d.u1 > u0 && d.u0 < u1).sort((a, b) => a.u0 - b.u0);
  ds.forEach((d, i) => {
    const w = d.u1 - d.u0, after = (i + 1 < ds.length ? ds[i + 1].u0 : u1) - d.u1, before = d.u0 - (i > 0 ? ds[i - 1].u1 : u0);
    const dir = after >= w + 0.04 ? 1 : before >= w + 0.04 ? -1 : 0;
    if (!d.noLeaf) c.doorways.push({ axis: 'z', at: x, d0: d.u0, d1: d.u1, dir, name: d.name, lock: d.lock });
  });
  let at = u0;
  for (const d of ds) {
    runZ(x, at, d.u0, 0, top, mat); runZ(x, d.u0, d.u1, DH, top, mat);
    for (const s of [-1, 1]) {          // door frames on both faces
      const xf = x + s * 0.05;
      box(0.03, DH + 0.05, 0.05, c.st.trim, xf, (DH + 0.05) / 2, d.u0 - 0.02); box(0.03, DH + 0.05, 0.05, c.st.trim, xf, (DH + 0.05) / 2, d.u1 + 0.02);
      box(0.03, 0.06, d.u1 - d.u0 + 0.1, c.st.trim, xf, DH + 0.03, (d.u0 + d.u1) / 2);
    }
    if (at < d.u0) solid(x - WT / 2, at, x + WT / 2, d.u0);
    at = d.u1;
  }
  runZ(x, at, u1, 0, top, mat); if (at < u1) solid(x - WT / 2, at, x + WT / 2, u1);
  for (const s of [-1, 1]) { box(0.02, 0.08, u1 - u0, c.st.trim, x + s * 0.05, 0.04, (u0 + u1) / 2); }
  // (the skirting runs on through the doorways: it's a sill there, 8 cm high)
}
// a wall across the train at u, from xa to xb, its top following the vault; door: [x0, x1] or null; win: a window in it
export function crossWall(u, xa, xb, door = null, mat = c.st.wall, win = null) {
  const s = new THREE.Shape(); s.moveTo(xa, 0);
  if (door) { s.lineTo(door[0], 0); s.lineTo(door[0], door[2] || DH); s.lineTo(door[1], door[2] || DH); s.lineTo(door[1], 0); }
  s.lineTo(xb, 0);
  for (let i = 0; i <= 16; i++) { const x = xb + (xa - xb) * i / 16; s.lineTo(x, vaultY(x) + 0.01); }
  if (win) {
    const hp = new THREE.Path(); hp.moveTo(win[0], win[2]); hp.lineTo(win[1], win[2]); hp.lineTo(win[1], win[3]);
    hp.lineTo(win[0], win[3]); hp.lineTo(win[0], win[2]); s.holes.push(hp);
  }
  const g = new THREE.ExtrudeGeometry(s, { depth: WT, bevelEnabled: false, curveSegments: 1 }); g.translate(0, 0, -WT / 2);
  mesh(g, mat, 0, 0, u);
  for (const f of [-1, 1]) {
    const uf = u + f * 0.05;
    if (door) {
      box(0.05, (door[2] || DH) + 0.05, 0.03, c.st.trim, door[0] - 0.02, ((door[2] || DH) + 0.05) / 2, uf);
      box(0.05, (door[2] || DH) + 0.05, 0.03, c.st.trim, door[1] + 0.02, ((door[2] || DH) + 0.05) / 2, uf);
      box(door[1] - door[0] + 0.1, 0.06, 0.03, c.st.trim, (door[0] + door[1]) / 2, (door[2] || DH) + 0.03, uf);
      if (door[0] > xa) box(door[0] - xa, 0.08, 0.02, c.st.trim, (xa + door[0]) / 2, 0.04, u + f * 0.045);
      if (door[1] < xb) box(xb - door[1], 0.08, 0.02, c.st.trim, (door[1] + xb) / 2, 0.04, u + f * 0.045);
    } else box(xb - xa, 0.08, 0.02, c.st.trim, (xa + xb) / 2, 0.04, u + f * 0.045);
  }
  if (door) { if (door[0] > xa) solid(xa, u - WT / 2, door[0], u + WT / 2); if (door[1] < xb) solid(door[1], u - WT / 2, xb, u + WT / 2); }
  else solid(xa, u - WT / 2, xb, u + WT / 2);
  if (door && door.leaf) {
    const w = door[1] - door[0];
    c.doorways.push({ axis: 'x', at: u, d0: door[0], d1: door[1], dir: door[0] - xa >= w + 0.04 ? -1 : xb - door[1] >= w + 0.04 ? 1 : 0, name: door.name });
  }
}
// the gangway doors at each end of a car: they slide aside as you come up to them
export function endWall(u, kind) {
  const f = u < 1 ? 1 : -1;                         // which way is into the car (+u at the front end)
  const uw = u - f * WT / 2;
  if (kind === 'blank') {                            // the front of car 2: the locomotive's behind it
    crossWall(uw, XC - WT, XW + WT, null, M.paint);
    const d = new THREE.Group(); prb(d, 0.82, 1.98, 0.04, 0.01, M.steel, 0, 0.99, 0); pb(d, 0.7, 0.012, 0.01, M.machine, 0, 1.0, 0.025);
    pc(d, 0.012, 0.012, 0.3, M.steel, 0.3, 1.05, 0.05);
    const xd = (XC + XK) / 2;           // at the end of the walkway
    place(d, xd, u + f * 0.025, f > 0 ? F_BACK : F_FWD); item('locoDoor', xd, u + f * 0.06, { y: 1.0, box: [0.85, 1.95, 0.08] });
    const pl = plate('LOCOMOTIVE · NO ENTRY', true); pl.position.set(xd, 1.62, c.Z(u + f * 0.05)); pl.rotation.y = f > 0 ? Math.PI : 0;
    return;
  }
  if (kind === 'window') {                           // the back of the last car: a big window onto the line
    const w = [CX - 1.1, CX + 1.1, 0.78, 1.95];
    crossWall(uw, XC - WT, XW + WT, null, c.st.wall, w);
    const fr = 0.06, uf = u + f * 0.02;
    for (const [ww, hh, x, y] of [[w[1] - w[0] + fr * 2, fr, CX, w[2] - fr / 2], [w[1] - w[0] + fr * 2, fr, CX, w[3] + fr / 2],
      [fr, w[3] - w[2], w[0] - fr / 2, (w[2] + w[3]) / 2],
        [fr, w[3] - w[2], w[1] + fr / 2, (w[2] + w[3]) / 2]]) rbox(ww, hh, 0.16, 0.015, M.mWalnutDark, x, y, uf - f * 0.04);
    rbox(w[1] - w[0] + 0.2, 0.03, 0.16, 0.01, M.mWalnutDark, CX, w[2] - 0.005, u + f * 0.06);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w[1] - w[0], w[3] - w[2]), M.mGlass);
    p.position.set(CX, (w[2] + w[3]) / 2, c.Z(u - f * 0.03)); p.renderOrder = 2; p.userData.keep = true; c.g.add(p);
    return;
  }
  const dw = GATE, d0 = CX - dw / 2, d1 = CX + dw / 2;
  crossWall(uw, XC - WT, XW + WT, [d0, d1], c.st.wall);
  // the sliding leaf, on the car's side of the wall
  const leaf = new THREE.Group(); leaf.userData.keep = true;
  prb(leaf, dw + 0.04, DH + 0.02, 0.04, 0.008, M.mWalnut, 0, (DH + 0.02) / 2, 0);
  const fz = new THREE.Mesh(BOX(0.8, 0.9, 0.012), M.frost); fz.position.set(0, 1.35, 0); leaf.add(fz);
  for (const [w, h, x, y] of [[0.84, 0.025, 0, 1.81], [0.84, 0.025, 0, 0.89], [0.025, 0.94, -0.41, 1.35],
    [0.025, 0.94, 0.41, 1.35]]) { pb(leaf, w, h, 0.05, M.mBrass, x, y, 0); }
  pb(leaf, dw - 0.06, 0.18, 0.046, M.mBrass, 0, 0.12, 0);             // kick plate
  pb(leaf, 0.04, 0.3, 0.06, M.mBrass, -dw / 2 + 0.08, 1.05, 0);       // pull
  const zLeaf = c.Z(u + f * 0.03);
  leaf.position.set(CX, 0, zLeaf); c.g.add(leaf);
  c.doors.push({ leaf, x: CX, z: zLeaf, k: 0, box: [d0, Math.min(zLeaf, c.Z(u)) - 0.03, d1, Math.max(zLeaf, c.Z(u)) + 0.03] });
}
export function gangway() {             // the covered way from this car's back to the next car's front
  const u0 = LEN + WT, u1 = PITCH - WT, uc = (u0 + u1) / 2, L = u1 - u0;
  const g = GATE / 2 + 0.03;                                                 // half its inside width
  box(g * 2 + 0.1, 0.04, L + 0.02, M.steel, CX, -0.02, uc);
  box(g * 2 + 0.12, 0.04, L + 0.02, M.bellows, CX, 2.1, uc);
  for (const s of [-1, 1]) {
    box(0.04, 2.12, L + 0.02, M.bellows, CX + s * (g + 0.04), 1.06, uc);
    for (let i = 0; i < 5; i++) box(0.03, 2.08, 0.04, M.rubber, CX + s * (g + 0.01), 1.05, u0 + 0.08 + i * (L - 0.16) / 4);
    solid(CX + s * g, u0 - 0.1, CX + s * (g + 0.14), u1 + 0.1);
  }
  for (let i = 0; i < 5; i++) box(g * 2 + 0.02, 0.03, 0.04, M.rubber, CX, 2.07, u0 + 0.08 + i * (L - 0.16) / 4);
  const lamp = box(0.3, 0.02, 0.12, M.dome, CX, 2.075, uc); lamp.castShadow = false;
  fix(CX, 1.95, uc, 0.5);
}
export function dome(x, u, k = 1) {
  const y = vaultY(x) - 0.01;
  const d = mesh(new THREE.SphereGeometry(0.14, 24, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M.dome, x, y, u); d.scale.y = 0.42; d.castShadow = false;
  const r = mesh(new THREE.TorusGeometry(0.14, 0.007, 6, 32), M.mBrass, x, y, u); r.rotation.x = Math.PI / 2; r.castShadow = false;
  fix(x, y - 0.14, u, k);
}
export function plate(text, wide) {
  const r = PL.cell(text, wide), g = new THREE.PlaneGeometry(wide ? 0.44 : 0.2, 0.055);
  const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, r.u0 + (r.u1 - r.u0) * uv.getX(i), r.v0 + (r.v1 - r.v0) * uv.getY(i));
  const m = new THREE.Mesh(g, M.plate); m.castShadow = false; m.receiveShadow = true; c.g.add(m); return m;
}
// a plate on a wall along the train (x = the wall's face, facing +x or -x)
export function plateZ(text, x, y, u, facing, wide) {
  const m = plate(text, wide); m.position.set(x, y, c.Z(u)); m.rotation.y = facing > 0 ? Math.PI / 2 : -Math.PI / 2; return m;
}
// a plate on a wall across the train (facing +u, towards the back, or -u)
export function plateX(text, x, y, u, facing, wide) {
  const m = plate(text, wide); m.position.set(x, y, c.Z(u)); m.rotation.y = facing > 0 ? Math.PI : 0; return m;
}
export function picture(x, y, u, face, w = 0.5, h = 0.38) {
  const p = new THREE.Group();
  put(p, new THREE.PlaneGeometry(w, h), paintings[(seed | 0) % 2], 0, 0, 0.012);
  for (const [fw, fh, fx, fy] of [[w + 0.08, 0.05, 0, h / 2 + 0.02], [w + 0.08, 0.05, 0, -h / 2 - 0.02],
    [0.05, h + 0.08, -w / 2 - 0.02, 0], [0.05, h + 0.08, w / 2 + 0.02, 0]]) prb(p, fw, fh, 0.04, 0.01, M.mBrass, fx, fy, 0.02);
  seed += 1; place(p, x, u, face, y);
}

// ---------- whole cars ----------
export const vestWins = () => [{ u0: 0.35, u1: 1.15, s: 0.98, t: 1.85, door: true }, { u0: LEN - 1.15, u1: LEN - 0.35, s: 0.98, t: 1.85, door: true }];
// the common shell: floors, ceiling, the two ends, and vestibules with their outside doors
export function shell(o) {
  const vf = o.vestF !== false;
  const uA = vf ? 1.5 : 0, uB = o.vestRU ?? LEN - 1.5;
  if (vf) floor(M.lino, 0, uA);
  floor(M.lino, uB, LEN);
  ceiling(0, LEN);
  endWall(0, o.front || 'door');
  endWall(LEN, o.rear || 'door');
  if (o.rear !== 'window') gangway();
  // vestibule partitions: door ranges in x
  if (vf) crossWall(uA - WT / 2, XC, XW, o.vdF || [XC + 0.06, XK - 0.06]);
  crossWall(uB + WT / 2, XC, XW, o.vdR || [XC + 0.06, XK - 0.06]);
  // the car's name, facing each vestibule
  const name = `CAR ${label(c.k)} · ${CARS[c.k].toUpperCase()}`;
  if (vf) plateX(name, (o.vdF || [XC + 0.06, XK - 0.06])[1] < XW - 0.8 ? 0.6 : -1.9, 1.62, uA - WT / 2 - 0.045, -1, true);
  plateX(name, (o.vdR || [XC + 0.06, XK - 0.06])[1] < XW - 0.8 ? 0.6 : -1.9, 1.62, uB + WT / 2 + 0.045, 1, true);
  if (vf) { dome(CX, 0.75, 0.6); }
  dome(CX, LEN - 0.75, 0.6);
  return { uA, uB };
}
// a car with a corridor on the -x side: rooms [{u0, u1, door: [u0, u1] | null, win: [[u0, u1]...], fill(room)}]
export function corridorCar(o, rooms) {
  const { uA, uB } = shell(o);
  floor(c.st.corr, uA, uB, XC, XK);
  // the window side: the vestibules' outside doors, then each room's windows
  const W = [...vestWins().filter((w) => o.vestF !== false || w.u0 > 10)];
  const Cw = [...vestWins().filter((w) => o.vestF !== false || w.u0 > 10)];
  for (const r of rooms) for (const [a, b] of r.win || []) W.push({ u0: a, u1: b, curtains: r.curtains !== false });
  for (const [a, b] of o.corrWin || []) Cw.push({ u0: a, u1: b });
  if (!o.skipW) sideWall(1, 0, LEN, W); else { sideWall(1, 0, o.skipW[0], W); sideWall(1, o.skipW[1], LEN, W); }
  sideWall(-1, 0, LEN, Cw);
  const doors = rooms.filter((r) => r.door).map((r) => ({ u0: r.door[0], u1: r.door[1], noLeaf: r.noLeaf }));
  if (!o.skipK) longWall(XK, uA, uB, doors);
  else { longWall(XK, uA, o.skipK[0], doors); longWall(XK, o.skipK[1], uB, doors); runZ(XK, o.skipK[0], o.skipK[1], H, vaultY(XK) + 0.01, c.st.wall); }
  for (let u = uA + 1.25; u < uB - 0.5; u += 2.5) dome((XC + XK) / 2, u, 0.7);
  for (let i = 0; i < rooms.length; i++) {
    const r = rooms[i];
    if (!r.noFloor) floor(r.floor || c.st.floor, r.u0, r.u1, XK, XW);
    if (i > 0 && !r.noWall) crossWall(r.u0, XK + WT / 2, XW, r.through || null);
    if (r.door && r.name) plateZ(r.name, XK - WT / 2 - 0.005, 1.6, r.plateU ?? r.door[0] - 0.22, -1);
    if (r.fill) r.fill(r);
    if (!r.noDome) dome((XK + XW) / 2, (r.u0 + r.u1) / 2, r.light ?? 1);
  }
  return { uA, uB };
}
// an open car (no corridor): windows both sides
export function openCar(o, winW, winC) {
  const { uA, uB } = shell(o);
  floor(c.st.floor, uA, uB);
  sideWall(1, 0, LEN, [...vestWins(), ...winW.map(([a, b, s, t]) => ({ u0: a, u1: b, s, t, curtains: true }))], { curtains: true });
  sideWall(-1, 0, LEN, [...vestWins(), ...winC.map(([a, b, s, t]) => ({ u0: a, u1: b, s, t, curtains: true }))], { curtains: true });
  return { uA, uB };
}
export const evenWins = (u0, u1, n, w) => Array.from({ length: n }, (_, i) => { const uc = u0 + (u1 - u0) * (i + 0.5) / n; return [uc - w / 2, uc + w / 2]; });
