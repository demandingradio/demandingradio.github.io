// Transport network: the real Australian highway/rail graph, a stand-in road graph for the rest of the
// world (each town linked to its nearest neighbours over land), and the links the player builds.
// Gives travel hours from a player city to every real place (ground, or drive → fly → drive).
import { haversine, pointSegKm } from './util.js';

const SPEED = { road: 88, rail: 95, local: 70, track: 40, highway: 100, motorway: 110, railway: 120, hsr: 290 };
const AIR_TIER = { regional: 1, major: 2, intl: 3 };

// tiny binary min-heap of [priority, value]
class Heap {
  constructor() { this.p = []; this.v = []; }
  get size() { return this.p.length; }
  push(pr, val) {
    const p = this.p, v = this.v;
    let i = p.length; p.push(pr); v.push(val);
    while (i) { const u = (i - 1) >> 1; if (p[u] <= pr) break; p[i] = p[u]; v[i] = v[u]; i = u; }
    p[i] = pr; v[i] = val;
  }
  pop() {
    const p = this.p, v = this.v, top = v[0], lp = p.pop(), lv = v.pop();
    if (p.length) {
      let i = 0;
      for (;;) {
        let c = 2 * i + 1;
        if (c >= p.length) break;
        if (c + 1 < p.length && p[c + 1] < p[c]) c++;
        if (p[c] >= lp) break;
        p[i] = p[c]; v[i] = v[c]; i = c;
      }
      p[i] = lp; v[i] = lv;
    }
    return top;
  }
}

export class Network {
  constructor(places, roads, rails) {
    this.places = places;
    this.index = new Map(places.map((p, i) => [p.id, i]));
    this.baseEdges = [];
    for (const [a, b, name] of roads) this.addBase(a, b, /ferry/i.test(name || '') ? 'ferry' : 'road', name);
    for (const [a, b, name, kind] of rails) if (kind !== 'freight') this.addBase(a, b, 'rail', name);
    // a coarse 2° bucket index of road edges, for "nearest highway" lookups anywhere in the world
    this.roadBuckets = new Map();
    this.baseEdges.forEach((e, n) => {
      if (e.mode !== 'road') return;
      const p = places[e.i], q = places[e.j];
      for (let x = Math.floor(Math.min(p.lon, q.lon) / 2); x <= Math.floor(Math.max(p.lon, q.lon) / 2); x++)
        for (let y = Math.floor(Math.min(p.lat, q.lat) / 2); y <= Math.floor(Math.max(p.lat, q.lat) / 2); y++) {
          const k = x * 1000 + y;
          (this.roadBuckets.get(k) || this.roadBuckets.set(k, []).get(k)).push(n);
        }
    });
  }
  addBase(a, b, mode, name) {
    const i = this.index.get(a), j = this.index.get(b);
    if (i == null || j == null) return;
    const p = this.places[i], q = this.places[j];
    const km = haversine(p.lon, p.lat, q.lon, q.lat) * (mode === 'ferry' ? 1 : 1.2);
    const h = mode === 'ferry' ? 11 : km / SPEED[mode];
    this.baseEdges.push({ i, j, h, km, mode, name });
  }

  // nearest point on the road network; returns the two end places + distance
  nearestRoad(lon, lat) {
    let best = { d: Infinity };
    const cx = Math.floor(lon / 2), cy = Math.floor(lat / 2);
    for (let r = 0; r <= 3 && best.d === Infinity; r++) {
      for (let x = cx - r; x <= cx + r; x++) for (let y = cy - r; y <= cy + r; y++) {
        for (const n of this.roadBuckets.get(x * 1000 + y) || []) {
          const e = this.baseEdges[n], p = this.places[e.i], q = this.places[e.j];
          const s = pointSegKm(lon, lat, p.lon, p.lat, q.lon, q.lat);
          if (s.d < best.d) best = { d: s.d, i: e.i, j: e.j, t: s.t, lon: p.lon + (q.lon - p.lon) * s.t, lat: p.lat + (q.lat - p.lat) * s.t };
        }
      }
    }
    return best;
  }
  nearestPlace(lon, lat, filter = () => true) {
    let best = null, bd = Infinity;
    const places = this.places, cosl = Math.cos(lat * Math.PI / 180);
    for (let i = 0; i < places.length; i++) {
      const p = places[i];
      // cheap flat-earth pre-check before the exact distance
      const dl = Math.abs(p.lon - lon), dx = Math.min(dl, 360 - dl) * 111.32 * cosl, dy = (p.lat - lat) * 110.57;
      if (dx * dx + dy * dy > bd * bd * 1.3 + 1) continue;
      if (!filter(p)) continue;
      const d = haversine(lon, lat, p.lon, p.lat);
      if (d < bd) { bd = d; best = i; }
    }
    return best == null ? null : { i: best, d: bd, place: places[best] };
  }

