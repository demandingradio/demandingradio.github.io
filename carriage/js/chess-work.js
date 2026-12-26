// Carriage: thinks of the train's next move at chess, in a worker, so the picture goes on while it does. Started by
// use-games.js; the thinking is chess.js's. In: { id, s: the position, depth }. Out: { ready } once it's loaded, then
// { id, move }, or { id, error }.
import { best } from './chess.js';

onmessage = ({ data: { id, s, depth } }) => {
  try { postMessage({ id, move: best(s, depth) }); } catch (e) { postMessage({ id, error: String((e && e.message) || e) }); }
};
postMessage({ ready: true });
