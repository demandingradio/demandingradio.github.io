// The world: the line, its signals, the trains and their drivers, your lever frame and block
// handles, and the rules. Pure simulation: no drawing, no sound. The view reads it; events in
// w.ev tell the view and the sound what just happened.

import {
  CLASSES, trainLength, WAGON_LEN, VAN_LEN,
  GEO, SECTION, LINES, LEVERS, LOCKING, LEVERS_LOOP, LOCKING_LOOP, LOOP, NEIGHBOURS,
} from './data.js';
import { TapReader } from './bells.js';
import { Neighbour } from './neighbour.js';

function mulberry(a) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const LEVER_TIME = 0.55;

export class Frame {
  constructor(w) {
    this.w = w;
    this.locking = w.shift.loop ? LOCKING_LOOP : LOCKING;
    this.levers = (w.shift.loop ? LEVERS_LOOP : LEVERS).map((l) => ({
      ...l, rev: false, moving: false, pos: 0, dir: 0,
      sig: l.kind === 'spare' || l.kind === 'points' ? null : l.line + '.hm.' + l.kind,
    }));
  }
  get(n) { return this.levers[n - 1]; }
  // levers holding this one where it is
  blockers(n) {
    const L = this.get(n), K = this.locking[n] || {};
    const off = (m) => this.get(m).rev || this.get(m).moving;
    if (K.free) {
      const held = K.free.filter(off);
      return held.length ? held : L.kind === 'points' && this.w.onPoints() ? ['train'] : [];
    }
    if (!L.rev) {
      return [
        ...(K.needs || []).filter((m) => !this.get(m).rev || this.get(m).moving),
        ...(K.clear || []).filter(off),
        ...(K.still || []).filter((m) => this.get(m).moving),
      ];
    }
    return Object.keys(this.locking).map(Number).filter((m) => (this.locking[m].needs || []).includes(n) && off(m));
  }
  throw(n) {
    const L = this.get(n);
    if (!L || L.moving) return { ok: false, busy: true };
    const b = this.blockers(n);
    if (b.length) {
      this.w.emit({ type: 'locked', n, blockers: b });
      return { ok: false, blockers: b };
    }
    L.moving = true;
    L.dir = L.rev ? -1 : 1;
    if (L.dir < 0) {
      L.rev = false;
      if (L.sig) this.w.setSignal(L.sig, false);
    }
    this.w.emit({ type: 'lever', n, dir: L.dir, phase: 'start' });
    return { ok: true };
  }
  tick(dt) {
    for (const L of this.levers) {
      if (!L.moving) continue;
      L.pos += (L.dir * dt) / LEVER_TIME;
      if (L.pos >= 1 || L.pos <= 0) {
        L.pos = L.pos >= 1 ? 1 : 0;
        L.moving = false;
        if (L.dir > 0) {
          L.rev = true;
          if (L.sig) this.w.setSignal(L.sig, true);
        }
        this.w.emit({ type: 'lever', n: L.n, dir: L.dir, phase: 'end' });
      }
    }
  }
}

let TRAIN_ID = 1;

export class Train {
  constructor(w, entry, s0) {
    this.id = TRAIN_ID++;
    this.entry = entry;
    this.cls = entry.cls;
    this.C = CLASSES[entry.cls];
    this.line = entry.line;
    this.len = trainLength(this.C);
    this.s = s0;
    this.v = this.C.vmax;
    this.caution = null;
    this.standing = false;
    this.react = null;
    this.standT = 0;
    this.whistleAt = null;
    this.tailLamp = !entry.lampOut;
    this.examine = false;   // the box in advance has been told to stop it and look it over
    this.examined = false;
    this.examT = 0;
    this.loop = false;      // on the loop road
    this.spawnT = entry.spawnT;
    this.ideal = (GEO.exit + this.len - s0) / this.C.vmax;
    this.label = entry.label;
    this.gone = false;
    this.lost = 0; // seconds lost so far
    this.seed = w.rand();
  }
  get tail() { return this.s - this.len; }
}

