// How many minutes a careful, unhurried signalman would lose on the same shift with the same
// luck. Some delay can't be helped, so your marks are measured against his, not against zero.
import { World } from './world.js';
import { Autopilot } from './autopilot.js';

export function parDelay(shift, seed) {
  const w = new World(shift, { seed }), pilot = new Autopilot(w, { pace: 1.6 });
  for (let i = 0; i < 6 * 36000 && !w.over; i++) { pilot.tick(); w.tick(0.1); w.ev.length = 0; }
  return w.over && w.over.reason === 'end' ? w.lostTime() : 0;
}

export function marks(w, par) {
  const major = w.breaches.filter((b) => b.sev === 'major').length, minor = w.breaches.length - major;
  if (w.over && w.over.reason === 'collision') return { score: 0, stars: 0 };
  const lost = Math.max(0, w.lostTime() - par - 0.5);
  const score = Math.round(Math.max(0, 100 - lost * 4 - minor * 6 - major * 28));
  return { score, stars: score >= 90 && !major ? 3 : score >= 72 && !major ? 2 : score >= 45 ? 1 : 0 };
}
