// What a good signalman would do next, worked out from the state of the box.
// With hints on, the page chalks these on the slate; the test bot simply does them.

import { cs, CA, TES, TOS, OBST, NOLAMP, CLOSE, SECTION, GEO, LINES, LOOP } from './data.js';

const LEV = { down: { dist: 1, home: 2, start: 3 }, up: { dist: 8, home: 7, start: 6 } };
export const leversFor = (line) => LEV[line];
const an = (s) => (/^[aeiou]/i.test(s) ? 'an ' : 'a ') + s;
const inAn = (n) => (n < 1.5 ? 'about a minute' : `about ${Math.round(n)} minutes`);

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

// the next train on the main line that you'll have to send on
export function nextToSend(w, line) {
  let best = null;
  for (const tr of w.trains) {
    if (tr.gone || tr.rem || tr.loop || tr.line !== line || tr.s >= GEO.hm.start) continue;
    if (w.row(tr).accepted == null) continue;
    if (!best || tr.s > best.s) best = tr;
  }
  return best;
}

// ---------- the loop: who goes first ----------
// seconds until a train could be at your home signal, if nothing holds it up
const etaHome = (w, e) => {
  const tr = w.trains.find((t) => t.entry === e && !t.gone);
  if (tr) return Math.max(0, (GEO.hm.home - tr.s) / Math.max(tr.C.vmax * 0.7, 1));
  return e.spawned ? Infinity : Math.max(0, e.spawnT - w.t) + (GEO.hm.home - e.s0) / vmaxOf(w, e);
};
const vmaxOf = (w, e) => ({ exp: 26, ord: 19, fit: 16, thr: 11, le: 17 })[e.cls];
// the first faster train coming up behind this one
export function chaser(w, tr) {
  let best = null;
  for (const e of w.entries) {
    if (e.line !== tr.line || e === tr.entry || vmaxOf(w, e) < tr.C.vmax + 2) continue;
    const t = w.trains.find((x) => x.entry === e);
    if (t ? t.gone || t.s >= tr.s || t.s > GEO.hm.home : e.spawned) continue;
    const eta = etaHome(w, e);
    if (!best || eta < best.eta) best = { e, eta };
  }
  return best;
}
const timeToClear = (tr) => (SECTION.adv[1] + tr.len - tr.s) / tr.C.vmax;

export function shouldLoop(w, tr) {
  if (!w.shift.loop || w.opts.noLoop || tr.line !== LOOP.line || tr.loop) return false;
  if (w.frame.get(4).rev && w.frame.get(2).rev) return true; // the road is set and he's on it
  if (tr.s > GEO.hm.home - 20) return false;
  if (w.loopTrain() || (tr.C.kind !== 'goods')) return false;
  const c = chaser(w, tr);
  return !!c && c.eta < timeToClear(tr) + 30;
}
export function shouldRelease(w, tr) {
  if (!tr.examined && !tr.tailLamp) return false;
  if (nextToSend(w, LOOP.line)) return false;
  const c = chaser(w, tr);
  return !c || c.eta > timeToClear(tr) + 40;
}