export class World {
  constructor(shift, opts = {}) {
    this.shift = shift;
    this.opts = opts;
    this.rand = mulberry(opts.seed != null ? opts.seed : 7);
    this.t = 0;
    this.ev = [];
    this.lines = [];        // the train register's log of bells, in order
    this.sayings = [];      // what the neighbours say (ticker)
    this.breaches = [];
    this.over = null;
    this.weather = shift.weather || 'clear';
    this.sight = { fog: 170, rain: 330, snow: 260 }[this.weather] || 450;
    this.frame = new Frame(this);
    this.handles = { down: 'LB', up: 'LB' };
    this.sigs = {};
    this.lineSigs = { down: [], up: [] };
    for (const line of LINES) {
      for (const owner of ['rear', 'hm', 'adv']) {
        for (const kind of owner === 'hm' && line === LOOP.line && shift.loop ? ['dist', 'home', 'start', 'loop'] : ['dist', 'home', 'start']) {
          const g = { id: line + '.' + owner + '.' + kind, line, owner, kind, s: GEO[owner][kind === 'loop' ? 'start' : kind], off: false, arm: 0 };
          this.sigs[g.id] = g;
          this.lineSigs[line].push(g);
        }
      }
      this.lineSigs[line].sort((a, b) => a.s - b.s);
    }
    const men = shift.men || {};
    this.nb = {
      west: new Neighbour(this, { ...NEIGHBOURS.west, ...men.west }),
      east: new Neighbour(this, { ...NEIGHBOURS.east, ...men.east }),
    };
    this.notes = [...(shift.notes || [])];
    this.slips = 0;         // codes the neighbours couldn't read
    this.closing = false;
    this.taps = { west: new TapReader(), east: new TapReader() };
    this.trains = [];
    this.rows = [];
    this.realtimeUntil = 0;
    this.tolDue = { down: null, up: null };
    this.done = [];
    this.entries = (shift.trains || []).map((e, i) => this.makeEntry(e, i)).sort((a, b) => a.spawnT - b.spawnT);
    this.makeTrouble(shift.trouble || {});
  }

  // Which trains go wrong is drawn afresh each time the shift is worked.
  makeTrouble(k) {
    const n = this.entries.length;
    const pick = (ok) => {
      const from = this.entries.filter((e, i) => i > 1 && i < n - 1 && !e.lampOut && !e.divides && !e.obst && ok(e));
      return from.length ? from[Math.floor(this.rand() * from.length)] : null;
    };
    for (let i = 0; i < (k.divide || 0); i++) { const e = pick((x) => x.cls === 'thr' || x.cls === 'fit'); if (e) e.divides = true; }
    for (let i = 0; i < (k.lamp || 0); i++) { const e = pick(() => true); if (e) e.lampOut = true; }
    for (let i = 0; i < (k.obst || 0); i++) { const e = pick((x) => x.cls === 'exp' || x.cls === 'ord'); if (e) e.obst = true; }
  }

  makeEntry(e, i) {
    const C = CLASSES[e.cls];
    const s0 = GEO.rear.dist - C.vmax * 95;
    const late = e.late != null ? e.late : Math.round((this.rand() * 4 - 1) * 60);
    return {
      ...e, i, s0, late,
      spawnT: e.at - (0 - s0) / C.vmax + late,
      spawned: false,
    };
  }

