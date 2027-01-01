// סוקובן: '#' קיר, '_' רצפה, '.' מטרה, '$' ארגז, '*' ארגז על מטרה, '@' דמות, '+' דמות על מטרה
const Sok = (() => {
  function parse(v) { const [s, p] = v.split('|'), n = Math.sqrt(s.length), w = [], g = [], b = []; let me = 0; [...s].forEach((c, i) => { w.push(c === '#' ? 1 : 0); if ('.*+'.includes(c)) g.push(i); if ('$*'.includes(c)) b.push(i); if ('@+'.includes(c)) me = i; }); const z = { n, w, g, b, me, par: +p, D: [-n, 1, n, -1] };
    // משבצות מתות: ארגז שם כבר לא יגיע לאף מטרה
    const live = new Uint8Array(n * n), q = g.slice(); g.forEach(i => live[i] = 1); while (q.length) { const x = q.pop(); for (const d of z.D) { const a = x + d, c = a + d; if (a < 0 || c < 0 || a >= n * n || c >= n * n || w[a] || w[c] || live[a]) continue; live[a] = 1; q.push(a); } } z.live = live; return z; }
  function reach(z, b, me) { const from = new Int16Array(z.n * z.n).fill(-1), q = [me]; from[me] = me; const bx = new Uint8Array(z.n * z.n); b.forEach(i => bx[i] = 1); for (let h = 0; h < q.length; h++) for (const d of z.D) { const y = q[h] + d; if (z.w[y] || bx[y] || from[y] >= 0) continue; from[y] = q[h]; q.push(y); } return from; }
  function path(from, me, to) { const o = []; let x = to; while (x !== me) { o.push(x); x = from[x]; } return o.reverse(); }
  const won = (z, b) => b.every(i => z.g.includes(i));
  // דחיפות מינימליות מהמצב הנוכחי: רשימת [ארגז, כיוון]
  function solve(z, b0, me0, cap = 600000) { const N = z.n * z.n, id = new Int16Array(N).fill(-1); let m = 0; z.w.forEach((x, i) => { if (!x) id[i] = m++; }); const cell = []; id.forEach((v, i) => { if (v >= 0) cell.push(i); });
    const isG = new Uint8Array(N); z.g.forEach(i => isG[i] = 1); const bx = new Uint8Array(N), mark = new Int32Array(N), Q = new Int16Array(N); let st = 0;
    const flood = me => { st++; let h = 0, t = 0, mn = me; Q[t++] = me; mark[me] = st; while (h < t) { const x = Q[h++]; if (x < mn) mn = x; for (const d of z.D) { const y = x + d; if (!z.w[y] && !bx[y] && mark[y] !== st) { mark[y] = st; Q[t++] = y; } } } return mn; };
    const K = (b, r) => { let k = id[r]; for (const i of b) k = k * 64 + id[i]; return k; }; const sb = b0.slice().sort((a, b) => a - b); if (won(z, sb)) return []; sb.forEach(i => bx[i] = 1); const r0 = flood(me0); sb.forEach(i => bx[i] = 0); const S = [[sb, r0, -1, null]], seen = new Set([K(sb, r0)]);
    for (let h = 0; h < S.length; h++) { if (S.length > cap) return undefined; const [b, me] = S[h]; b.forEach(i => bx[i] = 1); const mv = []; flood(me); for (const i of b) for (let d = 0; d < 4; d++) { const a = i - z.D[d], t = i + z.D[d]; if (mark[a] === st && !z.w[t] && !bx[t] && z.live[t]) mv.push([i, d]); }
      for (const [i, d] of mv) { const t = i + z.D[d], nb = b.map(x => x === i ? t : x).sort((p, q) => p - q); bx[i] = 0; bx[t] = 1; const r = flood(i), k = K(nb, r); bx[t] = 0; bx[i] = 1; if (seen.has(k)) continue; seen.add(k); S.push([nb, r, h, [i, d]]); if (nb.every(x => isG[x])) { const o = []; let j = S.length - 1; while (S[j][3]) { o.push(S[j][3]); j = S[j][2]; } return o.reverse(); } }
      b.forEach(i => bx[i] = 0); }
    return null; }
  return { parse, reach, path, won, solve };
})();
if (typeof module !== 'undefined') module.exports = Sok;
