import { VARS, baseline } from './policy.js?v=1';
import { lineChart } from './chart.js?v=1';

const $ = id => document.getElementById(id);
const el = (tag, attrs = {}, ...kids) => { const n = Object.assign(document.createElement(tag), attrs); n.append(...kids.filter(k => k != null)); return n; };
const money = v => v >= 1e6 ? '$' + (v / 1e6).toFixed(2) + 'm' : v >= 1e4 ? '$' + Math.round(v / 1000) + 'k' : '$' + Math.round(v).toLocaleString('en-AU');
const pct = (v, d = 1) => (v * 100).toFixed(d) + '%';
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const dateLabel = m => { const t = 9 + Math.round(m); return MONTHS[((t % 12) + 12) % 12] + ' ' + (2026 + Math.floor(t / 12)); };
const TYPES = ['House', 'Townhouse', 'Unit'];

const worker = new Worker(new URL('./worker.js?v=1', import.meta.url), { type: 'module' });
const dataUrl = new URL('../data/prospect.json?v=1', import.meta.url).href;
let data, state, startValues, map, mapReady = false, playing = false, busy = false, selected = null, lastCompare = null;

// ---------- storage (branches) ----------
const db = new Promise((res, rej) => {
  const r = indexedDB.open('firsthome', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('branches', { keyPath: 'name' });
  r.onsuccess = () => res(r.result);
  r.onerror = () => rej(r.error);
});
const tx = async (mode, fn) => { const d = await db; return new Promise((res, rej) => { const q = fn(d.transaction('branches', mode).objectStore('branches')); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); }); };
let branches = [];
async function refreshBranches() {
  branches = (await tx('readonly', s => s.getAll())).sort((a, b) => a.created - b.created);
  const box = $('branches');
  box.textContent = '';
  if (!branches.length) box.append(el('p', { className: 'hint', textContent: 'None yet. "Save branch" keeps the whole market as it is now, so you can come back and try something else.' }));
  for (const b of branches) {
    box.append(el('div', { className: 'row' },
      el('span', { textContent: `${b.name} · ${dateLabel(b.state.month)}`, style: 'flex:1' }),
      el('button', { textContent: 'Load', onclick: () => { stop(); worker.postMessage({ type: 'load', state: b.state }); } }),
      el('button', { textContent: 'Delete', onclick: async () => { if (confirm(`Delete branch "${b.name}"?`)) { await tx('readwrite', s => s.delete(b.name)); refreshBranches(); } } })));
  }
  for (const [id, first] of [['cmpA', 'current'], ['cmpB', 'baseline']]) {
    const sel = $(id), keep = sel.value || first;
    sel.textContent = '';
    sel.append(el('option', { value: 'current', textContent: 'Current settings' }), el('option', { value: 'baseline', textContent: "Today's settings (no changes)" }));
    for (const b of branches) sel.append(el('option', { value: 'b:' + b.name, textContent: 'Settings from branch: ' + b.name }));
    sel.value = [...sel.options].some(o => o.value === keep) ? keep : first;
  }
}

// ---------- controls ----------
const fmtVar = (v, x) => `${v.step < 1 ? Number(x).toFixed(v.step < 0.1 || v.step === 0.25 ? 2 : 1) : x} ${v.unit}`;
const inputs = {};
function buildControls() {
  const groups = {};
  for (const v of VARS) {
    if (!groups[v.group]) {
      const d = el('details', { open: ['Money', 'People'].includes(v.group) }, el('summary', { textContent: v.group }));
      groups[v.group] = d;
      $('vars').append(d);
    }
    const wrap = el('div', { className: 'var' });
    const scope = el('span', { className: 'tag', textContent: v.scope === 'nat' ? 'AUS' : 'SA' });
    const name = el('span', {}, v.label, scope);
    let input, out = el('output');
    if (v.type === 'select') {
      input = el('select');
      for (const [val, text] of v.options) input.append(el('option', { value: val, textContent: text }));
      input.onchange = () => { worker.postMessage({ type: 'env', changes: { [v.key]: input.value } }); };
    } else {
      input = el('input', { type: 'range', min: v.min, max: v.max, step: v.step, value: v.base });
      input.oninput = () => { out.textContent = fmtVar(v, input.value); };
      input.onchange = () => { worker.postMessage({ type: 'env', changes: { [v.key]: +input.value } }); };
    }
    input.setAttribute('aria-label', v.label);
    wrap.append(el('label', {}, name, out), input);
    if (v.note) wrap.append(el('p', { textContent: v.note }));
    groups[v.group].append(wrap);
    inputs[v.key] = { v, input, out, wrap };
  }
}
function syncControls(env) {
  for (const { v, input, out, wrap } of Object.values(inputs)) {
    if (document.activeElement !== input) input.value = env[v.key];
    if (v.type !== 'select') out.textContent = fmtVar(v, env[v.key]);
    wrap.classList.toggle('changed', env[v.key] !== v.base);
  }
}

