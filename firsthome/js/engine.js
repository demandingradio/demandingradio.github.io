// Agent-based housing market for one suburb. Monthly steps. No DOM: runs in Node and in a worker.
// Prices and rents come out of bids between agents; nothing sets a growth rate.
import { baseline, stampDuty, landTax, netIncome, marginalRate, monthlyPayment, loanFromPayment } from './policy.js';

export const VERSION = 1;
const HOUSE = 0, TOWN = 1, UNIT = 2, TERM = 360;
const SOCIAL = -2, DEV = -3; // dwelling owners that are not households
const START_YEAR = 2026, START_MONTH = 9; // month 0 = October 2026 (data runs to Sept 2026)

// Behavioural parameters. "calibrated" = tuned against a stated target in tools/validate.mjs; the rest are assumptions.
export const PARAMS = {
  listHazard: 0.0022,        // calibrated: owner listings per month, to match observed ~150 house sales/yr
  investorSellHazard: 0.0035,
  buyerArrivals: 36,         // calibrated: new house-hunters per month at today's settings
  renterArrivals: 1.0,       // multiplier on replacement demand
  anchor: 0.22,              // weight of fundamental (rent / required yield) against recent comparable sales
  rateElasticity: 0.30,      // elasticity of fundamental value to the owner's user cost
  momentum: 0.25,            // extrapolation of last 12 months' growth into willingness to pay
  longRunGrowth: 0.045,      // expectation buyers revert to
  tasteSd: 0.07,
  askMarkup: 0.04,
  askCut: 0.025,
  investorSensitivity: 5,    // log WTP per unit change in after-tax annual return
  rentShareMax: 0.40,
  buildCostM2: 2800,
  devMargin: 0.15,
  baseProjectsPerMonth: 3,
  trendSupply: 0.006,        // dwelling growth the suburb normally absorbs per year
  rentTaste: 0.03,
};

