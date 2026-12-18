// A player who only does what the plate's words say. Can they make every figure?
const load = require('./load');
(async () => { const W = await load(); const nf = W.init(60); const HZ = W.hz_per(); const figs = [];
  for (let f = 0; f < nf; f++) { figs.push(2 * f); if (W.fam_twin(f) >= 0) figs.push(2 * f + 1); }
  let ok = 0;
  for (const tgt of figs) {
    W.set_target(tgt); let aim = 330, bow = [1, 0.1], finger = null, shown = 0, made = -1, t = 0, log = {};
    W.sprinkle(9000); W.set_env(0); W.reset_found();
    const apply = () => { W.set_pitch(aim / HZ); W.set_bow(bow[0], bow[1]); W.set_finger(0, finger ? finger[0] : 0, finger ? finger[1] : 0, finger ? 1 : 0); W.solve(); };
    apply();
    for (t = 0; t < 60 * 120 && made !== tgt; t++) {
      W.step(1 / 60, 1); const r = W.check(1 / 60); if (r === tgt) made = r;
      if (t % 6) continue;                       // a person reacts ten times a second
      const gd = W.guide(); log[gd] = (log[gd] || 0) + 1;
      if (gd === 10 || gd === 20) { aim *= Math.pow(2, 15 / 1200); apply(); }
      if (gd === 11 || gd === 21) { aim /= Math.pow(2, 15 / 1200); apply(); }
      if (gd === 12) { bow = [Math.sign(bow[0]) || 1, Math.sign(bow[1]) || 1]; apply(); }
      if (gd === 13) { bow = Math.abs(bow[0]) === 1 ? [bow[0], 0] : [0, bow[1]]; apply(); }
      if ((gd === 14 || gd === 16) && !shown) { shown = 1; W.hint(tgt); bow = [W.hint_bx(), W.hint_by()]; finger = W.hint_finger() ? [W.hint_fx(), W.hint_fy()] : null; apply(); }
    }
    if (made === tgt) ok++;
    console.log(String(tgt).padStart(2), made === tgt ? 'made in ' + (t / 60).toFixed(1) + 's' : 'NOT MADE', 'aim', Math.round(aim), 'bow', bow.map(v => v.toFixed(2)).join(','), finger ? 'finger' : '', JSON.stringify(log));
  }
  console.log(ok + ' of ' + figs.length + ' made by following the words');
})();
