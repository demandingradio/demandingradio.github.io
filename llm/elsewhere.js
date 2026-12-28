// Made by speak/build.mjs in the llm dev folder. Don't edit it here.
// Carriage: sums done elsewhere. A long sum on the page's own thread stops the picture, so it's handed to a worker (a second
// thread): ask(what) promises its answer. If a worker can't start, or its sum goes wrong, the promise is refused, and whoever
// asked does the sum here instead. Used for setting a library book in pages (set-book.js) and for the chess (chess-work.js).
// The worker's made when it's first asked something, and sent away when nobody has asked for a while.

// file: the worker, beside this one. It says { ready } once it's loaded; it's sent { id, ...what }, and sends back
// { id, ...its answer }, or { id, error }. slow: how long to wait for that first word (its file may be stuck on the way)
export function elsewhere(file, idle = 20000, slow = 8000) {
  let worker = null, n = 0, off = 0, late = 0;
  const waiting = new Map();
  function stop(why = 'it was stopped') {
    clearTimeout(off);
    clearTimeout(late);
    if (worker) worker.terminate();
    worker = null;
    const all = [...waiting.values()];
    waiting.clear();
    for (const q of all) q.no(new Error(why));
  }
  function start() {
    const w = worker = new Worker(new URL(file, import.meta.url), { type: 'module' });
    w.onmessage = ({ data }) => {
      if (w !== worker) return;
      if (data.ready) {
        clearTimeout(late);
        return;
      }
      const q = waiting.get(data.id);
      waiting.delete(data.id);
      if (!waiting.size) off = setTimeout(() => stop(), idle);
      if (!q) return;
      if (data.error) q.no(new Error(data.error));
      else q.yes(data);
    };
    w.onerror = () => { if (w === worker) stop('the worker would not start'); };
    late = setTimeout(() => stop('the worker never came'), slow);
  }
  return {
    ask(what) {
      clearTimeout(off);
      return new Promise((yes, no) => {
        if (!worker) start();
        waiting.set(++n, { yes, no });
        worker.postMessage({ id: n, ...what });
      });
    },
    stop,
  };
}
