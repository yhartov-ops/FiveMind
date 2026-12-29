// קרן אור. כל תא הוא שני תווים: .. ריק, ## קיר, M0/M1 מראה, P0/P1 מפצל, Sx מקור, Tm מטרה
const Beam = (() => {
  const D = [[-1, 0], [0, 1], [1, 0], [0, -1]], REF = [[1, 0, 3, 2], [3, 2, 1, 0]];
  const parse = s => s.match(/../g);
  const src = t => { const v = t.charCodeAt(1) - 97; return { col: 1 << (v >> 2), dir: v & 3 }; };
  const turn = t => t[0] === 'M' || t[0] === 'P';
  // ori[i]: 0 זה / , 1 זה \ . אם חסר, מוחזר need
  function trace(n, T, ori) {
    const seg = [], got = {}, seen = new Set(), q = [];
    T.forEach((t, i) => { if (t[0] === 'S') { const s = src(t); q.push([i, s.dir, s.col]); } });
    while (q.length) { let [i, d, c] = q.pop();
      for (;;) { const k = i * 32 + d * 8 + c; if (seen.has(k)) break; seen.add(k);
        const r = ((i / n) | 0) + D[d][0], x = i % n + D[d][1];
        if (r < 0 || x < 0 || r >= n || x >= n) { seg.push([i, d, c, -1]); break; }
        const j = r * n + x, t = T[j]; seg.push([i, d, c, j]);
        if (t === '##' || t[0] === 'S') break;
        if (t[0] === 'T') { got[j] = (got[j] || 0) | c; break; }
        if (turn(t)) { if (ori[j] === undefined) return { need: j }; if (t[0] === 'P') q.push([j, d, c]); d = REF[ori[j]][d]; }
        i = j; } }
    return { seg, got };
  }
  const ok = (T, got) => T.every((t, i) => t[0] !== 'T' || got[i] === +t[1]);
  // סריקת כל האפשרויות: רק מראות שהאור באמת פוגע בהן נספרות
  function search(n, T, cap = 1e5) { let leaves = 0; const sols = []; const o = {};
    (function go() { if (leaves > cap || sols.length > 1) return; const r = trace(n, T, o); if (r.need === undefined) { leaves++; if (ok(T, r.got)) sols.push({ ...o }); return; } for (const v of [0, 1]) { o[r.need] = v; go(); } delete o[r.need]; })();
    return { leaves, sols }; }
  return { D, REF, parse, src, turn, trace, ok, search };
})();
if (typeof module !== 'undefined') module.exports = Beam;
