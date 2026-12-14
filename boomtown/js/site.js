// Site survey: everything real about a spot on the map, and a plain-English verdict on why a city
// would (or would not) grow there. The same formulas drive the simulation.
import { climateAt, coastDist, nearestRiver, nearbyMinerals, nearbyDraws, climateComfort, agriIndex, solarCF } from './geo.js';
import { City, stormName } from './sim.js';
import { elevAt } from './terrain.js';
import { clamp, haversine, bearingName, fmtPop, fmtKm, fmtHours } from './util.js';

const grade = v => v >= 0.8 ? 'A' : v >= 0.62 ? 'B' : v >= 0.45 ? 'C' : v >= 0.28 ? 'D' : 'E';

// "If a city were here, it would feel like…": the real big city with the closest climate and setting
let twinPool = null;
export function climateTwin(world, cl, coastKm, lon, lat) {
  twinPool ??= world.places.filter(p => p.pop >= 300000).map(p => ({ p, cl: climateAt(p.lon, p.lat) })).filter(t => t.cl);
  let best = null, bd = Infinity;
  for (const t of twinPool) {
    if (haversine(lon, lat, t.p.lon, t.p.lat) < 150) continue;  // not the city next door
    const d = ((t.cl.tmax - cl.tmax) / 3) ** 2 + ((t.cl.tmin - cl.tmin) / 4) ** 2
      + (Math.log((t.cl.rain + 50) / (cl.rain + 50)) / 0.35) ** 2 + ((t.cl.elev - cl.elev) / 700) ** 2
      + ((t.cl.coastKm < 20) !== (coastKm < 20) ? 1.5 : 0);
    if (d < bd) { bd = d; best = t; }
  }
  return best && { place: best.p, cl: best.cl, close: bd < 1.5 };
}

