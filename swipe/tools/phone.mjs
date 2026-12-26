// An invisible Chrome that behaves like a phone, for photographs and checks.
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const UA = 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36';
export const sleep = ms => new Promise(r => setTimeout(r, ms));
let browser = null; // one Chrome for all of them, and every phone in it is a new one with nothing saved
async function chrome() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'swipe-chrome-'));
  const proc = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${dir}`, '--no-first-run', '--mute-audio', '--enable-unsafe-swiftshader', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const ws = await new Promise((ok, no) => { let t = ''; const to = setTimeout(() => { proc.kill(); no(new Error('Chrome did not start')); }, 60000); proc.stderr.on('data', d => { t += d; const m = t.match(/ws:\/\/[^\s]+/); if (m) { clearTimeout(to); ok(m[0]); } }); });
  const sock = new WebSocket(ws); await new Promise(r => { sock.onopen = r; }); let n = 0; const waiting = new Map(); sock.onmessage = e => { const m = JSON.parse(e.data), p = waiting.get(m.id); if (p) { waiting.delete(m.id); m.error ? p.no(new Error(m.error.message)) : p.ok(m.result); } };
  return { host: new URL(ws).host, ask: (method, params = {}) => new Promise((ok, no) => { waiting.set(++n, { ok, no }); sock.send(JSON.stringify({ id: n, method, params })); }), stop: async () => { proc.kill(); await sleep(300); try { fs.rmSync(dir, { recursive: true, force: true }); } catch { /* still letting go */ } } };
}
/** Shuts the Chrome behind them all, when everything is done. */
export const finish = async () => { const b = await browser; browser = null; await b?.stop(); };
export async function phone({ w = 390, h = 780, dpr = 2, mobile = true } = {}) {
  const b = await (browser ??= chrome()), { browserContextId } = await b.ask('Target.createBrowserContext'), { targetId } = await b.ask('Target.createTarget', { url: 'about:blank', browserContextId, width: w, height: h, newWindow: true });
  const sock = new WebSocket(`ws://${b.host}/devtools/page/${targetId}`); await new Promise(r => { sock.onopen = r; });
  let n = 0; const waiting = new Map(), errors = [];
  sock.onmessage = e => { const m = JSON.parse(e.data); if (m.id) { const p = waiting.get(m.id); waiting.delete(m.id); m.error ? p.no(new Error(m.error.message)) : p.ok(m.result); } else if (m.method === 'Runtime.exceptionThrown') errors.push((m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text).slice(0, 300) + ' @ ' + (m.params.exceptionDetails.url ?? '')); else if (m.method === 'Page.javascriptDialogOpening') send('Page.handleJavaScriptDialog', { accept: true }); };
  const send = (method, params = {}) => new Promise((ok, no) => { waiting.set(++n, { ok, no }); sock.send(JSON.stringify({ id: n, method, params })); });
  await send('Runtime.enable'); await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: dpr, mobile });
  if (mobile) { await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 }); await send('Emulation.setUserAgentOverride', { userAgent: UA }); }
  const touch = (type, pts) => send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id, radiusX: 6, radiusY: 6, force: 1 })) });
  return {
    send, errors, sleep, touch,
    run: async js => { const r = await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true, replMode: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text); return r.result.value; },
    go: async (u, wait = 1200) => { await send('Page.navigate', { url: u }); await sleep(wait); },
    tap: async (x, y) => { await touch('touchStart', [[x, y]]); await sleep(50); await touch('touchEnd', []); await sleep(60); },
    drag: async (a, b, c, d, ms = 200) => { await touch('touchStart', [[a, b]]); const k = Math.max(4, Math.round(ms / 16)); for (let i = 1; i <= k; i++) { await touch('touchMove', [[a + (c - a) * i / k, b + (d - b) * i / k]]); await sleep(ms / k); } await touch('touchEnd', []); },
    shot: async (f, quality) => { const r = await send('Page.captureScreenshot', quality ? { format: 'jpeg', quality } : { format: 'png' }); fs.writeFileSync(f, Buffer.from(r.data, 'base64')); },
    close: async () => { sock.close(); await b.ask('Target.disposeBrowserContext', { browserContextId }).catch(() => {}); },
  };
}
