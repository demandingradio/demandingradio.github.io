// A copy, made by phone.mjs in the llm dev folder. Don't edit it here.
// Carriage: Shunt, the made-up language the observatory's old computer speaks. Only the language: it reads a program,
// turns it into a list of small steps, and runs them a few at a time, so a program that never ends can't stop the
// train. What the commands do to the screen, the speaker and the train is given to it by old-computer.js (the
// "host"). The manual for people is ../computer/manual.txt; this file and that one must agree.
//   compile(text) -> program, or throws a Trouble { line, message }
//   new Machine(program, host).run(ms) -> 'run' | 'wait' | 'ask' | 'done' | 'trouble'

export class Trouble extends Error { constructor(line, message) { super(message); this.line = line; } }
const KEY = new Set('put in add to take from couple uncouple if else end while repeat as for each step line with send back leave again stop say write ask run own forever and or not mod is at by yes no nothing note'.split(' '));

// ---------- reading a line into words ----------
function wordsOf(s, line) {
  const out = []; let i = 0;
  while (i < s.length) {
    const c = s[i]; if (c === ' ' || c === '\t' || c === '\r') { i++; continue; } if (c === '#') break;
    if (c === '"' || c === '\u201c' || c === '\u201d') {
      let j = i + 1;
      while (j < s.length && !'"\u201c\u201d'.includes(s[j])) j++;
      if (j >= s.length) throw new Trouble(line, 'some words were opened with " and never closed');
      out.push({ t: 'str', v: s.slice(i + 1, j), at: i }); i = j + 1; continue;
    }
    let m = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i)); if (m) { out.push({ t: 'num', v: +m[0], at: i }); i += m[0].length; continue; }
    m = /^[A-Za-z_][A-Za-z0-9_]*/.exec(s.slice(i));
    if (m) {
      const w = m[0].toLowerCase(); if (w === 'note' && !out.length) break; out.push({ t: KEY.has(w) ? 'key' : 'id', v: w, at: i }); i += m[0].length; continue;
    }
    const two = s.slice(i, i + 2); if (['<=', '>=', '<>', '!='].includes(two)) { out.push({ t: 'op', v: two === '!=' ? '<>' : two, at: i }); i += 2; continue; }
    if ('+-*/^&=<>()[],'.includes(c)) { out.push({ t: 'op', v: c, at: i }); i++; continue; }
    throw new Trouble(line, `I can't read this mark: ${c}`);
  }
  return out;
}

// ---------- the steps ----------
const [LIT, LOADG, LOADL, STOREG, STOREL, INDEX, SETIDX, LIST, BIN, NEG, NOT, JMP, JF, AND, OR, CALL, RET, HOSTF, HOSTC, POP, SAY, ASK, STOP, COUPLE, COUPLEAT, UNCOUPLE, UNCAT, LOOPN, FORI, EACH, DROP, LOCAL] = Array(32).keys();
const lev = (a, b) => {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 0; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1,
    d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
    i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1] ? d[i - 2][j - 2] + 1 : 99);
  return d[a.length][b.length];
};
export const nearest = (w, list) => {
  let b = null, n = w.length > 4 ? 3 : 2; for (const q of list) { const d = lev(w, q); if (d < n) { n = d; b = q; } } return b ? ` Did you mean ${b}?` : '';
};

