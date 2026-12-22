// The signalmen either side of you. Each one plays two parts:
//  - box in rear on its rearLine: it offers you trains, sends them, waits for your "out of section";
//  - box in advance on its advLine: it takes trains you offer, and tells you when they're clear.
// They keep the rules exactly. The only way things go wrong is through you.

import { CA, TES, TOS, CANCEL, OBST, NOLAMP, CLOSE, cs, ceq, classByCode, SECTION, GEO } from './data.js';
import { beatTimes } from './bells.js';

export class Neighbour {
  constructor(w, def) {
    Object.assign(this, def);
    this.w = w;
    this.queue = [];       // codes waiting to be rung
    this.ringing = null;
    this.busyUntil = 0;
    this.awaits = [];      // codes they are waiting for you to send back
    this.q = [];           // trains waiting to be offered to you
    this.offer = null;     // the train they're offering / have sent you
    this.inb = { stage: 'idle', since: 0, desc: null, train: null }; // your offer to them
    this.handle = 'LB';    // their block handle for the advLine: your upper needle
    this.lastTOSAt = -999;
    this.auto = !w.opts.tutorial;
    this.patient = !!w.opts.tutorial; // in the first shift they never ring again on their own
  }

  rnd() { const [a, b] = this.react; return a + this.w.rand() * (b - a); }
  ring(code, delay = null, then = null) {
    this.queue.push({ code, at: this.w.t + (delay == null ? this.rnd() : delay), then });
  }
  expect(code, timeout, onAck, onTimeout) {
    this.awaits.push({ code, due: timeout == null || this.patient ? Infinity : this.w.t + timeout, onAck, onTimeout });
  }
  awaiting(code) { return this.awaits.some((a) => ceq(a.code, code)); }
  get quiet() {
    return !this.ringing && this.queue.length === 0 && this.w.t >= this.busyUntil && !this.w.taps[this.side].busy;
  }
  setHandle(pos) {
    if (this.handle === pos) return;
    this.handle = pos;
    this.w.emit({ type: 'needle', side: this.side, line: this.advLine, pos });
  }
  say(text) { this.w.say(this.side, text); }

  tick() {
    const w = this.w, t = w.t;
    if (this.ringing) {
      const r = this.ringing;
      while (r.next < r.beats.length && t >= r.beats[r.next]) {
        w.emit({ type: 'bell', side: this.side, beat: r.next, of: r.beats.length });
        r.next++;
      }
      if (r.next >= r.beats.length) {
        this.ringing = null;
        this.busyUntil = t + 0.6;
        w.bellLog(this.side, 'in', r.code);
        if (r.then) r.then();
      }
    } else if (this.queue.length && t >= this.busyUntil && !w.taps[this.side].busy) {
      const i = this.queue.findIndex((q) => t >= q.at);
      if (i >= 0) {
        const q = this.queue.splice(i, 1)[0];
        const bt = beatTimes(q.code);
        this.ringing = { code: q.code, beats: bt.map((x) => t + 0.05 + x), next: 0, then: q.then };
        w.wantRealtime(bt[bt.length - 1] + 3);
      }
    }
    // about to ring: make sure time is running at normal speed for it
    if (this.queue.some((q) => q.at <= t + 1.2)) w.wantRealtime(3);

    for (const a of [...this.awaits]) {
      if (t > a.due) {
        this.awaits.splice(this.awaits.indexOf(a), 1);
        if (a.onTimeout) a.onTimeout();
      }
    }
    if (this.auto) this.offerTick();
    this.advTick();
  }

  // ---------- box in rear: offering trains to you ----------
  offerTick() {
    const w = this.w, t = w.t;
    if (this.offer || !this.q.length || !this.quiet || this.awaits.length) return;
    if (w.handles[this.rearLine] !== 'LB' || this.inb.stage === 'ca' || t - this.lastTOSAt < 4) return;
    this.startOffer(this.q.shift());
  }

