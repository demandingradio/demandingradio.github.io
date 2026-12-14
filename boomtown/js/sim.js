// The simulation. Real cities follow their country's growth (ABS-style in Australia, UN-style elsewhere);
// player cities grow toward the population their jobs, water, power and housing can support, and every
// migrant they gain comes out of real places (mostly the big, nearby, fast-growing ones in the same country).
import { allPlaces, allRoads, RAILS } from './places.js';
import { WORLD_GROWTH_PATH, COUNTRY_GROWTH } from '../data/countries.js';
import { BORDERS } from '../data/borders.js';
import { Network, LINK_SPEED } from './network.js';
import { Grid, Z, F, N, RES_CAP, COM_CAP } from './city.js';
import { CATALOG, projOpex, federalShare, baseJobs } from './catalog.js';
import { climateAt, coastDist, climateComfort, waterUseFactor, agriIndex, nearbyDraws, countryAt } from './geo.js';
import { fertileBonus, version as paintVer } from './paintres.js';
const paintVersion = () => paintVer;
import { clamp, haversine, fmtPop, ordinal, hash2 } from './util.js';
import { scanRealUrban } from './realurban.js';
import { autoPlan } from './plan.js';

export const START_YEAR = 2026;
const AUS_2026 = 27.9e6;
const GROWTH_PATH = [[2024, 0.02], [2026, 0.015], [2030, 0.0135], [2040, 0.0115], [2050, 0.0095], [2070, 0.0072], [2100, 0.0045], [2200, 0.003]];
export function nationalGrowth(y) {
  for (let i = 1; i < GROWTH_PATH.length; i++) {
    const [y1, g1] = GROWTH_PATH[i - 1], [y2, g2] = GROWTH_PATH[i];
    if (y <= y2) return g1 + (g2 - g1) * clamp((y - y1) / (y2 - y1), 0, 1);
  }
  return 0.003;
}
const pathAt = (path, y) => {
  for (let i = 1; i < path.length; i++) {
    const [y1, g1] = path[i - 1], [y2, g2] = path[i];
    if (y <= y2) return g1 + (g2 - g1) * clamp((y - y1) / (y2 - y1), 0, 1);
  }
  return path[path.length - 1][1];
};
// Outside Australia, a country's growth = the world's (UN-style) rate + its own lead or lag, and that
// lead fades over a few decades (fast-growing countries slow down as they develop; shrinking ones level off).
const W0 = pathAt(WORLD_GROWTH_PATH, START_YEAR);
const CONVERGE_YEARS = 28;
export const countryGrowth = (g0, y) => pathAt(WORLD_GROWTH_PATH, y) + (g0 - W0) * Math.exp(-Math.max(0, y - START_YEAR) / CONVERGE_YEARS);
const natural = y => Math.max(0.0012, 0.0042 - 0.00004 * (y - START_YEAR));
const WATER_PP = 0.00012;    // GL per person per year (≈330 L/day, all uses)
const POWER_PP = 0.001;      // MW average per person (≈1 kW)

export class World {
  constructor() {
    this.places = allPlaces();
    this.net = new Network(this.places, allRoads(), RAILS);
    this.t = START_YEAR;     // fractional years
    this.cities = [];
    this.news = [];
    this.settings = { challenge: false };  // god mode by default: free and unlocked; Challenge turns the budget on
    // bring every place to 2026 at its recent growth (damped)
    for (const p of this.places) {
      p.pop0 = p.pop;
      p.g = clamp(p.growth ?? 0.008, -0.03, 0.06);
      p.pop = p.pop * Math.pow(1 + p.g * 0.75, START_YEAR - (p.popYear || 2021));
      p.base = p.pop;  // what it would be without you (tracked alongside)
      p.lost = 0;
    }
    const sum = this.places.reduce((s, p) => s + (p.a3 === 'AUS' ? p.pop : 0), 0);
    this.rest = Math.max(1.5e6, AUS_2026 - sum);
    this.restBase = this.rest;
    this.earth = 8.23e9;     // everyone on Earth (UN-style), for the world table
    // national populations (Natural Earth estimates brought to 2026), grown with each country's rate
    this.nation = {};
    for (const [a3, , , pop, py] of BORDERS) if (pop && a3 !== 'AUS') {
      const g = clamp(COUNTRY_GROWTH[a3]?.[0] ?? 0.01, -0.03, 0.06);
      this.nation[a3] = (this.nation[a3] || 0) + pop * Math.pow(1 + g * 0.75, START_YEAR - py);
    }
    this.scaleYear = -1;
  }
  get year() { return Math.floor(this.t); }
  get month() { return Math.floor((this.t - Math.floor(this.t)) * 12 + 1e-6); }
  // everyone in a country: Australia = its mapped towns + the unmapped rest; elsewhere the national
  // estimate. Your cities there are counted (founded ones add to it, adopted ones are already in it).
  totalPop(a3 = 'AUS') {
    let s = 0;
    if (a3 === 'AUS' || !this.nation[a3]) {
      s = a3 === 'AUS' ? this.rest : 0;
      for (const p of this.places) if (!p.adoptedBy && p.a3 === a3) s += p.pop;
      for (const c of this.cities) if (c.a3 === a3) s += c.pop;
      return s;
    }
    s = this.nation[a3];
    // a founded city's people mostly moved from elsewhere in the country (already counted); ~20% came from overseas
    for (const c of this.cities) if (c.a3 === a3 && !c.adopted) s += c.pop * 0.2;
    return s;
  }
  countryName(a3) { return a3 === 'AUS' ? 'Australia' : this.places.find(p => p.a3 === a3)?.country || a3; }

  log(text, kind = 'info', city = null) {
    const item = { t: this.t, text, kind, city: city?.id };
    this.news.unshift(item);
    if (this.news.length > 120) this.news.pop();
    this.onNews?.(item);
  }

  // ranking of everything with a population in one country (null = the whole world)
  ranking(a3 = null) {
    const rows = this.places.filter(p => !p.adoptedBy && (!a3 || p.a3 === a3)).map(p => ({ name: p.name, pop: p.pop, place: p, kind: p.kind, a3: p.a3 }));
    for (const c of this.cities) if (!a3 || c.a3 === a3) rows.push({ name: c.name, pop: c.pop, city: c, kind: 'player', a3: c.a3 });
    rows.sort((a, b) => b.pop - a.pop);
    return rows;
  }
  // rank within its country, without sorting everything
  rankOf(c, world = false) {
    let n = 1;
    for (const p of this.places) if (!p.adoptedBy && (world || p.a3 === c.a3) && p.pop > c.pop) n++;
    for (const o of this.cities) if (o !== c && (world || o.a3 === c.a3) && o.pop > c.pop) n++;
    return n;
  }

