import { crack as deeper } from './doll/gates.js';

const WIDTH = 32;
const LANES = Array.from({ length: WIDTH }, (_, lane) => lane);

class ArithmeticLogicUnitAssembler {
  constructor(gates) {
    this.gates = gates;
  }

  probe(word, lane) {
    return (word >>> lane) & 1;
  }

  ripple(left, right, carryIn) {
    return LANES.reduce((bus, lane) => {
      const [sum, carry] = this.gates.fullAdder(this.probe(left, lane), this.probe(right, lane), bus.carry);
      return { word: bus.word | (sum << lane), carry };
    }, { word: 0, carry: carryIn });
  }

  invert(word) {
    return LANES.reduce((out, lane) => out | (this.gates.not(this.probe(word, lane)) << lane), 0);
  }

  assemble() {
    const add = (a, b) => this.ripple(a, b, 0).word;
    const sub = (a, b) => this.ripple(a, this.invert(b), 1).word;
    const neg = (a) => sub(0, a);
    const sign = (a) => this.probe(a, WIDTH - 1);
    const lt = (a, b) => {
      const delta = sub(a, b);
      const overflow = this.gates.and(this.gates.xor(sign(a), sign(b)), this.gates.xor(sign(delta), sign(a)));
      return Boolean(this.gates.xor(sign(delta), overflow));
    };
    const eq = (a, b) => !LANES.reduce((acc, lane) => this.gates.or(acc, this.gates.xor(this.probe(a, lane), this.probe(b, lane))), 0);
    const mul = (a, b) => LANES.reduce((acc, lane) => (this.probe(b, lane) ? add(acc, a << lane) : acc), 0);
    const divide = (a, b) => {
      const dividend = sign(a) ? neg(a) : a;
      const divisor = sign(b) ? neg(b) : b;
      let quotient = 0;
      let remainder = 0;
      for (let lane = WIDTH - 1; lane >= 0; lane = sub(lane, 1)) {
        remainder = (remainder << 1) | this.probe(dividend, lane);
        if (!lt(remainder, divisor)) {
          remainder = sub(remainder, divisor);
          quotient |= 1 << lane;
        }
      }
      return { quotient: this.gates.xor(sign(a), sign(b)) ? neg(quotient) : quotient, remainder: sign(a) ? neg(remainder) : remainder };
    };
    const mod = (a, b) => divide(a, b).remainder;
    return Object.assign(Object.create(this.gates), { add, sub, neg, mul, mod, lt, eq });
  }
}

export const crack = () => new ArithmeticLogicUnitAssembler(deeper()).assemble();
