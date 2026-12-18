const load = require('./load');
(async () => { const W = await load(); const nf = W.init(60); const figs = [];
  for (let f = 0; f < nf; f++) { figs.push(2 * f); if (W.fam_twin(f) >= 0) figs.push(2 * f + 1); }
  let bad = 0;
  for (const g of figs) {
    let t0 = performance.now(); W.hint(g); const ms = performance.now() - t0; const fing = W.hint_finger();
    W.set_bow(W.hint_bx(), W.hint_by()); W.set_finger(0, W.hint_fx(), W.hint_fy(), fing);
    W.set_pitch(W.fam_omega(g >> 1)); W.solve(); W.sprinkle(9000); W.set_env(0); W.reset_found();
    let found = -9, at = 0; for (let t = 0; t < 600 && found < 0; t++) { W.step(1 / 60, 1); const r = W.check(1 / 60); if (r >= 0) { found = r; at = t / 60; } }
    if (found !== g) bad++;
    console.log(String(g).padStart(2), 'bow', W.hint_bx().toFixed(2), W.hint_by().toFixed(2), fing ? 'finger ' + W.hint_fx().toFixed(2) + ',' + W.hint_fy().toFixed(2) : '', found === g ? 'ok ' + at.toFixed(1) + 's' : 'FAIL ' + found + ' status ' + W.status(), 'hint ' + ms.toFixed(0) + 'ms');
    W.set_finger(0, 0, 0, 0); }
  console.log(figs.length, 'figures,', bad, 'failed');
})();
