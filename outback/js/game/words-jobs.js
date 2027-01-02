// Outback: the words for what there is to do: the job at the top of the screen (JOB), its little picture (ICON), and what each button does (DOES, does).
P.parts.game.wordsJobs = (game) => {
  const { G, H, S, T } = game;

  const { cash } = P;

  const step = () => S.step_[S.idx()],
    name = (id) =>
      id === 'kids'
        ? 'Kit and Posy'
        : id === 'tiny'
          ? 'Tiny'
          : id === 'ash'
            ? 'Ash'
            : id === 'val'
              ? 'Val'
              : P.ABOARD[id]
                ? P.ABOARD[id].name
                : P.FOLK.find((p) => p.id === id).name,
    low = (s) => s[0].toLowerCase() + s.slice(1);

  // ---------- every word the game can say, all in one place ----------
  const errand = () => {
    const q = S.load[0],
      n = S.step < 19 && !S.done && !S.bought ? S.step_[S.step + 1] : null;
    if (q) {
      const o = S.step_[q.i].o;
      return `${name(o.to)} ${o.to === 'kids' ? 'want' : 'wants'} ${o.load}`;
    }
    return n ? `${name(n.o.from)} has something for you` : '';
  };

  // once you’ve taken a load of something to town and been paid for it, you know how it goes: no more being told what’s next. (There’s a setting.)
  const quiet = () => !S.tour && (G.hints === 'off' || (G.hints !== 'on' && !!S.seen['g' + S.idx()])),
    // only how far you’ve got with something you’ve started
    count = (j) => {
      const s = {
        move: ['Bunches called', 'Cows through', 'Emus through', 'Camels through'][j.kind],
        lead: 'Sheep through the yard',
        shear: 'Seen to, in the shed',
        load: 'On the ute',
        chore: S.chore && P.CHORES[S.chore.k].job,
      }[j.k];
      return s && j.n > 0 && j.of > 1 ? [s, `${j.n} of ${j.of}`] : null;
    };

  const isWool = () => S.goods > 1,
    JOB = {
      move: (j) => [
        ['Whistle up the sheep', 'Push the cows through the yard', 'Send the emus through the yard', 'Walk the camels through the yard'][j.kind],
        `${j.n} of ${j.of}${j.kind ? '' : ' bunches'}`,
      ],
      lead: (j) => ['Walk them through the yard', `${j.n} of ${j.of} sheep`],
      open: () => ['Open the gates'],
      shut: () => ['Shut the gates'],
      shear: (j) => [j.kind ? 'Into the shed, to see to them' : j.n ? 'Finish the shearing' : 'Shear the woolly ones, in the shed', `${j.n} of ${j.of}`],
      load: (j) => [
        S.carry ? 'Put it on the ute' : isWool() ? 'Carry the bales to the ute' : 'Carry the crate to the ute',
        j.of > 1 ? `${j.n} of ${j.of}` : '',
      ],
      fetch: () => ['Tag it, and bring it in'],
      hang: () => ['Put it on the ute', 'for Gaz'],
      town: () => ['Drive into Mullock', errand()],
      sleep: () => [
        S.eve ? 'Bed, when you’re ready' : 'That’s the day’s work done',
        S.today && !S.been[S.today.k] && !S.cut ? 'In town: ' + low(S.today.name) : S.load.length && !S.cut && !S.eve ? 'Town, or whatever you like' : '',
      ],
      chore: (j) => [P.CHORES[S.chore.k].job, j.of > 1 ? `${j.n} of ${j.of}` : ''],
    };

  const ICON = (j) =>
      j.k === 'shear'
        ? P.ITEM[S.idx()]
        : { fetch: 'paw', hang: 'ute', load: 'ute', town: 'ute', sleep: 'bed', chore: 'hand', open: 'hand', shut: 'hand' }[j.k] ||
          (S.kind[S.active[0]] === 1 ? 'hand' : 'whistle'),
    PART = (j) => (j.of > 1 ? j.n / j.of : null);

  const DOES = {
      bunch: ['whistle', 'push them on', 'send the dogs round', 'ask nicely'],
      dog: 'send the dog round',
      open: 'open the gates',
      shut: 'shut the gates',
      roo: 'spotlight',
      haul: 'tag it, and pick it up',
      climb: 'climb over',
      drive: S.seen.town && !S.tour ? 'take the ute' : 'drive into Mullock',
      door: 'go inside',
      sit: 'sit down a while',
      mail: 'read the letter',
      board: 'read the noticeboard',
      talk: 'talk',
      home: 'drive home',
      pump: 'bring the ute round, and fill her up',
      out: 'go outside',
      stove: 'look at the stove',
      wireless: 'turn the dial',
      photos: 'look at the photos',
      calendar: 'look at the calendar',
      shelf: 'look along the shelf',
      bed: 'go to bed',
      book: 'open the diary',
      tin: 'read Nell’s letters again',
      pat: 'pat Midge',
      chop: 'chop',
      guide: 'talk to Vern',
      dotgate: 'look at the gate',
      lull: '',
    },
    whom = (a) => name(a.p.id);

  const doing = (a) =>
      a.say
        ? a.say
        : a.k === 'pump' && T.ute[0] === 462
          ? 'fill her up'
          : a.k === 'way'
            ? a.say
            : a.k === 'hot'
              ? a.do
              : a.k === 'shear'
                ? 'go into the shed'
                : a.k === 'lug'
                  ? isWool()
                    ? 'pick up the bale'
                    : 'pick up the crate'
                  : a.k === 'stow'
                    ? 'put it on the ute'
                    : a.k === 'dig'
                      ? 'dig'
                      : a.k === 'see'
                        ? H.care().verb + ' ' + H.nameOf(a.i)[0]
                        : a.k === 'press'
                          ? P.MACHINE[H.mach()].do
                          : a.k === 'kettle'
                            ? 'put the kettle on'
                            : a.k === 'chore'
                              ? P.CHORES[S.chore.k].do
                              : a.k === 'visit'
                                ? 'talk to ' + name(a.id || S.visit.id)
                                : a.k === 'spot'
                                  ? T.fete.verb
                                  : a.k === 'talk'
                                    ? T.big() && T.gives(a.p.id)
                                      ? `hand over ${S.step_[S.load.find((q) => S.step_[q.i].o.to === a.p.id).i].o.load}`
                                      : (T.fete && !T.fete.over && !a.p.hit && T.at === 'town' && /dance|xmas/.test(T.fete.k)
                                          ? T.fete.k === 'dance'
                                            ? 'dance with '
                                            : 'pull a cracker with '
                                          : 'talk to ') + whom(a)
                                    : a.k === 'bunch'
                                      ? a.kind === 2 && S.dogCount() < 2
                                        ? DOES.dog
                                        : DOES.bunch[a.kind]
                                      : a.k === 'gate'
                                        ? S.gate.want
                                          ? DOES.shut
                                          : DOES.open
                                        : a.k === 'place'
                                          ? 'pull over'
                                          : a.k === 'lift'
                                            ? T.road.stop.act || 'give ' + name(T.road.stop.id) + ' a lift'
                                            : T.tour && T.tour.left.includes(a.k)
                                              ? 'pull off the sheet'
                                              : DOES[a.k],
    does = (a) => {
      let s;
      try {
        s = doing(a);
      } catch {
        /* somebody's just walked off */
      }
      return typeof s === 'string' ? s : a.do || 'have a look';
    };

  Object.assign(game, { cash, step, name, low, errand, quiet, count, isWool, JOB, ICON, PART, DOES, does });
};