// ---------- transport ----------
function tick() {
  if (!playing || busy) return;
  busy = true;
  worker.postMessage({ type: 'step', n: +$('speed').value });
}
function stop() { playing = false; $('play').textContent = '▶ Run'; }
$('play').onclick = () => { playing = !playing; $('play').textContent = playing ? '❚❚ Pause' : '▶ Run'; tick(); };
$('step').onclick = () => { stop(); worker.postMessage({ type: 'step', n: 1 }); };
$('reset').onclick = () => { if (confirm('Start again from October 2026 with today\'s settings? Saved branches are kept.')) { stop(); worker.postMessage({ type: 'reset' }); } };
$('defaults').onclick = () => worker.postMessage({ type: 'env', changes: baseline() });
$('branch').onclick = () => {
  stop();
  const name = prompt('Name this branch', `${dateLabel(state.month)} #${branches.length + 1}`);
  if (name) worker.postMessage({ type: 'snapshot', name: name.slice(0, 60) });
};

for (const b of $('tabs').children) b.onclick = () => showTab(b.dataset.tab);
function showTab(name) {
  for (const b of $('tabs').children) b.classList.toggle('on', b.dataset.tab === name);
  for (const t of document.querySelectorAll('.tab')) t.hidden = t.id !== 'tab-' + name;
  if (name === 'graphs' && state) drawGraphs();
  if (name === 'compare' && lastCompare) drawCompare(lastCompare);
}

// ---------- map ----------
const RAMP = ['#2c4a8f', '#2f7fb5', '#34a99a', '#8fc666', '#f2cf4a', '#f08a3c', '#d6453d'];
const DIVERGE = ['#b2392f', '#e07a5f', '#f2c1ad', '#d9d9d9', '#a9cbe8', '#5f9bd4', '#2563a8'];
const STATUS = [['Vacant land', '#6b7280'], ['Owner-occupied', '#2f7fb5'], ['Rented', '#8e6cc0'], ['Empty', '#c9c9c9'], ['Sold in last 6 months', '#34a99a'], ['Social housing', '#b5651d'], ['For sale', '#f2cf4a'], ['New build', '#4fd06a'], ['Forced sale', '#e0332f'], ['Under construction', '#ff8ad0']];
let breaks = {};
const quantiles = arr => { const s = Array.from(arr).filter(v => v > 0).sort((a, b) => a - b); return [1, 2, 3, 4, 5, 6].map(i => s[Math.floor(i / 7 * s.length)]); };
const bin = (v, b) => { let i = 0; while (i < b.length && v > b[i]) i++; return i; };

