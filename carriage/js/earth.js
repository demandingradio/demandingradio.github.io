// Carriage: looking closely at a globe or a map. Look at one and press E: you lean in, and it's the real Earth, all
// the way down (earth-draw.js draws it, earth-load.js opens it). Drag to turn it, the wheel to go closer, click to ask
// what something is. Red pencil crosses are where the people you've met come from (HOMES).
import { WHO } from './cast-day.js';
import { openEarth, paint, lens, whatIsAt, mercator, unmercator } from './earth-draw.js';
import { esc } from './use-ui.js';
import { tryAgain } from './try-again.js';
import { clamp, wrap } from './util.js';

const RAD = Math.PI / 180, CLOSEST = 24000;      // CLOSEST: the Earth's radius in pixels, when you're as near as you can get
// where they're from: longitude, latitude, the place, and what they'd let you know about it
const HOMES = {
  odile: [6.02, 47.24, 'Besançon', 'Odile has a garden here. It was her husband\'s, and she has promised it she will learn.'],
  mina: [22.27, 60.45, 'Turku', 'Mina went to sea from here. Her mother ran a village post office.'],
  bridie: [-8.986, 52.843, 'Ennis', 'Bridie\'s town. Her four children are scattered. They ring at Christmas.'],
  halina: [18.65, 54.35, 'Gdańsk', 'Halina drew ships here, until the yard gave up its drawing office.'],
  ruth: [-4.76, 55.95, 'Greenock', 'Ruth was apprenticed in an engine works here at sixteen. The only girl.'],
  sunniva: [18.96, 69.65, 'Tromsø', 'Sunniva\'s home. No sun at all here from late November to the middle of January.'],
  wen: [113.26, 23.13, 'Guangzhou', 'Wen\'s grandmother sold steamed buns here, from a window.'],
  tamsin: [-0.069, 51.474, 'Peckham', 'Tamsin\'s gran lives here. She thinks trains are romantic.'],
  anselm: [11.62, 52.13, 'Magdeburg', 'Anselm worked the night trains here, over a border that isn\'t on this map any more.'],
  hartwell: [-2.75, 52.6, 'Shropshire', 'Hartwell went into service in this county at fourteen, as hall boy.'],
  gaspard: [5.57, 50.63, 'Liège', 'Gaspard\'s father was a butcher here.'],
  ferenc: [19.04, 47.5, 'Budapest', 'Ferenc trained at the Gellért, by the river. He\'ll tell you who sat where.'],
  desmond: [-76.79, 17.97, 'Kingston', 'Desmond was born here. He was in Birmingham by the time he was nine.'],
  tomas: [-60.64, -32.95, 'Rosario', 'Tomás played on the wing here. One season in the first division.'],
  emil: [16.61, 49.195, 'Brno', 'Emil\'s university is here. He has only met it by post.'],
  teo: [-8.61, 41.15, 'Porto', 'Teo\'s father drives a tram here.'],
  estelle: [-1.537, 53.992, 'Harrogate', 'Estelle and Conrad\'s home.'],
  conrad: [-1.537, 53.992, 'Harrogate', 'Conrad will tell you it\'s Shropshire.'],
  pym: [-0.727, 52.398, 'Kettering', 'Mr Pym is from here. He changes the subject.'],
  greta: [11.97, 57.71, 'Gothenburg', 'Greta\'s father was a pilot in this harbour.'],
  felix: [15.44, 47.07, 'Graz', 'Felix studied the piano here.'],
  miriam: [-1.549, 53.801, 'Leeds', 'Miriam was a doctor here for thirty-six years. The same practice.'],
  finch: [-0.101, 51.373, 'Croydon', 'Finch has a flat here. His boy has it too, alternate weekends.'],
  rosalba: [15.09, 37.5, 'Catania', 'Rosalba cooked for four hundred children a day here.'],
  nico: [15.09, 37.5, 'Catania', 'Nico could draw you the kitchen from memory.'],
  munro: [-4.224, 57.478, 'Inverness', 'Professor Munro\'s town. The top of the map, he\'d say, where the railway runs out of ideas.'],
  lev: [30.73, 46.48, 'Odessa', 'Lev was champion of this city at seventeen.'],
  tad: [19.94, 50.06, 'Kraków', 'Tad learned to cut metal here, and to play chess.'],
  kenji: [141.354, 43.062, 'Sapporo', 'Kenji\'s home. Snow to the window sills in January.'],
  benedict: [-1.624, 6.688, 'Kumasi', 'Benedict was born here.'],
  lavinia: [-2.36, 51.38, 'Bath', 'Lavinia says she\'s from here.'],
  edith: [-2.718, 52.368, 'Ludlow', 'Edith ran a school in this town.'],
  maud: [-2.718, 52.368, 'Ludlow', 'Maud played the organ here, every Sunday.'],
  cordelia: [-2.078, 51.899, 'Cheltenham', 'Cordelia knows everybody in it, and what they paid.'],
  milo: [13.768, 45.65, 'Trieste', 'Milo was born here. Then it was piers, all the way round England.'],
  bert: [-2.441, 53.099, 'Crewe', 'Bert drove out of here for a living.'],
  achille: [4.835, 45.764, 'Lyon', 'Achille\'s city. He\'ll tell you where not to eat.'],
  valentina: [10.328, 44.801, 'Parma', 'Valentina Corelli\'s town. The gallery at its opera house is the hardest in the world.'],
  aubrey: [-4.02, 50.6, 'Carrow', 'Aubrey\'s house. Forty-one rooms, eleven buckets, one good staircase.'],
  jocelyn: [-0.138, 51.507, 'Duke Street', 'Thripp\'s, the auctioneers, since 1838. Jocelyn lives over the shop.'],
  reggie: [77.173, 31.105, 'Simla', 'Reggie was born here, over the kitchens of his father\'s hotel.'],
  ignace: [2.917, 51.225, 'Ostend', 'Ignace is from here. In 1938 he left it on a train, he says.'],
  yusuf: [27.137, 38.419, 'Izmir', 'Yusuf\'s shop is in the bazaar here. It was his great-grandfather\'s.'],
  pemba: [86.714, 27.805, 'Namche', 'Pemba\'s home, 3,440 metres up. He calls this the bottom.'],
  thea: [-8.472, 51.898, 'Cork', 'Thea\'s city, and Eoin\'s.'],
  seun: [3.897, 7.378, 'Ibadan', 'Seun was born here. He says you can hear it from the road.'],
  sabine: [9.993, 53.551, 'Hamburg', 'Sabine works here, at a desk that faces a wall. She chose the wall.'],
  priya: [77.595, 12.972, 'Bangalore', 'Priya comes from here. Her mother still does, and rings to say so.'],
  amara: [-17.444, 14.693, 'Dakar', 'Amara\'s father is a tailor here. It is his tape measure she wears.'],
  gordon: [-2.158, 53.41, 'Stockport', 'Gordon\'s mother lives here. He used to ring her on Tuesdays.'],
  aurelio: [-9.139, 38.722, 'Lisbon', 'Aurelio is from here. He would not say so if you asked.'],
  daniel: [-5.353, 36.141, 'Gibraltar', 'Daniel grew up here, under the Rock.'],
  callum: [-3.437, 56.395, 'Perth', 'Callum\'s family owns a good deal of it, and he can tell you which deal.'],
  yasmin: [35.501, 33.893, 'Beirut', 'Yasmin left here at eleven. She can still draw the street.'],
  ana: [-75.564, 6.244, 'Medellín', 'Ana is from here. It is a long way to have come in slippers.'],
  eamon: [-8.476, 54.271, 'Sligo', 'Eamon\'s town. He says the rain there has better sentences.'],
  trixie: [10.204, 56.163, 'Aarhus', 'Trixie is from here. So is Mads.'],
  otto: [6.641, 49.75, 'Trier', 'Otto\'s cellars are here, three generations down.'],
  jules: [-1.554, 47.218, 'Nantes', 'Jules lived here, until this train.'],
  imogen: [-5.481, 50.213, 'St Ives', 'Imogen paints here. She likes the sky over it and is rude about the rest.'],
  chidi: [7.508, 6.459, 'Enugu', 'Chidi first ran here, to school, because he was late.'],
  margaret: [114.169, 22.319, 'Hong Kong', 'Margaret has a flat here. She has not decorated it.'],
  enid: [-0.735, 51.995, 'Bletchley', 'Enid did some mathematics here in the war. She doesn\'t say what for.'],
};
const css = `
#earthView { position: fixed; inset: 0; z-index: 13; display: none; background: radial-gradient(ellipse at center, rgba(16,11,7,.72), rgba(5,4,3,.94)); opacity: 0; transition: opacity .28s; }
#earthView.on { opacity: 1; } #earthView canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
#earthPlate { position: absolute; left: 50%; top: 26px; transform: translateX(-50%); padding: 7px 24px 8px; text-align: center; color: #2a1c0c; background: linear-gradient(#dcb870, #b48a42 55%, #c79d54); border: 1px solid #7a5a24; border-radius: 3px; box-shadow: 0 3px 14px rgba(0,0,0,.45), inset 0 1px 0 rgba(255,240,200,.6); font-size: 16px; letter-spacing: .06em; white-space: nowrap; text-shadow: 0 1px 0 rgba(255,236,190,.55); }
#earthPlate small { display: block; font-size: 11.5px; letter-spacing: .08em; opacity: .8; }
#earthSlip { position: absolute; max-width: 290px; padding: 13px 18px 14px; color: #2a1d10; background: linear-gradient(#f7f0de, #ece1c6); border: 1px solid #9a7a48; box-shadow: 0 8px 28px rgba(0,0,0,.45); display: none; line-height: 1.45; }
#earthSlip h4 { margin: 0; font-weight: normal; font-size: 20px; letter-spacing: .03em; } #earthSlip i { color: #6a5434; font-size: 13px; } #earthSlip p { margin: 6px 0 0; font-size: 14px; } #earthSlip p.red { color: #96301f; font-style: italic; font-size: 15px; }
#earthHelp { position: absolute; left: 50%; bottom: 34px; transform: translateX(-50%); padding: 3px 16px; border-radius: 14px; background: rgba(20,14,9,.66); color: #d8caa8; font-size: 13px; line-height: 2; white-space: nowrap; text-align: center; }
#earthHelp b { font: 600 11px/1.6 ui-monospace, Consolas, monospace; border: 1px solid rgba(243,234,216,.45); border-radius: 4px; padding: 0 5px; color: #f3ead8; } #earthHelp em { color: #e89a80; }
#earthHand { position: absolute; width: 22px; height: 22px; margin: -11px 0 0 -11px; border-radius: 50%; border: 1.6px solid rgba(40,26,14,.9); box-shadow: 0 0 0 1px rgba(255,246,220,.75), inset 0 0 0 1px rgba(255,246,220,.5); }
#earthHand::after { content: ''; position: absolute; left: 50%; top: 50%; width: 3px; height: 3px; margin: -1.5px; border-radius: 50%; background: #2a1a0c; } #earthHand.held { transform: scale(.72); }
`;

