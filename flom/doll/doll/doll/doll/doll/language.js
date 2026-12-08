import { crack as deeper } from './doll/codec.js';

const OP = Object.freeze({ LIT: 0, FETCH: 1, STORE: 2, BIND: 3, LEAP: 4, LEAPF: 5, DROP: 6, SEAL: 7, INVOKE: 8, YIELD: 9, TWIN: 10 });

class Glyph {
  constructor(name) {
    this.name = name;
  }
}

class Lexer {
  scan(text) {
    return text.match(/\(|\)|"(?:\\.|[^"\\])*"|[^\s()"]+/g) || [];
  }
}

class Reader {
  constructor(tokens) {
    this.tokens = tokens;
    this.at = 0;
  }

  forms() {
    const out = [];
    while (this.at < this.tokens.length) out.push(this.form());
    return out;
  }

  form() {
    const token = this.tokens[this.at++];
    if (token === '(') {
      const list = [];
      while (this.tokens[this.at] !== ')') list.push(this.form());
      this.at++;
      return list;
    }
    return this.atom(token);
  }

  atom(token) {
    if (token[0] === '"') return token.slice(1, -1).replace(/\\(.)/g, (_, c) => (c === 'n' ? '\n' : c));
    if (/^-?\d+(\.\d+)?$/.test(token)) return Number(token);
    if (token === 'true') return true;
    if (token === 'false') return false;
    if (token === 'nil') return null;
    return new Glyph(token);
  }
}

class Compiler {
  constructor() {
    this.specials = {
      define: (rest, tape) => this.define(rest, tape),
      'set!': ([glyph, value], tape) => { this.emit(value, tape); tape.push([OP.STORE, glyph.name]); },
      lambda: ([params, ...body], tape) => tape.push([OP.SEAL, this.closure(params, body)]),
      if: ([test, then, otherwise = null], tape) => this.branch(test, [then], [otherwise], tape),
      when: ([test, ...body], tape) => this.branch(test, body, [null], tape),
      unless: ([test, ...body], tape) => this.branch(test, [null], body, tape),
      do: (body, tape) => this.sequence(body, tape),
      and: (terms, tape) => this.shortCircuit(terms, tape, false),
      or: (terms, tape) => this.shortCircuit(terms, tape, true),
      let: ([pairs, ...body], tape) => this.emit([[new Glyph('lambda'), pairs.map((p) => p[0]), ...body], ...pairs.map((p) => p[1])], tape),
    };
  }

  compile(forms) {
    const tape = [];
    this.sequence(forms, tape);
    tape.push([OP.YIELD]);
    return tape;
  }

  closure(params, body) {
    return { params: params.map((p) => p.name), tape: this.compile(body) };
  }

  sequence(forms, tape) {
    if (!forms.length) { tape.push([OP.LIT, null]); return; }
    forms.forEach((form, i) => {
      this.emit(form, tape);
      if (i < forms.length - 1) tape.push([OP.DROP]);
    });
  }

  define([target, ...rest], tape) {
    if (Array.isArray(target)) {
      const [name, ...params] = target;
      tape.push([OP.SEAL, this.closure(params, rest)], [OP.BIND, name.name]);
    } else {
      this.emit(rest[0], tape);
      tape.push([OP.BIND, target.name]);
    }
  }

  branch(test, then, otherwise, tape) {
    this.emit(test, tape);
    const miss = [OP.LEAPF, 0];
    tape.push(miss);
    this.sequence(then, tape);
    const exit = [OP.LEAP, 0];
    tape.push(exit);
    miss[1] = tape.length;
    this.sequence(otherwise, tape);
    exit[1] = tape.length;
  }

  shortCircuit(terms, tape, wantTruth) {
    const exits = [];
    terms.forEach((term, i) => {
      this.emit(term, tape);
      if (i === terms.length - 1) return;
      tape.push([OP.TWIN]);
      if (wantTruth) {
        tape.push([OP.LEAPF, tape.length + 2]);
        const exit = [OP.LEAP, 0];
        tape.push(exit);
        exits.push(exit);
      } else {
        const exit = [OP.LEAPF, 0];
        tape.push(exit);
        exits.push(exit);
      }
      tape.push([OP.DROP]);
    });
    exits.forEach((exit) => { exit[1] = tape.length; });
  }

  emit(form, tape) {
    if (form instanceof Glyph) { tape.push([OP.FETCH, form.name]); return; }
    if (!Array.isArray(form)) { tape.push([OP.LIT, form]); return; }
    const [head, ...rest] = form;
    if (head instanceof Glyph && Object.hasOwn(this.specials, head.name)) { this.specials[head.name](rest, tape); return; }
    form.forEach((part) => this.emit(part, tape));
    tape.push([OP.INVOKE, rest.length]);
  }
}

class Scope {
  constructor(parent = null) {
    this.parent = parent;
    this.slots = new Map();
  }

  owner(name) {
    let scope = this;
    while (scope && !scope.slots.has(name)) scope = scope.parent;
    if (!scope) throw new ReferenceError(name);
    return scope;
  }
}

class Machine {
  constructor() {
    this.decoder = [];
    this.decoder[OP.LIT] = (f, a) => f.stack.push(a);
    this.decoder[OP.FETCH] = (f, a) => f.stack.push(f.scope.owner(a).slots.get(a));
    this.decoder[OP.STORE] = (f, a) => f.scope.owner(a).slots.set(a, f.stack[f.stack.length - 1]);
    this.decoder[OP.BIND] = (f, a) => { f.scope.slots.set(a, f.stack.pop()); f.stack.push(null); };
    this.decoder[OP.LEAP] = (f, a) => { f.counter = a; };
    this.decoder[OP.LEAPF] = (f, a) => { if (!f.stack.pop()) f.counter = a; };
    this.decoder[OP.DROP] = (f) => f.stack.pop();
    this.decoder[OP.TWIN] = (f) => f.stack.push(f.stack[f.stack.length - 1]);
    this.decoder[OP.SEAL] = (f, a) => f.stack.push(this.enclose(a, f.scope));
    this.decoder[OP.INVOKE] = (f, a) => {
      const args = f.stack.splice(f.stack.length - a, a);
      const callee = f.stack.pop();
      f.stack.push(callee(...args));
    };
  }

  enclose({ params, tape }, parent) {
    return (...args) => {
      const scope = new Scope(parent);
      params.forEach((name, i) => scope.slots.set(name, args[i]));
      return this.run(tape, scope);
    };
  }

  run(tape, scope) {
    const frame = { stack: [], counter: 0, scope };
    for (;;) {
      const [code, operand] = tape[frame.counter++];
      if (code === OP.YIELD) return frame.stack.pop();
      this.decoder[code](frame, operand);
    }
  }
}

export const crack = () => {
  const inner = deeper();
  const evaluate = (source, intrinsics) => {
    const genesis = new Scope();
    Object.entries(intrinsics).forEach(([name, value]) => genesis.slots.set(name, value));
    const tape = new Compiler().compile(new Reader(new Lexer().scan(source)).forms());
    return new Machine().run(tape, new Scope(genesis));
  };
  return Object.assign(Object.create(inner), { evaluate });
};
