// Print every level: sheet, target, the solution, and how crowded the search is.
global.window = {};
require('../js/levels.js');
const C = require('../js/engine.js');
const ids = process.argv.slice(2);
for (const ch of window.CREASE_LEVELS) for (const L of ch.levels) {
  if (ids.length && !ids.includes(L.id)) continue;
  const st = C.fromSpec(L.spec);
  const res = C.explore(st, L.par);
  let atPar = 0; for (const r of res.values()) if (r.depth === L.par) atPar++;
  const back = typeof L.spec.back === 'string' ? L.spec.back : L.spec.back.join('/');
  console.log(`\n== ${L.id} ${L.name}  par ${L.par}  (${atPar} different results at ${L.par} folds, ${C.moves(st).length} first moves)`);
  console.log('  front ' + L.spec.front.join('/') + '   back ' + back + (L.spec.stones ? '   stones ' + JSON.stringify(L.spec.stones) : ''));
  console.log('  make  ' + L.target.join('/'));
  let s = st;
  for (const m of L.sol) { s = C.fold(s, m.axis, m.line, m.side); console.log('   ' + (m.axis === 'x' ? 'vert' : 'horz') + ' @' + m.line + (m.side < 0 ? ' lo→' : ' hi→') + '  ' + C.visibleKey(s)); }
}