  startOffer(train) {
    this.offer = { train, stage: 'ca', since: this.w.t, tries: 0 };
    const row = this.w.row(train);
    if (row.offered == null) row.offered = this.w.t;
    this.ringCA();
  }
  ringCA() {
    this.offer.stage = 'ca';
    this.ring(CA, 0.4, () => this.expect(CA, 25, () => this.onCAack(), () => {
      this.offer.tries++;
      if (this.offer.tries === 2) this.say(`rings again: ${this.he}’s waiting for you to answer.`);
      this.ringCA();
    }));
  }
  onCAack() {
    const o = this.offer, code = o.train.C.code;
    this.ring(code, null, () => {
      o.stage = 'ask';
      o.askT = this.w.t;
      this.expect(code, 150, () => this.onAccepted(), () => { this.say('asks again.'); this.ringCA(); });
    });
  }
  onAccepted() {
    const o = this.offer;
    o.stage = 'accepted';
    this.w.row(o.train).accepted = this.w.t;
    this.w.emit({ type: 'accepted', side: this.side, train: o.train });
  }
  // the train has passed their starting signal and is in your section
  onTrainEntered(train) {
    const o = this.offer;
    if (!o || o.train !== train) return;
    o.stage = 'sent';
    o.sentT = this.w.t;
    this.w.row(train).tesIn = this.w.t;
    const send = () => this.ring(TES, null, () => this.expect(TES, 30, () => { o.tesAcked = true; }, () => {
      this.say('repeats "train entering section". Acknowledge with 2.');
      send();
    }));
    send();
  }

  // ---------- box in advance: taking trains from you ----------
  advTick() {
    const w = this.w, t = w.t, inb = this.inb;
    if (inb.stage === 'ca' && t - inb.since > 40) inb.stage = 'idle';
    if (inb.stage === 'refused') {
      if (t - inb.since > 300) inb.stage = 'idle';
      else if (this.quiet && this.advClear()) {
        this.say('rings back: the line is clear now, and ' + this.he + ' accepts your ' + cs(inb.desc) + '.');
        this.accept(inb.desc);
      }
    }
    if (inb.train && inb.tesDue != null && t > inb.tesDue && inb.stage === 'accepted') {
      w.breach('minor', 'Train entering section not sent to ' + this.name + '.', inb.train);
      inb.stage = 'insection';
      this.setHandle('TOL');
      inb.tesDue = null;
    }
    if (inb.train && !inb.tosQueued) {
      const tr = inb.train;
      // nobody told him, but he can see the back of a train as well as you can
      if (!tr.tailLamp && !tr.examine && !tr.gone && tr.tail > GEO.adv.box) {
        tr.examine = true;
        w.breach('minor', 'Train passed you without a tail lamp, and ' + this.name + ' was not told.', tr);
        this.say('saw no tail lamp on that one. ' + this.he[0].toUpperCase() + this.he.slice(1) + ' has stopped it to count the wagons.');
      }
      if (tr.gone || tr.s - tr.len > SECTION.adv[1]) {
        inb.tosQueued = true;
        this.ringTOS(tr);
      }
    }
    if (inb.stage === 'obst' && !inb.train && !inb.tosQueued && t > inb.until && this.quiet) {
      inb.tosQueued = true;
      this.say('says the line is clear again.');
      this.ringTOS(null);
    }
  }
  ringTOS(tr) {
    this.ring(TOS, this.rnd() + 1.5, () => {
      if (tr) this.w.row(tr).tosIn = this.w.t;
      this.setHandle('LB');
      this.inb = { stage: 'idle', since: this.w.t, desc: null, train: null };
      const send = (n) => this.expect(TOS, 30, null, () => {
        if (n === 0) this.w.breach('minor', this.name + '\u2019s "train out of section" was not acknowledged.', tr);
        this.ring(TOS, 0.5, () => send(n + 1));
      });
      send(0);
    });
  }
  // something is on the line ahead: whatever he had accepted, he takes back
  obstruct() {
    this.inb = { stage: 'obst', since: this.w.t, desc: null, train: null, until: this.w.t + 170 };
    this.setHandle('TOL');
    const send = () => this.ring(OBST, 0.1, () => this.expect(OBST, 25, null, send));
    send();
    this.w.emit({ type: 'obstruct', side: this.side });
  }
  advClear() {
    const L = this.advLine;
    if (this.handle !== 'LB') return false;
    if (this.inb.train) return false;
    return !this.w.occupied(L, SECTION.adv[0], SECTION.adv[1]);
  }
  accept(code) {
    this.inb.stage = 'accepting';
    this.ring(code, null, () => {
      this.inb.stage = 'accepted';
      this.inb.acceptedT = this.w.t;
      this.setHandle('LC');
      this.w.emit({ type: 'acceptedOn', side: this.side });
    });
  }
  // your train has passed your starting signal into their section
  onOurTrainEntered(train, off) {
    const w = this.w, inb = this.inb;
    const row = w.row(train);
    if (inb.stage === 'obst') {
      if (off) w.breach('major', 'Train sent into ' + this.name + '\u2019s section after "obstruction danger".', train);
      else this.say('stopped it short of the trouble. That was close.');
      inb.stage = 'insection';
      inb.train = train;
      inb.tosQueued = false;
      row.tesOut = w.t;
      row.enteredAdv = w.t;
      return;
    }
    if (inb.stage !== 'accepted' && inb.stage !== 'insection') {
      w.breach('major', 'Train sent into ' + this.name + '\u2019s section without line clear.', train);
    } else if (inb.desc && !ceq(inb.desc, train.C.code)) {
      w.breach('minor', 'Train wrongly described to ' + this.name + ': offered as ' + cs(inb.desc) + ', it was ' + cs(train.C.code) + '.', train);
    }
    inb.train = train;
    inb.tosQueued = false;
    if (inb.stage !== 'insection') inb.tesDue = w.t + 60;
    row.enteredAdv = w.t;
  }

