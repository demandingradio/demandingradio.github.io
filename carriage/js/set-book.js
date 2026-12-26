// Carriage: fetches a library book and sets it in pages, in a worker, so the train doesn't stop while a long novel is set.
// Started by library.js. How a book is set is reader.js's, the same as on the page; the widths of some of its words go
// back too, for the page to check against its own letters.
// In: { id, url, meta }. Out: { ready } once it's loaded, then { id, L (the book, packed by reader.js), widths }, or { id, error }.
import { bookText, layout, pack, someWidths } from './reader.js';

onmessage = async ({ data: { id, url, meta } }) => {
  try {
    const L = pack(layout(await bookText(url), meta));
    postMessage({ id, L, widths: someWidths() }, [L.lines.buffer]);
  } catch (e) { postMessage({ id, error: String((e && e.message) || e) }); }
};
postMessage({ ready: true });