  // Shortest ground hours from a set of starting points ([{i, h}]) to every place.
  groundFrom(attach, extraPlaceEdges = []) {
    const n = this.places.length;
    const adj = this._adj(extraPlaceEdges);
    const dist = new Float64Array(n).fill(Infinity);
    const heap = new Heap();
    for (const a of attach) if (a.h < dist[a.i]) { dist[a.i] = a.h; heap.push(a.h, a.i); }
    while (heap.size) {
      const u = heap.pop(), du = dist[u];
      for (const [v, h] of adj[u]) if (du + h < dist[v]) { dist[v] = du + h; heap.push(dist[v], v); }
    }
    return dist;
  }
  _adj(extra) {
    if (!extra.length && this._adjBase) return this._adjBase;
    const adj = Array.from({ length: this.places.length }, () => []);
    for (const e of this.baseEdges.concat(extra)) { adj[e.i].push([e.j, e.h]); adj[e.j].push([e.i, e.h]); }
    if (!extra.length) this._adjBase = adj;
    return adj;
  }

  // all real airports with their tier
  airports() {
    if (!this._airports) this._airports = this.places.map((p, i) => ({ i, tier: AIR_TIER[p.airport] || 0 })).filter(a => a.tier);
    return this._airports;
  }

  // best effective hours to every place: ground, or drive→fly→drive using the origin's own airport tier
  travelFrom(origin, attach, ownAirTier, extra = []) {
    const ground = this.groundFrom(attach, extra);
    const best = Float64Array.from(ground);
    const airs = this.airports();
    // flights from our own airport
    if (ownAirTier) {
      for (const a of airs) {
        const p = this.places[a.i];
        const t = flightHours(origin.lon, origin.lat, p.lon, p.lat, Math.min(ownAirTier, a.tier));
        if (t < best[a.i]) best[a.i] = t;
      }
    }
    // drive to a nearby real airport and fly (only worth it within ~4 h drive)
    for (const a of airs) {
      if (ground[a.i] > 4) continue;
      const pa = this.places[a.i];
      for (const b of airs) {
        if (b.i === a.i) continue;
        const pb = this.places[b.i];
        const t = ground[a.i] + flightHours(pa.lon, pa.lat, pb.lon, pb.lat, Math.min(a.tier, b.tier));
        if (t < best[b.i]) best[b.i] = t;
      }
    }
    // final drive from whichever arrival airport is best: one search seeded from every airport we can fly to
    const arrivals = airs.filter(a => best[a.i] < ground[a.i]).map(a => ({ i: a.i, h: best[a.i] }));
    if (arrivals.length) {
      const via = this.groundFrom(arrivals);
      for (let k = 0; k < best.length; k++) if (via[k] < best[k]) best[k] = via[k];
    }
    return { best, ground };
  }
}

// door-to-door-ish: airport overheads + cruise + a frequency penalty for small airports
export function flightHours(lon1, lat1, lon2, lat2, tier) {
  const d = haversine(lon1, lat1, lon2, lat2);
  if (d < 150) return Infinity;
  const wait = tier >= 3 ? 0.5 : tier === 2 ? 1 : 3;
  return 1.4 + d / 720 + wait;
}

export const LINK_SPEED = SPEED;
