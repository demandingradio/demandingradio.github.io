// All the DOM: top bar, tool rail, side panel views, capacity widget, toasts, dialogs.
import { CATALOG, GROUPS, canBuild, projCost, projCount } from './catalog.js';
import { ZONE_TYPES } from './tools.js';
import { RES_TYPES, ERASE, deposits, fertileCells, clearAll as clearPaint } from './paintres.js';
import { Z, F, RES_CAP, COM_CAP, IND_CAP } from './city.js';
import { OVERLAY_LEGEND } from './render.js';
import { survey, grade } from './site.js';
import { suggestNames } from './names.js';
import { countryAt, nearestRiver } from './geo.js';
import { countryGrowth } from './sim.js';
import { fmtPop, fmtInt, fmtMoney, fmtKm, fmtHours, pct, ordinal, esc, clamp, haversine } from './util.js';

const $ = s => document.querySelector(s);
const LEVEL_NAMES = {
  [Z.RES]: ['', 'Large-lot houses', 'Suburban houses', 'Townhouses', 'Walk-up apartments', 'Mid-rise apartments', 'High-rise towers'],
  [Z.COM]: ['', 'Corner shops', 'High street', 'Shopping centre & offices', 'Office blocks', 'Business district', 'CBD skyscrapers'],
  [Z.IND]: ['', 'Workshops', 'Warehouses & factories', 'Heavy industry'],
};
const LIMIT_INFO = {
  jobs: ['Jobs', 'Not enough work. Cities live on "export" jobs: mines, ports, agencies, universities, tourism. Build some in 🏭 Economy.'],
  water: ['Water', 'Taps are running dry. Add a bore field, dam, river intake or desalination plant in 💧 Water.'],
  power: ['Power', 'Blackouts. Add solar, wind, gas or a grid interconnector in ⚡ Power.'],
  housing: ['Housing', 'Out of homes. Zone more residential land in 🏘 Zones (or turn on developer sprawl).'],
};

export class UI {
  constructor(app) {
    this.app = app;
    this.view = null;
    this.panel = $('#panelBody');
    this.hold = false;
    this.panel.addEventListener('pointerdown', () => { this.hold = true; });
    window.addEventListener('pointerup', () => { this.hold = false; });
    this.panel.addEventListener('click', e => this.act(e));
    this.panel.addEventListener('input', e => this.input(e));
    $('#panelClose').onclick = () => { this.app.tools.set('inspect'); this.closePanel(); };
    document.querySelectorAll('#rail [data-tool]').forEach(b => b.onclick = () => this.railClick(b.dataset.tool));
    document.querySelectorAll('#speed [data-speed]').forEach(b => b.onclick = () => this.app.setSpeed(+b.dataset.speed));
    document.querySelectorAll('#layers [data-ovl]').forEach(b => b.onclick = () => this.toggleOverlay(b.dataset.ovl));
    $('#cityPick').onchange = e => { const c = this.app.world.cities.find(x => x.id === e.target.value); if (c) this.app.selectCity(c, true); };
    $('#btnMenu').onclick = () => this.showMenu();
    $('#limits').onclick = () => this.app.city && this.showCity();
  }

