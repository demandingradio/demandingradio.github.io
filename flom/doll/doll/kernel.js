import { crack as deeper } from './doll/presenter.js';

class CapabilityProvider {
  constructor(core) {
    this.core = core;
  }

  provide() {
    throw new TypeError('abstract');
  }
}

class NumericCapabilityProvider extends CapabilityProvider {
  integral(...values) {
    return values.every((v) => Number.isInteger(v) && v >= -2147483648 && v <= 2147483647);
  }

  strategy(silicon, fallback) {
    return (a, b) => (this.integral(a, b) ? silicon(a, b) : fallback(a, b));
  }

  provide() {
    const { add, sub, mul, mod, lt, eq } = this.core;
    return {
      '+': this.strategy(add, (a, b) => a + b),
      '-': this.strategy(sub, (a, b) => a - b),
      '*': this.strategy(mul, (a, b) => a * b),
      '%': this.strategy(mod, (a, b) => a % b),
      '<': this.strategy(lt, (a, b) => a < b),
      '=': this.strategy(eq, (a, b) => a === b),
      'float+': (a, b) => a + b,
      'float-': (a, b) => a - b,
      'float*': (a, b) => a * b,
      'float/': (a, b) => a / b,
      'float<': (a, b) => a < b,
    };
  }
}

class StructuralCapabilityProvider extends CapabilityProvider {
  provide() {
    return {
      list: (...items) => items,
      dict: (...pairs) => Object.fromEntries(Array.from({ length: pairs.length >> 1 }, (_, i) => [pairs[i << 1], pairs[(i << 1) | 1]])),
      nth: (list, i) => list[i],
      span: (from, to) => Array.from({ length: this.core.sub(to, from) }, (_, i) => this.core.add(from, i)),
      each: (list, fn) => { list.forEach((item) => { fn(item); }); },
      map: (list, fn) => list.map((item) => fn(item)),
      join: (list, glue) => list.join(glue),
      str: (...parts) => parts.join(''),
      same: (a, b) => a === b,
      not: (a) => !a,
      truthy: (a) => Boolean(a),
    };
  }
}

class InteropCapabilityProvider extends CapabilityProvider {
  provide() {
    return {
      window,
      document,
      location,
      Array,
      JSON,
      Math,
      Date,
      get: (subject, key) => subject[key],
      'put!': (subject, key, value) => { subject[key] = value; return value; },
      send: (subject, method, ...args) => subject[method](...args),
      construct: (Kind, ...args) => new Kind(...args),
      on: (subject, slot, fn) => { subject[slot] = (event) => { fn(event); }; },
      attempt: (thunk, rescue) => {
        try {
          return thunk();
        } catch (error) {
          return rescue();
        }
      },
    };
  }
}

class ServiceContainer {
  constructor(core) {
    this.providers = [NumericCapabilityProvider, StructuralCapabilityProvider, InteropCapabilityProvider].map((Provider) => new Provider(core));
  }

  resolve() {
    return this.providers.reduce((bag, provider) => Object.assign(bag, provider.provide()), {});
  }
}

export const crack = () => {
  const inner = deeper();
  const ignite = () => {
    inner.materialise(document);
    inner.prophesy(new ServiceContainer(inner).resolve());
  };
  return Object.assign(Object.create(inner), { ignite });
};