  emit(e) { e.t = this.t; this.ev.push(e); }
  say(side, text) {
    const nb = this.nb[side];
    const s = { t: this.t, side, who: nb.name, text: nb.name + ' ' + text };
    this.sayings.push(s);
    this.emit({ type: 'say', ...s });
  }
  bellLog(side, dir, code) {
    this.lines.push({ t: this.t, side, dir, code });
    this.emit({ type: 'code', side, dir, code });
  }
  wantRealtime(secs) { this.realtimeUntil = Math.max(this.realtimeUntil, this.t + secs); }
  breach(sev, text, train) {
    const b = { t: this.t, sev, text, train: train ? train.id : null };
    this.breaches.push(b);
    this.emit({ type: 'breach', b });
  }
  rear(line) { return line === 'down' ? this.nb.west : this.nb.east; }
  adv(line) { return line === 'down' ? this.nb.east : this.nb.west; }
  row(train) {
    if (!train) return null;
    let r = this.rows.find((x) => x.id === train.id);
    if (!r) {
      r = { id: train.id, line: train.line, cls: train.cls, label: train.label, booked: train.entry.at, train };
      this.rows.push(r);
    }
    return r;
  }
  // the stretches of the main line a train is standing on (a train in the loop leaves it clear)
  spans(tr) {
    if (!tr.loop) return [[tr.tail, tr.s]];
    const out = [];
    if (tr.tail < LOOP.in) out.push([tr.tail, Math.min(tr.s, LOOP.in)]);
    if (tr.s > LOOP.out) out.push([Math.max(tr.tail, LOOP.out), tr.s]);
    return out;
  }
  inLoop(tr) { return tr.loop && tr.s > LOOP.in && tr.tail < LOOP.out; }
  loopTrain() { return this.trains.find((t) => !t.gone && this.inLoop(t)) || null; }
  onPoints() {
    return this.trains.some((t) => !t.gone && t.line === LOOP.line
      && ((t.s > LOOP.in - 10 && t.tail < LOOP.in + 40) || (t.s > LOOP.out - 8 && t.tail < LOOP.out + 38)));
  }
  occupied(line, a, b, except = null) {
    return this.trains.some((tr) => tr !== except && !tr.gone && tr.line === line && this.spans(tr).some(([p, q]) => q > a && p < b));
  }
  // the whole train is out of the way of anything the box in rear may send
  clearOfRear(tr) {
    if (tr.gone || tr.tail >= SECTION.rear[1]) return true;
    return tr.loop && tr.tail > LOOP.in + 40 && !this.frame.get(4).rev && !this.frame.get(4).moving;
  }
  lastPassed(line) {
    let best = null;
    for (const tr of this.trains) if (!tr.rem && tr.line === line && tr.s >= (tr.loop ? GEO.hm.start : GEO.hm.box) && (!best || tr.s < best.s)) best = tr;
    return best;
  }
  setSignal(id, off) {
    const g = this.sigs[id];
    if (g.off === off) return;
    g.off = off;
    this.emit({ type: 'arm', id, off, owner: g.owner });
  }

  // ---------- your controls ----------
  pull(n) { return this.frame.throw(n); }
  tap(side) {
    this.taps[side].tap(this.t);
    this.wantRealtime(3);
    this.emit({ type: 'tap', side });
  }
  turnHandle(line, pos) {
    const prev = this.handles[line];
    if (prev === pos) return;
    this.handles[line] = pos;
    this.emit({ type: 'handle', line, pos });
    const nb = this.rear(line);
    const o = nb.offer;
    if (pos === 'LC') {
      if (this.occupied(line, SECTION.rear[0], SECTION.rear[1])) {
        this.breach('major', 'Line clear given to ' + nb.name + ' with the line occupied.');
      } else if (this.frame.get(line === 'down' ? 2 : 7).rev) {
        this.breach('minor', 'Line clear given with your home signal off.');
      } else if (!o) {
        this.breach('minor', 'Line clear given to ' + nb.name + ' when no train had been offered.');
      }
    }
    if (pos === 'LB' && o && o.stage === 'sent') {
      this.breach('minor', 'Block indicator put back to Line Blocked before "train out of section".', o.train);
    }
    if (pos === 'TOL') this.tolDue[line] = null;
    if (pos === 'LB' && this.tosHandleDue && this.tosHandleDue.line === line) this.tosHandleDue = null;
  }
  // "train out of section" to the box in rear: the train must be past the clearing point
  // and protected by your home signal at danger.
  checkTOS(line, train) {
    const home = this.frame.get(line === 'down' ? 2 : 7);
    if (train.divided && this.trains.includes(train.divided)) {
      this.breach('major', '"Train out of section" given with part of the train still in the section.', train);
    } else if (!train.tailLamp && !train.examined) {
      this.breach('major', '"Train out of section" given for a train that carried no tail lamp.', train);
    } else if (!this.clearOfRear(train) && !(train.looped && train.tail > LOOP.in + 40)) {
      this.breach('major', '"Train out of section" given before the train had passed the clearing point.', train);
    } else if (home.rev || home.moving) {
      this.breach('major', '"Train out of section" given with your home signal still off.', train);
    }
    if (this.handles[line] !== 'LB') this.tosHandleDue = { line, at: this.t + 30, train };
  }

