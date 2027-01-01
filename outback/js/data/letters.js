// Outback: the letters Nell left, and what can be done to the homestead.
// ---------- the letters. Vern has them in a shoebox, with instructions on the outsides ----------
P.LETTERS = [
  {
    on: 'For the first day',
    when: (S) => S.days >= 1,
    t: [
      'To whoever got the place,',
      'If you’re reading this then I’m dead, and Vern’s done as he was told.',
      'The windmill sticks. Kick it. The sheep know the way. You’re mostly there to work the gate.',
      'I’ve asked you to stay a year. That’s how long it took me to see it. I’m not telling you what.',
      'I’ve written a few of these. I’ve paid the postage.',
      'Nell',
    ],
  },
  {
    on: 'When they’ve got cows',
    when: (S) => S.step >= 1,
    t: [
      'Cows, is it?',
      'A sheep will follow you because it’s worried. A cow has to be given the idea. Get behind her, say it once, and then act as if it was her that thought of it.',
      'This also works on Doug.',
      'Nell',
    ],
  },
  {
    on: 'When it rains',
    when: (S) => S.rained > 0,
    t: [
      'There. You smelled it, didn’t you?',
      'I’m not going to say anything about it. I had thirty-four years of trying, and nobody’s got the words. Bev’s father used to just take his hat off.',
      'Leave the washing out. It’ll be the cleanest it’s ever been.',
      'Nell',
    ],
  },
  {
    on: 'If they’ve been fool enough to get camels',
    when: (S) => S.step >= 3,
    t: [
      'Vern rang my sister, and my sister told me she’d always known somebody would get camels.',
      '(I’m writing this in advance. I’m guessing. But I bet I’m right.)',
      'You can’t make them. That’s the whole secret. You can only be good company.',
      'Nell',
    ],
  },
  {
    on: 'Lambing',
    when: (S) => S.days >= 15,
    t: [
      'There’ll be a morning soon when you open the door and the noise has changed.',
      'You’ll lose a couple. Everybody does. You’ll find more than you lose, if you walk out and look. That’s about all I ever worked out about anything.',
      'I found a black one once, in the saltbush, the size of a boot. I called her Duchess, for a joke. She’s never seen the joke.',
      'Nell',
    ],
  },
  {
    on: 'When they start making things',
    when: (S) => S.step >= 8,
    t: [
      'So you’ve got the workshop open. Good. I let it go. I had it full of tins.',
      'I never could stand to sell a thing once I’d made it. I hope you’re better at it than me. There should be nine blankets in the cupboard, and not one of them’s been slept under.',
      'Use them. For heaven’s sake.',
      'Nell',
    ],
  },
  {
    on: 'After the shearing',
    when: (S) => S.days >= 27,
    t: [
      'I expect they had the dance. I expect somebody carried the piano.',
      'I went to forty of those, and I sat down for every one. I told people it was my hip. It wasn’t my hip.',
      'If you were asked, I hope you got up. If you weren’t, there’s another one next year. There’s always been another one.',
      'Nell',
    ],
  },
  {
    on: 'Christmas',
    when: (S) => S.days >= 37,
    t: [
      'It’ll be forty in the shade and somebody will have done a hot pudding.',
      'I used to say I liked it quiet. I’d sit on the step with the dog, and I could see Dot Kinsella’s light from there. She could see mine. Thirty years we did that.',
      'I think that was us having Christmas.',
      'Nell',
    ],
  },
  {
    on: 'After Duchess',
    when: (S) => S.done,
    t: [
      'Well. You did it, then. Or it’s a very windy day and Vern’s dropped the box.',
      'I never thought I’d leave it to somebody I hadn’t met. Then I thought, I was somebody nobody’d met. I turned up at the back of a mob of cattle with a swag, and they let me stay.',
      'So that’s all you have to do, really. When somebody turns up, let them stay.',
      'The place was called Perseverance when I got it. I always thought that meant me. I’ve been thinking about it since, and I think it just means the place.',
      'Kick the windmill.',
      'Nell',
    ],
  },
];

// ---------- what Nance's brother-in-law can do to the homestead, one thing at a time ----------
P.FIXES = [
  {
    k: 'roof',
    name: 'a new roof',
    say: 'Your roof’s mostly rust and optimism. I can get you a new one.',
    done: 'There’s a new roof on. The old one’s been used for a chook house by somebody in town.',
  },
  {
    k: 'paint',
    name: 'three tins of paint',
    say: 'Three tins of cream, and one of green for the door. Nell always meant to.',
    done: 'The homestead’s been painted. The door’s green. It looks surprised.',
  },
  {
    k: 'step',
    name: 'a proper verandah',
    say: 'That verandah’s held up by habit. New boards, new posts, and a chair to go on it.',
    done: 'The verandah’s finished, and there’s a second chair. You didn’t order a second chair.',
  },
  {
    k: 'garden',
    name: 'a lemon tree and some seedlings',
    say: 'You need something green to look at. A lemon tree. You can’t kill a lemon tree. Well, you can.',
    done: 'There’s a garden. The lemon tree’s in, and somebody’s given it a hat.',
  },
  {
    k: 'stove',
    name: 'a wood stove',
    say: 'There’s a wood stove in the catalogue. Six burners. It weighs the same as Merv.',
    done: 'The stove’s in. The kitchen smells of toast, and there’s smoke from the chimney.',
  },
  {
    k: 'lights',
    name: 'a string of lights',
    say: 'Last thing. A string of lights, for along the front. So people can find you.',
    done: 'The lights are up. Dot says she can see them from her place.',
  },
];
P.SHELFLINE = 'Nothing on this bit of the shelf yet. There’s a clean ring in the dust, though.';
// who's about in town: Ronnie's lot come for the shearing, and Gaz once he's been round to yours (or by the time you need him)
P.about = (p, S) => (!p.from || S.days >= p.from) && (!p.after || S.seen[p.after] || S.days > 12);
