// Outback: what the rest of the game uses: D.frame draws whichever place you’re in.
P.parts.townDraw.frame = (picture) => {
  const { D, drawP, DUSK, glow, LK, put, sky, T, tint, town2, WETD, yardAt } = picture;

  D.tick = (dt) => {
    picture.time += dt;
  };

  D.reset = () => {
    D.set = 0;
  };

  D.frame = (g, w, h) => D[T.at](g, w, h);

  D.puff = () => {};

  D.room = town2.room(D, { put, glow, tint, sky, WETD, DUSK, drawP, back: yardAt, LK });
};