function initMap() {
  const lons = data.polys.flatMap(p => p.map(q => q[0])), lats = data.polys.flatMap(p => p.map(q => q[1]));
  map = new maplibregl.Map({
    container: 'map', style: 'https://tiles.openfreemap.org/styles/positron',
    bounds: [[Math.min(...lons), Math.min(...lats)], [Math.max(...lons), Math.max(...lats)]], fitBoundsOptions: { padding: 30 },
    attributionControl: { compact: true, customAttribution: 'Addresses G-NAF © Geoscape Australia · Land use © Government of South Australia (CC BY)' },
  });
  map.addControl(new maplibregl.NavigationControl(), 'bottom-right');
  map.once('style.load', () => { // do not wait for every basemap tile before showing the lots
    map.addSource('lots', { type: 'geojson', data: { type: 'FeatureCollection', features: data.polys.map((p, i) => ({ type: 'Feature', id: i, properties: {}, geometry: { type: 'Polygon', coordinates: [[...p, p[0]]] } })) } });
    map.addLayer({ id: 'lots', type: 'fill', source: 'lots', paint: { 'fill-color': ['coalesce', ['feature-state', 'c'], '#999'], 'fill-opacity': 0.85 } });
    map.addLayer({ id: 'lot-lines', type: 'line', source: 'lots', minzoom: 15, paint: { 'line-color': '#ffffff', 'line-width': 0.7 } });
    map.addLayer({ id: 'lot-selected', type: 'line', source: 'lots', paint: { 'line-color': '#000', 'line-width': ['case', ['boolean', ['feature-state', 'sel'], false], 3, 0] } });
    map.on('click', 'lots', e => select(e.features[0].id));
    map.on('mouseenter', 'lots', () => map.getCanvas().style.cursor = 'pointer');
    map.on('mouseleave', 'lots', () => map.getCanvas().style.cursor = '');
    mapReady = true;
    paint();
  });
}
function paint() {
  const metric = $('metric').value, legend = $('maplegend');
  legend.textContent = '';
  if (!state) return;
  const L = state.lots;
  let color, items;
  if (metric === 'status') {
    color = i => STATUS[L.status[i]][1];
    items = STATUS;
  } else if (metric === 'change') {
    const b = [-0.2, -0.1, -0.02, 0.02, 0.15, 0.35];
    color = i => L.value[i] && startValues.value[i] ? DIVERGE[bin(L.value[i] / startValues.value[i] - 1, b)] : '#777';
    items = ['below −20%', '−20 to −10%', '−10 to −2%', 'about flat', '+2 to +15%', '+15 to +35%', 'over +35%'].map((t, k) => [t, DIVERGE[k]]);
  } else {
    // scale is fixed at the starting distribution so the colours move with the market
    const b = breaks[metric];
    color = i => L[metric][i] > 0 ? RAMP[bin(L[metric][i], b)] : '#b9bec6';
    const f = metric === 'rent' ? v => '$' + Math.round(v) : money;
    items = RAMP.map((c, k) => [k === 0 ? '< ' + f(b[0]) : k === 6 ? '> ' + f(b[5]) : f(b[k - 1]) + '–' + f(b[k]), c]);
  }
  for (const [t, c] of items) legend.append(el('span', {}, el('i', { style: `background:${c}` }), t));
  if (!mapReady) return;
  for (let i = 0; i < data.polys.length; i++) map.setFeatureState({ source: 'lots', id: i }, { c: color(i) });
}
$('metric').onchange = paint;

function select(lot, fly = false) {
  if (mapReady && selected != null) map.setFeatureState({ source: 'lots', id: selected }, { sel: false });
  selected = lot;
  if (mapReady) {
    map.setFeatureState({ source: 'lots', id: lot }, { sel: true });
    if (fly) map.flyTo({ center: data.polys[lot][0], zoom: 17.5 });
  }
  showTab('property');
  worker.postMessage({ type: 'inspect', lot });
}