  // ---------- what they make of a code you send them ----------
  hear(code) {
    const w = this.w;
    if (ceq(code, CLOSE) && w.closing) {
      if (!this.closed) this.ring(CLOSE, 1.6, () => { this.closed = true; if (this.farewell) this.say(this.farewell); });
      return 'close';
    }
    if (ceq(code, NOLAMP)) {
      const tr = this.inb.train || w.lastPassed(this.advLine);
      if (tr && !tr.gone && !tr.examine && !tr.examined && tr.tail > GEO.hm.home) {
        tr.examine = true;
        this.ring(NOLAMP, null, () => this.say('is putting ' + this.his + ' signals to danger, to stop it and count the wagons.'));
        return 'nolamp';
      }
      if (tr && tr.examine) return 'ignored';
    }
    const a = this.awaits.find((x) => ceq(x.code, code));
    if (a) {
      this.awaits.splice(this.awaits.indexOf(a), 1);
      if (a.onAck) a.onAck();
      return 'ack';
    }
    if (ceq(code, CA)) {
      this.calledAt = w.t;
      this.ring(CA, null, () => { this.inb.stage = ['accepted', 'accepting', 'insection', 'obst'].includes(this.inb.stage) ? this.inb.stage : 'ca'; this.inb.since = w.t; });
      return 'ca';
    }
    if (classByCode(code)) {
      const inb = this.inb, t0 = w.t - (this.calledAt ?? -999); // you may stop to think after calling attention
      if (inb.stage === 'accepted' || inb.stage === 'insection' || inb.stage === 'accepting') {
        w.breach('minor', 'Offered a second train to ' + this.name + ' before the first was clear.');
        this.say(`ignores it: ${this.he} has already accepted a train from you.`);
        return 'ignored';
      }
      if (inb.stage === 'obst') { this.say('can\u2019t take it: there\u2019s something on the line.'); return 'ignored'; }
      if (inb.stage !== 'ca' && !(t0 < 100)) w.breach('minor', 'Offered a train to ' + this.name + ' without calling attention first.');
      inb.desc = code;
      inb.since = w.t;
      if (this.advClear()) this.accept(code);
      else {
        inb.stage = 'refused';
        this.say(`does not repeat it: ${this.his} line is not clear yet. ${this.he[0].toUpperCase() + this.he.slice(1)} will accept when it is.`);
      }
      return 'offer';
    }
    if (ceq(code, TES)) {
      const inb = this.inb;
      if (inb.stage === 'accepted') {
        this.ring(TES, null, () => { inb.stage = 'insection'; inb.tesDue = null; this.setHandle('TOL'); });
        const tr = inb.train || w.lastPassed(this.advLine);
        if (tr) w.row(tr).tesOut = w.t;
        return 'tes';
      }
      w.breach('minor', '"Train entering section" sent to ' + this.name + ' with no train accepted.');
      this.say(': "Say again?"');
      return 'irregular';
    }
    if (ceq(code, TOS)) {
      const o = this.offer;
      if (o && o.stage === 'sent') {
        w.checkTOS(this.rearLine, o.train);
        w.row(o.train).tosOut = w.t;
        this.ring(TOS, null, null);
        this.offer = null;
        this.lastTOSAt = w.t;
        return 'tos';
      }
      w.breach('minor', '"Train out of section" sent to ' + this.name + ' with no train in the section.');
      this.say(': "Say again? I\u2019ve nothing with you."');
      return 'irregular';
    }
    if (ceq(code, CANCEL)) {
      if (this.inb.stage === 'accepted' && !this.inb.train) {
        this.ring(CANCEL, null, () => { this.setHandle('LB'); this.inb = { stage: 'idle', since: w.t, desc: null, train: null }; });
        return 'cancel';
      }
    }
    // a fumbled code costs you the time to send it again, and nothing else
    w.slips++;
    this.say(': "Say again?"');
    return 'irregular';
  }
}