// ---------- random numbers (state lives in the sim so saves and branches replay exactly) ----------
function rnd(S) {
  S.rng = (S.rng + 0x6D2B79F5) | 0;
  let t = Math.imul(S.rng ^ (S.rng >>> 15), 1 | S.rng);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const gauss = S => Math.sqrt(-2 * Math.log(rnd(S) + 1e-12)) * Math.cos(2 * Math.PI * rnd(S));
const lognorm = (S, med, sd) => med * Math.exp(sd * gauss(S));
const poisson = (S, m) => { if (m > 30) return Math.max(0, Math.round(m + Math.sqrt(m) * gauss(S))); let l = Math.exp(-m), k = 0, p = 1; do { k++; p *= rnd(S); } while (p > l); return k - 1; };
const median = a => { if (!a.length) return 0; const s = Float64Array.from(a).sort(); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

// ---------- creation ----------
export function createSim(data, seed = 1, env = baseline(), params = {}) {
  const P = { ...PARAMS, ...params };
  const S = { version: VERSION, rng: seed | 0, month: 0, env: { ...env }, P, hh: {}, nextHh: 1, d: [], history: [], events: [] };
  const col = Object.fromEntries(data.cols.map((c, i) => [c, i]));
  const hm = data.houseMedian;
  S.P0 = data.typeRatio.map(r => hm * r);

  // dwellings
  const centre = data.polys.map(p => p.reduce((a, q) => [a[0] + q[0] / p.length, a[1] + q[1] / p.length], [0, 0]));
  const cellIds = new Map();
  S.d = data.props.map((r, i) => {
    const [x, y] = centre[r[col.poly]], key = Math.floor(x / 0.0032) + ',' + Math.floor(y / 0.0026);
    if (!cellIds.has(key)) cellIds.set(key, cellIds.size);
    const type = r[col.type];
    return {
      id: i, src: i, type, land: r[col.land], floor: r[col.floor], beds: r[col.beds], q: r[col.value] / S.P0[type], cell: cellIds.get(key),
      owner: -1, tenant: -1, rent: 0, list: null, lease: null, vacantLot: !!r[col.vacant], gone: false, isNew: false, building: 0,
      lastSale: null, grandfathered: false,
    };
  });
  S.loc = new Array(cellIds.size).fill(0);

  // indices
  S.index = S.P0.slice();
  const rentHouse = data.rents.house, rentUnit = data.rents.unit;
  S.R0 = [rentHouse, (rentHouse + rentUnit) / 2, rentUnit];
  S.rentIndex = S.R0.slice();
  S.wageIdx = 1; S.popIdx = 1; S.costIdx = 1;
  S.credit = 1; // bank risk appetite: falls when arrears rise
  S.projects = [];
  S.buyers = []; S.renters = [];
  S.indexLog = [S.index.slice()];
  S.flows = zeroFlows();

  populate(S, data);
  S.stock0 = S.d.filter(d => !d.gone && !d.vacantLot).length;
  // calibrate the fundamentals to today's market: required yield and investor return at baseline settings
  S.u0 = ownerCost(S, baseline());
  S.invRet0 = investorReturn(S, baseline(), HOUSE, 180000, false, 0);
  burnIn(S);
  S.history.push(measure(S));
  return S;
}

// Fill the pipeline of listings, buyers and tenants before month 0, with prices, wages and the calendar held still.
function burnIn(S) {
  const real = S.env;
  S.env = { ...real, wage: -real.saWage, popGrowth: 0, immigration: 1.34 * 275, saPop: 0, cpi: 0, construction: 0, govBuild: 0 };
  S.burn = true;
  for (let i = 0; i < 18; i++) step(S);
  S.burn = false;
  S.env = real;
  S.month = 0; S.wageIdx = S.popIdx = S.costIdx = 1;
  S.history = []; S.indexLog = [S.index.slice()];
  for (const d of S.d) d.lastSale = null;
}

const zeroFlows = () => ({ sales: [], leases: [], listings: 0, defaults: 0, forced: 0, completions: 0, starts: 0, demolished: 0, fhb: 0, investorBuys: 0, foreignBuys: 0, duty: 0, landTax: 0, pricedOut: 0, bankLoss: 0 });

function newHousehold(S, o) {
  const h = { id: S.nextHh++, age: 40, size: 2, income: 100000, cash: 20000, employed: true, home: -1, props: [], loans: [], arrears: 0, external: false, foreign: false, space: 0, ...o };
  S.hh[h.id] = h;
  return h;
}

function populate(S, data) {
  const c = data.census, t = c.tenure;
  const total = t.outright + t.mortgage + t.rent + t.other;
  const shareMtg = t.mortgage / total, shareOut = (t.outright + t.other) / total, shareSocial = t.socialRent / total;
  const inflate = 1.19; // wage price index, Aug 2021 to late 2026 (approx.)
  const brackets = c.incomeWeekly, n = brackets.reduce((a, b) => a + b[2], 0);
  const incomes = [];
  const homes = S.d.filter(d => !d.vacantLot);
  for (let i = 0; i < homes.length; i++) {
    let k = rnd(S) * n, b = 0;
    while (k > brackets[b][2]) k -= brackets[b++][2];
    const [lo, hi] = brackets[b];
    incomes.push(Math.max(18000, (lo + rnd(S) * (hi - lo)) * 52 * inflate));
  }
  incomes.sort((a, b) => a - b);
  // better homes tend to hold richer households, with plenty of noise
  const ranked = homes.map(d => [d, Math.log(d.q * S.P0[d.type]) + 0.55 * gauss(S)]).sort((a, b) => a[1] - b[1]);
  const hist = data.history.PROSPECT, quarters = Object.keys(hist).sort(), latest = data.houseMedian;
  const priceBack = yrs => { const q = quarters[Math.max(0, quarters.length - 1 - Math.round(yrs * 4))]; return Math.min(1, hist[q][1] / latest); };
  const investors = [];
  const socialP = shareSocial * 2.2; // social tenancies concentrate in units and townhouses
  ranked.forEach(([d], i) => {
    const empty = rnd(S) > 0.985; // advertised rental vacancy is far below census "unoccupied"
    const u = rnd(S);
    const rentP = clamp((1 - shareMtg - shareOut) * (d.type === HOUSE ? 0.62 : d.type === TOWN ? 1.35 : 2.0), 0, 0.95);
    const tenure = u < rentP ? 'rent' : u < rentP + (1 - rentP) * shareMtg / (shareMtg + shareOut) ? 'mortgage' : 'outright';
    const value = d.q * S.index[d.type];
    if (tenure === 'rent' && d.type !== HOUSE && rnd(S) < socialP) {
      d.owner = SOCIAL;
      const h = newHousehold(S, { age: 25 + rnd(S) * 50, size: rnd(S) < 0.6 ? 1 : 2, income: Math.min(incomes[i], 55000), cash: 3000, home: d.id });
      d.tenant = h.id; d.rent = Math.round(h.income * 0.25 / 52);
      return;
    }
    const size = d.beds <= 1 ? 1 : d.beds === 2 ? (rnd(S) < 0.55 ? 1 : 2) : 1 + Math.floor(rnd(S) * Math.min(5, d.beds));
    const age = tenure === 'outright' ? 45 + rnd(S) * 40 : tenure === 'mortgage' ? 28 + rnd(S) * 35 : 20 + rnd(S) * 45;
    const retired = age > 67;
    const income = retired ? 32000 + rnd(S) * 55000 : incomes[i] * (tenure === 'rent' ? 0.85 : 1.08);
    const h = newHousehold(S, { age, size, income, space: gauss(S) });
    if (tenure === 'rent') {
      h.cash = lognorm(S, income * 0.15, 1);
      d.rent = Math.round(S.rentIndex[d.type] * rentQuality(d) * Math.exp(0.06 * gauss(S)));
      if (income * P_max(S) / 52 < d.rent) h.income = d.rent * 52 / (0.28 + 0.1 * rnd(S)); // tenants can afford their current rent
      investors.push(d);
      if (!empty) { d.tenant = h.id; h.home = d.id; d.lease = { left: 1 + Math.floor(rnd(S) * 12) }; } else { delete S.hh[h.id]; d.rent = 0; }
    } else {
      d.owner = h.id; h.home = d.id; h.props.push(d.id);
      h.cash = tenure === 'outright' ? lognorm(S, income * 1.4, 0.8) : lognorm(S, income * 0.28, 1.3);
      if (tenure === 'mortgage') {
        const yrs = Math.min(11, -Math.log(1 - rnd(S) * 0.92) * 4.5);
        let bal = value * priceBack(yrs) * (0.55 + 0.3 * rnd(S));
        const left = TERM - Math.round(yrs * 12);
        bal *= Math.pow(left / TERM, 0.7);
        const cap = loanFromPayment(netIncome(income, h.size > 1 ? 2 : 1) * 0.45 / 12, S.env.rate, left);
        bal = Math.min(bal, cap);
        h.loans.push({ d: d.id, bal, left, inv: false, bank: Math.floor(rnd(S) * 3) });
      }
    }
    d.lastSale = null;
  });
  // landlords: mostly one rental each, a few with several
  let k = 0;
  while (k < investors.length) {
    const count = rnd(S) < 0.72 ? 1 : rnd(S) < 0.7 ? 2 : 3 + Math.floor(rnd(S) * 4);
    const h = newHousehold(S, { external: true, age: 35 + rnd(S) * 35, income: lognorm(S, 175000, 0.45), cash: lognorm(S, 90000, 0.9), size: 2 });
    for (let j = 0; j < count && k < investors.length; j++, k++) {
      const d = investors[k];
      d.owner = h.id; d.grandfathered = true; h.props.push(d.id);
      if (rnd(S) < 0.65) h.loans.push({ d: d.id, bal: d.q * S.index[d.type] * (0.2 + 0.45 * rnd(S)), left: 120 + Math.floor(rnd(S) * 240), inv: true, bank: Math.floor(rnd(S) * 3) });
    }
  }
  for (const d of S.d) if (d.vacantLot) d.owner = DEV;
}
const P_max = S => S.P.rentShareMax;

export const rentQuality = d => Math.pow(d.q, 0.5);
export const valueOf = (S, d) => d.q * S.index[d.type] * Math.exp(S.loc[d.cell]);

// ---------- economics ----------
const effective = env => ({ wage: env.wage + env.saWage, unemp: clamp(env.unemp + env.saUnemp, 1, 30), pop: env.popGrowth + env.saPop + (env.immigration / 27500) * 100 });

function expectedGrowth(S) {
  const L = S.indexLog, now = L[L.length - 1][HOUSE], then = L[Math.max(0, L.length - 13)][HOUSE];
  const months = Math.min(12, L.length - 1);
  const g12 = months ? Math.pow(now / then, 12 / months) - 1 : S.P.longRunGrowth;
  return { g12: clamp(g12, -0.25, 0.3), exp: clamp(S.P.longRunGrowth + S.P.momentum * (g12 - S.P.longRunGrowth), 0.01, 0.09) };
}
// annual cost of owning one dollar of house, net of the long-run expected gain
function ownerCost(S, env) { return Math.max(0.012, env.rate / 100 + 0.011 - S.P.longRunGrowth); }

function taxRules(S, env, isNew, grandfathered) {
  const reformed = S.month >= 9; // 1 July 2027
  const ng = env.negGearing === 'full' ? true : env.negGearing === 'none' ? false : (!reformed || isNew || grandfathered);
  const cgt = env.cgt === 'law' ? (reformed && !isNew ? 'indexed' : 'discount50') : env.cgt;
  return { ng, cgt };
}
// expected after-tax annual return per dollar for a leveraged investor
function investorReturn(S, env, type, income, isNew, loc, grandfathered = false) {
  const price = S.index[type] * Math.exp(loc), g = expectedGrowth(S).exp, mtr = marginalRate(income);
  const gross = S.rentIndex[type] * 50 / price;
  const site = price * [0.68, 0.45, 0.25][type];
  const costs = 0.012 + gross * 0.08 + landTax(site + 400000, env) / price * 0.5;
  const { ng, cgt } = taxRules(S, env, isNew, grandfathered);
  const carry = gross - costs - env.rate / 100 * 0.75;
  const carryAfter = carry >= 0 ? carry * (1 - mtr) : carry * (1 - (ng ? mtr : mtr * 0.25)); // quarantined losses are worth something later
  const cpi = env.cpi / 100;
  const gainTax = cgt === 'exempt' ? 0 : cgt === 'full' ? mtr * g : cgt === 'indexed' ? Math.max(mtr, 0.3) * Math.max(0, g - cpi) : mtr * 0.5 * g;
  return carryAfter + g - gainTax;
}

// fundamental value of the standard dwelling of a type: its rent capitalised at a rate-adjusted yield
function fundamental(S, type) {
  const yield0 = S.R0[type] / S.P0[type];
  const req = yield0 * Math.pow(ownerCost(S, S.env) / S.u0, S.P.rateElasticity);
  return S.rentIndex[type] / req;
}

// ---------- banks ----------
const BANKS = [{ buffer: 0, expense: 1.0 }, { buffer: -0.25, expense: 0.95 }, { buffer: 0.25, expense: 1.05 }];
const living = (size, income) => (26000 + 8500 * (size - 1)) * 1.0 + income * 0.07;

function repayments(S, h, rate) { let s = 0; for (const l of h.loans) s += monthlyPayment(l.bal, rate, Math.max(12, l.left)); return s; }
const totalDebt = h => h.loans.reduce((a, l) => a + l.bal, 0);

function borrowingCapacity(S, h, bank, addedRent, sellingHome) {
  const env = S.env, b = BANKS[bank], testRate = env.rate + env.buffer + b.buffer;
  const loans = sellingHome ? h.loans.filter(l => l.d !== h.home) : h.loans;
  let existing = 0, debt = 0, rentIn = addedRent;
  for (const l of loans) { existing += monthlyPayment(l.bal, testRate, Math.max(12, l.left)); debt += l.bal; }
  for (const id of h.props) if (id !== h.home) rentIn += S.d[id].rent;
  const gross = h.income + rentIn * 52 * 0.8;
  const free = (netIncome(gross, h.size > 1 ? 2 : 1) - living(h.size, h.income) * b.expense) / 12 - existing;
  const serv = free > 0 ? loanFromPayment(free, testRate, TERM) : 0;
  return Math.max(0, Math.min(serv, env.maxDti * gross - debt) * S.credit);
}

// highest price the buyer can settle given deposit, loan limit, duty and costs
function maxPrice(S, h, o) {
  const equity = o.sellingHome ? Math.max(0, valueOf(S, S.d[h.home]) * 0.975 - (h.loans.find(l => l.d === h.home)?.bal || 0)) : 0;
  const cash = Math.max(0, h.cash - 8000) + equity;
  if (h.foreign) return { price: cash / 1.12, cash, cap: 0 };
  const cap = borrowingCapacity(S, h, o.bank, o.investor ? o.rentGuess : 0, o.sellingHome);
  const lvr = clamp(S.env.maxLvr - (o.investor ? 5 : 0), 0, 100) / 100;
  let lo = 0, hi = cash + cap;
  for (let i = 0; i < 18; i++) {
    const p = (lo + hi) / 2;
    const costs = stampDuty(p, S.env, o.fhb, false) + 4000;
    const loan = Math.max(0, p + costs - cash);
    if (loan <= cap && loan <= p * lvr + 1) lo = p; else hi = p;
  }
  return { price: lo, cash, cap };
}

// ---------- monthly step ----------
export function step(S) {
  const env = S.env, eff = effective(env);
  S.flows = zeroFlows();
  S.month++;
  S.wageIdx *= Math.pow(1 + eff.wage / 100, 1 / 12);
  S.costIdx *= Math.pow(1 + env.cpi / 100, 1 / 12);
  S.popIdx *= Math.pow(1 + eff.pop / 100, 1 / 12);
  households(S, eff);
  moves(S);
  developers(S);
  government(S);
  arrivals(S, eff);
  rentalMarket(S);
  salesMarket(S);
  updateIndices(S);
  banks(S);
  S.history.push(measure(S));
  return S;
}

function households(S, eff) {
  const env = S.env;
  const wageStep = Math.pow(1 + eff.wage / 100, 1 / 12);
  const find = 0.13, lose = eff.unemp / 100 * find / (1 - eff.unemp / 100);
  const rents = new Map();
  for (const d of S.d) if (d.tenant >= 0 && d.owner >= 0) rents.set(d.owner, (rents.get(d.owner) || 0) + d.rent * 52 / 12 * 0.92);
  for (const id in S.hh) {
    const h = S.hh[id];
    h.age += 1 / 12;
    h.income *= wageStep;
    if (h.age < 66) {
      if (h.employed && rnd(S) < lose) h.employed = false;
      else if (!h.employed && rnd(S) < find) h.employed = true;
    }
    const earners = h.size > 1 ? 2 : 1;
    // separation, illness or a business failing: income roughly halves for a year or two
    if (h.shock > 0) h.shock--; else if (h.age < 66 && rnd(S) < 0.001) h.shock = 9 + Math.floor(rnd(S) * 18);
    let gross = h.employed ? h.income : (earners > 1 && rnd(S) < 0.9 ? h.income * 0.5 + 20000 : 21000);
    if (h.shock > 0) gross = Math.min(gross, h.income * 0.5);
    let inflow = netIncome(gross, earners) / 12 + (rents.get(h.id) || 0);
    let out = living(h.size, gross) / 12;
    const home = h.home >= 0 ? S.d[h.home] : null;
    if (home && home.tenant === h.id) out += home.rent * 52 / 12;
    let pay = 0;
    for (const l of h.loans) {
      const p = monthlyPayment(l.bal, env.rate, Math.max(1, l.left));
      pay += p;
      l.bal = Math.max(0, l.bal - (p - l.bal * env.rate / 1200));
      l.left = Math.max(1, l.left - 1);
    }
    if (h.loans.length && h.loans.some(l => l.bal < 500)) h.loans = h.loans.filter(l => l.bal >= 500);
    for (const did of h.props) {
      const d = S.d[did];
      if (did !== h.home) out += (valueOf(S, d) * 0.009 + landTax(valueOf(S, d) * [0.68, 0.45, 0.25][d.type], env)) / 12;
    }
    // negative gearing refund / tax on net rent, spread monthly
    for (const l of h.loans) if (l.inv) {
      const d = S.d[l.d], net = d.rent * 50 - l.bal * env.rate / 100 - valueOf(S, d) * 0.012;
      const { ng } = taxRules(S, env, d.isNew, d.grandfathered);
      if (net > 0 || ng) inflow -= net * marginalRate(h.income) / 12;
    }
    const surplus = inflow - out - pay;
    // part of any surplus is saved; a shortfall is met by cutting spending a little, then from savings
    h.cash += surplus > 0 ? surplus * 0.45 : Math.min(0, surplus + living(h.size, gross) / 12 * 0.15);
    if (h.cash > h.income * 6) h.cash = h.income * 6;
    if (h.cash < 0) {
      if (pay > 0) h.arrears++;
      else if (home && home.tenant === h.id && h.cash < -home.rent * 8) { vacate(S, home); h.home = -1; delete S.hh[h.id]; continue; }
      h.cash = pay > 0 ? 0 : h.cash;
    } else if (h.arrears > 0 && h.cash > pay) { h.arrears = 0; }
    if (h.arrears >= 3 && pay > 0) distress(S, h);
  }
}

function distress(S, h) {
  // lender forces a sale: the most indebted property first
  if (h.props.some(id => S.d[id].list?.forced)) return;
  const loan = [...h.loans].sort((a, b) => b.bal - a.bal)[0];
  if (!loan) return;
  const d = S.d[loan.d];
  if (d.list) { d.list.forced = true; d.list.ask *= 0.94; } else listForSale(S, d, true);
  S.flows.forced++;
}

function listForSale(S, d, forced = false) {
  const v = valueOf(S, d);
  const ask = v * (forced ? 0.95 : 1 + S.P.askMarkup + 0.02 * gauss(S));
  d.list = { ask, start: ask, months: 0, forced };
}

function vacate(S, d) { d.tenant = -1; d.rent = 0; d.lease = null; }

function moves(S) {
  const P = S.P, g = expectedGrowth(S);
  for (const d of S.d) {
    if (d.gone || d.building) continue;
    if (d.owner >= 0 && !d.list) {
      const h = S.hh[d.owner];
      if (h.home === d.id) {
        let hz = P.listHazard * (h.age > 75 ? 2.4 : 1) * clamp(1 + 2.5 * (g.g12 - P.longRunGrowth), 0.6, 1.6);
        const owed = h.loans.find(l => l.d === d.id)?.bal || 0;
        if (owed > valueOf(S, d)) hz *= 0.2; // negative equity locks people in
        if (rnd(S) < hz) { listForSale(S, d); h.moveOn = rnd(S) < 0.45; }
      } else {
        let hz = P.investorSellHazard;
        const ret = investorReturn(S, S.env, d.type, h.income, d.isNew, S.loc[d.cell], d.grandfathered);
        hz *= clamp(Math.exp(-8 * (ret - S.invRet0)), 0.4, 3.5);
        if (d.grandfathered && S.month >= 9 && S.env.negGearing === 'law') hz *= 0.7; // keep the grandfathered concession
        if (h.cash < 5000) hz *= 3;
        if (rnd(S) < hz) listForSale(S, d);
      }
    }
    // lease reviews and tenant departures
    if (d.tenant >= 0 && d.lease && --d.lease.left <= 0) {
      const h = S.hh[d.tenant];
      d.lease.left = 12;
      const market = S.rentIndex[d.type] * rentQuality(d);
      const next = clamp(market, d.rent * 0.9, d.rent * 1.12);
      if (rnd(S) < 0.22 || next * 52 > h.income * (S.P.rentShareMax + 0.08)) {
        const leaves = rnd(S) < 0.55 || next * 52 <= h.income * 0.4;
        if (next * 52 > h.income * (S.P.rentShareMax + 0.08)) S.flows.pricedOut++;
        vacate(S, d);
        if (leaves) delete S.hh[h.id]; else { h.home = -1; S.renters.push({ h: h.id, months: 0 }); }
      } else d.rent = Math.round(next);
    }
    if (d.owner === SOCIAL && d.tenant >= 0) d.rent = Math.round(S.hh[d.tenant].income * 0.25 / 52);
  }
}

// ---------- developers and government ----------
function developers(S) {
  const P = S.P, env = S.env;
  // completions
  for (let i = S.projects.length - 1; i >= 0; i--) {
    const pr = S.projects[i];
    if (--pr.left > 0) continue;
    S.projects.splice(i, 1);
    const site = S.d[pr.site];
    for (let k = 0; k < pr.n; k++) {
      const land = Math.round(site.land / pr.n), floor = pr.floor;
      const d = {
        id: S.d.length, src: site.src, type: TOWN, land, floor, beds: 3, q: newQuality(site, land, floor), cell: site.cell,
        owner: pr.social ? SOCIAL : DEV, tenant: -1, rent: 0, list: null, lease: null, vacantLot: false, gone: false, isNew: true, building: 0, lastSale: null, grandfathered: false,
      };
      S.d.push(d);
      if (!pr.social) listForSale(S, d);
      S.flows.completions++;
    }
  }
  // feasibility: buy a site, build townhouses
  const capacity = P.baseProjectsPerMonth * env.construction;
  let slots = Math.floor(capacity + rnd(S));
  slots = Math.min(slots, Math.max(0, Math.round(capacity * 14) - S.projects.length));
  S.devBids = [];
  S.devSlots = slots;
  if (!slots) return;
  const minLot = clamp(480 / Math.sqrt(env.construction), 320, 700);
  const sites = S.d.filter(d => !d.gone && !d.building && d.type === HOUSE && d.land >= minLot && (d.vacantLot ? d.owner === DEV : d.list));
  // door-knocking: offer a premium to owners who have not listed
  const unlisted = S.d.filter(d => !d.gone && d.type === HOUSE && d.land >= minLot && !d.list && d.owner >= 0);
  for (let k = 0; k < 12 * env.construction && unlisted.length && slots > 0; k++) {
    const site = unlisted[Math.floor(rnd(S) * unlisted.length)];
    if (site.gone) continue;
    const f = feasibility(S, site), offer = valueOf(S, site) * 1.08;
    if (f.residual > offer && rnd(S) < 0.12) { settle(S, site, { dev: f, wtp: offer }, offer); slots--; S.devSlots = slots; }
  }
  for (const site of sites) {
    if (site.gone) continue;
    const f = feasibility(S, site);
    if (site.vacantLot && slots > 0) {
      if (f.residual > valueOf(S, site) * 0.45 && rnd(S) < 0.05 * Math.min(3, env.construction)) { startProject(S, site, f.n, f.floor); slots--; }
    } else if (!site.vacantLot && f.residual > site.list.ask * 0.93) S.devBids.push({ site, wtp: f.residual, ...f });
  }
  S.devSlots = slots;
}
const newQuality = (site, land, floor) => clamp(Math.pow(site.q, 0.35) * Math.pow(land / 250, 0.3) * Math.pow(floor / 130, 0.28) * 1.06, 0.5, 2.5);
export function feasibility(S, site) {
  const per = 240 / clamp(Math.sqrt(S.env.construction), 0.7, 1.6);
  const n = clamp(Math.floor(site.land / per), 2, 6), floor = 145;
  const q = newQuality(site, site.land / n, floor);
  const revenue = n * q * S.index[TOWN] * Math.exp(S.loc[site.cell]) * 0.98;
  const build = n * floor * S.P.buildCostM2 * S.costIdx * S.env.buildCost + 45000;
  const finance = S.env.rate / 100 * 0.9;
  const residual = (revenue / (1 + S.P.devMargin) - build * (1 + finance * 0.5)) / (1 + finance + 0.055);
  return { n, floor, revenue, build, residual };
}
function startProject(S, site, n, floor, social = false) {
  site.gone = true; site.list = null; site.vacantLot = false; site.owner = DEV;
  S.projects.push({ site: site.id, n, floor, social, left: 10 + Math.floor(rnd(S) * 8) });
  S.flows.starts += n;
}

function government(S) {
  // new social housing: acquire vacant lots first, then listed houses at market price
  S.govBank = (S.govBank || 0) + S.env.govBuild / 12;
  while (S.govBank >= 3) {
    const site = S.d.find(d => !d.gone && d.vacantLot && d.owner === DEV) || S.d.find(d => !d.gone && !d.building && d.type === HOUSE && d.list && d.land >= 480 && d.owner >= 0);
    if (!site) break;
    if (site.list) settle(S, site, { wtp: site.list.ask, gov: true }, site.list.ask);
    startProject(S, site, 3, 105, true);
    S.govBank -= 3;
  }
}

// ---------- demand ----------
function arrivals(S, eff) {
  const env = S.env, P = S.P;
  const stock = S.d.filter(d => !d.gone && !d.vacantLot).length;
  // people per available home relative to today drives how many households come looking
  const people = S.popIdx / Math.pow(1.0134, S.month / 12) - 1, homes = stock / S.stock0 / Math.pow(1 + P.trendSupply, S.month / 12) - 1;
  const pressure = clamp(1 + 3.5 * people - 1.5 * homes, 0.35, 2.5);
  S.pressure = pressure;
  const confidence = clamp(Math.exp(-6 * (eff.unemp - 4.5) / 100), 0.4, 1.15);
  const nb = poisson(S, P.buyerArrivals * pressure * confidence);
  const g = expectedGrowth(S);
  const invAppeal = clamp(Math.exp(9 * (investorReturn(S, env, HOUSE, 180000, false, 0) - S.invRet0)), 0.2, 3);
  const equityScale = S.wageIdx * Math.pow(S.index[HOUSE] / S.P0[HOUSE] / S.wageIdx, 0.5);
  for (let i = 0; i < nb; i++) {
    const u = rnd(S);
    let o;
    if (u < 0.30) o = { kind: 'fhb', age: 27 + rnd(S) * 10, income: lognorm(S, 165000, 0.38) * S.wageIdx, cash: lognorm(S, 150000, 0.65) * S.wageIdx };
    else if (u < 0.74) o = { kind: 'mover', age: 34 + rnd(S) * 30, income: lognorm(S, 190000, 0.42) * S.wageIdx, cash: lognorm(S, 640000, 0.6) * equityScale };
    else {
      if (rnd(S) > 0.8 * invAppeal) continue;
      o = { kind: 'investor', age: 35 + rnd(S) * 30, income: lognorm(S, 200000, 0.45) * S.wageIdx, cash: lognorm(S, 380000, 0.6) * equityScale, external: true };
    }
    if (o.kind !== 'investor' && rnd(S) < eff.unemp / 100) continue;
    const h = newHousehold(S, { age: o.age, income: o.income, cash: o.cash, size: 1 + Math.floor(rnd(S) * 3.4), external: !!o.external, foreign: !!o.foreign, space: gauss(S) });
    S.buyers.push({ h: h.id, kind: o.kind, months: 0, lost: 0, bank: Math.floor(rnd(S) * 3) });
  }
  // foreign buyers are extra demand on top of locals, paying cash
  for (let i = poisson(S, P.buyerArrivals * 0.6 * env.foreign / 100 * pressure); i > 0; i--) {
    const h = newHousehold(S, { age: 35 + rnd(S) * 30, income: lognorm(S, 200000, 0.45) * S.wageIdx, cash: lognorm(S, 1500000, 0.5) * equityScale, external: true, foreign: true });
    S.buyers.push({ h: h.id, kind: 'investor', months: 0, lost: 0, bank: 0 });
  }
  // existing owner-occupiers who listed and want to buy again nearby
  for (const d of S.d) {
    if (!d.list || d.list.months !== 0 || d.owner < 0) continue;
    const h = S.hh[d.owner];
    if (h.home === d.id && h.moveOn) S.buyers.push({ h: h.id, kind: 'upgrader', months: 0, lost: 0, bank: Math.floor(rnd(S) * 3) });
  }
  const nr = poisson(S, P.renterArrivals * 52 * pressure);
  for (let i = 0; i < nr; i++) {
    const h = newHousehold(S, { age: 20 + rnd(S) * 35, income: lognorm(S, 100000, 0.5) * S.wageIdx, cash: 12000, size: 1 + Math.floor(rnd(S) * 3), space: gauss(S), employed: rnd(S) > eff.unemp / 100 });
    S.renters.push({ h: h.id, months: 0 });
  }
}

function rentalMarket(S) {
  const vacant = [];
  for (const d of S.d) {
    if (d.gone || d.building || d.vacantLot || d.tenant >= 0) continue;
    if (d.owner === SOCIAL || (d.owner >= 0 && S.hh[d.owner].home !== d.id) || (d.owner === DEV && d.isNew && d.list && d.list.months > 4)) vacant.push(d);
  }
  const social = vacant.filter(d => d.owner === SOCIAL), market = vacant.filter(d => d.owner !== SOCIAL);
  // social homes go to the lowest-income applicants
  if (social.length) {
    const queue = [...S.renters].sort((a, b) => S.hh[a.h].income - S.hh[b.h].income);
    for (const d of social) {
      const r = queue.shift();
      if (!r || S.hh[r.h].income > 90000 * S.wageIdx) break;
      const h = S.hh[r.h];
      d.tenant = h.id; h.home = d.id; d.rent = Math.round(h.income * 0.25 / 52); d.lease = { left: 12 };
      r.done = true;
    }
  }
  for (const d of market) {
    if (!d.rentAsk) d.rentAsk = { ask: S.rentIndex[d.type] * rentQuality(d) * Math.exp(0.02 + 0.04 * gauss(S)), months: 0 };
  }
  const apps = new Map();
  const order = S.renters.filter(r => !r.done);
  for (const r of order) {
    const h = S.hh[r.h], max = h.income * S.P.rentShareMax / 52;
    const taste = Math.exp(S.P.rentTaste + 0.07 * gauss(S) + 0.015 * r.months);
    let best = null, bs = -Infinity;
    for (let k = 0; k < 7 && market.length; k++) {
      const d = market[Math.floor(rnd(S) * market.length)];
      // what this home is worth to this renter: mostly the going rate, tied back to incomes
      const going = Math.pow(S.rentIndex[d.type], 0.8) * Math.pow(S.R0[d.type] * S.wageIdx, 0.2);
      const wtp = Math.min(max, going * rentQuality(d) * taste * (1 + 0.03 * h.space * (d.beds - 2.5)));
      const s = wtp - d.rentAsk.ask;
      if (wtp >= d.rentAsk.ask * 0.96 && s > bs) { bs = s; best = [d, wtp]; }
    }
    if (best) (apps.get(best[0]) || apps.set(best[0], []).get(best[0])).push({ r, wtp: best[1] });
  }
  for (const [d, list] of apps) {
    list.sort((a, b) => b.wtp - a.wtp);
    const top = list[0], ask = d.rentAsk.ask;
    const rent = list.length > 1 ? clamp(list[1].wtp * 1.01, Math.min(ask, top.wtp), Math.min(top.wtp, ask * 1.1)) : top.wtp > ask ? ask + 0.35 * Math.min(top.wtp - ask, ask * 0.08) : (ask + top.wtp) / 2;
    const h = S.hh[top.r.h];
    d.tenant = h.id; h.home = d.id; d.rent = Math.round(rent); d.lease = { left: 12 }; d.rentAsk = null;
    top.r.done = true;
    S.flows.leases.push([d.type, rent / rentQuality(d)]);
  }
  // unlet homes drop their ask, but not below what covers the landlord's patience
  for (const d of market) if (d.rentAsk && ++d.rentAsk.months > 0) d.rentAsk.ask = Math.max(S.rentIndex[d.type] * rentQuality(d) * 0.88, d.rentAsk.ask * 0.97);
  S.renterQueue = order.length;
  S.renters = S.renters.filter(r => {
    if (r.done) return false;
    if (++r.months > 3) { delete S.hh[r.h]; S.flows.pricedOut++; return false; }
    return true;
  });
}

function salesMarket(S) {
  const P = S.P, env = S.env, g = expectedGrowth(S);
  const listings = S.d.filter(d => d.list && !d.gone);
  S.flows.listings = listings.length;
  const value = [0, 1, 2].map(t => Math.pow(S.index[t], 1 - P.anchor) * Math.pow(fundamental(S, t), P.anchor));
  const mood = 1 + P.momentum * 0.18 * clamp(g.g12 - P.longRunGrowth, -0.15, 0.15);
  const sorted = listings.slice().sort((a, b) => a.list.ask - b.list.ask);
  const asks = sorted.map(d => d.list.ask);
  const upper = x => { let lo = 0, hi = asks.length; while (lo < hi) { const m = (lo + hi) >> 1; if (asks[m] <= x) lo = m + 1; else hi = m; } return lo; };
  const bids = new Map();
  for (const b of S.buyers) {
    const h = S.hh[b.h];
    if (!h) { b.done = true; continue; }
    const investor = b.kind === 'investor';
    const sellingHome = b.kind === 'upgrader' && h.home >= 0 && S.d[h.home].owner === h.id;
    const mp = maxPrice(S, h, { bank: b.bank, investor, sellingHome, fhb: b.kind === 'fhb', rentGuess: investor ? S.rentIndex[UNIT] : 0 });
    b.max = mp.price;
    const n = upper(mp.price * 1.05);
    if (!n) continue;
    const noise = Math.exp(P.tasteSd * gauss(S) + Math.min(0.06, 0.012 * b.lost));
    let best = null, bs = -Infinity;
    for (let k = 0; k < 10; k++) {
      // people shop near the top of what they can afford
      const d = sorted[Math.floor(n * (1 - Math.pow(rnd(S), 1.6)))] || sorted[n - 1];
      if (d.owner === h.id) continue;
      if (h.foreign && env.foreignEstablished === 'no' && !d.isNew) continue;
      if (b.kind === 'fhb' && d.beds > 4) continue;
      let v = value[d.type] * d.q * Math.exp(S.loc[d.cell]) * noise * mood;
      if (investor) v *= clamp(Math.exp(P.investorSensitivity * (investorReturn(S, env, d.type, h.income, d.isNew, S.loc[d.cell]) - investorReturn(S, env, d.type, h.income, false, S.loc[d.cell]) + investorReturn(S, env, HOUSE, 180000, false, 0) - S.invRet0)), 0.75, 1.2);
      else v *= 1 + 0.035 * h.space * (d.beds - 3) + (d.isNew ? 0.01 : 0);
      const wtp = Math.min(v, mp.price);
      const surplus = (v - d.list.ask) / d.list.ask + 0.15 * Math.min(0.5, d.list.ask / mp.price);
      if (wtp >= d.list.ask * 0.93 && surplus > bs) { bs = surplus; best = [d, wtp]; }
    }
    if (best) (bids.get(best[0]) || bids.set(best[0], []).get(best[0])).push({ b, wtp: best[1] });
  }
  for (const dv of S.devBids || []) if (dv.site.list) (bids.get(dv.site) || bids.set(dv.site, []).get(dv.site)).push({ dev: dv, wtp: dv.wtp });

  for (const [d, list] of bids) {
    if (!d.list || d.gone) continue;
    list.sort((a, b) => b.wtp - a.wtp);
    const live = list.filter(x => x.dev ? S.devSlots > 0 : !x.b.done);
    if (!live.length) continue;
    const top = live[0], ask = d.list.ask, reserve = ask * (d.list.forced ? 0.88 : 0.95);
    let price = live.length > 1 ? clamp(live[1].wtp * 1.008, Math.min(ask * 0.98, top.wtp), top.wtp) : top.wtp >= ask ? ask : (ask + top.wtp) / 2;
    if (price < reserve) continue;
    // an owner will not knowingly sell for less than the debt unless forced
    const seller = d.owner >= 0 ? S.hh[d.owner] : null;
    const owed = seller?.loans.find(l => l.d === d.id)?.bal || 0;
    if (!d.list.forced && price * 0.975 < owed && seller.cash < owed - price * 0.975) continue;
    settle(S, d, top, price);
    for (const x of live.slice(1)) if (x.b) x.b.lost++;
  }

  // unsold stock: cut the price, give up eventually, or the bank takes over
  for (const d of S.d) {
    if (!d.list) continue;
    d.list.months++;
    d.list.ask *= 1 - (d.list.forced ? 2 * P.askCut : P.askCut) * (d.list.months > 1 ? 1 : 0.3);
    if (d.list.forced && d.list.months >= 5) { foreclose(S, d); continue; }
    if (!d.list.forced && d.owner >= 0 && d.list.ask < d.list.start * 0.88) d.list = null;
  }
  S.buyers = S.buyers.filter(b => {
    if (b.done) return false;
    const h = S.hh[b.h];
    if (!h) return false;
    b.months++;
    const waiting = h.props.length && S.d[h.home]?.list; // upgraders wait while their home is on the market
    if (b.months > 5 && !waiting) {
      if (b.kind === 'upgrader') return false;
      if (b.kind !== 'investor') S.flows.pricedOut++;
      delete S.hh[b.h];
      return false;
    }
    return true;
  });
}

function payOut(S, d, price) {
  const seller = d.owner >= 0 ? S.hh[d.owner] : null;
  if (!seller) return 0;
  const i = seller.loans.findIndex(l => l.d === d.id);
  const owed = i >= 0 ? seller.loans[i].bal : 0;
  if (i >= 0) seller.loans.splice(i, 1);
  seller.props = seller.props.filter(x => x !== d.id);
  seller.cash += price * 0.975 - owed;
  let loss = 0;
  if (seller.cash < 0) { loss = -seller.cash; seller.cash = 0; }
  seller.arrears = 0;
  return loss;
}

function foreclose(S, d) {
  const price = valueOf(S, d) * 0.85;
  const seller = d.owner >= 0 ? S.hh[d.owner] : null;
  const loss = payOut(S, d, price);
  S.flows.defaults++;
  S.flows.bankLoss += loss;
  if (seller) {
    if (seller.home === d.id) { seller.home = -1; seller.cash = 3000; S.renters.push({ h: seller.id, months: 0 }); }
    else if (!seller.props.length && seller.external) delete S.hh[seller.id];
  }
  d.owner = DEV; d.list = { ask: price, start: price, months: 0, forced: false };
}

function settle(S, d, bid, price) {
  const seller = d.owner >= 0 ? S.hh[d.owner] : null;
  const wasHome = seller && seller.home === d.id;
  payOut(S, d, price);
  if (seller) {
    if (wasHome) {
      seller.home = -1;
      const stillLooking = S.buyers.some(b => b.h === seller.id && !b.done);
      if (!stillLooking && !seller.props.length) delete S.hh[seller.id]; // moved out of the suburb
      else if (!stillLooking) seller.external = true;
    } else if (!seller.props.length && seller.external) delete S.hh[seller.id];
  }
  const typeQ = price / (d.q * Math.exp(S.loc[d.cell]));
  if (!bid.gov && !bid.dev) {
    S.flows.sales.push([d.type, typeQ, price, d.cell, Math.log(price / (d.q * S.index[d.type])), d.id]);
  }
  d.list = null; d.rentAsk = null; d.grandfathered = false;
  d.lastSale = { month: S.month, price: Math.round(price) };
  if (bid.dev) {
    S.devSlots--;
    if (d.tenant >= 0) { const t = S.hh[d.tenant]; vacate(S, d); delete S.hh[t.id]; }
    startProject(S, d, bid.dev.n, bid.dev.floor);
    return;
  }
  if (bid.gov) { d.owner = SOCIAL; return; }

  const b = bid.b, h = S.hh[b.h];
  b.done = true;
  const investor = b.kind === 'investor';
  const duty = stampDuty(price, S.env, b.kind === 'fhb', d.isNew);
  S.flows.duty += duty;
  // an upgrader who has not sold yet carries the old home on a bridge until it sells
  if (b.kind === 'upgrader' && h.home >= 0 && S.d[h.home].owner === h.id) {
    const old = S.d[h.home];
    const sale = valueOf(S, old) * 0.97;
    payOut(S, old, sale);
    old.owner = DEV; if (!old.list) listForSale(S, old); old.list.forced = false;
    h.home = -1;
  }
  let cash = h.cash - 8000;
  const need = price + duty + 4000;
  const loan = Math.max(0, need - Math.max(0, cash));
  h.cash = Math.max(2000, h.cash - (need - loan));
  if (loan > 1000 && !h.foreign) h.loans.push({ d: d.id, bal: loan, left: TERM, inv: investor, bank: b.bank });
  h.props.push(d.id);
  if (d.tenant >= 0 && !investor) { const t = S.hh[d.tenant]; vacate(S, d); t.home = -1; S.renters.push({ h: t.id, months: 0 }); }
  d.owner = h.id;
  if (!investor) { h.home = d.id; h.external = false; }
  if (b.kind === 'fhb') {
    S.flows.fhb++;
    if (S.renters.length) { const i = Math.floor(rnd(S) * S.renters.length); const id = S.renters[i].h; S.renters.splice(i, 1); if (S.hh[id] && !S.hh[id].props.length) delete S.hh[id]; }
  }
  if (investor) S.flows.investorBuys++;
  if (h.foreign) S.flows.foreignBuys++;
}

function updateIndices(S) {
  if (S.burn) return;
  for (const t of [0, 1, 2]) {
    const s = S.flows.sales.filter(x => x[0] === t).map(x => x[1]);
    if (s.length) {
      const w = s.length / (s.length + 14);
      S.index[t] *= Math.exp(w * clamp(Math.log(median(s) / S.index[t]), -0.08, 0.08));
    }
    const l = S.flows.leases.filter(x => x[0] === t).map(x => x[1]);
    if (l.length) {
      const w = l.length / (l.length + 14);
      S.rentIndex[t] *= Math.exp(w * clamp(Math.log(median(l) / S.rentIndex[t]), -0.08, 0.08));
    }
  }
  // thin markets: units and townhouses also lean on the house market
  const rel = (S.index[HOUSE] / S.P0[HOUSE]);
  for (const t of [TOWN, UNIT]) S.index[t] *= Math.pow(rel / (S.index[t] / S.P0[t]), 0.03);
  // neighbourhood effects from surrounding sales
  for (let i = 0; i < S.loc.length; i++) S.loc[i] *= 0.97;
  for (const x of S.flows.sales) S.loc[x[3]] = clamp(S.loc[x[3]] + 0.08 * (x[4] - S.loc[x[3]]), -0.2, 0.2);
  const mean = S.loc.reduce((a, b) => a + b, 0) / S.loc.length;
  for (let i = 0; i < S.loc.length; i++) S.loc[i] -= mean * 0.1;
  S.indexLog.push(S.index.slice());
  if (S.indexLog.length > 25) S.indexLog.shift();
}

function banks(S) {
  let loans = 0, late = 0;
  for (const id in S.hh) { const h = S.hh[id]; if (h.loans.length) { loans++; if (h.arrears >= 1) late++; } }
  S.arrearsRate = loans ? late / loans : 0;
  const target = clamp(1 - Math.max(0, S.arrearsRate - 0.015) * 5, 0.7, 1);
  S.credit += (target - S.credit) * 0.1;
  // drop households that no longer connect to anything
  const keep = new Set([...S.buyers.map(b => b.h), ...S.renters.map(r => r.h)]);
  for (const id in S.hh) { const h = S.hh[id]; if (h.home < 0 && !h.props.length && !keep.has(h.id)) delete S.hh[id]; }
}

// ---------- statistics ----------
export const dateOf = month => { const m = START_MONTH + month; return { y: START_YEAR + Math.floor(m / 12), m: m % 12 }; };

export function measure(S) {
  const values = [[], [], []], rents = [], ratios = [];
  let owners = 0, occupied = 0, rented = 0, vacantRentals = 0, social = 0, stock = 0;
  for (const d of S.d) {
    if (d.gone || d.vacantLot) continue;
    stock++;
    values[d.type].push(valueOf(S, d));
    if (d.tenant >= 0) {
      occupied++; rented++;
      if (d.owner === SOCIAL) social++;
      else { rents.push(d.rent); ratios.push(d.rent * 52 / S.hh[d.tenant].income); }
    } else if (d.owner >= 0 && S.hh[d.owner]?.home === d.id) { occupied++; owners++; }
    else if (d.owner >= 0 || d.owner === SOCIAL) vacantRentals++;
  }
  const incomes = [];
  for (const d of S.d) { const id = d.tenant >= 0 ? d.tenant : d.owner >= 0 && S.hh[d.owner]?.home === d.id ? d.owner : -1; if (id >= 0 && S.hh[id]) incomes.push(S.hh[id].income); }
  const income = median(incomes), house = median(values[0]);
  const repay = monthlyPayment(house * 0.8, S.env.rate, TERM) * 12;
  const net = netIncome(income, 2);
  // share of resident households whose income and a 20% deposit-plus-duty could service the median house
  const testRate = S.env.rate + S.env.buffer;
  const needPay = monthlyPayment(house * 0.8, testRate, TERM) * 12;
  const canService = incomes.filter(y => netIncome(y, 2) - living(2.5, y) >= needPay).length / (incomes.length || 1);
  const f = S.flows;
  const sale = t => median(f.sales.filter(x => x[0] === t).map(x => x[2]));
  return {
    month: S.month,
    idx: S.index.map(Math.round),
    house, town: median(values[1]), unit: median(values[2]),
    all: median([...values[0], ...values[1], ...values[2]]),
    saleHouse: sale(0),
    sales: f.sales.length, houseSales: f.sales.filter(x => x[0] === 0).length, listings: f.listings,
    rent: median(rents), income,
    priceToIncome: house / income,
    repayShare: repay / net,
    depositYears: house * 0.2 / (net * 0.15),
    canService,
    rentStress: ratios.filter(r => r > 0.3).length / (ratios.length || 1),
    yield: median(rents) * 52 / median([...values[0], ...values[1], ...values[2]]),
    vacancy: vacantRentals / (vacantRentals + rented || 1),
    ownership: owners / (occupied || 1),
    arrears: S.arrearsRate || 0,
    defaults: f.defaults, forced: f.forced,
    stock, social, starts: f.starts, completions: f.completions, pipeline: S.projects.reduce((a, p) => a + p.n, 0),
    fhb: f.fhb, investorBuys: f.investorBuys, foreignBuys: f.foreignBuys,
    pricedOut: f.pricedOut, duty: f.duty, bankLoss: f.bankLoss,
    credit: S.credit,
  };
}

export const clone = S => structuredClone(S);
