// Outback: the numbers and names worth having in one place. (What animals, tools and jobs cost and earn is in js/data.)
globalThis.P = globalThis.P || {};
// shown on the title
P.VERSION = '0.11.0';
// what the game keeps in the browser, and under what name. Changing farm loses everybody's farm. Never the names Perseverance uses (perseverance-…): on the website they'd share one drawer
P.STORE = {
  farm: 'outback-farm', // the whole save
  sound: 'outback-loud', // mute, and how loud the music is
  hints: 'outback-hints', // the job at the top and the arrow: till you know it, always, or never
  drive: 'outback-drive', // drive it, skip it, or ask each time
  train: 'outback-lv', // how loud, when it's played inside Carriage (sessionStorage)
  notes: 'outback-notes', // what you’ve written with N (a drawer of its own: js/notes/keeping.js)
};
// how fast you go: [walking, running], in dots a second
P.PACE = { station: [98, 154], town: [104, 160], longwater: [112, 180], house: [66, 100], room: [74, 112], shed: [86, 130] };
// how quickly you get up to that, and how quickly you pull up: more is sharper
P.WEIGHT = { go: 7, stop: 11 };
// how long a tree takes to come down, in seconds. The recordings are cut to these: test/make/recordings.mjs
P.FALL = { gum: 1.6, mulga: 1.2 };
// a whole day goes by in this many seconds, if you leave it to
P.DAY = { hours: 17.8, seconds: 900 };
// how loud the music is, against everything else
P.MUSIC_VOL = 0.62;