  // ---------- the neighbours' own signals ----------
  aiSignals() {
    for (const line of LINES) {
      for (const owner of ['rear', 'adv']) {
        const id = (k) => line + '.' + owner + '.' + k;
        const home = this.sigs[id('home')], start = this.sigs[id('start')], dist = this.sigs[id('dist')];
        let th = null, ts = null;
        for (const tr of this.trains) {
          if (tr.line !== line || tr.gone || tr.rem) continue;
          if (tr.s < home.s && (!th || tr.s > th.s)) th = tr;
          if (tr.s < start.s && (!ts || tr.s > ts.s)) ts = tr;
        }
        let h = false, st = false;
        if (th && home.s - th.s < 2700) h = !this.occupied(line, home.s - 5, start.s + 30, th);
        if (ts && start.s - ts.s < 2700 + (start.s - home.s)) {
          if (owner === 'adv') st = !this.occupied(line, start.s, start.s + 1100, ts);
          else {
            const nb = this.rear(line);
            st = !!nb.offer && nb.offer.train === ts && nb.offer.stage === 'accepted' && this.handles[line] === 'LC';
          }
        }
        if (owner === 'adv') {
          // told there was no tail lamp, he stops it and looks it over
          if (th && th.examine && !th.examined) h = false;
          if (ts && ts.examine && !ts.examined) st = false;
        }
        this.setSignal(home.id, h);
        this.setSignal(start.id, st && (ts !== th || h || ts.s > home.s));
        this.setSignal(dist.id, h && st && ts === th);
      }
    }
  }

  // ---------- trains ----------
  spawnTick() {
    for (const e of this.entries) {
      if (e.spawned || this.t < e.spawnT || e.manual) continue;
      // a box beyond the neighbour holds it back until the one ahead is past the neighbour's home signal
      if (this.trains.some((tr) => !tr.gone && tr.line === e.line && tr.tail < GEO.rear.home + 40)) continue;
      this.spawn(e);
    }
  }
  spawn(e, s0 = e.s0) {
    e.spawned = true;
    const tr = new Train(this, e, s0);
    if (e.manual) { tr.spawnT = this.t; tr.ideal = (GEO.exit + tr.len - s0) / tr.C.vmax; }
    this.trains.push(tr);
    this.row(tr);
    this.rear(tr.line).q.push(tr);
    this.emit({ type: 'spawn', train: tr });
    return tr;
  }

