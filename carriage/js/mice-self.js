// Carriage, the mice: what you can see of yourself when you're small: whiskers, paws, and the board they're holding.
// yourself() makes it, once, for mice-make.js; paws() moves it each frame, for mice.js.
import * as THREE from '../vendor/three.module.js';
import { damp } from './util.js';

// given the pieces a mouse is made of (mice-mouse.js). Gives { scene: it's drawn by itself, over the tunnel, g: all of it, paws, w: whiskers, board }
export function yourself({ paw, limb, furry, makeBoard }) {
  const s = new THREE.Scene(), g = new THREE.Group();
  s.add(g, new THREE.HemisphereLight(0xffe9d2, 0x8a6a55, 2.4));
  const sun = new THREE.DirectionalLight(0xffd9a8, 1.6);
  sun.position.set(0.4, 1, 0.3);
  s.add(sun);
  const board = makeBoard(0.46, 1.5); board.position.set(0, -0.44, -0.42); g.add(board);
  const paws = [-1, 1].map((q) => {
    const h = new THREE.Group(), arm = limb(furry(0xffffff));
    arm.reach([q * 0.06, -0.09, 0.42], [0, 0, 0.07], 0.075);
    h.add(paw(0.72), arm);
    h.userData.s = q;
    g.add(h);
    return h;
  });
  const l = [];
  for (const q of [-1, 1]) for (let i = 0; i < 3; i++) {
    const at = (x) => [q * (0.13 + x * (0.36 + i * 0.03)), -0.27 + (i - 0.6) * 0.09 * x + 0.07 * x * x, -0.36 - 0.05 * x];
    for (let k = 1; k <= 10; k++) l.push(...at((k - 1) / 10), ...at(k / 10));
  }
  const w = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(l, 3)),
    new THREE.LineBasicMaterial({ color: 0xfff1dc, transparent: true, opacity: 0.32 }));
  g.add(w);
  return { scene: s, g, paws, w, board };
}

// self: what yourself() gave; Y: where you've got to (mice.js); cam: the small camera; fov: how wide it sees
export function paws(dt, self, Y, cam, fov) {
  const m = Y.m, sp = Y.speed, now = performance.now();
  Y.lean = damp(Y.lean, m.edge, 14, dt);
  const narrow = 0.95 / Math.tan(fov * Math.PI / 360) || 1, L = Y.lean, up = damp(self.g.userData.up || 0, m.on ? 0 : 1, 9, dt),
    k = Math.min(1, sp / 30), buzz = m.on ? k * 0.003 + Y.shake * 0.008 : 0;
  self.g.userData.up = up;
  self.g.position.copy(cam.position); self.g.quaternion.copy(cam.quaternion); self.g.scale.set(1 / narrow, 1 / narrow, 1);
  // the board: over on its edge in a turn, its nose up off a jump; your paws hold on to it
  const y = -0.5 + Y.sink * 0.35 + up * 0.05 + Math.sin(now * 0.09) * buzz, a = -L * 0.34, yaw = -L * 0.16 - m.skid * L * 0.2;
  self.board.position.set(L * 0.05, y, -0.3);
  self.board.rotation.set(up * 0.16, yaw, a);
  for (const h of self.paws) {
    const q = h.userData.s;
    h.position.set(q * 0.225, 0.075 + up * 0.07, -0.34).applyEuler(self.board.rotation).add(self.board.position);
    h.rotation.set(0.1 + up * 0.16, -q * 0.3 + yaw, a - q * 0.4);
  }
  self.w.rotation.z = Math.sin(now * 0.05) * 0.004 * k + L * 0.04;
}
