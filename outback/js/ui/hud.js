// Outback: what’s always on the screen. P.makeHud gives back hud.
P.makeHud = (S, A, ui) => P.build('hud', ['hudWeather', 'hudClock', 'hudJobTools'], { S, A, ui }).H;
