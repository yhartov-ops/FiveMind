// חילוץ מפקק: לוח 6×6, המכונית A יוצאת מימין בשורה 3. מהלך = הזזה לכל מרחק
const Traffic = (() => {
  // רכב: {o:0 אופקי/1 אנכי, l:אורך, f:שורה או טור קבוע, a:היסט}
  function parse(s) { const m = {}; [...s].forEach((c, i) => { if (c !== '.') (m[c] = m[c] || []).push(i); });
    return Object.keys(m).sort().map(k => { const p = m[k], o = p[1] - p[0] === 1 ? 0 : 1; return { o, l: p.length, f: o ? p[0] % 6 : p[0] / 6 | 0, a: o ? p[0] / 6 | 0 : p[0] % 6 }; }); }
  const cell = (c, k) => c.o ? k * 6 + c.f : c.f * 6 + k;
  function grid(cs, pos) { const g = new Int8Array(36).fill(-1); cs.forEach((c, i) => { for (let k = 0; k < c.l; k++) g[cell(c, pos[i] + k)] = i; }); return g; }
  function range(cs, pos, i) { const g = grid(cs, pos), c = cs[i]; let lo = pos[i], hi = pos[i]; while (lo > 0 && g[cell(c, lo - 1)] < 0) lo--; while (hi + c.l < 6 && g[cell(c, hi + c.l)] < 0) hi++; return [lo, hi]; }
  const enc = p => { let s = 0; for (const x of p) s = s * 5 + x; return s; }, dec = (s, n) => { const p = new Array(n); for (let i = n - 1; i >= 0; i--) { p[i] = s % 5; s = Math.floor(s / 5); } return p; };
  function* next(cs, p) { const g = grid(cs, p); for (let i = 0; i < cs.length; i++) { const c = cs[i], o = p[i]; for (let x = o - 1; x >= 0 && g[cell(c, x)] < 0; x--) { p[i] = x; yield [i, x, enc(p)]; } p[i] = o; for (let x = o + 1; x + c.l <= 6 && g[cell(c, x + c.l - 1)] < 0; x++) { p[i] = x; yield [i, x, enc(p)]; } p[i] = o; } }
  // הדרך הקצרה ביותר ליציאה מהמצב הנוכחי
  function solve(cs, pos) { const n = cs.length, s0 = enc(pos); if (pos[0] === 4) return []; const par = new Map([[s0, null]]); let cur = [s0];
    while (cur.length) { const nx = []; for (const s of cur) for (const [i, x, e] of next(cs, dec(s, n))) { if (par.has(e)) continue; par.set(e, [s, i, x]); if (i === 0 && x === 4) { const o = []; let q = e; while (par.get(q)) { const [b, j, y] = par.get(q); o.push([j, y]); q = b; } return o.reverse(); } nx.push(e); } cur = nx; }
    return null; }
  return { parse, cell, grid, range, solve, next, enc, dec };
})();
if (typeof module !== 'undefined') module.exports = Traffic;