  // ---------------- top bar & widgets (called ~5×/s)
  hud() {
    const w = this.app.world, c = this.app.city;
    $('#hudDate').textContent = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][w.month] + ' ' + w.year;
    document.querySelectorAll('#speed [data-speed]').forEach(b => b.classList.toggle('on', +b.dataset.speed === this.app.speed));
    if (!c) {
      $('#hudPop').innerHTML = `<small>Earth</small>${fmtPop(w.earth)}`;
      $('#hudRank').innerHTML = ''; $('#hudMoney').innerHTML = ''; $('#hudGrowth').innerHTML = '';
      $('#limits').style.display = 'none';
      return;
    }
    const s = c.stats;
    $('#hudPop').innerHTML = `<small>${esc(c.name)}</small>${fmtInt(c.pop)}`;
    const ann = (c.monthGrowth || 0) * 12 / Math.max(1, c.pop);
    $('#hudGrowth').innerHTML = `<small>growth</small><span class="${ann >= 0 ? 'up' : 'down'}">${ann >= 0 ? '+' : ''}${(ann * 100).toFixed(1)}%/yr</span>`;
    $('#hudRank').innerHTML = `<small>in ${esc(c.a3 === 'XXX' ? 'the world' : c.country)}</small>${ordinal(w.rankOf(c, c.a3 === 'XXX'))}`;
    $('#hudMoney').innerHTML = w.settings.challenge ? `<small>${c.treasury >= 0 ? 'treasury' : 'debt'}</small><span class="${c.treasury < 0 ? 'down' : ''}">${fmtMoney(Math.abs(c.treasury))}</span>` : '';
    // capacity widget
    if (!s.caps) return;
    const L = $('#limits');
    L.style.display = 'block';
    const caps = s.caps, P = c.pop;
    const st = c.grid.stats || {};
    const lim = !c.autoZone && !st.freeR && caps.housing < s.target * 0.98 ? 'housing' : s.limiter;
    const rows = ['jobs', 'housing', 'water', 'power'].map(k => {
      const v = caps[k], ratio = clamp(P / Math.max(1, v), 0, 1), pend = s.pending?.[k] || 0;
      return `<div class="lim ${k === lim ? 'hot' : ''}"><span>${LIMIT_INFO[k][0]}</span><i><b style="width:${(ratio * 100).toFixed(0)}%"></b></i><em>${v > 5e7 ? '∞' : fmtPop(v)}</em>${pend > 50 ? `<small class="pend">+${fmtPop(pend)} building</small>` : ''}</div>`;
    }).join('');
    const sup = lim === 'housing' ? caps.housing : s.target;
    L.innerHTML = `<div class="limhead">Room for <b>${fmtPop(sup)}</b> · limited by <b class="hotc">${LIMIT_INFO[lim][0].toLowerCase()}</b></div>${rows}`;
    this.lim = lim;
  }

  toast(text, kind = 'info') {
    const t = document.createElement('div');
    t.className = 'toast ' + kind;
    t.textContent = text;
    $('#toasts').prepend(t);
    setTimeout(() => t.classList.add('gone'), kind === 'milestone' ? 9000 : 6000);
    setTimeout(() => t.remove(), kind === 'milestone' ? 9600 : 6600);
    while ($('#toasts').children.length > 5) $('#toasts').lastChild.remove();
  }

  cityList() {
    const sel = $('#cityPick'), w = this.app.world;
    sel.innerHTML = w.cities.map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join('');
    sel.style.display = w.cities.length > 1 ? '' : 'none';
    if (this.app.city) sel.value = this.app.city.id;
  }

  // ---------------- panel plumbing
  open(view, html, title) {
    this.view = view;
    $('#panel').classList.add('open');
    $('#panelTitle').innerHTML = title || '';
    this.panel.innerHTML = html;
    document.querySelectorAll('#rail [data-tool]').forEach(b => b.classList.toggle('on', view.startsWith(b.dataset.tool)));
  }
  closePanel() { $('#panel').classList.remove('open'); this.view = null; document.querySelectorAll('#rail [data-tool]').forEach(b => b.classList.remove('on')); }
  refresh(force = false) {
    if (this.hold && !force) return;
    const v = this.view;
    if (!v) return;
    if (v === 'city') this.showCity(true);
    else if (v.startsWith('build:')) this.showBuild(v.slice(6), true);
    else if (v === 'zone') this.showZone(true);
    else if (v === 'paint') this.showPaint(true);
    else if (v === 'aus') this.showAus(true);
  }
  railClick(tool) {
    const app = this.app;
    if (tool === 'aus') return this.showAus();
    if (tool === 'paint') { app.tools.set('res'); return this.showPaint(); }   // works before you have a city
    if (!app.city) { if (tool !== 'inspect') this.toast('Found a city first: click anywhere on the map to survey a site.', 'warn'); app.tools.set('inspect'); return this.showWelcome(); }
    if (tool === 'city') { app.tools.set('inspect'); return this.showCity(); }
    if (tool === 'inspect') { app.tools.set('inspect'); return this.showWelcome(); }   // survey somewhere new; 🏙 City is the overview
    if (tool === 'zone') { app.tools.set('zone'); return this.showZone(); }
    app.tools.set('inspect');
    this.showBuild(tool);
  }
  showHome() { if (this.app.city) this.showCity(); else this.showWelcome(); }
  onTool(mode) {
    $('#hint').style.display = mode === 'inspect' ? 'none' : 'block';
    $('#hint').innerHTML = mode === 'zone' ? 'Left-drag to paint zones · right-drag or WASD to pan · Esc to finish'
      : mode === 'res' ? 'Left-drag to paint resources anywhere on Earth · right-drag or WASD to pan · Esc to finish'
      : mode === 'line' ? 'Click to add points · double-click / Enter to build · Backspace undo · Esc cancel'
        : mode === 'site' ? 'Move over the map to check a site · click to build · Esc cancel' : '';
  }

  // ---------------- click handling inside the panel
  act(e) {
    const b = e.target.closest('[data-act]');
    const handler = b && ACTIONS[b.dataset.act];
    if (handler) handler.call(this, b.dataset.v, b, this.app);
  }
  input(e) {
    const t = e.target, c = this.app.city;
    if (!c) return;
    if (t.dataset.k === 'tax') { c.tax = +t.value; $('#taxV').textContent = pct(c.tax - 1, 0).replace(/^(?!-)/, '+'); }
    if (t.dataset.k === 'service') { c.service = +t.value; $('#svcV').textContent = pct(c.service - 1, 0).replace(/^(?!-)/, '+'); }
  }

  // ---------------- welcome / menu
  showWelcome() {
    const mine = this.app.world.cities;
    this.open('welcome', `
      ${mine.length ? `<p class="note">🔍 <b>Survey mode.</b> Click any spot on the map to check it as a site for a new city. Your cities: ${mine.map(c => `<a href="#" data-act="pickcity" data-v="${c.id}">${esc(c.name)}</a>`).join(', ')}.</p>` : ''}
      <p class="lede">Why is every city where it is, and not somewhere else? Click anywhere on Earth to find out: real rainfall, heat, terrain, rivers, coast and distances. Then found a city there and watch it grow.</p>
      <h4>What if a city was here?</h4>
      <div class="picks">
        ${[['Make Alice Springs a metropolis', 133.8807, -23.698, 10], ['A port city on the Skeleton Coast, Namibia', 13.5, -20.3, 9], ['The middle of the Nullarbor', 129.0, -31.3, 8], ['An oasis capital deep in the Sahara', 23.3, 24.2, 9], ['A second Manaus, mid-Amazon', -64.6, -3.35, 9], ['Greenland\'s fjords at Kangerlussuaq', -50.7, 67.0, 9], ['The Nevada desert, between LA and Salt Lake', -116.2, 38.5, 9], ['Lake Baikal\'s empty east shore', 108.3, 53.5, 9]]
          .map(([t, lo, la, z]) => `<button class="pick" data-act="fly" data-survey="1" data-v="${lo},${la},${z}">${esc(t)}</button>`).join('')}
      </div>
      <h4>How it works</h4>
      <ul class="how">
        <li><b>A city grows</b> toward the population its <b>jobs</b>, <b>water</b>, <b>power</b> and <b>housing</b> can support. The widget at bottom-left shows which one is holding you back.</li>
        <li><b>Jobs</b> come from things the city sells to the rest of the world: mines, ports, tourism, government, universities. Shops and services follow automatically.</li>
        <li><b>Migrants come from the real cities.</b> Every person you gain mostly comes out of the big cities of the same country, and wherever is nearest.</li>
        <li><b>You're the god here, not the mayor.</b> Everything is free and unlocked. Water and power can plan themselves (the auto-planner in the city panel). Turn on <i>Challenge mode</i> in the menu if you want a budget.</li>
        <li>Zoom right in to see streets and buildings, or zoom out (🌙 night view is fun) to see your city among the real ones.</li>
      </ul>`, 'Boomtown');
  }
  showMenu() {
    const w = this.app.world;
    this.open('menu', `
      <div class="btns col">
        <button data-act="newgame" id="mNew">Start a new world (delete this save)</button>
        <label class="chk"><input type="checkbox" id="mChallenge" ${w.settings.challenge ? 'checked' : ''}> Challenge mode: a real budget, debt, and population thresholds</label>
        <label class="chk"><input type="checkbox" id="mGlobe" ${this.app.globe ? 'checked' : ''}> Globe view when zoomed out</label>
        <label class="chk"><input type="checkbox" id="mTerrain" ${this.app.terrain3d ? 'checked' : ''}> 3D terrain (hold right mouse / Ctrl-drag to tilt)</label>
      </div>
      <h4>Data sources</h4>
      <ul class="src">
        <li>Satellite: Sentinel-2 cloudless – s2maps.eu by EOX IT Services GmbH (contains modified Copernicus Sentinel data 2020), CC BY-NC-SA 4.0</li>
        <li>Map: © OpenStreetMap contributors, OpenMapTiles, OpenFreeMap</li>
        <li>Climate: WorldClim 2.1 (1970–2000 normals, ~18 km grid, whole world)</li>
        <li>Coast, rivers, countries, world cities, airports & ports: Natural Earth</li>
        <li>Terrain: AWS Terrain Tiles (SRTM and others)</li>
        <li>Australian populations: ABS estimated resident population, June 2025 (via Wikipedia); towns from the 2021 Census. Elsewhere: Natural Earth populated places; growth from World Bank / UN WPP 2024 ballparks</li>
        <li>Mines and attractions outside Australia: hand-built from public knowledge, positions approximate</li>
        <li>Costs, yields and growth model: Boomtown's own simplifications of real-world ballparks</li>
      </ul>`, 'Menu');
    $('#mNew').onclick = () => { if (confirm('Delete your cities and start again?')) this.app.newGame(); };
    $('#mChallenge').onchange = e => { w.settings.challenge = e.target.checked; this.toast(e.target.checked ? 'Challenge on: you have a budget now. Spend it wisely.' : 'Challenge off: money is no object.'); this.app.ui.hud(); };
    $('#mGlobe').onchange = e => this.app.setGlobe(e.target.checked);
    $('#mTerrain').onchange = e => this.app.setTerrain(e.target.checked);
  }

  // ---------------- site survey
  async showSite(lon, lat) {
    this.open('site', '<div class="loading">Surveying…</div>', 'Site survey');
    const r = await survey(this.app.world, lon, lat);
    if (this.view !== 'site') return;
    if (r.sea) return this.open('site', '<p class="lede">That\'s water. Cities need dry land, but a coastal site gives you a port and desalination.</p>', 'Site survey');
    const cl = r.cl;
    const bars = Object.entries(r.scores).map(([k, v]) => `<div class="score"><span>${k}</span><i><b style="width:${Math.round(v * 100)}%" class="g${grade(v)}"></b></i><em>${grade(v)}</em></div>`).join('');
    const nearList = this.nearCities(r.probe, 5);
    const w = this.app.world;
    const tooClose = w.places.find(p => !p.adoptedBy && p.pop > 30000 && haversine(lon, lat, p.lon, p.lat) < Math.sqrt(p.pop / 900) * 0.55 + 2);
    const nearMine = w.cities.find(c => haversine(lon, lat, c.lon, c.lat) < 14);
    const adopt = r.adoptable && !r.adoptable.adoptedBy && r.adoptable.pop <= 300000 ? r.adoptable : null;
    let actions = '';
    if (nearMine) actions = `<p class="warn">Too close to ${esc(nearMine.name)}. Pick a spot at least 14 km away.</p>`;
    else if (tooClose && !adopt) actions = `<p class="warn">That's inside ${esc(tooClose.name)}. Choose open country.</p>`;
    else {
      if (adopt) actions += `<button class="primary" data-act="adopt" data-v="${adopt.id}">Grow ${esc(adopt.name)} (${fmtPop(adopt.pop)} people today)</button>`;
      if (!tooClose) actions += `<button class="${adopt ? '' : 'primary'}" data-act="found" data-lon="${lon}" data-lat="${lat}">Found a new city here</button>`;
    }
    this.open('site', `
      <div class="where">${esc(r.where)}</div>
      <div class="gradebox"><div class="grade g${r.grade}">${r.grade}</div><div>
        <div class="nat">Its own economy would support <b>~${fmtPop(r.natural)}</b> people</div>
        <div class="sub">before you add mines, ports, agencies or universities, and as long as water and power keep up.</div></div></div>
      ${bars}
      <ul class="verdict">${r.verdict.map(([s, t]) => `<li class="v${s === '+' ? 'g' : s === '−' ? 'b' : 'n'}"><span>${s}</span>${esc(t)}</li>`).join('')}</ul>
      <div class="btns col">${actions}</div>
      <h4>The numbers</h4>
      <table class="kv">
        <tr><td>Rainfall</td><td>${Math.round(cl.rain)} mm/yr</td></tr>
        <tr><td>Hottest month (avg max)</td><td>${cl.tmax.toFixed(1)}°C</td></tr>
        <tr><td>Coldest month (avg min)</td><td>${cl.tmin.toFixed(1)}°C</td></tr>
        <tr><td>Elevation</td><td>${isNaN(r.elev) ? Math.round(cl.elev) : Math.round(r.elev)} m</td></tr>
        <tr><td>Coast</td><td>${fmtKm(r.coast.d)}</td></tr>
        <tr><td>Permanent river</td><td>${r.pRiver ? esc(r.pRiver.name) + ', ' + fmtKm(r.pRiver.d) : 'none nearby'}</td></tr>
        <tr><td>Sunshine</td><td>solar ${Math.round(r.sun * 100)}% capacity factor</td></tr>
        <tr><td>Highway</td><td>${r.road.d < 1 ? 'on it' : fmtKm(r.road.d) + ' away'}</td></tr>
        ${r.minerals[0] ? `<tr><td>Nearest mineral province</td><td>${esc(r.minerals[0].name)}, ${fmtKm(r.minerals[0].d)}</td></tr>` : ''}
        ${r.draws[0] ? `<tr><td>Nearest big attraction</td><td>${esc(r.draws[0].name)}, ${fmtKm(r.draws[0].d)}</td></tr>` : ''}
      </table>
      <h4>Travel times (best of road, rail, air)</h4>
      <table class="kv">${nearList}</table>`, 'Site survey');
  }
  nearCities(c, n) {
    const w = this.app.world;
    const rows = w.places.map((p, i) => ({ p, t: c.travel[i], d: haversine(c.lon, c.lat, p.lon, p.lat) }))
      .filter(x => !x.p.adoptedBy && x.p.pop > 8000).sort((a, b) => a.d - b.d).slice(0, n);
    const caps = w.places.map((p, i) => ({ p, t: c.travel[i] })).filter(x => x.p.kind === 'capital' && x.p.pop > 1e6).sort((a, b) => a.t - b.t).slice(0, 2);
    const seen = new Set();
    return rows.concat(caps).filter(x => !seen.has(x.p.id) && seen.add(x.p.id))
      .map(x => `<tr><td><a data-act="place" data-v="${x.p.id}">${esc(x.p.name)}</a> <small>${fmtPop(x.p.pop)}</small></td><td>${fmtHours(x.t)}</td></tr>`).join('');
  }

  foundDialog(lon, lat, place = null) {
    const near = this.app.world.net.nearestPlace(lon, lat, p => !p.adoptedBy);
    const ct = countryAt(lon, lat), names = suggestNames(lon, lat, near?.place, this.app.coastKm(lon, lat), place?.a3 || ct?.a3 || 'XXX', nearestRiver(lon, lat, { perennialOnly: true, cutoffKm: 20 }));
    const m = $('#modal');
    m.innerHTML = `<div class="card">
      <h2>${place ? 'Grow ' + esc(place.name) : 'Found a new city'}</h2>
      <p>${place ? `You take over ${esc(place.name)} as it is today (${fmtInt(place.pop)} people, its real airport, roads and economy). From here, it's your plan.` : this.app.world.settings.challenge ? `You get a $2.5B nation-building grant, a main street, and 500 hopeful settlers.` : `A main street and 500 hopeful settlers. Everything else is up to you.`}</p>
      <label>Name<input id="fName" maxlength="40" value="${esc(place ? place.name : names[0])}"></label>
      ${place ? '' : `<div class="sugg">${names.slice(1).map(n => `<button data-n="${esc(n)}">${esc(n)}</button>`).join('')}</div>`}
      <div class="btns"><button id="fCancel">Cancel</button><button class="primary" id="fGo">${place ? 'Take charge' : 'Found it'}</button></div></div>`;
    m.classList.add('open');
    m.querySelectorAll('.sugg button').forEach(b => b.onclick = () => { $('#fName').value = b.dataset.n; });
    $('#fCancel').onclick = () => m.classList.remove('open');
    $('#fGo').onclick = () => {
      const name = ($('#fName').value || '').trim() || names[0];
      m.classList.remove('open');
      this.app.createCity(name, lon, lat, place);
    };
    setTimeout(() => $('#fName').select(), 50);
  }

  // ---------------- real place
  showPlace(p) {
    const w = this.app.world;
    const lostTotal = w.cities.reduce((s, c) => s + (c.lost[p.id] || 0), 0);
    const flags = [p.airport && `✈️ ${({ intl: 'international', major: 'domestic jet', regional: 'regional' })[p.airport]} airport`, p.port && '⚓ seaport', p.rail && '🚆 on the rail network', p.coastal && '🏖️ coastal'].filter(Boolean);
    const can = p.pop <= 300000 && !p.adoptedBy;
    this.open('place', `
      <div class="where">${esc([p.state, p.country].filter(Boolean).join(', '))} · ${p.kind === 'capital' ? 'capital city' : p.kind === 'city' ? 'city' : 'town'}</div>
      <div class="bigstat"><b>${fmtInt(p.pop)}</b><span>people in ${w.year}</span></div>
      <table class="kv">
        <tr><td>Growth (current trend)</td><td>${((p.a3 === 'AUS' ? p.g * (w.scale || 1) : countryGrowth(p.g, w.t)) * 100).toFixed(1)}%/yr</td></tr>
        <tr><td>Without your cities</td><td>${fmtInt(p.base)}</td></tr>
        ${lostTotal > 1 ? `<tr><td>Moved to your cities</td><td class="down">${fmtInt(lostTotal)}</td></tr>` : ''}
      </table>
      <p>${flags.join(' · ')}</p>
      <div class="btns col">
        <button data-act="survey-here" data-lon="${p.lon}" data-lat="${p.lat}">Why is it here? (site survey)</button>
        ${can ? `<button class="primary" data-act="adopt" data-v="${p.id}">Grow ${esc(p.name)} into a metropolis</button>` : ''}
      </div>`, esc(p.name));
  }

  // ---------------- a cell in your city
  showCell(c, k) {
    const g = c.grid, z = g.zone[k], l = g.level[k];
    const [lo, la] = g.centre(...g.xy(k));
    const what = !z ? (g.isWater(k) ? 'Water' : !g.buildable(k) ? 'Too steep to build on' : 'Open land') :
      z === Z.PARK ? 'Park' : l ? LEVEL_NAMES[z][l] : `Zoned ${ZONE_TYPES.find(t => t.z === z).name.toLowerCase()}, waiting for builders`;
    const cap = z === Z.RES ? `${fmtInt(RES_CAP[l])} residents` : z === Z.COM ? `${fmtInt(COM_CAP[l])} jobs` : z === Z.IND ? `${fmtInt(IND_CAP[l])} jobs` : '';
    this.open('cell', `
      <div class="bigstat"><b>${esc(what)}</b><span>${cap}</span></div>
      <table class="kv">
        <tr><td>Land value</td><td>${Math.round(g.lv[k] * 100)}/100</td></tr>
        <tr><td>Elevation</td><td>${Math.round(g.elev[k])} m${g.flags[k] & F.STEEP ? ' (hilly: low density only)' : ''}</td></tr>
        <tr><td>Road access</td><td>${g.flags[k] & F.ROAD ? 'yes' : g.accessible(k) ? 'via neighbouring streets' : '<span class="down">none: draw an avenue nearby</span>'}</td></tr>
        <tr><td>From centre</td><td>${fmtKm(haversine(c.lon, c.lat, lo, la))}</td></tr>
        ${g.flags[k] & F.EXIST ? '<tr><td>Note</td><td>Part of the real, existing town</td></tr>' : ''}
      </table>
      <div class="btns col"><button data-act="city">${esc(c.name)} overview</button><button data-act="survey-here" data-lon="${lo}" data-lat="${la}">Site survey here</button></div>`, 'Cell');
  }

  // ---------------- city overview
  showCity(live = false) {
    const app = this.app, c = app.city, w = app.world;
    if (!c) return this.showWelcome();
    const s = c.stats;
    if (!s.caps) return this.open('city', '<div class="loading">Reading the terrain…</div>', esc(c.name));
    if (live && this.view !== 'city') return;
    const scrollTop = this.panel.scrollTop;
    const lim = this.lim || s.limiter;
    const ann = (c.monthGrowth || 0) * 12 / Math.max(1, c.pop);
    const parts = s.parts;
    const projJobs = Object.entries(parts.jobsBy).filter(([, v]) => v > 0).map(([k, v]) => [CATALOG[k].icon + ' ' + CATALOG[k].name, v]);
    const econ = [['🧭 Regional service centre', parts.regional], ['🌾 Farming hinterland', parts.agri], ['🏝️ Tourism', parts.tourism], ...projJobs,
      ['🏭 Local industry', parts.light], ['💼 Knowledge economy', parts.knowledge], [parts.legacy >= 0 ? '🏚️ Existing industries' : '📉 Weaker than its geography suggests', parts.legacy]].filter(r => Math.abs(r[1]) >= 50);
    const totalB = econ.reduce((a, r) => a + r[1], 0);
    const lostTop = Object.entries(c.lost).sort((a, b) => b[1] - a[1]).slice(0, 5).filter(r => r[1] >= 1);
    const building = c.projects.filter(p => p.status === 'building');
    const activeP = c.projects.filter(p => p.status === 'active');
    const b = c.budget || c.budgetNow();
    const hist = c.hist.concat([{ y: w.t, pop: c.pop }]);
    this.open('city', `
      <div class="where">${c.adopted ? 'Grown from the real town' : 'Founded ' + Math.floor(c.founded)} · <a data-act="rename">rename</a></div>
      <div class="statrow">
        <div><b>${fmtPop(c.pop)}</b><span>people</span></div>
        <div><b class="${ann >= 0 ? 'up' : 'down'}">${ann >= 0 ? '+' : ''}${(ann * 100).toFixed(1)}%</b><span>per year</span></div>
        <div><b>${ordinal(w.rankOf(c, c.a3 === 'XXX'))}</b><span>in ${esc(c.a3 === 'XXX' ? 'the world' : c.country)}</span></div>
        <div><b>${s.liveability}</b><span>liveability</span></div>
      </div>
      <canvas id="popChart" width="520" height="120"></canvas>
      <div class="btns"><button data-act="replay">⏪ Watch it grow: time-lapse since ${Math.floor(c.founded)}</button></div>
      <label class="chk"><input type="checkbox" data-act="autoplan" ${c.autoPlan ? 'checked' : ''}> 🤖 Auto-planner: keep water and power ahead of growth</label>
      <div class="callout lim-${lim}"><b>Held back by ${LIMIT_INFO[lim][0].toLowerCase()}.</b> ${LIMIT_INFO[lim][1]}</div>
      <h4>What supports the population</h4>
      <table class="kv caps">
        ${['jobs', 'housing', 'water', 'power'].map(k => `<tr class="${k === lim ? 'hot' : ''}"><td>${LIMIT_INFO[k][0]}</td><td>${s.caps[k] > 5e7 ? 'unlimited' : fmtInt(s.caps[k])} people${(s.pending?.[k] || 0) > 50 ? ` <small>(+${fmtPop(s.pending[k])} being built)</small>` : ''}</td></tr>`).join('')}
        <tr><td>Water</td><td>${s.waterDemand.toFixed(1)} / ${s.water.toFixed(1)} GL/yr used</td></tr>
        <tr><td>Power</td><td>${Math.round(s.powerDemand)} / ${Math.round(s.power)} MW used</td></tr>
        ${s.powerShare < 0.98 ? `<tr><td colspan="2" class="down">Not enough spare power: projects that need it (desalination, industry) are running at ${pct(s.powerShare)}.</td></tr>` : ''}
        ${s.waterShare < 0.98 ? `<tr><td colspan="2" class="down">Not enough spare water: industry that needs it is running at ${pct(s.waterShare)}.</td></tr>` : ''}
      </table>
      <h4>The economy: ${fmtInt(totalB)} "export" jobs</h4>
      <table class="kv econ">${econ.map(([k, v]) => `<tr><td>${esc(k)}</td><td>${fmtInt(v)}</td></tr>`).join('')}
        <tr class="sum"><td>× local multiplier ${s.mult.toFixed(2)} (shops, schools, trades)</td><td>${fmtInt(s.jobs)} jobs</td></tr>
        ${s.jobsCommute > 200 ? `<tr><td>Jobs within commuting range</td><td>${fmtInt(s.jobsCommute)}</td></tr>` : ''}
        <tr><td>Unemployment</td><td class="${s.unemp > 0.08 ? 'down' : ''}">${s.unemp < 0 ? 'labour shortage' : pct(s.unemp, 1)}</td></tr>
        ${s.comShort > 100 ? `<tr><td class="down">Short of office/shop space</td><td class="down">−${fmtInt(s.comShort)} jobs</td></tr>` : ''}
        ${s.industryShare < 0.98 ? `<tr><td class="down">Industry short of spare power or water</td><td class="down">${pct(1 - s.industryShare)} idle</td></tr>` : ''}
        ${s.hostedRatio < 0.98 ? `<tr><td class="down">Industry waiting for industrial zones</td><td class="down">${pct(1 - s.hostedRatio)} idle</td></tr>` : ''}
      </table>
      <h4>Liveability ${s.liveability}/100</h4>
      <table class="kv">${s.qParts.sort((a, b2) => Math.abs(b2[1]) - Math.abs(a[1])).map(([k, v]) => `<tr><td>${esc(k)}</td><td class="${v > 0 ? 'up' : 'down'}">${v > 0 ? '+' : ''}${Math.round(v * 80)}</td></tr>`).join('')}</table>
      ${w.settings.challenge ? `<h4>Budget</h4>
      <table class="kv">
        <tr><td>Rates, taxes & royalties</td><td>${fmtMoney(b.rev - (b.levy || 0))}/yr</td></tr>
        ${b.levy > 0.5 ? `<tr><td>Growth levies (stamp duty, developer charges)</td><td>${fmtMoney(b.levy)}/yr</td></tr>` : ''}
        <tr><td>Services</td><td>−${fmtMoney(b.svc)}/yr</td></tr>
        <tr><td>Upkeep of projects & roads</td><td>−${fmtMoney(b.opex)}/yr</td></tr>
        ${b.interest > 0.5 ? `<tr><td>Interest on debt</td><td class="down">−${fmtMoney(b.interest)}/yr</td></tr>` : ''}
        <tr class="sum"><td>Net</td><td class="${b.net >= 0 ? 'up' : 'down'}">${b.net >= 0 ? '+' : ''}${fmtMoney(b.net)}/yr</td></tr>
        ${b.net < 0 && !!w.settings.challenge ? '<tr><td colspan="2" class="down">Running a deficit: grow the city, raise taxes or trim services before interest snowballs.</td></tr>' : ''}
        <tr><td>${c.treasury >= 0 ? 'Treasury' : 'Debt'}</td><td>${!w.settings.challenge ? 'sandbox ∞' : fmtMoney(Math.abs(c.treasury))}${c.treasury < 0 ? ` of ${fmtMoney(c.debtLimitNow())} limit` : ''}</td></tr>
      </table>
      <label class="slider">Tax rate <span id="taxV">${pct(c.tax - 1).replace(/^(?!-)/, '+')}</span><input type="range" min="0.6" max="1.5" step="0.05" value="${c.tax}" data-k="tax"></label>
      <label class="slider">Service spending <span id="svcV">${pct(c.service - 1).replace(/^(?!-)/, '+')}</span><input type="range" min="0.6" max="1.6" step="0.05" value="${c.service}" data-k="service"></label>` : ''}
      ${building.length ? `<h4>Under construction</h4>${building.map(p => `<div class="prog"><span>${CATALOG[p.type].icon} ${esc(CATALOG[p.type].name)}</span><i><b style="width:${Math.round(clamp((w.t - p.start) / (p.done - p.start), 0, 1) * 100)}%"></b></i><em>${Math.max(0, p.done - w.t).toFixed(1)} yr</em></div>`).join('')}` : ''}
      ${activeP.length ? `<h4>Built</h4><div class="chips">${builtChips(activeP)}</div>` : ''}
      ${lostTop.length ? `<h4>Where your people came from</h4><table class="kv">${lostTop.map(([id, n]) => { const p = w.places.find(x => x.id === id); return `<tr><td><a data-act="place" data-v="${id}">${esc(p?.name || id)}</a></td><td>${n >= 0 ? '' : '+'}${fmtInt(Math.abs(n))}</td></tr>`; }).join('')}</table>` : ''}
      <h4>Recent news</h4>
      <ul class="news">${w.news.filter(n => n.city === c.id).slice(0, 8).map(n => `<li class="${n.kind}"><small>${Math.floor(n.t)}</small> ${esc(n.text.replace(c.name + ': ', ''))}</li>`).join('') || '<li>Nothing yet.</li>'}</ul>
      <div class="btns"><button data-act="aus" data-v="${c.a3}">🏆 ${esc(c.a3 === 'XXX' ? 'World' : c.country)} table</button><button data-act="aus" data-v="">🌍 World table</button><button class="danger" data-act="abandon">Bulldoze city</button></div>`, esc(c.name));
    this.panel.scrollTop = scrollTop;
    drawChart($('#popChart'), hist);
  }

  // ---------------- zoning
  // god mode: paint resources anywhere, then build mines and plants on them
  showPaint(live = false) {
    const app = this.app, t = app.tools, c = app.city;
    const deps = deposits();
    const mined = new Set(app.world.cities.flatMap(x => x.projects.filter(p => p.type === 'mine' && p.status !== 'closed').map(p => p.data.deposit)));
    const fert = c ? fertileCells(c.lon, c.lat) : 0;
    const pick = (id, name, col, icon) => `<button data-act="res" data-v="${id}" class="${t.res === id && t.mode === 'res' ? 'on' : ''}" style="--zc:${col}"><i></i>${icon} ${name}</button>`;
    this.open('paint', `
      <div class="zonebtns">${RES_TYPES.map(r => pick(r.id, r.name, r.col, r.icon)).join('')}${pick(ERASE, 'Eraser', '#cc3333', '🧽')}</div>
      <h4>Brush</h4>
      <div class="seg">${[[2, '2 km'], [6, '6 km'], [15, '15 km'], [40, '40 km']].map(([r, n]) => `<button data-act="reskm" data-v="${r}" class="${t.resKm === r ? 'on' : ''}">${n}</button>`).join('')}</div>
      <p class="sub">You're the god here: paint a resource wherever you like, real or not. Each painted patch of a mineral becomes a deposit (bigger patch = bigger deposit). Build a ⛏ Mine on it from Economy, then a processing plant. Painted farmland feeds the farming jobs of any city within 60 km.</p>
      <h4>Your deposits</h4>
      ${deps.length ? `<table class="kv">${deps.map(d => `<tr><td><a data-act="flyto" data-v="${d.lon},${d.lat}">${esc(d.name.replace(' ✦', ''))}</a> <small>${d.sizeName}</small></td><td>${mined.has(d.name) ? '⛏ mined' : '<small>untapped</small>'}</td></tr>`).join('')}</table>` : '<p class="sub">None yet.</p>'}
      ${c ? `<p class="sub">🌾 ${esc(c.name)}: ${fert ? `${fmtInt(fert * 4.6)} km² of painted farmland nearby (+${fmtInt(2600 * Math.min(1.5, fert / 250))} farm jobs)` : 'no painted farmland within 60 km'}.</p>` : ''}
      <div class="btns"><button data-act="clearpaint">Remove all painted resources</button></div>`, '🎨 Resources');
  }
  showZone(live = false) {
    const app = this.app, c = app.city, t = app.tools, g = c.grid, s = c.stats;
    const st = g.stats || g.tally();
    const freeR = st.freeR;
    this.open('zone', `
      <div class="zonebtns">${ZONE_TYPES.map(z => `<button data-act="zone" data-v="${z.z}" class="${t.zone === z.z && t.mode === 'zone' ? 'on' : ''}" style="--zc:${z.col}"><i></i>${z.name}</button>`).join('')}</div>
      <h4>Brush</h4>
      <div class="seg">${[[0, '1 cell'], [1, '3×3'], [2, '5×5'], [4, '9×9']].map(([r, n]) => `<button data-act="brush" data-v="${r}" class="${t.brush === r ? 'on' : ''}">${n}</button>`).join('')}</div>
      <p class="sub">Each cell is 250 m × 250 m. Zoned land develops on its own when there's demand, but only within 500 m of a road or next to existing streets. Steep hills only take houses.</p>
      <label class="chk"><input type="checkbox" data-act="autozone" ${c.autoZone ? 'checked' : ''}> Developer sprawl: builders zone new suburbs at the edges by themselves</label>
      <label class="chk"><input type="checkbox" data-act="zoneview" ${app.render.showZones ? 'checked' : ''}> Show zone colours on built-up land</label>
      <h4>Demand</h4>
      <table class="kv">
        <tr><td>🟩 Residential</td><td>${freeR} empty zoned cells · homes for ${fmtInt(st.house)}</td></tr>
        <tr><td>🟦 Commercial</td><td>${fmtInt(st.com)} job spaces · needs ${fmtInt(s.comNeed || 0)}</td></tr>
        <tr><td>🟨 Industrial</td><td>${fmtInt(st.ind)} job spaces · industry wants ${fmtInt((s.hostedNeed || 0) + (s.lightWant || 0))}</td></tr>
      </table>`, '🏘 Zones');
  }

  // ---------------- build lists
  showBuild(group, live = false) {
    const app = this.app, c = app.city, w = app.world;
    const G = GROUPS.find(g => g.id === group);
    const items = Object.entries(CATALOG).filter(([, d]) => d.group === group);
    const rows = items.map(([id, d]) => {
      const why = canBuild(c, id, w.settings.challenge);
      const n = projCount(c, id);
      let cost = '', btn = '';
      const activeTool = (app.tools.mode === 'line' && app.tools.lineType === id) || (app.tools.mode === 'site' && app.tools.siteType === id);
      if (d.place === 'line') { cost = `${fmtMoney(d.perKm)}/km`; btn = `<button data-act="line" data-v="${id}" ${why ? 'disabled' : ''} class="${activeTool ? 'on' : ''}">${activeTool ? 'Drawing…' : 'Draw'}</button>`; }
      else if (d.place === 'site') { cost = typeof d.cost === 'function' ? 'from ' + fmtMoney(d.cost(c, c)) : ''; btn = `<button data-act="site" data-v="${id}" ${why ? 'disabled' : ''} class="${activeTool ? 'on' : ''}">${activeTool ? 'Placing…' : 'Place'}</button>`; }
      else { const cc = projCost(c, id); cost = fmtMoney(cc); btn = `<button data-act="policy" data-v="${id}" ${why ? 'disabled' : ''}>Build</button>`; }
      const extra = id === 'gridlink' && c.gridLink ? ` ${fmtKm(c.gridLink.km)} to ${esc(c.gridLink.to)}.` : id === 'gridlink' && !c.gridLink ? ' Already on the grid.' : '';
      return `<div class="item ${why ? 'dis' : ''}">
        <div class="ic">${d.icon}</div>
        <div class="tx"><b>${esc(d.name)}</b>${n ? ` <span class="cnt">×${n}</span>` : ''}<br><small>${esc(d.desc)}${extra}</small>${why ? `<br><small class="why">${esc(why)}</small>` : ''}</div>
        <div class="bt"><em>${cost}</em>${btn}</div></div>`;
    }).join('');
    const s = c.stats;
    const head = group === 'water' ? `<div class="mini">Using <b>${s.waterDemand?.toFixed(1)}</b> of <b>${s.water?.toFixed(1)}</b> GL/yr · each person uses ~${Math.round(c.waterPP * 1e9 / 365)} L/day here (homes, gardens, work)</div>`
      : group === 'power' ? `<div class="mini">Using <b>${Math.round(s.powerDemand || 0)}</b> of <b>${Math.round(s.power || 0)}</b> MW</div>`
        : group === 'transport' ? `<div class="mini">${c.adopted ? 'On the national road network.' : c.access?.road ? `Linked by a ${fmtKm(c.access.km)} local road.` : `Only an ${esc(c.access?.label || 'unsealed track')}. Build a highway link!`} ${c.hasRail ? '· Rail ✔' : ''} ${c.airTier ? `· Airport tier ${c.airTier}` : ''}</div>`
          : `<div class="mini">${fmtInt(s.basic || 0)} export jobs${w.settings.challenge ? ' · treasury ' + fmtMoney(c.treasury) : ''}</div>`;
    this.open('build:' + group, head + rows, `${G.icon} ${G.name}`);
  }

  // ---------------- national table
  // a3: one country's table; '' the whole world; undefined = the current city's country (or the world)
  showAus(live = false, a3) {
    const w = this.app.world;
    if (a3 === undefined) a3 = live ? this.ausA3 ?? '' : (this.app.city && this.app.city.a3 !== 'XXX' ? this.app.city.a3 : '');
    this.ausA3 = a3;
    const rows = w.ranking(a3 || null);
    const total = a3 ? w.totalPop(a3) : w.earth;
    const title = a3 ? w.countryName(a3) : 'The world';
    const mine = rows.filter(r => r.city);
    const top = rows.slice(0, 40);
    for (const r of mine) if (!top.includes(r)) top.push(r);
    this.open('aus', `
      <div class="statrow"><div><b>${fmtPop(total)}</b><span>people in ${esc(a3 ? title : 'the world')}</span></div><div><b>${mine.length ? pct(mine.reduce((s, r) => s + r.pop, 0) / total, 1) : '0%'}</b><span>live in your cities</span></div></div>
      <table class="league">
        <tr><th>#</th><th>City</th><th>People</th><th></th></tr>
        ${top.map(r => {
          const rank = rows.indexOf(r) + 1;
          const lost = r.place ? w.cities.reduce((s, c) => s + (c.lost[r.place.id] || 0), 0) : 0;
          const cty = a3 ? '' : ` <small>${esc(r.city ? r.city.country : r.place.country)}</small>`;
          return `<tr class="${r.city ? 'mine' : ''}"><td>${rank}</td><td>${r.city ? `<a data-act="goto" data-v="${r.city.id}">${esc(r.name)}</a>` : `<a data-act="place" data-v="${r.place.id}">${esc(r.name)}</a>`}${cty}</td><td>${fmtPop(r.pop)}</td><td>${lost > 500 ? `<small class="down">−${fmtPop(lost)}</small>` : r.city ? '<small>yours</small>' : ''}</td></tr>`;
        }).join('')}
      </table>
      <p class="small">${a3 ? '' : 'World cities are Natural Earth\'s metro estimates. '}Only places on the map are listed.</p>
      <div class="btns">${a3 ? `<button data-act="aus" data-v="">🌍 World table</button>` : (this.app.city && this.app.city.a3 !== 'XXX' ? `<button data-act="aus" data-v="${this.app.city.a3}">🏆 ${esc(this.app.city.country)}</button>` : '')}</div>`, a3 ? '🏆 ' + esc(title) : '🌍 The world');
  }

  toggleOverlay(k) {
    const r = this.app.render;
    if (k === 'night') { r.setNight(!r.night); $('#layers [data-ovl="night"]').classList.toggle('on', r.night); return; }
    if (k === 'pure') { this.app.setPure(!this.app.pure); return; }
    if (k === 'sat') { this.app.setSatellite(!this.app.satellite); $('#layers [data-ovl="sat"]').classList.toggle('on', this.app.satellite); return; }
    const next = r.overlay === k ? null : k;
    r.setOverlay(next);
    document.querySelectorAll('#layers [data-ovl]').forEach(b => { if (b.dataset.ovl !== 'night' && b.dataset.ovl !== 'sat' && b.dataset.ovl !== 'pure') b.classList.toggle('on', b.dataset.ovl === next); });
    const L = OVERLAY_LEGEND[next];
    const lg = $('#legend');
    if (!L) { lg.style.display = next === 'resources' ? 'block' : 'none'; lg.innerHTML = next === 'resources' ? '<b>Resources</b><div><span class="dot" style="background:#8a5a2b"></span>mineral province <span class="dot" style="background:#e0a000"></span>attraction</div><div><span class="ln"></span>permanent river <span class="ln dash"></span>intermittent</div>' : ''; return; }
    lg.style.display = 'block';
    lg.innerHTML = `<b>${L.title}</b><div class="ramp" style="background:linear-gradient(90deg,${L.stops.map(s => `rgb(${s[1].map(Math.round).join(',')})`).join(',')})"></div><div class="rl"><span>${L.fmt(L.stops[0][0])}</span><span>${L.fmt(L.stops[L.stops.length - 1][0])}</span></div>`;
  }
}

// Panel buttons: <button data-act="name" data-v="value">. Each runs with `this` = the UI.
const placeById = (app, id) => app.world.places.find(x => x.id === id);
const ACTIONS = {
  found(v, b) { this.foundDialog(+b.dataset.lon, +b.dataset.lat); },
  adopt(v, b, app) { const p = placeById(app, v); this.foundDialog(p.lon, p.lat, p); },
  fly(v, b, app) {
    const [lo, la, z] = v.split(',').map(Number);
    app.map.flyTo({ center: [lo, la], zoom: z || 9, duration: 1800 });
    if (b.dataset.survey) setTimeout(() => app.surveyAt(lo, la), 1900);
  },
  zone(v, b, app) { app.tools.set('zone', { zone: +v }); this.showZone(true); },
  res(v, b, app) { app.tools.set('res', { res: +v }); this.showPaint(true); },
  reskm(v, b, app) { app.tools.resKm = +v; this.showPaint(true); },
  flyto(v, b, app) { const [lo, la] = v.split(',').map(Number); app.map.flyTo({ center: [lo, la], zoom: Math.max(app.map.getZoom(), 9) }); },
  clearpaint(v, b, app) { if (!confirm('Remove every resource you have painted? Mines already built keep running.')) return; clearPaint(); app.render.refreshPaint(true); this.showPaint(true); },
  brush(v, b, app) { app.tools.brush = +v; this.showZone(true); },
  autozone(v, b, app) { app.city.autoZone = !app.city.autoZone; this.showZone(true); },
  zoneview(v, b, app) { app.render.showZones = !app.render.showZones; app.render.drawZones(app.city, true); this.showZone(true); },
  line(v, b, app) { app.tools.set('line', { lineType: v }); this.showBuild('transport', true); },
  site(v, b, app) { app.tools.set('site', { siteType: v }); this.showBuild(CATALOG[v].group, true); },
  policy(v, b, app) {
    const c = app.city, w = app.world, why = canBuild(c, v, w.settings.challenge);
    if (why) return this.toast(why, 'warn');
    const cost = projCost(c, v);
    if (!c.canAfford(w, cost)) return this.toast(`Can't afford ${fmtMoney(cost)}.`, 'bad');
    c.startProject(w, v, null, v === 'gridlink' ? { km: c.gridLink?.km } : {});
    this.refresh(true);
  },
  city() { this.showCity(); },
  autoplan(v, b, app) { app.city.autoPlan = b.checked; this.toast(b.checked ? 'The auto-planner will keep water and power ahead of growth.' : 'Auto-planner off: water and power are up to you.'); },
  replay(v, b, app) {
    const c = app.city, map = app.map, lbl = $('#replayYear');
    app.setSpeed(0);
    this.closePanel();
    map.flyTo({ center: [c.lon, c.lat], zoom: Math.min(map.getZoom(), 11.2), pitch: 0, duration: 1200 });
    lbl.style.display = 'block';
    setTimeout(() => app.render.playReplay(c, y => { lbl.innerHTML = `<b>${y}</b><small>${esc(c.name)}</small>`; }, () => { lbl.style.display = 'none'; this.showCity(); }), 1300);
  },
  aus(v, b) { this.showAus(false, b?.dataset.v ?? undefined); },
  build(v) { this.showBuild(v); },
  place(v, b, app) { const p = placeById(app, v); app.map.flyTo({ center: [p.lon, p.lat], zoom: Math.max(app.map.getZoom(), 7) }); this.showPlace(p); },
  goto(v, b, app) { app.selectCity(app.world.cities.find(x => x.id === v), true); },
  rename(v, b, app) {
    const c = app.city, n = prompt('Rename your city', c.name);
    if (n && n.trim()) { c.name = n.trim().slice(0, 40); this.cityList(); this.refresh(true); app.render.updatePlaces(); }
  },
  abandon(v, b, app) { const c = app.city; if (confirm(`Bulldoze ${c.name} and send its people home?`)) app.removeCity(c); },
  pickcity(v, b, app) { const c = app.world.cities.find(x => x.id === v); if (c) app.selectCity(c, true); },
  'survey-here'(v, b, app) { app.surveyAt(+b.dataset.lon, +b.dataset.lat); },
};