// ---------- property panel ----------
const addressOf = src => `${data.props[src][0]} ${data.streets[data.props[src][1]]}`.trim();
const badge = (kind, text) => el('span', { className: 'badge ' + kind, textContent: text || { obs: 'OBSERVED', est: 'ESTIMATE', sim: 'SIMULATED' }[kind] });
const kv = rows => el('table', {}, ...rows.filter(Boolean).map(([k, v, b]) => el('tr', {}, el('td', { textContent: k }), el('td', {}, v, b ? badge(b) : null))));
function showProperty(info) {
  const box = $('property');
  box.textContent = '';
  if (info.project) box.append(el('div', { className: 'card' }, el('h4', {}, 'Construction site', badge('sim')), `${info.project.n} ${info.project.social ? 'social ' : ''}townhouses due in ${info.project.left} months.`));
  if (!info.dwellings.length) return;
  const many = info.dwellings.length > 1;
  info.dwellings.slice(0, 12).forEach((d, k) => {
    const p = data.props[d.src];
    const card = el('div', { className: 'card' });
    const name = d.isNew ? `New townhouse at ${addressOf(d.src)}` : addressOf(d.src);
    card.append(el('h4', {}, name, badge(d.isNew ? 'sim' : 'obs', d.isNew ? 'SIMULATED' : 'REAL ADDRESS')));
    card.append(kv([
      ['Type', d.vacantLot ? 'Vacant residential lot' : TYPES[d.type], 'est'],
      ['Value today', money(d.value), 'est'],
      ['Land', Math.round(d.land) + ' m²', 'est'],
      ['Floor area', d.floor + ' m²', !d.isNew && p[6] ? 'obs' : 'est'],
      ['Bedrooms', String(d.beds), 'est'],
      d.isNew ? null : ['Park · school', `${p[9][0]} m · ${p[9][1]} m`, 'obs'],
      d.isNew ? null : ['Shops · bus/train', `${p[9][2]} m · ${p[9][3]} m`, 'obs'],
      ['Tenure', d.tenure, 'sim'],
      d.rent ? ['Weekly rent', '$' + d.rent, 'sim'] : null,
      d.list ? [d.list.forced ? 'Forced sale, asking' : 'For sale, asking', `${money(d.list.ask)} (${d.list.months} mo)`, 'sim'] : null,
      d.lastSale ? ['Last sale in this run', `${money(d.lastSale.price)}, ${dateLabel(d.lastSale.month)}`, 'sim'] : ['Last real sale', 'not in free data'],
      d.loan ? [d.loan.inv ? 'Investment loan' : 'Mortgage', `${money(d.loan.bal)} · ${money(d.loan.pay)}/mo`, 'sim'] : null,
    ]));
    if (d.household) {
      const h = d.household;
      card.append(el('h3', {}, 'Fictional occupants'), kv([
        ['Household', `${h.size} ${h.size > 1 ? 'people' : 'person'}, lead aged ${Math.round(h.age)}`],
        ['Gross income', money(h.income) + (h.employed ? '' : ' (out of work)')],
        ['Savings', money(h.cash)],
        h.arrears ? ['Behind on mortgage', h.arrears + ' months'] : null,
      ]));
    }
    if (!many || k === 0) {
      const g = el('div');
      card.append(el('h3', {}, 'Estimated value over this run'), g);
      box.append(card);
      lineChart(g, { series: [{ name: 'Value', color: '#5aa9ff', points: d.series }], xLabel: dateLabel, yFormat: money });
    } else box.append(card);
  });
  if (info.dwellings.length > 12) box.append(el('p', { className: 'hint', textContent: `…and ${info.dwellings.length - 12} more homes on this lot.` }));
}
$('search').onchange = () => {
  const q = $('search').value.trim().toLowerCase();
  if (!q) return;
  let i = data.props.findIndex((p, k) => addressOf(k).toLowerCase() === q);
  if (i < 0) i = data.props.findIndex((p, k) => addressOf(k).toLowerCase().includes(q));
  if (i >= 0) select(data.props[i][2], true);
};

