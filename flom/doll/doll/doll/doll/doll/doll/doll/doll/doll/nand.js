const PRIMORDIUM = Object.freeze({
  nand: (a, b) => 1 ^ (a & b),
});

export const crack = () => Object.create(PRIMORDIUM);
