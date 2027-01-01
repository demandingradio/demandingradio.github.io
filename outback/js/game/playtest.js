// Outback: the notes you write while playing (js/notes), joined on to the game.
P.parts.game.playtest = (game) => {
  const notes = P.makeNotes(game);

  Object.assign(game, { notes });
};