// ---------- suburb stats ----------
function drawStats() {
  const now = state.history.at(-1), first = state.history[0];
  const yearAgo = state.history[Math.max(0, state.history.length - 13)];
  const span = key => state.history.slice(-12).reduce((a, r) => a + r[key], 0);
  const delta = (a, b) => { if (!b || state.month === 0) return el('span', { textContent: '—' }); const d = a / b - 1; return el('span', { className: d > 0.0005 ? 'up' : d < -0.0005 ? 'down' : '', textContent: (d >= 0 ? '+' : '') + pct(d) }); };
  const table = (title, rows) => [el('h3', { textContent: title }), el('table', {},
    el('tr', {}, ...['', 'Now', '12 months', 'Since start'].map(t => el('th', { textContent: t }))),
    ...rows.map(([label, key, f]) => el('tr', {}, el('td', { textContent: label }), el('td', { textContent: f(now[key]) }), el('td', {}, delta(now[key], yearAgo[key])), el('td', {}, delta(now[key], first[key])))))];
  const box = $('stats');
  box.textContent = '';
  box.append(
    ...table('Prices and rents', [['Median house', 'house', money], ['Median townhouse', 'town', money], ['Median unit', 'unit', money], ['Median weekly rent', 'rent', v => '$' + Math.round(v)]]),
    ...table('Affordability', [['Price ÷ household income', 'priceToIncome', v => v.toFixed(1) + '×'], ['Repayments ÷ take-home (80% loan)', 'repayShare', v => pct(v, 0)], ['Years to save a 20% deposit', 'depositYears', v => v.toFixed(1)], ['Residents able to service the median house', 'canService', v => pct(v, 0)], ['Renters paying over 30%', 'rentStress', v => pct(v, 0)]]),
    ...table('Market', [['Dwellings', 'stock', v => v.toLocaleString('en-AU')], ['Home ownership (occupied homes)', 'ownership', v => pct(v)], ['Rental vacancy', 'vacancy', v => pct(v)], ['Gross yield', 'yield', v => pct(v, 2)], ['Mortgages in arrears', 'arrears', v => pct(v, 2)]]),
  );
  box.append(el('h3', { textContent: 'Last 12 months' }), kv(state.month === 0 ? [['Run the clock to see activity', '']] : [
    ['Sales', String(span('sales'))], ['…to first-home buyers', String(span('fhb'))], ['…to investors', String(span('investorBuys'))], ['…to foreign buyers', String(span('foreignBuys'))],
    ['Homes completed', String(span('completions'))], ['Under construction now', String(now.pipeline)], ['Stressed sales', String(span('forced'))], ['Bank repossessions', String(span('defaults'))],
    ['Households that gave up looking', String(span('pricedOut'))], ['Stamp duty collected', money(span('duty'))],
  ]));
  const head = $('headline');
  head.textContent = '';
  for (const [label, value] of [['median house', money(now.house)], ['weekly rent', '$' + Math.round(now.rent)], ['price / income', now.priceToIncome.toFixed(1) + '×']]) head.append(el('div', {}, el('b', { textContent: value }), el('span', { textContent: label })));
}

const qMonth = q => { const [y, n] = q.split('Q').map(Number); return (y - 2026) * 12 + (n - 1) * 3 + 1 - 9; };
const observedSeries = obj => Object.keys(obj).sort().map(q => [qMonth(q), Array.isArray(obj[q]) ? obj[q][1] : obj[q]]);
function drawObserved() {
  const q = data.asOf, prev = (+q.slice(0, 4) - 5) + q.slice(4);
  const rows = Object.entries(data.history).map(([s, h]) => {
    const roll = end => { const keys = Object.keys(h).sort().filter(k => k <= end).slice(-4); let n = 0, w = 0; for (const k of keys) { n += h[k][0]; w += h[k][0] * h[k][1]; } return [n ? w / n : 0, n]; };
    const [now, n] = roll(q), [then] = roll(prev);
    return [s[0] + s.slice(1).toLowerCase(), now, then ? now / then - 1 : 0, n];
  }).sort((a, b) => b[1] - a[1]);
  const metro = Object.keys(data.metroHistory).sort();
  const m4 = end => { const k = metro.filter(x => x <= end).slice(-4); return k.reduce((a, x) => a + data.metroHistory[x], 0) / k.length; };
  rows.push(['Metro Adelaide', m4(q), m4(q) / m4(prev) - 1, null]);
  $('observed').append(el('table', {},
    el('tr', {}, ...['Houses, year to ' + q, 'Median', '5 years', 'Sales'].map(t => el('th', { textContent: t }))),
    ...rows.map(r => el('tr', {}, el('td', { textContent: r[0] }), el('td', { textContent: money(r[1]) }), el('td', { textContent: '+' + pct(r[2], 0) }), el('td', { textContent: r[3] ?? '' })))));
}

// ---------- graphs ----------
function drawGraphs() {
  const H = state.history, marks = [...new Set(state.events.map(e => e.month))];
  const one = (id, key, yFormat, name = 'Prospect') => lineChart($(id), { series: [{ name, color: '#5aa9ff', points: H.map(r => [r.month, r[key]]) }], xLabel: dateLabel, yFormat, marks });
  lineChart($('g-price'), {
    series: [
      { name: 'Prospect observed (sales)', color: '#f2b84a', points: observedSeries(data.history.PROSPECT) },
      { name: 'Metro observed', color: '#8a94a3', points: observedSeries(data.metroHistory) },
      { name: 'Prospect simulated (all houses)', color: '#5aa9ff', points: H.map(r => [r.month, r.house]) },
    ], xLabel: dateLabel, yFormat: money, marks,
  });
  one('g-rent', 'rent', v => '$' + Math.round(v));
  one('g-pti', 'priceToIncome', v => v.toFixed(1) + '×');
  one('g-repay', 'repayShare', v => pct(v, 0));
  lineChart($('g-sales'), { series: [{ name: 'Sales', color: '#5aa9ff', points: H.slice(1).map(r => [r.month, r.sales]) }], xLabel: dateLabel, yFormat: v => String(Math.round(v)), marks });
  one('g-vac', 'vacancy', v => pct(v));
  one('g-arr', 'arrears', v => pct(v, 2));
}