  drive(tr, dt) {
    const C = tr.C, sigs = this.lineSigs[tr.line];
    let allow = C.vmax;
    const lim = (sc, vc, d = C.dec) => Math.sqrt(vc * vc + 2 * d * Math.max(0, sc - tr.s));
    const loopRoad = tr.loop || (tr.line === LOOP.line && tr.s < LOOP.in && this.shift.loop && this.frame.get(4).rev);
    if (tr.loop) allow = Math.min(allow, LOOP.vmax);
    else if (loopRoad && tr.s > GEO.hm.home - this.sight) allow = Math.min(allow, lim(LOOP.in, LOOP.vmax));
    for (const g of sigs) {
      if (g.s <= tr.s) continue;
      if (g.kind === (loopRoad ? 'start' : 'loop') && g.owner === 'hm') continue;
      const d = g.s - tr.s;
      if (d > 3200) break;
      if (g.kind === 'dist') continue;
      const sees = d <= this.sight;
      const warned = tr.caution === g.owner;
      if (!g.off && (sees || warned)) { allow = Math.min(allow, lim(g.s - 12, 0)); break; }
      if (warned && g.kind === 'home') allow = Math.min(allow, lim(g.s, 7));
      if (warned && (g.kind === 'start' || g.kind === 'loop') && !sees) { allow = Math.min(allow, lim(g.s - 12, 0)); break; }
    }
    // something on the line ahead
    let ahead = Infinity;
    for (const o of this.trains) {
      if (o === tr || o.gone || o.line !== tr.line || o.s <= tr.s) continue;
      if (o.rem && o.tail - tr.s > 110) continue; // wagons with no lamp on them: he won't see them in time
      for (const [p, q] of this.spans(o)) if (q > tr.s && (!loopRoad || q <= LOOP.in || p >= LOOP.out)) ahead = Math.min(ahead, p);
      if (loopRoad && this.inLoop(o)) ahead = Math.min(ahead, Math.max(o.tail, LOOP.in));
    }
    if (ahead - tr.s < this.sight) allow = Math.min(allow, lim(ahead - 15, 0, C.dec * 1.6));

    let a;
    if (tr.v > allow + 0.25) a = tr.v > allow + 2.5 ? -C.dec * 1.7 : -C.dec;
    else if (tr.v < Math.min(allow, C.vmax) - 0.25) a = C.acc * Math.min(1, (C.vmax - tr.v) / 3 + 0.25);
    else a = Math.max(-C.dec, Math.min(C.acc, allow - tr.v));
    if (tr.standing) a = 0;
    if (tr.react != null) a = 0;

    // brought to a stand
    if (!tr.standing && tr.v < 0.15 && allow < 0.6) {
      tr.standing = true;
      tr.v = 0;
      tr.standT = this.t;
      tr.whistleAt = this.t + 4 + tr.seed * 3;
      this.emit({ type: 'stand', train: tr });
      if (tr.s > -1200 && tr.s < 400) this.wantRealtime(3);
    }
    if (tr.standing) {
      if (tr.whistleAt != null && this.t >= tr.whistleAt) {
        this.emit({ type: 'whistle', train: tr, long: false });
        tr.whistleAt = this.t + 75;
      }
      if (allow > 2) {
        if (tr.react == null) tr.react = this.t + 2 + tr.seed * 2;
      }
    }
    if (tr.react != null && this.t >= tr.react) {
      tr.react = null;
      tr.standing = false;
      this.emit({ type: 'start', train: tr });
      a = C.acc;
    }

    const prev = tr.s;
    tr.v = Math.max(0, tr.v + a * dt);
    if (tr.standing) tr.v = 0;
    tr.s += tr.v * dt;
    if (tr.v < C.vmax - 0.5) tr.lost += dt * (1 - tr.v / C.vmax);
    tr.acc = a;
    this.passes(tr, prev, tr.s);
  }

  passes(tr, a, b) {
    if (tr.line === LOOP.line && this.shift.loop) {
      if (a < LOOP.in && b >= LOOP.in && this.frame.get(4).rev) tr.loop = tr.looped = true;
      if (tr.loop && tr.tail > LOOP.out) tr.loop = false;
    }
    if (a < GEO.hm.box && b >= GEO.hm.box) {
      this.row(tr).passed = this.t;
      this.emit({ type: 'pass', train: tr });
    }
    for (const g of this.lineSigs[tr.line]) {
      if (!(a < g.s && b >= g.s)) continue;
      if (g.owner === 'hm' && g.kind === (tr.loop ? 'start' : 'loop')) continue;
      if (g.kind === 'dist') {
        tr.caution = g.off ? (tr.caution === g.owner ? null : tr.caution) : g.owner;
        continue;
      }
      if (!g.off) {
        this.emit({ type: 'spad', train: tr, id: g.id });
        // thrown to danger for an obstruction, too late for him to stop: that is not your fault
        if (g.owner === 'hm' && this.adv(tr.line).inb.stage !== 'obst') {
          const n = this.frame.levers.find((L) => L.sig === g.id).n;
          this.breach('major', 'Signal ' + n + ' passed at danger: it was put back in front of the train.', tr);
        }
      }
      const start = g.kind === 'start' || g.kind === 'loop';
      if (start && tr.caution === g.owner) tr.caution = null;
      if (g.owner === 'rear' && start) this.rear(tr.line).onTrainEntered(tr);
      if (g.owner === 'hm' && start) this.adv(tr.line).onOurTrainEntered(tr, g.off);
    }
  }

  collisions() {
    for (const line of LINES) {
      const ts = this.trains.filter((x) => x.line === line && !x.gone).sort((p, q) => p.s - q.s);
      const meet = (p, q) => this.spans(p).some(([a, b]) => this.spans(q).some(([c, d]) => b >= c && a < d))
        || (this.inLoop(p) && this.inLoop(q) && p.s >= q.tail);
      for (let i = 0; i < ts.length; i++) for (let j = i + 1; j < ts.length; j++) {
        const back = ts[i], front = ts[j];
        if (meet(back, front)) {
          const speed = Math.abs(back.v - front.v);
          this.emit({ type: 'collision', a: back, b: front, speed });
          this.breach('major', 'Collision on the ' + line + ' line.', back);
          this.over = { reason: 'collision', t: this.t, line, speed, a: back, b: front };
          back.v = front.v = 0;
          return;
        }
      }
    }
  }

