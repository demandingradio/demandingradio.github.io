// Outback: the other dogs, cut from the first one’s cloth, and the mob with its wool off.
P.parts.artMore.pups = (art) => {
  const { A } = art;

  // ---------- two more dogs, cut from Midge's cloth, and the mob with its wool off ----------
  const pups = [
      { R: '#4a4044', r: '#332b30', o: '#171013', t: '#c98a4c', e: '#0c0809', n: '#0c0809', p: '#e58a86', w: '#f0d9b0' },
      { R: '#e2bd86', r: '#c39a62', o: '#5a3a24', t: '#f6e6c4', e: '#1a1012', n: '#3a221a', p: '#e58a86', w: '#fff3d8' },
    ].map((p) => A.dogIn(p)),
    shorn = A.sheepIn({ W: '#fff6ee', w: '#f8e6da', d: '#dcb5a4', o: '#80574a', F: '#ecd0ba', f: '#c89a86', e: '#2b1a1a', l: '#9d7860' }),
    shornDark = A.sheepIn({ W: '#a89a98', w: '#978887', d: '#7d6c6d', o: '#3a2c30', F: '#6b544d', f: '#4c393a', e: '#f0dcae', l: '#3a2b2c' });

  Object.assign(art, { pups, shorn, shornDark });
};
