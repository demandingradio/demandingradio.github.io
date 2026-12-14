"""Builds Boomtown's national geography data from public datasets.

Inputs (pass the folder that holds them as argv[1]):
  wc/bio/wc2.1_10m_bio_{1,5,6,12,15}.tif   WorldClim 2.1 bioclim, 10 arc-min (1970-2000 normals)
  wc/srad/wc2.1_10m_srad_{01..12}.tif      WorldClim 2.1 solar radiation (kJ m-2 day-1)
  wc/elev/wc2.1_10m_elev.tif               WorldClim 2.1 elevation
  ne/ne_10m_rivers_lake_centerlines.geojson, ne/ne_10m_rivers_australia.geojson, ne/ne_10m_coastline.geojson   Natural Earth

Outputs (into ../data next to this script):
  grid.png   252 x 612 RGB, three stacked 204-row bands over lon 112..154, lat -10..-44 (1/6 deg cells)
             band A: R rain mm/16      G hottest-month max (t-5)*6   B coldest-month min (t+15)*6
             band B: R coast km/4 (0 = sea)  G elevation m/10   B solar (kJ-10000)/50
             band C: R rain seasonality CV%  G mean temp (t+5)*6   B perennial river km/2
  rivers.js  simplified river polylines
  coast.js   simplified coastline polylines

Run:  py -I build_data.py <downloads folder>
"""
import json, math, os, sys
import numpy as np

from PIL import Image

SRC = sys.argv[1]
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data')
LON0, LAT0, RES, COLS, ROWS = 112.0, -10.0, 1 / 6, 252, 204
C0, R0 = int((LON0 + 180) * 6), int((90 - LAT0) * 6)


def crop(path):
    a = np.array(Image.open(path)).astype(np.float64)
    a = a[R0:R0 + ROWS, C0:C0 + COLS]
    a[(a < -1e30) | (a >= 65535)] = np.nan
    return a


def bio(n):
    return crop(os.path.join(SRC, 'wc', 'bio', f'wc2.1_10m_bio_{n}.tif'))


rain, tmax, tmin, seas, tmean = bio(12), bio(5), bio(6), bio(15), bio(1)
srad = np.nanmean([crop(os.path.join(SRC, 'wc', 'srad', f'wc2.1_10m_srad_{m:02d}.tif')) for m in range(1, 13)], axis=0)
elev = crop(os.path.join(SRC, 'wc', 'elev', 'wc2.1_10m_elev.tif'))
land = ~np.isnan(rain)
print('land cells', int(land.sum()), 'rain', np.nanmin(rain), np.nanmax(rain),
      'srad', np.nanmin(srad), np.nanmax(srad), 'tmax', np.nanmin(tmax), np.nanmax(tmax))

rr, cc = np.mgrid[0:ROWS, 0:COLS]
lat = LAT0 - (rr + 0.5) * RES
lon = LON0 + (cc + 0.5) * RES
KX = 111.32 * np.cos(np.radians(lat))
KY = 110.57


def dist_to(points_lon, points_lat, mask):
    """km from every masked cell to the nearest of the given points (equirectangular, fine at this scale)."""
    out = np.full((ROWS, COLS), np.inf)
    plon, plat = np.asarray(points_lon), np.asarray(points_lat)
    idx = np.argwhere(mask)
    for s in range(0, len(idx), 2000):
        chunk = idx[s:s + 2000]
        la, lo = lat[chunk[:, 0], chunk[:, 1]], lon[chunk[:, 0], chunk[:, 1]]
        dx = (plon[None, :] - lo[:, None]) * (111.32 * np.cos(np.radians(la)))[:, None]
        dy = (plat[None, :] - la[:, None]) * KY
        out[chunk[:, 0], chunk[:, 1]] = np.sqrt(dx * dx + dy * dy).min(axis=1)
    return out


# coast distance: from land cells to the Natural Earth 10m coastline
sea = ~land
coast_lines = []
cj = json.load(open(os.path.join(SRC, 'ne', 'ne_10m_coastline.geojson'), encoding='utf-8'))
for f in cj['features']:
    g = f['geometry']
    lines = [g['coordinates']] if g['type'] == 'LineString' else g['coordinates']
    for ln in lines:
        xs = [p[0] for p in ln]; ys = [p[1] for p in ln]
        if max(xs) < 110 or min(xs) > 156 or max(ys) < -45 or min(ys) > -9:
            continue
        if len(ln) < 4 and (max(xs) - min(xs)) < 0.05:
            continue  # specks
        coast_lines.append(ln)
cpl, cpa = [], []
for ln in coast_lines:
    for (x1, y1), (x2, y2) in zip(ln[:-1], ln[1:]):
        n = max(1, int(math.hypot(x2 - x1, y2 - y1) / 0.03))
        for k in range(n):
            cpl.append(x1 + (x2 - x1) * k / n); cpa.append(y1 + (y2 - y1) * k / n)
coast = dist_to(cpl, cpa, land)
coast[sea] = 0
print('coast lines', len(coast_lines), 'pts', len(cpl))