  // ---------- things going wrong ----------
  troubles(dt) {
    for (const tr of [...this.trains]) {
      const e = tr.entry;
      // a coupling breaks out on the moor, and the back of the train is left standing
      if (e.divides && !tr.rem && !tr.divided && tr.s > -1050) {
        const keep = Math.round(tr.C.wagons * (0.5 + 0.25 * tr.seed)), len = trainLength(tr.C) - (tr.C.wagons - keep) * WAGON_LEN - VAN_LEN;
        const rem = new Train(this, { cls: tr.cls, line: tr.line, label: tr.label, spawnT: this.t }, tr.s - len);
        rem.rem = true; rem.held = true; rem.v = 0; rem.acc = 0; rem.standing = true;
        rem.len = tr.len - len; rem.cutFrom = keep; rem.cutId = tr.id; rem.known = false;
        tr.len = len; tr.cut = keep; tr._consist = null; tr.tailLamp = false; tr.divided = rem;
        tr.s += 0.6;
        this.trains.push(rem);
      }
      // sheep, a fallen tree: the box ahead rings 6 with a train on its way to you
      if (e.obst && !tr.gone && tr.s > -1750) {
        const A = this.adv(tr.line);
        if (tr.s < -1150 && A.inb.stage === 'accepted' && A.quiet) { e.obst = false; A.obstruct(); }
        else if (tr.s > -1000) {
          e.obst = false;
          const nx = this.entries.find((x) => !x.spawned && (x.cls === 'exp' || x.cls === 'ord'));
          if (nx) nx.obst = true;
        }
      }
      // the examination: in front of the next box's signal, or in your own loop
      const inMyLoop = tr.loop && tr.standing;
      if (!tr.rem && !tr.examined && ((tr.examine && (tr.standing && tr.s > GEO.adv.dist || tr.s > GEO.adv.start)) || (inMyLoop && !tr.tailLamp))) {
        tr.examT += dt;
        if (tr.examT > 40) this.examineDone(tr, inMyLoop);
      }
      if (tr.rem && tr.known && this.t > tr.clearAt) {
        this.trains.splice(this.trains.indexOf(tr), 1);
        this.rear(tr.line).say('has the wagons back: an engine went out for them. The section is clear now.');
      }
    }
  }
  examineDone(tr, mine) {
    tr.examined = true;
    const had = tr.tailLamp;
    tr.tailLamp = true;
    const tell = (text, guard) => (mine ? this.emit({ type: 'guard', text: guard }) : this.adv(tr.line).say(text));
    if (tr.divided) {
      const n = tr.C.wagons - tr.cut;
      tr.divided.known = true;
      tr.divided.clearAt = this.t + 150;
      tell(`has counted it: ${n} wagons and the van are missing. They are still in your section, behind it. Let nothing in.`,
        `The guard isn\u2019t on it. ${n} wagons and the van are missing, still standing in the section behind. Let nothing in.`);
      this.emit({ type: 'divided', train: tr });
    } else if (had) {
      tell('stopped it and looked: all there, and the tail lamp burning.', 'All there, and the lamp burning.');
      this.breach('minor', 'A train stopped for want of a tail lamp it was carrying.', tr);
    } else tell('has stopped it and counted: every vehicle is there. The lamp had only blown out. You can ring 2-1 behind it.',
      'The guard has walked up: every vehicle is there. The lamp had only blown out.');
  }

  tick(dt) {
    if (this.over) return;
    const step = Math.min(dt, 0.1);
    let left = dt;
    while (left > 1e-6 && !this.over) {
      const h = Math.min(step, left);
      left -= h;
      this.step(h);
    }
  }

