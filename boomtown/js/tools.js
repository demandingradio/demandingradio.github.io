// Map input: inspect, zone painting, drawing transport lines, and placing projects.
import { CATALOG, canBuild, projCost, federalShare } from './catalog.js';
import { N, Z, F } from './city.js';
import { paintDisc, RES_TYPES, ERASE } from './paintres.js';
import { clamp, haversine, fmtMoney, fmtKm, esc, ptFeat, lineFeat, polyFeat } from './util.js';

export const ZONE_TYPES = [
  { z: Z.RES, name: 'Residential', key: 'R', col: '#40aa48' },
  { z: Z.COM, name: 'Commercial', key: 'C', col: '#346edc' },
  { z: Z.IND, name: 'Industrial', key: 'I', col: '#deb01e' },
  { z: Z.PARK, name: 'Park', key: 'P', col: '#56a046' },
  { z: Z.NONE, name: 'De-zone', key: 'X', col: '#cc3333' },
];

export class Tools {
  constructor(app) {
    this.app = app;
    this.mode = 'inspect';
    this.zone = Z.RES; this.brush = 1;
    this.lineType = null; this.pts = [];
    this.siteType = null;
    this.res = RES_TYPES[0].id; this.resKm = 6;   // resource brush
    this.tip = document.getElementById('tip');
    const m = app.map;
    m.on('click', e => this.click(e));
    m.on('mousemove', e => this.move(e));
    m.on('mousedown', e => this.down(e));
    m.on('mouseup', e => this.up(e));
    m.on('dblclick', e => { if (this.mode === 'line') { e.preventDefault(); this.finishLine(); } });
    m.getCanvas().addEventListener('contextmenu', e => e.preventDefault());
    m.getCanvas().addEventListener('mouseleave', () => { this.hideTip(); if (this.mode !== 'line') app.render.preview([]); });
    window.addEventListener('mouseup', () => this.endPaint());
  }

  get city() { return this.app.city; }

  set(mode, opt = {}) {
    const m = this.app.map;
    this.mode = mode;
    this.pts = [];
    this.lineType = opt.lineType || null;
    this.siteType = opt.siteType || null;
    if (opt.zone != null) this.zone = opt.zone;
    if (opt.res != null) this.res = opt.res;
    this.app.render.painting = mode === 'res'; this.app.render.showPaint();
    m.getCanvas().style.cursor = mode === 'inspect' ? '' : 'crosshair';
    if (mode === 'line') m.doubleClickZoom.disable(); else m.doubleClickZoom.enable();
    this.app.render.preview([]);
    this.hideTip();
    this.app.ui.onTool?.(mode, opt);
  }

  // ---------------- events
  click(e) {
    const { lng, lat } = e.lngLat;
    if (this.mode === 'inspect') {
      const hit = this.app.map.queryRenderedFeatures(e.point, { layers: ['bt-labels', 'bt-dots'] })[0];
      if (hit) {
        const id = hit.properties.id;
        const c = this.app.world.cities.find(x => x.id === id);
        if (c) return this.app.selectCity(c, true);
        const p = this.app.world.places.find(x => x.id === id);
        if (p) return this.app.ui.showPlace(p);
      }
      const c = this.city;
      if (c && c.grid.ready) {
        const k = c.grid.cellAt(lng, lat);
        if (k >= 0 && (c.grid.zone[k] || this.mode === 'inspect' && c.grid.kmFromCentre(k) < 3)) return this.app.ui.showCell(c, k);
      }
      for (const o of this.app.world.cities) if (o !== c && haversine(lng, lat, o.lon, o.lat) < 4) return this.app.selectCity(o, true);
      return this.app.surveyAt(lng, lat);
    }
    if (this.mode === 'line') return this.addPoint(lng, lat);
    if (this.mode === 'site') return this.placeSite(lng, lat);
  }

