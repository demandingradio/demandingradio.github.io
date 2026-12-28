// Carriage: your money. Whole pounds, kept in localStorage 'carriage_purse' (don't rename it). What you've put on the poker table is kept beside it, so
// that if the page closes in the middle of a hand it's back in your pocket next time. When you're short, Mina the purser cashes you a cheque, once a day.
const SAVE = 'carriage_purse', START = 200, CHEQUE = 100;
const css = '#you .cash { margin-top: 5px; font-size: 13px; color: #d9c79c; font-variant-numeric: tabular-nums; } #you .cash.up { color: #b9dc9a; } #you .cash.down { color: #e39a7c; }';
export const pounds = (n) => '£' + Math.round(n).toLocaleString('en');

export function makePurse() {
  let kept = { cash: START, table: 0, cheque: 0 }; try { kept = { ...kept, ...JSON.parse(localStorage.getItem(SAVE)) }; } catch (e) { /* a new purse */ }
  if (!(kept.cash >= 0)) kept.cash = START; if (kept.table > 0) { kept.cash += kept.table; } kept.table = 0;
  const save = () => { try { localStorage.setItem(SAVE, JSON.stringify(kept)); } catch (e) { /* no room to keep it */ } };
  document.head.appendChild(Object.assign(document.createElement('style'), { textContent: css }));
  const box = document.createElement('div'); box.className = 'cash'; { const you = document.getElementById('you'), bar = you && you.querySelector('.bar'); if (bar) bar.after(box); }
  let t = 0; const show = (way) => { box.textContent = pounds(kept.cash); if (!way) return; box.classList.remove('up', 'down'); box.classList.add(way); clearTimeout(t); t = setTimeout(() => box.classList.remove('up', 'down'), 1600); };
  const change = (n) => { if (!n) return; kept.cash = Math.max(0, Math.round(kept.cash + n)); save(); show(n > 0 ? 'up' : 'down'); };
  show();
  return {
    get cash() { return kept.cash; }, can: (n) => kept.cash >= n, pounds,
    pay(n) { if (kept.cash < n) return false; change(-n); return true; }, earn: (n) => change(n),
    // what's yours on the poker table: put(n) takes it out of your pocket (or gives it back); at(n) says how much it's become
    put(n) { if (kept.cash < n) return false; kept.table += n; change(-n); save(); return true; }, at(n) { kept.table = Math.max(0, n); save(); },
    take() { const n = kept.table; kept.table = 0; if (n) change(n); else save(); return n; }, get table() { return kept.table; },
    // a cheque: one a day
    cheque(day) { if (kept.cheque === day) return 0; kept.cheque = day; change(CHEQUE); return CHEQUE; }, chequed: (day) => kept.cheque === day, CHEQUE,
  };
}