  step(dt) {
    this.t += dt;
    this.frame.tick(dt);
    this.aiSignals();
    if (!this.opts.frozen) for (const tr of this.trains) if (!tr.gone && !tr.held) this.drive(tr, dt);
    this.troubles(dt);
    this.collisions();
    // time runs at its own pace while the back of a train goes by: that is when you look for the lamp
    if (!this.opts.tutorial) for (const tr of this.trains) if (!tr.gone && !tr.rem && tr.v > 1 && tr.tail > -70 && tr.tail < 60) this.wantRealtime(0.3);
    while (this.notes.length && this.t >= this.notes[0].at && this.nb[this.notes[0].side].quiet) { const n = this.notes.shift(); this.say(n.side, n.text); }
    for (const side of ['west', 'east']) this.nb[side].tick();
    for (const side of ['west', 'east']) {
      const code = this.taps[side].poll(this.t);
      if (code) {
        this.bellLog(side, 'out', code);
        const res = this.nb[side].hear(code);
        this.emit({ type: 'heard', side, code, res });
      }
    }
    // a "train entering section" from the box in rear wants your handle at Train On Line
    for (const line of LINES) {
      const o = this.rear(line).offer;
      if (o && o.stage === 'sent' && this.handles[line] !== 'TOL' && !o.tolChecked) {
        if (o.tesAcked && this.tolDue[line] == null) this.tolDue[line] = this.t + 45;
        if (this.tolDue[line] != null && this.t > this.tolDue[line]) {
          this.breach('minor', 'Block indicator not placed to Train On Line for ' + this.rear(line).name + '.', o.train);
          o.tolChecked = true;
          this.tolDue[line] = null;
        }
      }
      if (o && o.stage === 'sent' && this.handles[line] === 'TOL') o.tolChecked = true;
    }
    if (this.tosHandleDue && this.t > this.tosHandleDue.at) {
      if (this.handles[this.tosHandleDue.line] !== 'LB') {
        this.breach('minor', 'Block indicator left off Line Blocked after "train out of section".', this.tosHandleDue.train);
      }
      this.tosHandleDue = null;
    }
    for (const g of Object.values(this.sigs)) {
      const target = g.off ? 1 : 0;
      g.arm += Math.sign(target - g.arm) * Math.min(Math.abs(target - g.arm), dt / 0.7);
    }
    for (const tr of this.trains) {
      if (!tr.gone && tr.tail > GEO.exit) {
        tr.gone = true;
        tr.exitT = this.t;
        const row = this.row(tr);
        row.delay = Math.max(0, tr.exitT - tr.spawnT - tr.ideal);
        row.out = this.t;
        this.done.push(tr);
        this.emit({ type: 'exit', train: tr });
      }
    }
    this.trains = this.trains.filter((tr) => !tr.gone || this.t - tr.exitT < 5);
    this.spawnTick();
    if (!this.opts.tutorial && this.entries.length && this.entries.every((e) => e.spawned) && this.done.length === this.entries.length) {
      const quiet = ['west', 'east'].every((s) => this.nb[s].quiet && !this.nb[s].awaits.length && !this.nb[s].offer);
      if (this.shift.closing && quiet) this.closing = true;
      const ready = !this.shift.closing || (this.nb.west.closed && this.nb.east.closed);
      if (ready && !this.endAt) this.endAt = this.t + (this.shift.closing ? 9 : 20);
      if (this.endAt && this.t > this.endAt) this.over = { reason: 'end', t: this.t };
    }
  }

  // delay so far: finished trains, plus whatever the running ones have lost.
  // which: 'pass' or 'goods' for just those; a light engine counts with the goods.
  delayMinutes(which = null) {
    const want = (cls) => !which || (CLASSES[cls].kind === 'pass') === (which === 'pass');
    let s = 0;
    for (const r of this.rows) {
      if (!want(r.cls)) continue;
      if (r.delay != null) s += r.delay;
      else if (r.train && !r.train.gone) {
        const tr = r.train;
        const expected = (tr.s - (GEO.exit + tr.len - tr.ideal * tr.C.vmax)) / tr.C.vmax;
        s += Math.max(0, this.t - tr.spawnT - expected);
      }
    }
    for (const e of this.entries) if (want(e.cls) && !e.spawned && this.t > e.spawnT) s += this.t - e.spawnT;
    return s / 60;
  }

  // what the timetable office minds: a passenger's minute counts four times a goods train's
  lostTime() { return this.delayMinutes('pass') + this.delayMinutes('goods') * 0.25; }

  clock() { return (this.shift.start || 0) + this.t; }
}
