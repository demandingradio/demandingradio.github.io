// Every adjustable variable, plus Australian tax and lending arithmetic.
// scope 'nat' = national setting; 'sa' = South Australian setting or adjustment on top of national.

export const VARS = [
  { key: 'rate', scope: 'nat', group: 'Money', label: 'Variable mortgage rate', unit: '%', min: 2, max: 12, step: 0.25, base: 6.75, note: 'Dec 2026 average after the RBA cash rate reached 4.85%.' },
  { key: 'buffer', scope: 'nat', group: 'Money', label: 'Serviceability buffer', unit: 'pp', min: 0, max: 5, step: 0.25, base: 3, note: 'Banks test repayments at rate + buffer (APRA: 3).' },
  { key: 'maxLvr', scope: 'nat', group: 'Money', label: 'Maximum loan-to-value', unit: '%', min: 50, max: 100, step: 5, base: 95, note: 'Investors are held 5 points lower.' },
  { key: 'maxDti', scope: 'nat', group: 'Money', label: 'Maximum debt-to-income', unit: '×', min: 3, max: 10, step: 0.5, base: 7, note: 'Hard cap on total debt over gross income.' },

  { key: 'popGrowth', scope: 'nat', group: 'People', label: 'Population growth (excl. migration)', unit: '%/yr', min: -0.5, max: 2, step: 0.1, base: 0.4 },
  { key: 'immigration', scope: 'nat', group: 'People', label: 'Net overseas migration', unit: 'k/yr', min: 0, max: 700, step: 20, base: 260 },
  { key: 'wage', scope: 'nat', group: 'People', label: 'Wage growth', unit: '%/yr', min: -2, max: 10, step: 0.25, base: 3.25 },
  { key: 'unemp', scope: 'nat', group: 'People', label: 'Unemployment rate', unit: '%', min: 2, max: 18, step: 0.25, base: 4.5 },
  { key: 'cpi', scope: 'nat', group: 'People', label: 'Inflation', unit: '%/yr', min: 0, max: 10, step: 0.25, base: 3, note: 'Used for CGT indexation and building costs.' },

  { key: 'negGearing', scope: 'nat', group: 'Federal tax and foreign buyers', label: 'Negative gearing', type: 'select', base: 'law', options: [['law', 'Current law (new builds only from Jul 2027)'], ['full', 'All dwellings (pre-2027 rules)'], ['none', 'Abolished']] },
  { key: 'cgt', scope: 'nat', group: 'Federal tax and foreign buyers', label: 'Capital gains tax', type: 'select', base: 'law', options: [['law', 'Current law (indexation, 30% floor from Jul 2027)'], ['discount50', '50% discount'], ['full', 'Taxed in full'], ['exempt', 'No CGT']] },
  { key: 'foreign', scope: 'nat', group: 'Federal tax and foreign buyers', label: 'Foreign buyer demand', unit: '% of investors', min: 0, max: 30, step: 1, base: 3 },
  { key: 'foreignEstablished', scope: 'nat', group: 'Federal tax and foreign buyers', label: 'Foreigners may buy existing homes', type: 'select', base: 'no', options: [['no', 'No (new builds only)'], ['yes', 'Yes']] },

  { key: 'saPop', scope: 'sa', group: 'SA economy', label: 'SA population growth vs national', unit: 'pp', min: -1.5, max: 1.5, step: 0.1, base: 0 },
  { key: 'saWage', scope: 'sa', group: 'SA economy', label: 'SA wage growth vs national', unit: 'pp', min: -3, max: 3, step: 0.25, base: 0 },
  { key: 'saUnemp', scope: 'sa', group: 'SA economy', label: 'SA unemployment vs national', unit: 'pp', min: -3, max: 6, step: 0.25, base: 0 },

  { key: 'construction', scope: 'sa', group: 'SA housing', label: 'Construction capacity', unit: '× today', min: 0, max: 4, step: 0.25, base: 1, note: 'Trades and planning approvals available to developers.' },
  { key: 'buildCost', scope: 'sa', group: 'SA housing', label: 'Building cost', unit: '× today', min: 0.5, max: 2, step: 0.05, base: 1 },
  { key: 'govBuild', scope: 'sa', group: 'SA housing', label: 'Government housing investment', unit: 'homes/yr here', min: 0, max: 150, step: 5, base: 5 },
  { key: 'stampDuty', scope: 'sa', group: 'SA taxes', label: 'Stamp duty', unit: '× schedule', min: 0, max: 2, step: 0.1, base: 1 },
  { key: 'fhbRelief', scope: 'sa', group: 'SA taxes', label: 'First-home stamp duty relief', type: 'select', base: 'new', options: [['new', 'New homes only (SA today)'], ['all', 'All homes'], ['none', 'None']] },
  { key: 'landTax', scope: 'sa', group: 'SA taxes', label: 'Land tax', unit: '× schedule', min: 0, max: 4, step: 0.25, base: 1 },
];

export const baseline = () => Object.fromEntries(VARS.map(v => [v.key, v.base]));

// South Australian conveyance duty schedule.
const DUTY = [[0, 0, 0.01], [12000, 120, 0.02], [30000, 480, 0.03], [50000, 1080, 0.035], [100000, 2830, 0.04], [200000, 6830, 0.0425], [250000, 8955, 0.0475], [300000, 11330, 0.05], [500000, 21330, 0.055]];
export function stampDuty(price, env, firstHome, isNew) {
  if (firstHome && (env.fhbRelief === 'all' || (env.fhbRelief === 'new' && isNew))) return 0;
  let i = DUTY.length - 1;
  while (DUTY[i][0] > price) i--;
  return (DUTY[i][1] + (price - DUTY[i][0]) * DUTY[i][2]) * env.stampDuty;
}

// SA land tax on site value (investment property only). Thresholds ~2025-26.
export function landTax(siteValue, env) {
  const bands = [[833000, 0.005], [1338000, 0.01], [1946000, 0.02], [3116000, 0.024]];
  let tax = 0;
  for (let i = 0; i < bands.length; i++) {
    const [lo, r] = bands[i], hi = bands[i + 1]?.[0] ?? Infinity;
    if (siteValue > lo) tax += (Math.min(siteValue, hi) - lo) * r;
  }
  return tax * env.landTax;
}

// Resident individual income tax (2026-27 rates) plus Medicare levy.
function personTax(y) {
  let t = 0;
  if (y > 18200) t += (Math.min(y, 45000) - 18200) * 0.15;
  if (y > 45000) t += (Math.min(y, 135000) - 45000) * 0.30;
  if (y > 135000) t += (Math.min(y, 190000) - 135000) * 0.37;
  if (y > 190000) t += (y - 190000) * 0.45;
  return t + (y > 28000 ? y * 0.02 : 0);
}
export const netIncome = (gross, earners) => earners > 1 ? gross - personTax(gross * 0.62) - personTax(gross * 0.38) : gross - personTax(gross);
export const marginalRate = g => (g > 190000 ? 0.45 : g > 135000 ? 0.37 : g > 45000 ? 0.30 : 0.15) + 0.02;

export const monthlyPayment = (bal, annualPct, months) => {
  const r = annualPct / 1200;
  return r < 1e-9 ? bal / months : bal * r / (1 - Math.pow(1 + r, -months));
};
export const loanFromPayment = (pay, annualPct, months) => {
  const r = annualPct / 1200;
  return r < 1e-9 ? pay * months : pay * (1 - Math.pow(1 + r, -months)) / r;
};
