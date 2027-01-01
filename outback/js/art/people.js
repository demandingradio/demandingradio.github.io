// Outback: the people of Mullock, on the same legs you stand on. How each one looks is in js/data/looks.js.
P.parts.artTown.people = (art) => {
  const { A } = art;

  const { parts: Q, draw, can, easel, legs, box, iron, planks, GAL, RED, GREY, CRM, OUT } = A,
    tone = (h, k) =>
      '#' +
      [1, 3, 5]
        .map((i) =>
          Math.max(0, Math.min(255, Math.round(parseInt(h.slice(i, i + 2), 16) * k + (k > 1 ? 14 * (k - 1) : 0))))
            .toString(16)
            .padStart(2, '0'),
        )
        .join('');

  // ---------- people, on the same legs you stand on ----------
  const top = (w) => Array(w).fill('................'),
    HAIRF = [...top(3), '.....oooooo.....', '....orrrrrro....', '...orRRrrrrro...', '...orRrrrrrro...', '...orrrrrrrro...'],
    HAIRS = [...top(3), '.....oooooo.....', '....orrRRrro....', '....orrrRrrro...', '....orrrrrrro...', '....orrrrrrro...'],
    BUNF = [
      ...top(1),
      '......oooo......',
      '.....orRrro.....',
      '....oorrrroo....',
      '...orrRRrrrro...',
      '...orRrrrrrro...',
      '...orrrrrrrro...',
      '...orrrrrrrro...',
    ],
    BUNS = [
      ...top(1),
      '...oooo.........',
      '..orRrro........',
      '..orrrrooooo....',
      '...oorrRRrrro...',
      '....orrrRrrro...',
      '....orrrrrrro...',
      '....orrrrrrro...',
    ],
    CAPF = [...top(3), '.....oooooo.....', '....oJHHHHHo....', '...oJHHHHHHHo...', '...oHHHHHHHHo...', '..oohhhhhhhhoo..'],
    CAPS = [...top(3), '.....oooooo.....', '....oHJJHHHo....', '....oHHHHHHHo...', '....oHHHHHHHooo.', '....ohhhhhhhhhho'],
    SCF = [...top(3), '.....oooooo.....', '....oHJJHHHo....', '...oHJHHHHHHo...', '...oHHHHHHHHo...', '...oHhhhhhhHo...'],
    // and for the people on the train: long, bobbed, bald, tied back, a beret
    BALDF = [...top(3), '.....oooooo.....', '....oZZSSSSo....', '...oZZSSSSSSo...', '...oSSSSSSSSo...', '...orSSSSSSro...'],
    BALDS = [...top(3), '.....oooooo.....', '....oSZZSSSo....', '....oSZSSSSSo...', '....orSSSSSSo...', '....orrSSSSSo...'],
    LONGF = [...top(3), '.....oooooo.....', '....orRRrrro....', '...orRRrrrrro...', '..orRrrrrrrrro..', '..orrrrrrrrrro..'],
    LONGS = [...top(3), '.....oooooo.....', '....orrRRrro....', '...orrrrRrrro...', '...orrrrrrrro...', '...orrrrrrrro...'],
    BERF = [...top(2), '......ooooo.....', '...oooHJJHHoo...', '..oHJJHHHHHHHo..', '..oHHHHHHHHhho..', '...oohhhhhhoo...', '...orrrrrrrro...'],
    BERS = [...top(2), '....ooooo.......', '..ooHJJHHoo.....', '..oHJJHHHHHo....', '..ohHHHHHHHho...', '...oohhhhhhoo...', '....orrrrrrro...'],
    CURLF = [...top(2), '....o.oo.oo.....', '...oroRrorroo...', '..orrRRrrrrrro..', '..orRrrrrrrrro..', '..orrrrrrrrrro..', '..oorrrrrrrroo..'];

  const HEAD = {
      hat: [Q.HATF, Q.HATF, Q.HATS],
      bare: [HAIRF, HAIRF, HAIRS],
      bun: [BUNF, BUNF, BUNS],
      cap: [CAPF, CAPF, CAPS],
      scarf: [SCF, SCF, HAIRS.map((r) => r.replace(/r/g, 'H').replace(/R/g, 'J'))],
      curls: [CURLF, CURLF, HAIRS],
      bald: [BALDF, BALDF, BALDS],
      long: [LONGF, LONGF, LONGS],
      bob: [LONGF, LONGF, LONGS],
      tail: [HAIRF, HAIRF, HAIRS],
      beret: [BERF, BERF, BERS],
    },
    SK = {
      a: ['....oTTTTTTo....', '...oTTTtTTTTo...', '...oTTTtTTTTo...', '...ottttttttо...'.replace('о', 'o'), '....oKKooKKo....'],
      b: ['....oTTTTTTo....', '...oTTTtTTTTo...', '...oTTTTtTTTo...', '...otttttttto...', '....ooooKKo.....'],
      c: ['....oTTTTTTo....', '...oTTTtTTTTo...', '...oTTtTTTTTo...', '...otttttttto...', '.....oKKoooo....'],
    };

  // hair that comes down past the ears: rows of the body, from in front, behind and the side
  const patch = (rows, more) => rows.map((r, i) => (more[i] ? [...more[i]].map((c, x) => (c === ' ' ? r[x] : c)).join('') : r)),
    BOB = {
      f: { 1: '..or        ro..', 2: '..or        ro..', 3: '..orro    orro..', 4: '...ooo    ooo...' },
      b: { 0: '..orrrrrrrrrro..', 1: '..orrrrrrrrrro..', 2: '..orrrrrrrrrro..', 3: '..orrrrrrrrrro..', 4: '...oooooooooo...' },
      s: { 0: '...orrrr        ', 1: '...orrrr        ', 2: '...orrrr        ', 3: '...orrro        ', 4: '....oooo        ' },
    },
    LONG = {
      f: { ...BOB.f, 4: '..orro    orro..', 5: '..orro    orro..', 6: '..orro    orro..', 7: '...oo      oo...' },
      b: { ...BOB.b, 4: '..orrrrrrrrrro..', 5: '..orrrRrrRrrro..', 6: '..orrrrrrrrrro..', 7: '...orrrrrrrro...', 8: '....oooooooo....' },
      s: { ...BOB.s, 4: '...orrro        ', 5: '...orrro        ', 6: '...orrro        ', 7: '....oro         ' },
    },
    TAIL = {
      b: { 4: '      orro      ', 5: '      orro      ', 6: '      orro      ', 7: '      orro      ', 8: '       oo       ' },
      s: { 1: '..ooo           ', 2: '..orro          ', 3: '..orro          ', 4: '..orro          ', 5: '...oo           ' },
    },
    HAIR = { bob: BOB, long: LONG, tail: TAIL },
    // sitting down: from in front or behind, and from the side
    SEAT = {
      f: ['....oTTTTTTo....', '....oTTttTTo....', '....oKKooKKo....', '....ooo..ooo....'],
      s: ['....oTTTTTTTo...', '....otTTTTTTo...', '.....oooooTTo...', '.........oKKKo..', '.........ooooo..'],
    };

  // sitting: 1 for one picture each way, sat down; 2 for eyes shut
  function person(k, sitting) {
    const L = P.LOOKS[k] || P.LONGWATER.looks[k] || P.ABOARD[k].look,
      p = {
        ...Q.YP,
        r: L.hair,
        R: tone(L.hair, 1.25),
        S: L.skin,
        s: tone(L.skin, 0.82),
        B: L.shirt,
        q: tone(L.shirt, 1.22),
        k: tone(L.shirt, 0.75),
        T: L.legs,
        t: tone(L.legs, 0.8),
        N: L.tie || (L.cross ? '#c9543c' : tone(L.shirt, 0.8)),
        n: L.cross ? '#c9543c' : L.shirt,
        b: tone(L.shirt, 0.5),
        Z: tone(L.skin, 1.18),
        V: L.in || L.shirt,
        W: L.stripes || L.shirt,
        j: L.brass === 1 ? '#e8c058' : L.brass || L.shirt,
      };
    if (L.hat) Object.assign(p, { H: L.hat, J: tone(L.hat, 1.18), h: tone(L.hat, 0.68), b: tone(L.hat, 0.5) });
    const face = (rows) =>
        rows.map((r, i) => {
          if (L.specs && i === 1) r = r.replace('SSeSSeSS', 'SgegSgeg'.slice(0, 8));
          if (L.stripes && i > 5 && i < 10) r = r.replace('BBBBBB', 'WBBWBB').replace('kBBBBk', 'kBWBBk');
          if (L.in && i > 5 && i < 9) r = i === 6 ? r.replace('BNNB', 'VNNV') : r.replace('BBBBBB', 'BBVVBB').replace('WBBWBB', 'WBVVBW');
          if (L.brass && i > 6 && i < 10) r = r.replace('BBBB', 'jBBj').replace('BVVB', 'jVVj');
          if (L.beard && i >= 3 && i <= 4) r = r.replace(/[Ss]/g, 'w');
          if (L.tash && i === 3) r = r.replace('SSssSS', 'SrrrrS');
          if (L.lips && i === 3) r = r.replace('SSssSS', 'SSllSS');
          return r;
        }),
      side1 = (rows) => rows.map((r, i) => (L.beard && i >= 3 && i <= 4 ? r.replace(/S/g, 'w') : r));
    Object.assign(p, { g: '#cfe0e4', w: L.beard || '#fff', l: '#b4452f' });
    if (typeof L.specs === 'string') p.g = L.specs;
    if (sitting === 2) p.e = tone(L.skin, 0.62);
    const [hf, hb, hs] = HEAD[L.head],
      down = HAIR[L.under || L.head] || {},
      back0 =
        L.head === 'scarf'
          ? Q.BB.map((r, i) => (i < 4 ? r.replace(/r/g, 'H') : r))
          : L.head === 'bald'
            ? Q.BB.map((r, i) => (i < 2 ? r.replace(/rrrrrrrr/, i ? 'rrrrrrrr' : 'rSSSSSSr') : r))
            : Q.BB,
      back = down.b ? patch(back0, down.b) : back0,
      front = down.f ? patch(Q.BF, down.f) : L.head === 'bald' ? patch(Q.BF, { 0: '....r      r    ' }) : Q.BF,
      side0 = down.s ? patch(Q.BS, down.s) : Q.BS,
      side = L.stripes ? side0.map((r, i) => (i > 5 && i < 9 ? r.replace('BBBB', 'BWBW') : r)) : side0,
      LG = L.skirt ? { f: SK, s: SK } : { f: Q.LF, s: Q.LS };
    const Y = (h, b, l, f) => {
      const c = draw([...h, ...b, ...l], p, f);
      if (!L.kid && !L.big) return c;
      const w = L.kid ? 13 : 19,
        hh = L.kid ? 18 : 27,
        [z, g] = can(w, hh);
      g.drawImage(c, 0, 0, c.width, c.height, 0, 0, w, hh);
      return z;
    };
    if (sitting === 1) {
      const sat = { 2: Y(hf, face(front), SEAT.f), 3: Y(hb, back, SEAT.f), 0: Y(hs, side1(side), SEAT.s), 1: Y(hs, side1(side), SEAT.s, 1) };
      P.coat('cloth', sat);
      return sat;
    }
    const F = LG.f,
      S1 = LG.s;
    const all = {
      2: [F.b, F.a, F.c, F.a].map((l) => Y(hf, face(front), l)),
      3: [F.b, F.a, F.c, F.a].map((l) => Y(hb, back, l)),
      0: [S1.b, S1.a, S1.b, S1.c].map((l) => Y(hs, side1(side), l)),
      1: [S1.b, S1.a, S1.b, S1.c].map((l) => Y(hs, side1(side), l, 1)),
    };
    P.coat('cloth', all);
    return all;
  }

  const folk = {};

  for (const k in P.LOOKS) folk[k] = person(k);

  A.person = person;

  Object.assign(art, { can, easel, legs, box, iron, planks, GAL, RED, GREY, CRM, OUT, tone, folk });
};
