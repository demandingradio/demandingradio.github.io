// Outback: the roos, as seen a long way off or from the road.
P.parts.artMore.roo = (art) => {
  const { easel } = art;

  const RO = [
      ['#d07f56', '#b2613e', '#8a452f'],
      ['#b9b1a9', '#968d88', '#6f6768'],
      ['#a08a76', '#7f6b5b', '#5d4d44'],
      ['#8a6f66', '#6b5450', '#4c3b3b'],
    ],
    BE = ['#f0dcc6', '#e2c7ae', '#c4a48c'];

  const roo = RO.map((C) => {
    const sit = (look) => {
        const e = easel(24, 27);
        e.limb(6, 20, 0, 24.4, 2, C[1], C[2])
          .blob(9, 18, 5, 4.6, C)
          .blob(11, 12.8, 3.6, 5.4, C)
          .blob(13, 14.6, 1.7, 4, BE)
          .limb(7, 24, 13, 24, 1.6, C[1], C[2])
          .limb(13, 11.6, 15.6, 14.4, 1, C[2]);
        const y = look ? 0 : 1.6;
        e.blob(13, 7.6 + y / 2, 2, 2.6, C)
          .blob(15, 4.8 + y, 2.8, 2, C)
          .dot(17.4, 5 + y, '#2b1a1a')
          .dot(15, 4 + y, '#1c1114')
          .limb(12.4, 3 + y, 11.4, 0 + y, 1, C[1], C[2])
          .limb(14, 3 + y, 14, 0 + y, 1, C[1], C[2]);
        return e.done('#33211f');
      },
      hop = (up) => {
        const e = easel(30, 26);
        if (up)
          e.limb(8, 13, 0, 9, 2, C[1], C[2])
            .blob(13, 13, 6, 4, C)
            .blob(18.6, 10.6, 3.8, 3, C)
            .limb(9, 15, 4, 19, 2, C[1], C[2])
            .limb(4, 19, 0, 21, 1.4, C[2])
            .limb(19, 13, 20, 16, 1, C[2])
            .blob(23.6, 7.4, 2.8, 2, C)
            .dot(26, 7.8, '#2b1a1a')
            .dot(23.6, 6.6, '#1c1114')
            .limb(21, 6, 18.6, 3.6, 1.2, C[1], C[2]);
        else
          e.limb(7, 18, 0, 15, 2, C[1], C[2])
            .blob(12, 17, 5.6, 4.4, C)
            .blob(16.6, 13, 3.6, 3.8, C)
            .limb(10, 21, 16, 23.4, 1.8, C[1], C[2])
            .limb(17, 15, 19, 18, 1, C[2])
            .blob(21, 9.4, 2.8, 2, C)
            .dot(23.4, 9.8, '#2b1a1a')
            .dot(21, 8.6, '#1c1114')
            .limb(18.4, 8, 16.6, 5, 1.2, C[1], C[2]);
        return e.done('#33211f');
      };
    return { sit: sit(0), look: sit(1), hop: [hop(0), hop(1)] };
  });

  Object.assign(art, { roo });
};