export async function survey(world, lon, lat) {
  const cl = climateAt(lon, lat);
  if (!cl) return { sea: true, lon, lat };
  const elev = await elevAt(lon, lat).catch(() => NaN);
  if (!isNaN(elev) && elev <= 0) return { sea: true, lon, lat };
  const coast = coastDist(lon, lat);
  const river = nearestRiver(lon, lat, { cutoffKm: 400 });
  const pRiver = nearestRiver(lon, lat, { perennialOnly: true, cutoffKm: 600 });
  const minerals = nearbyMinerals(lon, lat, 400);
  const draws = nearbyDraws(lon, lat, 450);
  const twin = climateTwin(world, cl, coast.d, lon, lat);
  const net = world.net;
  const near = net.nearestPlace(lon, lat, p => !p.adoptedBy);
  const bigNear = net.nearestPlace(lon, lat, p => p.pop >= 250000 && !p.adoptedBy);
  const capital = net.nearestPlace(lon, lat, p => p.kind === 'capital');
  const road = net.nearestRoad(lon, lat);
  // a throwaway city (no terrain) gives the travel times + the population its economy supports
  const probe = new City(world, 'probe', lon, lat, null);
  const natural = naturalSize(probe, world);
  const comfort = climateComfort(cl);
  const sun = solarCF(cl);
  // category scores 0..1
  const water = clamp((cl.rain - 200) / 700, 0, 1) * 0.75 + (pRiver && pRiver.d < 25 ? 0.25 : 0) + (coast.d < 5 ? 0.08 : 0);
  const land = isNaN(elev) ? 0.6 : clamp(1 - Math.max(0, elev - 900) / 900, 0.3, 1);
  const access = clamp(probe.conn * 1.1, 0, 1);
  const econ = clamp(minerals.reduce((s, m) => s + m.size * Math.exp(-m.d / 120) * 0.22, 0) + draws.reduce((s, d) => s + d.strength * Math.exp(-d.d / 200) * 0.12, 0)
    + agriIndex(cl) * 0.3 + (coast.d < 5 ? 0.2 : 0) + probe.commuteJobs / 60000, 0, 1);
  const verdict = [];
  const good = t => verdict.push(['+', t]), bad = t => verdict.push(['−', t]), meh = t => verdict.push(['·', t]);
  // water
  if (cl.rain >= 900) good(`Reliable water: ${Math.round(cl.rain)} mm of rain a year fills dams easily.`);
  else if (cl.rain >= 550) meh(`Moderate rain (${Math.round(cl.rain)} mm). Dams work, but droughts will bite.`);
  else if (cl.rain >= 300) bad(`Dry: ${Math.round(cl.rain)} mm of rain. Dams barely fill, so plan on bores, rivers or desalination.`);
  else bad(`Desert: just ${Math.round(cl.rain)} mm of rain. Water is the wall every city here hits.`);
  if (pRiver && pRiver.d < 25) good(`The ${pRiver.name} (a permanent river) is ${fmtKm(pRiver.d)} away.`);
  else if (river && river.d < 15 && !river.perennial) meh(`The ${river.name} is nearby, but it only flows after big rains.`);
  // coast
  if (coast.d < 4) good('On the coast: a harbour site, sea breezes, beaches, and desalination as a water backstop.');
  else if (coast.d < 40) meh(`${fmtKm(coast.d)} from the sea: close enough for a pipeline or a port road.`);
  else bad(`${fmtKm(coast.d)} from the nearest coast. No port, and any seawater has to be piped a long way.`);
  // climate
  if (comfort > 0.82) good(`Pleasant climate: summers around ${Math.round(cl.tmax)}°C, winter nights ${Math.round(cl.tmin)}°C.`);
  else if (cl.tmax >= 35) bad(`Brutal summers: the hottest month averages ${Math.round(cl.tmax)}°C. People need air-con and a reason to stay.`);
  else if (cl.tmin <= -15) bad(`Bitter winters: the coldest month's nights average ${Math.round(cl.tmin)}°C. Heating bills, frozen ground, short building seasons.`);
  else if (cl.tmax < 15) bad(`Barely any summer: the warmest month only reaches ${Math.round(cl.tmax)}°C. Nothing much grows.`);
  else if (cl.tmin >= 15 && cl.rain > 900) meh(`Tropical: steamy wet seasons (${Math.round(cl.seas)}% rain seasonality)${stormName(lon, lat) && coast.d < 60 ? ` and ${stormName(lon, lat)}s` : ''}.`);
  else meh(`Summers average ${Math.round(cl.tmax)}°C, winter nights ${Math.round(cl.tmin)}°C.`);
  if (sun >= 0.26) good(`World-class sunshine (solar capacity factor ${Math.round(sun * 100)}%). Cheap power, and green hydrogen potential.`);
  // connections
  const bigH = bigNear ? probe.travel[bigNear.i] : Infinity;
  if (bigNear && bigH < 1.5) good(`${fmtHours(bigH)} from ${bigNear.place.name} (${fmtPop(bigNear.place.pop)}): commuters and spill-over growth.`);
  else if (bigNear && bigNear.d < 400) meh(`${fmtKm(bigNear.d)} ${bearingName(bigNear.place.lon, bigNear.place.lat, lon, lat)} of ${bigNear.place.name}.`);
  else if (bigNear) bad(`Remote: ${fmtKm(bigNear.d)} from the nearest big city (${bigNear.place.name}).`);
  if (road.d > 60) bad(road.d < Infinity ? `No highway within ${fmtKm(road.d)}. You will start with a dirt track.` : 'No roads anywhere near. You will start with a dirt track, and a lot of shipping.');
  if (twin) meh(`${twin.close ? 'Its climate is a lot like' : 'The nearest climate match among big cities is'} ${twin.place.name}, ${twin.place.country} (${Math.round(twin.cl.rain)} mm, summers ${Math.round(twin.cl.tmax)}°C).`);
  // economy
  if (minerals.length && minerals[0].d < 200) good(`Mining country: ${minerals[0].name} is ${fmtKm(minerals[0].d)} away.`);
  if (draws.length && draws[0].d < 300) good(`Tourism: ${draws[0].name} is ${fmtKm(draws[0].d)} away.`);
  if (agriIndex(cl) > 0.6) good('Good farming hinterland to service.');
  if (!isNaN(elev) && elev > 2500) bad(`Thin air: ${Math.round(elev)} m above sea level. Building is slow and visitors get altitude sickness.`);
  else if (!isNaN(elev) && elev > 900) meh(`High country: ${Math.round(elev)} m above sea level.`);

  const scores = { Water: water, Climate: comfort, Connections: access, Economy: econ, Land: land };
  const overall = clamp(water * 0.32 + comfort * 0.18 + access * 0.25 + econ * 0.2 + land * 0.05, 0, 1);
  const adoptable = near && near.d < Math.max(6, Math.sqrt(near.place.pop / 1500)) ? near.place : null;
  return {
    lon, lat, cl, elev, coast, river, pRiver, minerals, draws, near, bigNear, capital, road, probe,
    natural, verdict, scores, overall, grade: grade(overall), sun, adoptable, twin,
    where: (near ? `${fmtKm(near.d)} ${bearingName(near.place.lon, near.place.lat, lon, lat)} of ${near.place.name}${near.place.state ? ', ' + near.place.state : ''}` : '')
      + (probe.a3 !== 'XXX' && probe.a3 !== near?.place.a3 ? ` · ${probe.country}` : near && near.place.a3 !== 'AUS' ? ` · ${near.place.country}` : ''),
  };
}

// Population the local economy could support with no big projects (water/power assumed solved).
export function naturalSize(c, world) {
  c.grid.stats = { house: 1e9, com: 1e9, ind: 1e9, devCells: 400, park: 20, zR: 1, zC: 1, zI: 1, freeR: 0 };
  c.inherit.water = 1e6; c.inherit.power = 1e6;
  let P = 3000;
  for (let i = 0; i < 40; i++) { c.pop = P; const s = c.computeStats(world); P = Math.max(500, P + (s.caps.jobs - P) * 0.6); }
  return P;
}

export { grade };
