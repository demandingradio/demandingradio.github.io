// Boot, the game loop, and the glue between world / map / tools / UI.
import { loadGrid, coastDist } from './geo.js';
import { World } from './sim.js';
import { Renderer } from './render.js';
import { Tools } from './tools.js';
import { UI } from './ui.js';
import { saveGame, loadGame, clearSave, applyPending } from './save.js';
import { fmtPop, esc, ptFeat } from './util.js';
import { setNamer } from './paintres.js';

const SPEEDS = [0, 1, 3, 10, 36]; // sim months per real second (4 = a decade every ~3 s)
const app = { speed: 0, lastSpeed: 1, city: null, globe: true, terrain3d: false, satellite: localStorage.getItem('boomtown_view') !== 'map', pure: localStorage.getItem('boomtown_pure') === '1' };
window.boomtown = app; // handy for poking at from the console

async function boot() {
  const gridP = loadGrid();
  const map = new maplibregl.Map({
    container: 'map', style: 'https://tiles.openfreemap.org/styles/liberty',
    center: [134.5, -27], zoom: 2.2, minZoom: 1.2, maxZoom: 18.5, maxPitch: 70,
    attributionControl: { compact: true }, fadeDuration: 0,
  });
  app.map = map;
  map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'bottom-right');
  map.addControl(new maplibregl.ScaleControl({ unit: 'metric' }), 'bottom-right');
  await Promise.all([gridP, new Promise(res => map.once('load', res))]);
  try { map.setProjection({ type: 'globe' }); } catch { app.globe = false; }

  const world = new World();
  app.world = world;
  // painted deposits are named after the nearest town; set before the save loads so names match the mines
  setNamer((lon, lat) => { const h = world.net?.nearestPlace(lon, lat); return h && h.d < 400 ? h.place.name : null; });
  world.tileTemplate = map.getSource('openmaptiles')?.tiles?.[0] || null;
  const restored = loadGame(world);
  app.render = new Renderer(map, world);
  app.render.init();
  app.render.setSatellite(app.satellite);
  app.render.setPure(app.pure);
  document.querySelector('#layers [data-ovl="pure"]')?.classList.toggle('on', app.pure && app.satellite);
  app.ui = new UI(app);
  app.tools = new Tools(app);
  app.coastKm = (lon, lat) => coastDist(lon, lat).d;
  world.onNews = item => app.ui.toast(item.text, item.kind);

  if (restored) {
    for (const c of world.cities) {
      app.render.view(c);
      c.prepare(world, true).then(() => { applyPending(c, world) || c.seed(world); app.render.drawRoads(); app.render.tick(performance.now(), true); app.ui.refresh(true); })
        .catch(err => { console.error(err); app.ui.toast(`Couldn't load the land around ${c.name}. Try reloading.`, 'bad'); });
    }
    app.city = world.cities[0] || null;
    app.ui.cityList();
    app.render.drawRoads();
    if (app.city) map.jumpTo({ center: [app.city.lon, app.city.lat], zoom: 10 });
  }
  intro(restored);
  app.ui.showHome();
  wireKeys();
  requestAnimationFrame(frame);
  setInterval(() => app.world.cities.length && saveGame(app.world), 20000);
  window.addEventListener('beforeunload', () => app.world.cities.length && saveGame(app.world));
}

let last = performance.now(), acc = 0, nextHud = 0, nextPanel = 0, lastYear = 0;
function frame(now) {
  const dt = Math.min(0.25, (now - last) / 1000); last = now;
  const w = app.world;
  acc += dt * SPEEDS[app.speed];
  let steps = 0;
  const t0 = performance.now();
  while (acc >= 1 && steps < 8 && performance.now() - t0 < 30) { w.stepMonth(); acc -= 1; steps++; }
  if (acc > 3) acc = 0;
  if (w.year !== lastYear) { lastYear = w.year; if (w.cities.length) saveGame(w); }
  app.render.tick(now);
  if (now > nextHud) { app.ui.hud(); nextHud = now + 200; }
  if (now > nextPanel) { app.ui.refresh(); nextPanel = now + 1000; }
  requestAnimationFrame(frame);
}

app.setSpeed = s => { if (s) app.lastSpeed = s; app.speed = s; app.ui.hud(); };

app.selectCity = (c, fly) => {
  app.city = c;
  app.ui.cityList();
  app.tools.set('inspect');
  app.ui.showCity();
  if (fly) app.map.flyTo({ center: [c.lon, c.lat], zoom: Math.max(app.map.getZoom(), 11.5), duration: 1500 });
};

app.surveyAt = (lon, lat) => {
  app.tools.set('inspect');
  app.render.preview([ptFeat(lon, lat, { c: '#e8892b', r: 7 })]);
  app.ui.showSite(lon, lat);
};

app.createCity = async (name, lon, lat, place) => {
  const w = app.world;
  const c = place ? w.adoptPlace(place, name) : w.foundCity(name, lon, lat);
  app.city = c;
  app.ui.cityList();
  app.render.view(c);
  app.render.preview([]);
  app.ui.showCity();
  app.map.flyTo({ center: [c.lon, c.lat], zoom: 12.6, duration: 2200 });
  await c.prepare(w);
  w.log(place ? `You now run ${c.name}. Population ${fmtPop(c.pop)}.` : `${c.name} is founded with 500 settlers${w.settings.challenge ? ' and a $2.5B nation-building grant' : ''}.`, 'milestone', c);
  app.render.drawRoads();
  app.render.tick(performance.now(), true);
  app.ui.showCity();
  if (!app.speed) app.setSpeed(1);
  saveGame(w);
};

