// The auto-planner (on by default): keeps a city's water and power ahead of its growth, the way a
// utility would. Every quarter it checks the supply the city will need in a few years, and if that
// falls short it builds the best-value option it can find at real sites around the city: a river
// intake on a real river, a dam in the wettest hills, desalination on the real coast, solar where
// it's sunny, the grid if it's in reach. You can turn it off and plan everything yourself.
import { CATALOG, canBuild, projCost } from './catalog.js';
import { coastDist, nearestRiver } from './geo.js';
import { haversine } from './util.js';

const POWER_PP = 0.001;
const WATER_TYPES = ['intake', 'dam', 'desal', 'bore'];
const POWER_TYPES = ['solar', 'wind', 'gas'];

// candidate points: the centre, rings out to 150 km, the nearest permanent river and the nearest coast
function sites(c) {
  if (c._planSites) return c._planSites;
  const out = [{ lon: c.lon, lat: c.lat }];
  const kx = 111.32 * Math.cos(c.lat * Math.PI / 180), ky = 110.57;
  for (const km of [10, 30, 60, 100, 150]) for (let a = 0; a < 8; a++) {
    const t = (a + (km % 20 ? 0.5 : 0)) * Math.PI / 4;
    out.push({ lon: c.lon + Math.cos(t) * km / kx, lat: c.lat + Math.sin(t) * km / ky });
  }
  const r = nearestRiver(c.lon, c.lat, { perennialOnly: true, cutoffKm: 220 });
  if (r) out.push({ lon: r.lon, lat: r.lat });
  const co = coastDist(c.lon, c.lat);
  if (co.d < 1600) out.push({ lon: co.lon, lat: co.lat });
  return (c._planSites = out);
}

function check(c, type, site) {
  const d = CATALOG[type];
  if (site) {
    if (haversine(c.lon, c.lat, site.lon, site.lat) > d.maxKm) return null;
    const ev = d.evaluate ? d.evaluate(c, site) : {};
    if (!ev || ev.error) return null;
    return { ...ev, cost: projCost(c, type, site) };
  }
  return { cost: projCost(c, type) };
}

// pick the option with the most supply per dollar (upkeep counted over ~10 years); returns {type, site, data} or null
function best(c, world, types, key, policies) {
  const challenge = world.settings.challenge;
  let top = null;
  const consider = (type, site, ev, amount) => {
    if (!ev || !(amount > 0)) return;
    if (canBuild(c, type, challenge)) return;
    if (challenge && !c.canAfford(world, ev.cost)) return;
    const d = CATALOG[type];
    const opex = typeof d.opex === 'function' ? d.opex(c, { km: site ? haversine(c.lon, c.lat, site.lon, site.lat) : 0 }) : d.opex || 0;
    let score = amount / (ev.cost + opex * 10 + 1);
    if (type === 'bore' && ev.stock) score *= c.pop < 3000 ? 0.35 : 0.08;   // fossil water runs out: a stopgap for a camp only
    if (type === 'desal') score *= 0.8;               // power-hungry
    if (type === 'gas') score *= 0.7;                 // fuel bills (and the planet)
    if (!top || score > top.score) top = { score, type, site, ev };
  };
  for (const type of types) {
    const d = CATALOG[type];
    if (d.place === 'site') for (const s of sites(c)) { const ev = check(c, type, s); consider(type, s, ev, ev?.[key]); }
  }
  for (const [type, amount, data] of policies) consider(type, null, check(c, type, null), amount, data);
  if (!top) return null;
  const data = {};
  for (const k of ['gl', 'mw', 'jobs', 'stock', 'km']) if (top.ev[k] != null) data[k] = top.ev[k];
  for (const [type, , extra] of policies) if (type === top.type && extra) Object.assign(data, extra);
  return { type: top.type, site: top.site, data };
}

export function autoPlan(c, world) {
  const s = c.stats;
  if (!s || !s.caps) return;
  // plan for where the city is heading, a few years out
  const horizon = Math.max(c.pop, s.target || 0) * 1.3 + 2500;
  const built = c.underConstruction();
  const needGL = horizon * c.waterPP + (s.indWater || 0) * 1.1 - (s.water + built.water);
  if (needGL > 0) {
    const pick = best(c, world, WATER_TYPES, 'gl', c.pop > 20000 ? [['recycle', s.water * 0.25]] : []);
    if (pick) { c.startProject(world, pick.type, pick.site, pick.data); return true; }
  }
  const needMW = horizon * POWER_PP + (s.indPower || 0) * 1.1 - (s.power + built.power);
  if (needMW > 0) {
    const pol = [];
    if (c.gridLink) pol.push(['gridlink', CATALOG.gridlink.mw, { km: c.gridLink.km }]);
    if (needMW < 40 || c.pop < 8000) pol.push(['genset', CATALOG.genset.mw * 0.6]);
    const pick = best(c, world, POWER_TYPES, 'mw', pol);
    if (pick) { c.startProject(world, pick.type, pick.site, pick.data); return true; }
  }
  return false;
}
