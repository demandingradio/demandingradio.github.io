// Map rendering: world overlays, real + player city labels, and the player cities themselves
// (zone canvas, generated streets, procedural 3D buildings, roads, project markers).
import { GRID, forEachCell, climateAt, suitability, ALL_MINERALS as MINERALS, ALL_DRAWS as DRAWS } from './geo.js';
import { RIVERS } from '../data/rivers.js';
import { DEM_URL } from './terrain.js';
import { N, Z, F, CELL } from './city.js';
import { CATALOG } from './catalog.js';
import { fmtPop, haversine, hash2, ptFeat as pt, lineFeat as line } from './util.js';
import { buildStreets, placeBuildings, streetFeatures } from './streets.js';
import { paintPhoto, downsample } from './photo.js';
import { pickDonor, loadDonor } from './donor.js';
import { paintGeo, depositRows, version as paintVersion } from './paintres.js';

// map lines and markers that 'Pure satellite' hides (the city's streets and roads are painted into its photo instead)
const PURE_HIDE = ['bt-streets', 'bt-streets-case', 'bt-art', 'bt-art-case', 'bt-roads', 'bt-roads-case', 'bt-rail', 'bt-rail-hatch', 'bt-metro', 'bt-stations', 'bt-bldg', 'bt-bldg-flat', 'bt-links'];

const FONT = ['Noto Sans Regular'], FONT_B = ['Noto Sans Bold'];
const SAT_URL = 'https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2020_3857/default/g/{z}/{y}/{x}.jpg';
const SAT_ATTR = '<a href="https://s2maps.eu">Sentinel-2 cloudless – https://s2maps.eu</a> by <a href="https://eox.at">EOX IT Services GmbH</a> (Contains modified Copernicus Sentinel data 2020)';
// satellite tones for a city's cells (pixels are mottled per cell, then grained)
const SAT_RGB = {
  [Z.RES]: [[150, 138, 124], [120, 128, 104], [168, 150, 134], [104, 116, 92]],
  [Z.COM]: [[176, 174, 170], [150, 150, 150], [196, 194, 188]],
  [Z.IND]: [[192, 192, 188], [170, 172, 176], [150, 134, 118]],
  [Z.PARK]: [[72, 102, 60], [86, 116, 70], [64, 92, 58]],
};
// zone tints, SimCity convention: residential green, commercial blue, industrial yellow, parks green
const ZONE_RGB = { [Z.RES]: [64, 170, 72], [Z.COM]: [52, 110, 220], [Z.IND]: [222, 176, 30], [Z.PARK]: [86, 160, 70] };
const empty = () => ({ type: 'FeatureCollection', features: [] });

export class Renderer {
  constructor(map, world) {
    this.map = map; this.world = world;
    this.cityViews = new Map();
    this.markers = new Map();
    this.night = false;
    this.overlay = null;
    this.showZones = false;
    this.satellite = true;
    this.pure = false;        // 'Pure satellite': cities painted as photo, no map lines
    this.nightOrig = new Map();
    this.satHidden = [];
  }

