// Outback: the settings page.
P.parts.game.menuSettings = (game) => {
  const { G, HOME, keep, menu, S, store, TOOLS, TRAIN, ui } = game;

  const full = () => {
      if (document.fullscreenElement) document.exitFullscreen();
      else document.documentElement.requestFullscreen().catch(() => {});
    },
    HINTS = { learn: 'till I know it', on: 'always', off: 'never' },
    ASK = { ask: 'ask me', drive: 'always drive', skip: 'always skip it' };

  const settings = (back) =>
    menu(
      [{ s: 'Settings', c: ui.RED }],
      [
        {
          s: () => `Music: ${G.mute ? 'off' : G.mv + ' of 5'}`,
          lr: (d) => {
            if (G.mute) G.mute = 0;
            else G.mv = d === 0 ? (G.mv + 1) % 6 : Math.max(0, Math.min(5, G.mv + d));
            game.loud();
          },
        },
        {
          s: () => `Sound: ${G.mute === 2 ? 'off' : 'on'}`,
          lr: () => {
            G.mute = G.mute === 2 ? 0 : 2;
            game.loud();
          },
        },
        {
          s: () => `The drive to town: ${ASK[G.ask]}`,
          lr: (d) => {
            const L = Object.keys(ASK);
            G.ask = L[(L.indexOf(G.ask) + (d || 1) + 3) % 3];
            store(P.STORE.drive, G.ask);
          },
        },
        {
          s: () => `Tell me what to do next: ${HINTS[G.hints]}`,
          lr: (d) => {
            const L = Object.keys(HINTS);
            G.hints = L[(L.indexOf(G.hints) + (d || 1) + 3) % 3];
            store(P.STORE.hints, G.hints);
          },
        },
        ...(TRAIN ? [] : [{ s: () => `Full screen: ${document.fullscreenElement ? 'on' : 'off'}`, lr: full }]),
        ...(G.mode === 'play'
          ? [
              ...(TOOLS ? [{ s: 'The test page: seasons, weather, bridge', f: () => game.trying(() => settings(back)) }] : []),
              {
                s: 'Leave it here, and go to the title',
                f: () =>
                  menu(
                    [{ s: 'Go to the title?', c: ui.RED }, { s: S.sold ? 'Today’s been kept.' : 'This morning’s been kept. You’d start today again.' }],
                    [
                      {
                        s: 'Stay',
                        f: () => {
                          G.menu = null;
                        },
                      },
                      {
                        s: 'Go',
                        f: () => {
                          if (S.sold) keep();
                          const to = TRAIN ? '?train' : HOME;
                          if (location.search === to) location.reload();
                          else location.search = to;
                        },
                      },
                    ],
                  ),
              },
            ]
          : []),
        {
          s: 'Done',
          f:
            back ||
            (() => {
              G.menu = null;
            }),
        },
      ],
      back,
    );

  Object.assign(game, { full, settings });
};
