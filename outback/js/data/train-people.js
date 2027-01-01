// Outback: everybody aboard the train at Longwater: the same people as in Carriage, how each looks here, and what they say. Where they are at what hour is in train-made.js.
// look: as in looks.js, and more: head can be long, bob, bald, tail or beret; in: what’s under the jacket; stripes: a second colour down the shirt
P.ABOARD = {
  // ---------- who works on it ----------
  odile: {
    name: 'Odile',
    role: 'the train manager',
    look: {
      head: 'cap',
      under: 'bob',
      hat: '#26305c',
      hair: '#b4b4b8',
      skin: '#e2b496',
      shirt: '#2c3a72',
      in: '#f4f0e6',
      legs: '#242c50',
      tie: '#f4f0e6',
      brass: 1,
    },
    say: [
      'Good day. All in order?',
      'We are standing at Longwater. It is not on my timetable. I have made room for it.',
      'Bon. Nothing is wrong. I am only making sure of it.',
      'Good day. I have the hour, if you want it later.',
    ],
  },
  anselm: {
    name: 'Anselm',
    role: 'the night conductor',
    look: { head: 'cap', hat: '#24222a', hair: '#9a9690', skin: '#e0ac8a', shirt: '#2c2a34', legs: '#2a2830', tie: '#4a4654', tash: '#b8b4ac', brass: 1 },
    say: [
      'Good evening. Or whichever it is.',
      'I have a moment. A conductor always has a moment. It is hours he is short of.',
      'There you are. All doors shut, before you ask.',
    ],
  },
  desmond: {
    name: 'Desmond',
    role: 'the barman',
    look: { head: 'bare', hair: '#2a2426', skin: '#5e3a2a', shirt: '#f2ece0', legs: '#2c2a30', tie: '#2a2228', beard: '#8c8480' },
    say: ['What’ll it be? Sorry. Habit. I mean: all right?', 'There you are. Go on.', 'Afternoon, evening, whichever it is.'],
  },
  felix: {
    name: 'Felix',
    role: 'the pianist',
    look: { head: 'bare', hair: '#241c20', skin: '#e4b492', shirt: '#2e2a32', in: '#f4eee2', legs: '#28262c', tie: '#241c20' },
    say: [
      'Servus. For you, anything. What will it be?',
      'Na ja. There you are. Ask me something, I’m in voice.',
      'Good day. Or evening. I keep theatre hours, I never know which.',
      'Na ja. A silence. I’d fill it, but I charge after six.',
    ],
  },
  mina: {
    name: 'Mina',
    role: 'the purser',
    look: { head: 'bob', hair: '#dcb468', skin: '#ecbc9c', shirt: '#6e685c', in: '#2c2a38', legs: '#2f3850', specs: 1 },
    say: [
      'So. Good day. Stamp, book, key, or something lost?',
      'Yes? I am the purser. If it has a number or a lock, it is mine.',
      'Keys. One, two. Nine. Still nine.',
    ],
  },
  hartwell: {
    name: 'Hartwell',
    role: 'the butler',
    look: { head: 'bare', hair: '#8a8a90', skin: '#e2b496', shirt: '#2c2a32', in: '#f4eee2', legs: '#28262c', tie: '#201c22' },
    say: [
      'Good day. Is there something I may do?',
      'Good day. If there is anything at all, I am generally within a car and a half.',
      'I walk at one pace. You will find it easy to keep and difficult to improve.',
    ],
  },
  tamsin: {
    name: 'Tamsin',
    role: 'the waitress',
    look: { head: 'bun', hair: '#241a1e', skin: '#7a4c34', shirt: '#2e2a32', in: '#f4eee2', legs: '#28262c' },
    say: [
      'Hiya. You’re not at a table, so I’m allowed to say hiya.',
      'You all right? That’s not a question where I’m from. It’s hello.',
      'Go on, then. I’ve got about ninety seconds and I’m spending them on you.',
    ],
  },
  bridie: {
    name: 'Bridie',
    role: 'the housekeeper',
    look: { head: 'bun', hair: '#9c989c', skin: '#e0a684', shirt: '#5c88bc', in: '#f4eee2', legs: '#5c5c68' },
    say: ['Is it a towel? It’s nearly always a towel.', 'Hello, pet. I’ve four minutes. I’ll give you five.', 'Now. What can I do for you that isn’t a towel?'],
  },
  halina: {
    name: 'Halina',
    role: 'the attendant for cars 7 and 8',
    look: { head: 'tail', hair: '#2a2024', skin: '#dca682', shirt: '#a09ea6', in: '#f4eee2', legs: '#2a282e' },
    say: [
      'One moment. …So. Now I am with you.',
      'Good day. You need something, or you are only passing?',
      'Good day. Mind trolley. If you see no trolley, mind it more.',
    ],
  },
  emil: {
    name: 'Emil',
    role: 'the attendant for cars 4 to 6',
    look: { head: 'bare', hair: '#3a2c28', skin: '#dca682', shirt: '#9a9ca6', in: '#33406a', legs: '#2a282e', specs: 1 },
    say: [
      'Excuse me. I was reciting. It is quieter than it looks.',
      'Good day. I say “day” to be safe. It covers the most hours.',
      'If it is a question about a rule, I should warn you that I enjoy those.',
    ],
  },
  ruth: {
    name: 'Ruth',
    role: 'the engineer',
    look: { head: 'bald', hair: '#9a7a54', skin: '#dfa684', shirt: '#5872a4', legs: '#4c6494', tie: '#c04a34' },
    say: [
      'Mind the step. There’s aye a step.',
      'Lamp, tap or radiator. It’s aye one of the three.',
      'Lights on, water hot, book in ink. Ask me something easy.',
    ],
  },
  gaspard: {
    name: 'Gaspard',
    role: 'the chef',
    look: { head: 'bald', hair: '#d49474', skin: '#de9c7a', shirt: '#f4f0e8', legs: '#5c5a62', brass: '#c8c0b4' },
    say: [
      'Non. Whatever it is. Non. …What is it?',
      'The dining car is that way. I am not on the menu.',
      'You are lost? Everybody who finds me is lost, or wants salt.',
    ],
  },
  wen: {
    name: 'Wen',
    role: 'the baker',
    look: { head: 'cap', under: 'bob', hat: '#f4f0e8', hair: '#231c22', skin: '#e0ac84', shirt: '#f4f0e8', legs: '#f0ece4', skirt: 1 },
    say: ['Have you eaten? Eaten. Not coffee.', 'Is something wrong with the rolls?', 'Three minutes. Then something needs turning.'],
  },
  teo: {
    name: 'Teo',
    role: 'the kitchen porter',
    look: { head: 'bare', hair: '#54423a', skin: '#dfac8a', shirt: '#e8e4dc', in: '#33426e', legs: '#3c4664' },
    say: ['Hello. I have two minutes. Maybe three.', 'You look for somebody? I am only the pots.', 'Oh. Hello. Wait, the hands are wet. They are always wet.'],
  },
  ferenc: {
    name: 'Ferenc',
    role: 'the maître d’',
    look: { head: 'bare', hair: '#241c20', skin: '#dfac8a', shirt: '#2c2a32', in: '#f4eee2', legs: '#28262c', tie: '#f4eee2' },
    say: [
      'At your service. It is not a figure of speech; it is the whole job.',
      'You find me between two rooms. I am less use here, and exactly as polite.',
      'Until the next meal. There is always a next meal.',
    ],
  },
  sunniva: {
    name: 'Sunniva',
    role: 'the spa therapist',
    look: { head: 'tail', hair: '#d8b068', skin: '#eab898', shirt: '#f2eee6', legs: '#ece8e0' },
    say: ['Ja. You. Say it slowly, whatever it is.', 'Shoulders. Down. …Ja.', 'You stand as if on one leg. Stand on both. Now. Go on.'],
  },
  tomas: {
    name: 'Tomás',
    role: 'the man from the fitness car',
    look: { head: 'bare', hair: '#241c20', skin: '#cf9870', shirt: '#2f3c70', stripes: '#7fb4d8', legs: '#2c3660' },
    say: [
      'Eso! Look who is warming up. Come, come.',
      'Good. You. I have a question about your left foot and it is not a rude one.',
      'You walk like somebody who was good at something once. Don’t tell me what. I’m scouting.',
    ],
  },
  // ---------- who’s only riding on it ----------
  june: {
    name: 'June',
    role: 'your neighbour in 16A',
    look: { head: 'bob', hair: '#251c20', skin: '#eab898', shirt: '#94735a', in: '#5a3c30', legs: '#8a6a52', skirt: 1, lips: 1 },
    say: [
      'Oh, hello. Have you come in off the platform? You’ve brought some of it with you.',
      'I’m a piano tuner. I only listen for what’s wrong. It’s a terrible habit, in company.',
      'There’s a jigsaw in the games car. It’s nearly done. Somebody ought to finish it.',
    ],
  },
  nico: {
    name: 'Nico',
    role: 'the boy',
    look: { head: 'bare', hair: '#2a1e1e', skin: '#dca27a', shirt: '#3558a8', stripes: '#c04038', legs: '#46587c', kid: 1 },
    say: [
      'Allora. What have you got?',
      'Question. No, three questions. No, you go first.',
      'Is that your dog? Does she have a ticket?',
      'How tall are you? Can you touch the ceiling without jumping? Show me.',
    ],
  },
  munro: {
    name: 'Professor Munro',
    role: 'the man with the stopwatch',
    look: { head: 'bare', hair: '#c8c2b8', skin: '#e2b496', shirt: '#7c6c58', in: '#7e2f38', legs: '#2c2a30' },
    say: [
      'Is it yourself. I was just thinking about culverts. You’ve rescued me, or them.',
      'Good day to you. I’m between observations. It’s a rare condition. Make use of it.',
      'Ah. A footstep I know.',
    ],
  },
  enid: {
    name: 'Enid',
    role: 'the lady with the pencil',
    look: { head: 'bare', hair: '#ccc8c4', skin: '#e4b698', shirt: '#74684e', in: '#f0ead8', legs: '#2e2c30' },
    say: [
      'Fourteen down. Good. I was hoping for a word with you.',
      'You’ve a question. Put it plainly. I’ll make it difficult myself.',
      'Not unless you’ve eight letters.',
    ],
  },
  finch: {
    name: 'Finch',
    role: 'the man in the brown suit',
    look: { head: 'bare', hair: '#2c2226', skin: '#e4b492', shirt: '#7e5838', in: '#f4eee2', legs: '#74502f', tie: '#3c5a3c' },
    say: [
      'Is that you. Thought so. I know the walk.',
      'How are you finding it? The train. I ask everyone. I get a different train every time.',
      'There you are. I’d have found you in a minute. It’s a train; there’s only the two directions.',
    ],
  },
  pym: {
    name: 'Mr Pym',
    role: 'the man in the linen suit',
    look: { head: 'bald', hair: '#5c4438', skin: '#e4b492', shirt: '#efe6d2', legs: '#eae0ca', tie: '#4c7a5c' },
    say: [
      'Oh! Good… is it afternoon? I’m so sorry. Good whichever it is.',
      'Good day. I was just… I’m so sorry. I wasn’t just anything. I was standing.',
      'Hello. I slept. I’m telling everyone who’ll stand still. Thank you for standing still.',
    ],
  },
  greta: {
    name: 'Greta',
    role: 'the lady in the navy jersey',
    look: { head: 'bare', hair: '#d8d4cc', skin: '#d89a78', shirt: '#30478c', legs: '#a89878' },
    say: [
      'Well? Say what you see. I always do.',
      'You look tired. I say what I see. Nobody has died of it yet.',
      'Don’t creep! On a ship a person who creeps gets a bucket over them.',
    ],
  },
  rosalba: {
    name: 'Rosalba',
    role: 'the grandmother in black',
    look: { head: 'bun', hair: '#a4a0a4', skin: '#dca684', shirt: '#2e2a30', legs: '#2c282e', skirt: 1, tie: '#d0a848' },
    say: [
      'Have you eaten? Don’t answer. I can see.',
      'Thin. I say it to everybody. With you it’s also true.',
      'You. Come here. You look like nobody fed you since the station. Which station, boh.',
    ],
  },
  miriam: {
    name: 'Miriam',
    role: 'the lady in the big glasses',
    look: { head: 'bob', hair: '#94929a', skin: '#e2b092', shirt: '#8c6c94', legs: '#4c4a50', specs: 1 },
    say: [
      'Hello, you. Still upright? Good. It’s all I ask of anybody now.',
      'Go on. Send the next one in. …No. Don’t. That was a joke.',
      'Oh, it’s you. Good. I was afraid it’d be someone with a knee.',
    ],
  },
  estelle: {
    name: 'Estelle',
    role: 'the lady with the pearls',
    look: { head: 'bun', hair: '#c4c0c4', skin: '#e8bc9c', shirt: '#c8bcd4', in: '#2c3462', legs: '#2c3462', skirt: 1, lips: 1 },
    say: [
      'Hello again. I’d offer you tea, but I seem to be between pots.',
      'Are you following, or merely behind? There’s a difference in law.',
      'Sit down, do. You make the place look untidy standing.',
    ],
  },
  conrad: {
    name: 'Conrad',
    role: 'the old gentleman',
    look: { head: 'bald', hair: '#c8c2b8', skin: '#e4bc9e', shirt: '#7e6c4c', in: '#f4eee2', legs: '#6a6250', tie: '#9c3f40', tash: '#d8d4cc' },
    say: ['Ashby. How do you do. Have we met?', 'How do you do. I wonder, do you happen to know when we get in?', 'Ah. Company. Capital.'],
  },
  lev: {
    name: 'Lev',
    role: 'the man with the pocket chess set',
    look: { head: 'bald', hair: '#dcb496', skin: '#e0ae8e', shirt: '#65646c', in: '#e8e0d0', legs: '#5e5c64' },
    say: [
      'Sit. Standing people think they are leaving.',
      'So. You want something, or you want to lose something?',
      'You stand like a pawn on the seventh. Hopeful. It does not suit you.',
    ],
  },
  tad: {
    name: 'Tad',
    role: 'the man in the lumberjack shirt',
    look: { head: 'bare', hair: '#c8c4bc', skin: '#dfa684', shirt: '#bc3a34', stripes: '#3a2228', legs: '#46587c', beard: '#d8d4cc', specs: 1 },
    say: ['Sit, sit. I heard you two doors back.', 'Sure, I got time. Time I got in every pocket.', 'Listen. …No, nothing. I just like to start that way.'],
  },
  kenji: {
    name: 'Kenji',
    role: 'the young man with the cameras',
    look: { head: 'bare', hair: '#c8a45c', skin: '#e4b48c', shirt: '#7c7c4c', legs: '#54545c', tie: '#2a2428' },
    say: [
      'Ah. Hello. One moment. …So. Now I am here.',
      'Is it the hour? …No. I check anyway.',
      'The light here is red. I have used one whole film on a fence.',
    ],
  },
  benedict: {
    name: 'Benedict',
    role: 'the big man in black',
    look: { head: 'bald', hair: '#2a2024', skin: '#63402e', shirt: '#38343a', legs: '#2c2a30' },
    say: [
      'My friend. How are you? Take your time. The train does.',
      'You are welcome. I say it the Kumasi way: at the beginning.',
      'Good. A face I don’t have to be anything for. How are you keeping?',
    ],
  },
  lavinia: {
    name: 'Lavinia',
    role: 'the lady in green velvet',
    look: { head: 'bun', hair: '#7a3428', skin: '#f0c4a8', shirt: '#24704e', legs: '#2a282e', lips: 1 },
    say: [
      'There you are. I wondered when.',
      'Yes? I’ve a minute. You may have it.',
      'You. Good. Stand with me. I’ve nothing to say, darling, and I’d like company while I don’t say it.',
    ],
  },
  edith: {
    name: 'Edith',
    role: 'the lady in tweed',
    look: { head: 'bun', hair: '#8c8a90', skin: '#e2ae90', shirt: '#6e604c', in: '#f0ead8', legs: '#6e6250', specs: 1 },
    say: [
      'Good day. You may speak. I shall tell you when you may stop.',
      'Good day. Stand up straight. You are a person, not a question mark.',
      'Yes? I am listening. That is not the same as being at leisure.',
    ],
  },
  maud: {
    name: 'Maud',
    role: 'the lady in the pale blue cardigan',
    look: { head: 'bob', hair: '#d4d0d4', skin: '#ecc0a4', shirt: '#a8c8dc', in: '#f0dcc0', legs: '#ecd4b8', skirt: 1 },
    say: [
      'There you are. I’d my face ready for somebody else.',
      'Edith says I talk to anybody. I don’t. I talk to anybody who stops.',
      'Oh! Hello. I was only looking. I look in at everything. It doesn’t cost.',
    ],
  },
  cordelia: {
    name: 'Cordelia',
    role: 'the lady in the pink jacket',
    look: { head: 'bob', hair: '#dcb868', skin: '#ecbc9c', shirt: '#e49aa4', in: '#54a08c', legs: '#33406c', lips: 1 },
    say: [
      'My dear. Sit, stand, anything, but don’t go. I’ve only just got you.',
      'My dear! Stand there, in the light. Now. Who have you been talking to?',
      'My dear, you look like a person with news. Don’t tell me if it’s only the weather.',
    ],
  },
  milo: {
    name: 'Milo',
    role: 'the man with the carnation',
    look: { head: 'bare', hair: '#231a1e', skin: '#dcaa86', shirt: '#7c2c40', in: '#f4eee2', legs: '#28262c', tie: '#231a1e' },
    say: [
      'Observe closely. No, closer. Now you are in the way.',
      'Nothing in this hand. Nothing in this hand. The jacket we do not discuss.',
      'There is a coin behind your ear. Do not look. Looking spoils the whole evening.',
    ],
  },
  bert: {
    name: 'Bert',
    role: 'the man in the flat cap',
    look: { head: 'cap', hat: '#66604c', hair: '#8c8680', skin: '#dc9e7c', shirt: '#34323c', in: '#f0e8d8', legs: '#2c2a30', tie: '#b8403c', specs: 1 },
    say: [
      'Now then. Tha’s found me.',
      'Aye. I heard thee coming. That’s not a complaint. I hear everything coming.',
      'Passenger, same as thee. I’m told there’s a knack to it. I’ve not found it yet.',
    ],
  },
  achille: {
    name: 'Achille',
    role: 'the stout man with the napkin',
    look: { head: 'bare', hair: '#9c9890', skin: '#e0a482', shirt: '#33323c', in: '#f4eee2', legs: '#34384c', tie: '#a02c38', tash: '#c4beb4' },
    say: [
      'Good day. You find me between two meals. It is where I am least interesting.',
      'Ah. Good day. I was thinking of luncheon. I am generally thinking of luncheon, or remembering it.',
      'Go, go. One never detains a person between meals.',
    ],
  },
  valentina: {
    name: 'Valentina',
    role: 'the lady in dark glasses',
    look: { head: 'bun', hair: '#c4bcc8', skin: '#ecc0a4', shirt: '#33303a', legs: '#2a282e', specs: '#231c22', lips: 1 },
    say: [
      'Yes. You may approach. Not quickly; I am not a buffet.',
      'I was looking at nothing. I do it very thoroughly. What is it?',
      'Stand a little to the left. You are in my light, and I was using it.',
    ],
  },
  aubrey: {
    name: 'Aubrey',
    role: 'the very large man in chalk stripe',
    look: { head: 'bare', hair: '#c8c4c0', skin: '#e2a482', shirt: '#2c3458', stripes: '#46507c', in: '#f4eee2', legs: '#2c3458', tie: '#b83c44', big: 1 },
    say: [
      'Good to see you. Carrow. Aubrey. Whichever comes to hand.',
      'Hullo! My dear old thing. I was just thinking there ought to be somebody here.',
      'One muddles along. And you? No, tell me properly, I’ve nothing on.',
    ],
  },
  jocelyn: {
    name: 'Jocelyn',
    role: 'the very large man in grey',
    look: { head: 'bald', hair: '#e0ae8e', skin: '#e4b090', shirt: '#85838a', in: '#f4eee2', legs: '#74727a', tie: '#8c2c40', specs: 1, big: 1 },
    say: ['You find me between lots.', 'Good. Somebody to disagree with. How old is that lamp?', 'Mind how you go. I say that to vases.'],
  },
  reggie: {
    name: 'Reggie',
    role: 'the very large man with the crimson tie',
    look: { head: 'bare', hair: '#2a2226', skin: '#9c6444', shirt: '#2c3566', in: '#f4eee2', legs: '#2a3260', tie: '#c0303c', tash: '#2a2226', big: 1 },
    say: [
      'Sethi. Reggie, to anybody I have seen before breakfast. I keep hotels, and I am trying very hard not to inspect this one.',
      'My dear friend. You have the look of somebody who has been nowhere in particular. I recommend it.',
      'You. Sit, stand, lean on something. The house is yours; I only hold the keys.',
    ],
  },
  ignace: {
    name: 'Ignace',
    role: 'the very old man in the beret',
    look: { head: 'beret', hat: '#2c2830', hair: '#d4d0c8', skin: '#e2ae90', shirt: '#5e5048', in: '#8c2c34', legs: '#54483f', tie: '#a03840' },
    say: [
      'Awel. There you are. Sit, or stand; I talk the same to both.',
      'Ah. My friend. You will not believe me, but I was just now thinking of you.',
      'Good. Sit. A story told to somebody standing is only directions.',
    ],
  },
  yusuf: {
    name: 'Yusuf',
    role: 'the man with the eyeglass',
    look: { head: 'bare', hair: '#94908c', skin: '#cf946c', shirt: '#f0e8d8', in: '#7e6244', legs: '#403830', tash: '#94908c', tie: '#4c4a68' },
    say: [
      'Welcome. I have nothing to offer you but time, and the time is the railway’s.',
      'My friend. You are exactly on time. I say that to very few people, and to no clocks.',
      'My friend. You walk softly. A watchmaker notices who does not shake the floor.',
    ],
  },
  pemba: {
    name: 'Pemba',
    role: 'the man in the orange jacket',
    look: { head: 'cap', hat: '#c84438', hair: '#2a2024', skin: '#b87850', shirt: '#e0603c', stripes: '#c04c30', legs: '#4c4a50', tie: '#2f3c58' },
    say: [
      'Hello, hello! Tea time? Always tea time.',
      'Hello. You ate? Eat first. Then talk.',
      'Very flat, your country. Very long. Good legs, everybody must have.',
    ],
  },
  thea: {
    name: 'Thea',
    role: 'the young woman in the big coat',
    look: { head: 'bob', hair: '#5c2a28', skin: '#f0c4a8', shirt: '#94909a', in: '#3f7c50', legs: '#33406c' },
    say: [
      'Hello. If you’re after the time I’m no use. I go by chapters.',
      'Mind the coat. It takes up the room of a second person and pays for none of it.',
      'You’ve the look of somebody with a question. Is it a short one? I’m good on short ones.',
    ],
  },
  seun: {
    name: 'Seun',
    role: 'the tall man with the headphones',
    look: { head: 'curls', hair: '#2a2024', skin: '#59382a', shirt: '#357070', stripes: '#4f8c88', in: '#e4d8bc', legs: '#5c4634', tie: '#2a2024' },
    say: [
      'Hello. Don’t mind the headphones. They’re round my neck. That means I’m in.',
      'Hello there. Say something, would you? Anything. …Mm. Good. I just like to know what I’m talking to.',
      'Stand still a second. Hear that? No wheels. I’d forgotten what it’s like without them.',
    ],
  },
  sabine: {
    name: 'Sabine',
    role: 'the tall woman in black',
    look: { head: 'long', hair: '#d0c4a8', skin: '#ecc0a4', shirt: '#302c36', legs: '#2c2a32' },
    say: ['Yes. I have a moment. I do not have two.', 'Good day. I am between two sentences. Be brief, or be interesting.', 'Mm. …No. That is not the word.'],
  },
  priya: {
    name: 'Priya',
    role: 'the tall woman with the plait',
    look: { head: 'tail', hair: '#231a1e', skin: '#94603f', shirt: '#6e6a44', in: '#e0a23c', legs: '#5c4f40' },
    say: [
      'Hello. Mind the tray. No, there’s no tray. Habit.',
      'I’m told I say “technically” a great deal. Technically, I do.',
      'Your saltbush is wonderful. Technically it isn’t yours. But still.',
    ],
  },
  amara: {
    name: 'Amara',
    role: 'the tall woman in blue and yellow',
    look: { head: 'bun', hair: '#231a1e', skin: '#59382a', shirt: '#30509c', stripes: '#e8b038', legs: '#2a282e', tie: '#e8d048' },
    say: [
      'Bonjour. Do not apologise for the jacket. Apologise to the jacket.',
      'Bonjour. If something of yours is torn, show me the tear and not the excuse.',
      'Your collar. Come here.',
    ],
  },
  gordon: {
    name: 'Gordon',
    role: 'the man with all the pens',
    look: { head: 'bald', hair: '#8c4c30', skin: '#e0a080', shirt: '#303c68', in: '#f4eee2', legs: '#84828a', tie: '#b0583c', brass: 1 },
    say: [
      'Now then. Have you a pen on you? No, don’t show me. I’d only have opinions.',
      'Ah. A friendly face. I collect them. It’s the one line I’ve never had to discount.',
      'Now then. I was coming to find you. Not for anything. That’s the novelty: not for anything.',
    ],
  },
  aurelio: {
    name: 'Aurelio',
    role: 'the man in the dark suit',
    look: { head: 'bare', hair: '#8c8a90', skin: '#d8a27e', shirt: '#403c4c', in: '#f4eee2', legs: '#3a3644', tie: '#6c6878', tash: '#5c585c' },
    say: [
      'Good day. Forgive me, I was counting something.',
      'Is there something I can do? I ask from habit. There is usually a form.',
      'Good day. You find me between two places, which is where I have spent most of my life.',
    ],
  },
  daniel: {
    name: 'Daniel',
    role: 'the young man with the cropped hair',
    look: { head: 'bare', hair: '#33261f', skin: '#dfa684', shirt: '#5c6440', legs: '#54524c' },
    say: [
      'On leave. Look at me relaxing.',
      'Yeah, no, go on. I was only holding the wall up.',
      'All right. I’m the one who’s meant to be on holiday. You can tell by the shoes.',
    ],
  },
  callum: {
    name: 'Callum',
    role: 'the big fair man in the striped shirt',
    look: { head: 'bare', hair: '#e0b45c', skin: '#eab090', shirt: '#eceaf0', stripes: '#b8bcd0', legs: '#2c3860' },
    say: [
      'There you are. I was about to bet somebody you’d turn up.',
      'You look well, mate. I say that to everybody. With you I’ve checked.',
      'Absolutely the person I wanted. No idea what for yet. It’ll come.',
    ],
  },
  yasmin: {
    name: 'Yasmin',
    role: 'the young woman with the sketchbook',
    look: { head: 'bob', hair: '#231a20', skin: '#e0ac88', shirt: '#f2eade', legs: '#2c2a34', lips: 1 },
    say: [
      'Hello. Is this a visit, or are we only in the same place?',
      'Hello. Stand where I can see you. People at the edge of my eye turn into furniture.',
      'You have the look of someone about to ask how I am. Ask me something with an answer.',
    ],
  },
  ana: {
    name: 'Ana',
    role: 'the young woman in the big coat, expecting',
    look: { head: 'long', hair: '#241a1e', skin: '#dca27c', shirt: '#d0a062', in: '#a8283c', legs: '#a8283c', skirt: 1 },
    say: [
      'Ay, good. Somebody who isn’t a manual.',
      'I’m fine. There. Now you don’t have to ask, and we can talk about something interesting.',
      'Come back with gossip. Or salt. Or both.',
    ],
  },
  eamon: {
    name: 'Eamon',
    role: 'the rumpled man in corduroy',
    look: { head: 'bare', hair: '#b0aca8', skin: '#e2a886', shirt: '#7e5630', in: '#f4eee2', legs: '#7a522e', tie: '#3a6446' },
    say: [
      'Ah, now. There you are.',
      'God help us, company. I’d begun to narrate myself.',
      'You’ve the look of somebody about to ask what I do. I’d take it kindly if you guessed wrong.',
    ],
  },
  trixie: {
    name: 'Trixie',
    role: 'the tall fair woman with bare feet',
    look: { head: 'long', hair: '#4c3026', skin: '#e4b090', shirt: '#2e2a32', legs: '#2c2830', skirt: 1, tie: '#e0c878' },
    say: [
      'Hej! That’s hello. You can have it, I’ve got lots.',
      'Hello! I was about to say something funny to nobody. You’ve saved it.',
      'Your sand is very hot. I found out with my feet.',
    ],
  },
  otto: {
    name: 'Otto',
    role: 'the large man in green',
    look: { head: 'bare', hair: '#e0dcd4', skin: '#e29474', shirt: '#2c5638', in: '#982a34', legs: '#2a5236', tie: '#6c8c44', tash: '#e8e4dc', big: 1 },
    say: [
      'Wunderbar! There you are. I was just now thinking, who is missing.',
      'So. What have you eaten, what have you drunk, and was either of them worth it?',
      'Ah! I have an opinion and nobody to give it to. You are exactly in time.',
    ],
  },
  jules: {
    name: 'Jules',
    role: 'the girl in the enormous jumper',
    look: { head: 'tail', hair: '#4c3226', skin: '#ecbc9c', shirt: '#2c4678', legs: '#2a282e', tie: '#2a2228' },
    say: ['Hi. …That’s all I had. Hi.', 'Hi. Don’t tell anyone I smiled first.', 'The headphones are on.'],
  },
  imogen: {
    name: 'Imogen',
    role: 'the woman in the painty smock',
    look: { head: 'scarf', hat: '#c03840', hair: '#4c2c24', skin: '#dc9c7a', shirt: '#6090bc', legs: '#8c6c40' },
    say: [
      'I’m working. You can stand. Standing’s free.',
      'What colour’s that, out there? Quick. Don’t say red.',
      'If you’ve come to tell me it’s a lovely view, turn round and go and tell the view.',
    ],
  },
  chidi: {
    name: 'Chidi',
    role: 'the runner',
    look: { head: 'bare', hair: '#231a1e', skin: '#4c3024', shirt: '#2c8c54', stripes: '#f0ece0', legs: '#2c2a30' },
    say: [
      'Good day to you. I hope it is treating you kindly.',
      'Please, go ahead of me. I am early for everything; I can afford to stand.',
      'Good day. You walk at about a hundred and ten to the minute. Forgive me. It is a habit; it is not a criticism.',
    ],
  },
  margaret: {
    name: 'Margaret',
    role: 'the woman in the navy suit',
    look: { head: 'bob', hair: '#231c22', skin: '#c98f68', shirt: '#31457f', in: '#f4eee2', legs: '#2c3c70', lips: 1 },
    say: [
      'You. Right. What is it?',
      'What time is it? Don’t tell me. I only like asking.',
      'No hurry. I’ve nowhere to be by any particular minute. Say it back to me. I like the sound.',
    ],
  },
};
// asleep, whoever they are
P.ABED = [
  'Asleep. Let them be.',
  'Fast asleep, with one hand out.',
  'Asleep, and talking about it.',
  'Asleep. The blanket goes up and down.',
  'Sound asleep. You close the door on nothing, very quietly.',
];