# rivers
rivers = []
for fn in ('ne_10m_rivers_lake_centerlines.geojson', 'ne_10m_rivers_australia.geojson'):
    j = json.load(open(os.path.join(SRC, 'ne', fn), encoding='utf-8'))
    for f in j['features']:
        g = f['geometry']
        if not g:
            continue
        lines = [g['coordinates']] if g['type'] == 'LineString' else g['coordinates']
        p = f['properties']
        cls = str(p.get('featurecla'))
        if 'Lake' in cls:
            continue
        for ln in lines:
            if not ln:
                continue
            if not (110 < ln[0][0] < 155 and -45 < ln[0][1] < -9):
                continue
            rivers.append({'name': p.get('name') or '', 'rank': p.get('scalerank') or 13,
                           'perennial': 'Intermittent' not in cls, 'pts': ln})


def simplify(pts, tol):
    if len(pts) < 3:
        return pts
    a, b = np.array(pts[0]), np.array(pts[-1])
    ab = b - a
    n = np.hypot(*ab) or 1e-12
    d = [abs(ab[0] * (p[1] - a[1]) - ab[1] * (p[0] - a[0])) / n for p in pts[1:-1]]
    i = int(np.argmax(d)) + 1
    if d[i - 1] > tol:
        return simplify(pts[:i + 1], tol)[:-1] + simplify(pts[i:], tol)
    return [pts[0], pts[-1]]


rv_out, plon, plat = [], [], []
for r in rivers:
    s = simplify(r['pts'], 0.015)
    rv_out.append([r['name'], r['rank'], 1 if r['perennial'] else 0,
                   [round(v, 3) for p in s for v in p[:2]]])
    if r['perennial']:
        # densify for the distance field
        for (x1, y1), (x2, y2) in zip(r['pts'][:-1], r['pts'][1:]):
            n = max(1, int(math.hypot(x2 - x1, y2 - y1) / 0.05))
            for k in range(n):
                plon.append(x1 + (x2 - x1) * k / n)
                plat.append(y1 + (y2 - y1) * k / n)
river = dist_to(plon, plat, land)
print('rivers', len(rv_out), 'perennial pts', len(plon))


def enc(a, f):
    return np.clip(np.nan_to_num(f(a), nan=0), 0, 255).round().astype(np.uint8)


A = np.dstack([enc(rain, lambda v: v / 16), enc(tmax, lambda v: (v - 5) * 6), enc(tmin, lambda v: (v + 15) * 6)])
B = np.dstack([np.where(land, np.clip(np.ceil(coast / 4), 1, 255), 0).astype(np.uint8),
               enc(elev, lambda v: v / 10), enc(srad, lambda v: (v - 10000) / 50)])
C = np.dstack([enc(seas, lambda v: v), enc(tmean, lambda v: (v + 5) * 6), enc(river, lambda v: v / 2)])
for band in (A, B, C):
    band[~land] = band[~land] * [0, 1, 0] if band is B else 0
img = np.vstack([A, B, C])
os.makedirs(OUT, exist_ok=True)
Image.fromarray(img, 'RGB').save(os.path.join(OUT, 'grid.png'), optimize=True)

cs_out = []
for ln in coast_lines:
    sm = simplify(ln, 0.004)
    if len(sm) >= 2:
        cs_out.append([round(v, 3) for p in sm for v in p[:2]])
with open(os.path.join(OUT, 'coast.js'), 'w', encoding='utf-8') as fh:
    fh.write('// Natural Earth 10m coastline (public domain), Australian region, simplified. [lon,lat,...] per line\n')
    fh.write('export const COAST = ' + json.dumps(cs_out, separators=(',', ':')) + ';\n')
print('coast.js', os.path.getsize(os.path.join(OUT, 'coast.js')))

with open(os.path.join(OUT, 'rivers.js'), 'w', encoding='utf-8') as fh:
    fh.write('// Natural Earth 10m river centrelines (public domain), simplified. [name, scalerank, perennial, [lon,lat,...]]\n')
    fh.write('export const RIVERS = ' + json.dumps(rv_out, separators=(',', ':')) + ';\n')
print('wrote', os.path.getsize(os.path.join(OUT, 'grid.png')), 'bytes png,',
      os.path.getsize(os.path.join(OUT, 'rivers.js')), 'bytes rivers')

# spot checks
for name, la, lo in [('Alice', -23.70, 133.88), ('Sydney', -33.87, 151.0), ('Perth', -31.95, 115.95),
                     ('Darwin', -12.46, 130.9), ('Hobart', -42.88, 147.3), ('Marble Bar', -21.17, 119.74)]:
    r, c = int((LAT0 - la) / RES), int((lo - LON0) / RES)
    print(f'{name:10s} rain {rain[r, c]:6.0f} tmax {tmax[r, c]:5.1f} tmin {tmin[r, c]:5.1f} coast {coast[r, c]:5.0f}km '
          f'elev {elev[r, c]:5.0f} srad {srad[r, c]:6.0f} river {river[r, c]:5.0f}km seas {seas[r, c]:4.0f}')
