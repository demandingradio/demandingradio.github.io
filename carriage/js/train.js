// Carriage: the rest of the train. Twenty vehicles, front to back, laid out from the floor plans:
//  1 locomotive (no way through), 2 power and luggage, 3 crew, 4–8 sleepers, 9 dining, 10 bar,
//  11 lounge, 12 games, 13 library, 14 fitness, 15 spa, 16–18 luxury suites, 18A the picture car, 19 the observatory. You start in car 16,
//  suite A: its sitting room is the compartment (room.js). You can walk all of it, through covered
//  gangways whose doors slide open as you come up to them. What can be used (doors, blinds, seats, lamps
//  and every other thing) is noted here as it's built, in each car's lists, and made usable by use.js.
// Same frame as the compartment: metres, floor y = 0, x across (windows of the compartment at +x, the
// corridor at -x), z along the train with the front at +z. Each car is built in its own frame u, the
// distance back from its front wall (z = front - u), as the plans are drawn.
//
// It's built from: train-measure.js (sizes), train-materials.js and train-paint.js (what it's made of),
// train-blocks.js (boxes and cylinders, and the car being built), train-shell.js (floors, walls, windows, doors),
// train-furniture.js, and the cars: train-cars-sleeping.js, -social.js, -suites.js, -pictures.js and -observatory.js. This file couples them
// together, and each frame opens the gangway doors and moves the lamps' light to wherever you are.
import * as THREE from '../vendor/three.module.js';
import { cars } from './train-blocks.js';
import { behind, carAt, carFront, GATE, nextTo } from './train-measure.js';
import { M, makeMaterials } from './train-materials.js';
import { luggageCar, crewCar, sleeperCars } from './train-cars-sleeping.js';
import { diningCar, barCar, loungeCar, gamesCar, libraryCar } from './train-cars-social.js';
import { fitnessCar, spaCar, suiteCars } from './train-cars-suites.js';
import { observatoryCar } from './train-cars-observatory.js';
import { pictureCar } from './train-cars-pictures.js';
import { mergeStill } from './merge.js';
import { soft } from './util.js';
export * from './train-measure.js';

// furnish: puts in what the passengers need (cast-furniture.js), before the still things are joined together
export function buildTrain(scene, R, status, furnish) {
  status('panelling the rest of the train');
  makeMaterials(R, status);
  luggageCar(status); crewCar(status); sleeperCars(status);
  diningCar(status); const grand = barCar(status); loungeCar(status); const tvSpot = gamesCar(status); libraryCar(status);
  fitnessCar(status); spaCar(status); suiteCars(status); pictureCar(status); const scope = observatoryCar(status);
  status('coupling the carriages');
  for (const car of cars) scene.add(car.g);
  const extra = { cars, M }; if (furnish) furnish(extra);

  // ---------- join each car's still things (by 6 m section, so shadows can skip the rest) ----------
  for (const car of cars) mergeStill(car.g, { split: (z) => Math.floor((car.zf - z) / 6) });
  const drops = cars.flatMap((cr) => cr.drops);

  // ---------- lights: a fill for the whole train, and a few real lamps that follow you ----------
  const fill = new THREE.HemisphereLight(0xffe4c4, 0xb08458, 0.3); fill.userData.indoor = true; scene.add(fill);
  const NP = 6, pool = [];
  for (let i = 0; i < NP; i++) { const l = new THREE.PointLight(0xffcf98, 0, 5.5, 2); l.userData.indoor = true; scene.add(l); pool.push(l); }
  const near = [];
  let kp = 16, dim = 1;
  const close = (k) => nextTo(k, kp);
  // the lamps nearest a point get a real light each (faded out as they're about to be swapped for another)
  const roomAt = (p) => { for (const car of cars) if (car.rooms) for (const r of car.rooms) if (p.x > r.x0 && p.x < r.x1 && p.z > r.z0 && p.z < r.z1) return r.name; };
  function light(at, has) {
    near.length = 0; const room = roomAt(at);                  // (the cinema and the darkroom have only their own light, and keep it)
    for (const car of cars) if (has(car.k)) for (const f of car.fixtures) if (f.room === room) { f.d = f.p.distanceTo(at); near.push(f); }
    near.sort((a, b) => a.d - b.d);
    const dCut = near.length > NP ? near[NP].d : 99;
    for (let i = 0; i < NP; i++) {
      const f = near[i], l = pool[i];
      if (!f) { l.intensity = 0; continue; }
      l.position.copy(f.p); l.color.setHex(f.col || 0xffcf98); l.intensity = 0.9 * f.k * Math.min(1, (dCut - f.d) / 1.2);
    }
  }
  function update(dt, P, cam, dayK, tunnel) {
    kp = carAt(P.z);
    for (const car of cars) { const v = api.visible(car.k); if (car.g.visible !== v) car.g.visible = v; }
    // gangway doors slide open as you come up to them
    for (const car of cars) {
      if (!car.g.visible) continue;
      for (const d of car.doors) {
        const near = (q) => Math.abs(q.x - d.x) < 1.1 && Math.abs(q.z - d.z) < 1.6;          // (you, or anyone else walking the train)
        const want = near(P) || api.movers.some(near) ? 1 : 0;
        d.k += (want - d.k) * Math.min(1, dt * (want ? 5 : 3));
        const e = soft(d.k);
        d.leaf.position.x = d.x + e * (GATE + 0.03);
      }
    }
    light(cam, close);
    const room = roomAt(cam), want = room ? api.gloom[room] : 1; dim += (want - dim) * Math.min(1, dt * 5);
    fill.intensity = (0.16 + dayK * 0.4) * (1 - tunnel * 0.7) * dim; scene.environmentIntensity = dim;
  }
  function solidsNear(z) {
    const out = [];
    for (const car of cars) if (nextTo(car.k, kp)) {
      for (const b of car.solids) out.push(b); for (const d of car.doors) if (d.k < 0.85) out.push(d.box);
    }
    return out;
  }
  const api = { ...extra, scope, grand, update, solidsNear, drops, fill, pool, tv: tvSpot, movers: [], roomAt, gloom: { cinema: 0.5, darkroom: 0.1 },      // (gloom: how much of the light that's everywhere gets into them)
    shelves: cars.flatMap((car) => car.shelves), visible: (k) => close(k) || api.peep.has(k), close, light, peep: new Set(),
    // are the sliding doors between car k and the one behind it both shut?
    shut: (k) => {
      const a = cars.find((q) => q.k === k), n = behind(k), b = cars.find((q) => q.k === n), z = n ? carFront(n) + 0.5 : 0, at = (q) => q && q.doors.find((d) => Math.abs(d.z - z) < 1);
      const p = at(a), r = at(b);
      return !!(p && r && p.k < 0.001 && r.k < 0.001);
    },
    get car() { return kp; } };
  return api;
}
