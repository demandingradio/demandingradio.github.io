/* Made-up places, at every scale. The world is cut into squares; each square at each
   level may hold one named place, always the same one for the same world. */

const HEAD = 'Mar Kel Tor Ash Bren Cor Dun El Fen Gal Har Is Jor Lor Mer Nor Os Pel Quil Ren Sel Tam Ul Var Wen Yar Zan Bal Cal Dra Est Hol Ivor Lun Mos Ner Orm Pen Ros Sten Tir Vel Wick Aud Bly Ker Sul Thal Rud Eas'.split(' ');
const MID = 'a e i o u an en or il ar os un el ia o a e i'.split(' ');
const TAIL = 'mere dale wen land ria gard wick more ness ton holm by mark via dor lund rin sey tha vane moor stead ro na lia den'.split(' ');

// [at least this many km across, words for land, words for water]; * is the name
const KINDS = [
  [8000, ['*'], ['* Ocean', '* Ocean', 'Great * Sea']],
  [900, ['*'], ['* Sea', 'Sea of *', '* Basin', '* Deep']],
  [120, ['*', '* Highlands', 'Vale of *', '* Plains'], ['* Sea', 'Gulf of *', '* Strait', '* Deep']],
  [12, ['*', '* Forest', '* Hills', 'Mount *'], ['* Sound', '* Bay', 'Lake *', '* Reach']],
  [1.2, ['*', '* Hill', '* Common', '* Heath'], ['* Bay', 'Lake *', '* Water', '* Cove']],
  [0.1, ['* Field', '* Knoll', '* Rise', '* Point'], ['* Cove', '* Pond', '* Inlet', '* Pool']],
  [0.008, ['* Bank', '* Rock', '* Ledge', '* Hummock'], ['* Pool', '* Pond', '* Channel']],
  [0.0005, ['* Stone', '* Boulder', '* Tuft', '* Slab'], ['* Pool', '* Puddle', '* Trickle']],
  [0.00002, ['* Pebble', '* Shell', '* Chip'], ['* Puddle', '* Splash', '* Dribble']],
  [0, ['* Grain', '* Speck', '* Crumb'], ['* Drop', '* Droplet', '* Bead']]
];

const Names = {
  cache: new Map(),
  clear() { this.cache.clear(); },
  /* The place in square (ix,iy) at level L, or null if there isn't one. */
  place(world, L, ix, iy) {
    const key = L + ':' + ix + ':' + iy;
    if (this.cache.has(key)) return this.cache.get(key);
    if (this.cache.size > 6000) this.cache.clear();
    const wrap = ((ix % (1n << BigInt(L))) + (1n << BigInt(L))) % (1n << BigInt(L));
    let h = hash(Number(BigInt.asIntN(32, wrap)), Number(BigInt.asIntN(32, iy)), octSeed(world.seed, 300 + L));
    const roll = n => { h = hash(h | 0, n, 0x51ED27); return h % n; };
    const sq = 1n << BigInt(FB - L);
    let found = null;
    // the best of five spots: as far from any shore as possible
    if (roll(100) < 78) for (let i = 0; i < 5; i++) {
      const X = ix * sq + sq * BigInt(150 + roll(700)) / 1000n, Y = iy * sq + sq * BigInt(150 + roll(700)) / 1000n;
      if (Y < ONE / 45n || Y > ONE / 2n - ONE / 45n) continue;
      const v = world.at(mod1(X), Y, Math.max(1, L - 1));
      if (Math.abs(v) > (v > 0 && L < 5 ? 0.25 : 0.5) && (!found || Math.abs(v) > Math.abs(found.v))) found = { X, Y, v };
    }
    if (found) {
      const pick = a => a[roll(a.length)], km = 40075 * 2 ** -L;
      const name = pick(HEAD) + (roll(5) < 2 ? pick(MID) : '') + pick(TAIL);
      const kind = KINDS.find(k => km >= k[0]);
      found.water = found.v < 0;
      found.text = pick(kind[found.water ? 2 : 1]).replace('*', name);
      found.key = key; found.L = L;
    }
    this.cache.set(key, found);
    return found;
  }
};