// names: { funcs: { name: [least, most] }, cmds: { name: [least, most] } } what the host can do
export function compile(text, names, globals = []) {
  const code = [], G = [...globals], lines = {}, calls = [], src = text.split('\n'); let W, p, L = 0, fn = null; const blocks = [];
  const emit = (op, a, b) => code.push({ op, a, b, line: L }) - 1, bad = (m) => { throw new Trouble(L, m); };
  const peek = (v) => W[p] && W[p].t !== 'str' && W[p].v === v, eat = (v) => { if (peek(v)) { p++; return true; } return false; },
    need = (v, m) => { if (!eat(v)) bad(m || `I expected "${v}"${W[p] ? ` before "${W[p].v}"` : ' at the end of this'}`); };
  const slot = (n) => { let i = G.indexOf(n); if (i < 0) i = G.push(n) - 1; return i; };
  const name = (what) => {
    const w = W[p];
    if (!w) bad(`${what} needs a name`);
    if (w.t === 'key') bad(`"${w.v}" is one of my own words, so it can't be a name`);
    if (w.t !== 'id') bad(`${what} needs a name, and "${w.v}" isn't one`);
    if (names.funcs[w.v] || names.cmds[w.v]) bad(`"${w.v}" is one of my own words, so it can't be a name`);
    p++;
    return w.v;
  };
  const load = (n) => (fn && fn.own.has(n) ? emit(LOADL, fn.own.get(n), n) : emit(LOADG, slot(n), n)),
    store = (n) => (fn && fn.own.has(n) ? emit(STOREL, fn.own.get(n)) : emit(STOREG, slot(n)));

  // sums, from the loosest to the tightest
  const LV = [['or'], ['and'], null, ['=', '<>', '<', '>', '<=', '>=', 'is'], ['&'], ['+', '-'], ['*', '/', 'mod']];
  function expr(l = 0) {
    if (l === 2) { if (eat('not')) { expr(2); emit(NOT); return; } return expr(3); } if (l === 7) return unary(); expr(l + 1);
    while (W[p] && W[p].t !== 'str' && LV[l].includes(W[p].v)) {
      let o = W[p++].v;
      if (o === 'is') o = eat('not') ? '<>' : '=';
      if (o === 'and' || o === 'or') { const j = emit(o === 'and' ? AND : OR); expr(l + 1); code[j].a = code.length; } else { expr(l + 1); emit(BIN, o); }
    }
  }
  function unary() { if (eat('-')) { unary(); emit(NEG); return; } eat('+'); after(); if (eat('^')) { unary(); emit(BIN, '^'); } }
  function after() { atom(); while (eat('[')) { expr(); need(']', 'a [ was opened and never closed'); emit(INDEX); } }
  function list(close) {
    let n = 0; if (!eat(close)) { do { expr(); n++; } while (eat(',')); need(close, `a ${close === ')' ? '(' : '['} was opened and never closed`); } return n;
  }
  function atom() {
    const w = W[p++];
    if (!w) bad('this stops too soon');
    if (w.t === 'num' || w.t === 'str') return emit(LIT, w.v);
    if (w.v === 'yes' || w.v === 'no') return emit(LIT, w.v === 'yes');
    if (w.v === 'nothing') return emit(LIT, null);
    if (w.v === '(') { expr(); need(')', 'a ( was opened and never closed'); return; } if (w.v === '[') return emit(LIST, list(']'));
    if (w.t === 'id') {
      if (names.funcs[w.v]) { const n = eat('(') ? list(')') : 0; count(w.v, n, names.funcs[w.v]); return emit(HOSTF, w.v, n); }
      if (eat('(')) { const n = list(')'); calls.push([emit(CALL, w.v, n), L]); return; }
      if (names.cmds[w.v]) bad(`"${w.v}" does something, so it has to start a line`);
      return load(w.v);
    }
    p--; bad(`I didn't expect "${w.v}" here`);
  }
  const count = (n, k, [lo, hi]) => {
    if (k < lo || k > hi) bad(`${n} wants ${lo === hi ? lo : `${lo} to ${hi}`} thing${hi === 1 ? '' : 's'}, and it was given ${k}`);
  };
  // somewhere to put a thing: a wagon, or one wagon of a train (all but the last [ ] are gone through now)
  function place(what) {
    const n = name(what);
    if (!peek('[')) return { n };
    load(n);
    while (true) { need('['); expr(); need(']', 'a [ was opened and never closed'); if (!peek('[')) return { n, idx: true }; emit(INDEX); }
  }
  const put = (q) => (q.idx ? emit(SETIDX) : store(q.n));
  // a list of things after a command, parted by commas or by to / at / for / by / with
  function things() {
    let n = 0; if (p >= W.length) return 0; do { expr(); n++; } while (['to', 'at', 'for', 'by', 'with', 'in'].some((k) => eat(k)) || eat(',')); return n;
  }
  const then = () => { if (W[p] && W[p].v === 'then') p++; };
  const loop = (b) => { blocks.push({ out: [], ...b, line: L }); }, shut = (b) => { for (const j of b.out) code[j].a = code.length; };

  const S = {
    say() { emit(SAY, things(), '\n'); }, write() { emit(SAY, things(), ''); },
    put() { expr(); if (!eat('in')) bad('put wants "in" and a name: put 5 in apples'); const a = code.length, q = place('put'); if (q.idx) swap(a); put(q); },
    add() {
      expr(); if (!eat('to')) bad('add wants "to" and a name: add 1 to apples'); change('+');
    }, take() { expr(); if (!eat('from')) bad('take wants "from" and a name: take 1 from apples'); change('-'); },
    couple() {
      expr();
      if (!eat('to')) bad('couple wants "to" and a train: couple 5 to cargo');
      const q = place('couple');
      if (q.idx) emit(COUPLEAT); else { load(q.n); emit(COUPLE); }
    },
    uncouple() {
      const q = place('uncouple'); if (q.idx) emit(UNCAT); else { load(q.n); emit(UNCOUPLE); } if (eat('in')) store(name('uncouple')); else emit(POP);
    },
    ask() {
      let n = 0;
      if (!peek('in')) { expr(); n = 1; }
      if (!eat('in')) bad('ask wants "in" and a name: ask "Who are you?" in who');
      const v = name('ask'); emit(ASK, n); store(v);
    },
    if() { expr(); then(); blocks.push({ k: 'if', next: emit(JF), out: [], line: L }); },
    else() {
      const b = blocks[blocks.length - 1];
      if (!b || b.k !== 'if' || b.next === null) bad('this else has no if above it');
      b.out.push(emit(JMP)); code[b.next].a = code.length; b.next = null;
      if (eat('if')) { expr(); then(); b.next = emit(JF); }
    },
    while() { const top = code.length; expr(); loop({ k: 'while', top, next: emit(JF) }); }, forever() { loop({ k: 'forever', top: code.length }); },
    repeat() {
      expr();
      if (eat('times')) { /* it may be said */ } else if (W[p] && W[p].v === 'times') p++;
      emit(LIT, 0); const v = eat('as') ? name('repeat') : null, top = code.length; const next = emit(LOOPN);
      if (v) store(v); else emit(POP);
      loop({ k: 'repeat', top, next, held: 2 });
    },
    for() {
      if (eat('each')) {
        const v = name('for each');
        if (!eat('in')) bad('for each wants "in": for each guest in guests');
        expr(); emit(LIT, 0); const top = code.length, next = emit(EACH); store(v);
        return loop({ k: 'for', top, next, held: 2 });
      }
      const v = name('for');
      if (!eat('from')) bad('for wants "from" and "to": for n from 1 to 10');
      expr();
      if (!eat('to')) bad('for wants "to": for n from 1 to 10');
      expr();
      if (eat('step') || eat('by')) expr(); else emit(LIT, null);
      const top = code.length, next = emit(FORI); store(v); loop({ k: 'for', top, next, held: 3 });
    },
    line() {
      if (blocks.length) bad(`a line can't be laid inside something else. Is there an end missing for the ${blocks[blocks.length - 1].k} on line ${blocks[blocks.length - 1].line}?`);
      const n = name('a line');
      if (lines[n]) bad(`there are two lines called ${n}`);
      const own = new Map();
      if (eat('with') || eat('from')) do own.set(name('with'), own.size); while (eat(','));
      const over = emit(JMP); fn = { n, own }; lines[n] = { at: code.length, args: own.size, fn, from: L };
      blocks.push({ k: 'line', over, line: L });
    },
    own() {
      if (!fn) bad('own only means something inside a line');
      do { const n = name('own'); if (!fn.own.has(n)) { fn.own.set(n, fn.own.size); emit(LOCAL); } } while (eat(','));
    },
    send() {
      need('back', 'send wants "back": send back 5');
      if (!fn) bad('send back only means something inside a line');
      if (p < W.length) expr(); else emit(LIT, null);
      emit(RET);
    },
    run() {
      const w = W[p];
      if (w && w.t === 'id' && (names.cmds[w.v] || names.funcs[w.v])) bad(`${w.v} is one of mine: you don't need run`);
      const n = name('run'); let k = 0;
      if (!eat('with') && eat('(')) k = list(')'); else if (p < W.length) do { expr(); k++; } while (eat(','));
      calls.push([emit(CALL, n, k), L]); emit(POP);
    },
    leave() {
      const i = blocks.findLastIndex((b) => b.k !== 'if');
      if (i < 0 || blocks[i].k === 'line') bad('leave only means something inside a loop');
      blocks[i].out.push(emit(JMP));
    },
    again() {
      const i = blocks.findLastIndex((b) => b.k !== 'if');
      if (i < 0 || blocks[i].k === 'line') bad('again only means something inside a loop');
      emit(JMP, blocks[i].top);
    }, stop() { emit(STOP); },
    end() {
      const b = blocks.pop();
      if (!b) bad('there\'s an end here with nothing to end');
      W[p] && ['if', 'while', 'repeat', 'for', 'line', 'forever'].includes(W[p].v) && p++;
      if (b.k === 'if') { if (b.next !== null) code[b.next].a = code.length; shut(b); }
      else if (b.k === 'line') { emit(LIT, null); emit(RET); code[b.over].a = code.length; lines[fn.n].to = L; fn = null; }
      else { emit(JMP, b.top); shut(b); if (b.next !== undefined) code[b.next].a = code.length; if (b.held) emit(DROP, b.held); }
    },
  };
  // the value was worked out before the train and the number of the wagon: the value has to go last
  function swap() { emit(LIST, -1); }
  function change(o) {
    const n = W[p] && W[p].v, q = place('this');
    if (q.idx) { emit(LIST, -2); emit(BIN, o); emit(SETIDX); } else { load(q.n); emit(LIST, -3); emit(BIN, o); store(n); }
  }

  src.forEach((s, i) => {
    L = i + 1; W = wordsOf(s, L); p = 0; if (!W.length) return; const w = W[p++];
    if (w.t === 'key' && S[w.v]) S[w.v]();
    else if (w.t === 'id' && names.cmds[w.v]) { const n = things(); count(w.v, n, names.cmds[w.v]); emit(HOSTC, w.v, n); }
    else if (w.t === 'id' && peek('(')) { p = 0; expr(); emit(POP); }
    else if (w.t === 'id' && peek('=')) bad(`to fill a wagon, say: put ${W.slice(2).map((q) => (q.t === 'str' ? `"${q.v}"` : q.v)).join(' ') || 'something'} in ${w.v}`);
    else if (names.funcs[w.v]) bad(`${w.v} gives you something back, so say it or put it in a wagon`);
    else bad(`I don't know how to "${w.v}".${lines[w.v] ? ` To send a train down that line: run ${w.v}`
      : nearest(w.v, [...Object.keys(S), ...Object.keys(names.cmds)])}`);
    if (p < W.length) bad(`I understood this up to "${W[p].v}"`);
  });
  if (blocks.length) { const b = blocks[blocks.length - 1]; throw new Trouble(b.line, `this ${b.k} never gets its end`); }
  for (const [i, l] of calls) {
    const f = lines[code[i].a];
    if (!f) throw new Trouble(l, `there's no line called ${code[i].a}.${nearest(code[i].a, [...Object.keys(lines), ...Object.keys(names.funcs)])}`);
    if (f.args !== code[i].b) throw new Trouble(l, `${code[i].a} wants ${f.args} thing${f.args === 1 ? '' : 's'}, and it was given ${code[i].b}`);
    code[i].f = f;
  }
  L = src.length; emit(STOP); return { code, globals: G, lines };
}

