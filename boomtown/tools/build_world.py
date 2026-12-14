"""Builds Boomtown's world geography from public datasets (replaces the Australia-only build_data.py).

Inputs: the folder holding the unzipped downloads (argv[1]):
  wc2.1_10m_bio/wc2.1_10m_bio_{1,5,6,12,15}.tif, wc2.1_10m_srad/wc2.1_10m_srad_{01..12}.tif, wc2.1_10m_elev/wc2.1_10m_elev.tif
      WorldClim 2.1, 10 arc-minutes (1970-2000 normals)          https://worldclim.org
  ne_10m_coastline, ne_10m_rivers_lake_centerlines, ne_10m_rivers_australia, ne_10m_populated_places_simple,
  ne_10m_airports, ne_10m_ports, ne_50m_admin_0_countries        Natural Earth (public domain)

Outputs (into ../data):
  grid.png         2160 x 3240 RGB: three stacked 1080-row bands over the whole globe (1/6 degree cells, row 0 = 90N)
                   band A: R rain mm/16            G hottest-month max (t+20)*4   B coldest-month min (t+60)*2.5
                   band B: R coast km/4 (0 = sea)  G elevation m/25               B solar kJ/100
                   band C: R rain seasonality CV%  G mean temp (t+30)*4           B perennial river km/2
  coast.js, rivers.js, borders.js, places_world.js

Run:  py -I build_world.py <downloads folder>
"""
import json, math, os, sys
import numpy as np
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import shp  # noqa: E402

SRC = sys.argv[1]
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data')
RES, COLS, ROWS = 1 / 6, 2160, 1080
AUS = (112, 154, -44, -10)   # the hand-built Australian data covers this box


def tif(*p):
    a = np.array(Image.open(os.path.join(SRC, *p))).astype(np.float64)
    a[(a < -1e30) | (a >= 65535)] = np.nan
    return a


def bio(n):
    return tif('wc2.1_10m_bio', f'wc2.1_10m_bio_{n}.tif')


rain, tmax, tmin, seas, tmean = bio(12), bio(5), bio(6), bio(15), bio(1)
srad = np.nanmean([tif('wc2.1_10m_srad', f'wc2.1_10m_srad_{m:02d}.tif') for m in range(1, 13)], axis=0)
elev = tif('wc2.1_10m_elev', 'wc2.1_10m_elev.tif')
land = ~np.isnan(rain)
print('grid', rain.shape, 'land cells', int(land.sum()))
lat_row = 90 - (np.arange(ROWS) + 0.5) * RES
DY = 110.57 * RES
DX = np.maximum(111.32 * np.cos(np.radians(lat_row)) * RES, 0.5)[:, None]


def cell(lon, lat):
    return int((90 - lat) / RES), int((lon + 180) / RES) % COLS


def seed_lines(lines, step=0.04):
    m = np.zeros((ROWS, COLS), bool)
    for ln in lines:
        for (x1, y1), (x2, y2) in zip(ln[:-1], ln[1:]):
            n = max(1, int(math.hypot(x2 - x1, y2 - y1) / step))
            for k in range(n + 1):
                r, c = cell(x1 + (x2 - x1) * k / n, y1 + (y2 - y1) * k / n)
                if 0 <= r < ROWS:
                    m[r, c] = True
    return m


def distance(seeds, iters):
    """km from every land cell to the nearest seed cell, by repeated 8-neighbour relaxation over land."""
    d = np.where(seeds & land, 0.0, np.inf)
    inf_row = np.full((1, COLS), np.inf)
    diag = np.sqrt(DX ** 2 + DY ** 2)
    for _ in range(iters):
        up = np.vstack([inf_row, d[:-1]]); dn = np.vstack([d[1:], inf_row])
        cand = [up + DY, dn + DY, np.roll(d, 1, 1) + DX, np.roll(d, -1, 1) + DX,
                np.roll(up, 1, 1) + diag, np.roll(up, -1, 1) + diag, np.roll(dn, 1, 1) + diag, np.roll(dn, -1, 1) + diag]
        nd = np.minimum.reduce([d] + cand)
        nd[~land] = np.inf
        if np.array_equal(nd, d):
            break
        d = nd
    return d


