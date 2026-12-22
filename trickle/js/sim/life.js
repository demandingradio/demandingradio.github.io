// Who moves in, and why. Every one of these is measured off the water you made, not off a script.
import { NX, NY, DX } from './terrain.js';
const A = DX * DX;
export function measure(w) {
  const { d, qx, qy } = w.water; let area = 0, shallow = 0, deep = 0, fresh = 0, vol = 0;
  for (let j = 2; j < NY - 2; j++) for (let i = 2; i < 250; i++) { const k = j * NX + i, h = d[k]; if (h < 0.05) continue; area += A; vol += h * A; const v = Math.hypot(qx[k], qy[k]) / h; if (h > 0.08 && h < 0.45 && v < 0.12) shallow += A; if (h > 0.9) deep += A; if (w.d0[k] < 0.03) fresh += A; }
  return { area, shallow, deep, fresh, vol };
}
export const LIFE = [
  { id: 'frog', name: 'Frogs', at: (m) => m.shallow > 230, why: (m) => `Frogs need still, shallow water. There are now ${m.shallow | 0} square metres of it.` },
  { id: 'trout', name: 'Trout', at: (m) => m.deep > 70, why: (m) => `Trout want water over their heads. You've made ${m.deep | 0} square metres that is deeper than 90 cm.` },
  { id: 'duck', name: 'Mallards', at: (m) => m.area > 1250, why: (m) => `Ducks need open water to land on. The pond covers ${m.area | 0} square metres.` },
  { id: 'heron', name: 'A heron', at: (m, w) => w.met.frog && m.shallow > 420, why: () => 'The heron came for the frogs. The frogs came for you.' },
  { id: 'otter', name: 'An otter', at: (m, w) => w.met.trout && m.deep > 190, why: () => 'The otter came for the trout, and to use your slide.' },
  { id: 'moose', name: 'A moose', at: (m, w) => m.fresh > 1100 && (w.phase === 'flood' || w.free), why: (m) => `Moose eat water plants. ${m.fresh | 0} square metres that used to be dry ground are under water.` },
];
export function arrivals(w) {
  const out = []; for (const l of LIFE) if (!w.met[l.id] && out.length < 2 && l.at(w.m, w)) { w.met[l.id] = w.night; out.push({ id: l.id, name: l.name, why: l.why(w.m) }); }
  return out;
}
