// Outback: notes while you’re playing. N stops the game and lets you write one; it’s kept with a picture and where you were. All of them go into one file when you ask.
P.makeNotes = (game) => P.build('notes', ['keeping', 'facts', 'file', 'page'], { game }).N;