// ---------- comparison ----------
const envFor = value => value === 'current' ? null : value === 'baseline' ? 'baseline' : branches.find(b => 'b:' + b.name === value)?.state.env;
$('runCompare').onclick = () => {
  stop();
  $('runCompare').disabled = true;
  $('cmpProgress').textContent = 'Running…';
  worker.postMessage({ type: 'compare', envA: envFor($('cmpA').value), envB: envFor($('cmpB').value), years: +$('cmpYears').value, reps: 3 });
};
function drawCompare(r) {
  const box = $('cmpResult');
  box.textContent = '';
  const a = r.a.series.at(-1), b = r.b.series.at(-1);
  const rows = [
    ['Median house', a.house, b.house, money], ['Median unit', a.unit, b.unit, money], ['Weekly rent', a.rent, b.rent, v => '$' + Math.round(v)],
    ['Price ÷ income', a.priceToIncome, b.priceToIncome, v => v.toFixed(1) + '×'], ['Repayment share', a.repayShare, b.repayShare, v => pct(v, 0)],
    ['Can service median house', a.canService, b.canService, v => pct(v, 0)], ['Rent stress', a.rentStress, b.rentStress, v => pct(v, 0)],
    ['Home ownership', a.ownership, b.ownership, v => pct(v)], ['Arrears', a.arrears, b.arrears, v => pct(v, 2)],
    ['Sales (total)', r.a.totals.sales, r.b.totals.sales, v => String(Math.round(v))], ['Homes built', r.a.totals.completions, r.b.totals.completions, v => String(Math.round(v))],
    ['Stressed sales', r.a.totals.forced, r.b.totals.forced, v => String(Math.round(v))], ['Stamp duty', r.a.totals.duty, r.b.totals.duty, money],
  ];
  box.append(el('p', { className: 'hint', textContent: `After ${r.years} years, averaged over ${r.reps} runs. Gaps of a few per cent are within the noise of a single suburb.` }),
    el('table', {}, el('tr', {}, ...['', 'A', 'B'].map(t => el('th', { textContent: t }))), ...rows.map(([n, x, y, f]) => el('tr', {}, el('td', { textContent: n }), el('td', { textContent: f(x) }), el('td', { textContent: f(y) })))));
  for (const [title, key, f] of [['Median house', 'house', money], ['Weekly rent', 'rent', v => '$' + Math.round(v)], ['Price ÷ income', 'priceToIncome', v => v.toFixed(1) + '×']]) {
    const g = el('div');
    box.append(el('h3', { textContent: title }), g);
    lineChart(g, { series: [{ name: 'A', color: '#5aa9ff', points: r.a.series.map(s => [s.month, s[key]]) }, { name: 'B', color: '#f2b84a', points: r.b.series.map(s => [s.month, s[key]]) }], xLabel: dateLabel, yFormat: f });
  }
}

