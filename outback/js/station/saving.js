// Outback: putting the whole farm into a plain list for keeping, and getting it back.
P.parts.station.saving = (station) => {
  const { clock, reclear, S, start } = station;

  const save = () => ({
      v: 4,
      tally: { ...S.tally, tagv: S.tally.tagv + S.owed() },
      cutAt: S.cutAt,
      bag: S.bag,
      h: clock.h,
      hand: S.hand,
      gear: S.gear,
      fuel: S.fuel,
      load: S.load,
      lifts: S.lifts,
      caps: S.caps,
      holes: S.holes,
      stones: S.stones.map(({ x, y, k, v }) => ({ x, y, k, v })),
      washed: S.washed,
      pine: S.pine || 0,
      ...(S.bridge ? { bridge: 1 } : {}),
      fund: S.fund,
      works: S.works,
      seen: S.seen,
      land: S.land,
      tour: S.tour,
      tip: S.tip,
      sold: S.sold,
      bought: S.bought,
      odd: S.chore && S.chore.spots.every((q) => q.done) ? 1 : 0,
      met: S.visit && S.visit.done ? 1 : 0,
      tags: S.tags,
      days: S.days,
      creek: S.creek,
      cleared: S.cleared(),
      wet: S.wet,
      rained: S.rained,
      read: S.read,
      mailDay: S.mailDay,
      fix: S.fix,
      chats: S.chats,
      been: S.been,
      chores: S.chores,
      walked: S.walked,
      ended: S.ended,
      step: S.step,
      turn: S.turn,
      money: S.money + S.owed(), // roos still to come in are as good as sold
      earned: S.earned + S.owed(),
      from: S.from,
      day: clock.day,
      book: S.book,
      dogSeen: S.dogSeen,
      done: S.done,
    }),
    load = (o) => {
      Object.assign(S, { step: o.step, turn: o.turn, money: o.money, earned: o.earned, from: o.from, book: o.book, dogSeen: o.dogSeen, done: o.done });
      for (const k of [
        'days',
        'wet',
        'rained',
        'read',
        'mailDay',
        'fix',
        'chats',
        'been',
        'chores',
        'walked',
        'ended',
        'load',
        'lifts',
        'caps',
        'seen',
        'land',
        'tour',
        'tip',
      ])
        if (o[k] !== undefined) S[k] = o[k];
      if (S.book[0] > P.ROOS[0].hi) S.book[0] = P.ROOS[0].hi; // the Old Man isn’t in the book any more
      S.holes = o.holes || [];
      S.stones = o.stones || [];
      S.washed = o.washed ?? -1;
      S.pine = o.pine || 0;
      S.bridge = o.bridge || 0;
      S.fund = o.fund || 0;
      S.works = o.works || 0;
      S.cutAt = o.cutAt || {};
      S.bag = o.bag || {};
      S.gear = o.gear || {};
      S.fuel = o.fuel ?? 1;
      S.creek = o.creek || 0;
      reclear(o.cleared);
      clock.day = S.days;
      start();
      if (o.sold) {
        station.done(o);
        if (o.tally) S.tally = o.tally;
      }
    };

  Object.assign(station, { save, load });
};
