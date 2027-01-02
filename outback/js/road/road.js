// Outback: the road to Mullock: the drive, and what you meet on it. No drawing in this file or the ones without draw- in their names. P.makeRoad(S) gives back R; R.begin sets off, R.tick(dt, keys) moves it on, what happens goes in R.ev.
P.makeRoad = (S) => P.build('road', ['route', 'scenery', 'state', 'surface', 'herds', 'birds', 'cars', 'meet', 'begin', 'steering', 'step', 'handle'], { S }).R;
