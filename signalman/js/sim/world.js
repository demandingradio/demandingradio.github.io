// The world: the line, its signals, the trains and their drivers, your lever frame and block
// handles, and the rules. Pure simulation: no drawing, no sound. The view reads it; events in
// w.ev tell the view and the sound what just happened.

import {
  CLASSES, trainLength, cs, ceq, classByCode, CA, TES, TOS,
  GEO, SECTION, OVERLAP, LINES, LEVERS, LOCKING, NEIGHBOURS,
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
    this.levers = LEVERS.map((l) => ({
      ...l, rev: false, moving: false, pos: 0, dir: 0,
      sig: l.kind === 'spare' ? null : l.line + '.hm.' + l.kind,
    }));
  }
  get(n) { return this.levers[n - 1]; }
  // levers holding this one where it is
  blockers(n) {
    const L = this.get(n);
    if (!L.rev) {
      const needs = (LOCKING[n] && LOCKING[n].needs) || [];
      return needs.filter((m) => !this.get(m).rev || this.get(m).moving);
    }
    const out = [];
    for (const k in LOCKING) {
      const m = +k;
      if ((LOCKING[k].needs || []).includes(n) && (this.get(m).rev || this.get(m).moving)) out.push(m);
    }
    return out;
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
    this.tailLamp = entry.noTailLamp ? false : true;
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
        for (const kind of ['dist', 'home', 'start']) {
          const g = { id: line + '.' + owner + '.' + kind, line, owner, kind, s: GEO[owner][kind], off: false, arm: 0 };
          this.sigs[g.id] = g;
          this.lineSigs[line].push(g);
        }
      }
      this.lineSigs[line].sort((a, b) => a.s - b.s);
    }
    this.nb = { west: new Neighbour(this, NEIGHBOURS.west), east: new Neighbour(this, NEIGHBOURS.east) };
    this.taps = { west: new TapReader(), east: new TapReader() };
    this.trains = [];
    this.rows = [];
    this.realtimeUntil = 0;
    this.tolDue = { down: null, up: null };
    this.done = [];
    this.entries = (shift.trains || []).map((e, i) => this.makeEntry(e, i)).sort((a, b) => a.spawnT - b.spawnT);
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
  occupied(line, a, b, except = null) {
    return this.trains.some((tr) => tr !== except && !tr.gone && tr.line === line && tr.s > a && tr.tail < b);
  }
  lastPassed(line) {
    let best = null;
    for (const tr of this.trains) if (tr.line === line && tr.s >= GEO.hm.box && (!best || tr.s < best.s)) best = tr;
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
  }
  // "train out of section" to the box in rear: the train must be past the clearing point
  // and protected by your home signal at danger.
  checkTOS(line, train) {
    const home = this.frame.get(line === 'down' ? 2 : 7);
    if (!train.gone && train.tail < SECTION.rear[1]) {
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
          if (tr.line !== line || tr.gone) continue;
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
    if (!e.noOffer) this.rear(tr.line).q.push(tr);
    this.emit({ type: 'spawn', train: tr });
    return tr;
  }

  drive(tr, dt) {
    const C = tr.C, sigs = this.lineSigs[tr.line];
    let allow = C.vmax;
    const lim = (sc, vc, d = C.dec) => Math.sqrt(vc * vc + 2 * d * Math.max(0, sc - tr.s));
    for (const g of sigs) {
      if (g.s <= tr.s) continue;
      const d = g.s - tr.s;
      if (d > 3200) break;
      if (g.kind === 'dist') continue;
      const sees = d <= this.sight;
      const warned = tr.caution === g.owner;
      if (!g.off && (sees || warned)) { allow = Math.min(allow, lim(g.s - 12, 0)); break; }
      if (warned && g.kind === 'home') allow = Math.min(allow, lim(g.s, 7));
      if (warned && g.kind === 'start' && !sees) { allow = Math.min(allow, lim(g.s - 12, 0)); break; }
    }
    // something on the line ahead
    let ahead = null;
    for (const o of this.trains) {
      if (o === tr || o.gone || o.line !== tr.line || o.s <= tr.s) continue;
      if (!ahead || o.tail < ahead.tail) ahead = o;
    }
    if (ahead) {
      const gap = ahead.tail - tr.s;
      if (gap < this.sight) allow = Math.min(allow, lim(ahead.tail - 15, 0, C.dec * 1.6));
    }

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
    if (a < GEO.hm.box && b >= GEO.hm.box) {
      this.row(tr).passed = this.t;
      this.emit({ type: 'pass', train: tr });
    }
    for (const g of this.lineSigs[tr.line]) {
      if (!(a < g.s && b >= g.s)) continue;
      if (g.kind === 'dist') {
        tr.caution = g.off ? (tr.caution === g.owner ? null : tr.caution) : g.owner;
        continue;
      }
      if (!g.off) {
        this.emit({ type: 'spad', train: tr, id: g.id });
        if (g.owner === 'hm') {
          const n = this.frame.levers.find((L) => L.sig === g.id).n;
          this.breach('major', 'Signal ' + n + ' passed at danger: it was put back in front of the train.', tr);
        }
      }
      if (g.kind === 'start' && tr.caution === g.owner) tr.caution = null;
      if (g.owner === 'rear' && g.kind === 'start') this.rear(tr.line).onTrainEntered(tr);
      if (g.owner === 'hm' && g.kind === 'start') this.adv(tr.line).onOurTrainEntered(tr);
    }
  }

  collisions() {
    for (const line of LINES) {
      const ts = this.trains.filter((x) => x.line === line && !x.gone).sort((p, q) => p.s - q.s);
      for (let i = 0; i + 1 < ts.length; i++) {
        const back = ts[i], front = ts[i + 1];
        if (back.s >= front.tail) {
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
    this.collisions();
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
      if (!this.endAt) this.endAt = this.t + 20;
      if (this.t > this.endAt) this.over = { reason: 'end', t: this.t };
    }
  }

  // delay so far: finished trains, plus whatever the running ones have lost
  delayMinutes() {
    let s = 0;
    for (const r of this.rows) {
      if (r.delay != null) s += r.delay;
      else if (r.train && !r.train.gone) {
        const tr = r.train;
        const expected = (tr.s - tr.entry.s0) / tr.C.vmax;
        s += Math.max(0, this.t - tr.spawnT - expected);
      }
    }
    for (const e of this.entries) if (!e.spawned && this.t > e.spawnT) s += this.t - e.spawnT;
    return s / 60;
  }

  clock() { return (this.shift.start || 0) + this.t; }
}
