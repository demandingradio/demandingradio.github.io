// D&D for one — controller + screens.
import { RACES, CLASSES, SPELLS, SKILLS, ABILS, ABIL_NAMES, TONES, TERRAINS, CONSUMABLES, XP_FOR_LEVEL, MAX_LEVEL, mod, fmtMod } from './rules.js';
import { pick, makeTray, successChance } from './dice.js';
import { makeCharacter, companionClass, randomClass, uid, skillBonus, saveBonus, weaponStats, spellAttack, spellDC } from './chargen.js';
import { makeWorld, MAP_W, MAP_H } from './world.js';
import { applyChanges, resolveOption, checkPreview, useConsumable, giveItem, currentRegion, currentLocation, timeLabel, findChar, availableSlotLevel } from './game.js';
import * as store from './store.js';

const MOCK = new URLSearchParams(location.search).has('mock');
let api = null; // loaded lazily so the big SDK file isn't needed in mock mode
async function getApi() {
  if (api) return api;
  if (MOCK) {
    const m = await import('./mock.js');
    api = { turn: m.mockTurn, create: m.mockCreate, day: m.mockDay, compress: m.mockCompress, recap: m.mockRecap, testKey: async () => true };
  } else {
    const d = await import('./dm.js');
    api = { turn: d.dmTurn, create: d.dmCreate, day: d.clerkDaySummary, compress: d.clerkCompress, recap: d.clerkRecap, testKey: d.testKey };
  }
  return api;
}

let S = store.loadSettings();
let camp = store.loadCampaign(store.currentId());
let busy = false;
let bookkeeping = Promise.resolve();
let selOpt = -1;
let writing = false;
let liveNarration = null;
const ui = { bagTab: 0, partyTab: 0, mapRegion: null, worldSel: null, mapSel: null };

const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = (n) => (n < 0.01 && n > 0 ? '<$0.01' : '$' + n.toFixed(2));
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('show'), 2600); }
function save() { if (camp && !store.saveCampaign(camp)) toast('Could not save — storage full? Export a backup.'); }
function prose(text) {
  return String(text || '').split(/\n{2,}|\n/).filter((p) => p.trim()).map((p) => `<p>${esc(p).replace(/\*([^*]+)\*/g, '<em>$1</em>')}</p>`).join('');
}

// =============== NAVIGATION ===============
const CELLS = { quests: [1, 0], bag: [0, 1], story: [1, 1], party: [2, 1], map: [3, 1], journal: [1, 2], world: [3, 2] };
const ROW1 = ['bag', 'story', 'party', 'map'];
const LABELS = { quests: ['📜', 'Quests'], bag: ['🎒', 'Bag'], story: ['📖', 'Story'], party: ['🧝', 'Party'], map: ['🗺️', 'Map'], journal: ['🗓️', 'Journal'], world: ['🌍', 'World'] };
let cur = 'story';
let pushed = false;

function go(name, fromPop = false) {
  if (!CELLS[name]) return;
  const prev = cur;
  cur = name;
  const [c, r] = CELLS[name];
  $('#grid').style.transform = `translate(${-c * 25}%, ${-r * 33.3334}%)`;
  renderNavBtn();
  if (!fromPop) {
    if (name !== 'story' && !pushed) { history.pushState({ dnd: name }, ''); pushed = true; }
    else if (name === 'story' && pushed) { pushed = false; history.back(); }
  } else pushed = false;
  if (name !== prev) renderCell(name);
  $('#navsheet').hidden = true;
}
window.addEventListener('popstate', () => { if (cur !== 'story') go('story', true); });

function renderNavBtn() {
  const btn = $('#navbtn');
  let html = '';
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
    const name = Object.keys(CELLS).find((k) => CELLS[k][0] === c && CELLS[k][1] === r);
    html += `<i class="${name ? (name === cur ? 'cur' : 'on') : ''}"></i>`;
  }
  btn.innerHTML = html;
}
function openNav() {
  let html = '<div class="navgrid">';
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
    const name = Object.keys(CELLS).find((k) => CELLS[k][0] === c && CELLS[k][1] === r);
    html += name ? `<button data-go="${name}" class="${name === cur ? 'cur' : ''}"><b>${LABELS[name][0]}</b>${LABELS[name][1]}</button>` : '<button class="blank" tabindex="-1"></button>';
  }
  html += '</div><div class="navfoot"><button data-act="settings">⚙️ Settings</button><button data-act="closenav">Close</button></div><div class="navhint">Tip: swipe left and right between Bag, Story, Party and Map.</div>';
  $('#navsheet').innerHTML = html;
  $('#navsheet').hidden = false;
}

// Horizontal swipes on the middle row. Ignore edge-starts (Android back gesture) and inputs.
function setupSwipe() {
  const grid = $('#grid');
  let sx = 0, sy = 0, st = 0, mode = null;
  grid.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) { mode = 'no'; return; }
    const t = e.touches[0];
    sx = t.clientX; sy = t.clientY; st = Date.now();
    mode = (CELLS[cur][1] !== 1 || sx < 24 || sx > innerWidth - 24 || e.target.closest('input,textarea,select,[data-noswipe]')) ? 'no' : null;
  }, { passive: true });
  grid.addEventListener('touchmove', (e) => {
    if (mode === 'no') return;
    const t = e.touches[0];
    const dx = t.clientX - sx, dy = t.clientY - sy;
    if (!mode) {
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
      mode = Math.abs(dx) > Math.abs(dy) * 1.3 ? 'h' : 'no';
      if (mode === 'h') grid.classList.add('dragging');
    }
    if (mode === 'h') {
      const i = ROW1.indexOf(cur);
      let off = dx;
      if ((i === 0 && dx > 0) || (i === ROW1.length - 1 && dx < 0)) off = dx / 4;
      const [c, r] = CELLS[cur];
      grid.style.transform = `translate(calc(${-c * 25}% + ${off}px), ${-r * 33.3334}%)`;
    }
  }, { passive: true });
  grid.addEventListener('touchend', (e) => {
    if (mode !== 'h') { mode = null; return; }
    grid.classList.remove('dragging');
    const dx = (e.changedTouches[0] || {}).clientX - sx;
    const v = Math.abs(dx) / Math.max(1, Date.now() - st);
    const i = ROW1.indexOf(cur);
    let n = i;
    if ((Math.abs(dx) > innerWidth * 0.22 || v > 0.45) && Math.abs(dx) > 30) n = dx < 0 ? Math.min(ROW1.length - 1, i + 1) : Math.max(0, i - 1);
    mode = null;
    if (n !== i) go(ROW1[n]); else go(cur, true);
  });
}

// =============== SCREENS ===============
function renderAll() { for (const k of Object.keys(CELLS)) renderCell(k); }
function renderCell(name) {
  if (!camp) return;
  const fn = { quests: renderQuests, bag: renderBag, story: renderStory, party: renderParty, map: renderMap, journal: renderJournal, world: renderWorld }[name];
  fn && fn($(`[data-cell="${name}"]`));
}

function head(title, sub, left = '') {
  return `<div class="head">${left}<h1>${esc(title)}${sub ? `<small>${esc(sub)}</small>` : ''}</h1></div>`;
}