def simplify(pts, tol):
    """Douglas-Peucker, iterative. Closed loops (islands, borders) are split at their farthest point first."""
    if len(pts) < 3:
        return pts
    if pts[0] == pts[-1]:
        x0, y0 = pts[0]
        far = max(range(len(pts)), key=lambda i: (pts[i][0] - x0) ** 2 + (pts[i][1] - y0) ** 2)
        if far in (0, len(pts) - 1):
            return pts[:1]
        return simplify(pts[:far + 1], tol)[:-1] + simplify(pts[far:], tol)
    keep = [False] * len(pts); keep[0] = keep[-1] = True
    stack = [(0, len(pts) - 1)]
    while stack:
        a, b = stack.pop()
        (ax, ay), (bx, by) = pts[a], pts[b]
        dx, dy = bx - ax, by - ay
        n = math.hypot(dx, dy) or 1e-12
        best, bi = -1, -1
        for i in range(a + 1, b):
            px, py = pts[i]
            dd = abs(dx * (py - ay) - dy * (px - ax)) / n
            if dd > best:
                best, bi = dd, i
        if best > tol:
            keep[bi] = True
            stack += [(a, bi), (bi, b)]
    return [p for p, k in zip(pts, keep) if k]


def flat(pts, nd=3):
    return [round(v, nd) for p in pts for v in p[:2]]