  init() {
    const m = this.map;
    // hide the basemap's own city/town labels: we draw our own with live populations
    const names = this.world.places.map(p => p.name);
    for (const id of ['label_city', 'label_city_capital']) if (m.getLayer(id)) m.setLayoutProperty(id, 'visibility', 'none');
    if (m.getLayer('label_town')) m.setFilter('label_town', ['all', m.getFilter('label_town') || true, ['!', ['in', ['get', 'name'], ['literal', names]]]].filter(x => x !== true));
    // Sentinel-2 cloudless satellite imagery (EOX), under everything; the default look
    m.addSource('s2', { type: 'raster', tiles: [SAT_URL], tileSize: 256, maxzoom: 14, attribution: SAT_ATTR });
    const firstReal = m.getStyle().layers.find(l => l.type !== 'background')?.id;
    m.addLayer({ id: 'sat', type: 'raster', source: 's2', paint: { 'raster-fade-duration': 150, 'raster-saturation': 0.08, 'raster-contrast': 0.06 } }, firstReal);
    // terrain shading
    m.addSource('dem', { type: 'raster-dem', tiles: [DEM_URL], tileSize: 256, encoding: 'terrarium', maxzoom: 13, attribution: 'Terrain: <a href="https://registry.opendata.aws/terrain-tiles/">AWS Terrain Tiles</a>' });
    const below = m.getLayer('waterway_tunnel') ? 'waterway_tunnel' : undefined;
    m.addLayer({ id: 'bt-hill', type: 'hillshade', source: 'dem', minzoom: 5, paint: { 'hillshade-exaggeration': 0.32, 'hillshade-shadow-color': '#5a4a3a', 'hillshade-highlight-color': '#fffaf0', 'hillshade-accent-color': '#6b5a48' } }, below);
    this.belowWater = below;
    m.on('zoomend', () => this.onZoom());
    // world overlay image (Web Mercator rows between ±OVL_LAT)
    m.addSource('bt-ovl', { type: 'image', url: blankPNG(), coordinates: [[-180, OVL_LAT], [180, OVL_LAT], [180, -OVL_LAT], [-180, -OVL_LAT]] });
    m.addLayer({ id: 'bt-ovl', type: 'raster', source: 'bt-ovl', layout: { visibility: 'none' }, paint: { 'raster-opacity': 0.62, 'raster-resampling': 'linear' } }, below);
    // resources overlay: rivers + minerals + tourism
    m.addSource('bt-rivers', { type: 'geojson', data: riversGeo() });
    m.addLayer({ id: 'bt-rivers', type: 'line', source: 'bt-rivers', layout: { visibility: 'none' }, paint: { 'line-color': ['case', ['get', 'p'], '#2f7fe0', '#86b3e8'], 'line-width': ['case', ['get', 'p'], 2, 1.2], 'line-dasharray': ['case', ['get', 'p'], ['literal', [1, 0]], ['literal', [2, 2]]] } });
    // painted resources sit under the markers; shown with the Resources overlay or while painting
    m.addSource('bt-paint', { type: 'geojson', data: paintGeo() });
    m.addLayer({ id: 'bt-paint', type: 'fill', source: 'bt-paint', layout: { visibility: 'none' }, paint: { 'fill-color': ['get', 'c'], 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 4, 0.75, 10, 0.5], 'fill-antialias': false } });
    m.addSource('bt-res', { type: 'geojson', data: resourcesGeo() });
    m.addLayer({ id: 'bt-res', type: 'circle', source: 'bt-res', layout: { visibility: 'none' }, paint: { 'circle-radius': ['+', 4, ['*', 2, ['get', 'size']]], 'circle-color': ['case', ['==', ['get', 'k'], 'mine'], '#8a5a2b', '#e0a000'], 'circle-stroke-color': '#fff', 'circle-stroke-width': 1.5 } });
    m.addLayer({ id: 'bt-res-lbl', type: 'symbol', source: 'bt-res', minzoom: 4.5, layout: { visibility: 'none', 'text-field': ['concat', ['case', ['==', ['get', 'k'], 'mine'], '⛏ ', '★ '], ['get', 'name']], 'text-font': FONT, 'text-size': 11, 'text-offset': [0, 1.1], 'text-anchor': 'top', 'text-optional': true }, paint: { 'text-color': ['case', ['==', ['get', 'k'], 'mine'], '#6b4220', '#8a6200'], 'text-halo-color': '#fff', 'text-halo-width': 1.4 } });
    // player city layers (shared sources across cities)
    m.addSource('bt-streets', { type: 'geojson', data: empty() });
    // local streets (white) and a generated arterial grid every 1.5 km (yellow, like the basemap's main roads)
    const notArt = ['!=', ['get', 'k'], 'art'], isArt = ['==', ['get', 'k'], 'art'];
    const sw = (z, loc, col) => [z, ['match', ['get', 'k'], 'col', col, loc]];
    m.addLayer({ id: 'bt-streets-case', type: 'line', source: 'bt-streets', minzoom: 10, filter: notArt, layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#cfcdca', 'line-width': ['interpolate', ['exponential', 1.6], ['zoom'], ...sw(10, 0.5, 0.8), ...sw(13, 2.2, 3.2), ...sw(15, 5.5, 7.5), ...sw(17, 13, 17)], 'line-opacity': ['interpolate', ['linear'], ['zoom'], 10, 0, 11, 1] } });
    m.addLayer({ id: 'bt-streets', type: 'line', source: 'bt-streets', minzoom: 10, filter: notArt, layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#ffffff', 'line-width': ['interpolate', ['exponential', 1.6], ['zoom'], ...sw(10, 0.25, 0.45), ...sw(13, 1.3, 2.1), ...sw(15, 4, 5.8), ...sw(17, 10, 13)], 'line-opacity': ['interpolate', ['linear'], ['zoom'], 10, 0, 11, 1] } });
    m.addLayer({ id: 'bt-art-case', type: 'line', source: 'bt-streets', minzoom: 8, filter: isArt, layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#e9ac77', 'line-width': ['interpolate', ['exponential', 1.5], ['zoom'], 8, 0.5, 10, 1.6, 13, 4.5, 17, 18], 'line-opacity': ['interpolate', ['linear'], ['zoom'], 8, 0, 9, 1] } });
    m.addLayer({ id: 'bt-art', type: 'line', source: 'bt-streets', minzoom: 8, filter: isArt, layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#ffeeaa', 'line-width': ['interpolate', ['exponential', 1.5], ['zoom'], 8, 0.3, 10, 1, 13, 3.2, 17, 14], 'line-opacity': ['interpolate', ['linear'], ['zoom'], 8, 0, 9, 1] } });
    m.addSource('bt-links', { type: 'geojson', data: empty() });
    m.addLayer({ id: 'bt-links', type: 'line', source: 'bt-links', paint: { 'line-color': ['match', ['get', 'k'], 'water', '#3b86d6', 'power', '#8d6bd8', '#9a6a3a'], 'line-width': ['interpolate', ['linear'], ['zoom'], 5, 1, 12, 3], 'line-dasharray': [2, 1.5], 'line-opacity': ['case', ['get', 'built'], 0.9, 0.45] } });
    m.addSource('bt-roads', { type: 'geojson', data: empty() });
    // zoom curve outside, per-type widths inside (MapLibre needs zoom interpolation at the top level)
    const roadW = (mw, acc, other) => ['interpolate', ['exponential', 1.4], ['zoom'],
      ...[[6, 0.4, 0.4], [10, 1, 1], [14, 4.6, 4.6], [18, 13.8, 13.8]].flatMap(([z, f]) => [z, ['match', ['get', 'type'], 'motorway', mw * f, 'access', acc * f, other * f]])];
    m.addLayer({ id: 'bt-roads-case', type: 'line', source: 'bt-roads', filter: ['in', ['get', 'type'], ['literal', ['avenue', 'motorway', 'highway', 'access']]], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': ['match', ['get', 'type'], 'access', '#cfcdca', '#e9ac77'], 'line-width': roadW(2.6, 1.4, 2) } });
    m.addLayer({ id: 'bt-roads', type: 'line', source: 'bt-roads', filter: ['in', ['get', 'type'], ['literal', ['avenue', 'motorway', 'highway', 'access']]], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': ['match', ['get', 'type'], 'motorway', '#ffcc88', 'access', '#ffffff', '#ffeeaa'], 'line-width': roadW(1.8, 0.8, 1.3) } });
    m.addLayer({ id: 'bt-rail', type: 'line', source: 'bt-roads', filter: ['in', ['get', 'type'], ['literal', ['railway', 'hsr']]], paint: { 'line-color': ['match', ['get', 'type'], 'hsr', '#7a7f8a', '#a9a9a9'], 'line-width': ['interpolate', ['linear'], ['zoom'], 6, 1.2, 14, 3.5] } });
    m.addLayer({ id: 'bt-rail-hatch', type: 'line', source: 'bt-roads', filter: ['in', ['get', 'type'], ['literal', ['railway', 'hsr']]], minzoom: 9, paint: { 'line-color': '#fff', 'line-width': ['interpolate', ['linear'], ['zoom'], 9, 1, 14, 2.5], 'line-dasharray': [0.3, 2.5] } });
    m.addLayer({ id: 'bt-metro', type: 'line', source: 'bt-roads', filter: ['==', ['get', 'type'], 'metro'], paint: { 'line-color': '#e0453a', 'line-width': ['interpolate', ['linear'], ['zoom'], 8, 1.5, 14, 4], 'line-opacity': 0.85 } });
    m.addSource('bt-stations', { type: 'geojson', data: empty() });
    m.addLayer({ id: 'bt-stations', type: 'circle', source: 'bt-stations', minzoom: 10, paint: { 'circle-radius': ['interpolate', ['linear'], ['zoom'], 10, 2.5, 15, 6], 'circle-color': '#fff', 'circle-stroke-color': '#e0453a', 'circle-stroke-width': 2 } });
    m.addSource('bt-bldg', { type: 'geojson', data: empty() });
    m.addLayer({ id: 'bt-bldg-flat', type: 'fill', source: 'bt-bldg', minzoom: 13, maxzoom: 14.2, paint: { 'fill-color': 'hsl(35,8%,85%)', 'fill-outline-color': 'hsl(35,6%,79%)' } });
    m.addLayer({ id: 'bt-bldg', type: 'fill-extrusion', source: 'bt-bldg', minzoom: 14, paint: { 'fill-extrusion-color': ['get', 'c'], 'fill-extrusion-height': ['interpolate', ['linear'], ['zoom'], 14, 0, 14.6, ['get', 'h']], 'fill-extrusion-opacity': 0.88 } });
    // labels for every place + player cities
    m.addSource('bt-places', { type: 'geojson', data: empty() });
    // night glow: soft blurred discs under the city dots, sized by population (night mode only)
    m.addLayer({ id: 'bt-glow', type: 'circle', source: 'bt-places', layout: { visibility: 'none' }, filter: ['>=', ['get', 'pop'], 3000], paint: {
      'circle-radius': ['interpolate', ['linear'], ['zoom'], 3, ['+', 3, ['*', 0.011, ['sqrt', ['get', 'pop']]]], 7, ['+', 6, ['*', 0.04, ['sqrt', ['get', 'pop']]]], 10, ['+', 10, ['*', 0.09, ['sqrt', ['get', 'pop']]]]],
      'circle-color': '#ffb24a', 'circle-blur': 1, 'circle-opacity': ['interpolate', ['linear'], ['zoom'], 3, 0.9, 9, 0.55, 11, 0] } });
    m.addLayer({ id: 'bt-dots', type: 'circle', source: 'bt-places', filter: ['any', ['get', 'mine'], ['>=', ['get', 'pop'], ['interpolate', ['linear'], ['zoom'], 1.5, 5000000, 3, 1200000, 4, 300000, 5, 60000, 6.5, 9000, 8, 0]]], paint: {
      'circle-radius': ['interpolate', ['linear'], ['zoom'], 1.5, ['+', 1, ['*', 0.0011, ['sqrt', ['get', 'pop']]]], 3, ['+', 1.5, ['*', 0.0022, ['sqrt', ['get', 'pop']]]], 8, ['+', 3, ['*', 0.006, ['sqrt', ['get', 'pop']]]], 11, ['+', 3, ['*', 0.004, ['sqrt', ['get', 'pop']]]]],
      'circle-color': ['case', ['get', 'mine'], '#f2a900', '#ffffff'], 'circle-stroke-color': ['case', ['get', 'mine'], '#7a4a00', '#555'], 'circle-stroke-width': ['case', ['get', 'mine'], 2, 1.2],
      'circle-opacity': ['interpolate', ['linear'], ['zoom'], 9, 1, 11, 0], 'circle-stroke-opacity': ['interpolate', ['linear'], ['zoom'], 9, 1, 11, 0] } });
    m.addLayer({ id: 'bt-labels', type: 'symbol', source: 'bt-places', filter: ['any', ['get', 'mine'], ['>=', ['get', 'pop'], ['interpolate', ['linear'], ['zoom'], 1.5, 5000000, 3, 1200000, 4, 300000, 5, 60000, 6.5, 9000, 8, 0]]], layout: {
      'text-field': ['format', ['get', 'name'], { 'text-font': ['literal', FONT_B] }, '\n', {}, ['get', 'ptxt'], { 'font-scale': 0.82, 'text-font': ['literal', FONT] }],
      'text-font': FONT, 'text-size': ['interpolate', ['linear'], ['zoom'], 3, ['case', ['get', 'mine'], 13, ['>=', ['get', 'pop'], 1000000], 13, 11], 9, ['case', ['get', 'mine'], 17, ['>=', ['get', 'pop'], 1000000], 17, 13]],
      'text-anchor': 'top', 'text-offset': [0, 0.55], 'symbol-sort-key': ['-', 0, ['get', 'pop']], 'text-max-width': 12, 'text-padding': 3 },
      paint: { 'text-color': ['case', ['get', 'mine'], '#7a3d00', '#222'], 'text-halo-color': ['case', ['get', 'mine'], '#ffe7a8', '#ffffff'], 'text-halo-width': 1.6 } });
    // tool previews
    m.addSource('bt-preview', { type: 'geojson', data: empty() });
    m.addLayer({ id: 'bt-preview-fill', type: 'fill', source: 'bt-preview', filter: ['==', ['geometry-type'], 'Polygon'], paint: { 'fill-color': ['coalesce', ['get', 'c'], '#ffffff'], 'fill-opacity': 0.35, 'fill-outline-color': '#ffffff' } });
    m.addLayer({ id: 'bt-preview-line', type: 'line', source: 'bt-preview', filter: ['==', ['geometry-type'], 'LineString'], paint: { 'line-color': ['coalesce', ['get', 'c'], '#ff7a00'], 'line-width': 4, 'line-dasharray': [1.5, 1] } });
    m.addLayer({ id: 'bt-preview-pt', type: 'circle', source: 'bt-preview', filter: ['==', ['geometry-type'], 'Point'], paint: { 'circle-radius': ['coalesce', ['get', 'r'], 6], 'circle-color': ['coalesce', ['get', 'c'], '#ff7a00'], 'circle-stroke-color': '#fff', 'circle-stroke-width': 2, 'circle-opacity': 0.9 } });
    this.updatePlaces();
  }

  // ---------------- real + player labels
  updatePlaces() {
    const feats = [];
    for (const p of this.world.places) {
      if (p.adoptedBy) continue;
      feats.push(pt(p.lon, p.lat, { name: p.name, pop: Math.round(p.pop), ptxt: fmtPop(p.pop), mine: false, id: p.id }));
    }
    for (const c of this.world.cities) feats.push(pt(c.lon, c.lat, { name: c.name, pop: Math.round(c.pop), ptxt: fmtPop(c.pop) + ' · yours', mine: true, id: c.id }));
    this.map.getSource('bt-places')?.setData({ type: 'FeatureCollection', features: feats });
  }

  // ---------------- per-city views
  // The zone layer is a canvas drawn at 2 px per cell, blurred and re-thresholded so built-up land
  // has soft, rounded edges instead of 250 m squares, and cut exactly to the real coastline.
  view(c) {
    let v = this.cityViews.get(c.id);
    if (!v) {
      const S = 4, canvas = document.createElement('canvas');
      canvas.width = canvas.height = N * S;
      const mk = () => { const cv = document.createElement('canvas'); cv.width = cv.height = N; return cv; };
      const col = mk(), occ = mk();
      v = { S, canvas, ctx: canvas.getContext('2d', { willReadFrequently: true }), col, occ, colImg: col.getContext('2d').createImageData(N, N), occImg: occ.getContext('2d').createImageData(N, N), ver: -1, net: null, netVer: -1, src: 'bt-zone-' + c.id };
      this.cityViews.set(c.id, v);
      this.map.addSource(v.src, { type: 'canvas', canvas, coordinates: c.grid.quad(), animate: false });
      this.map.addLayer({ id: v.src, type: 'raster', source: v.src, paint: { 'raster-resampling': 'linear', 'raster-opacity': ['interpolate', ['linear'], ['zoom'], 11, 1, 14, 0.75, 16, 0.55], 'raster-fade-duration': 0 } }, this.belowWater);
    }
    return v;
  }
  removeCity(id) {
    const v = this.cityViews.get(id);
    if (v) { this.map.removeLayer(v.src); this.map.removeSource(v.src); this.dropPhoto(v); this.cityViews.delete(id); }
  }

  // ---------------- 'Pure satellite'
  pureOn() { return this.pure && this.satellite && !this.night && !this.showZones; }
  setPure(on) { this.pure = on; this.applyPure(); }
  applyPure() {
    const on = this.pureOn(), m = this.map;
    this._pureState = on;
    const keepHidden = new Set(this.replay?.hide || []);
    for (const id of PURE_HIDE) if (m.getLayer(id) && !(keepHidden.has(id) && !on)) m.setLayoutProperty(id, 'visibility', on ? 'none' : 'visible');
    m.getContainer().classList.toggle('pure', on);
    for (const c of this.world.cities) this.drawZones(c, true);
  }
  dropPhoto(v) {
    if (!v.psrc) return;
    if (this.map.getLayer(v.psrc)) this.map.removeLayer(v.psrc);
    if (this.map.getSource(v.psrc)) this.map.removeSource(v.psrc);
    v.psrc = null; v.pcanvas = null; v.pkey = null; v.ptier = null;
  }
  // the city painted as satellite imagery (slow-ish, so at most every 2 s unless forced)
  drawPhoto(c, force) {
    const g = c.grid, v = this.view(c), m = this.map, now = performance.now();
    if (!force && (v.pver === g.version || now < (v.pnext || 0))) return;
    v.pver = g.version; v.pnext = now + 2000;
    this.wantDonor(c, v);
    const inReplay = this.replay?.c === c;
    // every building's footprint over the whole city (cached per grid version)
    if (v.bver !== g.version) {
      const sp = g.span(0);
      v.bldgs = sp ? placeBuildings(g, this.netFor(c), [(sp[0] - N / 2) * CELL, (N / 2 - sp[3] - 1) * CELL, (sp[2] + 1 - N / 2) * CELL, (N / 2 - sp[1]) * CELL], 250000) : [];
      v.bver = g.version;
    }
    const res = paintPhoto(g, this.netFor(c), c.roads, { ry: inReplay ? this.replay.y - 1900 : 0, maxP: inReplay ? 12 : 24, canvas: v.pmaster, rain: (v.rain ??= climateAt(c.lon, c.lat)?.rain ?? 700), donor: v.donor || null, buildings: v.bldgs });
    if (!res) { if (v.psrc) m.setLayoutProperty(v.psrc, 'visibility', 'none'); return; }
    v.pmaster = res.canvas; v.pquad = res.quad; v.pbase = res.key;
    this.showPhoto(c, v, true);
  }
  // zoomed out, show a smoothed smaller copy: a full-detail canvas squeezed onto a few screen pixels sparkles
  photoTier() { const z = this.map.getZoom(); return z < 10 ? 8 : z < 11 ? 4 : z < 12.2 ? 2 : 1; }
  showPhoto(c, v, fresh) {
    const m = this.map, tier = this.photoTier();
    if (!v.pmaster) return;
    if (!fresh && v.ptier === tier) return;
    const disp = tier === 1 ? v.pmaster : downsample(v.pmaster, tier);
    const key = v.pbase + '|' + tier;
    if (!v.psrc || v.pkey !== key || v.pcanvas !== disp) {
      this.dropPhoto(v);
      v.psrc = 'bt-photo-' + c.id;
      m.addSource(v.psrc, { type: 'canvas', canvas: disp, coordinates: v.pquad, animate: false });
      m.addLayer({ id: v.psrc, type: 'raster', source: v.psrc, paint: { 'raster-resampling': 'linear', 'raster-fade-duration': 0 } }, this.belowWater);
    }
    v.pcanvas = disp; v.pkey = key; v.ptier = tier;
    m.setLayoutProperty(v.psrc, 'visibility', 'visible');
    const src = m.getSource(v.psrc);
    if (src) { src.play(); requestAnimationFrame(() => requestAnimationFrame(() => src.pause())); }
  }
  onZoom() { if (!this.pureOn()) return; for (const c of this.world.cities) { const v = this.cityViews.get(c.id); if (v?.pmaster && v.mode === 'pure') this.showPhoto(c, v, false); } }
  // borrow the look of the nearest big real city (fetched once, in the background)
  wantDonor(c, v) {
    if (v.donorAsked) return;
    v.donorAsked = true;
    const place = pickDonor(this.world.places, c.lon, c.lat, p => !!p.adoptedBy);
    if (!place) return;
    loadDonor(place).then(d => { if (!d) return; v.donor = d; v.donorName = d.name; if (this.cityViews.get(c.id) === v && this.pureOn()) this.drawPhoto(c, true); });
  }

  drawZones(c, force = false) {
    const g = c.grid, v = this.view(c);
    if (!g.ready) return;
    if (this.pureOn()) {
      if (v.mode !== 'pure') { this.map.setLayoutProperty(v.src, 'visibility', 'none'); v.mode = 'pure'; }
      this.drawPhoto(c, force);
      return;
    }
    if (v.mode !== 'map') { this.map.setLayoutProperty(v.src, 'visibility', 'visible'); if (v.psrc) this.map.setLayoutProperty(v.psrc, 'visibility', 'none'); v.mode = 'map'; force = true; }
    if (!force && v.ver === g.version) return;
    v.ver = g.version;
    const d = v.colImg.data, oc = v.occImg.data, zoneView = this.showZones, night = this.night, sat = this.satellite;
    const ry = this.replay?.c === c ? this.replay.y - 1900 : 0;   // time-lapse: only cells built by this year
    for (let k = 0; k < N * N; k++) {
      let z = g.zone[k], l = g.level[k];
      const o = k * 4;
      if (ry && (!g.built[k] || g.built[k] > ry) && z !== Z.PARK) z = l = 0;
      else if (ry && z === Z.PARK && !(g.flags[k] & F.EXIST) && g.born[k] > ry + 1900) z = l = 0;
      let r = 0, gg = 0, b = 0, a = 0;
      if (z) {
        const exist = g.flags[k] & F.EXIST;
        if (night) {
          if (l && z !== Z.PARK) { const s = Math.min(1, 0.45 + l * 0.09); r = 255; gg = 150 + 70 * s; b = 40 + 90 * s * s; a = Math.round(140 + 100 * s); if (z === Z.IND) { gg -= 40; a -= 40; } }
        } else if (!zoneView && !l && sat) {
          if (z === Z.PARK) { r = 88; gg = 112; b = 66; a = 140; } else { r = 168; gg = 146; b = 116; a = 120; }  // cleared earth
        } else if (zoneView || !l) {
          [r, gg, b] = ZONE_RGB[z]; a = l ? 150 : 80;
          if (zoneView && l) { const f = 1 - l * 0.08; r *= f; gg *= f; b *= f; a = 190; }
        } else if (!exist && sat) {
          // what a suburb looks like from orbit: roofs, trees, concrete; denser = greyer, fewer trees
          const pal = SAT_RGB[z], pick = pal[Math.floor(hash2(k, 17) * pal.length)];
          const grey = z === Z.RES ? Math.min(1, l * 0.18) : 0;
          r = pick[0] + (150 - pick[0]) * grey; gg = pick[1] + (148 - pick[1]) * grey; b = pick[2] + (144 - pick[2]) * grey;
          a = z === Z.PARK ? 200 : 235;
        } else if (!exist) {
          // tuned to sit alongside the basemap's own residential land-use tint
          if (z === Z.RES) { const s = l * 3; r = 222 - s; gg = 217 - s; b = 214 - s; a = 215; }
          else if (z === Z.COM) { r = 226 - l * 3; gg = 210 - l * 3; b = 212 - l * 3; a = 225; }
          else if (z === Z.IND) { r = 218; gg = 214; b = 228; a = 225; }
          else if (z === Z.PARK) { r = 205; gg = 228; b = 186; a = 235; }
        }
      }
      d[o] = r; d[o + 1] = gg; d[o + 2] = b; d[o + 3] = a;
      oc[o] = oc[o + 1] = oc[o + 2] = 255; oc[o + 3] = a ? 255 : 0;
    }
    v.col.getContext('2d').putImageData(v.colImg, 0, 0);
    v.occ.getContext('2d').putImageData(v.occImg, 0, 0);
    this.soften(g, v, sat && !night && !zoneView);
    const src = this.map.getSource(v.src);
    if (src) { src.play(); requestAnimationFrame(() => requestAnimationFrame(() => src.pause())); }
  }

  // blur the cell picture, keep a crisp rounded edge, and cut out real water
  soften(g, v, grain = false) {
    const W = N * v.S, ctx = v.ctx;
    const sp = g.span(3);
    ctx.clearRect(0, 0, W, W);
    if (!sp) return;
    const draw = img => { ctx.clearRect(0, 0, W, W); ctx.filter = 'blur(1.4px)'; ctx.imageSmoothingEnabled = true; ctx.drawImage(img, 0, 0, W, W); ctx.filter = 'none'; };
    const x0 = sp[0] * v.S, y0 = sp[1] * v.S, w = (sp[2] - sp[0] + 1) * v.S, h = (sp[3] - sp[1] + 1) * v.S;
    draw(v.occ);
    const occ = ctx.getImageData(x0, y0, w, h).data;
    draw(v.col);
    const im = ctx.getImageData(x0, y0, w, h), d = im.data;
    const FW = N * 4, fine = g.wfine, f = 4 / v.S;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const o = (y * w + x) * 4, m = occ[o + 3] / 255;
      if (m < 0.3) { d[o + 3] = 0; continue; }
      const edge = Math.min(1, (m - 0.3) / 0.16);
      let a = d[o + 3] / Math.max(m, 0.01);
      if (fine && fine[((y0 + y) * f + 1) * FW + (x0 + x) * f + 1]) a = 0;
      d[o + 3] = Math.min(255, a * edge);
      if (grain) {
        // per-pixel speckle (roofs, trees, shadows) so it reads as imagery, not paint
        const n = hash2(x0 + x, y0 + y, 3), m2 = 0.78 + 0.4 * n * n;
        d[o] = Math.min(255, d[o] * m2); d[o + 1] = Math.min(255, d[o + 1] * m2); d[o + 2] = Math.min(255, d[o + 2] * m2);
        if (n < 0.07) { d[o] *= 0.55; d[o + 1] *= 0.62; d[o + 2] *= 0.5; } // tree crowns / shadows
      }
    }
    ctx.clearRect(0, 0, W, W);
    ctx.putImageData(im, x0, y0);
  }

  // a city's organic street network, rebuilt only when its grid has changed
  // (and then only the neighbourhoods that changed: deterministic per superblock)
  netFor(c) {
    const g = c.grid, v = this.view(c);
    if (!v.net || v.netVer !== g.version) { v.net = buildStreets(g, v.cache ??= new Map()); v.netVer = g.version; }
    return v.net;
  }

  drawStreets() {
    const feats = [];
    for (const c of this.world.cities) if (c.grid.ready) feats.push(...streetFeatures(c.grid, this.netFor(c)));
    this.map.getSource('bt-streets')?.setData({ type: 'FeatureCollection', features: feats });
  }

  drawRoads() {
    const feats = [], stations = [];
    for (const c of this.world.cities) {
      for (const r of c.roads) if (r.type !== 'access') feats.push(line(r.pts, { type: r.type })); // the access lane follows real local roads
      const g = c.grid;
      for (const [i, j] of c.stations || []) { const [lo, la] = g.centre(i, j); stations.push(pt(lo, la, {})); }
    }
    this.map.getSource('bt-roads')?.setData({ type: 'FeatureCollection', features: feats });
    this.map.getSource('bt-stations')?.setData({ type: 'FeatureCollection', features: stations });
  }

  // remote assets: connecting lines + emoji markers (markers hidden at national zoom)
  drawProjects() {
    this.map.getContainer().classList.toggle('far', this.map.getZoom() < 6.5);
    const feats = [];
    const seen = new Set();
    for (const c of this.world.cities) {
      for (const p of c.projects) {
        if (p.lon == null) continue;
        const d = CATALOG[p.type];
        seen.add(p.id);
        const km = haversine(c.lon, c.lat, p.lon, p.lat);
        if (km > 3) feats.push(line([[c.lon, c.lat], [p.lon, p.lat]], { k: d.group === 'water' ? 'water' : d.group === 'power' ? 'power' : 'road', built: p.status === 'active' }));
        let mk = this.markers.get(p.id);
        if (!mk) {
          const elx = document.createElement('div');
          elx.className = 'asset';
          elx.title = d.name;
          elx.innerHTML = `<span>${d.icon}</span>`;
          mk = new maplibregl.Marker({ element: elx }).setLngLat([p.lon, p.lat]).addTo(this.map);
          this.markers.set(p.id, mk);
        }
        mk.getElement().classList.toggle('building', p.status === 'building');
        mk.getElement().classList.toggle('closed', p.status === 'closed');
      }
    }
    for (const [id, mk] of this.markers) if (!seen.has(id)) { mk.remove(); this.markers.delete(id); }
    this.map.getSource('bt-links')?.setData({ type: 'FeatureCollection', features: feats });
  }

  // buildings along the streets in view (only when zoomed in)
  drawBuildings(force = false) {
    const m = this.map;
    if (m.getZoom() < 13.4) { if (this._hadBldg) { m.getSource('bt-bldg')?.setData(empty()); this._hadBldg = false; } return; }
    const b = m.getBounds();
    const key = [b.getWest().toFixed(3), b.getSouth().toFixed(3), b.getEast().toFixed(3), b.getNorth().toFixed(3), this.world.cities.map(c => c.grid.version).join(',')].join('|');
    if (!force && key === this._bkey) return;
    this._bkey = key;
    let feats = [];
    for (const c of this.world.cities) {
      const g = c.grid;
      if (!g.ready || !this.cityViews.has(c.id)) continue;
      const view = [(b.getWest() - g.lon) * g.kx, (b.getSouth() - g.lat) * g.ky, (b.getEast() - g.lon) * g.kx, (b.getNorth() - g.lat) * g.ky];
      feats = feats.concat(placeBuildings(g, this.netFor(c), view, 24000 - feats.length));
    }
    this._hadBldg = feats.length > 0;
    m.getSource('bt-bldg')?.setData({ type: 'FeatureCollection', features: feats });
  }

  // ---------------- painted resources
  // visible with the Resources overlay or while the resource brush is out
  showPaint() {
    const on = this.overlay === 'resources' || this.painting;
    this.map.setLayoutProperty('bt-paint', 'visibility', on ? 'visible' : 'none');
    this.map.setLayoutProperty('bt-res', 'visibility', on ? 'visible' : 'none');
    this.map.setLayoutProperty('bt-res-lbl', 'visibility', on ? 'visible' : 'none');
  }
  refreshPaint(force = false) {
    if (!force && this._paintV === paintVersion) return;
    this._paintV = paintVersion;
    this.map.getSource('bt-paint')?.setData(paintGeo());
    this.map.getSource('bt-res')?.setData(resourcesGeo());
  }

  // ---------------- national overlays
  setOverlay(kind) {
    this.overlay = kind;
    const m = this.map;
    const isRes = kind === 'resources';
    for (const id of ['bt-rivers', 'bt-res', 'bt-res-lbl']) m.setLayoutProperty(id, 'visibility', isRes ? 'visible' : 'none');
    this.showPaint();
    if (!kind || isRes) { m.setLayoutProperty('bt-ovl', 'visibility', 'none'); return; }
    m.getSource('bt-ovl').updateImage({ url: overlayImage(kind, this.world) });
    m.setLayoutProperty('bt-ovl', 'visibility', 'visible');
  }

  // ---------------- night mode
  setNight(on) {
    this.night = on;
    const m = this.map;
    const set = (id, prop, val) => {
      if (!m.getLayer(id)) return;
      const key = id + '|' + prop;
      if (on) { if (!this.nightOrig.has(key)) this.nightOrig.set(key, m.getPaintProperty(id, prop)); m.setPaintProperty(id, prop, val); }
      else if (this.nightOrig.has(key)) m.setPaintProperty(id, prop, this.nightOrig.get(key));
    };
    for (const l of m.getStyle().layers) {
      const id = l.id;
      if (id.startsWith('bt-')) continue;
      if (l.type === 'background') set(id, 'background-color', '#04060c');
      else if (l.type === 'raster') set(id, 'raster-brightness-max', 0.12);
      else if (l.type === 'fill') {
        set(id, 'fill-outline-color', 'rgba(0,0,0,0)');
        if (id === 'water') set(id, 'fill-color', '#08142a');
        else if (id === 'landuse_residential') { set(id, 'fill-color', '#ffb347'); set(id, 'fill-opacity', 0.55); }
        else set(id, 'fill-color', '#0b0f17');
      } else if (l.type === 'line') {
        if (/motorway|trunk|primary|secondary/.test(id)) set(id, 'line-color', '#c77a1e');
        else if (/minor|street|service|link/.test(id)) set(id, 'line-color', '#6e4a18');
        else if (/waterway/.test(id)) set(id, 'line-color', '#0e2240');
        else set(id, 'line-color', '#1a2030');
      } else if (l.type === 'fill-extrusion') set(id, 'fill-extrusion-color', '#1b1d24');
      else if (l.type === 'symbol') { set(id, 'text-color', '#cfd6e6'); set(id, 'text-halo-color', '#04060c'); }
    }
    set('bt-hill', 'hillshade-highlight-color', '#1a1f2a'); set('bt-hill', 'hillshade-shadow-color', '#000');
    this.styleStreets();
    m.setLayoutProperty('bt-glow', 'visibility', on ? 'visible' : 'none');
    m.setPaintProperty('bt-dots', 'circle-color', on ? ['case', ['get', 'mine'], '#ffd27a', '#ffe9b8'] : ['case', ['get', 'mine'], '#f2a900', '#ffffff']);
    m.setPaintProperty('bt-dots', 'circle-stroke-color', on ? '#3a2408' : ['case', ['get', 'mine'], '#7a4a00', '#555']);
    for (const c of this.world.cities) this.drawZones(c, true);
  }
  // satellite view: imagery with only our own layers (and country borders) on top; off = the street map
  setSatellite(on) {
    this.satellite = on;
    const m = this.map;
    if (on) {
      this.satHidden = [];
      for (const l of m.getStyle().layers) {
        if (l.id === 'sat' || l.id.startsWith('bt-') || l.type === 'background' || /boundary_(2|disputed)/.test(l.id)) continue;   // country borders stay, state lines go
        if ((m.getLayoutProperty(l.id, 'visibility') || 'visible') === 'none') continue;
        m.setLayoutProperty(l.id, 'visibility', 'none'); this.satHidden.push(l.id);
      }
    } else for (const id of this.satHidden) if (m.getLayer(id)) m.setLayoutProperty(id, 'visibility', 'visible');
    m.setLayoutProperty('sat', 'visibility', on ? 'visible' : 'none');
    m.setLayoutProperty('bt-hill', 'visibility', on ? 'none' : 'visible');
    this.styleStreets();
    for (const c of this.world.cities) this.drawZones(c, true);
  }
  // street + building colours for the current look (satellite / map / night)
  styleStreets() {
    const m = this.map, on = this.night, sat = this.satellite && !on;
    m.setPaintProperty('bt-streets', 'line-color', on ? '#ffcf7a' : sat ? '#7d7a74' : '#ffffff');
    m.setPaintProperty('bt-streets-case', 'line-color', on ? '#5a3a10' : sat ? '#5f5c57' : '#cfcdca');
    m.setPaintProperty('bt-art', 'line-color', on ? '#ffd27a' : sat ? '#6f6c68' : '#ffeeaa');
    m.setPaintProperty('bt-art-case', 'line-color', on ? '#7a4a10' : sat ? '#55524e' : '#e9ac77');
    if (!this._roadPaint) this._roadPaint = { c: m.getPaintProperty('bt-roads', 'line-color'), k: m.getPaintProperty('bt-roads-case', 'line-color') };
    m.setPaintProperty('bt-roads', 'line-color', sat ? ['match', ['get', 'type'], 'motorway', '#8e8b85', 'access', '#a39a88', '#85827c'] : this._roadPaint.c);
    m.setPaintProperty('bt-roads-case', 'line-color', sat ? '#5c5954' : this._roadPaint.k);
    m.setPaintProperty('bt-bldg', 'fill-extrusion-color', on ? '#2a2620' : sat ? ['get', 's'] : ['get', 'c']);
    m.setPaintProperty('bt-bldg-flat', 'fill-color', on ? '#2a2620' : sat ? ['get', 's'] : 'hsl(35,8%,85%)');
    m.setPaintProperty('bt-labels', 'text-halo-color', on || sat ? (on ? '#04060c' : 'rgba(0,0,0,0.75)') : ['case', ['get', 'mine'], '#ffe7a8', '#ffffff']);
    m.setPaintProperty('bt-labels', 'text-color', on ? ['case', ['get', 'mine'], '#ffd27a', '#e6ecf8'] : sat ? ['case', ['get', 'mine'], '#ffd27a', '#ffffff'] : ['case', ['get', 'mine'], '#7a3d00', '#222']);
  }
  // ---------------- growth time-lapse: the city spreading across the satellite map, year by year
  playReplay(c, onYear, onDone) {
    this.stopReplay();
    const y0 = Math.floor(c.founded), y1 = Math.floor(this.world.t);
    let pre = 0;
    for (let k = 0; k < N * N; k++) if (c.grid.built[k] === 1) pre++;
    const first = pre ? y0 : y0 + 1;
    const years = Math.max(1, y1 - first), ms = Math.min(14000, Math.max(5000, years * 140));
    const hide = ['bt-streets', 'bt-streets-case', 'bt-art', 'bt-art-case', 'bt-bldg', 'bt-bldg-flat'];
    for (const id of hide) this.map.setLayoutProperty(id, 'visibility', 'none');
    const t0 = performance.now();
    this.replay = { c, y: first, hide };
    const step = now => {
      if (!this.replay || this.replay.c !== c) return;
      const f = Math.min(1, (now - t0) / ms), y = Math.round(first + (y1 - first) * f);
      if (y !== this.replay.y || f === 0) { this.replay.y = y; this.drawZones(c, true); onYear?.(y); }
      if (f < 1) this.replay.raf = requestAnimationFrame(step);
      else setTimeout(() => { if (this.replay?.c === c) { this.stopReplay(); onDone?.(); } }, 1200);
    };
    this.replay.raf = requestAnimationFrame(step);
  }
  stopReplay() {
    const r = this.replay;
    if (!r) return;
    cancelAnimationFrame(r.raf);
    this.replay = null;
    for (const id of r.hide) this.map.setLayoutProperty(id, 'visibility', 'visible');
    this.applyPure();
  }

  // everything that depends on the set of cities (after one is added or removed)
  redrawAll() { this.drawRoads(); this.drawStreets(); this.drawProjects(); this.drawBuildings(true); this.updatePlaces(); }
  preview(features) { this.map.getSource('bt-preview')?.setData({ type: 'FeatureCollection', features }); }

  // called every frame-ish by main; each piece throttles itself
  tick(now, force = false) {
    if (!this._next) this._next = { zones: 0, streets: 0, bldg: 0, places: 0, proj: 0 };
    const n = this._next;
    if (this.pureOn() !== this._pureState) this.applyPure();
    if (force || now > n.zones) { for (const c of this.world.cities) this.drawZones(c); n.zones = now + 250; }
    const sig = this.world.cities.map(c => c.grid.version).join(',');
    if ((force || now > n.streets) && sig !== this._streetSig) { this._streetSig = sig; this.drawStreets(); n.streets = now + 1500; }
    if (force || now > n.bldg) { this.drawBuildings(force); n.bldg = now + 1800; }
    if (force || now > n.places) { this.updatePlaces(); n.places = now + 1000; }
    if (force || now > n.proj) { this.drawProjects(); n.proj = now + 1000; }
  }
}

function riversGeo() {
  return { type: 'FeatureCollection', features: RIVERS.map(r => {
    const c = []; for (let i = 0; i + 1 < r[3].length; i += 2) c.push([r[3][i], r[3][i + 1]]);
    return line(c, { p: !!r[2], name: r[0] });
  }) };
}
function resourcesGeo() {
  return { type: 'FeatureCollection', features: [
    ...MINERALS.concat(depositRows()).map(m => pt(m[1], m[2], { k: 'mine', name: `${m[0]}`, size: m[4] })),
    ...DRAWS.map(d => pt(d[1], d[2], { k: 'draw', name: d[0], size: d[3] })),
  ] };
}

// ---------------- overlay images (warped to Web Mercator rows so they line up)
function blankPNG() { const c = document.createElement('canvas'); c.width = c.height = 1; return c.toDataURL(); }
const mercY = lat => Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360));
const OVL_LAT = 84;

const RAMPS = {
  rain: [[0, [196, 140, 80]], [250, [230, 200, 120]], [500, [190, 225, 150]], [900, [90, 180, 120]], [1500, [40, 130, 190]], [2500, [30, 60, 160]]],
  heat: [[0, [235, 240, 250]], [12, [120, 150, 220]], [22, [70, 130, 210]], [27, [150, 205, 160]], [31, [250, 220, 110]], [35, [240, 130, 50]], [39, [200, 40, 30]], [42, [120, 0, 40]]],
  suit: [[0, [150, 40, 40]], [0.25, [215, 110, 60]], [0.45, [240, 210, 110]], [0.65, [130, 200, 110]], [0.85, [30, 140, 80]]],
  sun: [[7000, [80, 90, 140]], [12000, [120, 130, 170]], [16000, [190, 190, 150]], [19500, [250, 200, 80]], [22500, [240, 110, 30]]],
};
function ramp(r, v) {
  if (v <= r[0][0]) return r[0][1];
  for (let i = 1; i < r.length; i++) if (v <= r[i][0]) { const [a, ca] = r[i - 1], [b, cb] = r[i]; const t = (v - a) / (b - a); return ca.map((c, k) => c + (cb[k] - c) * t); }
  return r[r.length - 1][1];
}
const overlayCache = {};
function overlayImage(kind, world) {
  if (overlayCache[kind]) return overlayCache[kind];
  const vals = new Float32Array(GRID.rows * GRID.cols).fill(NaN);
  forEachCell((r, c, v, lon, lat) => {
    vals[r * GRID.cols + c] = kind === 'rain' ? v.rain : kind === 'heat' ? v.tmax : kind === 'sun' ? v.srad : suitability(v);
  });
  const W = GRID.cols, H = Math.round(W * 2 * mercY(OVL_LAT) / (2 * Math.PI));
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d'), im = g.createImageData(W, H);
  const y0 = mercY(OVL_LAT), y1 = mercY(-OVL_LAT);
  for (let y = 0; y < H; y++) {
    const my = y0 + (y1 - y0) * (y + 0.5) / H;
    const lat = (2 * Math.atan(Math.exp(my)) - Math.PI / 2) * 180 / Math.PI;
    const fr = (GRID.lat0 - lat) / GRID.res - 0.5;
    for (let x = 0; x < W; x++) {
      const fc = x;
      // bilinear over valid neighbours
      let s = 0, w = 0;
      const r0 = Math.floor(fr), c0 = Math.floor(fc);
      for (let dr = 0; dr <= 1; dr++) for (let dc = 0; dc <= 1; dc++) {
        const rr = r0 + dr, cc = (c0 + dc + GRID.cols) % GRID.cols;
        if (rr < 0 || rr >= GRID.rows) continue;
        const val = vals[rr * GRID.cols + cc];
        if (isNaN(val)) continue;
        const ww = (dr ? fr - r0 : 1 - fr + r0) * (dc ? fc - c0 : 1 - fc + c0);
        s += val * ww; w += ww;
      }
      const o = (y * W + x) * 4;
      if (w < 0.25) { im.data[o + 3] = 0; continue; }
      const col = ramp(RAMPS[kind === 'suit' ? 'suit' : kind], s / w);
      im.data[o] = col[0]; im.data[o + 1] = col[1]; im.data[o + 2] = col[2]; im.data[o + 3] = 255;
    }
  }
  g.putImageData(im, 0, 0);
  return (overlayCache[kind] = cv.toDataURL());
}
export const OVERLAY_LEGEND = {
  rain: { title: 'Annual rainfall', stops: RAMPS.rain, fmt: v => v + ' mm' },
  heat: { title: 'Hottest-month max', stops: RAMPS.heat, fmt: v => v + '°C' },
  sun: { title: 'Sunshine (solar)', stops: RAMPS.sun, fmt: v => (v / 1000).toFixed(0) + ' MJ/m²' },
  suit: { title: 'Natural city potential', stops: RAMPS.suit, fmt: v => ['poor', '', 'fair', '', 'good'][Math.round(v / 0.21)] || '' },
};
