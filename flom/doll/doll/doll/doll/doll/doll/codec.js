import { crack as deeper } from './doll/alu.js';
import { CIPHERTEXT, GENESIS } from './payload.js';

const TAPS = [0, 2, 3, 5];
const REGISTER = 16;
const OCTET = 8;

class LinearFeedbackShiftRegister {
  constructor(alu, genesis) {
    this.alu = alu;
    this.cells = Array.from({ length: REGISTER }, (_, i) => (genesis >>> i) & 1);
  }

  tick() {
    const out = this.cells[0];
    const feedback = TAPS.slice(1).reduce((acc, tap) => this.alu.xor(acc, this.cells[tap]), this.cells[TAPS[0]]);
    this.cells.shift();
    this.cells.push(feedback);
    return out;
  }

  octet() {
    let value = 0;
    for (let i = 0; i < OCTET; i++) value |= this.tick() << i;
    return value;
  }
}

class StreamDecipherer {
  constructor(alu, register) {
    this.alu = alu;
    this.register = register;
  }

  unseal(byte) {
    const key = this.register.octet();
    let plain = 0;
    for (let i = 0; i < OCTET; i++) plain |= this.alu.xor((byte >>> i) & 1, (key >>> i) & 1) << i;
    return plain;
  }
}

class ManifestHydrator {
  constructor(lexicon, stream) {
    this.lexicon = lexicon;
    this.stream = stream;
    this.cursor = 0;
  }

  next() {
    return this.stream[this.cursor++];
  }

  word() {
    return this.lexicon[this.next()];
  }

  node() {
    if (!this.next()) return { kind: 'utterance', value: this.word() };
    const tag = this.word();
    const traits = Array.from({ length: this.next() }, () => [this.word(), this.word()]);
    const progeny = Array.from({ length: this.next() }, () => this.node());
    return { kind: 'vessel', tag, traits, progeny };
  }

  forest() {
    return Array.from({ length: this.next() }, () => this.node());
  }
}

export const crack = () => {
  const alu = deeper();
  let memo = null;
  const manifest = () => {
    if (memo) return memo;
    const sealed = Uint8Array.from(atob(CIPHERTEXT), (glyph) => glyph.charCodeAt(0));
    const decipherer = new StreamDecipherer(alu, new LinearFeedbackShiftRegister(alu, GENESIS));
    const open = JSON.parse(new TextDecoder().decode(sealed.map((byte) => decipherer.unseal(byte))));
    memo = Object.freeze({ markup: new ManifestHydrator(open.l, open.m).forest(), styles: open.s });
    return memo;
  };
  return Object.assign(Object.create(alu), { manifest });
};
