// Carriage, the mice: what's written on the screen while you skate: your cool points, the line of tricks you're in the middle of and what it's worth,
// the needle for your balance, and the name of the trick in the slow leap. The adding up is in mice-score.js.
// Your best line, and your best in each car's tunnel, are kept under carriage_skate.
import { makeScore } from './mice-score.js';
import { clamp, damp } from './util.js';

const KEPT = 'carriage_skate', tidy = (n) => Math.round(n).toLocaleString('en'), DARK = '0 2px 0 rgba(0,0,0,.55), 0 0 14px rgba(0,0,0,.7)';
const LOOK = `
#mice-hud { position: fixed; inset: 0; pointer-events: none; z-index: 4; color: #fbf0dc; font: bold 22px/1.15 Georgia, "Times New Roman", serif; opacity: 0; transition: opacity .25s; }
#mice-hud.on { opacity: 1; } #mice-hud > * { position: absolute; text-shadow: ${DARK}; -webkit-text-stroke: 7px #24130a; paint-order: stroke fill; stroke-linejoin: round; }
#mice-say, #mice-sum { left: 50%; text-align: center; width: max-content; max-width: 92vw; opacity: 0; transition: opacity .2s; font-variant-numeric: lining-nums; }
#mice-say { bottom: 17%; transform: translateX(-50%); font-size: 26px; } #mice-say.on, #mice-sum.on { opacity: 1; } #mice-hud .did { color: #ffc65c; } #mice-hud .off { color: #ffb29c; } #mice-say.off { font-size: 20px; }
#mice-sum { bottom: 11%; transform: translateX(-50%); white-space: pre; } #mice-sum.did { font-size: 38px; }
#mice-total { left: 26px; top: 46px; } #mice-total b { display: block; font-size: 40px; font-variant-numeric: tabular-nums lining-nums; transform-origin: 0 60%; } #mice-total span { display: block; font: 15px/1.4 Georgia, serif; color: #ecd9b4; -webkit-text-stroke-width: 5px; }
#mice-total.bump b { animation: mice-bump .45s ease-out; } #mice-say.tick { animation: mice-tick .22s ease-out; }
@keyframes mice-bump { 25% { transform: scale(1.28); color: #ffc65c; } } @keyframes mice-tick { 30% { transform: translate(-50%, -4px) scale(1.07); } }
#mice-hint { left: 50%; top: 62%; transform: translateX(-50%); font-size: 24px; opacity: 0; transition: opacity .12s; } #mice-hint.on { opacity: 1; }
#mice-big { left: 50%; top: 2.5%; transform: translate(-50%, 14px) scale(.86); font-size: min(84px, 11vw); font-style: italic; color: #ffc65c; white-space: nowrap; opacity: 0; transition: opacity .5s, transform 1.4s cubic-bezier(.1,.8,.2,1); -webkit-text-stroke-width: 12px !important; } #mice-big.on { opacity: 1; transform: translate(-50%, 0) scale(1); }
#mice-bal { left: 50%; top: 22%; width: 220px; height: 110px; margin-left: -110px; opacity: 0; transition: opacity .15s; --warn: 0; } #mice-bal.on { opacity: 1; } #mice-bal.up { transform: rotate(90deg); left: 66%; top: 40%; }
#mice-bal::before { content: ""; position: absolute; inset: 0; border-radius: 110px 110px 0 0; border: 7px solid color-mix(in srgb, #ff5a3c calc(var(--warn) * 100%), rgba(251,240,220,.75)); border-bottom: 0; clip-path: polygon(0 0, 100% 0, 100% 62%, 0 62%); }
#mice-pin { position: absolute; left: 50%; bottom: 0; width: 6px; height: 104px; margin-left: -3px; transform-origin: 50% 100%; } #mice-pin::before { content: ""; position: absolute; top: -6px; left: -7px; width: 20px; height: 20px; border-radius: 50%; background: #ffc65c; border: 3px solid #2a170c; }`;
const WHY = { flip: 'landed before the board came round', sideways: 'landed sideways', rail: 'lost your balance', manual: 'lost your balance', hard: 'too far down' };