// ---------- values, as people read them ----------
export function show(v, inside) {
  if (v === null || v === undefined) return 'nothing';
  if (v === true) return 'yes';
  if (v === false) return 'no';
  if (typeof v === 'number') { if (Object.is(v, -0)) v = 0; const s = String(+v.toPrecision(12)); return s; }
  if (Array.isArray(v)) return inside > 3 ? '[...]'
    : '[' + v.slice(0, 200).map((q) => (typeof q === 'string' ? `"${q}"` : show(q, (inside || 0) + 1))).join(', ') + (v.length > 200 ? ', ...' : '') + ']';
  return String(v);
}
export const kind = (v) => (v === null || v === undefined ? 'nothing'
  : typeof v === 'number' ? 'a number' : typeof v === 'string' ? 'words' : typeof v === 'boolean' ? 'yes or no' : 'a train');
const truth = (v) => !(v === false || v === null || v === undefined || v === 0 || v === '');
const same = (a, b, d = 0) => (typeof a === 'string' && typeof b === 'string' ? a.toLowerCase() === b.toLowerCase()
  : Array.isArray(a) && Array.isArray(b) ? a.length === b.length && d < 50 && a.every((q, i) => same(q, b[i], d + 1)) : (a ?? null) === (b ?? null));
const BIG = 1e6, DEEP = 4000;