// ---------- Story ----------
function renderStory(el) {
  const loc = currentLocation(camp), reg = currentRegion(camp);
  const sub = `Day ${camp.day} · ${timeLabel(camp.hour)}${loc ? ' · ' + loc.name : reg ? ' · ' + reg.name : ''}`;
  el.innerHTML = head(camp.scene || camp.title, sub, `<button class="hbtn" data-go="quests" aria-label="Quests">📜</button>`)
    + `<div class="partybar" data-noswipe>${camp.party.map((c, i) => `<button class="pchip" data-act="partyof" data-i="${i}"><div class="n"><span>${esc(c.name.split(' ')[0])}</span><em>${c.hp}/${c.maxHp}</em></div><div class="bar ${c.hp <= 0 ? 'down' : ''}"><i style="width:${Math.max(0, (c.hp / c.maxHp) * 100)}%"></i></div></button>`).join('')}</div>`
    + `<div class="feed" id="feed"></div><div id="combat"></div><div class="choices" id="choices"></div>`;
  renderFeed(); renderCombat(); renderChoices();
  scrollFeed();
}
function scrollFeed() { requestAnimationFrame(() => { const f = $('#feed'); if (f) f.scrollTop = f.scrollHeight; }); }

function rollChip(r) {
  if (r.result === 'damage' || r.raw == null) return `<span class="roll"><b>${esc(r.what)}: ${r.total}</b>${r.vs ? ' · ' + esc(r.vs) : ''}</span>`;
  const luckTxt = r.luck && S.showLuck ? ` <span class="lk">✨+${r.luck}</span>` : '';
  const raw = S.showLuck ? r.raw : r.raw + (r.luck || 0);
  const modTxt = r.mod ? ` ${fmtMod(r.mod)}` : '';
  return `<span class="roll ${esc(r.result)}">🎲 ${esc(r.who ? r.who.split(' ')[0] + ' · ' : '')}${esc(r.what)}: ${raw}${modTxt}${S.showLuck ? luckTxt : ''} = <b>${r.total}</b>${r.vs ? ' vs ' + esc(r.vs) : ''}${r.flag ? ' ⚠️' : ''}</span>`;
}
const chipsHtml = (chips) => (chips && chips.length ? `<div class="chips">${chips.map((c) => `<span class="chip ${c.tone || ''}">${esc(c.text)}</span>`).join('')}</div>` : '');
const rollsHtml = (rolls) => (rolls && rolls.length ? `<div class="rolls">${rolls.map(rollChip).join('')}</div>` : '');

function entryHtml(e) {
  if (e.type === 'you') return `<div class="entry"><div class="you">${esc(e.text)}</div>${rollsHtml(e.rolls)}${chipsHtml(e.chips)}</div>`;
  if (e.type === 'dm') return `<div class="entry"><div class="dmtext">${prose(e.text)}</div>${rollsHtml(e.rolls)}${chipsHtml(e.chips)}</div>`;
  if (e.type === 'day') return `<div class="daysep">${esc(e.text)}</div>`;
  if (e.type === 'recap') return `<div class="card recap"><h3>Previously…</h3>${e.lines.map((l) => `<p>${esc(l)}</p>`).join('')}</div>`;
  if (e.type === 'levelup') return `<div class="card recap"><h3>🎉 ${esc(e.text)}</h3><p class="note">${esc(e.detail || '')}</p></div>`;
  return `<div class="sys">${esc(e.text)}${chipsHtml(e.chips)}</div>`;
}
function renderFeed() {
  const f = $('#feed'); if (!f) return;
  let html = camp.feed.map(entryHtml).join('');
  if (liveNarration != null) html += `<div class="entry"><div class="dmtext cursor" id="live">${prose(liveNarration)}</div></div>`;
  if (camp.pending && camp.pending.error && !busy) {
    html += `<div class="card err"><h3>The DM couldn't answer</h3><div class="note">${esc(camp.pending.error)}</div><div class="row"><button class="btn pri" data-act="retry">Try again</button><button class="btn" data-act="cancelpending">Choose something else</button></div></div>`;
  }
  f.innerHTML = html;
  f.scrollTop = f.scrollHeight;
}
function updateLive(text) {
  liveNarration = text;
  const l = $('#live');
  if (l) { l.innerHTML = prose(text); const f = $('#feed'); if (f.scrollHeight - f.scrollTop - f.clientHeight < 160) f.scrollTop = f.scrollHeight; }
  else renderFeed();
}

function renderCombat() {
  const el = $('#combat'); if (!el) return;
  const foes = camp.combat ? camp.combat.enemies : [];
  el.innerHTML = foes.length ? `<div class="combat" data-noswipe>${foes.map((e) => `<div class="foe"><div class="n"><span>${esc(e.name)}</span><em>AC ${e.ac}</em></div><div class="bar"><i style="width:${Math.max(0, Math.min(100, (e.hp / Math.max(1, e.max_hp)) * 100))}%"></i></div><small>${e.hp}/${e.max_hp} HP${e.note ? ' · ' + esc(e.note) : ''}</small></div>`).join('')}</div>` : '';
}

function optionMeta(o) {
  const p = checkPreview(camp, o.check);
  if (!p) return { text: 'No roll needed', pc: '' };
  if (p.blocked) return { text: p.label, pc: p.blocked, blocked: true };
  if (p.bonus == null || !p.dc) return { text: p.label, pc: '' };
  const pct = Math.round(successChance(p.bonus, p.dc, p.adv) * 100);
  return { text: `${p.label} · ${fmtMod(p.bonus)}${p.adv !== 'normal' ? ' · ' + p.adv : ''}`, pc: `${pct}%` };
}
function renderChoices() {
  const el = $('#choices'); if (!el) return;
  if (busy) { el.innerHTML = `<div class="thinking"><span class="dots"><i></i><i></i><i></i></span> The DM is writing…</div>`; return; }
  if (camp.pending && camp.pending.error) { el.innerHTML = `<div class="note" style="padding:8px 4px">Waiting on the DM — use Try again above.</div>`; return; }
  const opts = camp.options || [];
  let html = opts.map((o, i) => {
    const m = optionMeta(o);
    return `<div class="opt ${i === selOpt ? 'sel' : ''} ${m.blocked ? 'blocked' : ''}" data-act="opt" data-i="${i}" role="button"><div class="l">${esc(o.label)}</div><div class="m"><span>${esc(m.text)}</span><span class="pc">${esc(m.pc)}</span></div><button class="go" data-act="doopt" data-i="${i}">Do it ›</button></div>`;
  }).join('');
  html += writing
    ? `<div class="own"><textarea id="owntext" rows="2" placeholder="What do you do?" maxlength="400"></textarea><button class="send" data-act="sendown">Send</button></div>`
    : `<button class="ownbtn" data-act="write">✍️ Something else…</button>`;
  el.innerHTML = html;
  if (writing) { const t = $('#owntext'); t.value = writing === true ? '' : writing; t.focus(); t.addEventListener('input', () => { writing = t.value || true; }); }
}

