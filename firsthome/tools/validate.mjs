// Headless runs of the market engine.
//   node validate.mjs            baseline detail
//   node validate.mjs shocks     one-variable shocks against baseline, averaged over seeds (the validation table)
import fs from 'node:fs';
import { createSim, step } from '../js/engine.js';
import { baseline } from '../js/policy.js';

const data = JSON.parse(fs.readFileSync(new URL('../data/prospect.json', import.meta.url)));
const mode = process.argv[2] || 'base';
const params = process.argv[3] ? JSON.parse(process.argv[3]) : {};
const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
const k = v => Math.round(v / 1000) + 'k';
const pc = v => (v * 100).toFixed(1) + '%';

export function run(change, seed, months) {
  const S = createSim(data, seed, baseline(), params);
  Object.assign(S.env, change);
  for (let m = 0; m < months; m++) step(S);
  return S;
}

if (mode === 'base') {
  const t = Date.now();
  const S = run({}, 1, 120);
  console.log('ms/month', ((Date.now() - t) / 120).toFixed(1));
  console.log('yr   house  town  unit  sales/yr houseSales  list  rent  vac   own   arrears defaults  built  p/inc  pricedOut/mo  FHB inv(share)');
  for (let y = 0; y <= 10; y++) {
    const h = S.history.slice(Math.max(1, y * 12 - 11), y * 12 + 1);
    const l = S.history[y * 12];
    const sum = key => h.reduce((a, r) => a + r[key], 0);
    console.log(String(y).padEnd(4), k(l.house), k(l.town), k(l.unit), ' ', sum('sales'), ' ', sum('houseSales'), '   ', l.listings, ' ', Math.round(l.rent), pc(l.vacancy), pc(l.ownership), pc(l.arrears), sum('defaults'), '   ', sum('completions'), ' ', l.priceToIncome.toFixed(1), ' ', h.length ? Math.round(sum('pricedOut') / h.length) : 0, ' ', sum('fhb'), pc(sum('investorBuys') / (sum('sales') || 1)));
  }
} else {
  const seeds = [1, 2, 3, 4, 5, 6], months = 60;
  const summarise = change => {
    const rs = seeds.map(s => {
      const S = run(change, s, months);
      const tail = S.history.slice(-12), all = S.history.slice(1);
      return {
        house: mean(tail.map(r => r.house)), unit: mean(tail.map(r => r.unit)), rent: mean(tail.map(r => r.rent)),
        sales: all.reduce((a, r) => a + r.sales, 0) / 5, vac: mean(tail.map(r => r.vacancy)), arr: mean(tail.map(r => r.arrears)),
        def: all.reduce((a, r) => a + r.defaults, 0), forced: all.reduce((a, r) => a + r.forced, 0), built: all.reduce((a, r) => a + r.completions, 0),
        inv: all.reduce((a, r) => a + r.investorBuys, 0) / all.reduce((a, r) => a + r.sales, 0), own: mean(tail.map(r => r.ownership)),
        y1: S.history[12].house,
      };
    });
    return Object.fromEntries(Object.keys(rs[0]).map(key => [key, mean(rs.map(r => r[key]))]));
  };
  const base = summarise({});
  console.log(`BASE after ${months / 12}y: house ${k(base.house)} (yr1 ${k(base.y1)}) unit ${k(base.unit)} rent ${base.rent.toFixed(0)} sales/yr ${base.sales.toFixed(0)} vac ${pc(base.vac)} arrears ${pc(base.arr)} defaults ${base.def.toFixed(0)} built ${base.built.toFixed(0)} investor ${pc(base.inv)} own ${pc(base.own)}`);
  const SHOCKS = [
    ['rates +2pp', { rate: 8.75 }, { house: -1, forced: 1 }],
    ['rates -2pp', { rate: 4.75 }, { house: 1 }],
    ['migration 520k', { immigration: 520 }, { house: 1, rent: 1 }],
    ['migration 0', { immigration: 0 }, { house: -1, rent: -1 }],
    ['wages 6%', { wage: 6 }, { house: 1, rent: 1 }],
    ['unemployment 10%', { unemp: 10 }, { house: -1, forced: 1, arr: 1 }],
    ['construction x3', { construction: 3 }, { built: 1, rent: -1 }],
    ['no construction', { construction: 0 }, { built: -1 }],
    ['LVR 70 / DTI 4.5', { maxLvr: 70, maxDti: 4.5 }, { house: -1 }],
    ['neg gearing full', { negGearing: 'full', cgt: 'discount50' }, { inv: 1 }],
    ['neg gearing none, CGT full', { negGearing: 'none', cgt: 'full' }, { inv: -1 }],
    ['no stamp duty', { stampDuty: 0 }, { house: 1 }],
    ['land tax x4', { landTax: 4 }, { inv: -1 }],
    ['foreign 25% + existing', { foreign: 25, foreignEstablished: 'yes' }, { house: 1 }],
    ['gov 100 homes/yr', { govBuild: 100 }, { rent: -1 }],
  ];
  let pass = 0, total = 0;
  const rows = [];
  for (const [name, change, expect] of SHOCKS) {
    const r = summarise(change);
    const d = key => r[key] / (base[key] || 1e-9) - 1;
    const checks = Object.entries(expect).map(([key, sign]) => { total++; const ok = Math.sign(r[key] - base[key]) === sign; if (ok) pass++; return `${key} ${sign > 0 ? 'up' : 'down'} ${ok ? 'OK' : 'FAIL'}`; });
    rows.push({ name, house: d('house'), rent: d('rent'), sales: d('sales'), built: r.built, checks });
    console.log(name.padEnd(28), 'house', pc(d('house')).padStart(7), 'rent', pc(d('rent')).padStart(6), 'sales', pc(d('sales')).padStart(7), 'built', r.built.toFixed(0).padStart(4), 'arr', pc(r.arr), 'forced', r.forced.toFixed(0).padStart(3), 'def', r.def.toFixed(0).padStart(3), 'inv', pc(r.inv), '|', checks.join(', '));
  }
  console.log(`direction checks: ${pass}/${total}`);
  fs.writeFileSync(new URL('../data/validation.json', import.meta.url), JSON.stringify({ years: months / 12, seeds: seeds.length, pass, total, base, rows }));
}
