// Owns the live simulation so the map and controls stay responsive.
import { createSim, step, clone, valueOf, VERSION } from './engine.js';
import { baseline, monthlyPayment } from './policy.js';

let data = null, S = null, byLot = null, lotCount = 0;

// compact per-lot figures for the map; only what is on screen needs this, so it scales with lots shown
function lots() {
  const value = new Float32Array(lotCount), perM2 = new Float32Array(lotCount), rent = new Float32Array(lotCount), status = new Uint8Array(lotCount);
  const sum = new Array(lotCount);
  for (let i = 0; i < lotCount; i++) sum[i] = { v: 0, n: 0, land: 0, r: 0, rn: 0, st: 0 };
  for (const d of S.d) {
    const a = sum[data.props[d.src][2]];
    if (d.gone) continue;
    const v = valueOf(S, d);
    a.v += v; a.n++; a.land += d.land;
    if (d.tenant >= 0) { a.r += d.rent; a.rn++; }
    // status priority: forced sale > new build > for sale > sold in last 6 months > social > rented > owner
    let st = d.vacantLot ? 0 : d.owner === -2 ? 5 : d.tenant >= 0 ? 2 : d.owner >= 0 && S.hh[d.owner]?.home === d.id ? 1 : 3;
    if (d.lastSale && S.month - d.lastSale.month < 6) st = 4;
    if (d.list) st = d.list.forced ? 8 : 6;
    if (d.isNew && S.month > 0) st = Math.max(st, 7);
    a.st = Math.max(a.st, st);
  }
  const building = new Set(S.projects.map(p => data.props[S.d[p.site].src][2]));
  sum.forEach((a, i) => {
    value[i] = a.n ? a.v / a.n : 0;
    perM2[i] = a.land ? a.v / a.land : 0;
    rent[i] = a.rn ? a.r / a.rn : 0;
    status[i] = building.has(i) && !a.n ? 9 : a.st;
  });
  return { value, perM2, rent, status };
}

function send(extra = {}) {
  postMessage({ type: 'state', month: S.month, env: S.env, history: S.history, lots: lots(), events: S.events, ...extra });
}

function inspect(lot) {
  const out = [];
  for (const d of S.d) {
    if (data.props[d.src][2] !== lot || d.gone) continue;
    const h = d.tenant >= 0 ? S.hh[d.tenant] : d.owner >= 0 && S.hh[d.owner]?.home === d.id ? S.hh[d.owner] : null;
    const owner = d.owner >= 0 ? S.hh[d.owner] : null;
    const loan = owner?.loans.find(l => l.d === d.id);
    out.push({
      id: d.id, src: d.src, type: d.type, land: d.land, floor: d.floor, beds: d.beds, isNew: d.isNew, vacantLot: d.vacantLot,
      value: valueOf(S, d), q: d.q,
      series: S.history.map(r => [r.month, d.q * r.idx[d.type]]),
      tenure: d.owner === -2 ? 'Social housing' : d.owner === -3 ? 'Held by developer or lender' : d.tenant >= 0 ? 'Rented' : h ? 'Owner-occupied' : 'Vacant',
      rent: d.tenant >= 0 ? d.rent : null,
      list: d.list ? { ask: d.list.ask, months: d.list.months, forced: d.list.forced } : null,
      lastSale: d.lastSale,
      loan: loan ? { bal: loan.bal, pay: monthlyPayment(loan.bal, S.env.rate, Math.max(1, loan.left)), inv: loan.inv } : null,
      household: h ? { age: h.age, size: h.size, income: h.income, cash: h.cash, employed: h.employed, arrears: h.arrears } : null,
    });
  }
  const site = S.projects.find(p => data.props[S.d[p.site].src][2] === lot);
  return { lot, dwellings: out, project: site ? { n: site.n, left: site.left, social: site.social } : null };
}

// run two settings forward from the same present, several replicates each
function compare(envA, envB, years, reps) {
  const keys = ['house', 'unit', 'rent', 'priceToIncome', 'repayShare', 'canService', 'rentStress', 'vacancy', 'ownership', 'arrears'];
  const flows = ['sales', 'completions', 'forced', 'defaults', 'duty'];
  const total = 2 * reps;
  let done = 0;
  const runSide = env => {
    const series = [], totals = Object.fromEntries(flows.map(k => [k, 0]));
    for (let r = 0; r < reps; r++) {
      const T = clone(S);
      T.env = { ...env };
      T.rng = (S.rng + 7919 * r) | 0; // same random draws on both sides
      T.history = [T.history.at(-1)];
      for (let m = 0; m < years * 12; m++) step(T);
      T.history.forEach((row, i) => {
        series[i] ||= { month: row.month, ...Object.fromEntries(keys.map(k => [k, 0])) };
        for (const k of keys) series[i][k] += row[k] / reps;
      });
      for (const row of T.history.slice(1)) for (const k of flows) totals[k] += row[k] / reps;
      postMessage({ type: 'progress', done: ++done, total });
    }
    return { series, totals };
  };
  return { a: runSide(envA), b: runSide(envB), years, reps };
}

onmessage = async ({ data: m }) => {
  try {
    if (m.type === 'init') {
      data = await (await fetch(m.url)).json();
      lotCount = data.polys.length;
      S = createSim(data, m.seed || 1);
      send({ ready: true });
    } else if (m.type === 'step') {
      for (let i = 0; i < m.n; i++) step(S);
      send({ stepped: true });
    } else if (m.type === 'env') {
      for (const [k, v] of Object.entries(m.changes)) if (S.env[k] !== v) {
        S.events = S.events.filter(e => !(e.month === S.month && e.key === k));
        S.events.push({ month: S.month, key: k, value: v });
        S.env[k] = v;
      }
      send();
    } else if (m.type === 'reset') {
      S = createSim(data, m.seed || 1);
      send({ reset: true });
    } else if (m.type === 'inspect') {
      postMessage({ type: 'inspect', ...inspect(m.lot) });
    } else if (m.type === 'snapshot') {
      postMessage({ type: 'snapshot', name: m.name, state: clone(S) });
    } else if (m.type === 'load') {
      if (m.state.version !== VERSION) throw new Error('This save was made by an older version of the model.');
      S = clone(m.state);
      send({ reset: true });
    } else if (m.type === 'compare') {
      postMessage({ type: 'compare', ...compare(m.envA === 'baseline' ? baseline() : m.envA || S.env, m.envB === 'baseline' ? baseline() : m.envB || S.env, m.years, m.reps) });
    }
  } catch (e) {
    postMessage({ type: 'error', message: String(e.message || e) });
  }
};
