/* Cricboy life events: spinners */
CB.addLife([
  { id: 'sp-fieldset', icon: '🎯', title: 'Eight on the leg side', who: 'spin', lv: ['shield', 'test'],
    text: "The captain wants eight men on the leg side. Nobody's going to score, he says, and nobody's going to get out, and nobody in the crowd is ever coming back.",
    options: [
      { t: "Bowl to it. He's the captain", fx: { attr: { ACC: 0.5 }, bias: 0.3 }, out: "Sixteen overs, nine runs. A child asks his dad if it's broken." },
      { t: 'Talk him into a slip and a short leg', roll: [
        { p: 0.5, fx: { attr: { STK: 0.6 }, form: { bowl: 0.04, n: 1 } }, out: 'Bat, pad, short leg. He says "I was coming round to it."' },
        { p: 0.5, fx: { form: { bowl: -0.05, n: 1 }, bias: -0.2 }, out: "Four, four, four. He doesn't say anything, and hands you eight men." } ] },
    ] },
  { id: 'sp-cold', icon: '🥶', title: 'Four degrees and a new ball', who: 'spin', lv: ['county', 'shield'],
    text: "You can't feel the seam. You can't feel your fingers. You ask the umpire if you're holding the ball and he has a look and says you are.",
    options: [
      { t: 'Hand warmer in each pocket', roll: [
        { p: 0.65, fx: { attr: { ACC: 0.4 }, energy: 1 }, out: 'One of them bursts. You bowl nine overs with a warm grey leg.' },
        { p: 0.35, fx: { inj: 1 }, out: "One of them bursts. The physio's never treated a hand warmer before." } ] },
      { t: "Bowl quicker and flatter till it's warm", fx: { attr: { ACC: 0.5, STK: -0.2 } }, out: "It isn't ever warm. You're now a slow-medium bowler in a scarf." },
    ] },
  { id: 'sp-turnedfirst', icon: '🌀', title: 'It turned in the first over', who: 'spin', lv: ['shield', 'test'],
    text: "A ball of yours has gone at right angles in the first over of the first morning. The groundsman's left the ground. Everybody's looking at you as if you're Christmas.",
    options: [
      { t: 'Expect nothing and bowl to your plan', roll: [
        { p: 0.6, fx: { attr: { ACC: 0.5, MEN: 0.4 } }, out: 'That was the only one. You get four wickets with the ones they were sure would turn.' },
        { p: 0.4, fx: { form: { bowl: -0.05, n: 1 } }, out: "You wait for it to happen again. So does everybody. It's a very quiet thirty overs." } ] },
      { t: 'Rip every one', roll: [
        { p: 0.5, fx: { form: { bowl: 0.04, n: 2 }, attr: { STK: 0.3 } }, out: 'It never stops. Neither do you.' },
        { p: 0.5, fx: { form: { bowl: -0.05, n: 1 }, energy: -1 }, out: 'It never does it again. You have a finger like a raw sausage, and one for ninety.' } ] },
    ] },
  { id: 'sp-longhop', icon: '🎁', title: 'One for the cafeteria', who: 'spin',
    text: "Every spinner bowls one absolute rubbish ball a day. Yours always seems to come straight after lunch, and it's always filmed.",
    options: [
      { t: 'Bowl a practice over during lunch', fx: { attr: { ACC: 0.6 }, energy: -1 }, out: 'You get it out of the way behind the stand. A gardener hits it for four with a hoe.' },
      { t: 'Get a wicket with it', roll: [
        { p: 0.35, fx: { form: { bowl: 0.04, n: 2 }, fame: 1 }, out: 'Caught, deep square, off the worst ball ever bowled. "Set him up," you say later, with a straight face.' },
        { p: 0.65, fx: { attr: { MEN: 0.4 } }, out: "Six, over the cafeteria. You wave to the lady with the urn. She's kept count." } ] },
    ] },
  { id: 'sp-twofingers', icon: '🤞', title: 'Finger spin or wrist?', who: 'spin', age: [17, 22],
    text: "A man with a laptop says that the world wants wrist-spin. He says it as if finger-spin were a sort of a cough. You've been one or the other all your life.",
    options: [
      { t: 'Stick to what you do', fx: { attr: { ACC: 0.6 } }, out: "He's back next year, and he says that the world wants control." },
      { t: 'Try the other, for a month', roll: [
        { p: 0.5, fx: { attr: { STK: 0.5 }, form: { bowl: -0.05, n: 1 } }, out: 'You learn to bowl a very good beach ball. One of them does something, though, and you write that down.' },
        { p: 0.5, fx: { form: { bowl: -0.05, n: 1 } }, out: "You learn to bowl a very good beach ball. That's as far as it goes." } ] },
    ] },
  { id: 'sp-shortleg', icon: '🫣', title: 'The man under the helmet', who: 'spin', lv: ['shield', 'seconds'],
    text: "{mate} fields at short leg to your bowling. He's asked, very quietly, whether you're planning to bowl anything short today. He has four bruises, and he can name the ball that did each.",
    options: [
      { t: '"Not one. I promise"', roll: [
        { p: 0.7, fx: { attr: { ACC: 0.6, MEN: 0.2 } }, out: "You've never bowled so carefully. He sends his mum's regards." },
        { p: 0.3, fx: { form: -1 }, out: "One drags down. He's got five bruises now, and he can name them all after you." } ] },
      { t: 'Buy him a better set of shin pads', fx: { attr: { MEN: 0.5 } }, out: "He walks like an astronaut now, but he's catching them." },
    ] },
  { id: 'sp-legsidewide', icon: '🏖️', title: 'Give it more air?', who: 'spin',
    text: '{coach} has strung a bit of rope across the net at head height. Over the rope and on to a dinner plate. "The plate\'s my wife\'s," he says.',
    options: [
      { t: 'Over the rope, all afternoon', fx: { attr: { CRA: 0.7 }, energy: -1 }, out: "The plate survives till quarter to five. He says he'd never liked them." },
      { t: 'Under it, and hit the plate anyway', fx: { attr: { ACC: 0.4 }, bias: -0.1 }, out: "You hit it four times. He's cross and he's impressed, and he has four bits of plate." },
    ] },
  { id: 'sp-openersad', icon: '🚪', title: 'On at eleven, off at five past', who: 'spin', lv: ['shield', 'test'],
    text: "One over before lunch. That's all you've had. You turned one a foot, and then the captain gave you a pat on the shoulder and brought the seamers back.",
    options: [
      { t: "Ask what he's waiting for", fx: { attr: { STK: 0.3 }, bias: -0.2 }, out: '"The ball to get old," he says. You go and sit with it at lunch, and tell it to hurry up.' },
      { t: 'Stay warm and stay ready', fx: { attr: { MEN: 0.5, ACC: 0.3 } }, out: 'You bowl next at 4.40. You bowl until stumps, and the next day, and the day after that.' },
    ] },
  { id: 'sp-handshake', icon: '🤝', title: 'A shake from a legend', who: 'spin', age: [18, 28],
    text: 'A great spinner\'s been brought in for the day. He shakes your hand, and doesn\'t let go, and starts turning it over to look at the first finger. "Oh dear," he says. "You\'re letting go too soon, son."',
    options: [
      { t: 'Get an hour out of him', fx: { attr: { STK: 0.7 } }, out: "You don't touch a ball. He's got you to turn a doorknob, over and over, until you hear it." },
      { t: 'Laugh it off. You like it as it is', roll: [
        { p: 0.6, fx: { form: { bowl: 0.04, n: 1 } }, out: "He laughs too. He's still looking at your finger, though, from across the room." },
        { p: 0.4, fx: { form: { bowl: -0.05, n: 1 } }, out: 'You bowl two long hops on the Saturday. You can hear him not saying it.' } ] },
    ] },
  { id: 'sp-nightdew', icon: '💧', title: 'Dew', who: 'spin', lv: ['shield', 'test'],
    text: "Night session. The grass is soaking, the ball's like a fish, and the batters have gone up two gears. The towel in your belt is wetter than the ball is.",
    options: [
      { t: 'Bowl seam up, dead straight', roll: [
        { p: 0.6, fx: { attr: { ACC: 0.5, MEN: 0.3 } }, out: "It skids. You get one lbw with a ball that you'd be ashamed of in the daylight." },
        { p: 0.4, fx: { form: { bowl: -0.05, n: 1 } }, out: 'It skids on to the bat, one after the other, like plates on a bar.' } ] },
      { t: 'Try to spin it anyway', roll: [
        { p: 0.3, fx: { attr: { STK: 0.6 }, form: { bowl: 0.04, n: 1 } }, out: "One grips. Just one. It's the right one." },
        { p: 0.7, fx: { form: { bowl: -0.05, n: 1 }, energy: -1 }, out: "It slips out and goes to second slip on the full. He's put in an invoice." } ] },
    ] },
  { id: 'sp-tailwind', icon: '🌬️', title: 'Drift in a gale', who: 'spin', lv: ['shield', 'test'],
    text: 'The wind across the ground has a bin going round and round at deep midwicket. If you start it at fine leg it might end up on off stump.',
    options: [
      { t: 'Aim at fine leg', roll: [
        { p: 0.5, fx: { attr: { CRA: 0.8 }, form: { bowl: 0.04, n: 1 } }, out: "It comes back like a dog. The batter's bowled, facing entirely the wrong way." },
        { p: 0.5, fx: { form: { bowl: -0.05, n: 1 }, attr: { MEN: 0.3 } }, out: 'It goes to fine leg.' } ] },
      { t: 'Bowl it flat, under the wind', fx: { attr: { ACC: 0.6 }, energy: -1 }, out: "It's perfectly sensible. The bin's having more fun." },
    ] },
  { id: 'sp-sixes', icon: '🚀', title: 'Six, six', who: 'spin', lv: ['shield', 'seconds', 'test'],
    text: "Two in a row over your head and into the seats. There's a man up there with both of the balls and he's asking if you want to sign them.",
    options: [
      { t: 'The same again, slower', roll: [
        { p: 0.5, fx: { attr: { CRA: 0.6 }, form: { bowl: 0.04, n: 2 } }, out: 'He\'s through it before it gets there. The keeper has it off in a flash. "Same again?" you call up to the man.' },
        { p: 0.5, fx: { form: { bowl: -0.05, n: 1 }, attr: { MEN: 0.4 } }, out: 'The man has three.' } ] },
      { t: 'Fire one into his toes', fx: { attr: { ACC: 0.5 }, energy: -1 }, out: "It's a dot. You breathe out for the first time since the drinks." },
    ] },
  { id: 'sp-knuckle', icon: '🩹', title: "The tape's not allowed", who: 'spin', lv: ['shield', 'test'],
    text: "Your split finger has a tiny strip of tape on it. The umpire's very sorry, but he has to ask you to take it off. It comes off with a noise.",
    options: [
      { t: 'Bowl through it', roll: [
        { p: 0.6, fx: { attr: { ACC: 0.3, MEN: 0.6 }, energy: -1 }, out: "There's blood on the ball. The umpire is now sorry about that." },
        { p: 0.4, fx: { inj: 1 }, out: 'It opens right up in the third over. The ball has to be washed.' } ] },
      { t: 'Change your grip for the day', fx: { attr: { CRA: 0.5, ACC: -0.2 } }, out: "You hold it with a finger you've never used. It's rather good, that finger. You've wasted years." },
    ] },
  { id: 'sp-shoulder', icon: '🪗', title: 'A noise in the shoulder', who: 'spin', age: [25, 42],
    text: 'Bowling\'s made one of your arms longer than the other. The tailor asked if there had been an accident. "About forty thousand of them," you tell him.',
    options: [
      { t: 'Bands, bells and a small Pilates teacher', fx: { attr: { STA: 0.7 }, energy: -1 }, out: "She's five foot one, and nobody has ever frightened you more." },
      { t: "Leave it. It turns, doesn't it?", roll: [
        { p: 0.6, fx: { form: { bowl: 0.04, n: 1 }, attr: { STA: -0.3 } }, out: "The tailor does you a jacket with one long sleeve. It's lovely." },
        { p: 0.4, fx: { inj: 1, attr: { STA: -0.2 } }, out: 'It turned till Thursday. On Thursday the arm stayed where it was.' } ] },
    ] },
  { id: 'sp-pairs', icon: '👯', title: 'Bowling at the other end from pace', who: 'spin', lv: ['shield', 'test'],
    text: "You're bowling in harness with a quick who's knocking helmets off. Every batter wants to be at your end. They're running to get down there. They're so grateful.",
    options: [
      { t: 'Give them nothing', fx: { attr: { ACC: 0.6, MEN: 0.2 } }, out: "They've nowhere to hide now. He gets the wickets, and he buys the drinks." },
      { t: 'Make the most of all that relief', roll: [
        { p: 0.6, fx: { form: { bowl: 0.04, n: 2 }, attr: { ACC: -0.2 } }, out: 'Three of them get out to you smiling.' },
        { p: 0.4, fx: { form: { bowl: -0.05, n: 1 } }, out: "They're so relieved that they hit you for forty." } ] },
    ] },
  { id: 'sp-scuffed', icon: '👞', title: 'A friendly footmark', who: 'spin', lv: ['shield', 'seconds'],
    text: 'A lovely patch of rough is coming on outside off, and it\'d be a lot lovelier if somebody with spikes on happened to follow through on it. Your left-arm quick\'s asked if you\'d "like anything done".',
    options: [
      { t: '"No. Leave it to wear"', fx: { attr: { MEN: 0.5 } }, out: "It's a beauty by Sunday. You sleep like a child." },
      { t: 'Say nothing at all, and look at the sky', fx: { bias: -0.4, form: { bowl: 0.04, n: 1 } }, out: "The umpire's looking at you looking at the sky." },
    ] },
  { id: 'sp-guesswho', icon: '🔮', title: "He can't pick you", who: 'spin', lv: ['shield', 'test'],
    text: "{rival} hasn't got a clue. He's playing for the leg-break to the wrong'un and for rain to the leg-break. He's also 40 not out.",
    options: [
      { t: "Tell him he can't pick it", roll: [
        { p: 0.6, fx: { attr: { MEN: 0.2, STK: 0.3 } }, out: '"I know," he says, "it\'s great, isn\'t it?" He goes on to sixty.' },
        { p: 0.4, fx: { form: { bowl: -0.05, n: 1 } }, out: '"I know," he says, "but it isn\'t very good, is it?" That\'s one for the drive home.' } ] },
      { t: 'Bowl him nothing but the straight one', fx: { attr: { STK: 0.6 }, form: { bowl: 0.04, n: 1 } }, out: "He looks at his stumps for a long time, like a man who's come home to the wrong house." },
    ] },
  { id: 'sp-timekeeper', icon: '⏱️', title: 'Two minutes an over', who: 'spin', lv: ['test', 'shield'],
    text: "You get through an over so fast the scorers have complained. The bowler at the other end's asked if you could take a bit longer, because he's nearly dead.",
    options: [
      { t: 'Slow down for him', fx: { attr: { MEN: 0.4 }, bias: 0.2 }, out: "You find you'd never once looked at the field you had set. There's a gap at cover you could park in." },
      { t: 'Keep the batters rushing', roll: [
        { p: 0.6, fx: { attr: { ACC: 0.4 }, form: { bowl: 0.04, n: 1 } }, out: "They've not got time to think. Nor has the other bowler. He's lying down at mid-on." },
        { p: 0.4, fx: { form: { bowl: -0.05, n: 1 } }, out: "You've rushed yourself. Two of them were bowled before the field was in." } ] },
    ] },
  { id: 'sp-coachpace', icon: '💨', title: '"Bowl it at ninety"', who: 'spin', age: [17, 25],
    text: 'Data says that the best spinners in the world bowl it at ninety kilometres an hour. You bowl it at seventy-eight. You\'ve been given twelve weeks and a man called a "velocity consultant".',
    options: [
      { t: 'Do the twelve weeks', roll: [
        { p: 0.6, fx: { attr: { ACC: 0.5, STA: 0.4, CRA: -0.3 } }, out: 'You can bowl at ninety. It arrives straighter, and so do you.' },
        { p: 0.4, fx: { form: { bowl: -0.05, n: 1 }, attr: { CRA: -0.2 } }, out: 'You can bowl at ninety. They can bat at ninety. They like it.' } ] },
      { t: '"It\'s a spinner you\'ve got, not a hose"', roll: [
        { p: 0.6, fx: { attr: { CRA: 0.5 }, bias: -0.3 }, out: 'You beat a Test batter twice in the air at seventy-six. The consultant has moved on to the kitchen.' },
        { p: 0.4, fx: { bias: -0.3 }, out: 'The man writes "resistant to change" and draws a small hose next to it.' } ] },
    ] },
  { id: 'sp-bowledmaiden', icon: '🧘', title: 'Twelve maidens', who: 'spin', lv: ['shield', 'seconds'],
    text: 'Twelve maidens, eight of them in a row. Nobody\'s out. Your captain says you\'re "building pressure". You\'ve built a cathedral. Nobody\'s come.',
    options: [
      { t: 'Keep going', fx: { attr: { ACC: 0.7 } }, out: 'At the other end, three get out to things that they\'d never normally play at. "Unlucky," they all say, to him.' },
      { t: 'Buy a wicket. Toss it up', roll: [
        { p: 0.5, fx: { attr: { STK: 0.6 }, form: { bowl: 0.04, n: 1 } }, out: 'Thirty yards in the air, straight up, straight down. Worth every one of those four boundaries.' },
        { p: 0.5, fx: { form: { bowl: -0.05, n: 1 } }, out: "They're not for sale today, it seems, and you've spent the lot." } ] },
    ] },
  { id: 'sp-cardtrick', icon: '🃏', title: 'The card trick', who: 'spin',
    text: "You do card tricks. You've always done them, because it's good for the fingers. Tonight there's a crowd of forty at the hotel bar, and one is a man that you're bowling to tomorrow.",
    options: [
      { t: 'Fool him, twice', roll: [
        { p: 0.6, fx: { attr: { CRA: 0.5, MEN: 0.3 } }, out: "He's still turning his hand over to look for the queen when you bowl him round his legs." },
        { p: 0.4, fx: { bias: -0.2 }, out: 'You drop the whole pack. He picks up the queen, and hands it to you.' } ] },
      { t: "Let him see how one's done", fx: { attr: { MEN: 0.5 } }, out: "He's so happy. He thinks he knows how you do all of them." },
    ] },
  { id: 'sp-pitchinspect', icon: '🔑', title: 'A key in the crack', who: 'spin', lv: ['test', 'shield'],
    text: "You can get your car key down a crack on a good length. You've got it down there now. It won't come out.",
    options: [
      { t: 'Get the groundsman', fx: { attr: { MEN: 0.3 }, energy: 1 }, out: 'He looks at the crack, the key, and you. He goes off to find a magnet and some words.' },
      { t: 'Leave it, and bowl at it', roll: [
        { p: 0.6, fx: { attr: { STK: 0.4 }, form: { bowl: 0.04, n: 1 } }, out: 'One hits the crack and shoots along the floor. It jingles.' },
        { p: 0.4, fx: { bias: -0.3 }, out: 'It hits the key. It goes for four byes, and the umpire has a good long look down there.' } ] },
    ] },
  { id: 'sp-textbook', icon: '📖', title: "Your grip's in a book", who: 'spin', age: [22, 38],
    text: 'The new coaching manual\'s out, and there you are on page 61, "The Classic Grip". It isn\'t your grip. You were peeling an orange.',
    options: [
      { t: 'Learn to bowl it like that', fx: { attr: { CRA: 0.5 }, form: { bowl: -0.05, n: 1 } }, out: "It's a surprisingly good ball. They were on to something, whoever they were." },
      { t: 'Put them right', fx: { attr: { MEN: 0.4 }, energy: -1 }, out: "There's a second edition. You're on page 61. You're peeling an orange." },
    ] },
  { id: 'sp-keepsig', icon: '🤧', title: 'The cough means a googly', who: 'spin', lv: ['shield', 'seconds'],
    text: "You cough, and the keeper knows it's the wrong'un. It's a good system. You've come down with a cold.",
    options: [
      { t: 'Change it to a scratch of the nose', fx: { attr: { MEN: 0.2, BOWL: 0.2 } }, out: 'It turns out that you scratch your nose a good deal.' },
      { t: "Bowl nothing but wrong'uns", roll: [
        { p: 0.6, fx: { attr: { STK: 0.6, ACC: -0.2 } }, out: "It's a hell of a spell. The keeper thinks you've gone mad. The batter thinks you have a new ball." },
        { p: 0.4, fx: { form: { bowl: -0.05, n: 1 } }, out: "The batter's got a cold as well. He knows exactly what it means." } ] },
    ] },
  { id: 'sp-bat', icon: '🏏', title: 'Nightwatchman, by reputation', who: 'spin', lv: ['shield', 'test'],
    text: "You once batted fifty minutes in the dark, about four years ago, and you've been the nightwatchman ever since. It's ten to six. Somebody has put a helmet on your lap.",
    options: [
      { t: 'Pads on. Dead bat', roll: [
        { p: 0.6, fx: { attr: { MEN: 0.6 }, bias: 0.3 }, out: "Not out nought. You're cheered in like a man who's come home from sea." },
        { p: 0.4, fx: { energy: -1, bias: -0.1 }, out: "Out third ball. Now they have to send in the batter that you were there to save, and he's in the bath." } ] },
      { t: '"My finger\'s sore"', fx: { energy: 1, bias: -0.3 }, out: 'You all look at the finger. It looks fantastic.' },
    ] },
  { id: 'sp-commentaryspin', icon: '🎙️', title: "Explain it to me like I'm five", who: 'spin',
    text: "A radio man's asked you to explain drift, dip and turn to the listeners. You've got ninety seconds and no ball. There's a satsuma.",
    options: [
      { t: 'Use the satsuma', fx: { fame: 1, attr: { MEN: 0.3 }, energy: -1 }, out: 'On the radio. They get more letters about that satsuma than they had for the election.' },
      { t: 'Do it in words, slowly, properly', fx: { attr: { MEN: 0.2, BOWL: 0.2, CRA: 0.4 } }, out: "Half way through, you hear yourself say why it hasn't been working." },
    ] },
  { id: 'sp-newspin', icon: '🌱', title: 'A younger one has turned up', who: 'spin', lv: ['shield', 'seconds'], age: [26, 42],
    text: "He's twenty, he rips it, he has no idea where it's going and he couldn't care less. You used to be like that, and people used to look at you like you're looking at him.",
    options: [
      { t: "Teach him where it's going", fx: { attr: { MEN: 0.3, BOWL: 0.2, ACC: 0.3 } }, out: "He's good company. He asks how you got yours to be so slow." },
      { t: 'Learn how he rips it', roll: [
        { p: 0.6, fx: { attr: { STK: 0.7 }, energy: -1 }, out: '"I just hate it," he says, "the ball." You go home and have a think about that.' },
        { p: 0.4, fx: { inj: 1 }, out: 'You rip one. You rip something else as well.' } ] },
    ] },
  { id: 'sp-wicketkeeper', icon: '🧤', title: "He'd rather keep to anyone else", who: 'spin',
    text: 'The keeper says that keeping to you is "like catching bats". He\'s drawn a diagram of his bruises, and he\'s coloured it in.',
    options: [
      { t: 'Bowl to him alone for a week', fx: { attr: { CRA: 0.4, MEN: 0.3 }, energy: -1 }, out: 'He picks you now. So, you find, could anybody who had bothered to look at your elbow.' },
      { t: 'Fix the elbow', roll: [
        { p: 0.6, fx: { attr: { CRA: 0.7 } }, out: 'Now nobody can pick you. The keeper has bought more pencils.' },
        { p: 0.4, fx: { form: { bowl: -0.05, n: 1 } }, out: "You've fixed the elbow and lost the ball. It goes where the old elbow used to send it." } ] },
    ] },
  { id: 'sp-declinepace', icon: '🎢', title: 'Bowling with the slope', who: 'spin', lv: ['county', 'shield'],
    text: 'One end\'s uphill and has the wind, and the other end\'s got a road, a duck pond and a short boundary. You\'re offered "whichever you\'d like", in a voice that says there\'s only one.',
    options: [
      { t: 'The duck pond end', roll: [
        { p: 0.5, fx: { form: { bowl: 0.04, n: 2 } }, out: "They all go for the pond. Four of them don't reach it." },
        { p: 0.5, fx: { form: { bowl: -0.05, n: 1 } }, out: 'The ducks have to be moved.' } ] },
      { t: 'The hill', roll: [
        { p: 0.6, fx: { attr: { STA: 0.4, ACC: 0.4 }, energy: -1 }, out: "Thirty overs up a hill. You're bent forward for three days, like a man looking for a coin." },
        { p: 0.4, fx: { energy: -2 }, out: 'It takes you thirty overs to find out that nobody ever bowls from that end.' } ] },
    ] },
  { id: 'sp-mathspin', icon: '📐', title: 'Three thousand revs', who: 'spin',
    text: "A gadget counts how many times your ball goes round. Yours is 1,900 a minute. A teenager in the next net's getting 2,600, and he's eating a sandwich.",
    options: [
      { t: 'Chase the number', roll: [
        { p: 0.55, fx: { attr: { STK: 0.7, ACC: -0.3 } }, out: "2,300! It's landed on the next pitch, but it's really humming." },
        { p: 0.45, fx: { form: { bowl: -0.05, n: 1 }, energy: -1 }, out: "2,300! It's a record for a full toss." } ] },
      { t: 'Ask what number gets people out', fx: { attr: { ACC: 0.4, MEN: 0.2, BOWL: 0.2 } }, out: 'They check. "Your one, mostly," they say. The teenager offers you half of the sandwich.' },
    ] },
  { id: 'sp-hotelorange', icon: '🍊', title: 'Spinning everything', who: 'spin', age: [17, 26],
    text: "You can't stop. Apples, light bulbs, a dinner roll at a wedding. Your partner has asked if you'd please put the egg down.",
    options: [
      { t: 'Put the egg down', fx: { attr: { MEN: 0.3 }, energy: 1 }, out: "You're allowed one tennis ball in the house, on a string." },
      { t: 'See what the egg does', roll: [
        { p: 0.6, fx: { attr: { STK: 0.5 } }, out: 'It dips. It really dips. You clean the ceiling together.' },
        { p: 0.4, fx: { energy: -1 }, out: "It doesn't dip. You've ruined breakfast, a ceiling and a good shirt." } ] },
    ] },
  { id: 'sp-reputation', icon: '📣', title: 'The crowd has a noise for you', who: 'spin', lv: ['shield', 'test'], need: 'big',
    text: "The crowd's worked out a noise to make while you're walking in. It starts low, and it goes up with your arm. You've started to let go of the ball in time to it.",
    options: [
      { t: 'Pause at the top', fx: { form: { bowl: 0.04, n: 1 }, fame: 1, energy: -1 }, out: "Fifteen thousand people run out of breath. So does the batter. He's stumped." },
      { t: 'Block it out', fx: { attr: { ACC: 0.4, MEN: 0.2, BOWL: 0.2 } }, out: "They get tired of it by four o'clock. You find you're humming it." },
    ] },
  { id: 'sp-shine', icon: '🧽', title: 'Whose job is the shine?', who: 'spin', lv: ['shield', 'test'],
    text: "The quicks want one side like glass, and your sweaty hands have made it look like a potato. A meeting's been held. You've been issued with a cloth.",
    options: [
      { t: 'Dry your hands every ball', fx: { attr: { ACC: 0.3 }, bias: 0.2 }, out: 'It reverses for the quicks. They take five. There\'s a line in the paper about "teamwork", and a photo of your cloth.' },
      { t: "A rough one's better for you, and you say so", fx: { attr: { STK: 0.4 }, bias: -0.2 }, out: 'You take three, and nobody will sit with you.' },
    ] },
  { id: 'sp-overweight', icon: '⚖️', title: "Spinners don't need to be fit?", who: 'spin', age: [22, 40],
    text: 'The fitness man has put you in a group with two batters, and it\'s called "Other". You had thought that being a spinner excused you. It\'s how you chose it.',
    options: [
      { t: 'Run', roll: [
        { p: 0.65, fx: { attr: { FIT: 0.7, STA: 0.4 }, energy: -1 }, out: "You bowl your thirtieth over like your third. It's extremely annoying to find he was right." },
        { p: 0.35, fx: { inj: 1 }, out: "You run. A calf that you'd forgotten all about reminds you." } ] },
      { t: 'Point at some very round spinners from history', fx: { attr: { MEN: 0.3 }, energy: 1 }, out: 'He has a chart about them, too. It has the word "however" in it.' },
    ] },
  { id: 'sp-firstballfour', icon: '4️⃣', title: 'Four, first ball, always', who: 'spin', lv: ['shield', 'seconds'],
    text: "You go for four off the first ball that you bowl in a spell. You've done it nine times running. Batters are swapping ends so as to be there for it.",
    options: [
      { t: 'Bowl it wide on purpose', fx: { attr: { ACC: 0.4, MEN: 0.3 } }, out: 'A bye. You raise your arms.' },
      { t: 'Set a field for it', roll: [
        { p: 0.6, fx: { attr: { STK: 0.4 }, form: { bowl: 0.04, n: 1 } }, out: 'Caught at deep cover, first ball. "But you always," he says, going off.' },
        { p: 0.4, fx: { form: { bowl: -0.05, n: 1 } }, out: 'He hits it for six.' } ] },
    ] },
  { id: 'sp-quickerone', icon: '⚡', title: 'The surprise quicker one', who: 'spin',
    text: "Your new quicker one is very quick. It's hit a leg slip, a square-leg umpire and the lid of the esky, and it was the same ball.",
    options: [
      { t: 'Keep it for one time a day', roll: [
        { p: 0.6, fx: { attr: { STK: 0.6 } }, out: "It's a yorker, and it's four minutes to six. Nobody at the ground's ready for it, and that includes you." },
        { p: 0.4, fx: { form: { bowl: -0.05, n: 1 } }, out: 'You keep it for ten to six. It goes for four byes, very quickly.' } ] },
      { t: 'Put it back in its box', fx: { attr: { ACC: 0.5 } }, out: "The esky's got a dent. They call it your maiden wicket." },
    ] },
  { id: 'sp-lbwshout', icon: '🙏', title: 'Your appeal', who: 'spin',
    text: "You've been shown a film of your own appeal. You go down on one knee, and then on both, with your arms out, like a man who's lost his ring in the snow. The umpire's looking away.",
    options: [
      { t: 'A quiet question from now on', fx: { attr: { MEN: 0.4 }, bias: 0.2 }, out: '"How is he?" you say. You get three in a week. They\'d just wanted to be asked nicely.' },
      { t: 'The snow works for you', roll: [
        { p: 0.6, fx: { form: { bowl: 0.04, n: 1 }, fame: 1 }, out: "It's on a T-shirt by Friday." },
        { p: 0.4, fx: { bias: -0.3 }, out: 'You do the snow, and the umpire does nothing, and the replay goes on for some time.' } ] },
    ] },
  { id: 'sp-lefthander', icon: '🫱', title: 'The batter who changes hands', who: 'spin', lv: ['shield', 'test'],
    text: "{rival} has swapped his hands over as you come in, so now he's a left-hander, and your field is set for somebody else. He's hit you over what used to be point.",
    options: [
      { t: 'Stop, and make him start again', fx: { attr: { MEN: 0.2, BOWL: 0.2 } }, out: "You do it three times. By the third he's forgotten which he is." },
      { t: 'Follow him with the ball', roll: [
        { p: 0.6, fx: { attr: { STK: 0.6 }, form: { bowl: 0.04, n: 1 } }, out: "You can't change hands. You can change your mind, though, and you do it later than he does." },
        { p: 0.4, fx: { form: { bowl: -0.05, n: 1 } }, out: 'You change your mind. So does he.' } ] },
    ] },
  { id: 'sp-finalspell', icon: '🌇', title: 'Bowling for your place', who: 'spin', lv: ['shield', 'test'], need: 'quiet',
    text: "One spinner in the side, two of you at practice. The other one's bowling at the next stump. You can each hear how the other's going. Tock. Tock.",
    options: [
      { t: 'Race him to twenty hits', fx: { attr: { ACC: 0.6 } }, out: "You lose, twenty to nineteen. You'd neither of you missed in about a quarter of an hour." },
      { t: 'Go and stand beside him', fx: { attr: { MEN: 0.6, CRA: 0.3 }, energy: -1 }, out: "You swap grips. It's the best hour that either of you has had for a month." },
    ] },
  { id: 'sp-monsoon', icon: '☔', title: 'Indoor spin, on carpet', who: 'spin',
    text: "Rain since Sunday, so it's the indoor centre. On this carpet it turns a yard and a half. You've had the whole squad out twice. You're a god.",
    options: [
      { t: "Don't believe a word of it", fx: { attr: { ACC: 0.5, MEN: 0.3 } }, out: 'You put a handkerchief down on a length, and bowl at that. The god takes the bus home.' },
      { t: 'Enjoy it while it lasts', fx: { form: { bowl: 0.04, n: 1 }, energy: 1, bias: -0.2 }, out: 'You get carried to the car park. Outdoors on Thursday it goes dead straight. Still. The car park!' },
    ] },
  { id: 'sp-breeze', icon: '🪁', title: 'Teach the kite to dip', who: 'spin', age: [18, 30],
    text: "You're on a beach, on a day off, with somebody's kite. It climbs, and hangs there, and then it falls out of the sky. You've gone very quiet. Your family know the look.",
    options: [
      { t: 'Go and find a net', roll: [
        { p: 0.6, fx: { attr: { CRA: 0.7 }, energy: -1 }, out: "You bowl in your bathers until it's too dark to see. It hangs there. Then it falls." },
        { p: 0.4, fx: { energy: -1 }, out: "You bowl till it's dark. It climbs, and it hangs there, and it's hit into the sea." } ] },
      { t: 'No. Fly the kite', fx: { attr: { MEN: 0.6 }, energy: 1 }, out: 'You dream about it instead, which is free.' },
    ] },
  { id: 'sp-metronome', icon: '🕰️', title: 'The pavilion clock has stopped', who: 'spin', lv: ['shield', 'county'],
    text: "Nobody noticed until after lunch. Everybody had been going by you. You bowl an over in a minute and fifty seconds, and one of the umpires says he's been boiling his egg by it for years.",
    options: [
      { t: "Keep the ground's time for the day", fx: { attr: { ACC: 0.6 }, energy: -1 }, out: "Stumps is called on your say-so. It's out by twelve seconds. You blame a long throw from cover." },
      { t: 'Change your pace, now you know', roll: [
        { p: 0.6, fx: { attr: { CRA: 0.7 } }, out: "A slow one, a quick one, one with a pause in it. Three wickets, and the egg's ruined." },
        { p: 0.4, fx: { form: { bowl: -0.05, n: 1 } }, out: 'A slow one, a quick one, one with a pause in it. He uses the pause to pick his spot.' } ] },
    ] }
]);