  // ---------------- time
  stepMonth() {
    const y = this.t;
    if (Math.floor(y) !== this.scaleYear) this.yearly();
    // real places
    const G = nationalGrowth(y);
    for (const p of this.places) {
      if (p.adoptedBy) continue;
      const g = p.a3 === 'AUS' ? p.g * this.scale : countryGrowth(p.g, y);
      p.pop *= 1 + g / 12;
      p.base *= 1 + g / 12;
    }
    this.rest *= 1 + 0.006 * (G / 0.015) / 12;
    this.earth *= 1 + pathAt(WORLD_GROWTH_PATH, y) / 12;
    for (const a3 in this.nation) this.nation[a3] *= 1 + countryGrowth(clamp(COUNTRY_GROWTH[a3]?.[0] ?? 0.01, -0.03, 0.06), y) / 12;
    // player cities
    for (const c of this.cities) c.stepMonth(this);
    this.t = Math.round((this.t + 1 / 12) * 1200) / 1200;
  }

  yearly() {
    this.scaleYear = Math.floor(this.t);
    const G = nationalGrowth(this.t);
    let w = 0, tot = this.rest;
    for (const p of this.places) if (!p.adoptedBy && p.a3 === 'AUS') { w += p.pop * p.g; tot += p.pop; }
    w += this.rest * 0.006;
    this.scale = clamp(G * tot / Math.max(1, w), 0.2, 2);
    if (this.t > START_YEAR + 0.01) for (const c of this.cities) c.yearly(this);
  }

  // migrants a player city gains (+) or loses (-) come from / go to real places, weighted by size,
  // nearness and how fast they are growing, mostly within the same country. 20% of gains are new
  // arrivals from overseas who were never counted anywhere on the map.
  transfer(city, migrants) {
    if (!migrants) return;
    const share = migrants > 0 ? 0.8 : 1;
    if (!city._weights) {
      let tot = 0;
      city._weights = this.places.map(p => {
        if (p.adoptedBy) return 0;
        const d = haversine(city.lon, city.lat, p.lon, p.lat);
        if (p.a3 !== city.a3 && d > 1500) return 0;
        const v = p.pop * (1 + 4 * Math.exp(-d / 500)) * (0.6 + clamp(p.g * 25, 0, 1)) * (p.a3 === city.a3 ? 1 : 0.03);
        tot += v; return v;
      });
      city._wsum = tot;
    }
    const total = migrants * share;
    this.places.forEach((p, i) => {
      const w = city._weights[i];
      if (!w) return;
      const n = total * w / city._wsum;
      p.pop = Math.max(50, p.pop - n);
      p.lost += n;
      city.lost[p.id] = (city.lost[p.id] || 0) + n;
    });
  }

  // ---------------- creating cities
  foundCity(name, lon, lat) {
    const c = new City(this, name, lon, lat, null);
    this.cities.push(c);
    return c;
  }
  adoptPlace(place, name) {
    const c = new City(this, name || place.name, place.lon, place.lat, place);
    place.adoptedBy = c.id;
    this.cities.push(c);
    this.resetMigration(); // the adopted town stops being a source of migrants for everyone else
    return c;
  }
  resetMigration() { for (const c of this.cities) c._weights = null; }
  // bulldoze a player city: an adopted town goes back to being a real place; migrants go home
  removeCity(c) {
    this.cities = this.cities.filter(x => x !== c);
    const byId = id => this.places.find(x => x.id === id);
    if (c.adopted) { const p = byId(c.adopted); if (p) { p.adoptedBy = null; p.pop = c.pop; } }
    else for (const [id, n] of Object.entries(c.lost)) { const p = byId(id); if (p) { p.pop += n; p.lost -= n; } }
    this.resetMigration();
  }
}

let cityIds = 0;
// which tropical storm (if any) a coast here gets: the real cyclone basins (none in the South Atlantic
// or the eastern South Pacific; nothing within 6 degrees of the equator)
export function stormName(lon, lat) {
  const a = Math.abs(lat);
  if (a < 6 || a > 32) return null;
  if (lat > 0) return lon < -20 ? 'hurricane' : lon > 100 ? 'typhoon' : lon > 45 ? 'cyclone' : null;
  return lon > 30 || lon < -140 ? 'tropical cyclone' : null;
}

export class City {
  // farming hinterland: climate plus any fertile land painted within 60 km
  get agri() {
    if (this._agriV !== paintVersion()) { this._agriV = paintVersion(); this._agri = this.agriBase + fertileBonus(this.lon, this.lat); }
    return this._agri;
  }
  constructor(world, name, lon, lat, place) {
    this.id = 'c' + Date.now().toString(36) + (cityIds++);
    this.name = name; this.lon = lon; this.lat = lat;
    this.founded = world.t;
    this.adopted = place ? place.id : null;
    const ct = place ? { a3: place.a3, name: place.country } : countryAt(lon, lat);
    this.a3 = ct?.a3 || 'XXX'; this.country = ct?.name || 'unclaimed land';
    this.pop = place ? place.pop : 500;
    this.pop0 = this.pop;
    this.grid = new Grid(lon, lat);
    this.projects = [];
    this.roads = [];
    this.treasury = place ? 600 : 2500;  // $M — a federal nation-building grant to get started
    this.tax = 1; this.service = 1;
    this.autoZone = true;
    this.autoPlan = true;   // the auto-planner keeps water and power ahead of growth (js/plan.js)
    this.hist = [];
    this.lost = {};
    this.milestones = {};
    this.events = [];
    this.inherit = place ? {
      airport: { intl: 3, major: 2, regional: 1 }[place.airport] || 0,
      port: !!place.port, rail: !!place.rail, grid: place.grid,
    } : { airport: 0, port: false, rail: false, grid: 'none' };
    this.stats = {};
    this.rng = hash2(Math.round(lon * 1000), Math.round(lat * 1000));
    this.cl = climateAt(lon, lat) || { rain: 500, tmax: 30, tmin: 5, coastKm: 100, elev: 100, srad: 18000, seas: 50, tmean: 18, riverKm: 100 };
    this.elev = this.cl.elev;
    this.agriBase = agriIndex(this.cl);   // the climate's own farming potential; painted farmland adds to it (get agri)
    this.comfort = climateComfort(this.cl);
    this.waterPP = WATER_PP * waterUseFactor(this.cl);
    this.coastKm = coastDist(lon, lat).d;
    this.coastal = this.coastKm < 4;
    // pull of famous sights within reach (scaled by airport tier each month for tourism jobs)
    this.drawPull = nearbyDraws(lon, lat, 450).reduce((s, d) => s + d.strength * 700 * Math.exp(-d.d / 220), 0);
    this.legacy = 0;
    this.needsCalib = !!place;
    this.refreshLinks(world);
  }