// A: { train, P: where you are and which way you're looking (main.js), met(id): have you spoken to them?,
// fx: the sounds of things, say: the message at the top }
export function makeEarth(A) {
  let E = null, asked = null, root = null, cv, g, plate, slip, help, hand, grain;
  let on = false, item = null, V = null, want = 0, held = null, moved = 0, dirty = true, quietT = 0, spin = [0, 0], hover = 0,
    P = null, slipAt = null, hideT = 0, slow = 0;
  const cur = { x: 0, y: 0 }, down = new Set(), last = { map: { lon: 12 * RAD, lat: mercator(24 * RAD), R: 0 } };

  const again = tryAgain();
  // it's a second's work to open (in a worker), and tens of megabytes to keep: only for somebody who's looking at one
  function load() {
    if (asked) return; asked = true;
    const w = new Worker(new URL('./earth-load.js', import.meta.url), { type: 'module' });
    const fail = (m) => {
      console.warn('the Earth:', m); asked = null; again.failed(); w.terminate(); if (on) { close(); A.say('The map won\'t open.', 'Try it again in a moment.'); }
    };
    w.onmessage = ({ data }) => { if (data.error) return fail(data.error); E = openEarth(data); dirty = true; w.terminate(); };
    w.onerror = (e) => fail(e.message); w.postMessage(0);
  }
  function build() {
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    root = document.createElement('div'); root.id = 'earthView';
    root.innerHTML = '<canvas></canvas><div id="earthPlate"></div><div id="earthSlip"></div><div id="earthHelp"></div><div id="earthHand"></div>';
    document.body.appendChild(root);
    cv = root.querySelector('canvas'); g = cv.getContext('2d');
    [plate, slip, help, hand] = ['Plate', 'Slip', 'Help', 'Hand'].map((n) => root.querySelector('#earth' + n));
    // old paper's grain, laid over everything
    grain = document.createElement('canvas'); grain.width = grain.height = 256; const q = grain.getContext('2d');
    q.fillStyle = '#fff'; q.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2600; i++) {
      q.fillStyle = `rgba(120,86,40,${Math.random() * 0.07})`;
      q.fillRect(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 4, 1 + Math.random() * 2);
    }
    addEventListener('mousedown', (e) => {
      if (!on || !document.pointerLockElement || e.button) return; held = [cur.x, cur.y]; moved = 0; spin = [0, 0]; hand.classList.add('held');
    });
    addEventListener('mouseup', (e) => { if (!held || e.button) return; held = null; hand.classList.remove('held'); if (on && moved < 6) ask(); });
    addEventListener('wheel', (e) => { if (!on) return; spin = [0, 0]; zoom(Math.exp(-e.deltaY * (e.deltaMode === 1 ? 33 : 1) * 0.0016)); }, { passive: true });
    addEventListener('keyup', (e) => down.delete(e.code)); addEventListener('blur', () => { down.clear(); held = null; });
    addEventListener('resize', () => { dirty = true; });
  }
  const big = () => Math.min(2, window.devicePixelRatio || 1),
    least = () => (V.kind === 'globe' ? Math.min(innerWidth, innerHeight) * 0.41 : innerHeight / 5.1);
  const zoom = (k) => { want = clamp(want * k, least(), CLOSEST); };
  // the people you've met, one mark to a town
  function marks() {
    const m = new Map(); let n = 0;
    for (const id of Object.keys(HOMES)) {
      if (!A.met(id)) continue;
      n++;
      const [lon, lat, place, note] = HOMES[id], k = place, q = m.get(k) || { lon, lat, place, who: [], notes: [] };
      q.who.push(WHO[id].name); q.notes.push(note); m.set(k, q);
    }
    const list = [...m.values()]; for (const q of list) q.names = q.who.join(' & '); list.met = n; return list;
  }
  let people = [];

  // it: { type: 'globe' | 'map', ball: the globe's own ball in the room, so it keeps the way you leave it }
  function open(it) {
    if (!root) build(); load();
    item = it; on = true; hideT = 0; root.style.display = 'block'; void root.offsetWidth; root.classList.add('on');
    if (it.type === 'globe') V = { kind: 'globe', lon: it.ball ? -it.ball.rotation.y : 0, lat: 12 * RAD, R: 0 }; else V = { kind: 'map', ...last.map };
    want = Math.max(least(), V.R); V.R = want * (it.type === 'globe' ? 0.8 : 0.94); cur.x = innerWidth / 2;
    cur.y = innerHeight / 2; held = null; spin = [0, 0]; down.clear(); slip.style.display = 'none'; slipAt = null;
    people = marks(); dirty = true; quietT = 0; plate.innerHTML = 'one moment<small>finding your glasses</small>';
    help.innerHTML = `<b>drag</b> ${it.type === 'globe' ? 'turn it'
      : 'move it'} &nbsp; <b>wheel</b> closer &nbsp; <b>click</b> what's this? &nbsp; <b>E</b> step back<br>` + (people.met
      ? `<em>red crosses</em>: where the people you've met are from (${people.met} of ${Object.keys(HOMES).length})`
      : 'get to know somebody aboard, and see where they\'re from');
    A.fx.play('paper');
  }
  function close() {
    if (!on) return; on = false; root.classList.remove('on'); hideT = 0.35; held = null; down.clear();
    if (item.type !== 'globe') last.map = { lon: V.lon, lat: V.lat, R: V.R }; A.fx.play('paper');
  }

  function key(e) {
    e.preventDefault(); const c = e.code;
    if (c === 'KeyE' || c === 'KeyQ' || c === 'Tab' || c === 'Backspace' || c === 'Space') { if (!e.repeat) close(); }
    else if (c === 'Enter') { if (!e.repeat) ask(); } else down.add(c);
    return true;
  }
  function mouse(e) {
    // (30: about how many of these come in half a second, for the push it keeps)
    if (held) {
      moved += Math.abs(e.movementX) + Math.abs(e.movementY); drag(e.movementX, e.movementY);
      spin = [spin[0] * 0.5 + e.movementX * 30, spin[1] * 0.5 + e.movementY * 30];
    }
    cur.x = clamp(cur.x + e.movementX, 0, innerWidth); cur.y = clamp(cur.y + e.movementY, 0, innerHeight); hover = 0.06;
    return true;
  }
  function settle() {
    V.lon = wrap(V.lon);
    const m = V.kind === 'globe' ? 88 * RAD : Math.max(0, mercator(85 * RAD) - innerHeight / 2 / V.R); V.lat = clamp(V.lat, -m, m); dirty = true;
  }
  function drag(dx, dy) { V.lon -= dx / V.R / (V.kind === 'globe' ? Math.max(0.25, Math.cos(V.lat)) : 1); V.lat += dy / V.R; settle(); }

  // ---------- what's under your finger ----------
  const deg = (v, p, m) => {
    const a = Math.abs(v) / RAD, d = Math.floor(a), q = Math.floor((a - d) * 60); return `${d}°${String(q).padStart(2, '0')}′ ${v >= 0 ? p : m}`;
  };
  const many = (n) => (n >= 1e9 ? (n / 1e9).toFixed(2) + ' billion'
    : n >= 1e6 ? (n / 1e6).toFixed(n < 1e7 ? 1 : 0) + ' million'
      : n >= 1e3 ? (Math.round(n / (n < 1e4 ? 100 : 1000)) * (n < 1e4 ? 100 : 1000)).toLocaleString('en') : String(n));
  const round3 = (n) => { const k = 10 ** Math.max(0, Math.floor(Math.log10(Math.max(1, n))) - 2); return (Math.round(n / k) * k).toLocaleString('en'); };
  const here = () => lens(V, innerWidth, innerHeight).under(cur.x, cur.y);
  function name() {
    const p = here(); if (!E) return; if (!p) { plate.innerHTML = 'the library<small>car 13</small>'; return; }
    const w = whatIsAt(E, p[0], p[1]),
      t = w.lake ? w.lake.n : w.country ? (w.state && V.R > 900 ? `${w.state.n}, ${w.country.n}` : w.country.n) : w.sea ? w.sea.n : 'the open sea';
    plate.innerHTML = `${esc(t)}<small>${deg(p[1], 'N', 'S')} &nbsp; ${deg(p[0], 'E', 'W')}</small>`;
  }
  function near(list, at, reach) {
    let b = null, bd = reach;
    for (const q of list) { const s = at(q); if (!s || s[2] < 0) continue; const d = Math.hypot(s[0] - cur.x, s[1] - cur.y); if (d < bd) { bd = d; b = q; } }
    return b;
  }
  function ask() {
    if (!E || !P) return; const L = lens(V, innerWidth, innerHeight), p = here(); slip.style.display = 'none'; slipAt = null; if (!p) return;
    const at = (lo, la) => {
      let b = null;
      for (const t of L.turns) {
        const s = L.at(lo * RAD, la * RAD, t); if (!b || Math.hypot(s[0] - cur.x, s[1] - cur.y) < Math.hypot(b[0] - cur.x, b[1] - cur.y)) b = s;
      }
      return b;
    };
    const who = near(people, (q) => at(q.lon, q.lat), 13), shown = E.H.places.filter((q) => q[5] <= L.z + 0.2),
      town = near(shown, (q) => at(q[1], q[2]), who ? 22 : 12),
      peak = !who && !town && near(E.H.peaks.filter((q) => q[4] <= L.z + 0.2), (q) => at(q[1], q[2]), 12),
      w = whatIsAt(E, p[0], p[1]);
    let h = '', spot = p;
    const townLines = (t) => {
      const c = t[4] === 2 ? 'the capital of ' + t[7] : [t[6] !== t[0] && t[6], t[7]].filter(Boolean).join(', ');
      return `<i>${esc(c)}</i>${t[3] > 999 ? `<p>About ${many(t[3])} people live in it and around it.</p>` : ''}`;
    };
    if (who) {
      const same = town && town[0] === who.place;
      h = `<h4>${esc(who.place)}</h4>${same ? townLines(town) : ''}${who.notes.map((n) => `<p class="red">${esc(n)}</p>`).join('')}`;
      spot = [who.lon * RAD, who.lat * RAD];
    }
    else if (town) { h = `<h4>${esc(town[0])}</h4>${townLines(town)}`; spot = [town[1] * RAD, town[2] * RAD]; }
    else if (peak) {
      h = `<h4>${esc(peak[0])}</h4><i>a mountain${w.country ? ' in ' + esc(w.country.n) : ''}</i><p>${peak[3].toLocaleString('en')} metres above the sea.</p>`;
      spot = [peak[1] * RAD, peak[2] * RAD];
    }
    else if (Math.hypot(p[0], p[1]) * V.R < 45 && L.z > 6) {
      h = '<h4>Null Island</h4><i>nought degrees north, nought degrees east</i><p>There is no island. There\'s a weather buoy, and about five kilometres of water under it.</p>';
      spot = [0, 0];
    }
    else if (w.lake) h = `<h4>${esc(w.lake.n)}</h4><i>${w.lake.d ? 'a reservoir' : 'a lake'}${w.country && w.lake.rings[0].cap[3] < 0.009
      ? ' in ' + esc(w.country.n) : ''}</i>`;
    else if (w.country) {
      const c = w.country;
      h = `<h4>${esc(c.n)}</h4>${c.f ? `<i>${esc(c.f)}</i>`
        : c.v ? `<i>${esc(c.v)}</i>`
          : ''}<p>${[c.cap.length ? `Capital: ${esc(c.cap.join(' and '))}.` : '', c.p > 0 ? `About ${many(c.p)} people.` : '', c.a > 0
            ? `${round3(c.a)} square kilometres.` : ''].filter(Boolean).join('<br>')}</p>${w.state
        ? `<p><i>Here: ${esc(w.state.n)}${w.land ? ', ' + esc(w.land.n) : ''}</i></p>` : w.land ? `<p><i>Here: ${esc(w.land.n)}</i></p>` : ''}`;
    }
    else if (w.sea) h = `<h4>${esc(w.sea.n)}</h4><i>${esc(({ ocean: 'an ocean', sea: 'a sea', gulf: 'a gulf', bay: 'a bay', strait: 'a strait',
      channel: 'a channel', sound: 'a sound', fjord: 'a fjord', river: 'a river mouth', lagoon: 'a lagoon', inlet: 'an inlet', reef: 'a reef' })[w.sea.k]
      || 'salt water')}</i>`;
    if (!h) return; slip.innerHTML = h; slip.style.display = 'block'; slipAt = spot; A.fx.play('tick'); placeSlip();
  }
  function placeSlip() {        // the slip of paper stays by what it's about
    if (!slipAt) return;
    const L = lens(V, innerWidth, innerHeight); let s = null;
    for (const t of L.turns) { const q = L.at(slipAt[0], slipAt[1], t); if (!s || Math.abs(q[0] - innerWidth / 2) < Math.abs(s[0] - innerWidth / 2)) s = q; }
    if (!s || s[2] < 0.05 || s[0] < 0 || s[1] < 0 || s[0] > innerWidth || s[1] > innerHeight) { slip.style.display = 'none'; slipAt = null; return; }
    const w = slip.offsetWidth, h = slip.offsetHeight;
    slip.style.left = (s[0] + 26 + w > innerWidth - 20 ? s[0] - 26 - w : s[0] + 26) + 'px';
    slip.style.top = clamp(s[1] - h / 2, 84, Math.max(84, innerHeight - h - 90)) + 'px';
  }

  // ---------- drawing ----------
  function draw(quick) {
    const b = big(), w = Math.round(innerWidth * b), h = Math.round(innerHeight * b); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    g.clearRect(0, 0, w, h); if (!E) return;
    P = paint(g, E, { ...V, R: V.R * b }, w, h, { quick, big: b, people });
    const R = V.R * b, cx = w / 2, cy = h / 2, whole = V.kind === 'globe' && R < Math.hypot(w, h) / 2 + 40 * b;
    g.save(); if (whole) { g.beginPath(); g.arc(cx, cy, R, 0, 7); g.clip(); }
    g.globalCompositeOperation = 'multiply'; g.fillStyle = g.createPattern(grain, 'repeat'); g.fillRect(0, 0, w, h);
    if (V.kind === 'globe' && R < w * 3) {          // the lamp over your shoulder, and the varnish
      const k = clamp(1.6 - R / w, 0, 1);
      let q = g.createRadialGradient(cx - R * 0.32, cy - R * 0.42, R * 0.1, cx, cy, R * 1.02); q.addColorStop(0, '#fff');
      q.addColorStop(0.5, '#efe2cc'); q.addColorStop(0.85, '#a68d70'); q.addColorStop(1, '#4a3826'); g.globalAlpha = k;
      g.fillStyle = q; g.fillRect(0, 0, w, h);
      g.globalCompositeOperation = 'screen';
      q = g.createRadialGradient(cx - R * 0.42, cy - R * 0.5, 0, cx - R * 0.42, cy - R * 0.5, R * 0.42);
      q.addColorStop(0, 'rgba(255,240,205,0.42)'); q.addColorStop(1, 'rgba(255,240,205,0)'); g.fillStyle = q;
      g.fillRect(0, 0, w, h);
    } else {
      const q = g.createRadialGradient(cx, cy, h * 0.3, cx, cy, Math.hypot(w, h) * 0.56); q.addColorStop(0, '#fff');
      q.addColorStop(1, '#b59c78'); g.fillStyle = q; g.fillRect(0, 0, w, h);
    }
    g.restore();
    if (whole) ring(b, cx, cy, R); if (V.kind === 'map') frame(b, w, h); scale(b, w, h);
  }
  function ring(b, cx, cy, R) {        // the brass meridian it turns in
    const r = R + 15 * b, q = g.createLinearGradient(cx - r, cy - r, cx + r, cy + r); q.addColorStop(0, '#f0d590');
    q.addColorStop(0.3, '#b98f45'); q.addColorStop(0.5, '#e6c67c'); q.addColorStop(0.75, '#8a6428');
    q.addColorStop(1, '#c79d54');
    g.strokeStyle = 'rgba(0,0,0,0.5)'; g.lineWidth = 17 * b; g.beginPath(); g.arc(cx, cy + 2 * b, r, 0, 7); g.stroke();
    g.strokeStyle = q; g.lineWidth = 14 * b; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke();
    g.strokeStyle = 'rgba(60,38,12,0.8)'; g.lineWidth = b; g.beginPath();
    for (let a = 0; a < 360; a += 5) {
      const l = a % 15 ? 4 : 8, c = Math.cos(a * RAD), s = Math.sin(a * RAD);
      g.moveTo(cx + c * (r - 6 * b), cy + s * (r - 6 * b)); g.lineTo(cx + c * (r - (6 - l) * b), cy + s * (r - (6 - l) * b));
    }
    g.stroke();
  }
  const degree = (v, p, m) => {
    let a = Math.round(Math.abs(v) * 60); const s = a === 0 || a === 10800 ? '' : ' ' + (v > 0 ? p : m);
    return a % 60 ? `${Math.floor(a / 60)}°${a % 60}′${s}` : `${a / 60}°${s}`;
  };
  function frame(b, w, h) {            // a map's border, measured off in degrees
    const t = 17 * b, G = P.grid; g.fillStyle = '#e9dcba'; g.fillRect(0, 0, w, t); g.fillRect(0, h - t, w, t);
    g.fillRect(0, 0, t, h); g.fillRect(w - t, 0, t, h);
    g.fillStyle = '#3a2a18'; g.font = `${10 * b}px Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    const bar = 4 * b, X = (d) => w / 2 + (d * RAD - V.lon) * V.R * b, Y = (d) => h / 2 - (mercator(d * RAD) - V.lat) * V.R * b;
    let every = 1; while (every * G * RAD * V.R < 74) every *= 2;       // not a number on every line, if they'd crowd
    const c0 = V.lon / RAD, half = w / 2 / (V.R * b) / RAD;
    for (let k = Math.floor((c0 - half) / G); k * G < c0 + half; k++) {
      const x0 = X(k * G), x1 = X((k + 1) * G);
      if (k & 1) { const a = Math.max(t, x0), e = Math.min(w - t, x1); if (e > a) { g.fillRect(a, t - bar, e - a, bar); g.fillRect(a, h - t, e - a, bar); } }
      if (k % every === 0 && x0 > t + 20 * b && x0 < w - t - 20 * b) {
        const l = ((k * G + 180) % 360 + 360) % 360 - 180, s = degree(l, 'E', 'W'); g.fillText(s, x0, 7 * b); g.fillText(s, x0, h - 6 * b);
      }
    }
    for (let k = Math.ceil(-85 / G); k * G < 85; k++) {
      const y0 = Y(k * G), y1 = Y(Math.min(85, (k + 1) * G));
      if (y1 > h || y0 < 0) continue;
      if (k & 1) { const a = Math.max(t, y1), e = Math.min(h - t, y0); if (e > a) { g.fillRect(t - bar, a, bar, e - a); g.fillRect(w - t, a, bar, e - a); } }
      if (k % every === 0 && y0 > t + 20 * b && y0 < h - t - 20 * b) for (const x of [7 * b, w - 7 * b]) {
        g.save(); g.translate(x, y0); g.rotate(-Math.PI / 2); g.fillText(degree(k * G, 'N', 'S'), 0, 0); g.restore();
      }
    }
    g.strokeStyle = '#3a2a18'; g.lineWidth = b; g.strokeRect(t, t, w - 2 * t, h - 2 * t); g.strokeRect(t - bar, t - bar, w - 2 * (t - bar), h - 2 * (t - bar));
  }
  function scale(b, w, h) {            // how far is far
    const la = V.kind === 'globe' ? 0 : unmercator(V.lat), km = 6371 * Math.cos(la) / V.R; if (V.kind === 'globe' && V.R < least() * 1.5) return;
    let d = 1; for (const q of [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000]) if (q / km < 170) d = q;
    const l = d / km * b, x = w - l - 44 * b, y = h - 44 * b; g.fillStyle = 'rgba(240,229,200,0.82)';
    g.fillRect(x - 12 * b, y - 20 * b, l + 24 * b, 32 * b); g.strokeStyle = '#3a2a18'; g.lineWidth = b;
    g.strokeRect(x, y - 2 * b, l, 5 * b); g.fillStyle = '#3a2a18'; g.fillRect(x, y - 2 * b, l / 4, 5 * b);
    g.fillRect(x + l / 2, y - 2 * b, l / 4, 5 * b);
    g.font = `italic ${11 * b}px Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    g.fillText(d.toLocaleString('en') + ' km', x + l / 2, y - 7 * b);
  }

  // ---------- each frame ----------
  // are you by a globe or a map with your eye on it, or looking straight at one from across the car? (Not just walking by.)
  const all = (A.train.cars || []).flatMap((c) => c.items.filter((i) => i.type === 'globe' || i.type === 'map')); let looked = 0;
  function lookingAtOne(dt) {
    if (!A.P) return A.train.car === 13;
    const { x, z, eye, yaw, pitch } = A.P, c = Math.cos(pitch), fx = -Math.sin(yaw) * c, fy = Math.sin(pitch), fz = -Math.cos(yaw) * c;
    const one = all.some((i) => {
      if (i.car !== A.train.car) return false;
      const dx = i.x - x, dy = i.y - eye, dz = i.z - z, d = Math.hypot(dx, dy, dz), k = (dx * fx + dy * fy + dz * fz) / d;
      return (d < 1.2 && k > 0.6) || (d < 2.4 && k > 0.93) || (d < 5 && k > 0.985);
    });
    looked = one ? looked + dt : 0; return looked > 0.2;
  }
  function update(dt) {
    if (!asked && lookingAtOne(dt) && again.ready()) load();             // have it ready, in case you lean in
    if (!on) {
      if (hideT > 0 && (hideT -= dt) <= 0) { root.style.display = 'none'; cv.width = cv.height = 1; }     // (the paper it's drawn on is as big as the screen)
      return;
    }
    const kx = (down.has('ArrowRight') || down.has('KeyD') ? 1 : 0) - (down.has('ArrowLeft') || down.has('KeyA') ? 1 : 0),
      ky = (down.has('ArrowDown') || down.has('KeyS') ? 1 : 0) - (down.has('ArrowUp') || down.has('KeyW') ? 1 : 0);
    if (kx || ky) drag(-kx * 520 * dt, -ky * 520 * dt);
    if (down.has('Equal') || down.has('NumpadAdd') || down.has('KeyR')) zoom(1 + 2 * dt);
    if (down.has('Minus') || down.has('NumpadSubtract') || down.has('KeyF')) zoom(1 / (1 + 2 * dt));
    if (held) { const k = Math.exp(-dt * 14); spin[0] *= k; spin[1] *= k; }
    else if (Math.hypot(...spin) > 14) {
      drag(spin[0] * dt, spin[1] * dt); const k = Math.exp(-dt * (V.kind === 'globe' ? 2.2 : 4.5)); spin[0] *= k; spin[1] *= k;
    }
    else spin = [0, 0];
    want = clamp(want, least(), CLOSEST);
    if (Math.abs(want / V.R - 1) > 0.002) {               // closer, towards what you're pointing at
      const a = here(), hold = want > least() * 1.02; V.R += (want - V.R) * (1 - Math.exp(-dt * 9)); if (Math.abs(want / V.R - 1) <= 0.002) V.R = want;
      if (a && hold) for (let i = 0; i < 3; i++) {
        const c = here();
        if (c) {
          V.lon += wrap(a[0] - c[0]); V.lat += V.kind === 'globe' ? a[1] - c[1] : mercator(a[1]) - mercator(c[1]);
        }
      }
      settle();
    }
    if (item.ball) item.ball.rotation.y = -V.lon;
    hand.style.left = cur.x + 'px'; hand.style.top = cur.y + 'px';
    if (dirty) {
      quietT = 0.12; dirty = false;
      if (slow <= 0) { const t = performance.now(); draw(true); slow = (performance.now() - t) / 1000 > 0.03 ? 0.03 : 0; } else { slow -= dt; dirty = true; }
      placeSlip(); hover = Math.max(hover, 0.01);
    }
    else if (quietT > 0 && (quietT -= dt) <= 0) draw(false);        // you've stopped: every last name
    if (hover > 0 && (hover -= dt) <= 0) name();
  }
  return { open, close, key, mouse, update, get on() { return on; },
    debug: { get E() { return E; }, get V() { return V; }, set want(r) { want = r; }, cur, ask, settle, load, HOMES } };
}
