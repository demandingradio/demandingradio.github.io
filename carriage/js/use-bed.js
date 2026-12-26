// Carriage: your own bed, and the ends of other people's: going to sleep, waking, and passing out from one drink too
// many. use.js calls makeBeds(kit) once (what's in kit is listed there). It gives back
//   items        what E does to a bed (for use-items.js)
//   update(dt)   each frame: the lights go, the hours pass, morning comes
//   sleeping     true from lying down to go to sleep until you're awake again
import * as THREE from '../vendor/three.module.js';

export function makeBeds(kit) {
  const { A, ui, food, cars, say, sitting, nightNow } = kit;
  const isMine = (car, it) => car.k === 16 && it.u > 8.46 && it.u < 11.5;
  let sleep = null;
  function bedSeat(car, it, lying) {
    const fx_ = Math.sin(it.face), fz = Math.cos(it.face);
    // your half (June sleeps on the other)
    if (lying) {
      const d = it.len / 2 - 0.35, o = 0.34; return { kind: 'bed', name: 'bed', eye: new THREE.Vector3(it.x - fx_ * d + fz * o, 0.84, it.z - fz * d - fx_ * o),
       yaw: it.face + Math.PI, pitch: 0.75, near: new THREE.Vector3(it.x, 0.5, it.z), lie: true,
         stand: { x: it.x + fx_ * (it.len / 2 + 0.45), z: it.z + fz * (it.len / 2 + 0.45) } };
     }
    const d = it.len / 2 - 0.22;
    return { kind: 'bedEnd', name: 'bed', eye: new THREE.Vector3(it.x + fx_ * d, 1.02, it.z + fz * d), yaw: it.face + Math.PI,
      pitch: -0.1, near: new THREE.Vector3(it.x, 0.5, it.z),
      stand: { x: it.x + fx_ * (it.len / 2 + 0.4), z: it.z + fz * (it.len / 2 + 0.4) } };
  }
  function goToSleep(seat) {
    const night = nightNow();
    A.sitDown(seat); sleep = { t: 0, phase: 'down', night };
  }
  // one drink too many: it all goes dark where you are, and you wake in your own bed
  function passOut() { food.drop(); sleep = { t: 0, phase: 'fade', out: true }; ui.fadeTo(1, 1.8, ''); }
  function wakeInBed() {
    const car = cars[16], seat = bedSeat(car, car.items.find((it) => it.type === 'bed' && isMine(car, it)), true);
    A.sitDown(seat); A.P.sit = 1; A.P.yaw = seat.yaw; A.P.pitch = seat.pitch;
  }
  // how long you're asleep: until seven in the morning (six hours at least), or a nap, a longer one if you need it
  function hoursAsleep(h) {
    if (sleep.out) return h >= 21.2 || h < 3 ? (33 - h) % 24 : 8;
    return sleep.night ? Math.max(6, (31.1 - h) % 24) : A.you.energy < 0.35 ? 3 : 1.5;
  }

  const items = {
    bed: (k, it) => { const car = cars[k], mine = isMine(car, it);
      return [() => (sitting() ? null : mine ? (nightNow() ? 'go to bed' : 'lie down for a nap') : 'sit on the end of the bed'),
        () => { if (mine) goToSleep(bedSeat(car, it, true)); else A.sitDown(bedSeat(car, it, false)); }]; },
  };

  function update(dt) {
    const P = A.P;
    if (!sleep && A.you.out) passOut();
    // sleep: lie down, the lights go, the hours pass, morning comes
    if (sleep) {
      sleep.t += dt;
      if (sleep.phase === 'down' && P.sit >= 1 && sleep.t > 0.9) { sleep.phase = 'fade'; ui.fadeTo(1, 2.2, ''); }
      else if (sleep.phase === 'fade' && ui.fade > 0.995) {
        sleep.phase = 'dark'; sleep.t = 0; const h = A.getHours(); sleep.hours = hoursAsleep(h);
        A.setHours((h + sleep.hours) % 24); A.you.slept(sleep.hours, sleep.out);
        if (sleep.out) wakeInBed();
        ui.fadeTo(1, 1, sleep.out ? 'You don\'t remember the rest.' : sleep.night ? 'You sleep.' : 'You doze.');
      }
      else if (sleep.phase === 'dark' && sleep.t > 2.6) { sleep.phase = 'up'; ui.fadeTo(0, 2.4, ''); }
      else if (sleep.phase === 'up' && ui.fade < 0.01) {
        const s = sleep; sleep = null;
        if (s.out) say('Your own bed.', 'Somebody has taken your shoes off. Your head hurts.');
        else say(s.night ? 'Morning.' : s.hours > 2 ? 'Three hours later.' : 'An hour and a half later.', s.night
          ? 'The train is still going. Get up when you like.' : 'The light has moved round.');
      }
    }
  }
  return { items, update, get sleeping() { return !!sleep; } };
}