  // ---- load terrain + find the real town, then lay out the starting city
  async prepare(world, restoring = false) {
    const g = this.grid;
    // scan the real map out to 26 km: neighbouring towns become no-go land, and water gets its true shape
    const [, real] = await Promise.all([g.loadTerrain(), world.tileTemplate ? scanRealUrban(g, world.tileTemplate, 26).catch(() => null) : null]);
    this.real = real;
    g.blockReal = true;
    if (real) {
      for (let k = 0; k < N * N; k++) if (real.urban[k]) g.flags[k] |= F.REAL;
      g.applyWater(real.water, real.covered);
    }
    if (!restoring) this.seed(world);
  }

  // ---- first-time setup once terrain has loaded
  seed(world) {
    const g = this.grid;
    let c = (N / 2) * N + N / 2;
    if (this.adopted) this.seedExisting();
    else {
      // a new town: a main street cross and a small town centre, on the nearest flat dry land
      if (!g.buildable(c)) {
        let bd = 1e9;
        for (let k = 0; k < N * N; k++) if (g.buildable(k)) { const d = g.kmFromCentre(k); if (d < bd) { bd = d; c = k; } }
      }
      const [lon, lat] = g.centre(...g.xy(c));
      const dx = 2200 / g.kx, dy = 2200 / g.ky;
      const clipLine = pts => {
        const out = [];
        for (const p of pts) { const k = g.cellAt(p[0], p[1]); if (k < 0 || g.isWater(k)) break; out.push(p); }
        return out;
      };
      const seg = (ax, ay) => {
        const pts = [];
        for (let s = 0; s <= 10; s++) pts.push([lon + ax * s / 10, lat + ay * s / 10]);
        return clipLine(pts);
      };
      for (const [ax, ay] of [[dx, 0], [-dx, 0], [0, dy], [0, -dy]]) {
        const pts = seg(ax, ay);
        if (pts.length > 1) this.roads.push({ type: 'avenue', pts, km: 2.2 * (pts.length - 1) / 10, cost: 0 });
      }
      g.paint(c, 1, Z.COM);
      for (let r = 2; r <= 5; r++) {
        const [ci, cj] = g.xy(c);
        for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) {
          const k = (cj + dj) * N + ci + di;
          if (!g.zone[k] && di * di + dj * dj <= r * r + r) g.setZone(k, hash2(k, 9) < 0.06 ? Z.PARK : Z.RES);
        }
      }
      g.paint(c + 7 * N + 6, 1, Z.IND);
      // the access road to the nearest highway
      if (this.access && this.access.road && this.access.km > 2) {
        this.roads.push({ type: 'access', pts: [[lon, lat], [this.access.lon, this.access.lat]], km: this.access.km, cost: 0 });
      }
      g.rasterRoads(this.roads);
      g.tally();
      g.computeLandValue(this);
      g.develop(Z.RES, this.pop * 1.15, this.pop, world.t);
      g.develop(Z.COM, 200, this.pop, world.t);
    }
    g.rasterRoads(this.roads);
    g.tally();
    g.computeLandValue(this);
    this.computeStats(world);
    if (this.needsCalib) this.calibrate(world);
  }

  // the real town as it stands: its real built-up cells, densities fitted to its real population
  seedExisting() {
    const g = this.grid, P = this.pop;
    // the town is the patch of real built-up cells joined to its centre (gaps of a cell allowed);
    // other real towns nearby stay off-limits
    const isReal = k => (g.flags[k] & F.REAL) && !g.isWater(k);
    let start = -1, bd = 1e9;
    for (let k = 0; k < N * N; k++) if (isReal(k)) { const d = g.kmFromCentre(k); if (d < bd) { bd = d; start = k; } }
    const real = [];
    if (start >= 0 && bd < 4) {
      const seen = new Uint8Array(N * N), queue = [start];
      seen[start] = 1;
      while (queue.length) {
        const k = queue.pop(), [i, j] = g.xy(k);
        real.push([k, g.kmFromCentre(k)]);
        for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) {
          const a = i + di, b = j + dj;
          if (a < 0 || b < 0 || a >= N || b >= N) continue;
          const q = b * N + a;
          if (!seen[q] && isReal(q)) { seen[q] = 1; queue.push(q); }
        }
      }
    }
    for (const [k] of real) { g.flags[k] &= ~F.REAL; g.flags[k] |= F.BUILD; }
    // fall back to (or top up with) the nearest buildable land if the map data is thin
    const needCells = P / 240;
    if (real.length < needCells) {
      const extra = [];
      for (let k = 0; k < N * N; k++) if (g.buildable(k) && !(g.flags[k] & F.REAL)) extra.push([k, g.kmFromCentre(k)]);
      extra.sort((a, b) => a[1] - b[1]);
      for (const e of extra.slice(0, Math.ceil(needCells - real.length))) real.push(e);
    }
    real.sort((a, b) => a[1] - b[1]);
    const lu = this.real?.urban;
    // jobs space: real commercial land-use, else the central cells
    let comNeed = P * 0.17, indNeed = P * 0.03;
    for (const [k] of real) {
      const cls = lu ? lu[k] : 1;
      if (cls === 2 && comNeed > 0) { g.zone[k] = Z.COM; g.level[k] = 3; comNeed -= COM_CAP[3]; }
      else if (cls === 3 && indNeed > 0) { g.zone[k] = Z.IND; g.level[k] = 2; indNeed -= 200; }
    }
    for (const [k] of real) { if (comNeed <= 0) break; if (!g.zone[k]) { g.zone[k] = Z.COM; g.level[k] = 3; comNeed -= COM_CAP[3]; } }
    for (let a = real.length - 1; a >= 0 && indNeed > 0; a--) { const k = real[a][0]; if (!g.zone[k]) { g.zone[k] = Z.IND; g.level[k] = 2; indNeed -= 200; } }
    // housing: spread the real population over the real footprint at its real density
    const res = real.filter(([k]) => !g.zone[k]).map(([k]) => k);
    const want = P * 1.05;
    const avg = want / Math.max(1, res.length);
    for (const k of res) { g.zone[k] = Z.RES; g.level[k] = 2; }
    if (avg <= RES_CAP[2]) for (const k of res) g.capOv[k] = Math.max(20, Math.round(avg));
    else {
      let cap = res.length * RES_CAP[2];
      for (let lvl = 3; lvl <= 5 && cap < want; lvl++) for (const k of res) { if (cap >= want) break; if (g.level[k] === lvl - 1 && !(g.flags[k] & F.STEEP)) { cap += RES_CAP[lvl] - RES_CAP[lvl - 1]; g.level[k] = lvl; } }
    }
    for (const [k] of real) { g.flags[k] |= F.EXIST | F.BUILD; g.built[k] = 1; }
    g.recomputeBB();
  }

  // ---- links to the national network (recomputed whenever transport changes)
  refreshLinks(world) {
    const net = world.net;
    const attach = [];
    this.access = null;
    if (this.adopted) {
      attach.push({ i: net.index.get(this.adopted), h: 0 });
    } else {
      const r = net.nearestRoad(this.lon, this.lat);
      if (r.d <= 60) {
        const p = world.places[r.i], q = world.places[r.j];
        const along = haversine(p.lon, p.lat, q.lon, q.lat) * 1.2;
        const hAcc = (r.d * 1.3) / LINK_SPEED.local;
        attach.push({ i: r.i, h: hAcc + along * r.t / LINK_SPEED.road }, { i: r.j, h: hAcc + along * (1 - r.t) / LINK_SPEED.road });
        this.access = { road: true, km: r.d * 1.3, lon: r.lon, lat: r.lat, label: 'local road' };
      } else {
        const np = net.nearestPlace(this.lon, this.lat);
        attach.push({ i: np.i, h: np.d * 1.4 / LINK_SPEED.track });
        this.access = { road: false, km: np.d * 1.4, lon: np.place.lon, lat: np.place.lat, label: 'unsealed track to ' + np.place.name };
      }
    }
    // player-built regional links
    let rail = this.inherit.rail, freight = this.inherit.rail || this.inherit.port ? 1 : 0;
    for (const r of this.roads) {
      const def = CATALOG[r.type];
      if (!def?.regional && r.type !== 'motorway') continue;
      const end = r.pts[r.pts.length - 1], start = r.pts[0];
      const hit = [end, start].map(p => net.nearestPlace(p[0], p[1], q => !def.rail || q.rail)).find(h => h && h.d <= 20);
      const other = world.cities.find(o => o !== this && [end, start].some(p => haversine(p[0], p[1], o.lon, o.lat) < 12));
      const h = r.km / (def.speed || 100) + 0.15;
      if (hit) { attach.push({ i: hit.i, h }); r.joins = hit.place.name; }
      else if (other) { for (const a of other._attach || []) attach.push({ i: a.i, h: h + a.h }); r.joins = other.name; }
      else r.joins = null;
      if (def.rail && r.joins) rail = true;
    }
    this._attach = attach;
    this.hasRail = rail;
    this.hasPort = this.inherit.port || this.hasActive('port');
    this.airTier = Math.max(this.inherit.airport, this.tierOf(['airport', 'airport2', 'airport3']));
    const { best, ground } = net.travelFrom(this, attach, this.airTier);
    this.travel = best; this.ground = ground;
    // indicators
    let A = 0, commute = 0, near50 = Infinity, capH = Infinity;
    world.places.forEach((p, i) => {
      if (p.adoptedBy === this.id) return;
      const t = best[i];
      A += p.pop / 1e6 * Math.exp(-t / 2.5);
      if (ground[i] < 2.5) commute += p.pop * 0.035 * Math.exp(-ground[i] / 0.5);
      if (p.pop >= 50000 && ground[i] < near50) near50 = ground[i];
      if (p.kind === 'capital' && t < capH) capH = t;
    });
    this.conn = clamp(Math.log10(1 + A / 0.3) / Math.log10(31), 0, 1);
    this.commuteJobs = commute;
    this.isolation = clamp((near50 - 2) / 8, 0, 1);
    this.capitalHours = capH;
    this.hasRoad = !!(this.adopted || this.access?.road || this.roads.some(r => CATALOG[r.type]?.regional && !CATALOG[r.type].rail && r.joins));
    this.freight = clamp(freight + (rail ? 0.6 : 0) + (this.hasPort ? 0.6 : 0) + (this.hasRoad ? 0.3 : 0), 0, 1);
    // electricity grid in reach
    const gp = net.nearestPlace(this.lon, this.lat, q => q.grid && q.grid !== 'local' && q.adoptedBy !== this.id);
    // (a transmission line is only realistic up to ~600 km, and not across open ocean)
    this.gridLink = this.inherit.grid && this.inherit.grid !== 'local' && this.inherit.grid !== 'none' ? null : gp && gp.d <= 600 ? { km: gp.d * 1.1, to: gp.place.name } : null;
    // stations & motorway frontage for land value
    const g = this.grid;
    this.stations = [];
    this.motorwayCells = new Set();
    for (const r of this.roads) {
      if (r.type === 'metro') {
        let acc = 0;
        for (let p = 0; p + 1 < r.pts.length; p++) {
          const [x1, y1] = r.pts[p], [x2, y2] = r.pts[p + 1];
          const km = haversine(x1, y1, x2, y2), steps = Math.max(1, Math.ceil(km / 0.2));
          for (let s = 0; s < steps; s++) {
            acc += km / steps;
            if (acc >= 1.2 || (p === 0 && s === 0)) { acc = 0; const k = g.cellAt(x1 + (x2 - x1) * s / steps, y1 + (y2 - y1) * s / steps); if (k >= 0) this.stations.push(g.xy(k)); }
          }
        }
      } else if (r.type === 'motorway') {
        for (const p of r.pts) { const k = g.cellAt(p[0], p[1]); if (k >= 0) this.motorwayCells.add(k); }
      }
    }
    this._weights = null;
  }

  // adopted towns: back-solve their unnamed existing industries so today's population is stable
  calibrate(world) {
    this.needsCalib = false;
    this.legacy = 0;
    // existing utilities sized for the current town with some headroom
    this.inherit.water = this.pop * this.waterPP * 1.4;
    this.inherit.power = this.inherit.grid && this.inherit.grid !== 'local' ? 2000 : this.pop * POWER_PP * 1.4;
    this.inherit.hospitals = Math.max(0, Math.floor(this.pop / 120000));
    // solve for the "existing industries" term (can be negative: a town weaker than its geography
    // suggests) so the economy's resting point is where the town's real trend is heading
    const place = world.places.find(p => p.id === this.adopted);
    const P0 = this.pop;
    const target = P0 * Math.pow(1 + clamp(place?.g ?? 0, -0.01, 0.02) * 0.7, 6);
    const saved = this.grid.stats;
    const restPoint = legacy => {
      this.legacy = legacy;
      let P = P0;
      for (let i = 0; i < 60; i++) {
        this.pop = P;
        this.grid.stats = { ...saved, com: 1e9, ind: 1e9 };
        P = Math.max(100, P + (this.computeStats(world).caps.jobs - P) * 0.5);
      }
      return P;
    };
    let lo = -P0 * 0.5, hi = P0 * 0.6;
    for (let i = 0; i < 28; i++) { const mid = (lo + hi) / 2; if (restPoint(mid) < target) lo = mid; else hi = mid; }
    this.legacy = (lo + hi) / 2;
    this.pop = P0;
    this.grid.stats = saved;
    this.computeStats(world);
  }

  active(type) { return this.projects.filter(p => p.type === type && p.status === 'active'); }
  hasActive(type) { return this.projects.some(p => p.type === type && p.status === 'active'); }
  // highest of a tiered set that is open: tierOf(['uni', 'uni2', 'uni3']) → 0..3
  tierOf(types) { for (let i = types.length; i > 0; i--) if (this.hasActive(types[i - 1])) return i; return 0; }

  // what the city's open projects supply: water and power, export jobs, hospitals, revenue.
  // Residents come first. Projects that draw power or water (desalination pumps, refineries, data
  // centres, factories, hydrogen) share whatever residents leave spare: short of it, a desal plant makes
  // less water and industry runs part-time, instead of the whole city's lights going out.
  supply(P) {
    const drought = this.events.some(e => e.type === 'drought');
    const boom = this.events.find(e => e.type === 'commodity');
    const open = this.projects.filter(p => p.status === 'active');
    // power first (desalination's output depends on it)
    let power = 3 + (this.inherit.power || 0), loadPower = 0;
    for (const p of open) {
      const d = CATALOG[p.type];
      if (p.data.mw) power += p.data.mw;
      if (d.mw && !p.data.mw) power += d.mw;
      if (d.power) loadPower += d.power;
    }
    const powerShare = loadPower ? clamp((power - P * POWER_PP) / loadPower, 0, 1) : 1;
    const s = {
      water: 0.3 + (this.inherit.water || 0), power, powerShare, waterShare: 1, loadPower, loadWater: 0,
      royalty: 0, revenueProj: 0, hospitals: 1 + (this.inherit.hospitals || 0), jobsBy: {}, hostedNeed: 0,
    };
    const industry = [];
    for (const p of open) {
      const d = CATALOG[p.type];
      if (p.data.gl) {
        let gl = p.data.gl;
        if (d.drought && drought) gl *= 0.45;
        if (p.type === 'bore' && p.data.stock) gl *= p.data.left > 0 ? 1 : 0.15;
        if (d.power) gl *= powerShare;
        s.water += gl;
      }
      if (d.water) s.loadWater += d.water;
      if (p.type === 'hospital') s.hospitals += 1;
      let jobs = baseJobs(this, p);
      if (p.type === 'mine') jobs *= (this.freight > 0.5 ? 1 : 0.6) * (boom ? boom.mult : 1);
      if (jobs > 0 && (d.water || d.power)) industry.push(p);
      if (d.hosted) s.hostedNeed += jobs;
      p.jobs = jobs;
      if (jobs) s.jobsBy[p.type] = (s.jobsBy[p.type] || 0) + jobs;
      s.royalty += jobs * (d.royalty || 0) * (p.type === 'mine' && boom ? boom.mult * boom.mult : 1);
      s.revenueProj += d.revenue || 0;
    }
    if (this.hasActive('recycle')) s.water *= 1.25;
    const waterShare = s.loadWater ? clamp((s.water - P * this.waterPP) / s.loadWater, 0, 1) : 1;
    s.waterShare = waterShare;
    // what the projects actually draw, and industry running part-time when short
    s.indPower = 0; s.indWater = 0; s.industryShare = 1;
    for (const p of open) { const d = CATALOG[p.type]; if (d.power) s.indPower += d.power * powerShare; if (d.water) s.indWater += d.water * waterShare; }
    for (const p of industry) {
      const d = CATALOG[p.type];
      const share = Math.min(d.power ? powerShare : 1, d.water ? waterShare : 1);
      s.industryShare = Math.min(s.industryShare, share);
      if (share >= 1) continue;
      const lost = p.jobs * (1 - share);
      s.jobsBy[p.type] -= lost;
      s.royalty -= lost * (d.royalty || 0);
      s.revenueProj -= (d.revenue || 0) * (1 - share);
      p.jobs -= lost;
    }
    return s;
  }

  // what's still being built (so the player can see help is on the way)
  underConstruction() {
    let water = 0, power = 0, jobs = 0;
    for (const p of this.projects) {
      if (p.status !== 'building') continue;
      const d = CATALOG[p.type];
      water += p.data.gl || 0;
      power += p.data.mw || d.mw || 0;
      jobs += baseJobs(this, p);
    }
    return { water, power, jobs };
  }

  // ---- the core model: what population can this city support right now?
  computeStats(world) {
    const g = this.grid, t = g.stats || g.tally();
    const P = Math.max(1, this.pop);
    const sup = this.supply(P);
    const { water, power, indWater, indPower, royalty, revenueProj, hospitals, jobsBy, hostedNeed } = sup;
    const built = this.underConstruction();
    // light industry & local manufacturing want industrial land too
    const lightWant = P * (0.02 + 0.035 * this.freight);
    const indCap = t.ind;
    const hostedRatio = hostedNeed ? clamp(indCap / hostedNeed, 0, 1) : 1;
    let hostedLost = 0;
    for (const p of this.projects) if (p.status === 'active' && CATALOG[p.type].hosted) { hostedLost += p.jobs * (1 - hostedRatio); p.jobs *= hostedRatio; }
    const basicProj = Object.values(jobsBy).reduce((s, v) => s + v, 0) - hostedLost;
    const light = Math.min(Math.max(0, indCap - hostedNeed), lightWant);
    // other basic (export) employment
    const regional = 600 + 3800 * this.isolation;
    const agri = 2600 * this.agri;
    const tourism = this.drawPull * (0.45 + 0.55 * this.airTier / 3) + (this.coastal ? 350 : 0);
    const uniLevel = this.tierOf(['uni', 'uni2', 'uni3']);
    this.uniLevel = uniLevel;
    const sizeF = clamp(Math.log10(P / 20000) / 2, 0, 1);
    const tech = this.active('techpark').length;
    const amen = this.comfort * 0.7 + (this.coastal ? 0.3 : this.coastKm < 20 ? 0.15 : 0);
    const K = clamp(0.25 * sizeF + 0.2 * uniLevel / 3 + 0.2 * this.airTier / 3 + 0.2 * this.conn + 0.15 * amen + 0.12 * tech, 0, 1.2);
    const knowledge = P * (0.012 + 0.085 * K);
    const basic = regional + agri + tourism + basicProj + light + knowledge + this.legacy;
    // local multiplier: bigger cities capture more of their own spending
    const sLocal = 0.45 + 0.18 * clamp(Math.log10(P / 10000) / 2.5, 0, 1);
    const mult = 1 / (1 - sLocal);
    let jobs = basic * mult;
    // offices & shops need commercial floorspace
    const comNeed = (jobs - basic) * 0.55 + knowledge;
    const comShort = Math.max(0, comNeed - t.com);
    jobs -= comShort;
    const jobsCommute = this.commuteJobs;
    const lfpr = 0.5 - 0.06 * clamp(amen, 0, 1);
    const capJobs = (jobs + jobsCommute) / (lfpr * 0.95);
    const waterDemand = P * this.waterPP + indWater;
    const powerDemand = P * POWER_PP + indPower;
    const capWater = Math.max(0, water - indWater) / this.waterPP;
    const capPower = Math.max(0, power - indPower) / POWER_PP;
    const capHouse = t.house * 0.97;
    const unemp = clamp(1 - (jobs + jobsCommute) / (P * lfpr), -0.5, 0.9);
    const vac = 1 - P / Math.max(1, t.house);
    const { q, parts } = this.liveability({ P, t, hospitals, vac, unemp, water, waterDemand, power, powerDemand, uniLevel });
    const caps = { jobs: capJobs, water: capWater * 1.08, power: capPower * 1.05 };
    let lim = 'jobs', target = capJobs;
    for (const k of ['water', 'power']) if (caps[k] < target) { target = caps[k]; lim = k; }
    caps.housing = capHouse;
    this.stats = {
      P, target, caps, limiter: lim, basic, mult, jobs, jobsCommute, lfpr, unemp, comNeed, comShort,
      parts: { regional, agri, tourism, knowledge, light, legacy: this.legacy, projects: basicProj, jobsBy },
      water, waterDemand, power, powerDemand, indWater, indPower, hostedNeed, hostedRatio, lightWant,
      powerShare: sup.powerShare, waterShare: sup.waterShare, industryShare: sup.industryShare, loadPower: sup.loadPower, loadWater: sup.loadWater,
      q, qParts: parts, liveability: Math.round((q - 0.35) / 1.25 * 100), hospitals, royalty, revenueProj, K, vac,
      pending: { water: built.water / this.waterPP, power: built.power / POWER_PP, jobs: built.jobs * mult / (lfpr * 0.95) },
    };
    return this.stats;
  }

  // quality of life: a multiplier on how keen people are to move here, with its itemised reasons
  liveability({ P, t, hospitals, vac, unemp, water, waterDemand, power, powerDemand, uniLevel }) {
    const parts = [];
    const add = (label, v) => { if (Math.abs(v) >= 0.005) parts.push([label, v]); return v; };
    let q = 1;
    q += add('Climate', (this.comfort - 0.65) * 0.55);
    q += add('Coast', this.coastal ? 0.12 : this.coastKm < 20 ? 0.05 : 0);
    q += add('Services spending', (this.service - 1) * 0.3);
    q += add('Hospitals', clamp(hospitals * 150000 / P, 0, 1.2) < 0.85 ? -0.22 * (0.85 - clamp(hospitals * 150000 / P, 0, 1)) / 0.85 : 0.02);
    q += add('Connections', (this.conn - 0.4) * 0.3);
    q += add('Taxes', (1 - this.tax) * 0.35);
    q += add('Housing', vac < 0.02 ? -0.1 : vac < 0.08 ? 0.03 : 0);
    q += add('Unemployment', -0.6 * Math.max(0, unemp - 0.06));
    q += add('Water restrictions', waterDemand > water ? -0.35 * clamp((waterDemand - water) / waterDemand, 0, 1) - 0.04 : 0);
    q += add('Blackouts', powerDemand > power ? -0.45 * clamp((powerDemand - power) / powerDemand, 0, 1) - 0.05 : 0);
    q += add('Culture & sport', this.active('stadium').length * 0.05 + uniLevel * 0.025);
    q += add('Big-city buzz', clamp(Math.log10(P / 100000), 0, 1) * 0.08);
    q += add('Parks', clamp((t.park / Math.max(20, t.devCells) - 0.04) * 1.5, -0.06, 0.06));
    for (const e of this.events) if (e.qol) q += add(e.label, e.qol);
    if (this.debtStress) q += add('Council debt', -0.08);
    return { q: clamp(q, 0.35, 1.6), parts };
  }

  // ---- monthly step
  stepMonth(world) {
    const g = this.grid;
    if (!g.ready) return;
    const t = world.t;
    const s = this.computeStats(world);
    const P = this.pop;
    // migration toward the supportable population
    const gap = s.target / P - 1;
    let mig = gap > 0 ? s.q * 0.11 * (1 - Math.exp(-gap * 2.5)) : Math.max(-0.12, 0.1 * gap);
    if (P < 3000 && gap > 0.05) mig += 180 / P; // frontier pull: a camp grows by word of mouth
    const nat = natural(t) + (mig > 0.04 ? 0.003 : 0);
    let want = P * (nat + mig) / 12;
    // developers build ahead of demand (look ~1 year out, close the gap over ~6 months)
    const growth = clamp(nat + mig, -0.1, 0.25);
    const houseTarget = Math.min(s.target * 1.03, P * (1 + Math.max(0, growth))) * 1.05;
    const conCap = Math.max(450, P * 0.1 / 12);
    const needR = clamp((houseTarget - g.stats.house) / 6, 0, conCap);
    if (this.autoZone) {
      const freeCap = g.stats.freeR * 220;
      if (freeCap < needR * 8) {
        const got = g.autoZone(Z.RES, Math.ceil((needR * 10 - freeCap) / 220) + 2);
        // boxed in (steep hills, water, other towns): run an avenue out to the nearest open flat land
        if (!got && !freeCap && needR > 0 && (this._reachAt || 0) <= t) this.reachForLand(world);
      }
    }
    g.develop(Z.RES, needR, P, t);
    const needC = clamp((s.comNeed * 1.06 - g.stats.com) / 5, 0, Math.max(200, conCap * 0.4));
    if (needC > 0) {
      if (this.autoZone && !this.hasFreeZone(Z.COM)) g.autoZone(Z.COM, Math.ceil(needC / 300) + 1);
      g.develop(Z.COM, needC, P, t);
    }
    const needI = clamp((s.hostedNeed + s.lightWant - g.stats.ind) / 6, 0, Math.max(120, conCap * 0.25));
    if (needI > 0) {
      if (this.autoZone && !this.hasFreeZone(Z.IND)) g.autoZone(Z.IND, Math.ceil(needI / 150) + 1);
      g.develop(Z.IND, needI, P, t);
    }
    const st = g.tally();
    // people arrive only into vacant homes
    const room = st.house * 0.97 - P;
    if (want > 0) want = Math.min(want, Math.max(0, room));
    else if (room < 0) want = Math.min(want, room * 0.3);
    if (room < -P * 0.02) want = Math.min(want, room * 0.2); // lost homes: people must leave
    const natPart = P * nat / 12;
    const migrants = want - Math.min(natPart, want > 0 ? natPart : 0);
    this.pop = Math.max(50, P + want);
    world.transfer(this, migrants);
    this.monthMig = migrants; this.monthGrowth = want;
    // decline: empty homes get knocked down slowly
    if (st.house > this.pop * 1.25 && this.pop < s.target) g.decline(Z.RES, (st.house - this.pop * 1.2) * 0.05, t);
    else if (st.house > this.pop * 1.25) g.decline(Z.RES, (st.house - this.pop * 1.2) * 0.08, t);
    // land values a few times a year
    if (Math.round(t * 12) % 3 === 0) g.computeLandValue(this);
    this.money(world, s);
    // plan before this month's openings, so stats and "under construction" agree
    if (this.autoPlan && Math.round(t * 12) % 3 === 1) autoPlan(this, world);
    this.progressProjects(world);
    // bores in the arid zone drain their fossil aquifer
    for (const p of this.active('bore')) if (p.data.stock) {
      const before = p.data.left;
      p.data.left = Math.max(0, p.data.left - p.data.gl / 12);
      if (before > 0 && p.data.left <= 0) world.log(`${this.name}: a bore field has pumped its aquifer dry. Yield has collapsed.`, 'bad', this);
      else if (before > p.data.stock * 0.2 && p.data.left <= p.data.stock * 0.2) world.log(`${this.name}: a bore field is down to its last 20% of groundwater.`, 'warn', this);
    }
    this.checkMilestones(world);
  }
  hasFreeZone(z) { return this.grid.hasFree(z); }

  budgetNow(s = this.stats) {
    const levy = Math.max(0, this.monthGrowth || 0) * 12 * 0.012; // stamp duty & developer charges on newcomers
    const rev = this.pop * 0.0026 * this.tax + (s.royalty || 0) + (s.revenueProj || 0) + levy;
    const svc = this.pop * 0.0019 * this.service;
    let opex = 0;
    for (const p of this.projects) if (p.status === 'active') opex += projOpex(this, p);
    for (const r of this.roads) opex += (CATALOG[r.type]?.maint || 0) * r.km;
    const interest = Math.max(0, -this.treasury) * 0.04;
    return { rev, levy, svc, opex, interest, net: rev - svc - opex - interest };
  }
  money(world, s) {
    this.budget = this.budgetNow(s);
    const { rev, net } = this.budget;
    if (!world.settings.challenge) { this.treasury = Math.max(this.treasury, 1e7); return; }
    this.treasury += net / 12;
    this.debtLimit = 400 + rev * 6;
    this.debtStress = this.treasury < -this.debtLimit * 0.6;
  }
  canAfford(world, cost) { return !world.settings.challenge || this.treasury - (cost - federalShare(cost)) >= -this.debtLimitNow(); }
  debtLimitNow() { return this.debtLimit || 400 + this.pop * 0.0024 * 6; }

  progressProjects(world) {
    for (const p of this.projects) {
      if (p.status === 'building' && world.t >= p.done - 1e-6) {
        p.status = 'active';
        const d = CATALOG[p.type];
        world.log(`${this.name}: ${d.name} is open.`, 'good', this);
        if (['airport', 'airport2', 'airport3', 'port'].includes(p.type)) this.refreshLinks(world);
      }
      if (p.type === 'mine' && p.status === 'active' && world.t > p.done + p.data.life) {
        p.status = 'closed';
        world.log(`${this.name}: the ${p.data.deposit} mine is worked out and has closed.`, 'bad', this);
      }
    }
  }

  // who pays "nation-building" money, for messages
  capitalName() { return this.a3 === 'AUS' ? 'Canberra' : 'The national government'; }

  checkMilestones(world) {
    const marks = [5000, 10000, 25000, 50000, 100000, 250000, 500000, 1000000, 2000000, 3000000, 5000000];
    const grants = { 50000: 200, 100000: 400, 250000: 800, 500000: 1500, 1000000: 3000, 2000000: 4000 };
    for (const m of marks) {
      if (this.pop >= m && !this.milestones[m]) {
        this.milestones[m] = world.t;
        if (this.pop0 >= m) continue;
        let msg = `${this.name} has reached ${fmtPop(m)} people!`;
        if (grants[m] && world.settings.challenge) {
          this.treasury += grants[m];
          msg += ` ${this.capitalName()} sends a $${grants[m] >= 1000 ? grants[m] / 1000 + 'B' : grants[m] + 'M'} city-building grant.`;
        }
        world.log(msg, 'milestone', this);
      }
    }
  }

  yearly(world) {
    const s = this.stats;
    this.hist.push({ y: world.year - 1, pop: Math.round(this.pop), jobs: Math.round((s.jobs || 0) + (s.jobsCommute || 0)), unemp: s.unemp, q: s.q, treasury: this.treasury, target: s.target });
    // rank changes
    const rank = world.rankOf(this);
    if (this.lastRank && rank < this.lastRank) {
      const rows = world.ranking(this.a3);
      const passed = rows[rank]; // the one now just below us
      if (rank <= 40 && passed) world.log(`${this.name} overtakes ${passed.name} to become ${this.country}'s ${ordinal(rank)} largest city.`, 'milestone', this);
    }
    this.lastRank = rank;
    const wr = this.pop > 2e6 ? world.rankOf(this, true) : 999;
    for (const top of [100, 50, 20, 10, 1]) if (wr <= top && !(this.milestones['w' + top])) {
      this.milestones['w' + top] = world.t;
      world.log(top === 1 ? `${this.name} is now the largest city on Earth.` : `${this.name} is now one of the ${top} largest cities on Earth.`, 'milestone', this);
      break;
    }
    // events
    this.events = this.events.filter(e => (e.until > world.t + 1e-6) || (e.type === 'commodity' && e.until > world.t));
    const r = Math.random();
    if (!this.events.some(e => e.type === 'drought') && this.cl.rain < 1000 && Math.random() < 0.07) {
      const yrs = 2 + Math.floor(Math.random() * 3);
      this.events.push({ type: 'drought', until: world.t + yrs, label: 'Drought' });
      if (this.projects.some(p => p.status === 'active' && CATALOG[p.type].drought)) world.log(`${this.name}: a ${yrs}-year drought begins. Dams and rivers drop to 45% of normal.`, 'warn', this);
    }
    if (this.active('mine').length && !this.events.some(e => e.type === 'commodity') && r < 0.16) {
      const boom = r < 0.08;
      this.events.push({ type: 'commodity', until: world.t + 3, mult: boom ? 1.3 : 0.65, label: boom ? 'Commodity boom' : 'Commodity bust', qol: boom ? 0.02 : -0.03 });
      world.log(`${this.name}: ${boom ? 'a commodity price boom: mines are hiring and royalties surge.' : 'commodity prices crash: mines lay off workers.'}`, boom ? 'good' : 'bad', this);
    }
    const pay = cost => { if (world.settings.challenge) this.treasury -= cost; return world.settings.challenge ? ` Repairs cost $${Math.round(cost)}M.` : ''; };
    const storm = stormName(this.lon, this.lat);
    if (storm && this.coastKm < 60 && this.cl.tmin > 10 && Math.random() < 0.12) {
      this.events.push({ type: 'cyclone', until: world.t + 1, label: storm[0].toUpperCase() + storm.slice(1) + ' recovery', qol: -0.04 });
      world.log(`${this.name}: a ${storm} hits.${pay(this.pop * 0.0015)}`, 'bad', this);
    }
    if (this.cl.rain > 350 && this.cl.rain < 1300 && this.cl.tmax > 24 && Math.random() < 0.05) {
      world.log(`${this.name}: ${this.a3 === 'AUS' ? 'bushfires' : 'wildfires'} on the city fringe.${pay(this.pop * 0.0006)}`, 'bad', this);
    }
    if (this.cl.tmin < -12 && Math.random() < 0.07) {
      this.events.push({ type: 'winter', until: world.t + 0.5, label: 'Brutal winter', qol: -0.02 });
      world.log(`${this.name}: a brutal winter (${Math.round(this.cl.tmin - 10)}°C). Pipes burst and the roads close.`, 'warn', this);
    }
    if (this.cl.tmax > 34 && Math.random() < 0.08) {
      this.events.push({ type: 'heat', until: world.t + 1, label: 'Record heatwave', qol: -0.025 });
      world.log(`${this.name}: a record heatwave (${Math.round(this.cl.tmax + 9)}°C). Some residents question the move.`, 'warn', this);
    }
  }

  // ---- building things
  startProject(world, type, site = null, data = {}) {
    const d = CATALOG[type];
    const cost = typeof d.cost === 'function' ? d.cost(this, site || this) : 0;
    const p = {
      id: 'p' + Math.random().toString(36).slice(2, 8), type, lon: site?.lon, lat: site?.lat,
      km: site ? haversine(this.lon, this.lat, site.lon, site.lat) : 0,
      cost, start: world.t, done: world.t + (d.years || 0), status: d.years ? 'building' : 'active', data: { ...data },
    };
    if (p.data.stock) p.data.left = p.data.stock;
    const fed = federalShare(cost);
    if (!!world.settings.challenge) this.treasury -= cost - fed;
    if (fed && world.settings.challenge) world.log(`${this.name}: ${this.capitalName()} chips in $${(fed / 1000).toFixed(1)}B as a nation-building project.`, 'good', this);
    this.projects.push(p);
    if (p.status === 'active') world.log(`${this.name}: ${d.name} is open.`, 'good', this);
    else world.log(`${this.name}: construction starts on a ${d.name.toLowerCase()} (${d.years} yr).`, 'info', this);
    if (['airport', 'port'].includes(type)) this.refreshLinks(world);
    return p;
  }
  // a street out to the closest buildable, unclaimed land, so growth can jump a ridge or a gully
  reachForLand(world) {
    const g = this.grid;
    this._reachAt = world.t + 1;   // try at most once a year
    let from = -1, to = -1, bd = Infinity;
    const roads = [];
    for (let k = 0; k < N * N; k++) if (g.flags[k] & F.ROAD || (g.zone[k] && g.zone[k] !== Z.PARK)) roads.push(k);
    if (!roads.length) return false;
    // nearest open buildable cell to any of our road/zone cells (coarse sample of our cells)
    const step = Math.max(1, Math.floor(roads.length / 400));
    for (let k = 0; k < N * N; k++) {
      if (g.zone[k] || !g.buildable(k) || g.near[k] <= 2) continue;
      const [i, j] = g.xy(k);
      for (let a = 0; a < roads.length; a += step) {
        const [ri, rj] = g.xy(roads[a]);
        const d = (i - ri) ** 2 + (j - rj) ** 2;
        if (d < bd) { bd = d; from = roads[a]; to = k; }
      }
    }
    if (to < 0 || bd > 40 * 40) return false;   // nothing within 10 km
    const [x1, y1] = g.centre(...g.xy(from)), [x2, y2] = g.centre(...g.xy(to));
    // push a little past the first flat cell so a whole patch comes into reach
    const pts = [[x1, y1], [x2 + (x2 - x1) * 0.15, y2 + (y2 - y1) * 0.15]];
    const km = haversine(x1, y1, pts[1][0], pts[1][1]);
    this.addRoad(world, 'avenue', pts, km, km * CATALOG.avenue.perKm);
    world.log(`${this.name}: a new road climbs out to open land ${km.toFixed(1)} km away.`, 'info', this);
    return true;
  }

  addRoad(world, type, pts, km, cost) {
    const r = { type, pts, km, cost };
    this.roads.push(r);
    if (!!world.settings.challenge) this.treasury -= cost - federalShare(cost);
    this.grid.rasterRoads(this.roads);
    this.refreshLinks(world);
    this.grid.computeLandValue(this);
    return r;
  }
}

