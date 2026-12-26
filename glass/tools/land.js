// where each colour lands for a given arrangement: node land.js <plateId> '<pieces json>' x0 y0 x1 y1 [step]
const { O, PLATES, scan } = require('./lib.js');
const [id, js, x0, y0, x1, y1, st] = process.argv.slice(2);
const p = PLATES.find((q) => q.id === id), pieces = JSON.parse(js);
const reg = [x0, y0, x1, y1].map(Number), step = +(st || 6);
for (const want of ['red', 'green', 'blue', 'white']) {
  const pts = scan(Object.assign({}, p, { targets: [] }), pieces, want, reg, step, 12).filter((q) => q.ok && q.f > 0);
  pts.sort((a, b) => b.f - a.f);
  console.log(want.padEnd(6), pts.slice(0, 4).map((q) => `(${q.x},${q.y}) ${q.f.toFixed(3)}`).join('  ') || '-');
}
