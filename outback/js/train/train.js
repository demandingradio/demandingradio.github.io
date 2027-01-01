// Outback: the train standing at Longwater: a copy of the one in Carriage, car for car, with everybody who rides on it. P.makeTrain adds T.train: into(i) a car, off, near (which door you’re at), step, chat.
P.makeTrain = (S, T) => P.build('train', ['cars', 'aboard', 'ride'], { S, T, L: T.longwater });
// and how its insides are drawn: picture.frame is one picture of the car you’re in
P.makeTrainDraw = (S, T, A, ui, LK, sky, D) => P.build('trainDraw', ['shell', 'fittings', 'frame'], { S, T, A, ui, LK, sky, Z: D }).frame;