// ---------- Bag ----------
const ITEM_ICON = { weapon: '⚔️', armor: '🛡️', consumable: '🧪', gear: '🎒' };
function renderBag(el) {
  const i = Math.min(ui.bagTab, camp.party.length - 1);
  const c = camp.party[i];
  const groups = { weapon: [], armor: [], consumable: [], gear: [] };
  c.inventory.forEach((it, idx) => (groups[it.kind] || groups.gear).push([it, idx]));
  const sect = (title, list) => (list.length ? `<div class="sect">${title}</div>` + list.map(([it, idx]) => `<button class="item" data-act="item" data-c="${i}" data-idx="${idx}"><span class="ic">${ITEM_ICON[it.kind] || '🎒'}</span><span class="t">${esc(it.name)}${it.note ? `<small>${esc(it.note)}</small>` : ''}</span><span class="q">${it.qty > 1 ? '×' + it.qty : ''}</span></button>`).join('') : '');
  el.innerHTML = head('Bag', 'Inventory') + tabsHtml('bagtab', i)
    + `<div class="body"><div class="card purse"><span>Shared purse</span><b>🪙 ${camp.gold} gp</b></div>`
    + sect('Consumables', groups.consumable) + sect('Weapons', groups.weapon) + sect('Armour & worn', groups.armor) + sect('Gear', groups.gear)
    + (c.inventory.length ? '' : '<div class="empty">Empty pockets.</div>') + '</div>';
}
function tabsHtml(act, on) {
  return `<div class="tabs" data-noswipe>${camp.party.map((c, i) => `<button class="tab ${i === on ? 'on' : ''}" data-act="${act}" data-i="${i}">${RACES[c.race].emoji} ${esc(c.name.split(' ')[0])}</button>`).join('')}</div>`;
}

// ---------- Party ----------
function renderParty(el) {
  const i = Math.min(ui.partyTab, camp.party.length - 1);
  const c = camp.party[i];
  const C = CLASSES[c.cls];
  const nextXp = c.level < MAX_LEVEL ? XP_FOR_LEVEL[c.level + 1] : null;
  const stats = ABILS.map((a) => `<div class="stat"><small>${a}</small><b>${fmtMod(mod(c.ability[a]))}</b><em>${c.ability[a]}${c.saves.includes(a) ? ' · save' : ''}</em></div>`).join('');
  const skills = Object.keys(SKILLS).map((s) => { const pr = c.skills.includes(s); return `<div class="kv"><span>${s}${c.expertise.includes(s) ? ' ★' : ''}</span><b class="${pr ? 'prof' : ''}">${fmtMod(skillBonus(c, s))}</b></div>`; }).join('');
  const weapons = c.weapons.map((w) => { const s = weaponStats(c, w); return s ? `<div class="kv"><span>${s.name}</span><b>${fmtMod(s.hit)} · ${s.dmg}${s.dmgBonus ? fmtMod(s.dmgBonus) : ''}</b></div>` : ''; }).join('');
  const slots = Object.entries(c.slots).map(([l, s]) => `<div class="kv"><span>Level ${l} slots${c.pact ? ' (pact)' : ''}</span><span class="pips">${Array.from({ length: s.max }, (_, k) => `<i class="${k < s.max - s.used ? 'full' : ''}"></i>`).join('')}</span></div>`).join('');
  const res = Object.entries(c.resources).map(([k, r]) => `<div class="kv"><span>${k} <small>(${r.rest} rest)</small></span><b>${r.max - r.used}/${r.max}</b></div>`).join('');
  const spellRow = (s) => { const S2 = SPELLS[s]; return `<div class="feat"><b>${esc(s)}</b> <small style="color:var(--dim)">${S2.lvl ? 'level ' + S2.lvl : 'cantrip'}</small><p>${esc(S2.desc)}</p></div>`; };
  el.innerHTML = head('Party', 'Characters & stats') + tabsHtml('partytab', i) + `<div class="body">
    <div class="card"><div class="who"><div class="av">${RACES[c.race].emoji}</div><div><h2>${esc(c.name)}</h2><p>${c.race} ${c.cls} · Level ${c.level} · ${c.background}</p></div></div>
      ${c.look ? `<p class="note" style="margin:10px 0 0">${esc(c.look)}</p>` : ''}${c.personality ? `<p class="note" style="margin:4px 0 0"><i>${esc(c.personality)}</i></p>` : ''}
      <div class="stats" style="grid-template-columns:repeat(4,1fr)">
        <div class="stat"><small>HP</small><b>${c.hp}</b><em>of ${c.maxHp}${c.tempHp ? ' +' + c.tempHp : ''}</em></div>
        <div class="stat"><small>AC</small><b>${c.ac}</b><em>${esc(C.acNote.split(' ')[0])}</em></div>
        <div class="stat"><small>Speed</small><b>${c.speed}</b><em>ft</em></div>
        <div class="stat"><small>Prof</small><b>+${c.level >= 5 ? 3 : 2}</b><em>bonus</em></div>
      </div>
      <div style="margin-top:12px;font-size:13px;color:var(--dim);display:flex;justify-content:space-between"><span>XP ${c.xp}</span><span>${nextXp ? 'Level ' + (c.level + 1) + ' at ' + nextXp : 'Max level'}</span></div>
      <div class="bar xp"><i style="width:${nextXp ? Math.min(100, ((c.xp - XP_FOR_LEVEL[c.level]) / (nextXp - XP_FOR_LEVEL[c.level])) * 100) : 100}%"></i></div>
      ${c.conditions.length ? `<div class="tagrow" style="margin-top:10px">${c.conditions.map((x) => `<span class="tag" style="color:var(--bad)">${esc(x)}</span>`).join('')}</div>` : ''}
      <div class="kv" style="margin-top:8px"><span>Hit dice</span><b>${c.hitDice.left}/${c.level} d${c.hitDice.die}</b></div>
    </div>
    <div class="sect">Abilities</div><div class="stats">${stats}</div>
    <div class="sect">Attacks</div><div class="card">${weapons}${(c.cantrips.length || c.spells.length) ? `<div class="kv"><span>Spell attack / save DC</span><b>${fmtMod(spellAttack(c))} / ${spellDC(c)}</b></div>` : ''}</div>
    ${slots || res ? `<div class="sect">Resources</div><div class="card">${slots}${res}</div>` : ''}
    ${c.cantrips.length || c.spells.length ? `<div class="sect">Spells</div><div class="card">${[...c.cantrips, ...c.spells].map(spellRow).join('')}</div>` : ''}
    <div class="sect">Features & traits</div><div class="card">${c.features.map((f) => `<div class="feat"><b>${esc(f.name)}</b><p>${esc(f.desc)}</p></div>`).join('')}${RACES[c.race].traits.map((t) => `<div class="feat"><p>${esc(t)}</p></div>`).join('')}</div>
    <div class="sect">Skills</div><div class="card">${skills}</div>
    ${c.story ? `<div class="sect">Story</div><div class="card note">${esc(c.story)}</div>` : ''}
  </div>`;
}