app.removeCity = c => {
  const w = app.world;
  w.removeCity(c);
  app.render.removeCity(c.id);
  app.city = w.cities[0] || null;
  app.render.redrawAll();
  app.tools.set('inspect');
  app.ui.cityList(); app.ui.showWelcome();   // straight back to surveying, not to another city
  app.ui.toast(`${c.name} is gone. Click anywhere on the map to survey a new site.`);
  saveGame(w);
  if (!w.cities.length) clearSave();
};

app.setPure = on => {
  app.pure = on; try { localStorage.setItem('boomtown_pure', on ? '1' : '0'); } catch { /* private mode */ }
  if (on && !app.satellite) { app.setSatellite(true); document.querySelector('#layers [data-ovl="sat"]')?.classList.add('on'); }
  app.render.setPure(on);
  document.querySelector('#layers [data-ovl="pure"]')?.classList.toggle('on', on);
};
app.setSatellite = on => { app.satellite = on; try { localStorage.setItem('boomtown_view', on ? 'sat' : 'map'); } catch { /* private mode */ } app.render.setSatellite(on); if (!on && app.pure) app.setPure(false); };
app.newGame = () => { clearSave(); location.reload(); };
app.setGlobe = on => { app.globe = on; try { app.map.setProjection({ type: on ? 'globe' : 'mercator' }); } catch { /* old browsers */ } };
app.setTerrain = on => { app.terrain3d = on; app.map.setTerrain(on ? { source: 'dem', exaggeration: 1.4 } : null); if (on && app.map.getPitch() < 30) app.map.easeTo({ pitch: 55 }); };

function wireKeys() {
  const map = app.map, pan = 120;
  window.addEventListener('keydown', e => {
    if (e.target.closest('input, textarea')) return;
    if (app.tools.key(e)) { e.preventDefault(); return; }
    const k = e.key.toLowerCase();
    if (k === ' ') { e.preventDefault(); app.setSpeed(app.speed ? 0 : app.lastSpeed); }
    else if (k >= '1' && k <= '4') app.setSpeed(+k);
    else if (k === 'w') map.panBy([0, -pan]); else if (k === 's') map.panBy([0, pan]);
    else if (k === 'a') map.panBy([-pan, 0]); else if (k === 'd') map.panBy([pan, 0]);
    else if (k === 'n') app.ui.toggleOverlay('night');
    else if (k === 'p') app.ui.toggleOverlay('pure');
    else if (k === 'm') { app.setSatellite(!app.satellite); document.querySelector('#layers [data-ovl="sat"]')?.classList.toggle('on', app.satellite); }
  });
  // right-drag pans while zoning (left-drag is the paintbrush)
  const cv = map.getCanvas();
  let rd = null;
  cv.addEventListener('mousedown', e => { if (e.button === 2 && app.tools.mode === 'zone') { rd = [e.clientX, e.clientY]; map.dragRotate.disable(); } });
  window.addEventListener('mousemove', e => { if (rd) { map.panBy([rd[0] - e.clientX, rd[1] - e.clientY], { duration: 0 }); rd = [e.clientX, e.clientY]; } });
  window.addEventListener('mouseup', e => { if (rd && e.button === 2) { rd = null; map.dragRotate.enable(); } });
}

function intro(restored) {
  const m = document.getElementById('modal');
  const c = app.world.cities[0];
  m.innerHTML = `<div class="card intro">
    <div class="logo">BOOM<span>TOWN</span></div>
    <p class="tag">What if a city grew somewhere else?</p>
    <p>Every city on Earth is where it is for a reason: a harbour, a river, rainfall, a pass through the mountains, gold. Look at the world from orbit and you start to wonder why there, and not here. This is the real planet, with real rainfall, heat, terrain, rivers and coastline, and its real cities with their populations.</p>
    <p><b>Pick any spot on Earth. Found a city. Watch it spread across the satellite map, pulling people from the cities around it. Everything is free: you're the god here, not the accountant.</b></p>
    <div class="btns">${restored && c ? `<button class="primary" id="iGo">Continue: ${esc(c.name)} (${fmtPop(c.pop)}, ${app.world.year})</button>` : `<button class="primary" id="iGo">Start surveying</button>`}</div>
    <p class="small">Click anywhere to survey · Space pauses · 1–4 set the speed · N night view · M satellite/map · P pure satellite</p></div>`;
  m.classList.add('open');
  document.getElementById('iGo').onclick = () => { m.classList.remove('open'); if (restored && c) app.setSpeed(1); };
}

boot().catch(err => {
  console.error(err);
  document.getElementById('modal').innerHTML = `<div class="card"><h2>Couldn't start</h2><p>${esc(err.message || err)}</p><p>The map tiles or data may be blocked on this network. Try reloading.</p></div>`;
  document.getElementById('modal').classList.add('open');
});
