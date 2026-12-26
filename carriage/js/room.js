// Carriage: the compartment itself. Metres; floor y=0; x across the train (window wall at +x,
// corridor wall at -x), z along it. Everything is built from primitives and painted textures.
import * as THREE from '../vendor/three.module.js';
import { makeDrops } from './weather.js';
import * as T from './tex.js';
import { roundedBox, soft } from './util.js';
import { mergeStill } from './merge.js';

export const ROOM = { x0: -1.3, x1: 1.3, z0: -2.6, z1: 2.6, h: 2.15 };
export const WINDOWS = [{ z0: -0.75, z1: 0.75 }, { z0: 1.45, z1: 2.35 }];
export const SILL = 0.82, WTOP = 1.82;

export function buildRoom(scene, status) {
  const g = new THREE.Group(); g.name = 'compartment'; scene.add(g);
  const act = [];          // things you can use: { obj, label(), use(), reach }
  const solid = [];        // footprints you can't walk through: [x0, z0, x1, z1]
  const seats = [];

  // ---- materials ----
  status('painting the walnut');
  const wal = T.maps(T.walnut(1024, 1024), [1, 1]);
  const mWalnut = new THREE.MeshPhysicalMaterial({ ...wal, clearcoat: 0.6, clearcoatRoughness: 0.18, normalScale: new THREE.Vector2(0.4, 0.4) });
  const wal2 = T.maps(T.walnut(512, 512, [0.22, 0.11, 0.055]), [1, 1]);
  const mWalnutDark = new THREE.MeshPhysicalMaterial({ ...wal2, clearcoat: 0.7, clearcoatRoughness: 0.12, normalScale: new THREE.Vector2(0.3, 0.3) });
  status('stitching the leather');
  const lea = T.maps(T.leather(1024, 1024), [1, 1]);
  const mTuft = new THREE.MeshPhysicalMaterial({ ...lea, normalScale: new THREE.Vector2(1.2, 1.2), sheen: 0.4, sheenRoughness: 0.5,
    sheenColor: new THREE.Color(0.5, 0.3, 0.25), clearcoat: 0.25, clearcoatRoughness: 0.5 });
  const hid = T.maps(T.hide(512, 512), [2, 2]);
  const mHide = new THREE.MeshPhysicalMaterial({ ...hid, sheen: 0.4, sheenRoughness: 0.5,
    sheenColor: new THREE.Color(0.5, 0.3, 0.25), clearcoat: 0.3, clearcoatRoughness: 0.45 });
  status('weaving the carpet');
  const car = T.maps(T.carpet(1024, 1024), [2.2, 4.4]);
  const mCarpet = new THREE.MeshStandardMaterial({ ...car, normalScale: new THREE.Vector2(0.8, 0.8) });
  const fab = T.maps(T.fabric(512, 512), [2, 2]);
  const mCurtain = new THREE.MeshStandardMaterial({ ...fab, side: THREE.DoubleSide });
  const fabBlind = T.maps(T.fabric(256, 256, [0.62, 0.55, 0.42]), [3, 3]);
  const mBlind = new THREE.MeshStandardMaterial({ ...fabBlind, side: THREE.DoubleSide });
  status('setting the tiles');
  const til = T.maps(T.tile(1024, 1024), [1, 1]);
  const mTile = new THREE.MeshPhysicalMaterial({ ...til, clearcoat: 1, clearcoatRoughness: 0.08 });
  const mar = T.maps(T.marble(1024, 1024), [1, 1]);
  const mMarble = new THREE.MeshPhysicalMaterial({ ...mar, clearcoat: 1, clearcoatRoughness: 0.05 });
  const pla = T.maps(T.plaster(512, 512), [2, 4]);
  const mCeil = new THREE.MeshStandardMaterial({ ...pla, side: THREE.BackSide });
  const mBrass = new THREE.MeshStandardMaterial({ color: 0xd9a45b, metalness: 1, roughness: 0.28 });
  const mChrome = new THREE.MeshStandardMaterial({ color: 0xf2f4f6, metalness: 1, roughness: 0.07 });
  const mLinen = new THREE.MeshStandardMaterial({ color: 0xf1ece0, roughness: 0.9 });
  const mPorcelain = new THREE.MeshPhysicalMaterial({ color: 0xf8f6f1, roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.05 });
  // window glass: no colour of its own, only what it reflects, added on top of the view
  const grimeTex = new THREE.CanvasTexture(T.grime()); grimeTex.colorSpace = THREE.SRGBColorSpace; grimeTex.anisotropy = 8;
  // glass: a faint reflection of the room, plus dust that catches the daylight (main.js sets how bright)
  const mGlass = new THREE.MeshPhysicalMaterial({ color: 0x000000, metalness: 0, roughness: 0.03, transparent: true,
    blending: THREE.AdditiveBlending, envMapIntensity: 0.12, depthWrite: false, side: THREE.DoubleSide, emissiveMap: grimeTex,
    emissive: 0x000000 });
  mGlass.userData.isWindow = true;
  const mShowerGlass = new THREE.MeshPhysicalMaterial({ color: 0xeef4f2, roughness: 0.05, transparent: true, opacity: 0.14,
    envMapIntensity: 1.4, depthWrite: false, side: THREE.DoubleSide });
  const mBlack = new THREE.MeshStandardMaterial({ color: 0x0c0c0d, roughness: 0.6 });

  const add = (geo, mat, x, y, z, parent = g) => {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m;
  };
  const box = (w, h, d, mat, x, y, z, parent) => add(new THREE.BoxGeometry(w, h, d), mat, x, y, z, parent);
  // (a very fine edge needs fewer steps to look round)
  const rbox = (w, h, d, r, mat, x, y, z, parent) => add(roundedBox(w, h, d, r, r <= 0.012 ? 2 : 4), mat, x, y, z, parent);
  const { x0, x1, z0, z1, h } = ROOM;

  // ---- floor, ceiling, walls ----
  const floor = add(new THREE.PlaneGeometry(x1 - x0, z1 - z0), mCarpet, 0, 0, 0); floor.rotation.x = -Math.PI / 2;
  // a shallow barrel-vaulted ceiling
  const R = 3.505, half = Math.asin(1.3 / R);
  const ceilGeo = new THREE.CylinderGeometry(R, R, z1 - z0, 48, 1, true, -half, half * 2);
  ceilGeo.rotateX(-Math.PI / 2);                     // axis along z, the arc's middle straight up
  const ceil = new THREE.Mesh(ceilGeo, mCeil);
  ceil.position.set(0, h - R * Math.cos(half), 0); ceil.receiveShadow = true; g.add(ceil);
  // end walls of the vault (the lunettes)
  for (const zz of [z0, z1]) {
    const s = new THREE.Shape(); s.moveTo(-1.3, 0);
    for (let i = 0; i <= 24; i++) { const a = -half + (2 * half * i) / 24; s.lineTo(Math.sin(a) * R, Math.cos(a) * R - R * Math.cos(half)); }
    s.lineTo(1.3, 0);
    const m = new THREE.Mesh(new THREE.ShapeGeometry(s), mWalnutDark); m.receiveShadow = true;
    m.position.set(0, h, zz); g.add(m);
    if (zz > 0) m.rotation.y = Math.PI;   // a flat shape shows only one face: turn the far one to face into the room
  }
  // cornice: a brass-edged walnut moulding at the top of the walls
  for (const xx of [x0 + 0.03, x1 - 0.03]) {
    rbox(0.06, 0.09, z1 - z0, 0.02, mWalnutDark, xx, h - 0.04, 0); box(0.012, 0.012, z1 - z0, mBrass, xx + (xx < 0 ? 0.03 : -0.03), h - 0.1, 0);
  }
  for (const zz of [z0 + 0.03, z1 - 0.03]) rbox(x1 - x0, 0.09, 0.06, 0.02, mWalnutDark, 0, h - 0.04, zz);

  // walls are panelled: a walnut skin plus raised frames
  const T_ = 0.08;
  const wall = (w, hh, d, x, y, z) => box(w, hh, d, mWalnut, x, y, z);
  // window wall (+x) with two openings
  const wx = x1 + T_ / 2;
  wall(T_, SILL, z1 - z0, wx, SILL / 2, 0);
  wall(T_, h - WTOP, z1 - z0, wx, (h + WTOP) / 2, 0);
  const piers = [[z0, WINDOWS[0].z0], [WINDOWS[0].z1, WINDOWS[1].z0], [WINDOWS[1].z1, z1]];
  for (const [a, b] of piers) wall(T_, WTOP - SILL, b - a, wx, (SILL + WTOP) / 2, (a + b) / 2);
  // corridor wall (-x) with the door
  const DZ0 = 1.25, DZ1 = 2.05, DH = 2.0, RD0 = -0.2, RD1 = 0.55;
  const cx = x0 - T_ / 2;
  wall(T_, h, DZ0 - z0, cx, h / 2, (z0 + DZ0) / 2);
  wall(T_, h, z1 - DZ1, cx, h / 2, (DZ1 + z1) / 2);
  wall(T_, h - DH, DZ1 - DZ0, cx, (h + DH) / 2, (DZ0 + DZ1) / 2);
  // end walls
  // the back wall has a doorway through to the rest of the suite (ensuite and bedroom)
  wall(RD0 - x0 + T_, h, T_, (x0 - T_ + RD0) / 2, h / 2, z0 - T_ / 2);
  wall(x1 + T_ - RD1, h, T_, (RD1 + x1 + T_) / 2, h / 2, z0 - T_ / 2);
  wall(RD1 - RD0, h - DH, T_, (RD0 + RD1) / 2, (h + DH) / 2, z0 - T_ / 2);
  wall(x1 - x0 + 2 * T_, h, T_, 0, h / 2, z1 + T_ / 2);
  for (const xx of [RD0 - 0.025, RD1 + 0.025]) box(0.05, DH + 0.06, 0.1, mWalnutDark, xx, DH / 2, z0 - 0.02);
  box(RD1 - RD0 + 0.1, 0.06, 0.1, mWalnutDark, (RD0 + RD1) / 2, DH + 0.03, z0 - 0.02);
  // the walls, so you can't walk through them
  solid.push([x1, z0 - 0.1, x1 + 0.1, z1 + 0.1], [cx - 0.04, z0 - 0.08, cx + 0.04, DZ0], [cx - 0.04, DZ1, cx + 0.04, z1 + 0.08],
    [x0 - 0.08, z1, x1 + 0.08, z1 + 0.08], [x0 - 0.08, z0 - 0.08, RD0, z0], [RD1, z0 - 0.08, x1 + 0.08, z0]);

  // raised panel frames on the walls (dado rail, skirting, vertical stiles)
  const frameH = (len, y, x, z, alongZ) => alongZ ? rbox(0.025, 0.05, len, 0.008, mWalnutDark, x, y, z) : rbox(len, 0.05, 0.025, 0.008, mWalnutDark, x, y, z);
  frameH(z1 - z0, 0.06, x1 - 0.012, 0, true); frameH(z1 - z0, 0.06, x0 + 0.012, 0, true);
  frameH(RD0 - x0, 0.06, (x0 + RD0) / 2, z0 + 0.012, false); frameH(x1 - RD1, 0.06, (RD1 + x1) / 2, z0 + 0.012, false);
  frameH(x1 - x0, 0.06, 0, z1 - 0.012, false);
  frameH(DZ0 - z0, 0.9, x0 + 0.012, (z0 + DZ0) / 2, true); frameH(z1 - DZ1, 0.9, x0 + 0.012, (DZ1 + z1) / 2, true);
  frameH(x1 - x0, 0.9, 0, z1 - 0.012, false);
  for (const [a, b] of piers) for (const zz of [a + 0.04, b - 0.04]) rbox(0.03, WTOP - SILL + 0.1, 0.04, 0.01, mWalnutDark, x1 - 0.015, (SILL + WTOP) / 2, zz);

  // ---- windows: frame, double glass, sill, curtains, roller blinds ----
  const blinds = [], winDrops = [];
  for (const wdw of WINDOWS) {
    const len = wdw.z1 - wdw.z0, zc = (wdw.z0 + wdw.z1) / 2;
    // thick rounded frame (the carriage body is deep here)
    const fr = 0.06;
    rbox(0.16, fr, len + fr * 2, 0.015, mWalnutDark, x1 + 0.05, SILL - fr / 2 + 0.005, zc);
    rbox(0.16, fr, len + fr * 2, 0.015, mWalnutDark, x1 + 0.05, WTOP + fr / 2 - 0.005, zc);
    rbox(0.16, WTOP - SILL, fr, 0.015, mWalnutDark, x1 + 0.05, (SILL + WTOP) / 2, wdw.z0 - fr / 2 + 0.005);
    rbox(0.16, WTOP - SILL, fr, 0.015, mWalnutDark, x1 + 0.05, (SILL + WTOP) / 2, wdw.z1 + fr / 2 - 0.005);
    // the sill ledge
    rbox(0.14, 0.03, len + 0.2, 0.01, mWalnutDark, x1 - 0.04, SILL - 0.005, zc);
    // two panes, with the rubber seal
    for (const gx of [x1 + 0.09]) {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(len, WTOP - SILL), mGlass);
      p.rotation.y = -Math.PI / 2; p.position.set(gx, (SILL + WTOP) / 2, zc); p.renderOrder = 2; g.add(p);
      // rain and frost on the outside of the glass (drawn under the glass's own reflection)
      const dm = new THREE.Mesh(p.geometry, makeDrops(len, WTOP - SILL, winDrops.length * 7.31 + 1.0));
      dm.rotation.y = -Math.PI / 2; dm.position.set(gx + 0.004, (SILL + WTOP) / 2, zc); dm.renderOrder = 1; dm.visible = false; g.add(dm); winDrops.push(dm);
    }
    // curtains, gathered and tied back at either side
    for (const side of [-1, 1]) {
      const cw = 0.3, ch = 1.55, geo = new THREE.PlaneGeometry(cw, ch, 28, 30), pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const u = pos.getX(i) / cw + 0.5, v = pos.getY(i) / ch + 0.5;
        const tie = Math.exp(-Math.pow((v - 0.38) * 4, 2));          // cinched at the tie-back
        const wdt = 1 - tie * 0.55;
        const fold = Math.sin(u * Math.PI * 7) * 0.03 * (1 + tie);
        pos.setXYZ(i, (u - 0.5) * cw * wdt + (side < 0 ? -1 : 1) * tie * 0.04, pos.getY(i), fold + 0.02);
      }
      geo.computeVertexNormals();
      const c = new THREE.Mesh(geo, mCurtain);
      c.rotation.y = -Math.PI / 2;
      c.position.set(x1 - 0.06, WTOP + 0.06 - ch / 2 + 0.05, side < 0 ? wdw.z0 - 0.08 : wdw.z1 + 0.08);
      c.castShadow = c.receiveShadow = true; g.add(c);
      // brass tie-back hook
      add(new THREE.SphereGeometry(0.018, 12, 8), mBrass, x1 - 0.02, WTOP + 0.06 - ch * 0.62 + 0.05, c.position.z + side * 0.06);
    }
    // pelmet and curtain rail
    rbox(0.12, 0.14, len + 0.6, 0.02, mWalnutDark, x1 - 0.06, WTOP + 0.13, zc);
    // roller blind (lowered from the top); drawn up by default
    const bl = new THREE.Mesh(new THREE.PlaneGeometry(len - 0.02, 1), mBlind);
    bl.rotation.y = -Math.PI / 2; bl.position.set(x1 + 0.02, WTOP, zc); bl.castShadow = true; bl.receiveShadow = true;
    bl.geometry.translate(0, -0.5, 0); bl.scale.y = 0.001; g.add(bl);
    const pull = add(new THREE.CylinderGeometry(0.008, 0.008, len - 0.04, 8), mBrass, x1 + 0.02, WTOP, zc); pull.rotation.x = Math.PI / 2;
    const blind = { mesh: bl, pull, down: false, k: 0, zc, len };
    blinds.push(blind);
    act.push({ obj: pull, extra: [bl], reach: 2.2, sound: 'blind', label: () => blind.down ? 'raise the blind' : 'lower the blind', use: () => {
      blind.down = !blind.down;
    } });
  }

  // ---- the door to the corridor: it slides back into the wall ----
  const door = new THREE.Group(); door.position.set(cx, DH / 2, (DZ0 + DZ1) / 2); g.add(door);
  rbox(0.05, DH, DZ1 - DZ0, 0.01, mWalnut, 0, 0, 0, door);
  const frost = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.7), new THREE.MeshStandardMaterial({ color: 0xe8e4da,
    emissive: 0xfff0d0, emissiveIntensity: 0.6, roughness: 0.3, transparent: true, opacity: 0.9 }));
  frost.rotation.y = Math.PI / 2; frost.position.set(0.027, 0.35, 0); door.add(frost);
  const doorTrim = [];
  for (const [w, hh, y, z] of [[0.5, 0.03, 0.72, 0], [0.5, 0.03, -0.02, 0], [0.03, 0.78, 0.35, -0.235],
    [0.03, 0.78, 0.35, 0.235]]) doorTrim.push(rbox(0.02, hh, w === 0.03
    ? 0.03 : w, 0.006, mBrass, 0.03, y, z, door));
  const handle = add(new THREE.CylinderGeometry(0.012, 0.012, 0.14, 12), mBrass, 0.07, -0.05, 0.3, door); handle.rotation.z = Math.PI / 2;
  const knob = add(new THREE.SphereGeometry(0.02, 12, 10), mBrass, 0.14, -0.05, 0.3, door);
  // a brass pull on the corridor side, the corridor side's own frosted pane and door frame
  const pullOut = rbox(0.02, 0.22, 0.05, 0.008, mBrass, -0.035, 0.0, 0.3, door);
  const frostOut = new THREE.Mesh(frost.geometry, frost.material); frostOut.rotation.y = -Math.PI / 2;
  frostOut.position.set(-0.027, 0.35, 0); door.add(frostOut);
  for (const zz of [DZ0 - 0.03, DZ1 + 0.03]) box(0.04, DH + 0.06, 0.06, mWalnutDark, cx - 0.06, DH / 2, zz);
  box(0.04, 0.06, DZ1 - DZ0 + 0.12, mWalnutDark, cx - 0.06, DH + 0.03, (DZ0 + DZ1) / 2);
  box(0.1, DH + 0.06, 0.05, mWalnutDark, x0 + 0.02, DH / 2, DZ0 - 0.025); box(0.1, DH + 0.06, 0.05, mWalnutDark, x0 + 0.02, DH / 2, DZ1 + 0.025);
  box(0.1, 0.06, DZ1 - DZ0 + 0.1, mWalnutDark, x0 + 0.02, DH + 0.03, (DZ0 + DZ1) / 2);
  const doorState = { open: false, k: 0, box: [cx - 0.04, DZ0, cx + 0.04, DZ1] };
  act.push({ obj: door, reach: 1.8, label: () => doorState.open ? 'close the door' : 'open the door',
    use: () => { doorState.open = !doorState.open; return 'door'; } });
  // a light switch beside the door
  const sw = new THREE.Group(); sw.position.set(x0 + 0.02, 1.25, DZ0 - 0.2); g.add(sw);
  rbox(0.015, 0.11, 0.08, 0.005, mBrass, 0, 0, 0, sw);
  const toggle = rbox(0.03, 0.035, 0.012, 0.004, mPorcelain, 0.02, 0, 0, sw);

  // ---- armchairs at the window table ----
  function armchair(x, z, face) {
    const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = face; g.add(c);
    rbox(0.66, 0.12, 0.66, 0.02, mWalnutDark, 0, 0.06, 0, c);                       // plinth
    rbox(0.66, 0.24, 0.64, 0.05, mHide, 0, 0.24, -0.01, c);                          // seat base
    rbox(0.5, 0.13, 0.56, 0.06, mTuft, 0, 0.41, 0.03, c);                             // cushion
    const back = rbox(0.6, 0.72, 0.16, 0.07, mTuft, 0, 0.72, -0.27, c); back.rotation.x = -0.12;
    for (const s of [-1, 1]) {
      rbox(0.1, 0.36, 0.64, 0.05, mHide, s * 0.29, 0.48, -0.01, c);                  // arms
      rbox(0.12, 0.04, 0.22, 0.015, mWalnutDark, s * 0.29, 0.67, 0.18, c);           // wooden arm caps
    }
    const cloth = rbox(0.3, 0.2, 0.012, 0.004, mLinen, 0, 1.0, -0.34, c); cloth.rotation.x = -0.12;   // antimacassar
    for (const s of [-1, 1]) for (const t of [-1, 1]) add(new THREE.SphereGeometry(0.02, 10, 8), mBrass, s * 0.3, 0.01, t * 0.3, c);
    return c;
  }
  const CHX = 0.74;
  armchair(CHX, -0.98, 0);
  armchair(CHX, 0.98, Math.PI);
  solid.push([CHX - 0.34, -1.32, CHX + 0.34, -0.64], [CHX - 0.34, 0.64, CHX + 0.34, 1.32]);
  seats.push({ name: 'armchair', eye: new THREE.Vector3(CHX - 0.02, 1.13, -1.02), yaw: Math.PI, pitch: -0.12, near: new THREE.Vector3(CHX, 0.5, -0.98) });
  seats.push({ name: 'armchair', eye: new THREE.Vector3(CHX - 0.02, 1.13, 1.02), yaw: 0, pitch: -0.12, near: new THREE.Vector3(CHX, 0.5, 0.98) });

  // ---- the table, fixed to the window wall ----
  const TX0 = 0.72, TX1 = x1 - 0.02, TY = 0.72, TZ = 0.42;
  rbox(TX1 - TX0, 0.035, TZ * 2, 0.012, mWalnut, (TX0 + TX1) / 2, TY - 0.0175, 0);
  box(TX1 - TX0 - 0.02, 0.008, 0.012, mBrass, (TX0 + TX1) / 2, TY - 0.02, TZ + 0.002).position.y = TY - 0.017;
  box(TX1 - TX0 - 0.02, 0.008, 0.012, mBrass, (TX0 + TX1) / 2, TY - 0.017, -TZ - 0.002);
  add(new THREE.CylinderGeometry(0.03, 0.05, TY - 0.04, 16), mBrass, (TX0 + TX1) / 2 + 0.05, (TY - 0.04) / 2, 0);
  add(new THREE.CylinderGeometry(0.16, 0.18, 0.02, 24), mBrass, (TX0 + TX1) / 2 + 0.05, 0.01, 0);
  // a linen runner down the table
  add(new THREE.BoxGeometry(TX1 - TX0 - 0.06, 0.002, 0.34), mLinen, (TX0 + TX1) / 2 + 0.01, TY + 0.001, 0);
  solid.push([TX0, -TZ, x1, TZ]);
  const TABLE = { y: TY, x0: TX0, x1: TX1, z: TZ };

  // table lamp: brass column, pleated silk shade, a warm bulb
  const lamp = new THREE.Group(); lamp.position.set(x1 - 0.13, TY, 0.02); g.add(lamp);
  const lampPts = [[0, 0], [0.07, 0], [0.075, 0.012], [0.03, 0.03], [0.012, 0.06], [0.012, 0.26], [0.02, 0.28], [0.008, 0.32],
    [0, 0.32]].map(([a, b]) => new THREE.Vector2(a, b));
  add(new THREE.LatheGeometry(lampPts, 32), mBrass, 0, 0, 0, lamp);
  const shadeGeo = new THREE.CylinderGeometry(0.075, 0.13, 0.17, 48, 1, true), sp = shadeGeo.attributes.position;
  for (let i = 0; i < sp.count; i++) {
    const a = Math.atan2(sp.getZ(i), sp.getX(i)), k = 1 + Math.cos(a * 24) * 0.025; sp.setX(i, sp.getX(i) * k); sp.setZ(i, sp.getZ(i) * k);
  }
  shadeGeo.computeVertexNormals();
  const mShade = new THREE.MeshStandardMaterial({ color: 0xf3dcb0, roughness: 0.85, side: THREE.DoubleSide, emissive: 0xffb060, emissiveIntensity: 0.9 });
  const shade = add(shadeGeo, mShade, 0, 0.3, 0, lamp); shade.castShadow = false;
  const bulb = add(new THREE.SphereGeometry(0.022, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(8, 5.6, 3) }), 0, 0.29, 0, lamp);
  bulb.castShadow = false;
  const lampLight = new THREE.PointLight(0xffb870, 1.6, 0, 2); lampLight.position.set(0, 0.3, 0); lamp.add(lampLight);
  lampLight.castShadow = true; lampLight.shadow.mapSize.set(512, 512); lampLight.shadow.bias = -0.002;
  lampLight.shadow.radius = 4; lampLight.shadow.camera.near = 0.05;
  const lights = { lamp: true, ceiling: true };
  act.push({ obj: shade, extra: [lamp], reach: 1.6, label: () => lights.lamp ? 'switch the lamp off' : 'switch the lamp on',
    use: () => { lights.lamp = !lights.lamp; } });

  // a glass of water (it shivers at every rail joint)
  const glassPts = [[0, 0.001], [0.03, 0.001], [0.032, 0.004], [0.036, 0.1], [0.034, 0.1], [0.03, 0.006], [0, 0.006]].map(([a, b]) => new THREE.Vector2(a, b));
  const glass = new THREE.Group(); glass.position.set(x1 - 0.12, TY, -0.27); g.add(glass);
  const gm = add(new THREE.LatheGeometry(glassPts, 32),
    new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.02, transparent: true, opacity: 0.22, envMapIntensity: 2, depthWrite: false }),
    0, 0, 0, glass);
  gm.castShadow = false;
  const water = add(new THREE.CylinderGeometry(0.03, 0.028, 0.06, 32),
    new THREE.MeshPhysicalMaterial({ color: 0xcfe3ea, roughness: 0.02, transparent: true, opacity: 0.25, depthWrite: false, envMapIntensity: 2 }),
    0, 0.037, 0, glass);
  water.castShadow = false;
  const waterTop = add(new THREE.CircleGeometry(0.0295, 32),
    new THREE.MeshPhysicalMaterial({ color: 0xdfeff2, roughness: 0.0, transparent: true, opacity: 0.35, depthWrite: false, envMapIntensity: 3 }),
    0, 0.067, 0, glass);
  waterTop.rotation.x = -Math.PI / 2; waterTop.castShadow = false;
  // a printed card: the route
  const cardM = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.14), new THREE.MeshStandardMaterial({ map: T.card([[44, 'FIRST CLASS', 'bold'],
    [22, 'Compartment 4'], [22, ''], [26, 'the long way round', 'italic'], [22, ''], [22, 'Dinner is served'],
    [22, 'in your compartment'], [22, ''], [20, 'Please do not lean'], [20, 'from the window']]), roughness: 0.8 }));
  cardM.position.set(x1 - 0.07, TY + 0.065, 0.3); cardM.rotation.set(0, -Math.PI / 2, 0); cardM.rotateX(-0.25); cardM.castShadow = true; g.add(cardM);

  // ---- daybed against the corridor wall, facing the window ----
  const db = new THREE.Group(); db.position.set(x0 + 0.34, 0, -0.25); g.add(db);
  rbox(0.68, 0.12, 2.3, 0.02, mWalnutDark, 0, 0.06, 0, db);
  rbox(0.66, 0.26, 2.28, 0.05, mHide, 0, 0.25, 0, db);
  for (const zz of [-0.57, 0.57]) rbox(0.56, 0.13, 1.1, 0.06, mTuft, 0.04, 0.43, zz, db);
  for (const zz of [-0.57, 0.57]) { const b = rbox(0.17, 0.62, 1.1, 0.07, mTuft, -0.25, 0.76, zz, db); b.rotation.z = 0.1; }
  for (const s of [-1, 1]) { const bo = add(new THREE.CylinderGeometry(0.1, 0.1, 0.5, 32), mHide, 0.03, 0.56, s * 1.06, db); bo.rotation.z = Math.PI / 2; }
  // a folded blanket at one end
  rbox(0.4, 0.06, 0.32, 0.025, new THREE.MeshStandardMaterial({ ...T.maps(T.fabric(256, 256, [0.12, 0.2, 0.26]), [3, 3]) }), 0.05, 0.52, -0.75, db);
  solid.push([x0, -1.45, x0 + 0.68, 0.95]);
  seats.push({ name: 'daybed', eye: new THREE.Vector3(x0 + 0.5, 1.12, -0.25), yaw: -Math.PI / 2, pitch: -0.05, near: new THREE.Vector3(x0 + 0.4, 0.5, -0.25) });
  seats.push({ name: 'daybed', eye: new THREE.Vector3(x0 + 0.5, 1.12, 0.45), yaw: -Math.PI / 2, pitch: -0.05, near: new THREE.Vector3(x0 + 0.4, 0.5, 0.45) });
  // wall sconces above the daybed
  const sconces = [];
  for (const zz of [-0.95, 0.45]) {
    const s = new THREE.Group(); s.position.set(x0 + 0.02, 1.62, zz); g.add(s);
    rbox(0.02, 0.12, 0.08, 0.01, mBrass, 0, 0, 0, s);
    const arm = add(new THREE.CylinderGeometry(0.006, 0.006, 0.12, 8), mBrass, 0.06, 0.02, 0, s); arm.rotation.z = Math.PI / 2;
    const tulip = add(new THREE.LatheGeometry([[0.0, 0], [0.03, 0.005], [0.045, 0.06], [0.05, 0.09]].map(([a, b]) => new THREE.Vector2(a, b)), 24),
      new THREE.MeshStandardMaterial({ color: 0xf6efe0, roughness: 0.3, transparent: true, opacity: 0.92, side: THREE.DoubleSide,
        emissive: 0xffc88a, emissiveIntensity: 1.2 }),
      0.12, -0.03, 0, s);
    tulip.castShadow = false;
    const l = new THREE.PointLight(0xffc080, 0.35, 0, 2); l.position.set(0.12, 0.02, 0); s.add(l);
    sconces.push({ l, tulip });
  }

  // ---- ceiling lamps ----
  const domes = [];
  for (const zz of [-0.4, 1.6]) {
    const d = add(new THREE.SphereGeometry(0.16, 32, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
      new THREE.MeshStandardMaterial({ color: 0xf8f2e4, roughness: 0.25, emissive: 0xffd6a0, emissiveIntensity: 1.6, side: THREE.DoubleSide }),
      0, h + 0.24, zz);
    d.scale.y = 0.45; d.castShadow = false;
    add(new THREE.TorusGeometry(0.16, 0.008, 8, 48), mBrass, 0, h + 0.24, zz).rotation.x = Math.PI / 2;
    const l = new THREE.PointLight(0xffd0a0, 1.2, 0, 2); l.position.set(0, h + 0.12, zz); g.add(l);
    domes.push({ d, l });
  }
  act.push({ obj: sw, reach: 1.6, label: () => lights.ceiling ? 'switch the ceiling lights off' : 'switch the ceiling lights on',
    use: () => { lights.ceiling = !lights.ceiling; } });

  // ---- sideboard under the small window ----
  const sbz0 = WINDOWS[1].z0 - 0.05, sbz1 = z1 - 0.02;
  rbox(0.42, 0.72, sbz1 - sbz0, 0.015, mWalnut, x1 - 0.21, 0.36, (sbz0 + sbz1) / 2);
  rbox(0.44, 0.03, sbz1 - sbz0 + 0.02, 0.01, mWalnutDark, x1 - 0.21, 0.735, (sbz0 + sbz1) / 2);
  for (const zz of [sbz0 + 0.27, sbz1 - 0.27]) {
    add(new THREE.BoxGeometry(0.01, 0.6, 0.47), mWalnutDark, x1 - 0.425, 0.37, zz);
    add(new THREE.SphereGeometry(0.014, 12, 8), mBrass, x1 - 0.44, 0.45, zz + (zz < (sbz0 + sbz1) / 2 ? 0.18 : -0.18));
  }
  solid.push([x1 - 0.44, sbz0, x1, sbz1]);
  // silver tray, decanter, two tumblers
  add(new THREE.CylinderGeometry(0.15, 0.15, 0.01, 40), mChrome, x1 - 0.22, 0.755, (sbz0 + sbz1) / 2);
  const decPts = [[0, 0], [0.05, 0], [0.06, 0.03], [0.062, 0.12], [0.04, 0.16], [0.016, 0.19], [0.016, 0.22], [0.022, 0.23],
    [0.014, 0.235]].map(([a, b]) => new THREE.Vector2(a, b));
  const dec = add(new THREE.LatheGeometry(decPts, 32),
    new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.02, transparent: true, opacity: 0.25, envMapIntensity: 2.2, depthWrite: false }),
    x1 - 0.25, 0.76, (sbz0 + sbz1) / 2 - 0.03);
  dec.castShadow = false;
  const whisky = add(new THREE.CylinderGeometry(0.056, 0.05, 0.09, 32),
    new THREE.MeshPhysicalMaterial({ color: 0xb8651a, roughness: 0.05, transparent: true, opacity: 0.75, depthWrite: false }),
    x1 - 0.25, 0.81, (sbz0 + sbz1) / 2 - 0.03);
  whisky.castShadow = false;
  add(new THREE.SphereGeometry(0.025, 16, 12),
    new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0, transparent: true, opacity: 0.3 }), x1 - 0.25, 1.0,
    (sbz0 + sbz1) / 2 - 0.03).castShadow = false;
  for (const dz of [0.07, 0.12]) add(new THREE.CylinderGeometry(0.03, 0.027, 0.08, 24, 1, true),
    new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.02, transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide }),
    x1 - 0.15, 0.8, (sbz0 + sbz1) / 2 + dz).castShadow = false;

  // a painting on the end wall over the sideboard, another by the door
  function painting(x, y, z, ry, w, hh) {
    const p = new THREE.Group(); p.position.set(x, y, z); p.rotation.y = ry; g.add(p);
    const canvasM = new THREE.Mesh(new THREE.PlaneGeometry(w, hh), new THREE.MeshStandardMaterial({ map: T.painting(), roughness: 0.6 }));
    canvasM.position.z = 0.012; p.add(canvasM);
    for (const [fw, fh, fx, fy] of [[w + 0.08, 0.05, 0, hh / 2 + 0.02], [w + 0.08, 0.05, 0, -hh / 2 - 0.02],
      [0.05, hh + 0.08, -w / 2 - 0.02, 0], [0.05, hh + 0.08, w / 2 + 0.02, 0]])
      rbox(fw, fh, 0.04, 0.012, mBrass, fx, fy, 0.02, p);
  }
  painting(0.15, 1.45, z1 - 0.005, Math.PI, 0.6, 0.45);
  // a brass luggage rack along the window wall, with a suitcase
  for (const yy of [1.98, 2.06]) {
    const r = add(new THREE.CylinderGeometry(0.008, 0.008, 3.2, 10), mBrass, x1 - 0.32, yy, -0.4); r.rotation.x = Math.PI / 2; r.castShadow = false;
  }
  for (const zz of [-1.9, -0.4, 1.1]) { const b = add(new THREE.BoxGeometry(0.34, 0.01, 0.015), mBrass, x1 - 0.17, 2.0, zz); b.castShadow = false; }
  const caseM = new THREE.MeshPhysicalMaterial({ ...T.maps(T.hide(512, 512, [0.32, 0.18, 0.08]), [1, 1]), clearcoat: 0.3 });
  rbox(0.3, 0.16, 0.62, 0.025, caseM, x1 - 0.18, 2.1, -1.2);
  for (const zz of [-1.45, -0.95]) rbox(0.31, 0.025, 0.03, 0.008, mBrass, x1 - 0.18, 2.1, zz);

  // ---- the vanity at the far end (window side) ----
  const vz0 = z0, vz1 = z0 + 0.72;
  rbox(0.5, 0.8, vz1 - vz0, 0.015, mWalnut, x1 - 0.25, 0.4, (vz0 + vz1) / 2);
  rbox(0.54, 0.04, vz1 - vz0 + 0.02, 0.01, mMarble, x1 - 0.26, 0.82, (vz0 + vz1) / 2);
  add(new THREE.CylinderGeometry(0.17, 0.13, 0.12, 40, 1, true), mPorcelain, x1 - 0.27, 0.86, (vz0 + vz1) / 2);
  add(new THREE.CircleGeometry(0.13, 32), mChrome, x1 - 0.27, 0.8, (vz0 + vz1) / 2).rotation.x = -Math.PI / 2;
  const tap = add(new THREE.TorusGeometry(0.06, 0.008, 8, 24, Math.PI), mChrome, x1 - 0.06, 0.88, (vz0 + vz1) / 2); tap.rotation.y = Math.PI / 2;
  solid.push([x1 - 0.52, vz0, x1, vz1]);
  // a towel folded on the marble
  rbox(0.18, 0.05, 0.14, 0.02, new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 1 }), x1 - 0.12, 0.865, vz1 - 0.12);
  painting(x1 - 0.27, 1.45, z0 + 0.005, 0, 0.36, 0.3);

  // ---- the shower, in the corridor-side corner ----
  const SX0 = x0, SX1 = -0.3, SZ0 = z0, SZ1 = -1.55;
  box(0.06, h, SZ1 - SZ0, mWalnut, SX1, h / 2, (SZ0 + SZ1) / 2);                            // partition
  box(0.3, h, 0.06, mWalnut, SX0 + 0.15, h / 2, SZ1);                                        // short return at the front
  const tilePlane = (w, hh, x, y, z, ry) => {
    const pg = new THREE.PlaneGeometry(w, hh); const uv = pg.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / 0.9, uv.getY(i) * hh / 0.9);
    const m = new THREE.Mesh(pg, mTile); m.position.set(x, y, z); m.rotation.y = ry; m.receiveShadow = true; g.add(m);
    return m;
  };
  tilePlane(SZ1 - SZ0, h, SX0 + 0.002, h / 2, (SZ0 + SZ1) / 2, Math.PI / 2);
  tilePlane(SX1 - SX0, h, (SX0 + SX1) / 2, h / 2, SZ0 + 0.002, 0);
  tilePlane(SZ1 - SZ0, h, SX1 - 0.032, h / 2, (SZ0 + SZ1) / 2, -Math.PI / 2);
  // tray
  rbox(SX1 - SX0 - 0.03, 0.06, SZ1 - SZ0 - 0.03, 0.01, mMarble, (SX0 + SX1) / 2, 0.03, (SZ0 + SZ1) / 2);
  add(new THREE.CircleGeometry(0.04, 24), mChrome, (SX0 + SX1) / 2, 0.061, (SZ0 + SZ1) / 2).rotation.x = -Math.PI / 2;
  // fixed glass panel, with a chrome edge
  const gp = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 1.95), mShowerGlass); gp.position.set(-0.81, 1.0, SZ1); gp.renderOrder = 2; g.add(gp);
  box(0.01, 1.95, 0.012, mChrome, -0.62, 1.0, SZ1);
  box(0.4, 0.012, 0.012, mChrome, -0.81, 1.975, SZ1);
  // rain head, pipe, mixer
  add(new THREE.CylinderGeometry(0.12, 0.12, 0.012, 40), mChrome, -0.8, h - 0.12, -2.1);
  const pipe = add(new THREE.CylinderGeometry(0.01, 0.01, 0.4, 12), mChrome, -0.8, h - 0.11, -2.3); pipe.rotation.x = Math.PI / 2;
  const mixer = new THREE.Group(); mixer.position.set(SX0 + 0.01, 1.1, -2.08); g.add(mixer);
  add(new THREE.CylinderGeometry(0.05, 0.05, 0.02, 32), mChrome, 0.01, 0, 0, mixer).rotation.z = Math.PI / 2;
  const lever = add(new THREE.BoxGeometry(0.02, 0.012, 0.09), mChrome, 0.04, 0, 0.03, mixer);
  const shower = { on: false, lever, head: new THREE.Vector3(-0.8, h - 0.13, -2.1), box: [SX0, SZ0, SX1, SZ1], steam: 0 };
  act.push({ obj: mixer, reach: 1.9, label: () => shower.on ? 'turn the shower off' : 'turn the shower on', use: () => { shower.on = !shower.on; } });
  // a downlight in the shower
  const sl = new THREE.PointLight(0xfff0dc, 0.5, 0, 2); sl.position.set(-0.8, h - 0.05, -1.8); g.add(sl);
  add(new THREE.CircleGeometry(0.04, 20), new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 3.7, 3.2) }), -0.8, h + 0.22, -1.8).rotation.x = Math.PI / 2;
  // walls you can't walk through (thin)
  solid.push([SX1 - 0.04, SZ0, SX1 + 0.04, SZ1 + 0.03], [SX0, SZ1 - 0.04, -0.62, SZ1 + 0.04]);
  // towel rail on the outside of the partition
  const tr = add(new THREE.CylinderGeometry(0.008, 0.008, 0.5, 10), mChrome, SX1 + 0.06, 1.2, -2.05); tr.rotation.x = Math.PI / 2;
  rbox(0.02, 0.5, 0.42, 0.01, new THREE.MeshStandardMaterial({ color: 0xf2eee6, roughness: 1 }), SX1 + 0.06, 0.97, -2.05);

  // water streaks and steam
  const N = 700, streakGeo = new THREE.CylinderGeometry(0.0012, 0.0012, 0.09, 3, 1, true);
  const streaks = new THREE.InstancedMesh(streakGeo,
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.9, 0.95, 1.0), transparent: true, opacity: 0.35, depthWrite: false }),
    N);
  streaks.frustumCulled = false; streaks.visible = false; g.add(streaks);
  const drops = Array.from({ length: N }, () => ({ x: 0, y: -1, z: 0, vy: 0 }));
  const steamMat = new THREE.SpriteMaterial({ map: T.softDot(), color: 0xffffff, transparent: true, opacity: 0, depthWrite: false });
  const puffs = Array.from({ length: 26 }, (_, i) => {
    const s = new THREE.Sprite(steamMat.clone());
    s.position.set(-0.8 + Math.random() * 0.4 - 0.2, 0.3 + Math.random() * 1.8, -2.1 + Math.random() * 0.6 - 0.3);
    s.scale.setScalar(0.6 + Math.random() * 0.6); s.userData.v = Math.random(); s.visible = false; g.add(s);
    return s;
  });

  // anchors for things on the table
  const ANCH = {
    gbTable: new THREE.Matrix4().compose(new THREE.Vector3(0.92, TY + 0.016, -0.2),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, Math.PI, 0, 'YXZ')), new THREE.Vector3(1, 1, 1)),
    caseAt: new THREE.Vector3(0.94, TY, 0.2),
  };

  const tmpM = new THREE.Matrix4(), tmpQ = new THREE.Quaternion(), tmpS = new THREE.Vector3(1, 1, 1), tmpP = new THREE.Vector3();
  function update(dt, t, jolt, shake) {
    for (const b of blinds) {
      b.k += ((b.down ? 1 : 0) - b.k) * Math.min(1, dt * 3);
      b.mesh.scale.y = Math.max(0.001, b.k * (WTOP - SILL - 0.02)); b.pull.position.y = WTOP - b.k * (WTOP - SILL - 0.02);
      b.mesh.visible = b.k > 0.01;
    }
    lampLight.intensity = lights.lamp ? 1.6 : 0; mShade.emissiveIntensity = lights.lamp ? 0.9 : 0; bulb.visible = lights.lamp;
    for (const d of domes) { d.l.intensity = lights.ceiling ? 1.2 : 0; d.d.material.emissiveIntensity = lights.ceiling ? 1.6 : 0.0; }
    for (const s of sconces) { s.l.intensity = lights.ceiling ? 0.35 : 0; s.tulip.material.emissiveIntensity = lights.ceiling ? 1.2 : 0; }
    toggle.rotation.z = lights.ceiling ? 0.3 : -0.3;
    // the door slides back into the wall (its handles would show, so they go once it starts moving)
    doorState.k += ((doorState.open ? 1 : 0) - doorState.k) * Math.min(1, dt * 4.5);
    const dk = soft(doorState.k);
    door.position.z = (DZ0 + DZ1) / 2 - dk * (DZ1 - DZ0 + 0.02);
    handle.visible = knob.visible = pullOut.visible = dk < 0.04; for (const m of doorTrim) m.visible = dk < 0.04;
    // glass of water: the surface tilts with the sway and shivers on joints
    waterTop.rotation.x = -Math.PI / 2 + shake.x * 2.5; waterTop.rotation.y = shake.z * 2.5; waterTop.position.y = 0.067 + jolt * 0.0015 * Math.sin(t * 60);
    // shower water
    lever.rotation.x = shower.on ? -0.9 : 0;
    streaks.visible = shower.on;
    if (shower.on) {
      for (let i = 0; i < N; i++) {
        const d = drops[i];
        if (d.y < 0.07) {
          const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * 0.11; d.x = shower.head.x + Math.cos(a) * r;
          d.z = shower.head.z + Math.sin(a) * r; d.y = shower.head.y - Math.random() * 2; d.vy = -3 - Math.random() * 2;
        }
        d.vy -= 9.8 * dt; d.y += d.vy * dt;
        tmpP.set(d.x, d.y, d.z); tmpM.compose(tmpP, tmpQ, tmpS); streaks.setMatrixAt(i, tmpM);
      }
      streaks.instanceMatrix.needsUpdate = true;
    }
    shower.steam += ((shower.on ? 1 : 0) - shower.steam) * dt * (shower.on ? 0.06 : 0.04);
    mShowerGlass.opacity = 0.14 + shower.steam * 0.5; mShowerGlass.roughness = 0.05 + shower.steam * 0.6;
    for (const s of puffs) {
      s.position.y += dt * (0.08 + s.userData.v * 0.1); if (s.position.y > h) s.position.y = 0.3;
      s.material.opacity = shower.steam * 0.08 * Math.sin(Math.PI * Math.min(1, (s.position.y - 0.3) / 1.9)); s.visible = s.material.opacity > 0.0005;
    }
  }
  const M = { mWalnut, mWalnutDark, mTuft, mHide, mCarpet, mCurtain, mBlind, mTile, mMarble, mCeil, mBrass, mChrome, mLinen,
    mPorcelain, mGlass, mShowerGlass, mBlack, mShade };
  // what never moves is joined into a few big pieces to draw. The pieces as they were are kept to one side, for telling what
  // you're looking at (main.js): it's quicker to ask a hundred small things than one enormous one
  for (const a of act) for (const o of [a.obj, ...(a.extra || [])]) o.userData.keep = true;
  for (const o of [bulb, glass]) o.userData.keep = true;
  const { gone, made } = mergeStill(g, { clear: false }), feel = [...g.children.filter((o) => !made.includes(o)), ...gone];
  const roomLights = [lampLight, sl, ...sconces.map((s) => s.l), ...domes.map((d) => d.l)];
  for (const l of roomLights) l.userData.indoor = true;       // (none of them shines on the land)
  return { group: g, feel, act, solid, seats, lights, shower, update, ANCH, TABLE, lampLight, domes, blinds, winDrops, door: doorState, M, roomLights };
}