// ---------- Quests ----------
function renderQuests(el) {
  const active = camp.quests.filter((q) => q.status === 'active');
  const done = camp.quests.filter((q) => q.status !== 'active');
  const qHtml = (q) => `<div class="card quest"><h3>${q.status === 'done' ? '🏆 ' : q.status === 'failed' ? '✖ ' : ''}${esc(q.title)}</h3>${q.giver ? `<div class="giver">From ${esc(q.giver)}</div>` : ''}${q.objectives.map((o) => `<div class="obj ${o.done ? 'done' : ''}"><span>${o.done ? '☑' : '☐'}</span><span>${esc(o.text)}</span></div>`).join('')}${q.notes.slice(-2).map((n) => `<div class="qnote">${esc(n)}</div>`).join('')}</div>`;
  el.innerHTML = head('Quests', 'What am I doing?', `<button class="hbtn" data-go="story">↓ Story</button>`) + `<div class="body">
    ${active.length ? active.map(qHtml).join('') : '<div class="empty">No active quests. Go find trouble.</div>'}
    ${camp.npcs.length ? `<div class="sect">People you've met</div><div class="card">${camp.npcs.slice().reverse().map((n) => `<div class="feat"><b>${esc(n.name)}</b><p>${esc(n.note)}${n.where ? ' · ' + esc(n.where) : ''}</p></div>`).join('')}</div>` : ''}
    ${done.length ? `<div class="sect">Finished</div>${done.map(qHtml).join('')}` : ''}
  </div>`;
}

// ---------- Journal ----------
function renderJournal(el) {
  const today = store.spentToday(S);
  const left = Math.max(0, S.credit - S.spent);
  const perTurn = camp.turnsTotal ? camp.spend.total / camp.turnsTotal : 0;
  const turnsLeft = perTurn ? Math.floor(left / perTurn) : null;
  el.innerHTML = head('Journal', 'Day by day', `<button class="hbtn" data-go="story">↑ Story</button>`) + `<div class="body">
    <div class="card day"><h3>Day ${camp.day} (today)</h3><p class="note" style="margin:0">${camp.today.turns.length || camp.today.earlier ? `${camp.turnsToday} turns so far. The day's story is written up when you take a long rest.` : 'The day is just beginning.'}</p></div>
    ${camp.chronicle.slice().reverse().map((d) => `<div class="card day"><h3>Day ${d.day} — ${esc(d.title)}</h3><ul>${d.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul></div>`).join('')}
    <div class="sect">Credit meter</div>
    <div class="card"><div class="meter">
      <div><small>Tonight</small><b>${money(today)}</b></div><div><small>This campaign</small><b>${money(camp.spend.total)}</b></div>
      <div><small>All time</small><b>${money(S.spent)}</b></div><div><small>Left of $${S.credit}</small><b>${money(left)}</b></div>
    </div><p class="note" style="margin:10px 0 0">${perTurn ? `About ${money(perTurn)} per turn${turnsLeft != null ? ` · roughly ${turnsLeft.toLocaleString()} turns left` : ''}.` : 'Costs appear after your first turns.'}${S.nightlyCap ? ` Nightly cap: $${S.nightlyCap}.` : ''}${MOCK ? ' (Test mode: no credits used.)' : ''}</p></div>
    <button class="btn" data-act="settings">⚙️ Settings, backups & campaigns</button>
  </div>`;
}

// ---------- Maps ----------
function regionPath(r) { return 'M' + r.poly.map((p) => p.join(',')).join('L') + 'Z'; }
function renderWorld(el) {
  const regs = camp.world.regions;
  const sel = ui.worldSel && regs.find((r) => r.id === ui.worldSel);
  const here = currentRegion(camp);
  const svg = `<svg viewBox="0 0 ${MAP_W} ${MAP_H}" id="worldsvg">
    ${regs.map((r) => `<path class="rg ${r.known ? '' : 'unknown'} ${sel === r ? 'sel' : ''}" data-region="${r.id}" d="${regionPath(r)}" fill="${TERRAINS[r.terrain].color}" opacity="${r.visited ? 1 : 0.72}"/>`).join('')}
    ${regs.map((r) => r.known
    ? `<text x="${r.cx}" y="${r.cy - 10}" text-anchor="middle" font-size="44" stroke-width="8" pointer-events="none">${TERRAINS[r.terrain].icon}</text><text x="${r.cx}" y="${r.cy + 38}" text-anchor="middle" font-size="34" font-weight="600" stroke-width="7" pointer-events="none">${esc(r.name)}</text>`
    : `<text x="${r.cx}" y="${r.cy + 14}" text-anchor="middle" font-size="46" fill-opacity=".5" stroke-width="6" pointer-events="none">?</text>`).join('')}
    ${sel ? `<path d="${regionPath(sel)}" fill="none" stroke="#e0ac4f" stroke-width="7" pointer-events="none"/>` : ''}
    ${regs.map((r) => r.locations.map((l) => `<circle cx="${l.x}" cy="${l.y}" r="${l.visited ? 9 : 6}" fill="${l.visited ? '#f3ead9' : '#cdbfa8'}" stroke="#000" stroke-width="3" pointer-events="none"/>`).join('')).join('')}
    ${here ? `<text x="${here.cx}" y="${here.cy - 64}" text-anchor="middle" font-size="58" class="pulse" stroke-width="0" pointer-events="none">📍</text>` : ''}
  </svg>`;
  const info = sel ? `<div class="card mapinfo"><h3>${sel.known ? esc(sel.name) : 'Unknown lands'}</h3><p class="note" style="margin:0 0 8px">${sel.known ? `${TERRAINS[sel.terrain].icon} ${sel.terrain} · ${esc(sel.blurb)}` : 'You have not heard of this place yet.'}</p>${sel.known ? `<p class="note" style="margin:0">${sel.locations.length} known place${sel.locations.length === 1 ? '' : 's'}${sel === here ? ' · you are here' : ''}</p><button class="btn pri" data-act="zoom" data-region="${sel.id}">🔍 Zoom in</button>` : ''}</div>` : `<p class="note">Tap a region for details; double-tap to zoom in.</p>`;
  el.innerHTML = head('World map', `${regs.filter((r) => r.known).length} of ${regs.length} regions known`, `<button class="hbtn" data-go="map">↑ Local</button>`) + `<div class="body"><div class="mapwrap">${svg}</div>${info}</div>`;
}

function renderMap(el) {
  const here = currentRegion(camp);
  const r = (ui.mapRegion && camp.world.regions.find((x) => x.id === ui.mapRegion)) || here;
  if (!r) { el.innerHTML = head('Map', '') + '<div class="body"><div class="empty">No map yet.</div></div>'; return; }
  const xs = r.poly.map((p) => p[0]), ys = r.poly.map((p) => p[1]);
  let x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const pad = Math.max(x1 - x0, y1 - y0) * 0.08;
  x0 -= pad; y0 -= pad; x1 += pad; y1 += pad;
  const w = x1 - x0, h = y1 - y0;
  const fs = Math.max(w, h) / 22;
  const locHere = currentLocation(camp);
  const trail = camp.trail.filter((t) => t.region === r.id && t.loc).map((t) => r.locations.find((l) => l.id === t.loc)).filter(Boolean);
  const neigh = camp.world.regions.filter((o) => o !== r);
  const sel = ui.mapSel && r.locations.find((l) => l.id === ui.mapSel);
  const svg = `<svg viewBox="${x0} ${y0} ${w} ${h}">
    ${neigh.map((o) => `<path d="${regionPath(o)}" fill="${o.known ? TERRAINS[o.terrain].color : '#26221e'}" opacity=".25" stroke="#0d0c0b" stroke-width="${fs / 6}"/>`).join('')}
    ${neigh.filter((o) => o.known).map((o) => `<text x="${o.cx}" y="${o.cy}" text-anchor="middle" font-size="${fs * 0.8}" fill-opacity=".55" stroke-width="${fs / 6}">${esc(o.name)}</text>`).join('')}
    <path d="${regionPath(r)}" fill="${TERRAINS[r.terrain].color}" stroke="#e0ac4f" stroke-opacity=".5" stroke-width="${fs / 5}"/>
    ${trail.length > 1 ? `<polyline points="${trail.map((l) => l.x + ',' + l.y).join(' ')}" fill="none" stroke="#f3ead9" stroke-opacity=".55" stroke-width="${fs / 7}" stroke-dasharray="${fs / 2} ${fs / 3}"/>` : ''}
    ${r.locations.map((l) => `<g data-loc="${l.id}"><circle cx="${l.x}" cy="${l.y}" r="${fs * 1.4}" fill="transparent"/><circle cx="${l.x}" cy="${l.y}" r="${fs * (l === locHere ? 0.55 : 0.42)}" fill="${l === locHere ? '#e0ac4f' : l.visited ? '#f3ead9' : '#9d917f'}" stroke="#000" stroke-width="${fs / 8}"/><text x="${l.x}" y="${l.y + fs * 1.5}" text-anchor="middle" font-size="${fs}" font-weight="${l === sel ? 700 : 500}" stroke-width="${fs / 5}" pointer-events="none">${esc(l.name)}</text></g>`).join('')}
    ${locHere && r === here ? `<circle cx="${locHere.x}" cy="${locHere.y}" r="${fs * 1.1}" fill="none" stroke="#e0ac4f" stroke-width="${fs / 7}" class="pulse"/>` : ''}
  </svg>`;
  const info = sel ? `<div class="card mapinfo"><h3>${esc(sel.name)}</h3><p class="note" style="margin:0">${esc(sel.kind)}${sel.note ? ' · ' + esc(sel.note) : ''}${sel === locHere ? ' · you are here' : sel.visited ? ' · visited' : ' · not visited yet'}</p></div>`
    : `<div class="card mapinfo"><h3>${TERRAINS[r.terrain].icon} ${esc(r.name)}</h3><p class="note" style="margin:0">${esc(r.blurb)}</p></div>`;
  el.innerHTML = head(r === here ? 'Current map' : r.name, r === here ? (locHere ? 'You are at ' + locHere.name : r.name) : 'Zoomed in from the world map',
    r !== here ? `<button class="hbtn" data-act="maphere">📍 Here</button>` : '')
    + `<div class="body"><div class="mapwrap">${svg}</div>${info}<button class="btn" data-go="world">🌍 World map</button></div>`;
}

// =============== TURN FLOW ===============
function capReached() {
  return !MOCK && S.nightlyCap > 0 && store.spentToday(S) >= S.nightlyCap;
}

async function takeAction(action, { option = null, pre = null } = {}) {
  if (busy || !camp) return;
  if (capReached() && !confirm(`You've reached tonight's cap of $${S.nightlyCap}. Keep playing anyway?`)) return;
  const snapshot = JSON.stringify({ party: camp.party, gold: camp.gold });
  let resolved = { rolls: [], lines: [], chips: [] };
  if (option) resolved = resolveOption(camp, option);
  if (pre) { const p = pre(); resolved.lines.push(...p.lines); resolved.chips.push(...p.chips); }
  camp.pending = { action, rolls: resolved.rolls, lines: resolved.lines, chips: resolved.chips, tray: makeTray(), snapshot };
  camp.feed.push({ type: 'you', text: action, rolls: resolved.rolls, chips: resolved.chips });
  selOpt = -1; writing = false;
  save();
  await runPending();
}

async function runPending() {
  const P = camp.pending; if (!P) return;
  busy = true; P.error = null; liveNarration = '';
  renderStory($('[data-cell="story"]'));
  try {
    await bookkeeping;
    const A = await getApi();
    const res = await A.turn({ apiKey: S.apiKey, camp, action: P.action, rollLines: P.lines, tray: P.tray, effort: S.effort, onNarration: updateLive });
    const out = res.json;
    store.addSpend(S, camp, res.cost);
    // Verify the DM used the tray honestly.
    const rolls = (out.rolls || []).map((r) => {
      const m = /^(\w+)\[(\d+)\]$/.exec(String(r.tray || '').trim());
      if (m && P.tray[m[1]]) { const v = P.tray[m[1]][Number(m[2])]; const raw = v && typeof v === 'object' ? v.raw : v; if (raw != null && raw !== r.raw) r.flag = true; }
      return r;
    });
    const { chips, events } = applyChanges(camp, out.changes || []);
    camp.combat = out.combat && out.combat.active && out.combat.enemies && out.combat.enemies.length ? { enemies: out.combat.enemies } : null;
    camp.options = (out.options || []).slice(0, 3);
    if (out.scene) camp.scene = out.scene;
    camp.today.turns.push({ prompt: actionTextLocal(P), raw: res.raw, action: P.action, narration: out.narration });
    camp.turnsToday++; camp.turnsTotal++;
    camp.feed.push({ type: 'dm', text: out.narration, rolls, chips });
    camp.pendingEvents = [];
    for (const lu of events.levelUps) {
      camp.feed.push({ type: 'levelup', text: `${lu.name} reached level ${lu.level}!`, detail: lu.gains.join(' · ') });
      camp.pendingEvents.push(`${lu.name} reached level ${lu.level} (${lu.gains.join(', ')})`);
    }
    if (camp.feed.length > 300) camp.feed = camp.feed.slice(-300);
    camp.pending = null;
    camp.lastPlayed = Date.now();
    liveNarration = null;
    save();
    if (S.readAloud && 'speechSynthesis' in window) { speechSynthesis.cancel(); speechSynthesis.speak(new SpeechSynthesisUtterance(out.narration)); }
    if (events.dayEnded) bookkeeping = closeDay();
    else if (camp.today.turns.length > 12) bookkeeping = compressToday();
  } catch (e) {
    console.error(e);
    liveNarration = null;
    if (camp.pending) camp.pending.error = friendlyError(e);
    save();
    if (e && e.code === 'nokey' || (e && e.status === 401)) showKeySheet();
  } finally {
    busy = false;
    renderAll();
  }
}
// Same text dm.js uses for history (kept in sync with actionText there).
function actionTextLocal(P) { return `PLAYER ACTION: ${P.action}${P.lines.length ? '\nRESOLVED ROLLS (by the app):\n' + P.lines.join('\n') : ''}`; }

function friendlyError(e) {
  const s = e && e.status;
  if (e && e.code === 'nokey') return 'No API key yet — add one in Settings.';
  if (s === 401) return 'Your API key was rejected. Check it in Settings.';
  if (s === 402 || /credit|billing/i.test(String(e && e.message))) return 'Out of API credit. Top up in the Anthropic Console.';
  if (s === 429) return 'Too many requests right now. Wait a few seconds and try again.';
  if (s === 529 || s >= 500) return 'Claude is busy at the moment. Try again in a minute.';
  if (e && /fetch|network|connection/i.test(String(e.message))) return 'No connection. Check your internet and try again.';
  return (e && e.message) || 'Something went wrong.';
}

function cancelPending() {
  const P = camp.pending; if (!P) return;
  try { const s = JSON.parse(P.snapshot); camp.party = s.party; camp.gold = s.gold; } catch (_) {}
  const idx = camp.feed.map((e) => e.type).lastIndexOf('you');
  if (idx >= 0) camp.feed.splice(idx, 1);
  camp.pending = null;
  save(); renderAll();
}

async function closeDay() {
  const day = camp.day;
  let entry = { day, title: 'A long day', bullets: camp.today.turns.slice(-4).map((t) => t.action) };
  try {
    const A = await getApi();
    const res = await A.day({ apiKey: S.apiKey, camp });
    store.addSpend(S, camp, res.cost);
    entry = { day, title: String(res.json.title).replace(/^day\s*\d+\s*[:—-]\s*/i, ''), bullets: res.json.bullets.slice(0, 6) };
  } catch (e) { console.warn('day summary failed', e); }
  camp.chronicle.push(entry);
  camp.day += 1;
  camp.today = { turns: [], earlier: '' };
  camp.turnsToday = 0;
  camp.feed.push({ type: 'day', text: `Day ${camp.day}` });
  save(); renderAll();
}

async function compressToday() {
  const old = camp.today.turns.slice(0, 8);
  try {
    const A = await getApi();
    const res = await A.compress({ apiKey: S.apiKey, camp, turns: old });
    store.addSpend(S, camp, res.cost);
    camp.today.earlier = res.json.summary;
    camp.today.turns = camp.today.turns.slice(8);
    save();
  } catch (e) { console.warn('compress failed', e); }
}

async function maybeRecap() {
  if (!camp || !camp.lastPlayed || Date.now() - camp.lastPlayed < 3 * 3600 * 1000 || camp.pending) return;
  const last = camp.feed[camp.feed.length - 1];
  if (last && last.type === 'recap') return;
  try {
    const A = await getApi();
    const res = await A.recap({ apiKey: S.apiKey, camp });
    store.addSpend(S, camp, res.cost);
    camp.feed.push({ type: 'recap', lines: res.json.lines.slice(0, 3) });
    camp.lastPlayed = Date.now();
    save(); renderFeed();
  } catch (e) { console.warn('recap failed', e); }
}

// =============== NEW CAMPAIGN ===============
let chosenRace = null;
function showWelcome(step) {
  const ov = $('#overlay');
  ov.hidden = false;
  if (step === 'key' || (!S.apiKey && !MOCK && step !== 'race')) {
    ov.innerHTML = `<div style="font-size:44px">🐉</div><h1>D&D for one</h1>
      <p class="lead">A relaxed Dungeons & Dragons game with Claude as your Dungeon Master. Real 5e rules, real dice (with a little luck on your side), three choices every turn.</p>
      <div class="card"><h3>Your Anthropic API key</h3><p class="note">Paste it once. It is stored only on this phone and is sent only to Anthropic. Create one at console.anthropic.com → API keys. Tip: make a key just for this app and leave auto top-up off.</p>
      <div class="field"><input id="keyin" type="password" autocomplete="off" placeholder="sk-ant-…" value="${esc(S.apiKey)}"></div>
      <button class="btn pri" data-act="savekey">Check & save key</button><div id="keymsg" class="note" style="margin-top:8px"></div></div>
      ${camp ? '<button class="btn" data-act="closeoverlay">Back to my game</button>' : ''}`;
    return;
  }
  chosenRace = chosenRace || null;
  ov.innerHTML = `<div style="font-size:44px">🎲</div><h1>${camp ? 'A new adventure' : 'Choose your people'}</h1>
    <p class="lead">Pick a race. Everything else — your class, stats, the world, its tone, and the friend at your side — is rolled at random.</p>
    <div class="races">${Object.entries(RACES).map(([k, r]) => `<button class="race ${chosenRace === k ? 'sel' : ''}" data-act="race" data-r="${k}"><span>${r.emoji}</span><b>${k}</b><small>${esc(r.blurb)}</small></button>`).join('')}</div>
    <button class="btn" data-act="race" data-r="random" style="margin-top:12px">🎲 Surprise me</button>
    <button class="btn pri" data-act="begin" ${chosenRace ? '' : 'disabled style="opacity:.5"'}>Begin the adventure</button>
    ${camp ? '<button class="btn" data-act="closeoverlay">Cancel</button>' : ''}
    ${MOCK ? '<p class="note">Test mode: the DM is a stand-in and no credits are used.</p>' : ''}`;
}

async function beginCampaign(race) {
  const ov = $('#overlay');
  const tone = pick(TONES);
  const cls = randomClass();
  const player = makeCharacter({ race, cls, isPlayer: true });
  const companion = makeCharacter({ cls: companionClass(cls) });
  const world = makeWorld(tone.name);
  const draft = {
    v: 1, id: uid('camp'), created: Date.now(), updated: Date.now(), lastPlayed: Date.now(),
    title: 'A new adventure', tone, premise: '', world, location: { region: world.startId, loc: null }, trail: [],
    party: [player, companion], gold: 10 + Math.floor(Math.random() * 20), quests: [], npcs: [],
    day: 1, hour: 9, scene: '', options: [], combat: null, feed: [], chronicle: [], today: { turns: [], earlier: '' },
    turnsToday: 0, turnsTotal: 0, pendingEvents: [], pending: null, spend: { total: 0, days: {} },
  };
  ov.innerHTML = `<div class="bigdice">🎲</div><h1 style="text-align:center">Rolling your adventure…</h1>
    <div class="card reveal"><div class="kv"><span>Tone</span><b>${esc(tone.name)}</b></div><div class="kv"><span>You</span><b>${RACES[race].emoji} ${race} ${cls}</b></div><div class="kv"><span>Companion</span><b>${RACES[companion.race].emoji} ${companion.race} ${companion.cls}</b></div></div>
    <p class="note" id="createstatus">The DM is building the world, naming your companion and setting the first scene. This takes 20–60 seconds.</p>
    <div class="dmtext" id="createlive" style="margin-top:14px"></div>`;
  try {
    const A = await getApi();
    const res = await A.create({ apiKey: S.apiKey, camp: draft, onNarration: (t) => { const l = $('#createlive'); if (l) l.innerHTML = prose(t); } });
    const o = res.json;
    draft.title = o.title; draft.premise = o.premise;
    Object.assign(player, { name: o.player.name, look: o.player.look, personality: o.player.personality, story: o.player.story });
    Object.assign(companion, { name: o.companion.name, look: o.companion.look, personality: o.companion.personality, story: o.companion.story });
    for (const r of o.regions || []) { const reg = world.regions.find((x) => x.id === r.id); if (reg) { reg.name = r.name; reg.blurb = r.blurb; } }
    world.regions.forEach((r, i) => { if (!r.name) r.name = `The ${r.terrain[0].toUpperCase() + r.terrain.slice(1)} ${i + 1}`; });
    applyChanges(draft, [
      { op: 'discover', region: world.startId, name: o.start_location.name, kind: o.start_location.kind, note: o.start_location.note },
      { op: 'move', region: world.startId, location: o.start_location.name },
      { op: 'quest_add', ...o.quest },
    ]);
    draft.scene = o.scene; draft.options = (o.options || []).slice(0, 3);
    draft.feed = [{ type: 'day', text: 'Day 1' }, { type: 'dm', text: o.narration, rolls: [], chips: [{ text: `📜 New quest: ${o.quest.title}`, tone: 'good' }] }];
    // The opening goes into today's history so the DM remembers how it began.
    draft.today.turns = [{
      prompt: 'PLAYER ACTION: (The campaign begins. Set the opening scene.)',
      raw: JSON.stringify({ narration: o.narration, scene: o.scene, rolls: [], changes: [], combat: { active: false, enemies: [] }, options: draft.options }),
      action: '(the adventure begins)', narration: o.narration,
    }];
    store.addSpend(S, draft, res.cost);
    camp = draft;
    save();
    ov.hidden = true;
    ui.bagTab = 0; ui.partyTab = 0; ui.mapRegion = null; ui.worldSel = null;
    renderAll(); go('story', true);
    toast(`Welcome, ${player.name}.`);
  } catch (e) {
    console.error(e);
    ov.innerHTML += `<div class="card err" style="margin-top:14px"><h3>Couldn't create the campaign</h3><p class="note">${esc(friendlyError(e))}</p><button class="btn pri" data-act="begin">Try again</button><button class="btn" data-act="keyscreen">Check API key</button></div>`;
    $('.bigdice') && ($('.bigdice').style.animation = 'none');
  }
}

