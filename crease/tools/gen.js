// Explore a sheet and list candidate targets by minimum folds.
// usage: node tools/gen.js <specJSON> <maxDepth> [wantDepth] [limit]
const C = require('../js/engine.js');
const spec = JSON.parse(process.argv[2]);
const maxD = +process.argv[3] || 4;
const want = process.argv[4] ? +process.argv[4] : null;
const limit = +process.argv[5] || 12;

const start = C.fromSpec(spec);
const t0 = Date.now();
const res = C.explore(start, maxD);
const byDepth = {};
for (const [k, r] of res) (byDepth[r.depth] = byDepth[r.depth] || []).push([k, r]);
console.log('explored in', Date.now() - t0, 'ms;', res.size, 'views');
for (const d of Object.keys(byDepth)) console.log(' depth', d, ':', byDepth[d].length);

const score = ([k, r]) => {
  const cells = k.replace(/[\/.]/g, '');
  const colours = new Set(cells).size;
  const holes = (k.match(/\./g) || []).length;
  return colours * 3 + Math.min(cells.length, 9) * 0.5 + holes * 0.6 - Math.log2(r.ways + 1);
};
const list = (want != null ? byDepth[want] || [] : [].concat(...Object.values(byDepth)))
  .sort((a, b) => score(b) - score(a)).slice(0, limit);
for (const [k, r] of list) {
  console.log('\n--- depth', r.depth, 'ways', r.ways, 'score', score([k, r]).toFixed(1));
  console.log(k.split('/').map(s => '   ' + s).join('\n'));
  console.log('   path', JSON.stringify(r.path));
}
