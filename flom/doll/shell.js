import { crack } from './doll/kernel.js';

class Singleton {
  static instances = new WeakMap();

  static of(Kind) {
    if (!Singleton.instances.has(Kind)) Singleton.instances.set(Kind, new Kind());
    return Singleton.instances.get(Kind);
  }
}

class AbstractShrineBootstrapper {
  boot() {
    this.acquire().ignite();
  }
}

class MatryoshkaShrineBootstrapper extends AbstractShrineBootstrapper {
  acquire() {
    return crack();
  }
}

Singleton.of(MatryoshkaShrineBootstrapper).boot();