// =============== SHEETS ===============
function sheet(html) { const s = $('#sheet'); s.innerHTML = `<div class="inner"><div class="grab"></div>${html}</div>`; s.hidden = false; }
function closeSheet() { $('#sheet').hidden = true; }

function showItemSheet(ci, idx) {
  const c = camp.party[ci]; const it = c.inventory[idx]; if (!it) return;
  const others = camp.party.filter((p) => p !== c);
  const canUse = !!CONSUMABLES[it.name];
  sheet(`<h2>${ITEM_ICON[it.kind] || '🎒'} ${esc(it.name)}${it.qty > 1 ? ' ×' + it.qty : ''}</h2>${it.note ? `<p class="note">${esc(it.note)}</p>` : ''}
    ${canUse ? camp.party.map((t, ti) => `<button class="btn ${ti === ci ? 'pri' : ''}" data-act="useitem" data-c="${ci}" data-idx="${idx}" data-t="${ti}">Use on ${esc(t.name.split(' ')[0])}${camp.combat ? ' (takes your turn)' : ''}</button>`).join('') : `<button class="btn pri" data-act="useinstory" data-c="${ci}" data-idx="${idx}">Use it in the story…</button>`}
    ${others.map((o) => `<button class="btn" data-act="giveitem" data-c="${ci}" data-idx="${idx}" data-t="${camp.party.indexOf(o)}">Give to ${esc(o.name.split(' ')[0])}</button>`).join('')}
    <button class="btn" data-act="closesheet">Close</button>`);
}

