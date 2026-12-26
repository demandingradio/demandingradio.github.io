// Finds where the real town already is, so player cities sit beside real suburbs instead of on top of them.
// Reads OpenFreeMap's z12 vector tiles directly (a tiny Mapbox Vector Tile decoder) and marks grid cells
// with dense local streets or urban land-use as already built, and rasterises the real sea, lakes and
// rivers at 4×4 sub-cells so nothing gets built in the water.
import { N, CELL } from './city.js';
import { lon2tileX, lat2tileY, tileX2lon, tileY2lat } from './util.js';

export const FINE = 4;           // water sub-cells per cell side
const FW = N * FINE;

// even-odd scanline fill of polygon rings (flat [x,y,...] in fine-pixel units) into a mask
function fillRings(rings, mask) {
  let minY = Infinity, maxY = -Infinity;
  for (const r of rings) for (let i = 1; i < r.length; i += 2) { if (r[i] < minY) minY = r[i]; if (r[i] > maxY) maxY = r[i]; }
  const xs = [];
  for (let y = Math.max(0, Math.floor(minY)); y <= Math.min(FW - 1, Math.floor(maxY)); y++) {
    const yc = y + 0.5;
    xs.length = 0;
    for (const r of rings) for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
      const y1 = r[i + 1], y2 = r[j + 1];
      if ((y1 > yc) !== (y2 > yc)) xs.push(r[i] + (yc - y1) * (r[j] - r[i]) / (y2 - y1));
    }
    xs.sort((a, b) => a - b);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      const a = Math.max(0, Math.ceil(xs[k] - 0.5)), b = Math.min(FW - 1, Math.floor(xs[k + 1] - 0.5));
      for (let x = a; x <= b; x++) mask[y * FW + x] = 1;
    }
  }
}

const Z = 12;

// ---- minimal protobuf / MVT decoding (only what we need)
const UTF8 = new TextDecoder();
function reader(buf) {
  let pos = 0;
  const u8 = new Uint8Array(buf);
  const varint = () => { let r = 0, s = 0, b; do { b = u8[pos++]; r += (b & 0x7f) * Math.pow(2, s); s += 7; } while (b & 0x80); return r; };
  return {
    get pos() { return pos; }, set pos(v) { pos = v; }, u8, varint,
    end: u8.length,
    skip(wt) { if (wt === 0) varint(); else if (wt === 1) pos += 8; else if (wt === 2) pos += varint(); else if (wt === 5) pos += 4; },
    str(len) { const s = UTF8.decode(u8.subarray(pos, pos + len)); pos += len; return s; },
  };
}
function decodeTile(buf, want) {
  const r = reader(buf), layers = {};
  while (r.pos < r.end) {
    const tag = r.varint(), f = tag >> 3, wt = tag & 7;
    if (f === 3 && wt === 2) {
      const len = r.varint(), end = r.pos + len;
      const L = { name: '', extent: 4096, keys: [], values: [], feats: [] };
      while (r.pos < end) {
        const t2 = r.varint(), f2 = t2 >> 3, w2 = t2 & 7;
        if (f2 === 1) L.name = r.str(r.varint());
        else if (f2 === 2) { const l = r.varint(); L.feats.push([r.pos, r.pos + l]); r.pos += l; }
        else if (f2 === 3) L.keys.push(r.str(r.varint()));
        else if (f2 === 4) {
          const l = r.varint(), e = r.pos + l; let v = null;
          while (r.pos < e) { const t3 = r.varint(), f3 = t3 >> 3; if (f3 === 1) v = r.str(r.varint()); else r.skip(t3 & 7); }
          L.values.push(v);
        } else if (f2 === 5) L.extent = r.varint();
        else r.skip(w2);
      }
      if (want.includes(L.name)) layers[L.name] = L;
      r.pos = end;
    } else r.skip(wt);
  }
  // features: { type, props, geom: [[x,y,...], ...] rings/lines in tile units }
  for (const name in layers) {
    const L = layers[name];
    L.feats = L.feats.map(([s, e]) => {
      r.pos = s;
      let type = 0; const props = {}; let geom = [];
      while (r.pos < e) {
        const t = r.varint(), f = t >> 3, w = t & 7;
        if (f === 2) { const l = r.varint(), ee = r.pos + l; while (r.pos < ee) { const k = r.varint(), v = r.varint(); props[L.keys[k]] = L.values[v]; } }
        else if (f === 3) type = r.varint();
        else if (f === 4) {
          const l = r.varint(), ee = r.pos + l; let x = 0, y = 0, cur = null;
          while (r.pos < ee) {
            const ci = r.varint(), cmd = ci & 7, cnt = ci >> 3;
            if (cmd === 7) { if (cur) cur.push(cur[0], cur[1]); continue; }
            for (let i = 0; i < cnt; i++) {
              const dx = r.varint(), dy = r.varint();
              x += (dx >> 1) ^ -(dx & 1); y += (dy >> 1) ^ -(dy & 1);
              if (cmd === 1) { cur = [x, y]; geom.push(cur); } else cur.push(x, y);
            }
          }
        } else r.skip(w);
      }
      return { type, props, geom };
    });
  }
  return layers;
}

const lon2x = lon => lon2tileX(lon, Z), lat2y = lat => lat2tileY(lat, Z);
const x2lon = x => tileX2lon(x, Z), y2lat = y => tileY2lat(y, Z);

