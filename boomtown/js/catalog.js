// Everything the player can build. Costs are in A$ millions (2026-ish ballparks), times in years.
// place:  'site'   a point on the map within maxKm of the city (cost may include a connecting line)
//         'line'   a drawn route (roads, rail)
//         'policy' no placement (an upgrade or programme)
import { climateAt, coastDist, nearestRiver, nearbyMinerals, nearbyDraws, solarCF, windCF } from './geo.js';
import { clamp, haversine } from './util.js';

const kmFrom = (c, lon, lat) => haversine(c.lon, c.lat, lon, lat);
const count = (c, id) => c.projects.filter(p => p.type === id && p.status !== 'closed').length;
const open = (c, id) => c.projects.some(p => p.type === id && p.status === 'active');

export const GROUPS = [
  { id: 'water', name: 'Water', icon: '💧' },
  { id: 'power', name: 'Power', icon: '⚡' },
  { id: 'transport', name: 'Transport', icon: '🛣️' },
  { id: 'services', name: 'Services', icon: '🏥' },
  { id: 'economy', name: 'Economy', icon: '🏭' },
];

export const CATALOG = {
  // ---------------- WATER (GL per year; 1 GL ≈ 7,000–8,500 people)
  bore: {
    group: 'water', name: 'Bore field', icon: '🕳️', place: 'site', maxKm: 80, years: 1, max: 8,
    desc: 'Pump groundwater. Cheap and quick, ~6 GL/yr. In the arid zone it is fossil water that runs out.',
    cost: (c, s) => 60 + 1.2 * kmFrom(c, s.lon, s.lat),
    opex: 3,
    evaluate(c, s) {
      const cl = climateAt(s.lon, s.lat);
      if (!cl) return { error: 'That is in the sea.' };
      const arid = cl.rain < 350;
      return { gl: 6, stock: arid ? 260 : 0, note: arid ? 'Arid aquifer: about 40 years of pumping before it is exhausted.' : 'Recharged by rain: sustainable.' };
    },
  },
  dam: {
    group: 'water', name: 'Dam & reservoir', icon: '🏞️', place: 'site', maxKm: 160, years: 4, max: 6,
    desc: 'Dam a valley. Yield depends on the rainfall where you build it, so look for wet hills nearby.',
    cost: (c, s) => 450 + 2.5 * kmFrom(c, s.lon, s.lat),
    opex: 8, drought: true,
    evaluate(c, s) {
      const cl = climateAt(s.lon, s.lat);
      if (!cl) return { error: 'That is in the sea.' };
      const r = nearestRiver(s.lon, s.lat, { cutoffKm: 30 });
      const onRiver = r && r.d < 8 && r.perennial;
      const gl = Math.round(70 * Math.pow(clamp((cl.rain - 350) / 700, 0, 1.5), 1.4) * (onRiver ? 1.4 : 1) * 10) / 10;
      if (gl < 2) return { error: `Only ${Math.round(cl.rain)} mm of rain falls here: a dam would barely fill (${gl} GL/yr).` };
      return { gl, note: `${Math.round(cl.rain)} mm/yr catchment${onRiver ? ', dammed on the ' + r.name : ''}.` };
    },
  },
  intake: {
    group: 'water', name: 'River intake', icon: '🌊', place: 'site', maxKm: 220, years: 2, max: 4,
    desc: 'Draw from a river. Big perennial rivers are reliable; outback rivers are dry most of the year.',
    cost: (c, s) => 180 + 2.5 * kmFrom(c, s.lon, s.lat),
    opex: 5, drought: true,
    evaluate(c, s) {
      const r = nearestRiver(s.lon, s.lat, { cutoffKm: 20 });
      if (!r || r.d > 6) return { error: 'Place it on a river (blue lines on the Rivers overlay).' };
      const gl = r.perennial ? (r.rank <= 10 ? 45 : 20) : 4;
      return { gl, note: `${r.name}${r.perennial ? '' : ' (intermittent)'}.` };
    },
  },
  desal: {
    group: 'water', name: 'Desalination plant', icon: '🏭', place: 'site', maxKm: 1600, years: 4, max: 8,
    desc: 'Turn seawater into 50 GL/yr. Needs the coast, ~45 MW of power, and a pipeline if you are inland.',
    cost: (c, s) => 1800 + (3 + 0.004 * Math.max(0, c.elev || 0)) * kmFrom(c, s.lon, s.lat),
    opex: (c, p) => 60 + 0.05 * (p.km || 0), power: 45,
    evaluate(c, s) {
      const cd = coastDist(s.lon, s.lat);
      if (cd.d > 4) return { error: 'Desalination plants must sit on the coast.' };
      const km = kmFrom(c, s.lon, s.lat);
      return { gl: 50, note: km > 10 ? `Includes a ${Math.round(km)} km pipeline${c.elev > 100 ? `, pumping uphill ${Math.round(c.elev)} m` : ''}.` : 'Right on your coastline.' };
    },
  },
  recycle: {
    group: 'water', name: 'Water recycling', icon: '♻️', place: 'policy', years: 2, max: 1,
    desc: 'Purify wastewater back into supply: +25% on everything else.',
    cost: () => 600, opex: 20,
    requires: c => c.pop < 30000 ? 'Needs 30,000 people.' : null,
  },

  // ---------------- POWER (average MW; ~1 kW per resident)
  genset: {
    group: 'power', name: 'Diesel generators', icon: '🛢️', place: 'policy', years: 0.5, max: 10,
    desc: 'Remote-town staple: 15 MW of expensive diesel power.',
    cost: () => 40, opex: 8, mw: 15,
  },
  gas: {
    group: 'power', name: 'Gas power station', icon: '🔥', place: 'site', maxKm: 40, years: 3, max: 6,
    desc: 'Reliable 450 MW, but fuel is costly.',
    cost: () => 1100, opex: 90, mw: 450,
    evaluate: (c, s) => climateAt(s.lon, s.lat) ? { mw: 450 } : { error: 'That is in the sea.' },
  },
  solar: {
    group: 'power', name: 'Solar farm + battery', icon: '☀️', place: 'site', maxKm: 140, years: 2, max: 14,
    desc: '400 MW of panels with firming batteries. Output depends on sunshine: the outback is superb.',
    cost: (c, s) => 650 + 1.5 * kmFrom(c, s.lon, s.lat), opex: 8,
    evaluate(c, s) {
      const cl = climateAt(s.lon, s.lat);
      if (!cl) return { error: 'That is in the sea.' };
      const cf = solarCF(cl);
      return { mw: Math.round(400 * cf), note: `Capacity factor ${Math.round(cf * 100)}%.` };
    },
  },
  wind: {
    group: 'power', name: 'Wind farm', icon: '🌬️', place: 'site', maxKm: 160, years: 3, max: 10,
    desc: '300 MW of turbines. The windy southern coasts are best.',
    cost: (c, s) => 700 + 1.5 * kmFrom(c, s.lon, s.lat), opex: 10,
    evaluate(c, s) {
      const cl = climateAt(s.lon, s.lat);
      if (!cl) return { error: 'Offshore wind is not in this version.' };
      const cf = windCF(s.lat, cl.coastKm);
      return { mw: Math.round(300 * cf), note: `Capacity factor ${Math.round(cf * 100)}%.` };
    },
  },
  gridlink: {
    group: 'power', name: 'Grid interconnector', icon: '🗼', place: 'policy', years: 2, max: 2,
    desc: 'Run transmission lines to the nearest town on a big electricity grid: 1,500 MW.',
    cost: c => c.gridLink ? 200 + 3 * c.gridLink.km : 0, opex: c => 0.05 * (c.gridLink?.km || 0), mw: 1500,
    requires: c => !c.gridLink ? 'No grid within reach.' : null,
  },

  // ---------------- TRANSPORT (drawn lines + airport / port)
  avenue: {
    group: 'transport', name: 'Avenue', icon: '🛣️', place: 'line', perKm: 3, maint: 0.02, years: 0,
    desc: 'Main road. Suburbs can only grow within 500 m of a road (or next to existing streets).',
  },
  motorway: {
    group: 'transport', name: 'Motorway', icon: '🛤️', place: 'line', perKm: 40, maint: 0.3, years: 0, speed: 110,
    desc: 'Fast urban freeway: lifts land values along it. Run it to a town to make it a regional link.',
  },
  highway: {
    group: 'transport', name: 'Highway link', icon: '🚛', place: 'line', perKm: 5, maint: 0.03, years: 0, speed: 100, regional: true,
    desc: 'Two-lane sealed highway. End it at a real town to join the national road network.',
  },
  railway: {
    group: 'transport', name: 'Railway', icon: '🚆', place: 'line', perKm: 14, maint: 0.12, years: 0, speed: 120, regional: true, rail: true,
    desc: 'Passenger + freight line. End it at a town on the rail network. Mines and industry love rail.',
  },
  hsr: {
    group: 'transport', name: 'High-speed rail', icon: '🚄', place: 'line', perKm: 65, maint: 0.4, years: 0, speed: 290, regional: true, rail: true,
    desc: '290 km/h trains to a big city. Turns a far-off city into a commuter town.',
    requires: c => c.pop < 100000 ? 'Needs 100,000 people.' : null,
  },
  metro: {
    group: 'transport', name: 'Metro line', icon: '🚇', place: 'line', perKm: 220, maint: 3, years: 0,
    desc: 'Underground rail with a station every ~1.2 km. Towers cluster around stations.',
    requires: c => c.pop < 250000 ? 'Needs 250,000 people.' : null,
  },
  airport: {
    group: 'transport', name: 'Airport', icon: '✈️', place: 'site', maxKm: 30, years: 1, max: 1,
    desc: 'A regional airstrip. Upgrade it to domestic jets, then international. Flights shrink the country.',
    cost: () => 60, opex: 2,
    evaluate: (c, s) => climateAt(s.lon, s.lat) ? {} : { error: 'Runways need dry land.' },
  },
  airport2: {
    group: 'transport', name: 'Domestic jet terminal', icon: '🛫', place: 'policy', years: 2, max: 1,
    desc: 'Jets to the capitals every day.',
    cost: () => 650, opex: 15,
    requires: c => !open(c, 'airport') && !(c.inherit?.airport >= 1) ? 'Needs an open airport.' : c.pop < 25000 ? 'Needs 25,000 people.' : null,
  },
  airport3: {
    group: 'transport', name: 'International terminal', icon: '🌏', place: 'policy', years: 3, max: 1,
    desc: 'Direct flights to Asia and beyond: tourists, students and business.',
    cost: () => 2600, opex: 40,
    requires: c => c.airTier < 2 ? 'Needs a domestic jet terminal.' : c.pop < 250000 ? 'Needs 250,000 people.' : null,
  },
  port: {
    group: 'transport', name: 'Seaport', icon: '⚓', place: 'site', maxKm: 60, years: 4, max: 2,
    desc: 'Deep-water cargo port: logistics jobs, and an export gateway for mines and hydrogen.',
    cost: (c, s) => 1400 + 3 * kmFrom(c, s.lon, s.lat), opex: 20,
    jobsFn: c => 1200 + 2500 * clamp(c.active('mine').length * 0.5 + c.active('hydrogen').length * 0.6, 0, 1.5),
    evaluate(c, s) {
      const cd = coastDist(s.lon, s.lat);
      return cd.d > 3 ? { error: 'Ports must be on the coast.' } : {};
    },
  },

  // ---------------- SERVICES
  hospital: {
    group: 'services', name: 'Hospital', icon: '🏥', place: 'site', maxKm: 15, years: 3, max: 30,
    desc: 'A major hospital serves about 150,000 people. Without enough, liveability suffers.',
    cost: () => 650, opex: 30,
    evaluate: (c, s) => climateAt(s.lon, s.lat) ? {} : { error: 'Not in the sea.' },
  },
  uni: {
    group: 'services', name: 'University', icon: '🎓', place: 'site', maxKm: 20, years: 3, max: 1,
    desc: 'A campus: students, researchers and the knowledge economy. Upgrade it as the city grows.',
    cost: () => 400, opex: 10, jobs: 1200,
    requires: c => c.pop < 15000 ? 'Needs 15,000 people.' : null,
    evaluate: (c, s) => climateAt(s.lon, s.lat) ? {} : { error: 'Not in the sea.' },
  },
  uni2: {
    group: 'services', name: 'Major university', icon: '🏛️', place: 'policy', years: 4, max: 1,
    desc: 'Medical school, research institutes, 40,000 students.',
    cost: () => 1200, opex: 25, jobs: 3800,
    requires: c => !open(c, 'uni') ? 'Needs an open university campus.' : c.pop < 120000 ? 'Needs 120,000 people.' : null,
  },
  uni3: {
    group: 'services', name: 'Sandstone research university', icon: '🔬', place: 'policy', years: 5, max: 1,
    desc: 'A world top-100 university that draws talent from everywhere.',
    cost: () => 2500, opex: 50, jobs: 9000,
    requires: c => !open(c, 'uni2') ? 'Needs an open major university.' : c.pop < 500000 ? 'Needs 500,000 people.' : null,
  },
  stadium: {
    group: 'services', name: 'Stadium & arts precinct', icon: '🏟️', place: 'site', maxKm: 15, years: 3, max: 2,
    desc: 'Footy, concerts, galleries. Big liveability and a bit of tourism.',
    cost: () => 900, opex: 15, jobs: 500,
    requires: c => c.pop < 80000 ? 'Needs 80,000 people.' : null,
    evaluate: (c, s) => climateAt(s.lon, s.lat) ? {} : { error: 'Not in the sea.' },
  },

  // ---------------- ECONOMY (basic "export" jobs that a city lives on)
  mine: {
    group: 'economy', name: 'Mine', icon: '⛏️', place: 'site', maxKm: 450, years: 3, max: 6,
    desc: 'Open a mine on a mineral province (⛏ markers): a real one, or one you painted with 🎨 Resources. Close mines employ locals; far ones fly workers in.',
    cost: (c, s) => 120 + 1.0 * kmFrom(c, s.lon, s.lat), opex: 0, royalty: 0.04,
    evaluate(c, s) {
      const m = nearbyMinerals(s.lon, s.lat, 25)[0];
      if (!m) return { error: 'Place it on a mineral province (⛏ markers on the Resources overlay), or paint one with 🎨 Resources.' };
      if (c.projects.some(p => p.type === 'mine' && p.status !== 'closed' && p.data.deposit === m.name)) return { error: 'You already mine that deposit.' };
      const km = kmFrom(c, s.lon, s.lat);
      const local = km < 60 ? 0.85 : km < 200 ? 0.55 : 0.3;
      return { jobs: Math.round(m.size * 1800 * local), deposit: m.name, commodity: m.commodity, life: 30 + Math.round(Math.random() * 30), note: `${m.name} (${m.commodity}). ${Math.round(local * 100)}% of workers live in your city${local < 0.6 ? ', the rest fly in-fly out' : ''}.` };
    },
  },
  refinery: {
    group: 'economy', name: 'Mineral processing plant', icon: '🏗️', place: 'policy', years: 4, max: 3,
    desc: 'Refine ore before export: 3,000 industrial jobs. Needs a mine, 200 MW, 6 GL/yr and industrial zones.',
    cost: () => 1600, opex: 0, jobs: 3000, power: 200, water: 6, hosted: true, royalty: 0.02,
    requires: c => !c.projects.some(p => p.type === 'mine' && p.status === 'active') ? 'Needs an operating mine.' : null,
  },
  hydrogen: {
    group: 'economy', name: 'Green hydrogen hub', icon: '💠', place: 'site', maxKm: 160, years: 4, max: 3,
    desc: 'Solar-powered hydrogen & ammonia for export. Needs blazing sun, 12 GL/yr of water, and a port or a rail link.',
    cost: (c, s) => 2400 + 1.5 * kmFrom(c, s.lon, s.lat), opex: 0, jobs: 3500, water: 12, royalty: 0.025,
    requires: c => !(c.hasPort || c.hasRail) ? 'Needs a seaport or a railway to export through.' : null,
    evaluate(c, s) {
      const cl = climateAt(s.lon, s.lat);
      if (!cl) return { error: 'That is in the sea.' };
      const cf = solarCF(cl);
      if (cf < 0.235) return { error: `Not sunny enough here (capacity factor ${Math.round(cf * 100)}%, need 24%+).` };
      return { note: `Solar capacity factor ${Math.round(cf * 100)}%.` };
    },
  },
  agency: {
    group: 'economy', name: 'Federal agency relocation', icon: '🏛️', place: 'policy', years: 2, max: 8,
    desc: 'Lobby the national government to move a department to your city: 2,000 public-service jobs.',
    cost: () => 250, opex: 0, jobs: 2000,
    requires: c => c.pop < 8000 * (count(c, 'agency') + 1) ? `Needs ${(8000 * (count(c, 'agency') + 1)).toLocaleString()} people for the next one.` : null,
  },
  defence: {
    group: 'economy', name: 'Defence base', icon: '🎖️', place: 'site', maxKm: 50, years: 3, max: 2,
    desc: 'Army, air force or navy base. In Australia, northern bases are larger.',
    cost: () => 700, opex: 0,
    evaluate: (c, s) => climateAt(s.lon, s.lat) ? { jobs: c.a3 === 'AUS' && s.lat > -25 ? 4000 : 3000 } : { error: 'Not in the sea.' },
  },
  techpark: {
    group: 'economy', name: 'Innovation precinct', icon: '💡', place: 'policy', years: 3, max: 2,
    desc: 'Start-ups, labs and HQs. Supercharges the knowledge economy.',
    cost: () => 900, opex: 0, jobs: 4000,
    requires: c => c.uniLevel < 2 ? 'Needs a major university.' : c.airTier < 2 ? 'Needs a domestic jet airport.' : c.pop < 150000 ? 'Needs 150,000 people.' : null,
  },
  resort: {
    group: 'economy', name: 'Tourism precinct', icon: '🏨', place: 'policy', years: 2, max: 3,
    desc: 'Hotels, tours and a visitor gateway. Stronger near famous sights and beaches.',
    cost: () => 280, opex: 0,
    jobsFn: c => {
      const draws = nearbyDraws(c.lon, c.lat, 450).reduce((s, d) => s + d.strength * 600 * Math.exp(-d.d / 250), 0);
      return Math.round(400 + draws + (c.coastal ? 600 : 0));
    },
  },
  agri: {
    group: 'economy', name: 'Agri-processing hub', icon: '🌾', place: 'policy', years: 2, max: 2,
    desc: 'Abattoirs, mills and packing sheds for the farms around you. Needs reliable rain and industrial zones.',
    cost: () => 320, opex: 0, hosted: true,
    jobsFn: c => Math.round(1800 * (c.agri || 0)),
    requires: c => (c.agri || 0) < 0.35 ? 'Too dry for a farming hinterland.' : null,
  },
  datacentre: {
    group: 'economy', name: 'Data centre campus', icon: '🖥️', place: 'policy', years: 2, max: 3,
    desc: 'Server farms: few jobs but big revenue. Needs 150 MW spare power and a fast link to a capital.',
    cost: () => 1500, opex: 0, jobs: 700, power: 150, water: 2, revenue: 150,
    requires: c => c.capitalHours > 8 ? 'Needs to be within 8 h of a capital city.' : null,
  },
  logistics: {
    group: 'economy', name: 'Freight & logistics hub', icon: '📦', place: 'policy', years: 2, max: 2,
    desc: 'Inland port and warehouses. Needs rail and road links, and industrial zones.',
    cost: () => 450, opex: 0, hosted: true,
    jobsFn: c => Math.round(2600 * (0.4 + 0.6 * (c.conn || 0))),
    requires: c => !c.hasRail ? 'Needs a railway link.' : null,
  },
  manufacturing: {
    group: 'economy', name: 'Advanced manufacturing', icon: '⚙️', place: 'policy', years: 3, max: 4,
    desc: 'Batteries, solar panels, defence electronics. Needs 150 MW, 50,000 people, industrial zones.',
    cost: () => 800, opex: 0, power: 150, hosted: true, royalty: 0.01,
    jobsFn: c => Math.round(3500 * (0.5 + 0.5 * (c.freight || 0))),
    requires: c => c.pop < 50000 ? 'Needs 50,000 people.' : null,
  },
};

// Nation-building (Challenge mode): the national government co-funds 40% of anything over $2B
export const federalShare = cost => cost > 2000 ? cost * 0.4 : 0;
// jobs a project provides before city-wide effects (mine freight/booms, idle industry)
export const baseJobs = (c, p) => { const d = CATALOG[p.type]; return p.data.jobs || d.jobs || (d.jobsFn ? d.jobsFn(c) : 0); };
export function projCost(c, type, site) { const d = CATALOG[type]; return typeof d.cost === 'function' ? d.cost(c, site || c) : d.cost || 0; }
export function projOpex(c, p) { const d = CATALOG[p.type]; return typeof d.opex === 'function' ? d.opex(c, p) : d.opex || 0; }
// What stops a build. In god mode (no Challenge) population thresholds are waived: you can put a
// stadium in a village. Physical/logical needs stay (an international terminal still needs an airport).
export function canBuild(c, type, challenge = false) {
  const d = CATALOG[type];
  if (d.max && count(c, type) >= d.max) return `Maximum of ${d.max}.`;
  if (!d.requires) return null;
  const why = d.requires(challenge ? c : new Proxy(c, { get: (t, k) => k === 'pop' ? Infinity : t[k] }));
  return why;
}
export { count as projCount };