function showKeySheet() { showWelcome('key'); }

let installEvt = null;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; });

function showSettings() {
  $('#navsheet').hidden = true;
  const camps = store.listCampaigns();
  sheet(`<h2>Settings</h2>
    ${installEvt ? '<button class="btn pri" data-act="install">📲 Install as an app</button>' : ''}
    <div class="field"><label>API key</label><div class="row2"><input value="${S.apiKey ? '••••••••' + esc(S.apiKey.slice(-4)) : 'not set'}" disabled><button class="btn" style="margin:0;height:auto" data-act="keyscreen">Change</button></div></div>
    <div class="field"><label>Dungeon Master</label><div class="seg"><button class="${S.effort === 'low' ? 'on' : ''}" data-act="effort" data-v="low">Quick & cheap</button><button class="${S.effort === 'medium' ? 'on' : ''}" data-act="effort" data-v="medium">Thoughtful</button></div><p class="note">Thoughtful thinks harder before replying: richer, slower and roughly 1.5–2× the cost.</p></div>
    <div class="field"><label>Text size</label><div class="seg">${['s', 'm', 'l', 'xl'].map((v) => `<button class="${S.textSize === v ? 'on' : ''}" data-act="textsize" data-v="${v}">${v.toUpperCase()}</button>`).join('')}</div></div>
    <label class="toggle">Show the luck bonus on rolls <input type="checkbox" data-act="showluck" ${S.showLuck ? 'checked' : ''}></label>
    <label class="toggle">Read the story aloud <input type="checkbox" data-act="readaloud" ${S.readAloud ? 'checked' : ''}></label>
    <div class="row2"><div class="field"><label>Credit loaded ($)</label><input type="number" inputmode="decimal" data-act="credit" value="${S.credit}"></div><div class="field"><label>Nightly cap ($, 0 = none)</label><input type="number" inputmode="decimal" data-act="cap" value="${S.nightlyCap}"></div></div>
    <div class="sect">Campaigns</div>
    ${camps.map((c) => `<div class="card" style="margin-bottom:8px"><b>${esc(c.title)}</b>${c.id === (camp && camp.id) ? ' <span class="chip good">playing</span>' : ''}<p class="note" style="margin:4px 0 8px">${esc(c.who)} · Day ${c.day}</p><div class="row2">${c.id !== (camp && camp.id) ? `<button class="btn" style="margin:0" data-act="switch" data-id="${c.id}">Play</button>` : ''}<button class="btn danger" style="margin:0" data-act="delcamp" data-id="${c.id}">Delete</button></div></div>`).join('')}
    <button class="btn pri" data-act="newcamp">＋ New campaign</button>
    <div class="sect">Backups</div>
    <p class="note">Your games are saved on this phone automatically. A backup file protects them if the app's data is ever cleared.</p>
    <div class="row2"><button class="btn" data-act="export">⬇️ Save backup</button><button class="btn" data-act="import">⬆️ Restore</button></div>
    <input type="file" id="importfile" accept=".json,application/json" hidden>
    <button class="btn" data-act="closesheet">Done</button>`);
}