// ---------- about ----------
async function drawAbout() {
  const box = $('tab-about');
  const h = t => el('h3', { textContent: t }), p = t => el('p', { textContent: t }), list = items => el('ul', { style: 'padding-left:18px' }, ...items.map(t => el('li', { textContent: t })));
  box.append(
    h('What is real'),
    list([
      `${data.props.length.toLocaleString('en-AU')} residential addresses and their coordinates (G-NAF).`,
      'Land-use blocks (SA Land Use Generalised 2025); building outlines, parks, schools, shops and stops (OpenStreetMap).',
      'Quarterly house sale medians 2014–2026 and rents (data.sa.gov.au).',
      'Household income and tenure mix (ABS Census 2021, Prospect SA2).',
    ]),
    h('What is estimated'),
    list([
      'Lot boundaries: South Australia publishes no free lot-by-lot map, so each block is split around its address points.',
      'Every property value: a model of land, floor area and surroundings, scaled so the median house matches observed sales. There are no free individual sale records.',
      'Townhouse and unit values: assumed at 62% and 40% of the house median.',
      'Dwelling type, bedrooms, and most floor areas.',
    ]),
    h('What is simulated'),
    p('Every household, investor, loan, listing, sale and rent after October 2026. Households are fictional and have no connection to the people living at an address.'),
    h('How prices form'),
    list([
      'Buyers bid what the home is worth to them, capped by what a bank will lend after duty and costs. Sellers cut their asking price until someone bids.',
      '"Worth" blends recent comparable sales with rent divided by a yield that rises with interest rates.',
      'Rents form the same way between renters and landlords.',
      'Developers buy large house blocks when townhouses would pay; banks force sales after three missed months and tighten when arrears rise.',
      'People outside the suburb arrive as buyers and renters; population and migration set how many.',
    ]),
    h('Limits'),
    list([
      'One suburb, so the rest of Adelaide is a source of buyers rather than a market of its own.',
      'Behaviour is tuned to give plausible turnover and direction of effects. It has not been back-tested against past years.',
      'Scenario results show direction and rough size. They are not a forecast or financial advice.',
    ]),
  );
  try {
    const v = await (await fetch(new URL('../data/validation.json?v=1', import.meta.url))).json();
    box.append(h(`Shock tests: ${v.pass} of ${v.total} moved the expected way`), el('p', { className: 'hint', textContent: `Difference from the unchanged run after ${v.years} years, ${v.seeds} runs each.` }),
      el('table', {}, el('tr', {}, ...['Change', 'House', 'Rent', 'Sales'].map(t => el('th', { textContent: t }))),
        ...v.rows.map(r => el('tr', {}, el('td', { textContent: r.name }), ...[r.house, r.rent, r.sales].map(x => el('td', { textContent: (x >= 0 ? '+' : '') + pct(x) }))))));
  } catch { /* validation file is optional */ }
}

// ---------- worker messages ----------
worker.onmessage = ({ data: m }) => {
  if (m.type === 'state') {
    state = m;
    if (m.ready || m.reset) {
      if (m.ready) {
        $('loading').remove();
        for (const id of ['play', 'step', 'reset', 'branch', 'runCompare']) $(id).disabled = false;
      }
      // the colour scale and "change" view are anchored to month 0
      if (m.ready || !startValues || m.month === 0) {
        startValues = m.lots;
        breaks = { value: quantiles(m.lots.value), perM2: quantiles(m.lots.perM2), rent: quantiles(m.lots.rent) };
      }
      lastCompare = null;
      $('cmpResult').textContent = '';
    }
    $('date').textContent = dateLabel(m.month);
    syncControls(m.env);
    drawStats();
    paint();
    if (!$('tab-graphs').hidden) drawGraphs();
    if (selected != null && !$('tab-property').hidden) worker.postMessage({ type: 'inspect', lot: selected });
    if (m.stepped) { busy = false; if (playing) setTimeout(tick, 250); }
  } else if (m.type === 'inspect') {
    if (m.lot === selected) showProperty(m);
  } else if (m.type === 'snapshot') {
    tx('readwrite', s => s.put({ name: m.name, created: Date.now(), state: m.state })).then(refreshBranches).then(() => showTab('compare'));
  } else if (m.type === 'progress') {
    $('cmpProgress').textContent = `Run ${m.done} of ${m.total}…`;
  } else if (m.type === 'compare') {
    lastCompare = m;
    $('cmpProgress').textContent = '';
    $('runCompare').disabled = false;
    drawCompare(m);
  } else if (m.type === 'error') {
    stop(); busy = false;
    alert(m.message);
  }
};
worker.onerror = e => { const l = $('loading'); if (l) l.textContent = 'The simulation failed to start: ' + (e.message || 'unknown error'); };

(async () => {
  buildControls();
  data = await (await fetch(dataUrl)).json();
  $('addresses').append(...data.props.map((p, i) => el('option', { value: addressOf(i) })));
  drawObserved();
  drawAbout();
  initMap();
  refreshBranches();
  worker.postMessage({ type: 'init', url: dataUrl });
})();
