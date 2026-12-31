/* Cricboy life events: quicks */
CB.addLife([
  { id: 'pp-bigfeet', icon: '🦶', title: 'Size fourteen', who: 'pace', age: [17, 26],
    text: "The shop hasn't got them. The next shop hasn't got them. A man in the third shop has gone and fetched the other man out of the back, just to have a look.",
    options: [
      { t: 'Have them made', fx: { attr: { FIT: 0.3, STA: 0.5 } }, out: 'Two casts, one funny morning with a bucket of plaster. For the first time in your life both your heels touch the ground.' },
      { t: 'Cut the toes out of a thirteen', roll: [
        { p: 0.6, fx: { attr: { BOWL: 0.4 }, energy: -1 }, out: 'It works very well until it rains.' },
        { p: 0.4, fx: { inj: 1 }, out: 'It works very well for the boots.' } ] },
    ] },
  { id: 'pp-sharkeyes', icon: '🦈', title: '"Look meaner"', who: 'pace', age: [17, 24],
    text: "{coach} says you bowl fast and look sorry about it. He's seen you help a batter up and pick a bit of grass off him.",
    options: [
      { t: 'Practise a glare', roll: [
        { p: 0.5, fx: { form: { bowl: 0.04, n: 1 }, attr: { MEN: 0.3 } }, out: "The batter looks behind him, to see who it's for. That'll do." },
        { p: 0.5, fx: { attr: { MEN: 0.4 } }, out: '"Are you all right, mate?" says the batter. "Have you got something in your eye?"' } ] },
      { t: 'Stay sorry', roll: [
        { p: 0.7, fx: { attr: { BOWL: 0.5 } }, out: "You hit him in the ribs and tell him you're sorry. He's never been so frightened by anybody." },
        { p: 0.3, fx: { form: { bowl: -0.05, n: 1 } }, out: '"Sorry," you say. "No, no," he says, "keep them coming," and he hits it for four.' } ] },
    ] },
  { id: 'pp-run-up-count', icon: '👣', title: 'Nineteen steps', who: 'pace',
    text: 'Always nineteen. Today it was twenty. Then it was eighteen. You counted it out loud last time, and the umpire had joined in.',
    options: [
      { t: 'Stop counting, and hum it', roll: [
        { p: 0.65, fx: { attr: { BOWL: 0.6 } }, out: "It's a waltz, near enough. You never think about your feet again until someone tells you what you're humming." },
        { p: 0.35, fx: { form: { bowl: -0.05, n: 1 } }, out: "It's a waltz. You're an extra beat late, and you've trodden on the umpire." } ] },
      { t: 'Back to the tape measure', fx: { attr: { ACC: 0.5 } }, out: 'Nineteen. It was the wind, or it was you, or somebody had moved the ground.' },
    ] },
  { id: 'pp-longhair', icon: '💇', title: 'Hair in your eyes', who: 'pace', age: [18, 32],
    text: "It's in your eyes at the top of your jump. {mate} says to cut it. Six thousand people on the hill have T-shirts with your hair on, and they'd like you not to.",
    options: [
      { t: 'Headband', fx: { fame: 1, attr: { ACC: 0.3 } }, out: "They've sold four thousand headbands by the Sunday." },
      { t: 'Cut it', roll: [
        { p: 0.65, fx: { attr: { ACC: 0.5 }, fame: -1 }, out: "You can see! There's a wicket at the other end! Up on the hill there's a small service being held." },
        { p: 0.35, fx: { fame: -1, form: { bowl: -0.05, n: 1 } }, out: "You can see. They can see your ears. The hill's gone very quiet." } ] },
    ] },
  { id: 'pp-soft-landing', icon: '🏜️', title: "The pit's gone", who: 'pace', lv: ['shield', 'seconds', 'county'],
    text: "Where your front foot lands is a hole, about as deep as a pie dish. It rained last night, and the groundsman has filled it with something he won't discuss.",
    options: [
      { t: 'Go wider on the crease', roll: [
        { p: 0.6, fx: { attr: { ACC: 0.4, BOWL: 0.3 } }, out: "You'd never bowled from there. It has a view. Two of them play at balls that they'd have left." },
        { p: 0.4, fx: { form: { bowl: -0.05, n: 1 } }, out: "You've never bowled from there. It shows." } ] },
      { t: 'Trust the groundsman', roll: [
        { p: 0.6, fx: { form: { bowl: 0.04, n: 1 }, attr: { MEN: 0.3 } }, out: 'It\'s gone like rock. You ask him what it was. "Porridge, mostly," he says.' },
        { p: 0.4, fx: { inj: 1 }, out: "It wasn't set." } ] },
    ] },
  { id: 'pp-oldquick', icon: '🥃', title: 'A pair of old fast bowlers', who: 'pace',
    text: 'At the back of the members\' there are two of them, with three good knees between the two. "How many overs did they give you?" "Twenty in the day," you say. They look at each other, kindly.',
    options: [
      { t: 'Ask how many they had bowled', roll: [
        { p: 0.7, fx: { attr: { MEN: 0.6, STA: 0.4 } }, out: 'Forty-one. In one day. In leather boots. One of them walked home. You never complain within their hearing again.' },
        { p: 0.3, fx: { energy: -1, bias: -0.1 }, out: "They tell you. They go on telling you. The captain's sent somebody out to look for you." } ] },
      { t: 'Buy them a drink and show them the ice bath', fx: { attr: { MEN: 0.5 }, energy: 1 }, out: '"What\'s it for?" they ask. Then, "Is there gin in it?"' },
    ] },
  { id: 'pp-swingbowl', icon: '🍌', title: "It's swinging too much", who: 'pace', lv: ['shield', 'county', 'test'],
    text: "You start it at leg stump, and second slip's taking it in front of his face. They've stopped playing at it. A few of them have just been standing there and watching it go, like people on a pier.",
    options: [
      { t: 'Start it at fine leg', roll: [
        { p: 0.5, fx: { attr: { BOWL: 0.4 }, form: { bowl: 0.04, n: 1 } }, out: "Off stump, out of the ground. He hadn't thought it'd anything to do with him." },
        { p: 0.5, fx: { form: { bowl: -0.05, n: 1 } }, out: "It's the one that goes straight on. Four, very fine." } ] },
      { t: 'Hold it cross-seam and make it stop', roll: [
        { p: 0.6, fx: { attr: { ACC: 0.6 } }, out: "It goes dead straight, for once. They all miss it. They'd been waiting for the bus, and it came early." },
        { p: 0.4, fx: { form: { bowl: -0.05, n: 1 } }, out: "It goes dead straight, and it's dead slow, and they hadn't seen one all day." } ] },
    ] },
  { id: 'pp-tailender', icon: '🎯', title: 'Their number eleven can bat', who: 'pace', lv: ['shield', 'test'],
    text: "Nine down, and you'd undone a lace. That was two hours ago. He's on 50. It's his highest score by 38, and he's just asked if you could take a photo.",
    options: [
      { t: 'Bouncer', roll: [
        { p: 0.5, fx: { form: { bowl: 0.04, n: 1 } }, out: "He's caught at short leg, and he's still smiling." },
        { p: 0.5, fx: { form: { bowl: -0.05, n: 1 }, attr: { MEN: 0.3 } }, out: "Six, over the keeper's head. He has his eyes shut. He'd like a photo of that as well." } ] },
      { t: 'At the stumps, six times an over', roll: [
        { p: 0.6, fx: { attr: { ACC: 0.6 } }, out: 'You get him in the end. He shakes hands with everybody, twice, and the umpires.' },
        { p: 0.4, fx: { energy: -2 }, out: "You bowl at the stumps for an hour and three-quarters. He's on 88 now. He's bought a frame." } ] },
    ] },
  { id: 'pp-quickfriends', icon: '👯', title: 'You and the other quick', who: 'pace', lv: ['shield', 'test'],
    text: 'In the papers they call you a "pair". You share a mark, a towel and a birthday. He\'s got 300 wickets, and you\'ve got yours, and neither of you has ever told the other which end he likes.',
    options: [
      { t: 'Tell him', roll: [
        { p: 0.7, fx: { attr: { MEN: 0.5 }, bias: 0.2 }, out: '"I like that one," you say. "So do I," he says. You\'ve each been bowling from the wrong one for years to be polite.' },
        { p: 0.3, fx: { form: { bowl: -0.05, n: 1 } }, out: '"So do I," he says. You toss a coin for it. He\'s got the end, and the wickets.' } ] },
      { t: 'Keep on being polite', fx: { attr: { BOWL: 0.4 }, energy: -1 }, out: "It's a good system. It's worked for years. You've each got a good seat for the other one's wickets." },
    ] },
  { id: 'pp-doortodoor', icon: '🥊', title: 'A bit of a stare', who: 'pace', lv: ['shield', 'test'],
    text: "{rival} has hit you for four and hasn't run. He's stayed down there on one knee, so that everyone could look at it. You've followed through a long way. You're quite near him.",
    options: [
      { t: 'Say "Shot"', fx: { attr: { MEN: 0.5, ACC: 0.3 } }, out: "He's not ready for that. He's out next over, still thinking about it." },
      { t: 'Say nothing, for a long time', roll: [
        { p: 0.5, fx: { form: { bowl: 0.04, n: 2 } }, out: "The next one's the fastest you've bowled this year. He's not on one knee now. He's on both." },
        { p: 0.5, fx: { form: { bowl: -0.05, n: 1 }, bias: -0.1 }, out: "The umpire says something for you, and it's your name, and it goes in the book." } ] },
    ] },
  { id: 'pp-spellcheck', icon: '🔥', title: 'Six overs, no wickets, brilliant', who: 'pace', lv: ['shield', 'test'],
    text: "Played and missed: seventeen. Edges: four, all through the gaps. Off for nought. Nobody can work out how, and there's a round of applause for it that makes you want to bite something.",
    options: [
      { t: 'Two more overs', roll: [
        { p: 0.5, fx: { form: { bowl: 0.04, n: 2 }, energy: -1 }, out: "Two, in two balls. They'd both been out since eleven o'clock, really." },
        { p: 0.5, fx: { energy: -1, attr: { MEN: 0.4 } }, out: 'Missed: twenty-three.' } ] },
      { t: 'Give the ball to {mate}', fx: { attr: { MEN: 0.3, BOWL: 0.2 }, energy: -1 }, out: 'He gets three straight away. He walks right up to you with his hand out, before he goes to anyone. "Yours," he says.' },
    ] },
  { id: 'pp-heatingpad', icon: '🩹', title: 'Your back talks to you', who: 'pace', age: [23, 40],
    text: "Before rain it's a sort of a grumble. On a cold bus it's more of a speech. The physio's put her thumb on a place, and you've found that you can sing.",
    options: [
      { t: 'Do the boring exercises', roll: [
        { p: 0.7, fx: { attr: { STA: 0.7 } }, out: 'Twelve minutes, twice a day, lying on a towel like a dropped glove. It goes quiet by August.' },
        { p: 0.3, fx: { energy: -1 }, out: 'Twelve minutes, twice a day. You fall asleep on the towel, and you wake up shaped like it.' } ] },
      { t: 'Bowl it warm', roll: [
        { p: 0.6, fx: { form: { bowl: 0.04, n: 1 }, energy: -1 }, out: "After four overs, it's stopped complaining. It's got its arms folded, though." },
        { p: 0.4, fx: { inj: 1 }, out: 'It finishes the speech.' } ] },
    ] },
  { id: 'pp-mankad', icon: '🚶', title: "He's halfway down the pitch", who: 'pace', lv: ['shield', 'seconds', 'county'],
    text: "The non-striker's been leaving early all morning. He's leaving so early he's nearly at your batter's end before you let go. {mate} at mid-on is looking at the bails, and then at you.",
    options: [
      { t: 'Stop, and show him the bails', roll: [
        { p: 0.6, fx: { attr: { MEN: 0.6 } }, out: '"Ta," he says, and he\'s gone bright pink. He stays there all afternoon like a man on a ledge.' },
        { p: 0.4, fx: { form: -1 }, out: '"Ta," he says. He gets home by an inch off the last ball, from a standing start.' } ] },
      { t: 'Take them off', roll: [
        { p: 0.5, fx: { form: { bowl: 0.04, n: 1 }, bias: -0.1, fame: 1 }, out: "Out. It's in the Laws, and it's in all the papers, and your nan's not speaking to you." },
        { p: 0.5, fx: { attr: { MEN: 0.3 }, bias: -0.1 }, out: "You miss the stumps, from two feet. He's in, they're laughing, and it serves you right." } ] },
    ] },
  { id: 'pp-wind-cheat', icon: '💨', title: 'First choice of ends', who: 'pace', lv: ['shield', 'test'],
    text: 'A gale\'s blowing straight down the ground, and somebody has to have it in his face. "Sort it out between yourselves," says the captain, and goes and stands somewhere sheltered.',
    options: [
      { t: 'Take the uphill one', roll: [
        { p: 0.6, fx: { attr: { STA: 0.5, MEN: 0.4 }, bias: 0.2, energy: -1 }, out: 'The other two never forget it. They carry your bag to the bus, and one of them carries you.' },
        { p: 0.4, fx: { energy: -2, form: { bowl: -0.05, n: 1 } }, out: 'None for eighty, into the wind. The other two are having a lovely time. You can hear them.' } ] },
      { t: 'Rock, paper, scissors', roll: [
        { p: 0.5, fx: { form: { bowl: 0.04, n: 2 } }, out: "Paper! You're off down there like a kite. You can hardly stop at the other end." },
        { p: 0.5, fx: { energy: -1, attr: { STA: 0.4 } }, out: "It's always scissors. Why do you always do scissors?" } ] },
    ] },
  { id: 'pp-slowball-cafe', icon: '🐢', title: 'Seventy-one kilometres an hour', who: 'pace',
    text: 'It slipped. It came out like a wet sock, and he was through with his shot, and it bowled him. You have the whole team on your back. "How long have you been working on that?" they say.',
    options: [
      { t: '"Months"', roll: [
        { p: 0.6, fx: { attr: { BOWL: 0.4 }, fame: 1 }, out: "Now you've got to work on it, for months, in secret, so that it was true." },
        { p: 0.4, fx: { form: { bowl: -0.05, n: 1 } }, out: "It's seventy-one kilometres an hour on purpose now, and they can all see it from the car park." } ] },
      { t: '"It slipped"', fx: { attr: { MEN: 0.5 } }, out: "No one believes you. There's an article about it. They've called it the Sock." },
    ] },
  { id: 'pp-newshoes-sound', icon: '🥁', title: 'They can hear you coming', who: 'pace', age: [18, 34],
    text: "It's not the ball, the batters say, it's the feet: soft, and then louder, and then a bang. You thought you were quite light on them.",
    options: [
      { t: 'Get louder', roll: [
        { p: 0.6, fx: { form: { bowl: 0.04, n: 1 }, attr: { MEN: 0.3 } }, out: '{mate} at mid-off says the bails are jumping.' },
        { p: 0.4, fx: { energy: -2 }, out: 'You put your foot down so hard that it stays there.' } ] },
      { t: 'Get quiet', fx: { attr: { BOWL: 0.6, FIT: 0.3 } }, out: '"Where\'d he come from?" says the opener, going past you, to nobody.' },
    ] },
  { id: 'pp-wicketmaiden', icon: '📐', title: 'Bowl one side of the wicket', who: 'pace', lv: ['shield', 'seconds', 'test'],
    text: "Seven on the off. Two on the leg, for decoration. There's only one place in the world for you to bowl it. {coach} has folded a towel, and gone and put it there.",
    options: [
      { t: 'A hundred on the towel before you go home', fx: { attr: { ACC: 0.8 }, energy: -1 }, out: 'You\'re bowling in your sleep. You say "towel" to a taxi driver.' },
      { t: 'Eighty, then a yorker, for your soul', roll: [
        { p: 0.6, fx: { attr: { BOWL: 0.6 } }, out: "{coach} pretends that he didn't see it. He's smiling at the towel." },
        { p: 0.4, fx: { form: { bowl: -0.05, n: 1 } }, out: "The yorker's a full toss. {coach} takes the towel in." } ] },
    ] },
  { id: 'pp-firstwicketball', icon: '🎁', title: 'Give the ball back to the kid', who: 'pace', lv: ['shield', 'test'], need: 'big',
    text: "The match ball's yours. On the fence is a boy who's been there all four days. He hasn't asked for it. He's only been looking.",
    options: [
      { t: 'Give it to him', fx: { attr: { MEN: 0.3, BOWL: 0.3 }, fame: 1, energy: -1 }, out: "He can't say anything. His dad can't say anything. You have plenty of balls, and you'd got no idea that it could do that." },
      { t: 'Let him hold it, and bowl it to you', fx: { attr: { MEN: 0.6 } }, out: "It's off the wrong foot, with his tongue out. It's swung." },
    ] },
  { id: 'pp-slogover', icon: '🎡', title: 'Sixty in ten minutes, please', who: 'pace', lv: ['county', 'seconds'],
    text: "Both captains fancy a declaration. You have a keeper who can't stop laughing, a very silly field, and orders to give away sixty in about ten minutes so that the game goes on.",
    options: [
      { t: 'Do it with a straight face', fx: { attr: { MEN: 0.4 }, bias: 0.2, form: { bowl: -0.05, n: 1 } }, out: "You've never bowled so badly on purpose. {mate} says he can't spot the difference." },
      { t: 'Take a wicket by accident', roll: [
        { p: 0.5, fx: { form: { bowl: 0.04, n: 1 }, bias: -0.1 }, out: "A full toss, straight to deep square, and he can't get out of the way. Your captain has his head in his hands." },
        { p: 0.5, fx: { form: { bowl: -0.05, n: 1 }, attr: { MEN: 0.3 } }, out: 'Six. Six. Six. "Perfect," says your captain.' } ] },
    ] },
  { id: 'pp-saliva', icon: '👅', title: 'No spit', who: 'pace', lv: ['shield', 'test'],
    text: "You licked your fingers. It's the habit of a lifetime. An umpire's got his arm out, and there's a cloth, and a small ceremony.",
    options: [
      { t: 'Sweat only, and learn where the best is', fx: { attr: { BOWL: 0.5 } }, out: "It's the back of the neck, by the way. You've spoiled a very nice collar." },
      { t: 'Let mid-off look after the ball', roll: [
        { p: 0.6, fx: { attr: { BOWL: 0.3, MEN: 0.3 } }, out: "He's a shiny man, {mate}. He'd always wondered what he was for." },
        { p: 0.4, fx: { bias: -0.2 }, out: "He's shined it on something. The umpire would like to know what." } ] },
    ] },
  { id: 'pp-cramp', icon: '🥒', title: 'Pickle juice', who: 'pace', lv: ['shield', 'test'],
    text: "Both calves went at the top of your run. You're lying on your back, with your toes held by an opening batter, and the physio's running out with a jar.",
    options: [
      { t: 'Drink it', roll: [
        { p: 0.6, fx: { attr: { FIT: 0.4 }, form: { bowl: 0.04, n: 1 } }, out: "It's foul. It works in about a minute. The opening batter asks if he can finish it." },
        { p: 0.4, fx: { energy: -1 }, out: "It wasn't pickle juice. It was {mate2}'s goldfish." } ] },
      { t: 'Three overs off, on your back, in the shade', fx: { energy: 1, attr: { STA: 0.3 } }, out: "You get to see the sky. There's a good bit of it." },
    ] },
  { id: 'pp-sixstitches', icon: '🧵', title: "You've hit one of your friends", who: 'pace',
    text: "It was only a net. It got big on {mate}, and went in under the grille, and now he has a tea towel on his face. He's giving you a thumbs up. There's quite a lot of red on the thumb.",
    options: [
      { t: 'Go in the car with him', fx: { attr: { MEN: 0.7 } }, out: 'Six stitches. He makes the nurse put in one more, so that it\'s lucky. "Good ball," he keeps saying.' },
      { t: 'Finish the net, off your full run', roll: [
        { p: 0.6, fx: { bias: 0.1, attr: { MEN: -0.1 }, form: { bowl: 0.04, n: 1 } }, out: "He'd have told you to. He does tell you, on the phone, with half his mouth." },
        { p: 0.4, fx: { bias: -0.4 }, out: "He hadn't told you to. He's rung to say so, with half his mouth." } ] },
    ] },
  { id: 'pp-speeddrop', icon: '📟', title: "Somebody's quicker than you", who: 'pace', lv: ['shield', 'seconds'],
    text: 'Until Tuesday you were the quickest here. They have a boy in from the country, eighteen, with a bag from the supermarket, and the gun says he\'s four faster. He\'s called you "sir".',
    options: [
      { t: 'Show him where to put his front arm', fx: { attr: { MEN: 0.6 } }, out: 'Six faster. Well, that was a silly thing to do. He carries your bag for you, though, along with his other one.' },
      { t: 'Find four', roll: [
        { p: 0.4, fx: { form: { bowl: 0.04, n: 2 }, energy: -1 }, out: "You didn't have four. You had five! You can't lift your arm to clean your teeth." },
        { p: 0.6, fx: { energy: -2, attr: { STA: 0.3 } }, out: "You find one and a half, and a muscle that nobody's heard of." } ] },
    ] },
  { id: 'pp-graveyard', icon: '🪦', title: 'The road at the end of the season', who: 'pace', lv: ['shield', 'test'],
    text: 'They have a name for this pitch, and it\'s "the graveyard". It\'s for fast bowlers. There\'s a bench by the scorebox with a plaque on it, to a man who once took five here. It just says "Once".',
    options: [
      { t: 'Get a second plaque', roll: [
        { p: 0.35, fx: { form: { bowl: 0.04, n: 2 }, fame: 1 }, out: 'Twice.' },
        { p: 0.65, fx: { energy: -1, attr: { STA: 0.5 } }, out: 'One for a hundred and nine. You have a sit on the bench.' } ] },
      { t: 'Bowl dry, and wait for them to die of it', fx: { attr: { ACC: 0.6 }, energy: -1 }, out: "Two of them get out of pure boredom. A third one says he'd forgotten what he was there for." },
    ] },
  { id: 'pp-nickname-fast', icon: '🏷️', title: 'The quick with the gentle name', who: 'pace', age: [18, 28], lv: ['shield', 'test'],
    text: 'A headline writer\'s been trying to find you a fearsome nickname, and nothing goes with {last}. This week it was "The {last} Express". Last week it was a sort of cloud.',
    options: [
      { t: 'Leave it to your bowling', roll: [
        { p: 0.6, fx: { form: { bowl: 0.04, n: 1 } }, out: "Three batters give you a nickname at the top of their voices, and none of them's fit to print." },
        { p: 0.4, fx: { form: { bowl: -0.05, n: 1 } }, out: 'There\'s a new one on Monday. It\'s "The {last} Local". It stops everywhere.' } ] },
      { t: 'Suggest one', fx: { fame: 1, attr: { MEN: 0.2 }, energy: -1 }, out: 'You ought not to have. You\'re "Thunderpants" from Perth to the Gabba.' },
    ] }
]);
