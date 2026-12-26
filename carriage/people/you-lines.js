// Carriage: what everybody says when you've had too much to drink, when you're worn out, or when you run past
// them. noticing(id) turns it into the same kind of lines as the rest of what they say (see js/talk.js).
const LINES = {
  june: {
    drunk: ['[laugh] Oh, you\'re drunk. Come here. No, the other here. 😏', 'You\'re leaning. The train isn\'t. 🙂', '[smile] How many was that? Hold up fingers. No, that\'s a glove. 😌'],
    tired: ['You\'re grey. Go to bed. I\'ll be in when I\'m in. 🥺', 'You\'ve read that wall twice. Bed. 🙄'],
    running: ['What are you running for? It\'s a train. You\'re already going. 🙄', 'Slow down, you\'ll arrive before we do. 😏'],
  },
  odile: { drunk: 'You have had enough. I say it as a friend, and I shall write it down as a manager. 🙂', tired: 'You are asleep on your feet. 16A is made up. Use it. 😮‍💨', running: 'We do not run on my train. The train does that for us. ☝️' },
  anselm: { drunk: 'Hold the rail. It is there for the curves, but it has never asked anybody why. 😐', tired: 'You should sleep. I am awake so that you need not be. 😌', running: 'Softly, please. There are people asleep behind these doors. 🤫' },
  desmond: { drunk: 'You\'ve had a good few now. Next one\'s water, and I\'ll put an olive in it so nobody knows. 🤫', tired: 'You\'re done in. I don\'t serve sleep here, else I\'d be a rich man. Go to bed. 😌', running: 'Walk, walk. I\'ve glasses in here older than me. 😅' },
  felix: { drunk: 'Oh, you\'re well away. Sit down before the floor asks you to dance. 😏', tired: 'You look like me at five in the morning. Go to bed. One of us should. 🙃', running: 'What\'s the tempo? Presto? In those shoes? 🤌' },
  mina: { drunk: 'You are listing. On a ship I would have you moved to the centre. 🤨', tired: 'You are running at a loss. Sleep is the only thing that balances it. 😮‍💨', running: 'If you are late for something, it is also on the train. It will wait. 😐' },
  hartwell: { drunk: 'I observe that you are refreshed. The wall is on your left, and is quite steady. 😐', tired: 'Your bed is turned down. I mention it without emphasis. 😇', running: 'One does not run. One is, at most, expected. 🤨' },
  nico: { drunk: 'You\'re walking like the train\'s on a bend. It isn\'t on a bend. 🤨', tired: 'You yawned. Now I\'ve got to. 🙄', running: 'Are we racing? Say when we\'re racing! 😁' },
  munro: { drunk: 'I make that a sway of four inches either side. The carriage is doing one and a half. 🙂', tired: 'You\'re worn out, friend. Even the engine gets its hours. 😊', running: 'Seven miles an hour! Plus sixty-nine! Do it again the other way, I\'ll subtract. 😁' },
  enid: { drunk: '"Under the influence", five letters. You. 😏', tired: 'You\'ve the eyes of a finished crossword. Off to bed. 😌' },
  finch: { drunk: 'Gin, I\'d say. And something red after. Which was the mistake. 🤔', tired: 'You\'ve been up since before breakfast. It\'s in the shoulders. 👀', running: 'Nobody runs on a train for a good reason. I ask from interest. 😇' },
  tamsin: { drunk: 'You\'re hammered! Don\'t touch the glasses. Don\'t touch the *tablecloth*. 😩', tired: 'You look how my feet feel. Bed! 🫠', running: 'Mind! Hot plates! There aren\'t any, but there could be. 😅' },
  bridie: { drunk: 'You\'ve drink taken. Water by the bed, shoes off first, in that order. 🙄', tired: 'That bed\'s been made since ten and you\'re stood there wanting it. Away with you. 😊', running: 'Not on my runner! I\'d that flat. 😩' },
  pym: { drunk: 'Are you quite well? I\'m so sorry. You\'re addressing the curtain. 😟', tired: 'You look tired. I don\'t mean you look it. I mean you must be. I\'m so sorry. 😳', running: 'Oh! Is it an emergency? Ought I to be running? 😰' },
  greta: { drunk: '[laugh] You walk like somebody just ashore. Feet wide. Wider. There. 😄', tired: 'You\'re spent. Get below and sleep. 😴', running: 'Good! Run! Somebody should! 🤩' },
  rosalba: { drunk: 'You drink and you didn\'t eat. I can see it. First bread, then wine. Who raised you? 🤨', tired: 'Look at this face. Sleep! The train goes without you watching. 🫵' , running: 'Slowly! You\'ll fall, and then I have to stand up. 😤' },
  miriam: { drunk: 'You\'re drunk. A pint of water now and another before bed. That one is advice. 🤒', tired: 'You need eight hours. I could dress it up, but that\'s all there is in it. 😐', running: 'Mind your ankles.' },
  estelle: { drunk: 'My dear, you\'re tight. Take my arm. No, dear, that\'s the lamp. 🙄', tired: 'Go to bed. Nothing happens after this that isn\'t in the papers. 😊' },
  conrad: { drunk: 'You\'re a trifle squiffy. I\'d stand for you, but one of us should stay level. 😉', tired: 'You\'re out on your feet. I know the feeling; I have it from noon. 🥲' },
  lev: { drunk: 'Now would be a good time to play you for money. I am telling you so you know I didn\'t. 😈', tired: 'You are tired. A tired player sees one move. Go to bed, it is the best move.', running: 'You run. In time trouble, everybody runs. Then they lose. 😒' },
  tad: { drunk: 'I can hear you coming. Left foot, wall, right foot, wall. 😄', tired: 'You\'re dragging your heels. I can hear it. Go lie down. 😮‍💨', running: 'Whoa. Somebody\'s in a hurry. Go by on my left. ✋' },
  halina: { drunk: 'You are drunk. Corridor is this way. Also that way. You want this way. 😑', tired: 'Go to sleep. Bed is there. You are not in it. Simple problem. 🙄', running: 'No running. I polish this. 🙅' },
  emil: { drunk: 'Forgive me, you are drunk. I will walk one step behind. It is no trouble. 🙂', tired: 'You are tired. I can see it from here, and I am not wearing my good glasses. 😟', running: 'Please, not at a run. There is a form for it, and it is long. 🙋' },
  ruth: { drunk: 'You\'re well oiled. I\'d run you off the load for an hour and see if you settle. 🤨', tired: 'Your battery\'s flat. There\'s one way to charge it, and it isnae standing there. 😮‍💨', running: 'Easy! You\'ll shake something loose, and I\'ll have to find it. 😠' },
  gaspard: { drunk: 'You are drunk. You taste nothing now. Do not come near my sauce. ✋', tired: 'You sleep standing. Do it elsewhere. Do it lying down. 👉', running: 'You run in my train with nothing in your hands? Then why run. 🤨' },
  wen: { drunk: 'You smell like the trifle. Sit. Have bread. Then more bread. 🤨', tired: 'You\'re tired. I know tired; I start at three. Go and lie down. 🥺', running: 'Slowly. Things are rising. 🤫' },
  teo: { drunk: 'You are drunk. Is okay. Give me the glass, before the floor has it, sorry. 😅', tired: 'You look like after a double shift. Go. Sleep. I would. 🥱', running: 'Behind! You have to shout "behind". Is the rule. 😬' },
  ferenc: { drunk: 'May I suggest a chair? Any chair. This one has arms on both sides. 🫴', tired: 'You are tired. I have no table for that. There is a bed in 16A, already reserved. 🤐', running: 'There is no queue. I assure you. Please. 😑' },
  sunniva: { drunk: 'You have been drinking. No sauna. Water, and lie on your side. 😐', tired: 'Your whole back is asking for sleep. I can hear it from here. Go. 😮‍💨', running: 'Land softer. Your knees are listening. 👀' },
  tomas: { drunk: 'You\'re drunk before a match? There\'s no match. All right. But if there was. 😬', tired: 'You\'re finished. I\'m taking you off. Good game. Go to bed. 😌', running: 'Yes! Knees up! Look ahead, not at the feet! 🙌' },
  kenji: { drunk: 'You are out of focus. No, wait. That is you. 😐', tired: 'You look underexposed. Sorry. You look tired. 😅', running: 'Ah, again! Please! Slower, one-thirtieth of a second! 😄' },
  benedict: { drunk: 'My friend, you are full. Sit by me. I have heard worse, from better men, before noon. 😄', tired: 'Go to bed. I give it you as a penance, and I have never given a kinder one. 😇', running: 'Whatever it is, it has already forgiven you. Walk! 😆' },
  lavinia: { drunk: 'Never play cards tonight, darling. Not even with me. Especially with me. 😏', tired: 'You\'re showing everything you\'ve got, darling. Go and lie down. 🤨', running: 'Never let them see you hurry. 🤫' },
  edith: { drunk: 'You are not well. You are the other thing. Water, and then bed. 😑', tired: 'You are of no use to anybody in that state. Bed. That was not a suggestion. 🤨', running: 'Walk, please. There is a corridor, and there are people in it. 😐' },
  maud: { drunk: 'Oh, you\'re squiffy! Isn\'t it lovely? Hold on to something, dear. 😄', tired: 'You look all in, dear. Go and have a lie-down. Nobody will count. 😌', running: 'Mind yourself, dear! It\'s all allegro with you. 😗' },
  cordelia: { drunk: 'My dear, you\'re plastered. I shan\'t say a word. I shall say several, but not whose. 🤭', tired: 'My dear, those eyes. Bed, at once, before somebody describes you. 🫣', running: 'Is it a fire or a man? Do come back and say! 👀' },
  milo: { drunk: 'Observe closely: two of everything! That one you do yourself, no training. 😏', tired: 'Eyes closing, closing, and the volunteer is asleep. Go to bed, my friend. 😌', running: 'And he vanishes! No assistant, no curtain! ✨' },
  bert: { drunk: 'You\'ve steam up and nowhere to put it. Sit down till your gauge drops. 😏', tired: 'You\'ve let your fire go down. Get to bed. 😊', running: 'Whoa. There\'s a limit on this section. 🤨' },
  achille: { drunk: 'You have had the wine without the dinner. It is a tragedy in the wrong order. 😮‍💨', tired: 'You nod. It is the hour for bed, not for dessert. I say this with regret. 😔', running: 'One does not run after a meal. One does not run before it, either. 🤨' },
  valentina: { drunk: 'You are drunk. Do it sitting down. It is more becoming, and there is less distance. 🫳', tired: 'Go to bed. I do not perform for people who are asleep. 🥱', running: 'Somebody is late for their entrance. 👀' },
  aubrey: { drunk: 'My dear old thing, you\'re listing. So does the east wing. Lean on something and carry on. 😉', tired: 'You look done in. Go to bed. Things leak just as well without one watching. 😊', running: 'Is something on fire? No? Then do let it burn a moment, and walk. 😌' },
  jocelyn: { drunk: 'Some spirit damage. It should come out by morning, with water. 😏', tired: 'You\'re showing wear at the edges. Bed. It\'s the only restoration I approve of. 🙂', running: 'One never runs in a room with a vase in it. I count two. 😬' },
  reggie: { drunk: 'My dear friend. A glass of water, a dry biscuit, and we never speak of it. That is hotel-keeping. 😉', tired: 'You are asleep on your feet. In any of my houses somebody would have taken your key and walked you up.', running: 'In forty years I have seen one guest run for a good reason. She caught him at the station. 🥰' },
  ignace: { drunk: 'You are drunk! Good. In 1938 I was drunk for a whole country, and I did not see which. Sit. 😄', tired: 'You are tired. I am eighty-five and I am not tired, I am only sitting. Go to bed. 😇', running: 'Run, run! I will tell people I saw it. 😉' },
  yusuf: { drunk: 'My friend, you are running fast and keeping bad time. Water. Then bed. 😬', tired: 'You are winding down. It is nothing, it happens to every movement. Sleep is the key. 😌', running: 'My friend! You cannot gain on it. I have tried. 😏' },
  pemba: { drunk: 'No problem. Small steps. One hand on the wall, always one hand. 🙆', tired: 'Tired is okay. Tired and still walking is how people fall. Go sleep. 😌', running: 'Slowly, slowly! Fast people I carry down. 😁' },
  thea: { drunk: 'You\'re scuttered. Sit down there and don\'t touch the book. 😐', tired: 'You\'ve the look of somebody on one more chapter. Go to bed. 😌', running: 'Is it good, whatever it is? You can tell me after. 👀' },
  seun: { drunk: 'Your consonants have gone. No, keep talking, it\'s lovely. Then go and lie down. 😄', tired: 'I can hear it in your voice. It\'s dropped about a tone. Go to bed. 😕', running: 'Do that again? On the carpet, this time. The carpet was better. 😯' },
  sabine: { drunk: 'You are drunk. In German there are forty words for it. You are perhaps the ninth. 🤨', tired: 'You have read my face twice and not understood it. Go to bed. 😑', running: 'If it is urgent, walk. If it is not, also walk. 😐' },
  priya: { drunk: 'You\'re overwatered. It\'s all right, most things recover. Stand somewhere bright tomorrow. 😏', tired: 'You\'re wilting. I\'d put you somewhere dark for eight hours and leave you alone. 😌', running: 'Mind the pots! There aren\'t any there. There will be. 🤦' },
  amara: { drunk: 'Non. Stand straight. Straighter. That is not straight. Go to bed. 😑', tired: 'Your shoulders are down here. I cannot fit a person who is asleep. Go. 👈', running: 'You will pull a seam! Walk, like somebody is looking. 😖' },
  gordon: { drunk: 'You\'ve had a good evening! I had something for that in the case. Sold it. Water\'s free, though. 😅', tired: 'You look how I felt at Carlisle. Get your head down, that\'s my advice, no charge. 😊', running: 'Can\'t stop? No, no, quite right. I\'ll be here. 🙂' },
  aurelio: { drunk: 'You have had several. I say nothing. The wall is to your left. 😐', tired: 'You should sleep. I would say the same to anybody, and I have. 🥲', running: 'One who runs is remembered. I offer it as advice. 🤨' },
  daniel: { drunk: 'You\'re gone, mate. Drink that. No, the water. All of it. 😐', tired: 'You look worse than me, and I\'ve been walking since midnight. Go on. Sleep for both of us. 🙃', running: 'Easy! Don\'t run up behind people. Not me, anyway. 😬' },
  callum: { drunk: 'Mate! You are absolutely gone. I say that as a man who knows the road. Water, then the wall, then bed. 😂', tired: 'You look how I feel at eleven in the morning. It\'s fine, it\'s fine. Go to bed. 👍', running: 'What are you running for? The bar\'s open till late, to be honest. 🤷' },
  yasmin: { drunk: 'The corridor is straight. I\'ve measured it. So it must be you. 😐', tired: 'When did you last sleep properly? No, don\'t tell me. You would only ask me back. ✋', running: 'Seventy-four of my steps from end to end. How many was that in yours? 🤨' },
  ana: { drunk: 'Ay, look at you. One of us has an excuse for walking like that. Sit. 😄', tired: 'Mira, I am sleeping for two and you are not sleeping for one. Go. 🙄', running: 'Claro, run! Run for me too, I can\'t see my feet. 😆' },
  eamon: { drunk: 'Ah, now. There\'s a fine sentence in that condition, and by morning you\'ll have lost it. Water. ✍️', tired: 'You\'ve the look of a man on his ninth draft. Leave it down and go to bed. 😌', running: 'God help us, a plot! 😩' },
  trixie: { drunk: 'Okay, so, you\'re at the stage where the floor is very interesting. I know it well. Drink some water. 😅', tired: 'No, listen. Bed. It\'s a chair for your whole body. 😴', running: 'Faster! Take your shoes off, it\'s better! 🥳' },
  otto: { drunk: 'Na, also! You have drunk it, but have you tasted it? Tomorrow, one glass, slowly. Now water. 😱', tired: 'You are corked, my friend. Lie down in the dark. It is what I do with everything. 😊', running: 'Slowly! You will disturb the sediment! 😱' },
  jules: { drunk: 'You\'re drunk. C\'est nul. Hold the rail, not the wall. The rail\'s for that. 🙄', tired: 'You\'ve got the face the manager calls "a word". Go to bed. 😐', running: 'Your heels are too loud. 😑' },
  imogen: { drunk: 'You\'ve gone the colour of putty. Look at that window. No, the window. Now breathe. 😬', tired: 'There\'s grey under your eyes I\'d pay good money for. Go and sleep it off. 😏', running: 'Look at that! You\'re a smear. Do it again. 😄' },
  chidi: { drunk: 'Please, sit. Your cadence is not safe. I will bring water. 😟', tired: 'Rest is training. My coach says so and it took me ten years to believe it. Go and sleep. 😌', running: 'Good! Relax the shoulders. Shorter steps. Very good. 😊' },
  margaret: { drunk: 'You\'re over your limit. Terms: one glass of water, now, then bed. Agreed? Next. ✔️', tired: 'You\'re running at a loss. Close early. 😐', running: 'Right. You\'re late for something. I remember that. 😏' },
};
const list = (v) => (Array.isArray(v) ? v : [v]);

export function noticing(id) {
  const out = [];
  for (const [state, said] of Object.entries(LINES[id] || {})) list(said).forEach((say, i) => {
    const when = { you: [state] }, name = `you_${state}_${i}`;
    if (state !== 'running') out.push({ kind: 'greet', id: name, when: { ...when, chance: 0.8 }, boost: 5, say });       // (nobody stops to talk at a run)
    out.push({ kind: 'bark', trigger: 'near', id: name + 'n', when, boost: 5, say });
  });
  return out;
}
