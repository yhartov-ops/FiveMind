// קרח: אבנים מחליקות עד שהן נתקלות במשהו
const Ice = (() => {
  const D = [[-1, 0], [0, 1], [1, 0], [0, -1]];
  function slide(n, w, ps, k, d) { let r = (ps[k] / n) | 0, c = ps[k] % n; for (;;) { const y = r + D[d][0], x = c + D[d][1]; if (y < 0 || x < 0 || y >= n || x >= n) break; const j = y * n + x; if (w[j] === '#' || ps.includes(j)) break; r = y; c = x; } return r * n + c; }
  // BFS. goal<0: מחזיר מרחק מינימלי לכל תא של האבן הראשית
  function bfs(n, w, ps, goal) {
    const N = n * n, K = ps.length, size = N ** K, par = new Int32Array(size).fill(-2), mv = new Uint8Array(size), enc = a => a.reduce((s, x) => s * N + x, 0), dec = s => { const a = []; for (let k = K - 1; k >= 0; k--) { a[k] = s % N; s = (s / N) | 0; } return a; };
    const s0 = enc(ps); par[s0] = -1; let cur = [s0], dist = 0; const best = new Map([[ps[0], [0, s0]]]);
    const path = s => { const o = []; while (par[s] !== -1) { o.push([mv[s] >> 2, mv[s] & 3]); s = par[s]; } return o.reverse(); };
    if (goal >= 0 && ps[0] === goal) return [];
    while (cur.length) { const nx = []; dist++;
      for (const s of cur) { const a = dec(s); for (let k = 0; k < K; k++) for (let d = 0; d < 4; d++) { const t = slide(n, w, a, k, d); if (t === a[k]) continue; const o = a[k]; a[k] = t; const e = enc(a); a[k] = o; if (par[e] !== -2) continue; par[e] = s; mv[e] = k * 4 + d; nx.push(e); if (k === 0) { if (t === goal) return path(e); if (!best.has(t)) best.set(t, [dist, e]); } } }
      cur = nx; }
    return goal >= 0 ? null : { best, path };
  }
  return { D, slide, bfs };
})();
if (typeof module !== 'undefined') module.exports = Ice;
