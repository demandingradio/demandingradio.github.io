// Saves live in this browser's localStorage. Grid arrays are run-length encoded (mostly empty land).
import { b64, unb64 } from './util.js';
import { City } from './sim.js';
import { F, N } from './city.js';
import { toSave as paintSave, fromSave as paintLoad } from './paintres.js';

const KEY = 'boomtown_save_v1';

function rle(u8) {
  const out = [];
  for (let i = 0; i < u8.length;) {
    const v = u8[i]; let n = 1;
    while (i + n < u8.length && u8[i + n] === v && n < 255) n++;
    out.push(v, n); i += n;
  }
  return b64(Uint8Array.from(out));
}
function unrle(s, len) {
  const a = unb64(s), out = new Uint8Array(len);
  let o = 0;
  for (let i = 0; i + 1 < a.length; i += 2) { out.fill(a[i], o, o + a[i + 1]); o += a[i + 1]; }
  return out;
}

const CITY_KEYS = ['id', 'name', 'founded', 'adopted', 'pop', 'pop0', 'treasury', 'tax', 'service', 'autoZone', 'autoPlan', 'hist', 'lost', 'milestones', 'events', 'inherit', 'legacy', 'projects', 'roads', 'lastRank'];

export function saveGame(world) {
  try {
    const data = {
      v: 1, t: world.t, paint: paintSave(), settings: world.settings, rest: world.rest, restBase: world.restBase, earth: world.earth, nation: world.nation,
      news: world.news.slice(0, 40),
      places: world.places.map(p => [p.id, Math.round(p.pop), Math.round(p.base), Math.round(p.lost), p.adoptedBy || 0]),
      cities: world.cities.map(c => {
        const o = { lon: c.lon, lat: c.lat };
        for (const k of CITY_KEYS) o[k] = c[k];
        const g = c.grid;
        if (g.ready) {
          const ex = new Uint8Array(N * N);
          for (let k = 0; k < N * N; k++) ex[k] = g.flags[k] & F.EXIST ? 1 : 0;
          o.zone = rle(g.zone); o.level = rle(g.level); o.exist = rle(ex);
          o.capov = rle(Uint8Array.from(g.capOv, v => Math.min(255, Math.round(v / 2))));
          o.built = rle(g.built);
        } else if (c._pending) Object.assign(o, c._pending);
        return o;
      }),
    };
    localStorage.setItem(KEY, JSON.stringify(data));
    return true;
  } catch (e) { console.warn('save failed', e); return false; }
}

export function hasSave() { try { return !!localStorage.getItem(KEY); } catch { return false; } }
export function clearSave() { try { localStorage.removeItem(KEY); } catch { /* private mode */ } }

// Restores into a fresh World. Cities come back with grids pending until their terrain loads.
export function loadGame(world) {
  let data;
  try { data = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { return false; }
  if (!data || data.v !== 1) return false;
  paintLoad(data.paint);
  world.t = data.t; world.settings = { ...world.settings, ...data.settings };
  world.rest = data.rest; world.restBase = data.restBase; if (data.earth) world.earth = data.earth; if (data.nation) world.nation = data.nation; world.news = data.news || [];
  const byId = new Map(world.places.map(p => [p.id, p]));
  for (const [id, pop, base, lost, by] of data.places) { const p = byId.get(id); if (p) { p.pop = pop; p.base = base; p.lost = lost; if (by) p.adoptedBy = by; } }
  world.scaleYear = -1;
  for (const o of data.cities) {
    const place = o.adopted ? byId.get(o.adopted) : null;
    const c = new City(world, o.name, o.lon, o.lat, place);
    for (const k of CITY_KEYS) if (o[k] !== undefined) c[k] = o[k];
    if (place) place.adoptedBy = c.id;
    c.needsCalib = false;
    c._pending = o.zone ? { zone: o.zone, level: o.level, exist: o.exist, capov: o.capov, built: o.built } : null;
    world.cities.push(c);
  }
  for (const c of world.cities) c.refreshLinks(world);
  return true;
}

// once terrain is in, lay the saved zoning back on
export function applyPending(c, world) {
  const p = c._pending, g = c.grid;
  if (!p) return false;
  g.zone.set(unrle(p.zone, N * N));
  g.level.set(unrle(p.level, N * N));
  const ex = unrle(p.exist, N * N);
  for (let k = 0; k < N * N; k++) {
    if (ex[k]) g.flags[k] |= F.EXIST;
    // our own cells (incl. the adopted town's real ones) are never "someone else's town"
    if ((ex[k] || g.zone[k]) && (g.flags[k] & F.REAL)) { g.flags[k] &= ~F.REAL; if (!g.isWater(k) && g.slope[k] <= 0.2) g.flags[k] |= F.BUILD; }
    // older saves could have zoned the sea before the real coastline was used
    if (g.zone[k] && g.isWater(k)) { g.zone[k] = 0; g.level[k] = 0; g.capOv[k] = 0; }
  }
  if (p.capov) { const cv = unrle(p.capov, N * N); for (let k = 0; k < N * N; k++) g.capOv[k] = cv[k] * 2; }
  if (p.built) g.built.set(unrle(p.built, N * N));
  else { // saves from before the time-lapse: everything built counts from the founding year
    const y0 = Math.max(2, Math.min(255, Math.floor(c.founded) - 1900));
    for (let k = 0; k < N * N; k++) if (g.level[k] && g.zone[k] !== 0) g.built[k] = ex[k] ? 1 : y0;
  }
  c._pending = null;
  g.recomputeBB();
  g.rasterRoads(c.roads);
  g.tally();
  g.computeLandValue(c);
  c.computeStats(world);
  g.version++;
  return true;
}