const STREET = new Set(['minor', 'service', 'tertiary', 'secondary', 'primary']);
const LANDUSE = { residential: 1, commercial: 2, retail: 2, industrial: 3 };

// returns { urban: Uint8Array (0 none / 1 res / 2 com / 3 ind), street: metres per cell, water: fine mask, covered: cells with map data }
export async function scanRealUrban(grid, template, radiusKm) {
  const n = N * N, street = new Float32Array(n), land = new Uint8Array(n), water = new Uint8Array(FW * FW), covered = new Uint8Array(n);
  const dLon = radiusKm * 1000 / grid.kx, dLat = radiusKm * 1000 / grid.ky;
  const x0 = Math.floor(lon2x(grid.lon - dLon)), x1 = Math.floor(lon2x(grid.lon + dLon));
  const y0 = Math.floor(lat2y(grid.lat + dLat)), y1 = Math.floor(lat2y(grid.lat - dLat));
  const jobs = [];
  for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) {
    const url = template.replace('{z}', Z).replace('{x}', x).replace('{y}', y);
    jobs.push(fetch(url).then(r => r.ok ? r.arrayBuffer() : null).then(buf => buf && { x, y, layers: decodeTile(buf, ['transportation', 'landuse', 'water']) }).catch(() => null));
  }
  const tiles = (await Promise.all(jobs)).filter(Boolean);
  // local metres (grid frame: x east from west edge, y south from north edge) for tile coords
  const toCell = (tx, ty, ext, px, py) => {
    const lon = x2lon(tx + px / ext), lat = y2lat(ty + py / ext);
    return [(lon - grid.lon) * grid.kx / CELL + N / 2, N / 2 - (lat - grid.lat) * grid.ky / CELL];
  };
  for (const { x, y, layers } of tiles) {
    // which cells this tile speaks for
    const [cx0, cy0] = toCell(x, y, 1, 0, 0), [cx1, cy1] = toCell(x, y, 1, 1, 1);
    for (let cy = Math.max(0, Math.ceil(cy0)); cy < Math.min(N, Math.floor(cy1)); cy++)
      for (let cx = Math.max(0, Math.ceil(cx0)); cx < Math.min(N, Math.floor(cx1)); cx++) covered[cy * N + cx] = 1;
    const W = layers.water;
    if (W) for (const f of W.feats) {
      if (f.type !== 3 || f.props.class === 'swimming_pool') continue;
      fillRings(f.geom.map(r => { const o = []; for (let i = 0; i + 1 < r.length; i += 2) { const [a, b] = toCell(x, y, W.extent, r[i], r[i + 1]); o.push(a * FINE, b * FINE); } return o; }), water);
    }
    const T = layers.transportation;
    if (T) for (const f of T.feats) {
      if (f.type !== 2 || !STREET.has(f.props.class)) continue;
      for (const ln of f.geom) for (let i = 0; i + 3 < ln.length; i += 2) {
        const [ax, ay] = toCell(x, y, T.extent, ln[i], ln[i + 1]), [bx, by] = toCell(x, y, T.extent, ln[i + 2], ln[i + 3]);
        const len = Math.hypot(bx - ax, by - ay) * CELL, steps = Math.max(1, Math.ceil(len / 25));
        for (let s = 0; s < steps; s++) {
          const cx = Math.floor(ax + (bx - ax) * (s + 0.5) / steps), cy = Math.floor(ay + (by - ay) * (s + 0.5) / steps);
          if (cx >= 0 && cy >= 0 && cx < N && cy < N) street[cy * N + cx] += len / steps;
        }
      }
    }
    const LU = layers.landuse;
    if (LU) for (const f of LU.feats) {
      const cls = LANDUSE[f.props.class];
      if (f.type !== 3 || !cls) continue;
      const rings = f.geom.map(r => { const o = []; for (let i = 0; i + 1 < r.length; i += 2) o.push(...toCell(x, y, LU.extent, r[i], r[i + 1])); return o; });
      let minx = 1e9, miny = 1e9, maxx = -1e9, maxy = -1e9;
      for (const r of rings) for (let i = 0; i < r.length; i += 2) { minx = Math.min(minx, r[i]); maxx = Math.max(maxx, r[i]); miny = Math.min(miny, r[i + 1]); maxy = Math.max(maxy, r[i + 1]); }
      for (let cy = Math.max(0, Math.floor(miny)); cy <= Math.min(N - 1, Math.floor(maxy)); cy++)
        for (let cx = Math.max(0, Math.floor(minx)); cx <= Math.min(N - 1, Math.floor(maxx)); cx++) {
          let inside = false;
          const px = cx + 0.5, py = cy + 0.5;
          for (const r of rings) for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
            if ((r[i + 1] > py) !== (r[j + 1] > py) && px < (r[j] - r[i]) * (py - r[i + 1]) / (r[j + 1] - r[i + 1]) + r[i]) inside = !inside;
          }
          if (inside && (!land[cy * N + cx] || cls > 1)) land[cy * N + cx] = cls;
        }
    }
  }
  // urban = urban land-use, or a dense street grid with dense neighbours (a lone country road doesn't count)
  const urban = new Uint8Array(n);
  for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) {
    const k = j * N + i;
    let nb = 0;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) if ((di || dj) && street[k + di + dj * N] >= 110) nb++;
    if (land[k] || (street[k] >= 230 && nb >= 3)) urban[k] = land[k] || 1;
  }
  return { urban, street, water, covered, tiles: tiles.length };
}