// ---------- running ----------
export class Machine {
  // host: { funcs: { name(args, machine) }, cmds: { name(args, machine) }, say(text) }   memory: wagons left from before, by name
  constructor(prog, host, memory = {}) {
    this.p = prog; this.h = host; this.pc = 0; this.s = []; this.frames = []; this.locals = null;
    this.g = prog.globals.map((n) => (n in memory ? memory[n] : undefined)); this.state = 'run'; this.until = 0;
    this.steps = 0; this.trouble = null; this.breath = false;
  }
  get memory() { const m = {}; this.p.globals.forEach((n, i) => { if (this.g[i] !== undefined) m[n] = this.g[i]; }); return m; }
  wait(sec) {
    if (!(sec >= 0)) throw new Error('that isn\'t a time I can wait for');
    const t = performance.now(); this.until = (t - this.until < 60 && this.until <= t ? this.until : t) + sec * 1000;
    this.state = 'wait';
  }
  answer(v) { if (this.state === 'ask') { this.s.push(v); this.state = 'run'; } }
  run(ms = 6) {
    if (this.state === 'wait') { if (performance.now() < this.until) return 'wait'; this.state = 'run'; }
    if (this.state !== 'run') return this.state;
    const t = performance.now(), C = this.p.code; let n = 0, look = 1500;       // look: how many more steps until it looks at the clock
    try {
      while (this.state === 'run') {
        const c = C[this.pc++]; this.step(c); n++;
        // (one word of the computer's can be a lot of work: a big disc, a hard word to spell)
        look -= c.op === HOSTC || c.op === HOSTF ? 50 : 1;
        if (look <= 0) { if (performance.now() - t > ms) break; look = 1500; }
      }
    } catch (e) {
      if (!(e instanceof Error)) throw e;
      this.state = 'trouble';
      this.trouble = new Trouble(C[this.pc - 1].line, e instanceof RangeError ? 'that got too big for me' : e.message);
    }
    this.steps += n; return this.state;
  }
  num(v, w) {
    if (typeof v !== 'number') throw new Error(`${w} needs a number, and it got ${kind(v)}${typeof v === 'string' ? ` ("${v.slice(0, 20)}")` : ''}`); return v;
  }
  spot(a, i, past = 0) {
    if (!Array.isArray(a) && typeof a !== 'string') throw new Error(`only a train or some words have a number ${show(i)}, and this is ${kind(a)}`);
    this.num(i, 'the number in [ ]'); i = Math.round(i);
    if (i < 1
      || i > a.length + past) throw new Error(a.length ? `there's no wagon ${i}: this ${typeof a === 'string' ? 'has' : 'train has'} ${a.length}`
        : `there's no wagon ${i}: this is empty`);
    return i - 1;
  }
  step(c) {
    const s = this.s;
    switch (c.op) {
      case LIT: s.push(c.a); break;
      case LOADG: {
        const v = this.g[c.a];
        if (v === undefined) throw new Error(`there's no wagon called ${c.b} yet.${nearest(c.b, this.p.globals.filter((_, i) => this.g[i] !== undefined))}`);
        s.push(v); break;
      }
      case LOADL: { const v = this.locals[c.a]; if (v === undefined) throw new Error(`nothing's been put in ${c.b} yet`); s.push(v); break; }
      case STOREG: this.g[c.a] = s.pop(); break; case STOREL: this.locals[c.a] = s.pop(); break; case LOCAL: break; case POP: s.pop();
      break; case DROP: s.length -= c.a; break;
      case INDEX: { const i = s.pop(), a = s.pop(); s.push(a[this.spot(a, i)]); break; }
      case SETIDX: {
        const v = s.pop(), i = s.pop(), a = s.pop();
        if (typeof a === 'string') throw new Error('words can\'t be changed a letter at a time: make new ones with &');
        a[this.spot(a, i)] = v; break;
      }
      case LIST:
        if (c.a >= 0) { s.push(s.splice(s.length - c.a, c.a)); break; } if (c.a === -1) { const i = s.pop(), a = s.pop(), v = s.pop(); s.push(a, i, v); break; }
        if (c.a === -2) { const i = s.pop(), a = s.pop(), v = s.pop(); s.push(a, i, a[this.spot(a, i)], v); break; }
        { const o = s.pop(), v = s.pop(); s.push(o, v); break; }
      case BIN: { const b = s.pop(), a = s.pop(); s.push(this.sum(c.a, a, b)); break; }
      case NEG: s.push(-this.num(s.pop(), 'a minus')); break; case NOT: s.push(!truth(s.pop())); break;
      case JMP: this.pc = c.a; break; case JF: if (!truth(s.pop())) this.pc = c.a;
      break; case AND: if (truth(s[s.length - 1])) s.pop(); else this.pc = c.a; break; case OR: if (truth(s[s.length - 1])) this.pc = c.a; else s.pop(); break;
      case CALL: {
        if (this.frames.length >= DEEP) throw new Error(`${c.a} has been run inside itself ${DEEP} times. Does it ever stop?`);
        const args = s.splice(s.length - c.b, c.b); this.frames.push([this.pc, this.locals, s.length]); this.locals = args;
        this.pc = c.f.at; break;
      }
      case RET: { const v = s.pop(), f = this.frames.pop(); s.length = f[2]; this.pc = f[0]; this.locals = f[1]; s.push(v); break; }
      case HOSTF: { const v = this.h.funcs[c.a](s.splice(s.length - c.b, c.b), this); s.push(v === undefined ? null : v); break; }
      case HOSTC: this.h.cmds[c.a](s.splice(s.length - c.b, c.b), this); break;
      case SAY: this.h.say(s.splice(s.length - c.a, c.a).map((v) => show(v)).join(' ') + c.b, this); break;
      case ASK: if (c.a) this.h.say(show(s.pop()) + ' ', this); this.state = 'ask'; break;
      case STOP: this.state = 'done'; break;
      case COUPLE: {
        const a = s.pop(), v = s.pop(); this.train(a); if (a.length >= BIG) throw new Error('that train is as long as I can manage'); a.push(v); break;
      }
      case COUPLEAT: { const i = s.pop(), a = s.pop(), v = s.pop(); this.train(a); a.splice(this.spot(a, i, 1), 0, v); break; }
      case UNCOUPLE: {
        const a = s.pop(); this.train(a); if (!a.length) throw new Error('there\'s nothing left on that train to uncouple'); s.push(a.pop()); break;
      }
      case UNCAT: { const i = s.pop(), a = s.pop(); this.train(a); s.push(a.splice(this.spot(a, i), 1)[0]); break; }
      case LOOPN: {
        const i = s[s.length - 1], n = this.num(s[s.length - 2], 'repeat');
        if (i >= Math.floor(n + 1e-9)) this.pc = c.a; else { s[s.length - 1] = i + 1; s.push(i + 1); }
        break;
      }
      case FORI: {
        const k = s.length, st = s[k - 1], i = this.num(s[k - 3], 'for'), to = this.num(s[k - 2], 'for'), d = st === null ? 1 : this.num(st, 'step');
        if (d === 0) throw new Error('a step of 0 never gets anywhere');
        if (d > 0 ? i > to + 1e-9 : i < to - 1e-9) this.pc = c.a; else { s[k - 3] = i + d; s.push(i); }
        break;
      }
      case EACH: {
        const i = s[s.length - 1], a = s[s.length - 2];
        if (!Array.isArray(a) && typeof a !== 'string') throw new Error(`for each goes along a train, and this is ${kind(a)}`);
        if (i >= a.length) this.pc = c.a; else { s[s.length - 1] = i + 1; s.push(a[i]); }
        break;
      }
    }
  }
  train(a) { if (!Array.isArray(a)) throw new Error(`that isn't a train, it's ${kind(a)}. An empty train is []`); }
  sum(o, a, b) {
    switch (o) {
      case '=': return same(a, b); case '<>': return !same(a, b); case '&': {
        const v = show(a) + show(b); if (v.length > BIG) throw new Error('those words are too long for me'); return v;
      }
      case '+': if (typeof a === 'number' && typeof b === 'number') return a + b;
      if (typeof a === 'string' || typeof b === 'string') throw new Error('+ adds numbers. To join words, use &');
      if (Array.isArray(a) && Array.isArray(b)) { if (a.length + b.length > BIG) throw new Error('that train is as long as I can manage'); return a.concat(b); }
      break;
      case '<': case '>': case '<=': case '>=': if (typeof a === 'string' && typeof b === 'string') {
        const d = a.toLowerCase() < b.toLowerCase() ? -1 : a.toLowerCase() > b.toLowerCase() ? 1 : 0; a = d; b = 0;
      }
      this.num(a, o); this.num(b, o);
      return o === '<' ? a < b : o === '>' ? a > b : o === '<=' ? a <= b : a >= b;
    }
    this.num(a, o); this.num(b, o); let v;
    if (o === '-') v = a - b;
    else if (o === '*') v = a * b;
    else if (o === '/' || o === 'mod') { if (b === 0) throw new Error('you can\'t divide by nought'); v = o === '/' ? a / b : ((a % b) + b) % b; }
    else if (o === '^') v = a ** b;
    else v = a + b;
    if (!Number.isFinite(v)) throw new Error('that number is too big for me, or isn\'t a number at all');
    return v;
  }
}

