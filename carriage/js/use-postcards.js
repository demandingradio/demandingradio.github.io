// Carriage: writing a postcard at a desk, and reading the last one. They're kept under carriage_postcards.
// use.js calls makePostcards(kit) once (what's in kit is listed there); it gives back postcard(), which opens the paper.
import { esc } from './use-ui.js';

export function makePostcards(kit) {
  const { ui, fx, say } = kit;
  const postcards = (() => { try { return JSON.parse(localStorage.getItem('carriage_postcards')) || []; } catch (e) { return []; } })();
  function postcard() {
    const n = postcards.length;
    const html = `<h2>Carriage</h2><div class="sub">a postcard from the train · the morning post goes from the next big station</div>
      <textarea placeholder="Dear …" spellcheck="false"></textarea>
      <div class="btns"><span class="btn" data-act="ok">Post it</span><span class="btn" data-act="close">Put it away</span>${n ? '<span class="btn" data-act="last">Read the last one</span>' : ''}</div>
      <div class="note">${n ? `You've written ${n} on this journey.` : 'The pen is a good one.'}</div><div class="keys">type · Ctrl+Enter to post · Tab to put it away</div>`;
    ui.show({ html, text: true, onAct: (a) => {
      if (a === 'close') ui.close();
      else if (a === 'last') {
        const p = postcards[postcards.length - 1]; ui.close();
        setTimeout(() => ui.show({ html: `<h2>Your last postcard</h2><div class="sub">${esc(new Date(p.at).toDateString())}</div><div style="white-space:pre-wrap;font-style:italic;font-size:17px;line-height:1.5">${esc(p.text)}</div><div class="btns"><span class="btn" data-act="close">Put it down</span></div>`,
          onAct: () => ui.close() }),
          10);
      }
      else if (a === 'ok') { const t = ui.panel.querySelector('textarea').value.trim(); if (!t) { say('It\'s blank.', 'write something first'); return; }
        postcards.push({ text: t, at: Date.now() }); try { localStorage.setItem('carriage_postcards', JSON.stringify(postcards)); } catch (e) { /* full */ }
        ui.close(); fx.play('pen'); say('Posted.', 'You leave it on the desk for the morning post.'); }
    } });
  }
  return postcard;
}
