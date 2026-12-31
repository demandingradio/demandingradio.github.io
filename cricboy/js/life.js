/* Cricboy life: what happens off the field. Random life events between matches (3-5 a season), legacy unlocks that
   carry over between careers, captaincy records, and county-stint offers. Effects are applied to hidden attributes and
   short-term form; the UI only ever shows them as vague chips, never numbers. */
(function (G) {
  'use strict';
  const CB = G.CB = G.CB || {};
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const pick = (r, a) => a[Math.floor(r() * a.length)];

  // ---------------------------------------------------------------- legacy unlocks (persist across careers)
  CB.UNLOCKS = [
    { id: 'runmachine', name: 'Run Machine', icon: '🏭', need: '20 Test hundreds', test: p => p.st.test.h100 >= 20,
      desc: 'Born to bat long: +4 batting potential from day one.' },
    { id: 'whisperer', name: 'Wicket Whisperer', icon: '🪄', need: '300 Test wickets', test: p => p.st.test.w >= 300,
      desc: 'The ball talks to you: +4 bowling potential from day one.' },
    { id: 'prodigy', name: 'Attacking Prodigy', icon: '💥', need: '75 Test sixes', test: p => p.st.test.f6 >= 75,
      desc: 'Fearless strokemaker: +10 attacking potential, a head start and extra power.' },
    { id: 'ironman', name: 'Iron Constitution', icon: '🦾', need: '100 Test caps', test: p => p.st.test.m >= 100,
      desc: 'Rarely breaks down: +6 fitness and stamina potential, far fewer injuries.' },
    { id: 'leader', name: 'Born Leader', icon: '👑', need: 'Captain Australia in 25 Tests', test: p => ((p.captRec || {}).test || {}).m >= 25,
      desc: '+8 mental potential, selectors trust you, and the armband comes years sooner.' },
  ];
  const UKEY = 'cricboy.unlocks.v1';
  const hasLS = () => { try { return typeof localStorage !== 'undefined' && !!localStorage; } catch (e) { return false; } };
  CB.getUnlocks = () => { if (!hasLS()) return {}; try { return JSON.parse(localStorage.getItem(UKEY) || '{}'); } catch (e) { return {}; } };
  CB.checkUnlocks = function (W, p) {
    if (!hasLS() || p.god) return [];  // god mode can't earn legacies
    const u = CB.getUnlocks(), fresh = [];
    for (const x of CB.UNLOCKS) if (!u[x.id] && x.test(p)) { u[x.id] = { by: p.first + ' ' + p.last, y: W.season.year }; fresh.push(x); }
    if (fresh.length) { try { localStorage.setItem(UKEY, JSON.stringify(u)); } catch (e) { } }
    return fresh;
  };
  const bump = (p, keys, cap, now) => { for (const k of keys) { p.caps[k] = clamp(p.caps[k] + cap, 0, 99); p.a[k] = clamp(p.a[k] + now, 0, 99); } };
  CB.applyLegacy = function (p, id) {
    if (!id) return;
    p.legacy = id;
    if (id === 'runmachine') bump(p, ['DEF', 'PACE', 'SPIN', 'CON'], 4, 2);
    if (id === 'whisperer') { bump(p, ['ACC', 'STK', 'CRA'], 4, 2); if (!p.bowls) { p.bowls = true; p.sub = p.sub || 'swing'; } }
    if (id === 'prodigy') { bump(p, ['ATT'], 10, 6); p.power = +(p.power + 0.3).toFixed(2); }
    if (id === 'ironman') { bump(p, ['FIT', 'STA'], 6, 4); p.injury = +(p.injury * 0.7).toFixed(2); }
    if (id === 'leader') { bump(p, ['MEN'], 8, 6); p.bias = 1.5; }
    CB.refresh(p);
  };

  // ---------------------------------------------------------------- captaincy record
  CB.recordCaptaincy = function (W, U, p, ev) {
    if (!U.captain || (U.level !== 'shield' && U.level !== 'test')) return;
    p.captRec = p.captRec || {};
    const c = p.captRec[U.level] || (p.captRec[U.level] = { m: 0, w: 0, d: 0, l: 0 });
    const M = U.M;
    c.m++; if (M.result.draw || M.result.tie) c.d++; else if (M.result.winner === U.ti) c.w++; else c.l++;
    if (c.m === 1) ev.push({ type: 'milestone', key: 'capt-' + U.level, text: U.level === 'test' ? `First Test as Australian captain${p.capTestNo ? ' (no. ' + p.capTestNo + ')' : ''}` : `First match as ${CB.stateById(p.team).name} captain` });
    if (U.level === 'test' && U.slot && W.season.series[U.slot.series]) W.season.series[U.slot.series].ucapt = true;
  };
  // the armband weighs on some and lifts others (mental game)
  CB.captainMod = p => 0.0025 * (55 - p.a.MEN);

  // ---------------------------------------------------------------- life events
  // The events themselves are plain data in js/life/*.js (CB.addLife). Each says whose career it fits (who), at what
  // level (lv), age and situation (need); text can use {placeholders}. Options carry fx, or roll between outcomes.
  // fx: form n (+ confident / - off your game, |n| games) | energy n (next session) | attr {K: d} | cap {K: d}
  //     bias d (selectors) | fame d | inj n (miss games) | rest n. Attr keys: the training areas, plus MAIN (your main
  //     discipline), BAT and BOWL (spread across that discipline's skills).
  CB.LIFE = [];
  CB.addLife = list => { for (const e of list) CB.LIFE.push(e); };

  // Storylines: events that lead to later ones, depending on what you chose (js/life/stories-*.js).
  //   CB.addStories([{ id, who, lv, age, need, cast: { foe: { from: 'rivals' } }, parts: { '1': event, '2a': event, ... } }])
  // Only part '1' can start a story, when who / lv / age / need fit. Every other part is reached by an option:
  //   next: '2a'            the part that follows (or a list: the first that fits is told; the last must fit always)
  //   wait: 10              roughly how many of your matches later (8 if left out)
  //   set: 'helped'         remember something, for later parts to ask about
  // A part can ask for: lv, need, age (as in any event), has / not: 'helped', is: { foe: 'test' } (see castStatus).
  // An option with no next ends the story. An outcome inside a roll can have its own next, wait and set.
  // Story parts count within the 3 to 5 events a season. They stay put while you are away at a county.
  // cast gives a character one name for the whole story: { from: 'new' } someone outside the game, { from: 'kin' } your
  // family, { from: 'rivals' } a real player of another state, { from: 'mates' } one of yours (young / old: true).
  // In the text: {foe} is the full name, {foeFirst} and {foeLast} its halves.
  CB.STORIES = {};
  CB.STORY_PARTS = {};
  CB.addStories = list => {
    for (const s of list) {
      CB.STORIES[s.id] = s;
      for (const k in s.parts) { const e = s.parts[k]; e.id = s.id + '-' + k; e.story = s.id; e.part = k; if (!e.who) e.who = s.who || 'any'; CB.STORY_PARTS[e.id] = e; }
    }
  };
  const clock = p => p.history.length; // your matches so far
  // where a real player from a story is today
  CB.castStatus = function (W, p, c) {
    if (!c || c.id == null) return 'new';
    if (!W.players[c.id]) return 'gone';                                    // retired or let go
    if (W.aus.xi && W.aus.xi.includes(c.id)) return 'test';                 // in the Test side
    const st = W.states[p.team], home = st && st.squad.includes(c.id);
    if (home) return (st.xi || []).includes(c.id) ? 'team' : 'squad';       // your state: in the Shield side, or not
    return 'away';
  };
  const statusFits = (want, is) => [].concat(want).some(x => x === is || (x === 'here' && (is === 'team' || is === 'squad')) || (x === 'playing' && is !== 'gone'));
  function castStory(W, p, s, r) {
    const out = {}, used = new Set([p.id]);
    for (const [k, c] of Object.entries(s.cast || {})) {
      if (c.from === 'rivals' || c.from === 'mates') {
        let pool = c.from === 'mates' ? W.states[p.team].squad : CB.STATES.filter(x => x.id !== p.team).flatMap(x => W.states[x.id].squad);
        pool = pool.map(id => W.players[id]).filter(q => q && !q.user && !used.has(q.id));
        if (c.role) pool = pool.filter(CB.LIFE_WHO[c.role]);
        pool = pool.filter(q => c.young ? q.age <= Math.max(20, p.age - 3) && q.age <= 24 : c.old ? q.age >= p.age + 5 && q.age >= 28 && q.age <= 34 : c.from === 'rivals' || c.peer ? Math.abs(q.age - p.age) <= 3 : q.age <= 32);
        if (!pool.length) return null;
        const q = pick(r, pool); used.add(q.id); out[k] = { id: q.id, f: q.first, l: q.last };
      } else {
        const taken = new Set([p.last]);
        if (c.from === 'kin') {
          const g = CB.nameGroups('AUS').find(x => x.l.includes(p.last)) || CB.nameGroups('AUS')[0];
          const fs = g.f.filter(f => f !== p.first && !(CB.BANNED_NAMES || new Set()).has(f + ' ' + p.last)); out[k] = { f: pick(r, fs), l: p.last };
        } else { const n = CB.genName(r, c.nat || 'AUS', taken); out[k] = { f: n.first, l: n.last }; }
      }
    }
    return out;
  }
  const storyFits = (W, p, e, st, lv) => {
    if (!CB.lifeEligible(W, p, e, lv)) return false;
    if (e.has && ![].concat(e.has).every(x => st.f.includes(x))) return false;
    if (e.not && [].concat(e.not).some(x => st.f.includes(x))) return false;
    if (e.is) for (const k in e.is) if (!statusFits(e.is[k], CB.castStatus(W, p, st.c[k]))) return false;
    return true;
  };
  // the next part of a story that is due now, or null
  CB.storyDue = function (W, p, id, lv) {
    const st = p.stories[id], s = CB.STORIES[id];
    if (!s || !st || st.done || !st.n || st.at > clock(p)) return null;
    if (lv === 'county' && !s.abroad) return null;
    return st.n.map(k => s.parts[k]).find(e => e && storyFits(W, p, e, st, lv)) || null;
  };
  // which stories could begin now
  CB.storyOpeners = (W, p, lv) => Object.values(CB.STORIES).filter(s => !p.stories[s.id] && (lv !== 'county' || (s.lv || []).includes('county')) && CB.lifeEligible(W, p, s, lv) && CB.lifeEligible(W, p, s.parts['1'], lv));
  // carry the story on after a choice. o is the option, x the outcome it rolled (or the option itself).
  function advanceStory(W, p, e, o, x, r) {
    const st = p.stories && p.stories[e.story]; if (!st) return;
    for (const f of [o.set, x !== o && x.set]) if (f && !st.f.includes(f)) st.f.push(f);
    const next = x.next || o.next;
    st.k = (st.k || 0) + 1;
    if (!next) { p.stories[e.story] = { done: 1 }; return; }
    const wait = (x.next && x.wait) || o.wait || 8;
    st.n = [].concat(next); st.at = clock(p) + Math.max(2, Math.round(wait * (0.75 + 0.5 * r())));
  }
  CB.LIFE_WHO = {
    any: () => true,
    bat: p => ['open', 'top', 'mid', 'wk', 'ar'].includes(p.role),
    bowl: p => ['pace', 'spin', 'ar'].includes(p.role),
    pace: p => (p.role === 'pace' || p.role === 'ar') && !CB.isSpinner(p),
    spin: p => (p.role === 'spin' || p.role === 'ar') && CB.isSpinner(p),
    keep: p => p.role === 'wk',
    ar: p => p.role === 'ar',
  };
  CB.LIFE_NEED = {
    quiet: (W, p) => !!(p.lastMatch && p.lastMatch.quiet),
    big: (W, p) => !!(p.lastMatch && (p.lastMatch.runs >= 50 || p.lastMatch.wk >= 3)),
    capt: (W, p) => !!CB.isCaptain(W, p),
    fame: (W, p) => (p.fame || 0) >= 3,
    capped: (W, p) => p.st.test.m > 0,
    uncapped: (W, p) => p.st.test.m === 0,
    // sent down lately: Second XI after Shield cricket, or Shield after Tests (missing a match through injury doesn't count)
    dropped: (W, p) => {
      const up = { seconds: 0, shield: 1, test: 2 }, h = p.history.filter(x => x.lv !== 'county').slice(-9), now = h.length ? up[h[h.length - 1].lv] : 0;
      return !(p.inj > 0) && now < 2 && !(W.aus.xi || []).includes(p.id) && h.some(x => up[x.lv] > now) && h.slice(-1).every(x => up[x.lv] === now);
    },
  };
  // the country the user's last Test was played in, if it wasn't at home: 'IND', 'ENG', ...
  CB.touring = function (W, p) {
    const h = p.history[p.history.length - 1]; if (!h || h.lv !== 'test') return null;
    return Object.keys(CB.NATIONS).find(k => CB.NATIONS[k].venues.includes(h.venue)) || null;
  };
  CB.LIFE_LEVELS = ['seconds', 'shield', 'test', 'county'];
  // where the user is living right now: the level of his last match
  const lifeLevel = (W, p) => { const h = p.history[p.history.length - 1]; return h ? h.lv : 'seconds'; };
  CB.lifeEligible = function (W, p, e, lv) {
    if (e.who && !CB.LIFE_WHO[e.who](p)) return false;
    if (e.lv && !e.lv.includes(lv)) return false;
    if (e.age && (p.age < e.age[0] || p.age > e.age[1])) return false;
    if (e.need && !CB.LIFE_NEED[e.need](W, p)) return false;
    if (e.at && !e.at.includes(CB.touring(W, p))) return false;   // on tour in one of these countries
    return true;
  };
  // specific stories (your discipline, your situation) come up more often than generic ones
  const lifeWeight = e => (e.who && e.who !== 'any' ? 1.6 : 1) * (e.need ? 2 : 1) * (e.at ? 5 : 1) * (e.lv ? 1.3 : 1);

  const CITY = { NSW: 'Sydney', VIC: 'Melbourne', QLD: 'Brisbane', WA: 'Perth', SA: 'Adelaide', TAS: 'Hobart' };
  CB.lifeCtx = function (W, p, r, cast) {
    const known = new Set(Object.values(cast || {}).map(c => c.id).filter(x => x != null));
    const st = CB.stateById(p.team), lv = lifeLevel(W, p), nm = q => q.first + ' ' + q.last;
    const mates = W.states[p.team].squad.map(id => W.players[id]).filter(q => q && !q.user && !known.has(q.id));
    const others = CB.STATES.filter(s => s.id !== p.team), oppState = pick(r, others);
    const ser = W.season.series.find(s => s.xi && s.xi.includes(p.id)) || W.season.series.find(s => s.home) || W.season.series[0];
    const last = p.history[p.history.length - 1], met = lv === 'test' && last && Object.keys(CB.NATIONS).find(k => CB.NATIONS[k].name === last.vs || k === last.vs);
    const natId = CB.touring(W, p) || met || (ser ? ser.opp : 'ENG'), nation = CB.NATIONS[natId].name;
    const county = W.county ? CB.countyById(W.county.id) : (p.countyStints && p.countyStints.length ? CB.countyById(p.countyStints[p.countyStints.length - 1].id) : null);
    let rivals = W.states[oppState.id].squad.map(id => W.players[id]).filter(q => q && !known.has(q.id));
    if (lv === 'test') rivals = W.nations[natId].squad.map(id => W.players[id]).filter(q => q && !known.has(q.id));
    if (!p.coach) { const n = CB.genName(CB.rng((W.seed ^ (p.id * 7919)) >>> 0), 'AUS'); p.coach = n.first + ' ' + n.last; }
    const spin = CB.isSpinner(p), bowler = p.role === 'pace' || p.role === 'spin';
    const engName = () => { const n = CB.genName(r, 'ENG'); return n.first + ' ' + n.last; };
    const people = {};
    for (const [k, c] of Object.entries(cast || {})) { people[k] = c.f + ' ' + c.l; people[k + 'First'] = c.f; people[k + 'Last'] = c.l; }
    return Object.assign(people, {
      first: p.first, last: p.last, age: p.age, state: st.name, city: CITY[p.team], ground: st.ground,
      mate: mates.length ? nm(pick(r, mates)) : 'your roommate', mate2: mates.length ? nm(pick(r, mates)) : 'a teammate',
      rival: lv === 'county' ? engName() : rivals.length ? nm(pick(r, rivals)) : 'an opponent', coach: p.coach,
      county: county ? county.name : 'a county side', countyground: county ? county.ground : 'a county ground',
      opp: lv === 'test' ? nation : lv === 'county' ? pick(r, CB.COUNTIES.filter(c => !county || c.id !== county.id)).name : oppState.name,
      nation, skill: bowler ? 'bowling' : p.role === 'wk' ? 'keeping' : 'batting',
      weapon: spin ? 'revs' : 'pace', bowltype: spin ? 'spinner' : 'quick', niggle: p.bowls && !spin && p.role !== 'wk' ? 'side' : 'hamstring',
    });
  };
  const fill = (s, ctx) => String(s).replace(/\{(\w+)\}/g, (m, k) => ctx[k] != null ? ctx[k] : m);
  CB.lifeFill = fill;

  CB.seasonStartCareer = function (W) {
    const p = W.userId && W.players[W.userId]; if (!p) return;
    const r = CB.rngFor(W);
    p.lifeLeft = 3 + Math.floor(r() * 3);
    p.lifeSeen = p.lifeSeen || [];
    W.season.countyOffered = false;
  };
  // remaining user games this season (rough), for spreading 3-5 events across it
  function remainingGames(W, p) {
    const S = W.season, inTests = W.aus.xi.includes(p.id);
    return S.slots.slice(S.cursor).filter(s => s.type === 'dom' || s.type === 'county' || (s.type === 'test' && inTests)).length + 1;
  }
  CB.maybeLifeEvent = function (W) {
    const p = CB.user(W); if (!p) return null;
    if (p.lifeLeft == null) CB.seasonStartCareer(W);
    if (!p.lifeLeft) return null;
    const r = CB.rngFor(W);
    const prob = Math.min(1, p.lifeLeft / Math.max(1, remainingGames(W, p)) * 1.15);
    if (r() > prob) return null;
    const lv = lifeLevel(W, p);
    const tell = (e, cast) => { const ctx = CB.lifeCtx(W, p, r, cast); return { id: e.id, icon: e.icon, title: fill(e.title, ctx), text: fill(e.text, ctx), options: e.options.map(o => fill(o.t, ctx)), ctx }; };
    // a storyline first: one that is due, or now and then a new one (never more than three at once)
    if (Object.keys(CB.STORIES).length) {
      p.stories = p.stories || {};
      const open = Object.keys(p.stories).filter(id => !p.stories[id].done && CB.STORIES[id]);
      const due = open.map(id => ({ st: p.stories[id], e: CB.storyDue(W, p, id, lv) })).filter(x => x.e).sort((a, b) => a.st.at - b.st.at)[0];
      if (due && r() < 0.8) { p.lifeLeft--; return tell(due.e, due.st.c); }
      if (!due && open.length < 3 && r() < 0.22) {
        const s = CB.storyOpeners(W, p, lv);
        while (s.length) {
          const tot = s.reduce((a, e) => a + lifeWeight(e), 0); let u = r() * tot, i = 0;
          while (i < s.length - 1 && (u -= lifeWeight(s[i])) > 0) i++;
          const [q] = s.splice(i, 1), c = castStory(W, p, q, r);
          if (c) { p.stories[q.id] = { c, f: [], n: ['1'], at: clock(p) }; p.lifeLeft--; return tell(q.parts['1'], c); }
        }
      }
    }
    // a story is told once per career; only a very long career starts hearing the oldest ones again
    const pool = () => { const seen = new Set(p.lifeSeen); return CB.LIFE.filter(e => !seen.has(e.id) && CB.lifeEligible(W, p, e, lv)); };
    let cand = pool();
    if (!cand.length) { p.lifeSeen = p.lifeSeen.slice(Math.ceil(p.lifeSeen.length / 2)); cand = pool(); }
    if (!cand.length) return null;
    const tot = cand.reduce((a, e) => a + lifeWeight(e), 0);
    let u = r() * tot, e = cand[cand.length - 1];
    for (const x of cand) { u -= lifeWeight(x); if (u <= 0) { e = x; break; } }
    p.lifeLeft--; p.lifeSeen.push(e.id);
    return tell(e);
  };
  CB.resolveLifeEvent = function (W, id, choice, ctx) {
    const p = CB.user(W), e = CB.LIFE.find(x => x.id === id) || CB.STORY_PARTS[id], r = CB.rngFor(W);
    if (!e || !e.options[choice]) return { out: 'Life goes on.', chips: [] };  // a save from before this event was retired
    const o = e.options[choice];
    let fx = o.fx, out = o.out, got = o;
    if (o.roll) { let u = r(); for (const x of o.roll) { u -= x.p; if (u <= 0 || x === o.roll[o.roll.length - 1]) { fx = x.fx; out = x.out; got = x; break; } } }
    const chips = CB.applyFx(p, fx || {});
    const c = ctx || CB.lifeCtx(W, p, r, e.story && p.stories && p.stories[e.story] && p.stories[e.story].c);
    if (e.story) advanceStory(W, p, e, o, got, r);
    p.lifeLog = (p.lifeLog || []).concat({ y: W.season.year, t: fill(e.title, c), c: fill(o.t, c) }).slice(-60);
    return { out: fill(out || '', c), chips };
  };
  // pseudo-attributes spread across a discipline
  const SPREAD = { BAT: { DEF: 0.45, CON: 0.4, PACE: 0.35, SPIN: 0.35, ATT: 0.25 }, BOWL: { ACC: 0.55, STK: 0.45, CRA: 0.5 } };
  function mainSpread(p) {
    if (p.role === 'pace' || p.role === 'spin') return { BOWL: 1 };
    if (p.role === 'ar') return { BAT: 0.6, BOWL: 0.6 };
    if (p.role === 'wk') return { BAT: 0.8, KEEP: 0.5 };
    return { BAT: 1 };
  }
  CB.applyFx = function (p, fx) {
    const chips = [];
    if (fx.form) {
      const f = typeof fx.form === 'number' ? (fx.form > 0 ? { bat: -0.05, bowl: 0.04, n: fx.form } : { bat: 0.06, bowl: -0.05, n: -fx.form }) : fx.form;
      p.form = { bat: f.bat || 0, bowl: f.bowl || 0, n: f.n || 1 };
      const good = (f.bat || 0) < 0 || (f.bowl || 0) > 0;
      chips.push(good ? `🔥 Confidence up (next ${p.form.n > 1 ? p.form.n + ' games' : 'game'})` : `📉 Off your game (next ${p.form.n > 1 ? p.form.n + ' games' : 'game'})`);
    }
    if (fx.energy) { p.energyBonus = (p.energyBonus || 0) + fx.energy; chips.push(fx.energy > 0 ? `⚡ +${fx.energy} energy next session` : `🪫 ${fx.energy} energy next session`); }
    if (fx.attr) {
      const flat = {}, labels = [];
      const add = (k, d) => { flat[k] = (flat[k] || 0) + d; };
      for (const [k, d] of Object.entries(fx.attr)) {
        if (k === 'MAIN') {
          for (const [g, w] of Object.entries(mainSpread(p))) {
            if (SPREAD[g]) for (const [a, x] of Object.entries(SPREAD[g])) add(a, d * w * x); else add(g, d * w);
            labels.push([g, d]);
          }
        } else if (SPREAD[k]) { for (const [a, x] of Object.entries(SPREAD[k])) add(a, d * x); labels.push([k, d]); }
        else { add(k, d); labels.push([k, d]); }
      }
      // gains are soft-capped by potential: life can polish a player, not make a different one
      for (const [k, d] of Object.entries(flat)) p.a[k] = clamp(p.a[k] + (d > 0 ? d * clamp((p.caps[k] + 4 - p.a[k]) / 8, 0.15, 1) : d), 0, 100);
      for (const [k, d] of labels) chips.push(chipFor(k, d, p));
    }
    if (fx.cap) for (const [k, d] of Object.entries(fx.cap)) {
      const keys = k === 'MAIN' ? Object.keys(mainSpread(p)).flatMap(g => SPREAD[g] ? Object.keys(SPREAD[g]) : [g]) : SPREAD[k] ? Object.keys(SPREAD[k]) : [k];
      for (const a of keys) p.caps[a] = clamp(p.caps[a] + d * (keys.length > 1 ? 0.6 : 1), 0, 99);
      chips.push('🌱 New ceiling: ' + (k === 'MAIN' ? 'your ' + (p.role === 'pace' || p.role === 'spin' ? 'bowling' : 'game') : nameFor(k, p)));
    }
    if (fx.bias) { p.bias = clamp((p.bias || 0) + fx.bias, -4, 4); chips.push(fx.bias > 0 ? '📋 Selectors noticed' : '📋 Selectors unimpressed'); }
    if (fx.fame) { p.fame = (p.fame || 0) + fx.fame; chips.push(fx.fame > 0 ? '⭐ Profile up' : '⭐ Profile down'); }
    if (fx.inj) { p.inj = Math.max(p.inj || 0, fx.inj); p.injName = p.injName || 'precaution'; chips.push(`🩹 Miss ${fx.inj} game${fx.inj > 1 ? 's' : ''}`); }
    if (fx.rest) { p.rest = (p.rest || 0) + fx.rest; chips.push('🛌 Fresher body'); }
    CB.refresh(p);
    return [...new Set(chips.filter(Boolean))];
  };
  function nameFor(k, p) { if (k === 'BAT') return 'batting'; if (k === 'BOWL') return 'bowling'; const f = CB.FOCUS.find(x => x.id === k); return f ? CB.focusLabel(f, p).name.toLowerCase() : k; }
  function chipFor(k, d, p) {
    const up = d > 0 ? ' ↑' : ' ↓';
    if (k === 'BAT') return '🏏 Batting' + up;
    if (k === 'BOWL') return '🎯 Bowling' + up;
    const f = CB.FOCUS.find(x => x.id === k); if (!f) return k + up;
    const l = CB.focusLabel(f, p); return l.icon + ' ' + l.name + up;
  }

  // ---------------------------------------------------------------- county stint offers
  // After the Shield season, a state regular who isn't in the Test side may be wanted by a county.
  CB.countyOfferDue = function (W) {
    const p = CB.user(W), S = W.season; if (!p || S.countyOffered || W.county) return null;
    const next = S.slots[S.cursor];
    const shieldLeft = S.slots.slice(S.cursor).some(s => s.type === 'dom');
    if (!next || shieldLeft || next.day < 175) return null;
    if (W.aus.xi.includes(p.id) && S.series.some(s => s.tag === 'winter')) return null;   // touring with Australia
    S.countyOffered = true;
    const played = p.history.filter(h => h.y === S.year && (h.lv === 'shield' || h.lv === 'test')).length;
    if (p.age < 19 || p.age > 35 || played < 3) return null;
    const r = CB.rngFor(W);
    if (r() > 0.7) return null;
    const cs = CB.COUNTIES.slice().sort(() => r() - 0.5).slice(0, 2);
    return { counties: cs.map(c => c.id) };
  };
})(typeof window !== 'undefined' ? window : globalThis);