export function advice(w) {
  const out = [];
  const push = (pri, text, act, line) => out.push({ pri, text, act, line });
  const free = (n) => !w.frame.get(n).moving && !w.frame.blockers(n).length;
  for (const line of LINES) {
    const R = w.rear(line), A = w.adv(line), lv = LEV[line], f = w.frame;
    const Ln = line === 'down' ? 'Down' : 'Up';
    const hasLoop = w.shift.loop && line === LOOP.line;
    const tr0 = w.trains.find((t) => !t.gone && !t.rem && t.line === line && t.s > GEO.hm.home && !w.clearOfRear(t));

    // ----- trouble ahead: stop everything -----
    if (A.inb.stage === 'obst') {
      const n = [lv.dist, lv.home, hasLoop ? 5 : lv.start, lv.start].find((m) => f.get(m).rev);
      if (n) push(-2, `${A.name} rings 6: OBSTRUCTION. Something is on the line. Put your ${Ln} signals back to danger at once: ${lv.dist}, ${lv.home}, ${lv.start}.`, free(n) ? { lever: n } : null, line);
      if (!n && !A.awaiting(OBST)) push(4, `The line to ${A.name} is obstructed. Hold everything at danger until ${A.he} rings 2-1.`, null, line);
    }

    if (A.awaiting(OBST)) push(-1, `Acknowledge it: tap 6 to ${A.name}. Then send nothing until ${A.he} rings 2-1.`, { tap: A.side, code: OBST }, line);

    // ----- trains coming to you -----
    const o = R.offer;
    if (R.awaiting(CA)) push(0, R.name + ' is calling attention. Answer: tap ' + R.name + '\u2019s button once.', { tap: R.side, code: CA }, line);
    if (o && o.stage === 'ask' && R.awaiting(o.train.C.code)) {
      const c = o.train.C, lc = lineClearForRear(w, line);
      if (lc.ok) push(1, R.name + ' asks "Is line clear?" for ' + an(c.name.toLowerCase()) + ' (' + cs(c.code) + '). Your ' + Ln + ' line is clear: repeat ' + cs(c.code) + ' to accept it.', { tap: R.side, code: c.code }, line);
      else push(5, R.name + ' is offering ' + cs(c.code) + ', but you can\u2019t accept yet: ' + lc.why + '.', null, line);
    }
    if (o && o.stage === 'accepted' && w.handles[line] === 'LB') push(1, `Turn ${R.name}\u2019s handle to CLEAR, so ${R.he} can clear ${R.his} signals.`, { handle: line, pos: 'LC' }, line);
    if (R.awaiting(TES)) push(0, R.name + ': "Train entering section" (2). Acknowledge it: tap 2.', { tap: R.side, code: TES }, line);
    if (o && o.stage === 'sent' && !R.awaiting(TES) && w.handles[line] !== 'TOL') push(1, 'Turn ' + R.name + '\u2019s handle to ON LINE.', { handle: line, pos: 'TOL' }, line);
    if (o && o.stage === 'sent') {
      const tr = o.train, past = (s) => tr.gone || tr.tail > s + 5;
      if (past(GEO.hm.home) && (f.get(lv.dist).rev || f.get(lv.home).rev)) {
        const n = f.get(lv.dist).rev ? lv.dist : lv.home;
        if (free(n)) push(2, 'The whole train has passed your home signal. Put the signals back behind it: ' + lv.dist + ', then ' + lv.home + '.', { lever: n }, line);
      } else if (past(GEO.hm.start) && f.get(lv.start).rev && !f.get(lv.dist).rev) {
        push(2, 'It\u2019s past your starting signal: put ' + lv.start + ' back.', { lever: lv.start }, line);
      }
      const lampless = !tr.tailLamp && !tr.examined;
      const trouble = w.shift.trouble;
      if (w.clearOfRear(tr) && !f.get(lv.home).rev && !f.get(lv.home).moving && R.quiet && !R.awaiting(TES)) {
        if (tr.divided && w.trains.includes(tr.divided) && tr.examined) {
          push(3, `There are wagons left standing in ${R.name}\u2019s section. Give nothing until ${R.he} has them back.`, null, line);
        } else if (tr.examine && !tr.examined) {
          push(3, `${A.name} is stopping it to count the wagons. Don\u2019t ring 2-1 until you hear.`, null, line);
        } else if (lampless && tr.loop) {
          push(3, 'It stopped in the loop with no tail lamp. The guard will walk up and tell you why. Don\u2019t ring 2-1 yet.', null, line);
        } else {
          const text = trouble
            ? `Did you see its tail lamp? If you did, ring 2-1 to ${R.name}. If there was none, ring 9 to ${A.name} and give ${R.name} nothing.`
            : 'The whole train, tail lamp and all, is past, and your home signal is back at danger. Tell ' + R.name + ': "Train out of section", 2-1.';
          push(2, text, lampless ? { tap: A.side, code: NOLAMP } : { tap: R.side, code: TOS }, line);
        }
      }
    }
    if (!o && w.handles[line] !== 'LB' && !R.awaiting(TOS)) push(2, 'Put ' + R.name + '\u2019s handle back to BLOCKED.', { handle: line, pos: 'LB' }, line);

    // ----- trains you send on -----
    const M = nextToSend(w, line), inb = A.inb;
    if (A.awaiting(TOS)) push(0, A.name + ': "Train out of section" (2-1). Acknowledge it: tap 2-1.', { tap: A.side, code: TOS }, line);
    const L = hasLoop ? w.loopTrain() : null;
    const held = L && L.s < GEO.hm.start ? L : null;
    let T = M, needPoints = false;
    if (hasLoop) {
      const homeOff = f.get(2).rev || f.get(3).rev;
      const promised = (tr) => (inb.stage === 'accepted' || inb.stage === 'accepting' || inb.stage === 'refused') && !inb.train && cs(inb.desc) === cs(tr.C.code);
      // turn a slow one in
      if (M && (f.get(4).rev || !homeOff) && !held && !promised(M) && shouldLoop(w, M)) {
        const c = chaser(w, M);
        needPoints = true;
        T = null;
        const n = tr0 || M.s < SECTION.rear[0] ? 0 : !f.get(4).rev ? 4 : !f.get(2).rev ? 2 : 0;
        if (n && free(n)) push(2, `${an(c.e.cls === 'exp' ? 'express' : 'faster train')[0].toUpperCase()}${an(c.e.cls === 'exp' ? 'express' : 'faster train').slice(1)} is due behind this goods. Turn the goods into the loop and let it by: pull 4, then 2.`, { lever: n }, line);
      }
      if (held && (!M || promised(held))) {
        if (promised(held) || shouldRelease(w, held)) { T = held; needPoints = inb.stage === 'accepted' && !inb.train; } else {
          const c = chaser(w, held);
          if (c && held.standing) push(6, `The goods is waiting in the loop. ${c.e.cls === 'exp' ? 'The express' : 'A faster train'} is due in ${inAn(c.eta / 60)}; send the goods on after it.`, null, line);
        }
      }
      // out of the loop and away: signal back, then the points
      if (f.get(5).rev && !(L && L.s < GEO.hm.start) && free(5) && !w.onPoints()) push(2, 'It\u2019s clear of the loop: put 5 back, then 4.', { lever: 5 }, line);
      else if (f.get(4).rev && !needPoints && free(4)) push(2, 'Set the points back for the main line: lever 4.', { lever: 4 }, line);
    }
    if (T) {
      const r = w.row(T), c = T.C, loop = T === held;
      if (inb.stage === 'idle' && !A.awaiting(CA) && A.quiet && !w.taps[A.side].busy && !inb.train && A.handle === 'LB') {
        push(3, 'Offer the ' + c.short.toLowerCase() + ' on to ' + A.name + '. First call attention: tap 1 to ' + A.name + '.', { tap: A.side, code: CA }, line);
      }
      if (inb.stage === 'ca') push(1, A.name + ' has answered. Now ask "Is line clear?" for ' + an(c.name.toLowerCase()) + ': tap ' + cs(c.code) + '.', { tap: A.side, code: c.code }, line);
      if (inb.stage === 'refused') push(5, `${A.name} hasn\u2019t accepted yet: ${A.his} line isn\u2019t clear. ${A.he[0].toUpperCase() + A.he.slice(1)}\u2019ll repeat your code when it is.`, null, line);
      const ok = (inb.stage === 'accepted' || inb.stage === 'insection') && !inb.train;
      if (loop && ok) {
        const want = !f.get(4).rev ? 4 : !f.get(5).rev ? 5 : 0;
        if (want && free(want)) push(2, `${A.name} has accepted. Let the goods out of the loop: pull 4, then 5.`, { lever: want }, line);
      } else if (!loop && r.passed == null && T.s < GEO.hm.home) {
        if (ok) {
          const want = [lv.start, lv.home, lv.dist].find((n) => !f.get(n).rev);
          if (want && free(want)) push(2, A.name + ' has accepted. Clear your ' + Ln + ' signals: pull ' + lv.start + ', then ' + lv.home + ', then ' + lv.dist + '.', { lever: want }, line);
        } else if (inb.stage !== 'obst' && T.s > GEO.hm.dist - 900 && !f.get(lv.home).rev && !w.occupied(line, GEO.hm.home, GEO.hm.start + 10)) {
          push(4, A.name + ' hasn\u2019t accepted yet. You may pull your home (' + lv.home + ') to bring the train up to your starting signal, but leave ' + lv.start + ' and ' + lv.dist + '.', { lever: lv.home, optional: true }, line);
        }
      } else if (!loop && ok && T.s >= GEO.hm.home && !f.get(lv.start).rev && free(lv.start)) {
        push(2, `${A.name} has accepted. Pull ${lv.start} and let it go.`, { lever: lv.start }, line);
      }
    }
    const tp = w.lastPassed(line);
    if (tp && !tp.gone && w.row(tp).tesOut == null && tp.s < SECTION.adv[1] && inb.stage === 'accepted' && !A.awaiting(TOS)) {
      push(1, 'It has passed your box: tell ' + A.name + ' "Train entering section", 2.', { tap: A.side, code: TES }, line);
    }
  }
  if (w.closing) for (const side of ['west', 'east']) {
    if (!w.nb[side].closed && w.nb[side].quiet) push(3, `The last train has gone. Ring 7-5-5 to ${w.nb[side].name}: this box is closing.`, { tap: side, code: CLOSE }, 'down');
  }
  out.sort((a, b) => a.pri - b.pri);
  return out;
}
