// The line-up on a phone: the Moment leaf. What they believe is going on, which decides what they'll say when you talk to them.
import { clock, place, YOU } from './lines.js';
import { WHO } from '/carriage/js/cast-day.js';
export const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), cap = (s) => s[0].toUpperCase() + s.slice(1), plain = (s) => String(s).replace(/^k_/, '').replace(/_/g, ' ');
const open = { flags: false, with: false }, name = (id) => (id === 'june' ? 'June' : WHO[id].name), IDS = ['june', ...Object.keys(WHO)];

export function drawMoment(el, app) {
  const { people, moment, cur: c } = app, a = c.asks, m = c.mem, rows = [], $ = (id) => document.getElementById(id), again = () => drawMoment(el, app); for (const r of c.rows) if (!rows.some((q) => q[2] === r[2] && q[3] === r[3])) rows.push(r);
  const slide = (id, label, min, max, step, v, say) => `<div class="field"><label for="${id}"><span>${label}</span><output>${say(v)}</output></label><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${v}"></div>`;
  const pick = (id, label, options) => `<div class="field"><label for="${id}">${label}</label><select id="${id}">${options}</select></div>`, tick = (attr, on, label) => `<label class="tick"><input type="checkbox" ${attr} ${on ? 'checked' : ''}><span>${esc(label)}</span></label>`;
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], day = (v) => `${v}, a ${days[(v - 1) % 7]}`, top = el.parentNode.scrollTop;
  el.innerHTML = `<p class="dim">What ${esc(c.name)} believes is going on. It decides what they'll say when you talk to them.</p>
    <h2>${esc(c.name)}</h2>${pick('mStage', 'How far their story has got', [...new Set([...a.stages, m.stage])].sort((x, y) => x - y).map((s) => `<option value="${s}" ${s === m.stage ? 'selected' : ''}>${s ? 'Step ' + s : 'Not begun'}</option>`).join(''))}
    ${pick('mOut', 'How it ended', `<option value="">It hasn't yet</option>${a.outcomes.map((o) => `<option value="${esc(o)}" ${o === m.outcome ? 'selected' : ''}>${esc(cap(plain(o)))}</option>`).join('')}`)}
    ${slide('mClose', 'Closeness to you, out of 100', 0, 100, 1, Math.round(m.close), (v) => v)}
    <h2>The train</h2>${slide('mHour', 'Time', 0, 23.75, 0.25, Math.min(23.75, Math.round(moment.hour * 4) / 4), clock)}${slide('mDay', 'Day of the journey', 1, 28, 1, moment.day, day)}
    ${pick('mAct', 'Where they are, doing what', `<option value="">Wherever their day has them${c.fixed ? '' : ` (${esc(place(c.place))}, ${esc(plain(c.act))})`}</option>${rows.map((r, i) => `<option value="${i}" ${c.fixed && c.place === r[2] && c.act === r[3] ? 'selected' : ''}>${esc(cap(place(r[2])))}: ${esc(plain(r[3]))}</option>`).join('')}`)}
    ${pick('mWx', 'Weather', ['clear', 'fair', 'cloudy', 'overcast', 'drizzle', 'rain', 'fog', 'snow'].map((w) => `<option value="${w}" ${w === moment.weather ? 'selected' : ''}>${cap(w)}</option>`).join(''))}
    ${tick('id="mTunnel"', moment.tunnel, 'In a tunnel')}
    <h2>You</h2>${a.you.filter((y) => !['standing', 'with_june'].includes(y)).map((y) => tick(`data-you="${esc(y)}"`, moment.you.has(y), cap(YOU[y] || plain(y)))).join('')}${a.you.includes('with_june') ? tick('id="mJune"', moment.juneWithYou && c.company.has('june'), 'June is with you') : ''}
    <h2>The finer points</h2><details data-open="flags" ${open.flags ? 'open' : ''}><summary>What's happened between you</summary>${a.flags.map((f) => tick(`data-flag="${esc(f)}"`, people.flagOn(f), plain(f))).join('')}</details>
    <details data-open="with" ${open.with ? 'open' : ''}><summary>Who else is there (<span id="mCount">${c.company.size}</span>)</summary>${IDS.filter((id) => id !== c.id).map((id) => tick(`data-with="${id}"`, c.company.has(id), name(id))).join('')}</details>
    <h2>Start again</h2><button id="forget">${esc(c.name)} forgets you</button><p class="dim" style="margin-top:10px">Nothing here touches your real journey on the train.</p>`;
  el.parentNode.scrollTop = top;
  const sl = (id, f) => { const i = $(id); i.oninput = () => { i.previousElementSibling.lastElementChild.textContent = f(+i.value); app.keep(); }; };
  sl('mHour', (v) => { moment.hour = v; people.syncAll(); return clock(v); }); $('mHour').onchange = again; sl('mDay', (v) => { moment.day = v; people.syncAll(); return day(v); }); $('mDay').onchange = again; sl('mClose', (v) => { c.mem.close = v; c.save(); return v; });
  $('mWx').onchange = (e) => { moment.weather = e.target.value; people.syncAll(); app.keep(); again(); }; $('mTunnel').onchange = (e) => { moment.tunnel = e.target.checked; app.keep(); };
  $('mAct').onchange = (e) => { const r = rows[e.target.value]; c.fixed = !!r && e.target.value !== ''; if (c.fixed) c.setMoment(r[2], r[3]); else people.sync(c); app.keep(); again(); };
  $('mStage').onchange = (e) => { c.mem.stage = +e.target.value; c.mem.stageDay = 0; c.save(); }; $('mOut').onchange = (e) => { c.mem.outcome = e.target.value || undefined; c.mem.outDay = Math.max(0, moment.day - 1); c.save(); };
  for (const d of el.querySelectorAll('[data-open]')) d.ontoggle = () => { open[d.dataset.open] = d.open; };
  for (const i of el.querySelectorAll('[data-flag]')) i.onchange = () => { const f = i.dataset.flag, st = people.store; if (i.checked) (c.id !== 'june' && f.startsWith('k_') ? st.k : c.mem.flags)[f] = true; else { delete st.k[f]; for (const o of people.all) delete o.mem.flags[f]; } for (const o of people.all) o.save(); };
  for (const i of el.querySelectorAll('[data-with]')) i.onchange = () => { c.company[i.checked ? 'add' : 'delete'](i.dataset.with); $('mCount').textContent = c.company.size; app.keep(); }; for (const i of el.querySelectorAll('[data-you]')) i.onchange = () => { moment.you[i.checked ? 'add' : 'delete'](i.dataset.you); app.keep(); };
  if ($('mJune')) $('mJune').onchange = (e) => { moment.juneWithYou = e.target.checked; c.company[e.target.checked ? 'add' : 'delete']('june'); app.keep(); again(); };
  $('forget').onclick = () => { if (!confirm(`Everything between you and ${c.name} goes back to the beginning, on this page only. Go ahead?`)) return; c.forget(); app.toast(`${c.name} has never met you.`); again(); };
}
