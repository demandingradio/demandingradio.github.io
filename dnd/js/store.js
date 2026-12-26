// Saves live only on this phone (localStorage), with export/import for backups.

// Test mode (?mock) keeps its own saves so it never mixes with real games.
const P = new URLSearchParams(location.search).has('mock') ? 'dndmock.' : 'dnd.';
const K_SETTINGS = P + 'settings';
const K_INDEX = P + 'index';
const K_CURRENT = P + 'current';
const kCamp = (id) => P + 'c.' + id;

const get = (k, fallback) => { try { const v = localStorage.getItem(k); return v == null ? fallback : JSON.parse(v); } catch (_) { return fallback; } };
const set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { console.warn('save failed', e); return false; } };

export const DEFAULT_SETTINGS = {
  apiKey: '', effort: 'low', showLuck: true, credit: 30, nightlyCap: 0, textSize: 'm', readAloud: false,
  spent: 0, spentDay: '', spentToday: 0,
};
export function loadSettings() { return { ...DEFAULT_SETTINGS, ...get(K_SETTINGS, {}) }; }
export function saveSettings(s) { set(K_SETTINGS, s); }

export function addSpend(settings, camp, cost) {
  if (!cost) return;
  const today = new Date().toDateString();
  if (settings.spentDay !== today) { settings.spentDay = today; settings.spentToday = 0; }
  settings.spent += cost; settings.spentToday += cost;
  saveSettings(settings);
  if (camp) {
    camp.spend.total += cost;
    camp.spend.days[camp.day] = (camp.spend.days[camp.day] || 0) + cost;
  }
}
export function spentToday(settings) { return settings.spentDay === new Date().toDateString() ? settings.spentToday : 0; }

export function listCampaigns() { return get(K_INDEX, []); }
export function currentId() { return get(K_CURRENT, null); }
export function loadCampaign(id) { return id ? get(kCamp(id), null) : null; }
export function saveCampaign(camp) {
  camp.updated = Date.now();
  const ok = set(kCamp(camp.id), camp);
  const idx = listCampaigns().filter((c) => c.id !== camp.id);
  const p = camp.party[0];
  idx.unshift({ id: camp.id, title: camp.title, who: p ? `${p.name}, ${p.race} ${p.cls} ${p.level}` : '', day: camp.day, updated: camp.updated });
  set(K_INDEX, idx);
  set(K_CURRENT, camp.id);
  return ok;
}
export function setCurrent(id) { set(K_CURRENT, id); }
export function deleteCampaign(id) {
  try { localStorage.removeItem(kCamp(id)); } catch (_) {}
  set(K_INDEX, listCampaigns().filter((c) => c.id !== id));
  if (currentId() === id) set(K_CURRENT, null);
}

export function exportAll() {
  const camps = listCampaigns().map((c) => loadCampaign(c.id)).filter(Boolean);
  return JSON.stringify({ app: 'dnd-mondayjeffrey', v: 1, exported: new Date().toISOString(), campaigns: camps }, null, 0);
}
export function importAll(text) {
  const data = JSON.parse(text);
  if (!data || !Array.isArray(data.campaigns)) throw new Error('Not a D&D backup file');
  let n = 0;
  for (const c of data.campaigns) { if (c && c.id && c.party) { saveCampaign(c); n++; } }
  return n;
}

export async function askPersistence() {
  try { if (navigator.storage && navigator.storage.persist) await navigator.storage.persist(); } catch (_) {}
}
