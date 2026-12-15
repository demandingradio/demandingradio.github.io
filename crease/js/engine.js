/* Crease — folding engine.
 *
 * A sheet is a set of grid cells. Each board position holds a stack of
 * layers (bottom → top). A layer is a 2-char string: [up colour, down colour].
 * A fold picks a crease (a grid line) and a side; every layer on that side is
 * mirrored across the crease, flipped over (up/down swap), and its stack is
 * reversed and laid on top of whatever is already there.
 *
 * Stones sit on fixed board positions: paper under a stone can't be lifted,
 * and nothing can be folded on top of a stone.
 *
 * Works in the browser (window.Crease) and in node (module.exports).
 */
(function (root) {
  'use strict';

  const K = (x, y) => x + ',' + y;
  const P = (k) => { const i = k.indexOf(','); return [+k.slice(0, i), +k.slice(i + 1)]; };

  /* ---------- construction ---------- */

  // spec: { front: ["cc.", ...], back: ["ii.", ...] | "i", stones: [[x,y]] }
  // '.' = no paper. back may be a single colour char for a uniform back.
  function fromSpec(spec) {
    const cells = new Map();
    spec.front.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const f = row[x];
        if (f === '.' || f === ' ') continue;
        let b;
        if (typeof spec.back === 'string' && spec.back.length === 1) b = spec.back;
        else if (spec.back) b = spec.back[y][x];
        else b = f;
        cells.set(K(x, y), [f + b]);
      }
    });
    const stones = new Set((spec.stones || []).map(([x, y]) => K(x, y)));
    return { cells, stones };
  }

  function clone(s) {
    const cells = new Map();
    for (const [k, v] of s.cells) cells.set(k, v.slice());
    return { cells, stones: s.stones };
  }

  function bounds(s) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const k of s.cells.keys()) {
      const [x, y] = P(k);
      if (x < x0) x0 = x; if (y < y0) y0 = y;
      if (x > x1) x1 = x; if (y > y1) y1 = y;
    }
    return { x0, y0, x1, y1, w: x1 - x0 + 1, h: y1 - y0 + 1 };
  }

  /* ---------- folding ---------- */

  // axis 'x' → vertical crease at x = line (between columns line-1 and line).
  // axis 'y' → horizontal crease at y = line.
  // side -1 → the flap is everything below the line (x < line), +1 → x >= line.
  function mirror(axis, line, x, y) {
    return axis === 'x' ? [2 * line - 1 - x, y] : [x, 2 * line - 1 - y];
  }

  function onFlap(axis, line, side, x, y) {
    const c = axis === 'x' ? x : y;
    return side < 0 ? c < line : c >= line;
  }

  // Returns null if legal, otherwise a reason string.
  function check(s, axis, line, side) {
    let flap = 0, stay = 0;
    for (const k of s.cells.keys()) {
      const [x, y] = P(k);
      if (onFlap(axis, line, side, x, y)) {
        flap++;
        if (s.stones.has(k)) return 'pinned';
        const [mx, my] = mirror(axis, line, x, y);
        if (s.stones.has(K(mx, my))) return 'blocked';
      } else stay++;
    }
    if (!flap || !stay) return 'empty';
    return null;
  }

  function fold(s, axis, line, side) {
    const out = new Map();
    const moving = [];
    for (const [k, stack] of s.cells) {
      const [x, y] = P(k);
      if (onFlap(axis, line, side, x, y)) moving.push([x, y, stack]);
      else out.set(k, stack.slice());
    }
    for (const [x, y, stack] of moving) {
      const [mx, my] = mirror(axis, line, x, y);
      const mk = K(mx, my);
      const dest = out.get(mk) || [];
      for (let i = stack.length - 1; i >= 0; i--) {
        const L = stack[i];
        dest.push(L[1] + L[0]);
      }
      out.set(mk, dest);
    }
    return { cells: out, stones: s.stones };
  }

  // Every legal fold from this state: [{axis, line, side}]
  function moves(s) {
    const b = bounds(s);
    const list = [];
    for (let line = b.x0 + 1; line <= b.x1; line++)
      for (const side of [-1, 1])
        if (!check(s, 'x', line, side)) list.push({ axis: 'x', line, side });
    for (let line = b.y0 + 1; line <= b.y1; line++)
      for (const side of [-1, 1])
        if (!check(s, 'y', line, side)) list.push({ axis: 'y', line, side });
    return list;
  }

  /* ---------- reading the result ---------- */

  function top(stack) { return stack[stack.length - 1][0]; }

  // Vellum: R, Y, B are see-through coloured paper (same colour both sides).
  // Looking down a stack, the vellum layers above the first opaque layer mix.
  const VELLUM = { R: 1, Y: 2, B: 4 };
  const MIX = { 1: 'v', 2: 'y', 4: 'b', 3: 'n', 6: 'g', 5: 'p', 7: 'k' };
  const isVellum = (ch) => VELLUM[ch] !== undefined;
  // colour seen looking down at a stack (faces given by layer[0] = up)
  function see(stack) {
    let mask = 0;
    for (let i = stack.length - 1; i >= 0; i--) {
      const ch = stack[i][0];
      if (isVellum(ch)) { mask |= VELLUM[ch]; continue; }
      return mask ? MIX[mask] : ch;
    }
    return MIX[mask];
  }
  // colour seen looking up at the underside of a stack (as it shows once turned over)
  function seeUnder(stack) {
    let mask = 0;
    for (let i = 0; i < stack.length; i++) {
      const ch = stack[i][1];
      if (isVellum(ch)) { mask |= VELLUM[ch]; continue; }
      return mask ? MIX[mask] : ch;
    }
    return MIX[mask];
  }
  const allVellum = (stack) => stack.every((L) => isVellum(L[0]));

  // What you see from above, as rows of chars ('.' = bare table),
  // cropped to the paper's bounding box. Translation-free.
  function visibleRows(s) {
    const b = bounds(s);
    const rows = [];
    for (let y = b.y0; y <= b.y1; y++) {
      let r = '';
      for (let x = b.x0; x <= b.x1; x++) {
        const st = s.cells.get(K(x, y));
        r += st && st.length ? see(st) : '.';
      }
      rows.push(r);
    }
    return rows;
  }
  function visibleKey(s) { return visibleRows(s).join('/'); }

  // Full state key (hidden layers matter for later folds).
  function stateKey(s) {
    const b = s.stones.size ? { x0: 0, y0: 0 } : bounds(s);
    const parts = [];
    for (const [k, st] of s.cells) {
      const [x, y] = P(k);
      parts.push((x - b.x0) + ',' + (y - b.y0) + ':' + st.join(''));
    }
    parts.sort();
    return parts.join('|');
  }

  function maxLayers(s) {
    let m = 0;
    for (const st of s.cells.values()) if (st.length > m) m = st.length;
    return m;
  }

  /* ---------- search ---------- */

  // Breadth-first over fold sequences. Returns Map visibleKey → {depth, path}
  // for the first (shortest) way each visible result is reached.
  function explore(start, maxDepth, cap) {
    cap = cap || 2e6;
    const seen = new Set([stateKey(start)]);
    const results = new Map();
    results.set(visibleKey(start), { depth: 0, path: [], ways: 1 });
    let frontier = [{ s: start, path: [] }];
    for (let d = 1; d <= maxDepth && frontier.length; d++) {
      const next = [];
      for (const node of frontier) {
        for (const m of moves(node.s)) {
          const s2 = fold(node.s, m.axis, m.line, m.side);
          const sk = stateKey(s2);
          const vk = visibleKey(s2);
          const r = results.get(vk);
          if (r && r.depth === d) r.ways++;
          if (seen.has(sk)) continue;
          seen.add(sk);
          const path = node.path.concat([m]);
          if (!r) results.set(vk, { depth: d, path, ways: 1 });
          next.push({ s: s2, path });
          if (seen.size > cap) return results;
        }
      }
      frontier = next;
    }
    return results;
  }

  // Shortest fold sequence from s to a state whose view equals targetKey.
  // Iterative deepening with a state cache. null = no way within maxDepth;
  // undefined = gave up (budget spent) without knowing.
  function solve(s, targetKey, maxDepth, budget) {
    if (visibleKey(s) === targetKey) return [];
    budget = budget || 400000;
    let spent = 0, over = false;
    for (let limit = 1; limit <= maxDepth; limit++) {
      const best = new Map();
      const path = [];
      const dfs = (st, depth) => {
        if (++spent > budget) { over = true; return false; }
        if (depth === limit) return visibleKey(st) === targetKey;
        const sk = stateKey(st);
        const prev = best.get(sk);
        if (prev !== undefined && prev <= depth) return false;
        best.set(sk, depth);
        for (const m of moves(st)) {
          path.push(m);
          if (dfs(fold(st, m.axis, m.line, m.side), depth + 1)) return true;
          path.pop();
        }
        return false;
      };
      if (dfs(s, 0)) return path.slice();
      if (over) return undefined; // ran out of time: unknown
    }
    return null;
  }

  const api = {
    K, P, fromSpec, clone, bounds, check, fold, moves, mirror, onFlap,
    top, see, seeUnder, isVellum, allVellum, visibleRows, visibleKey, stateKey, maxLayers, explore, solve,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Crease = api;
})(typeof window !== 'undefined' ? window : globalThis);