export function makeHud() {
  let kept = { line: 0, cars: {} }; try { kept = { ...kept, ...JSON.parse(localStorage.getItem(KEPT)) }; } catch (e) { /* none kept */ }
  const keep = () => { try { localStorage.setItem(KEPT, JSON.stringify(kept)); } catch (e) { /* full, or private */ } };
  const box = document.createElement('div'), style = document.createElement('style'); style.textContent = LOOK; document.head.append(style); box.id = 'mice-hud';
  box.innerHTML = '<div id="mice-total"><b>0</b><span>cool points</span><span></span></div><div id="mice-bal"><div id="mice-pin"></div></div><div id="mice-big"></div><div id="mice-say"></div><div id="mice-sum"></div><div id="mice-hint"></div>'; document.body.append(box);
  const [total, bal, big, say, sum, hint] = box.children, pin = bal.firstChild, num = total.children[0], best = total.children[2], points = makeScore(), P = points.P;
  let shown = 0, sayT = 0, sumT = 0, bigT = 0, timesWas = 1, stay = 0, hintT = 0, car = 0, seen = false, wrote = '';
  const again = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }, set = (el, text, cls) => { if (el.textContent !== text) el.textContent = text; if (el.className !== cls) el.className = cls; };
  const line = (n) => (n.length > 6 ? '…  +  ' : '') + n.slice(-6).join('  +  '), tell = (text, long, cls = '') => { set(say, text, 'on ' + cls); sayT = long; };
  const wasBest = () => { best.textContent = kept.cars[car] ? 'best here ' + tidy(kept.cars[car]) : ''; };
  return {
    points, kept,
    start(k) { car = k; points.clear(); P.total = shown = 0; P.best = kept.line; P.worn.clear(); stay = 0; sayT = sumT = bigT = 0; wasBest(); },
    // what the skater says has happened. gives how cool it was, if that was a line landed
    hear(e) {
      const r = points.hear(e), names = (e.names || []).filter((q) => !(q === 'Ollie' && e.names.length > 1));
      if (e.what === 'done' && names.length) tell(line(names), 1.6, 'did'); if (e.what === 'bail') tell(WHY[e.why], 1.6, 'off'); if (!r) return -2;
      if (r.lost) { set(sum, 'lost ' + tidy(r.lost), 'on off'); sumT = 1.6; return -2; }
      set(sum, '+' + tidy(r.got) + (r.word ? '   ' + r.word : ''), 'on did'); sumT = 1.6 + Math.max(0, r.level) * 0.25; again(total, 'bump'); if (r.best) { kept.line = r.got; keep(); } return r.level;
    },
    big(name) { big.textContent = name; void big.offsetWidth; big.className = 'on'; bigT = 2.6; },
    // out at the end: what you got
    end() { if (!(P.total > 0)) return; const top = P.total > (kept.cars[car] || 0); if (top) { kept.cars[car] = P.total; keep(); } stay = 4.5; bal.className = ''; set(say, '', ''); wasBest(); best.textContent = top ? 'your best in this tunnel' : best.textContent; },
    // S: the skater, or null when you're not skating. on: whether it should be showing at all
    frame(dt, S, on) {
      stay = Math.max(0, stay - dt); const show = on && (!!S || stay > 0); if (show !== seen) { seen = show; box.className = show ? 'on' : ''; } if (!show && !S) return;
      if (S) points.step(S, dt); shown = Math.abs(P.total - shown) < 1 ? P.total : damp(shown, P.total, 9, dt); const n = tidy(shown); if (n !== wrote) num.textContent = wrote = n;
      sumT -= dt; if (P.open && points.sum() > 0) { set(sum, tidy(P.base) + (P.times > 1 ? '  ×  ' + P.times : ''), 'on'); sumT = 0.1; if (P.times > timesWas) again(say, 'tick'); } else if (sumT <= 0) set(sum, sum.textContent, ''); timesWas = P.open ? P.times : 1;
      if (S && S.names.length && S.mode !== 'bail') { const l = S.names.filter((q) => !(q === 'Ollie' && (S.names.length > 1 || S.trick))); if (S.trick && !S.leap) l.push(S.trick.name); if (l.length) tell(line(l), 0.6, say.classList.contains('tick') ? 'tick' : ''); }
      const by = !!S && S.hole && S.mode !== 'slip'; if (by) { hint.textContent = 'W: into the hole'; hint.className = 'on'; hintT = 0.35; } else if ((hintT -= dt) <= 0 && hint.className) hint.className = '';
      sayT -= dt; if (sayT <= 0) set(say, say.textContent, ''); bigT -= dt; if (bigT <= 0) set(big, big.textContent, '');
      const tip = S && !S.leap && (S.mode === 'grind' || S.manual); { const c = tip ? (S.manual ? 'on up' : 'on') : ''; if (bal.className !== c) bal.className = c; }
      if (tip) { pin.style.transform = `rotate(${S.bal * 58 * (S.manual ? -1 : 1)}deg)`; bal.style.setProperty('--warn', String(clamp((Math.abs(S.bal) - 0.45) * 2, 0, 1))); }
    },
  };
}