def write_js(name, comment, exports):
    path = os.path.join(OUT, name)
    with open(path, 'w', encoding='utf-8') as fh:
        fh.write(comment + '\n')
        for k, v in exports.items():
            fh.write(f'export const {k} = ' + json.dumps(v, separators=(',', ':'), ensure_ascii=False) + ';\n')
    print(name, os.path.getsize(path) // 1024, 'KB')


# ---------------- coast
coast_lines = []
for parts, a in shp.read(os.path.join(SRC, 'ne_10m_coastline', 'ne_10m_coastline')):
    for ln in parts:
        xs = [p[0] for p in ln]; ys = [p[1] for p in ln]
        if (max(xs) - min(xs)) + (max(ys) - min(ys)) < 0.06:
            continue  # specks
        coast_lines.append(ln)
coast = distance(seed_lines(coast_lines), 70)
coast[~land] = 0
print('coast lines', len(coast_lines))

# ---------------- rivers
rivers = []
for fn in ('ne_10m_rivers_lake_centerlines', 'ne_10m_rivers_australia'):
    for parts, a in shp.read(os.path.join(SRC, fn, fn)):
        if not parts:
            continue
        cls = a.get('featurecla') or ''
        if 'Lake' in cls or 'Canal' in cls:
            continue
        for ln in parts:
            if len(ln) < 2:
                continue
            rivers.append({'name': a.get('name') or '', 'rank': a.get('scalerank') or 13,
                           'perennial': 'Intermittent' not in cls, 'pts': ln})
river = distance(seed_lines([r['pts'] for r in rivers if r['perennial']]), 30)
print('rivers', len(rivers))


def enc(a, f):
    return np.clip(np.nan_to_num(f(a), nan=0), 0, 255).round().astype(np.uint8)


A = np.dstack([enc(rain, lambda v: v / 16), enc(tmax, lambda v: (v + 20) * 4), enc(tmin, lambda v: (v + 60) * 2.5)])
B = np.dstack([np.where(land, np.clip(np.ceil(np.nan_to_num(coast, posinf=1020) / 4), 1, 255), 0).astype(np.uint8),
               enc(elev, lambda v: v / 25), enc(srad, lambda v: v / 100)])
C = np.dstack([enc(seas, lambda v: v), enc(tmean, lambda v: (v + 30) * 4),
               enc(np.nan_to_num(river, posinf=510), lambda v: v / 2)])
for band in (A, C):
    band[~land] = 0
B[~land] = 0
os.makedirs(OUT, exist_ok=True)
Image.fromarray(np.vstack([A, B, C]), 'RGB').save(os.path.join(OUT, 'grid.png'), optimize=True)
print('grid.png', os.path.getsize(os.path.join(OUT, 'grid.png')) // 1024, 'KB')

write_js('coast.js', '// Natural Earth 10m coastline (public domain), whole world, simplified. [lon,lat,...] per line',
         {'COAST': [flat(s) for s in (simplify(ln, 0.012) for ln in coast_lines) if len(s) >= 2]})
write_js('rivers.js', '// Natural Earth 10m river centrelines (public domain), whole world, simplified. [name, scalerank, perennial, [lon,lat,...]]',
         {'RIVERS': [[r['name'], r['rank'], 1 if r['perennial'] else 0, flat(simplify(r['pts'], 0.02))] for r in rivers]})

# ---------------- country borders (for "which country is this?")
borders = []
for parts, a in shp.read(os.path.join(SRC, 'ne_50m_admin_0_countries', 'ne_50m_admin_0_countries')):
    rings = [flat(simplify(ln, 0.03), 2) for ln in parts]
    rings = [r for r in rings if len(r) >= 6]
    if rings:
        a3 = a['ADM0_A3'] if a['ADM0_A3'] != '-99' else a['SOV_A3']
        borders.append([a3, a['NAME'], rings, int(a['POP_EST'] or 0), int(a['POP_YEAR'] or 2019)])
write_js('borders.js', '// Natural Earth 1:50m countries (public domain), simplified. [ISO3, name, [[lon,lat,...] rings], population estimate, its year]', {'BORDERS': borders})

# ---------------- world places (outside the Australian hand-built set)
def in_aus(lon, lat):
    return AUS[0] <= lon <= AUS[1] and AUS[2] <= lat <= AUS[3]


places = []
for pt, a in shp.read(os.path.join(SRC, 'ne_10m_populated_places_simple', 'ne_10m_populated_places_simple')):
    lon, lat = a['longitude'], a['latitude']
    pop = a['pop_max'] or 0
    cap = (a['featurecla'] or '').startswith('Admin-0 capital')
    if a['adm0_a3'] == 'AUS' or in_aus(lon, lat) or (pop < 20000 and not cap) or pop <= 0:
        continue
    places.append({'name': a['nameascii'] or a['name'], 'state': a['adm1name'] or '', 'a3': a['adm0_a3'], 'country': a['adm0name'],
                   'lon': round(lon, 4), 'lat': round(lat, 4), 'pop': int(pop), 'cap': cap, 'air': 0, 'port': 0})
print('world places', len(places))
P_lon = np.array([p['lon'] for p in places]); P_lat = np.array([p['lat'] for p in places])


def nearest(lon, lat, km):
    d = np.hypot((P_lon - lon) * 111.32 * math.cos(math.radians(lat)), (P_lat - lat) * 110.57)
    i = int(np.argmin(d))
    return i if d[i] <= km else -1


for pt, a in shp.read(os.path.join(SRC, 'ne_10m_airports', 'ne_10m_airports')):
    t = a['type'] or ''
    if 'spaceport' in t or t == 'military':
        continue
    tier = (3 if (a['scalerank'] or 9) <= 4 else 2) if 'major' in t else 1
    i = nearest(pt[0], pt[1], 45)
    if i >= 0:
        places[i]['air'] = max(places[i]['air'], tier)
for pt, a in shp.read(os.path.join(SRC, 'ne_10m_ports', 'ne_10m_ports')):
    i = nearest(pt[0], pt[1], 20)
    if i >= 0:
        places[i]['port'] = 1


# roads: link each place to its nearest neighbours over land (straits up to ~25 km allowed: bridges and ferries)
def overland(i, j):
    x1, y1, x2, y2 = P_lon[i], P_lat[i], P_lon[j], P_lat[j]
    n = max(2, int(math.hypot(x2 - x1, y2 - y1) / 0.08))
    wet = 0
    for k in range(1, n):
        r, c = cell(x1 + (x2 - x1) * k / n, y1 + (y2 - y1) * k / n)
        if not land[r, c]:
            wet += 1
            if wet * 0.08 * 111 > 25:
                return False
        else:
            wet = 0
    return True


roads, seen = [], set()
for i in range(len(places)):
    d = np.hypot((P_lon - P_lon[i]) * 111.32 * math.cos(math.radians(P_lat[i])), (P_lat - P_lat[i]) * 110.57)
    order = np.argsort(d)[1:9]
    links = 0
    for j in order:
        j = int(j)
        if d[j] > 600 or links >= 4:
            break
        key = (min(i, j), max(i, j))
        if key in seen or not overland(i, j):
            continue
        seen.add(key); roads.append(list(key)); links += 1
print('world road links', len(roads))

rows = [[p['name'], p['state'], p['a3'], p['country'], p['lon'], p['lat'], p['pop'], 1 if p['cap'] else 0, p['air'], p['port']] for p in places]
write_js('places_world.js',
         '// Natural Earth 10m populated places (public domain) outside Australia, pop >= 20,000 plus capitals; airports & ports\n'
         '// from Natural Earth; ROADS_WORLD links each place to up to 4 neighbours over land (a stand-in for the road network).\n'
         '// [name, region, ISO3, country, lon, lat, pop (Natural Earth pop_max, ~2015-2020), capital, airport tier 0-3, port]',
         {'PLACES_WORLD': rows, 'ROADS_WORLD': roads})

for name, la, lo in [('Alice', -23.70, 133.88), ('Sydney', -33.87, 151.0), ('Phoenix', 33.45, -112.07), ('Yakutsk', 62.03, 129.73),
                     ('Lagos', 6.45, 3.4), ('La Paz', -16.5, -68.15), ('Reykjavik', 64.13, -21.9), ('Dubai', 25.2, 55.27)]:
    r, c = cell(lo, la)
    print(f'{name:9s} rain {rain[r, c]:6.0f} tmax {tmax[r, c]:5.1f} tmin {tmin[r, c]:6.1f} coast {coast[r, c]:5.0f}km '
          f'elev {elev[r, c]:5.0f} srad {srad[r, c]:6.0f} river {river[r, c]:5.0f}km')
