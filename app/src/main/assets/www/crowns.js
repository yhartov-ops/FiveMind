// כתרים: כתר אחד בכל שורה, טור ואזור, בלי מגע
const Crowns = (() => {
  const cache = {};
  function geo(n) {
    if (cache[n]) return cache[n];
    const nb = [], lines = [];
    for (let i = 0; i < n * n; i++) { const r = (i / n) | 0, c = i % n, a = []; for (let y = -1; y < 2; y++) for (let x = -1; x < 2; x++) if ((y || x) && r + y >= 0 && r + y < n && c + x >= 0 && c + x < n) a.push((r + y) * n + c + x); nb.push(a); }
    for (let r = 0; r < n; r++) lines.push([...Array(n)].map((_, c) => r * n + c));
    for (let c = 0; c < n; c++) lines.push([...Array(n)].map((_, r) => r * n + c));
    return cache[n] = { nb, lines };
  }
  function units(n, reg) { const u = geo(n).lines.slice(); for (let k = 0; k < n; k++) u.push([]); reg.forEach((r, i) => u[2 * n + r].push(i)); return u; }
  function attacks(n, reg, i) { const s = new Set(geo(n).nb[i]), r = (i / n) | 0, c = i % n; for (let k = 0; k < n; k++) { s.add(r * n + k); s.add(k * n + c); } reg.forEach((x, j) => { if (x === reg[i]) s.add(j); }); s.delete(i); return s; }
  function solve(n, reg, limit = 2) {
    const out = [], p = [];
    (function go(r, cm, rm) { if (r === n) { out.push(p.slice()); return; }
      for (let c = 0; c < n; c++) { if (cm >> c & 1 || (r && Math.abs(p[r - 1] - c) < 2)) continue; const g = reg[r * n + c]; if (rm >> g & 1) continue; p[r] = c; go(r + 1, cm | 1 << c, rm | 1 << g); if (out.length >= limit) return; } })(0, 0, 0);
    return out.map(s => s.map((c, r) => r * n + c));
  }
  const uname = (n, u) => u < n ? `שורה ${u + 1}` : u < 2 * n ? `טור ${u - n + 1}` : 'האזור המסומן';
  const bu = (n, u) => 'ב' + uname(n, u).replace(/^ה/, '');
  const combos = (a, k) => k === 0 ? [[]] : a.flatMap((x, i) => combos(a.slice(i + 1), k - 1).map(r => [x, ...r]));
  function mk(n, reg) { return { n, reg, U: units(n, reg), A: reg.map((_, i) => attacks(n, reg, i)) }; }
  // poss: תאים שעדיין אפשריים, cr: כתרים שהוצבו
  function step(B, poss, cr) {
    const { n, U, A } = B, open = []; const has = U.map(u => u.some(i => cr.includes(i)));
    const P = U.map(u => u.filter(i => poss[i]));
    for (let u = 0; u < 3 * n; u++) if (!has[u]) open.push(u);
    for (const u of open) if (P[u].length === 1) return { lv: 1, place: P[u][0], hi: U[u], text: `${bu(n, u)} נשאר תא אחד אפשרי, ולכן הכתר נמצא בו.` };
    const el = a => a.filter(i => poss[i]);
    for (const u of open) if (u >= 2 * n) for (const L of [((P[u][0] / n) | 0), n + P[u][0] % n]) if (P[u].every(i => U[L].includes(i))) {
      const e = el(U[L].filter(i => !P[u].includes(i))); if (e.length) return { lv: 2, elim: e, hi: P[u], text: `כל התאים האפשריים באזור המסומן נמצאים ${bu(n, L)}. לכן הכתר שם שייך לאזור הזה, ושאר התאים ${bu(n, L)} נפסלים.` }; }
    for (const u of open) if (u < 2 * n) { const g = 2 * n + B.reg[P[u][0]]; if (P[u].every(i => U[g].includes(i))) { const e = el(U[g].filter(i => !P[u].includes(i))); if (e.length) return { lv: 2, elim: e, hi: P[u], text: `${bu(n, u)} כל התאים האפשריים שייכים לאותו אזור. לכן הכתר של האזור נמצא ${bu(n, u)}, ושאר התאים של האזור נפסלים.` }; } }
    for (const u of open) if (P[u].length <= 4) { const e = el([...Array(n * n).keys()]).filter(i => !P[u].includes(i) && P[u].every(j => A[i].has(j))); if (e.length) return { lv: 2.5, elim: e, hi: P[u], text: `כתר בכל אחד מהתאים שנפסלים היה חוסם את כל המקומות שנשארו ${bu(n, u)}. לכן אין שם כתר.` }; }
    const rg = open.filter(u => u >= 2 * n);
    for (let k = 2; k <= 4 && k < rg.length; k++) for (const s of combos(rg, k)) for (const off of [0, n]) {
      const X = i => off ? i % n : (i / n) | 0, inR = s.flatMap(u => P[u]), ls = [...new Set(inR.map(X))];
      if (ls.length === k) { const e = el(ls.flatMap(l => U[off + l]).filter(i => !inR.includes(i))); if (e.length) return { lv: k > 2 ? 4 : 3, elim: e, hi: inR, text: `${k} האזורים המסומנים נכנסים כולם ל-${k} ${off ? 'טורים' : 'שורות'} (${ls.sort((a, b) => a - b).map(x => x + 1).join(', ')}). הם תופסים אותם לגמרי, ולכן שאר התאים שם נפסלים.` }; }
    }
    for (const off of [0, n]) { const L = open.filter(u => u >= off && u < off + n); for (let k = 2; k <= 3 && k < L.length; k++) for (const s of combos(L, k)) { const c = s.flatMap(u => P[u]), gs = [...new Set(c.map(i => B.reg[i]))]; if (gs.length === k) { const e = el(gs.flatMap(g => U[2 * n + g]).filter(i => !c.includes(i))); if (e.length) return { lv: k > 2 ? 4 : 3, elim: e, hi: c, text: `ב${off ? 'טורים' : 'שורות'} ${s.map(u => u - off + 1).join(', ')} התאים האפשריים שייכים ל-${k} אזורים בלבד. לכן הכתרים של האזורים האלה נמצאים שם, ושאר התאים שלהם נפסלים.` }; } } }
    // הנחה וסתירה
    for (let i = 0; i < n * n; i++) if (poss[i]) { const q = poss.slice(), c2 = cr.slice(); let x = i, bad = -1, hi = [i];
      while (x >= 0) { c2.push(x); hi.push(x); q[x] = 0; for (const j of A[x]) q[j] = 0; x = -1; for (let u = 0; u < 3 * n; u++) { if (U[u].some(j => c2.includes(j))) continue; const p = U[u].filter(j => q[j]); if (!p.length) { bad = u; break; } if (p.length === 1) x = p[0]; } if (bad >= 0) break; }
      if (bad >= 0) return { lv: 5, elim: [i], hi: U[bad], text: `נניח שיש כתר בתא שנפסל. הכתרים שנובעים ממנו לא משאירים אף מקום ${bu(n, bad)}. זו סתירה, ולכן אין שם כתר.` }; }
    return null;
  }
  function grade(n, reg) { const B = mk(n, reg), poss = reg.map(() => 1), cr = []; let lv = 0, cnt = 0; while (cr.length < n) { const s = step(B, poss, cr); if (!s) return null; lv = Math.max(lv, s.lv); if (s.lv >= 2) cnt++; if (s.elim) s.elim.forEach(i => poss[i] = 0); else { cr.push(s.place); poss[s.place] = 0; for (const j of B.A[s.place]) poss[j] = 0; } } return { lv, cnt }; }
  return { geo, mk, solve, step, grade };
})();
if (typeof module !== 'undefined') module.exports = Crowns;
