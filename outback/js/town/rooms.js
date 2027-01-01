// Outback: the insides of the buildings in Mullock. Adds T.ROOMS, T.enter, T.exit, T.roomTick and the rest to T.
P.makeRooms = (S, T) => P.build('rooms', ['counters', 'darts', 'roomsMainStreet', 'roomsHallSchoolClinic', 'roomsEdgeOfTown', 'roomStep'], { S, T });
