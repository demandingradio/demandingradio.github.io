// What a good signalman would do next, worked out from the state of the box.
// Trainee mode shows these as notes on the slate; the test bot simply does them.

import { CLASSES, cs, ceq, CA, TES, TOS, SECTION, GEO, LINES } from './data.js';

const LEV = { down: { dist: 1, home: 2, start: 3 }, up: { dist: 8, home: 7, start: 6 } };
export const leversFor = (line) => LEV[line];
const an = (s) => (/^[aeiou]/i.test(s) ? 'an ' : 'a ') + s;

export function lineClearForRear(w, line) {
  if (w.occupied(line, SECTION.rear[0], SECTION.rear[1])) {
    const tr = w.trains.find((t) => t.line === line && !t.gone && t.s > SECTION.rear[0] && t.tail < SECTION.rear[1]);
    if (tr && tr.tail > GEO.hm.home) return { ok: false, why: 'the last train hasn\u2019t passed your clearing point yet' };
    return { ok: false, why: 'there is still a train in the section' };
  }
  const o = w.rear(line).offer;
  if (o && o.stage === 'sent') return { ok: false, why: 'you haven\u2019t given "train out of section" for the last one' };
  if (w.frame.get(LEV[line].home).rev) return { ok: false, why: 'your home signal is off; put it back first' };
  return { ok: true };
}

// the next train you'll have to send on, on this line
export function nextToSend(w, line) {
  let best = null;
  for (const tr of w.trains) {
    if (tr.gone || tr.line !== line || tr.s >= GEO.hm.start) continue;
    const r = w.row(tr);
    if (r.accepted == null) continue;
    if (!best || tr.s > best.s) best = tr;
  }
  return best;
}

export function advice(w) {
  const out = [];
  const push = (pri, text, act, line) => out.push({ pri, text, act, line });
  for (const line of LINES) {
    const R = w.rear(line), A = w.adv(line), lv = LEV[line], f = w.frame;
    const Ln = line === 'down' ? 'Down' : 'Up';
    // ----- trains coming to you -----
    const o = R.offer;
    if (R.awaiting(CA)) push(0, R.name + ' is calling attention. Answer it: tap ' + R.name + '\u2019s tapper once.', { tap: R.side, code: CA }, line);
    if (o && o.stage === 'ask' && R.awaiting(o.train.C.code)) {
      const c = o.train.C, lc = lineClearForRear(w, line);
      if (lc.ok) push(1, R.name + ' asks "Is line clear?" for ' + an(c.name.toLowerCase()) + ' (' + cs(c.code) + '). Your ' + Ln + ' line is clear: repeat ' + cs(c.code) + ' to accept it.', { tap: R.side, code: c.code }, line);
      else push(5, R.name + ' is offering ' + cs(c.code) + ', but you can\u2019t accept yet: ' + lc.why + '.', null, line);
    }
    if (o && o.stage === 'accepted' && w.handles[line] === 'LB') push(1, 'Turn ' + R.name + '\u2019s handle to LINE CLEAR, so he can clear his signals.', { handle: line, pos: 'LC' }, line);
    if (R.awaiting(TES)) push(0, R.name + ': "Train entering section" (2). Acknowledge it: tap 2.', { tap: R.side, code: TES }, line);
    if (o && o.stage === 'sent' && !R.awaiting(TES) && w.handles[line] !== 'TOL') push(1, 'Turn ' + R.name + '\u2019s handle to TRAIN ON LINE.', { handle: line, pos: 'TOL' }, line);
    if (o && o.stage === 'sent') {
      const tr = o.train, past = (s) => tr.gone || tr.tail > s + 5;
      if (past(GEO.hm.home) && (f.get(lv.dist).rev || f.get(lv.home).rev)) {
        const n = f.get(lv.dist).rev ? lv.dist : lv.home;
        push(2, 'The tail lamp has passed your home signal. Put the signals back behind it: ' + lv.dist + ', then ' + lv.home + '.', { lever: n }, line);
      } else if (past(GEO.hm.start) && f.get(lv.start).rev && !f.get(lv.dist).rev) {
        push(2, 'It\u2019s past your starting signal: put ' + lv.start + ' back.', { lever: lv.start }, line);
      }
      if (past(SECTION.rear[1]) && !f.get(lv.home).rev && !f.get(lv.home).moving && R.quiet && !R.awaiting(TES)) {
        push(2, 'The whole train, tail lamp and all, is past your clearing point and your home signal is back at danger. Tell ' + R.name + ': "Train out of section", 2-1.', { tap: R.side, code: TOS }, line);
      }
    }
    if (!o && w.handles[line] !== 'LB' && !R.awaiting(TOS)) push(2, 'Put ' + R.name + '\u2019s handle back to LINE BLOCKED.', { handle: line, pos: 'LB' }, line);

    // ----- trains you send on -----
    const T = nextToSend(w, line), inb = A.inb;
    if (A.awaiting(TOS)) push(0, A.name + ': "Train out of section" (2-1). Acknowledge it: tap 2-1.', { tap: A.side, code: TOS }, line);
    if (T) {
      const r = w.row(T), c = T.C;
      if (inb.stage === 'idle' && !A.awaiting(CA) && A.quiet && !w.taps[A.side].busy && (!A.inb.train)) {
        if (A.handle === 'LB') push(3, 'Offer the ' + c.short.toLowerCase() + ' on to ' + A.name + '. First call attention: tap 1 on ' + A.name + '\u2019s tapper.', { tap: A.side, code: CA }, line);
      }
      if (inb.stage === 'ca') push(1, A.name + ' has answered. Now ask "Is line clear?" for ' + an(c.name.toLowerCase()) + ': tap ' + cs(c.code) + '.', { tap: A.side, code: c.code }, line);
      if (inb.stage === 'refused') push(5, A.name + ' hasn\u2019t accepted yet: his line isn\u2019t clear. He\u2019ll repeat your code when it is.', null, line);
      const ok = inb.stage === 'accepted' || inb.stage === 'insection';
      if (r.passed == null && T.s < GEO.hm.home) {
        if (ok) {
          const want = [lv.start, lv.home, lv.dist].find((n) => !f.get(n).rev);
          if (want && !f.get(want).moving) push(2, A.name + ' has accepted. Clear your ' + Ln + ' signals: pull ' + lv.start + ', then ' + lv.home + ', then ' + lv.dist + '.', { lever: want }, line);
        } else if (T.s > GEO.hm.dist - 900 && !f.get(lv.home).rev && !w.occupied(line, GEO.hm.home, GEO.hm.start + 10)) {
          push(4, A.name + ' hasn\u2019t accepted yet. You may pull your home (' + lv.home + ') to bring the train up to your starting signal, but keep ' + lv.start + ' and ' + lv.dist + ' on.', { lever: lv.home, optional: true }, line);
        }
      }
    }
    const tp = w.lastPassed(line);
    if (tp && !tp.gone && w.row(tp).tesOut == null && tp.s < SECTION.adv[1] && (inb.stage === 'accepted') && !A.awaiting(TOS)) {
      push(1, 'It has passed your box: tell ' + A.name + ' "Train entering section", 2.', { tap: A.side, code: TES }, line);
    }
  }
  out.sort((a, b) => a.pri - b.pri);
  return out;
}