// =============== EVENTS ===============
function onClick(e) {
  const goEl = e.target.closest('[data-go]');
  if (goEl) { go(goEl.dataset.go); return; }
  const a = e.target.closest('[data-act]');
  if (!a) {
    if (e.target.id === 'sheet') closeSheet();
    if (e.target.id === 'navsheet') $('#navsheet').hidden = true;
    return;
  }
  const act = a.dataset.act, i = Number(a.dataset.i);
  switch (act) {
    case 'nav': openNav(); break;
    case 'closenav': $('#navsheet').hidden = true; break;
    case 'settings': showSettings(); break;
    case 'closesheet': closeSheet(); break;
    case 'partyof': ui.partyTab = i; go('party'); renderCell('party'); break;
    case 'opt': {
      if (e.target.closest('.go')) break;
      const o = camp.options[i];
      if (optionMeta(o).blocked) { toast(optionMeta(o).pc); break; }
      selOpt = selOpt === i ? -1 : i; writing = false; renderChoices(); break;
    }
    case 'doopt': { const o = camp.options[i]; if (o) takeAction(o.label, { option: o }); break; }
    case 'write': writing = true; selOpt = -1; renderChoices(); break;
    case 'sendown': { const t = $('#owntext').value.trim(); if (t) takeAction(t); break; }
    case 'retry': runPending(); break;
    case 'cancelpending': cancelPending(); break;
    case 'bagtab': ui.bagTab = i; renderCell('bag'); break;
    case 'partytab': ui.partyTab = i; renderCell('party'); break;
    case 'item': showItemSheet(Number(a.dataset.c), Number(a.dataset.idx)); break;
    case 'useitem': {
      const c = camp.party[Number(a.dataset.c)], it = c.inventory[Number(a.dataset.idx)], t = camp.party[Number(a.dataset.t)];
      closeSheet();
      if (camp.combat) {
        go('story');
        takeAction(`${c.isPlayer ? 'I' : c.name} use${c.isPlayer ? '' : 's'} a ${it.name} on ${t === c ? (c.isPlayer ? 'myself' : 'themselves') : t.name}`, { pre: () => { const r = useConsumable(camp, c, it.name, t); return { lines: r ? [r.text + ' (ALREADY APPLIED by the app — this used the player\'s action.)'] : [], chips: r ? [{ text: `${t.name} +${r.got} HP`, tone: 'good' }] : [] }; } });
      } else {
        const r = useConsumable(camp, c, it.name, t);
        if (r) { camp.feed.push({ type: 'sys', text: r.text, chips: [] }); camp.pendingEvents.push(r.text); save(); renderAll(); toast(`${t.name} +${r.got} HP`); }
      }
      break;
    }
    case 'useinstory': {
      const c = camp.party[Number(a.dataset.c)], it = c.inventory[Number(a.dataset.idx)];
      closeSheet(); writing = c.isPlayer ? `I use my ${it.name} to ` : `I ask ${c.name.split(' ')[0]} to use their ${it.name} to `; selOpt = -1; go('story'); renderChoices(); break;
    }
    case 'giveitem': {
      const from = camp.party[Number(a.dataset.c)], it = from.inventory[Number(a.dataset.idx)], to = camp.party[Number(a.dataset.t)];
      if (giveItem(from, to, it.name, 1)) { camp.pendingEvents.push(`${from.name} gave ${to.name} a ${it.name}.`); save(); renderCell('bag'); toast(`Gave ${it.name} to ${to.name.split(' ')[0]}`); }
      closeSheet(); break;
    }
    case 'zoom': ui.mapRegion = a.dataset.region; ui.mapSel = null; renderCell('map'); go('map'); break;
    case 'maphere': ui.mapRegion = null; ui.mapSel = null; renderCell('map'); break;
    case 'race': chosenRace = a.dataset.r === 'random' ? pick(Object.keys(RACES)) : a.dataset.r; showWelcome('race'); if (a.dataset.r === 'random') toast(`The dice say: ${chosenRace}`); break;
    case 'begin': if (chosenRace) beginCampaign(chosenRace); break;
    case 'savekey': saveKey(); break;
    case 'keyscreen': closeSheet(); showWelcome('key'); break;
    case 'closeoverlay': $('#overlay').hidden = true; break;
    case 'effort': S.effort = a.dataset.v; store.saveSettings(S); showSettings(); break;
    case 'textsize': S.textSize = a.dataset.v; store.saveSettings(S); applyTextSize(); showSettings(); break;
    case 'newcamp': closeSheet(); chosenRace = null; showWelcome('race'); break;
    case 'switch': { const c = store.loadCampaign(a.dataset.id); if (c) { camp = c; store.setCurrent(c.id); ui.bagTab = 0; ui.partyTab = 0; ui.mapRegion = null; closeSheet(); renderAll(); go('story'); } break; }
    case 'delcamp': {
      const c = store.listCampaigns().find((x) => x.id === a.dataset.id);
      if (c && confirm(`Delete "${c.title}" forever? This can't be undone (unless you have a backup).`)) {
        store.deleteCampaign(c.id);
        if (camp && camp.id === c.id) { camp = null; closeSheet(); chosenRace = null; showWelcome('race'); } else showSettings();
      }
      break;
    }
    case 'export': {
      const blob = new Blob([store.exportAll()], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a'); link.href = url; link.download = `dnd-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 2000);
      toast('Backup saved to your downloads'); break;
    }
    case 'import': $('#importfile').click(); break;
    case 'install': if (installEvt) { installEvt.prompt(); installEvt = null; closeSheet(); } break;
    default: break;
  }
}

function onChange(e) {
  const a = e.target.closest('[data-act]');
  if (e.target.id === 'importfile') {
    const f = e.target.files[0]; if (!f) return;
    f.text().then((t) => { const n = store.importAll(t); toast(`Restored ${n} campaign${n === 1 ? '' : 's'}`); camp = store.loadCampaign(store.currentId()); closeSheet(); if (camp) { $('#overlay').hidden = true; renderAll(); } }).catch((err) => toast('Restore failed: ' + err.message));
    return;
  }
  if (!a) return;
  if (a.dataset.act === 'showluck') { S.showLuck = e.target.checked; store.saveSettings(S); renderFeed(); }
  if (a.dataset.act === 'readaloud') { S.readAloud = e.target.checked; store.saveSettings(S); }
  if (a.dataset.act === 'credit') { S.credit = Math.max(0, Number(e.target.value) || 0); store.saveSettings(S); }
  if (a.dataset.act === 'cap') { S.nightlyCap = Math.max(0, Number(e.target.value) || 0); store.saveSettings(S); }
}

// Double-tap a world region to zoom; single tap selects. Tap a local location for details.
let lastTap = { id: null, t: 0 };
function onMapTap(e) {
  const rg = e.target.closest('[data-region]');
  if (rg && e.target.closest('#worldsvg')) {
    const id = rg.dataset.region; const now = Date.now();
    const r = camp.world.regions.find((x) => x.id === id);
    if (lastTap.id === id && now - lastTap.t < 400 && r.known) { ui.mapRegion = id; ui.mapSel = null; renderCell('map'); go('map'); lastTap = { id: null, t: 0 }; return; }
    lastTap = { id, t: now };
    ui.worldSel = id; renderCell('world');
    return;
  }
  const loc = e.target.closest('[data-loc]');
  if (loc) { ui.mapSel = ui.mapSel === loc.dataset.loc ? null : loc.dataset.loc; renderCell('map'); }
}

async function saveKey() {
  const k = $('#keyin').value.trim();
  const msg = $('#keymsg');
  if (!k.startsWith('sk-')) { msg.textContent = 'That doesn\'t look like an Anthropic key (they start with sk-ant-).'; return; }
  msg.textContent = 'Checking…';
  try {
    const A = await getApi();
    await A.testKey(k);
    S.apiKey = k; store.saveSettings(S);
    msg.textContent = '✓ Key works.';
    store.askPersistence();
    if (camp) { $('#overlay').hidden = true; if (camp.pending) runPending(); } else showWelcome('race');
  } catch (e) { msg.textContent = '✗ ' + friendlyError(e); }
}

function applyTextSize() { document.body.className = 'ts-' + (S.textSize || 'm'); }

// =============== BOOT ===============
function boot() {
  applyTextSize();
  $('#grid').innerHTML = Object.entries(CELLS).map(([k, [c, r]]) => `<section class="cell" data-cell="${k}" style="left:${c * 25}%;top:${r * 33.3334}%"></section>`).join('');
  document.addEventListener('click', onClick);
  document.addEventListener('change', onChange);
  $('#grid').addEventListener('click', onMapTap);
  $('#navbtn').addEventListener('click', openNav);
  setupSwipe();
  renderNavBtn();
  go('story', true);
  if ('serviceWorker' in navigator && !MOCK) navigator.serviceWorker.register('sw.js').catch(() => {});
  if (!camp) { showWelcome(); return; }
  if (camp.pending && !camp.pending.error) camp.pending.error = 'The last turn was interrupted.';
  renderAll();
  if (!S.apiKey && !MOCK) showWelcome('key');
  else maybeRecap();
}
boot();
