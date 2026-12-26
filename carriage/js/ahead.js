// Carriage: things asked for the moment the page opens, so they come down the line while the train is being built, and not
// one after another as each is wanted. ask(url) sends for a file; bytes(url) and json(url) hand it over when it's wanted
// (and send for it then, if nobody had, or if it didn't come).
const coming = new Map(), key = (url) => new URL(url, location.href).href;
const send = async (url) => { const r = await fetch(url); if (!r.ok) throw new Error(url + ' ' + r.status); return r.arrayBuffer(); };
export function ask(...urls) { for (const u of urls) if (!coming.has(key(u))) { const p = send(u); p.catch(() => {}); coming.set(key(u), p); } }
export async function bytes(url) {
  const k = key(url), p = coming.get(k); coming.delete(k);        // (each is handed over once and let go)
  if (p) try { return await p; } catch { /* once more, below */ }
  return send(url);
}
export const json = async (url) => JSON.parse(new TextDecoder().decode(await bytes(url)));