// one chip per project type: "🕳️ Bore field ×4 · 35% water left"
function builtChips(list) {
  const groups = new Map();
  for (const p of list) { if (!groups.has(p.type)) groups.set(p.type, []); groups.get(p.type).push(p); }
  return [...groups].map(([type, ps]) => {
    const d = CATALOG[type];
    const fossil = ps.filter(p => p.data.stock);
    const left = fossil.length ? ` · ${Math.round(100 * fossil.reduce((s, p) => s + p.data.left, 0) / fossil.reduce((s, p) => s + p.data.stock, 0))}% groundwater left` : '';
    return `<span title="${esc(d.desc)}">${d.icon} ${esc(d.name)}${ps.length > 1 ? ` ×${ps.length}` : ''}${left}</span>`;
  }).join('');
}

function drawChart(cv, hist) {
  if (!cv || hist.length < 2) return;
  const g = cv.getContext('2d'), W = cv.width, H = cv.height;
  g.clearRect(0, 0, W, H);
  const max = Math.max(...hist.map(h => h.pop)) * 1.08, y0 = hist[0].y, y1 = hist[hist.length - 1].y;
  const X = y => 34 + (W - 44) * (y - y0) / Math.max(1, y1 - y0), Y = p => H - 18 - (H - 30) * p / max;
  g.strokeStyle = 'rgba(128,128,128,.25)'; g.fillStyle = getComputedStyle(cv).color; g.font = '11px system-ui';
  for (let i = 0; i <= 2; i++) { const p = max / 1.08 * i / 2, y = Y(p); g.beginPath(); g.moveTo(34, y); g.lineTo(W - 8, y); g.stroke(); g.fillText(fmtPop(p), 0, y + 4); }
  g.fillText(String(Math.floor(y0)), 34, H - 3); g.fillText(String(Math.floor(y1)), W - 40, H - 3);
  g.beginPath(); hist.forEach((h, i) => i ? g.lineTo(X(h.y), Y(h.pop)) : g.moveTo(X(h.y), Y(h.pop)));
  g.strokeStyle = '#e8892b'; g.lineWidth = 2.5; g.stroke();
  g.lineTo(X(y1), Y(0)); g.lineTo(X(y0), Y(0)); g.closePath(); g.fillStyle = 'rgba(232,137,43,.15)'; g.fill();
}
