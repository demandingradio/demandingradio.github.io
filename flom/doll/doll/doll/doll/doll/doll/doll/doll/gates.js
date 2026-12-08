import { crack as deeper } from './doll/nand.js';

class GateFoundry {
  constructor(substrate) {
    this.substrate = substrate;
  }

  forge() {
    const { nand } = this.substrate;
    const not = (a) => nand(a, a);
    const and = (a, b) => not(nand(a, b));
    const or = (a, b) => nand(not(a), not(b));
    const xor = (a, b) => {
      const pivot = nand(a, b);
      return nand(nand(a, pivot), nand(b, pivot));
    };
    const mux = (select, low, high) => or(and(low, not(select)), and(high, select));
    const halfAdder = (a, b) => [xor(a, b), and(a, b)];
    const fullAdder = (a, b, carry) => {
      const [partial, first] = halfAdder(a, b);
      const [sum, second] = halfAdder(partial, carry);
      return [sum, or(first, second)];
    };
    return Object.assign(Object.create(this.substrate), { not, and, or, xor, mux, halfAdder, fullAdder });
  }
}

export const crack = () => new GateFoundry(deeper()).forge();
