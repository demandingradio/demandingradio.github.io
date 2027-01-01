// Outback: the small things that come up over the game: a card to read, a note, somebody’s voice, a menu, the wipe between places.
P.parts.game.overlays = (game) => {
  const { G, NOTES, S, snd } = game;

  // ---------- the small overlays: a card to read, a list to pick from, somebody talking while you get on with it ----------
  const card = (b, then) => {
      G.card = { b, t: 0, wait: 1, then };
    },
    note = (id, t = 4) => {
      const s = NOTES[id];
      G.note = {
        s:
          id === 'vern'
            ? s[((S.seen.waves = (S.seen.waves || 0) + 1), (S.seen.waves - 1) % s.length)]
            : Array.isArray(s)
              ? s[(Math.random() * s.length) | 0]
              : s,
        t,
        id,
      };
    },
    once = {},
    tell = (id, t = 7) => {
      if (!once[id] && !G.next) {
        once[id] = 1;
        G.next = { id, t };
      }
    };

  const voice = (id, s, d) => {
      G.voice = { id, s, t: 0, d: d || 1.9 + s.length * 0.052 };
      snd.blip(P.FOLK.findIndex((p) => p.id === id || (/kit|posy/.test(id) && p.id === 'kids')));
    },
    menu = (b, items, back) => {
      G.menu = { b, items, i: 0, back, t: 0 };
    },
    goTo = (f) => {
      G.wipe = {
        t: 0,
        f: () => {
          G.note = G.voice = null;
          G.floats.length = 0;
          f();
        },
      };
    };

  Object.assign(game, { card, note, once, tell, voice, menu, goTo });
};
