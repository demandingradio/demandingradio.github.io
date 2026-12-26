// Carriage: the words on the screen while you're at the telescope: what you're looking at, the numbers, the help line, and what's said to you.
// makePanel is called once, by scope.js, with:
//   V, Y      the view, and you at the telescope (scope.js says what's in them; only read here); C: the clock (scope-clock.js)
//   sky       scope-sky.js; dials: scope-dials.js; what: scope-name.js; book: sky-book.js
// It gives back:
//   el        the pieces of the page, { what, read, help, say, dials, flash }, or null until build() has made them
//   help()    write the help line again; say(html, s): say something, for s seconds; anew(): write what you're looking at again, even if it's the same
//   step(dt)  each frame you're at it: the words are looked at again four times a second
import { msOf, raDec } from './heavens.js';
import { dms, hms } from './sky-book.js';

const css = `
.scT{position:fixed;z-index:12;pointer-events:none;color:#e9ddc4;text-shadow:0 1px 4px #000,0 0 10px #000;font:13px Georgia,serif;opacity:0;transition:opacity .35s}.scT.on{opacity:1}
#scWhat{left:34px;bottom:58px;max-width:min(430px,46vw);line-height:1.45}#scWhat b{display:block;font:600 21px Georgia,serif;color:#ffe9bd;letter-spacing:.3px}#scWhat i{color:#cdbf9f}#scWhat p{margin:5px 0 0;font-size:14px}
#scRead{right:34px;bottom:58px;text-align:right;line-height:1.55;color:#cdbf9f;font-variant-numeric:tabular-nums}#scRead b{color:#ffe9bd;font:600 15.5px "Times New Roman",Times,serif}
#scHelp{left:0;right:0;bottom:20px;text-align:center}#scHelp.on{opacity:.9}#scHelp b{color:#ffd98e;font-weight:600}
#scSay{left:0;right:0;top:15%;text-align:center;font-size:17px;color:#ffe9bd}
#scDials{left:50%;top:62%;transform:translateX(-50%);padding:18px 30px 14px;background:linear-gradient(#1d1a17,#0f0d0c);border:1px solid #7a5a24;border-radius:6px;box-shadow:0 0 0 4px #14100c,0 0 0 5px #a87c36,0 16px 50px rgba(0,0,0,.8);white-space:nowrap;line-height:1.75;z-index:13;text-shadow:none}#scDials label{display:inline-block;width:62px;color:#a8977a;font-style:italic;font-size:15px}
#scDials span{display:inline-block;min-width:46px;text-align:center;font:600 32px/1.3 "Times New Roman",Times,serif;color:#ffe9bd;background:#080706;border-radius:3px;box-shadow:inset 0 2px 7px #000}#scDials span.at{background:#5a2416;box-shadow:inset 0 0 0 1.5px #ff9a6a}#scDials i{display:inline-block;width:25px;padding-left:4px;color:#a8977a;font-size:16px;font-style:normal}#scDials u{display:inline-block;width:24px;margin-left:-24px;text-decoration:none;font-size:27px;color:#ffe9bd}#scDials small{display:block;margin-left:62px;color:#8f8265;font-size:12px}
#scFlash{position:fixed;inset:0;z-index:12;background:#fff;opacity:0;pointer-events:none}`;

export function makePanel({ V, Y, C, sky, dials, what, book }) {
  const { blocked, dateOf, when } = C;
  let el = null, saidAt = '', sayT = 0, msgT = 0;                    // el: see above; saidAt: what's written there now; and how long till the words change
  function build() {
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); el = {};
    for (const id of ['What', 'Read', 'Help', 'Say', 'Dials']) {
      const e = document.createElement('div'); e.id = 'sc' + id; e.className = 'scT'; document.body.appendChild(e); el[id.toLowerCase()] = e;
    }
    el.flash = document.createElement('div'); el.flash.id = 'scFlash'; document.body.appendChild(el.flash);
  }
  const say = (h, s = 4) => { el.say.innerHTML = h; el.say.classList.add('on'); msgT = s; };
  function help() {
    if (!el) return; const alt = V.lock && V.lock.ir, bad = blocked();
    el.help.innerHTML = dials.on
      ? '<b>type</b> the numbers, or roll the <b>wheel</b> &nbsp; <b>\u2212</b> <b>+</b> south or north &nbsp; <b>A</b> <b>D</b> next number &nbsp; <b>Enter</b> or <b>click</b> turn the telescope &nbsp; <b>Tab</b> never mind'
      : `<b>mouse</b> aim &nbsp; <b>wheel</b> closer &nbsp; <b>Tab</b> set the dials &nbsp; <b>Space</b> ${V.cam ? 'by eye' : 'camera'} &nbsp; ${V.cam
        ? '<b>click</b> keep a photograph &nbsp; ' : ''}${alt ? `<b>I</b> ${sky.ir ? 'in visible light' : 'in infrared'} &nbsp; ` : ''}${V.lock && !V.lock.v
        ? '<b>,</b> <b>.</b> run the clock &nbsp; ' : ''}${bad || Y.waiting
        ? `<b>N</b> ${Y.waiting && Y.waiting.hour ? 'on to the morning' : 'on to a clear night'} &nbsp; ` : ''}<b>E</b> step back`;
  }
  function words() {
    const at = raDec(V.c), w = what(),
      h = (w.name ? `<b>${w.name}</b>` : '') + `<i>${w.what}${w.far ? '<br>' + w.far : ''}</i>` + (w.line && !V.go ? `<p>${w.line}</p>` : ''),
      live = Y.look > 0.5 && !Y.leaving;
    if (h !== saidAt) { el.what.innerHTML = h; saidAt = h; }
    el.what.classList.toggle('on', live && !dials.on && !V.go);
    const d = when(), f = V.fov,
      wide = f >= 1 ? `${f.toFixed(1)}\u00b0` : f >= 1 / 60 ? `${(f * 60).toFixed(1)}\u2032` : `${(f * 3600).toFixed(1)}\u2033`,
      turned = V.nights || Math.abs(V.run) > 0.01;
    const alone = sky.tiles.down ? '<br>no line to the sky archive: stars only' : '';
    el.read.innerHTML = `<b>${Math.round(52 / f).toLocaleString('en')}\u00d7</b> &nbsp; ${wide} wide<br>across <b>${hms(at[0])}</b><br>up <b>${dms(at[1])}</b><br>${turned
      ? '<b>' : ''}${dateOf(d)}, ${new Date(msOf(d)).toISOString().slice(11, 16)}${turned ? '</b>' : ''}${V.cam
      ? `<br>camera${sky.ir ? ', infrared' : ''}: ${V.expo < 0.93 ? 'collecting light' : 'ready'}` : ''}${alone}`;
    el.read.classList.toggle('on', live); book.slipBy(live, V.go ? null : at); el.help.classList.toggle('on', live);
    const b = blocked();
    if (b !== words.b) { words.b = b; help(); }
    if (live && Y.wet && msgT < 0) say('The dome stays shut in the wet. <b style="color:#ffd98e">N</b> to run on to a clear night.', 3);
  }
  function step(dt) {
    if ((msgT -= dt) < 0) el.say.classList.remove('on'); if ((sayT -= dt) < 0) { sayT = 0.25; words(); }
  }
  return { get el() { return el; }, build, help, say, anew() { saidAt = ''; }, step };
}