  down(e) {
    if (this.mode === 'res' && e.originalEvent.button === 0) {
      e.preventDefault();
      this.app.map.dragPan.disable();
      this.painting = true; this.lastRes = null;
      this.resAt(e.lngLat.lng, e.lngLat.lat);
      return;
    }
    if (this.mode === 'zone' && e.originalEvent.button === 0) {
      if (!this.city?.grid.ready) return;
      e.preventDefault();
      this.app.map.dragPan.disable();
      this.painting = true;
      this.lastCell = -1;
      this.paintAt(e.lngLat.lng, e.lngLat.lat);
    }
  }
  up() { this.endPaint(); }
  endPaint() {
    if (!this.painting) return;
    this.painting = false;
    this.app.map.dragPan.enable();
    if (this.mode === 'res') { this.app.ui.refresh(); return; }
    const c = this.city;
    if (c && this.painted) { c.grid.tally(); c.grid.computeLandValue(c); this.app.ui.refresh(); this.painted = 0; }
  }

  move(e) {
    const { lng, lat } = e.lngLat;
    if (this.mode === 'res') {
      if (this.painting) this.resAt(lng, lat);
      this.resPreview(lng, lat);
    } else if (this.mode === 'zone') {
      if (this.painting) this.paintAt(lng, lat);
      this.brushPreview(lng, lat);
    } else if (this.mode === 'line') this.linePreview(lng, lat, e.point);
    else if (this.mode === 'site') {
      const now = performance.now();
      if (now - (this._lastEval || 0) > 70) { this._lastEval = now; this.sitePreview(lng, lat, e.point); }
    }
  }

