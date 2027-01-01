// Outback: how each person looks: head, hair, skin, shirt. head is hat, bare, bun, cap, scarf or curls.
P.LOOKS_VAL = { head: 'curls', hair: '#d9d2c4', skin: '#c98e68', shirt: '#c9543c', legs: '#4a5a72', lips: 1 };
// how each of them looks. head: hat, bare, bun, cap, scarf or curls
P.LOOKS = {
  ...(P.LOOKS_VAL ? { val: P.LOOKS_VAL } : {}),
  bev: { head: 'bun', hair: '#b5523a', skin: '#efc0a0', shirt: '#7a3f63', legs: '#4a3c5c', skirt: 1, lips: 1 },
  doug: { head: 'hat', hat: '#d8c9a4', hair: '#8d8580', skin: '#e2a585', shirt: '#e9e2cf', legs: '#6b6a5c', tie: '#7a3f3a', specs: 1 },
  nance: { head: 'scarf', hat: '#2f8a86', hair: '#2a1d1e', skin: '#b47a52', shirt: '#d9973a', legs: '#6d4a3c', skirt: 1 },
  stav: { head: 'curls', hair: '#2b2224', skin: '#c98e62', shirt: '#3f5f8f', legs: '#3f5f8f', tash: 1 },
  ferris: { head: 'bun', hair: '#6a625f', skin: '#eec7a8', shirt: '#4f7c6a', legs: '#5a4b44', skirt: 1, specs: 1 },
  kit: { head: 'cap', hat: '#c9543c', hair: '#c98a4c', skin: '#eab993', shirt: '#6c9dbb', legs: '#8a6a4c', kid: 1 },
  posy: { head: 'curls', hair: '#d9a05c', skin: '#eab993', shirt: '#e2b85a', legs: '#a5553f', kid: 1 },
  clarrie: { head: 'hat', hat: '#6d5646', hair: '#d9d4cc', skin: '#7d5238', shirt: '#a8b0a0', legs: '#5c5046', beard: '#d9d4cc' },
  tess: { head: 'bare', hair: '#4a3026', skin: '#d9a07a', shirt: '#eef0ea', legs: '#3f5f8f', cross: 1 },
  vern: { head: 'cap', hat: '#54606a', hair: '#a39a94', skin: '#dc9f7e', shirt: '#c9b27a', legs: '#54606a', tash: 1 },
  dot: { head: 'hat', hat: '#e2a08c', hair: '#cfc8c2', skin: '#efc6ac', shirt: '#8fa08a', legs: '#7a6a72', skirt: 1, specs: 1 },
  lou: { head: 'bare', hair: '#c9b79a', skin: '#e0a98a', shirt: '#b98a5c', legs: '#8a6047', beard: '#c9b79a' },
  gaz: { head: 'hat', hat: '#4e5a48', hair: '#3a2b24', skin: '#c58f6b', shirt: '#5f6b52', legs: '#4a463e' },
  ronnie: { head: 'bare', hair: '#8f4a2e', skin: '#e0a585', shirt: '#2f3338', legs: '#6b6a74' },
  tiny: { head: 'bare', hair: '#5a4a40', skin: '#d99a76', shirt: '#dfe0d8', legs: '#4d5a72', beard: '#5a4a40', big: 1 },
  s1: { head: 'bare', hair: '#c98a4c', skin: '#eab993', shirt: '#3f5f8f', legs: '#6b6a74' },
  s2: { head: 'curls', hair: '#2b2224', skin: '#8f5d40', shirt: '#7a8a5c', legs: '#4a463e' },
};
