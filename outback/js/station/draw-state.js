// Outback: where the camera is, what time it is for things that sway, and D, which the rest of the game uses.
P.parts.stationDraw.state = (picture) => {
  const { flocks, light, LK, puff, S, tile } = picture;

  const cam = { x: S.me.x, y: S.me.y, set: false };

  picture.time = 0;
  picture.gust = 0.3;
  picture.fr = 0;
  picture.warmed = 0;

  const D = {
    light,
    cam,
    puff,
    flocks,
    look: LK,
    get gust() {
      return picture.gust;
    },
    sounds: null,
    tile,
  };

  Object.assign(picture, { cam, D });
};
