// Outback: where the notes are kept: a drawer of their own in the browser, so their pictures can never crowd out the farm. If there’s no drawer (a private window), they last until the page is shut.
P.parts.notes.keeping = (pad) => {
  const N = { on: false, list: [] };

  let drawer = null;

  const open = new Promise((done) => {
      try {
        const q = indexedDB.open(P.STORE.notes, 1);
        q.onupgradeneeded = () => q.result.createObjectStore('notes', { keyPath: 'id' });
        q.onsuccess = () => done((drawer = q.result));
        q.onerror = q.onblocked = () => done(null);
      } catch {
        done(null);
      }
    }),
    // do something in the drawer, and wait till it's really done
    ask = (how, f) =>
      open.then(
        () =>
          new Promise((done) => {
            if (!drawer) return done(null);
            try {
              const t = drawer.transaction('notes', how),
                q = f(t.objectStore('notes'));
              t.oncomplete = () => done(q.result === undefined ? true : q.result);
              t.onerror = t.onabort = () => done(null);
            } catch {
              done(null);
            }
          }),
      );

  N.ready = ask('readonly', (d) => d.getAll()).then((L) => {
    if (Array.isArray(L)) N.list = L.concat(N.list).sort((a, b) => a.id - b.id);
  });
  N.add = (q) => {
    N.list.push(q);
    return ask('readwrite', (d) => d.put(q));
  };
  N.drop = (id) => {
    N.list = N.list.filter((q) => q.id !== id);
    return ask('readwrite', (d) => d.delete(id));
  };
  N.clear = () => {
    N.list = [];
    return ask('readwrite', (d) => d.clear());
  };

  Object.assign(pad, { N });
};