  // ---------------- resource brush (anywhere on Earth, no city needed)
  resAt(lon, lat) {
    const pts = [[lon, lat]], L = this.lastRes;
    if (L) { // fill in fast strokes
      const km = haversine(L[0], L[1], lon, lat), n = Math.ceil(km / (this.resKm * 0.5));
      for (let s = 1; s < n; s++) pts.unshift([L[0] + (lon - L[0]) * s / n, L[1] + (lat - L[1]) * s / n]);
    }
    this.lastRes = [lon, lat];
    let n = 0;
    for (const [a, b] of pts) n += paintDisc(a, b, this.resKm, this.res);
    if (n) this.app.render.refreshPaint();
  }
  resPreview(lon, lat) {
    const ring = [], ry = this.resKm / 111, rx = ry / Math.max(0.15, Math.cos(lat * Math.PI / 180));
    for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2; ring.push([lon + Math.cos(a) * rx, lat + Math.sin(a) * ry]); }
    const t = RES_TYPES.find(x => x.id === this.res);
    this.app.render.preview([polyFeat(ring, { c: this.res === ERASE ? '#cc3333' : t.col })]);
  }

  // ---------------- zoning
  paintAt(lon, lat) {
    const c = this.city, g = c.grid;
    const k = g.cellAt(lon, lat);
    if (k < 0) return;
    const cells = [k];
    if (this.lastCell >= 0 && this.lastCell !== k) { // interpolate fast strokes
      const [a, b] = g.xy(this.lastCell), [x, y] = g.xy(k);
      const n = Math.max(Math.abs(x - a), Math.abs(y - b));
      for (let s = 1; s < n; s++) cells.push(Math.round(b + (y - b) * s / n) * N + Math.round(a + (x - a) * s / n));
    }
    this.lastCell = k;
    let n = 0;
    for (const q of cells) n += this.paintCell(g, q);
    if (n) { this.painted = (this.painted || 0) + n; g.version++; }
  }
  paintCell(g, k) {
    const [ci, cj] = g.xy(k), r = this.brush;
    let n = 0;
    for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) {
      if (di * di + dj * dj > r * r + r) continue;
      const i = ci + di, j = cj + dj;
      if (i < 0 || j < 0 || i >= N || j >= N) continue;
      const q = j * N + i;
      if (this.zone === Z.NONE && (g.flags[q] & F.EXIST)) continue;
      if (g.setZone(q, this.zone)) n++;
    }
    return n;
  }
  brushPreview(lon, lat) {
    const c = this.city;
    if (!c?.grid.ready) return;
    const g = c.grid, k = g.cellAt(lon, lat);
    if (k < 0) return this.app.render.preview([]);
    const [i, j] = g.xy(k), r = this.brush;
    const a = g.corner(i - r, j - r), b = g.corner(i + r + 1, j + r + 1);
    const col = ZONE_TYPES.find(t => t.z === this.zone).col;
    this.app.render.preview([polyFeat([a, [b[0], a[1]], b, [a[0], b[1]], a], { c: col })]);
  }

  // ---------------- transport lines
  lineKm(pts) { let s = 0; for (let i = 1; i < pts.length; i++) s += haversine(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]); return s; }
  snapTarget(lon, lat) {
    const d = CATALOG[this.lineType];
    if (!d.regional && this.lineType !== 'motorway') return null;
    const w = this.app.world;
    const hit = w.net.nearestPlace(lon, lat, p => !p.adoptedBy && (!d.rail || p.rail));
    const other = w.cities.find(o => o !== this.city && haversine(lon, lat, o.lon, o.lat) < 12);
    if (other) return { lon: other.lon, lat: other.lat, name: other.name };
    if (hit && hit.d <= 20) return { lon: hit.place.lon, lat: hit.place.lat, name: hit.place.name };
    return null;
  }
  addPoint(lon, lat) {
    const c = this.city; if (!c) return;
    if (!this.pts.length) {
      const k = c.grid.cellAt(lon, lat);
      if (k < 0) return this.app.ui.toast('Start the line inside your city.', 'warn');
    }
    const snap = this.pts.length ? this.snapTarget(lon, lat) : null;
    this.pts.push(snap ? [snap.lon, snap.lat] : [lon, lat]);
    if (snap) this.finishLine();
  }
  linePreview(lon, lat, point) {
    const d = CATALOG[this.lineType];
    const snap = this.pts.length ? this.snapTarget(lon, lat) : null;
    const cur = snap ? [snap.lon, snap.lat] : [lon, lat];
    const pts = this.pts.concat([cur]);
    const km = this.lineKm(pts);
    const feats = [];
    if (pts.length > 1) feats.push(lineFeat(pts, { c: d.rail ? '#555' : '#ff7a00' }));
    for (const p of this.pts) feats.push(ptFeat(p[0], p[1], { r: 4 }));
    if (snap) feats.push(ptFeat(cur[0], cur[1], { r: 9, c: '#2a9d4b' }));
    this.app.render.preview(feats);
    const cost = km * d.perKm, fed = federalShare(cost);
    const lines = this.pts.length
      ? [`<b>${esc(d.name)}</b> · ${fmtKm(km)} · ${fmtMoney(cost)}${fed ? ` <small>(the government pays ${fmtMoney(fed)})</small>` : ''}`, snap ? `Joins <b>${esc(snap.name)}</b>, click to build` : (d.regional ? 'End it at a town to join the network' : 'Double-click or Enter to build · Backspace undo · Esc cancel')]
      : [`<b>${esc(d.name)}</b> · ${fmtMoney(d.perKm)}/km`, 'Click inside your city to start'];
    this.showTip(point, lines.join('<br>'));
  }
  finishLine() {
    const c = this.city, d = CATALOG[this.lineType];
    if (!c || this.pts.length < 2) { this.pts = []; return; }
    const km = this.lineKm(this.pts), cost = km * d.perKm;
    if (!c.canAfford(this.app.world, cost)) { this.app.ui.toast(`Can't afford ${fmtMoney(cost)}. You've hit your borrowing limit.`, 'bad'); return; }
    const r = c.addRoad(this.app.world, this.lineType, this.pts.slice(), km, cost);
    this.app.world.log(`${c.name}: built ${fmtKm(km)} of ${d.name.toLowerCase()} (${fmtMoney(cost)})${r.joins ? `, linking to ${r.joins}` : ''}.`, 'good', c);
    this.pts = [];
    this.app.render.preview([]);
    this.app.render.drawRoads();
    this.app.ui.refresh();
  }
  key(e) {
    if (this.mode === 'line') {
      if (e.key === 'Enter') { this.finishLine(); return true; }
      if (e.key === 'Backspace') { this.pts.pop(); this.app.render.preview([]); return true; }
    }
    if (e.key === 'Escape') {
      if (this.mode === 'line' && this.pts.length) { this.pts = []; this.app.render.preview([]); return true; }
      this.set('inspect'); this.app.ui.showHome(); return true;
    }
    return false;
  }

  // ---------------- projects at a site
  siteCheck(lon, lat) {
    const c = this.city, d = CATALOG[this.siteType];
    const km = haversine(c.lon, c.lat, lon, lat);
    if (km > d.maxKm) return { error: `Too far: must be within ${d.maxKm} km of ${c.name} (this is ${Math.round(km)} km).` };
    const ev = d.evaluate ? d.evaluate(c, { lon, lat }) : {};
    if (ev.error) return ev;
    const cost = projCost(c, this.siteType, { lon, lat });
    return { ...ev, cost, km };
  }
  sitePreview(lon, lat, point) {
    const d = CATALOG[this.siteType];
    const r = this.siteCheck(lon, lat);
    const c = this.city;
    const feats = [ptFeat(lon, lat, { c: r.error ? '#c33' : '#2a9d4b', r: 8 })];
    if (haversine(c.lon, c.lat, lon, lat) > 3) feats.push(lineFeat([[c.lon, c.lat], [lon, lat]], { c: r.error ? '#c33' : '#3b86d6' }));
    this.app.render.preview(feats);
    if (r.error) return this.showTip(point, `<b>${d.icon} ${esc(d.name)}</b><br><span class="bad">${esc(r.error)}</span>`);
    const yieldTxt = r.gl ? `+${r.gl} GL/yr water (~${Math.round(r.gl / c.waterPP / 1000)}k people)` : r.mw ? `+${r.mw} MW avg (~${Math.round(r.mw)}k people)` : r.jobs ? `+${r.jobs.toLocaleString()} jobs` : '';
    const afford = c.canAfford(this.app.world, r.cost);
    const fed = federalShare(r.cost);
    this.showTip(point, `<b>${d.icon} ${esc(d.name)}</b> · ${fmtMoney(r.cost)}${fed ? ` <small>(the government pays ${fmtMoney(fed)})</small>` : ''}${yieldTxt ? '<br>' + yieldTxt : ''}${r.note ? '<br><i>' + esc(r.note) + '</i>' : ''}<br>${afford ? 'Click to build' : '<span class="bad">Over your borrowing limit</span>'}`);
  }
  placeSite(lon, lat) {
    const c = this.city, d = CATALOG[this.siteType];
    const why = canBuild(c, this.siteType, this.app.world.settings.challenge);
    if (why) return this.app.ui.toast(why, 'warn');
    const r = this.siteCheck(lon, lat);
    if (r.error) return this.app.ui.toast(r.error, 'warn');
    if (!c.canAfford(this.app.world, r.cost)) return this.app.ui.toast(`Can't afford ${fmtMoney(r.cost)}.`, 'bad');
    const data = {};
    for (const k of ['gl', 'mw', 'jobs', 'stock', 'deposit', 'commodity', 'life']) if (r[k] != null) data[k] = r[k];
    c.startProject(this.app.world, this.siteType, { lon, lat }, data);
    this.app.render.drawProjects();
    this.app.ui.refresh();
    this.set('inspect');
    this.app.ui.showBuild(d.group);
  }

  showTip(point, html) {
    const t = this.tip;
    t.innerHTML = html; t.style.display = 'block';
    const r = this.app.map.getContainer().getBoundingClientRect();
    t.style.left = clamp(point.x + 16, 4, r.width - t.offsetWidth - 8) + 'px';
    t.style.top = clamp(point.y + 16, 4, r.height - t.offsetHeight - 8) + 'px';
  }
  hideTip() { this.tip.style.display = 'none'; }
}