// ---------- what every Shunt can do, wherever it's running ----------
const say1 = (v) => show(v), N = (m, v, w) => m.num(v, w);
export const FUNCS = {
  random: [2, 2, ([a, b], m) => {
    a = Math.ceil(N(m, a, 'random')); b = Math.floor(N(m, b, 'random')); if (b < a) [a, b] = [b, a]; return a + Math.floor(Math.random() * (b - a + 1));
  }], pick: [1, 1, ([a], m) => {
    if (typeof a !== 'string') m.train(a);
    if (!a.length) throw new Error('there\'s nothing on that train to pick');
    return a[Math.floor(Math.random() * a.length)];
  }],
  length: [1, 1, ([a]) => {
    if (typeof a === 'string' || Array.isArray(a)) return a.length; return say1(a).length;
  }], round: [1, 2, ([a, d = 0], m) => {
    const k = 10 ** N(m, d, 'round'); return Math.round(N(m, a, 'round') * k) / k;
  }], floor: [1, 1, ([a], m) => Math.floor(N(m, a, 'floor'))], abs: [1, 1, ([a], m) => Math.abs(N(m, a, 'abs'))],
  sqrt: [1, 1, ([a], m) => {
    if (N(m, a, 'sqrt') < 0) throw new Error('there\'s no square root of less than nought'); return Math.sqrt(a);
  }], sin: [1, 1, ([a], m) => Math.sin(N(m, a, 'sin') * Math.PI / 180)], cos: [1, 1, ([a], m) => Math.cos(N(m, a, 'cos') * Math.PI / 180)],
    angle: [2, 2, ([x, y], m) => (Math.atan2(N(m, y, 'angle'), N(m, x, 'angle')) * 180 / Math.PI + 360) % 360],
  least: [2, 9, (a, m) => Math.min(...a.map((v) => N(m, v, 'least')))], most: [2, 9, (a, m) => Math.max(...a.map((v) => N(m, v, 'most')))],
  upper: [1, 1, ([a]) => say1(a).toUpperCase()], lower: [1, 1, ([a]) => say1(a).toLowerCase()], part: [3, 3, ([a, i, n], m) => {
    i = Math.max(1, Math.round(N(m, i, 'part'))) - 1; n = Math.max(0, Math.round(N(m, n, 'part')));
    return Array.isArray(a) ? a.slice(i, i + n) : say1(a).slice(i, i + n);
  }],
  find: [2, 2, ([w, a], m) => {
    if (typeof a === 'string') return a.toLowerCase().indexOf(say1(w).toLowerCase()) + 1; m.train(a); return a.findIndex((v) => same(v, w)) + 1;
  }], split: [2, 2, ([a, b]) => {
    a = say1(a); return b === '' ? [...a] : a.split(say1(b));
  }], join: [2, 2, ([a, b], m) => { m.train(a); return a.map((v) => show(v)).join(say1(b)); }],
  number: [1, 1, ([a]) => {
    if (typeof a === 'number') return a; const v = parseFloat(say1(a)); return Number.isFinite(v) && /^\s*[-+.\d]/.test(say1(a)) ? v : null;
  }], letter: [1, 1, ([a], m) => String.fromCharCode(Math.max(32, Math.min(126, Math.round(N(m, a, 'letter')))))], code: [1, 1, ([a]) => (say1(a).length
    ? say1(a).charCodeAt(0) : 0)],
  copy: [1, 1, ([a]) => {
    const f = (v, d) => { if (d > 50) throw new Error('that train goes round in a circle'); return Array.isArray(v) ? v.map((q) => f(q, d + 1)) : v; };
    return f(a, 0);
  }], full: [2, 2, ([n, v], m) => {
    n = Math.max(0, Math.round(N(m, n, 'full'))); if (n > BIG) throw new Error('that train is as long as I can manage'); return Array(n).fill(v);
  }], kind: [1, 1, ([a]) => kind(a)],
};
