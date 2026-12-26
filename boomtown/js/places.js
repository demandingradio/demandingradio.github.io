// Every real place in the game: Australia's hand-built towns and road/rail network (data/places.js, ABS
// populations and real highways), plus the rest of the world from Natural Earth (data/places_world.js).
import { PLACES, ROADS, RAILS } from '../data/places.js';
import { PLACES_WORLD, ROADS_WORLD } from '../data/places_world.js';
import { COUNTRY_GROWTH } from '../data/countries.js';

const AIR = ['', 'regional', 'major', 'intl'];

export function allPlaces() {
  const out = PLACES.map(p => ({ ...p, country: 'Australia', a3: 'AUS' }));
  PLACES_WORLD.forEach(([name, state, a3, country, lon, lat, pop, cap, air, port], i) => {
    const [growth, grid] = COUNTRY_GROWTH[a3] || [0.01, false];
    out.push({
      id: 'w' + i, name, state, country, a3, lon, lat, pop, popYear: 2020, growth,
      kind: cap ? 'capital' : pop >= 100000 ? 'city' : 'town',
      airport: AIR[air] || null, port: !!port,
      rail: grid && pop >= 150000,
      grid: grid ? a3 : 'local',
    });
  });
  return out;
}

export function allRoads() {
  return ROADS.concat(ROADS_WORLD.map(([i, j]) => ['w' + i, 'w' + j, '']));
}
export { RAILS };
