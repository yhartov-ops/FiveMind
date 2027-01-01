// סודוקו: פותר, דירוג ורמזים מוסברים
const Sudoku = (() => {
  const ROW = i => (i / 9) | 0, COL = i => i % 9, BOX = i => ((i / 27) | 0) * 3 + (((i % 9) / 3) | 0);
  const UNITS = [];
  for (let r = 0; r < 9; r++) UNITS.push([...Array(9)].map((_, c) => r * 9 + c));
  for (let c = 0; c < 9; c++) UNITS.push([...Array(9)].map((_, r) => r * 9 + c));
  for (let b = 0; b < 9; b++) UNITS.push([...Array(9)].map((_, k) => ((b / 3) | 0) * 27 + (b % 3) * 3 + ((k / 3) | 0) * 9 + k % 3));
  const PEERS = [...Array(81)].map((_, i) => [...new Set(UNITS.filter(u => u.includes(i)).flat())].filter(j => j !== i));
  const SEES = PEERS.map(p => { const a = new Uint8Array(81); p.forEach(j => a[j] = 1); return a; });
  const bits = m => { let c = 0; while (m) { m &= m - 1; c++; } return c; };
  const digs = m => { const a = []; for (let d = 1; d <= 9; d++) if (m >> d & 1) a.push(d); return a; };
  const low = m => 31 - Math.clz32(m & -m);
  const uname = u => u < 9 ? `שורה ${u + 1}` : u < 18 ? `טור ${u - 8}` : `ריבוע ${u - 17}`;

  function cands(g) {
    const c = new Array(81).fill(0);
    for (let i = 0; i < 81; i++) if (!g[i]) { let m = 1022; for (const j of PEERS[i]) if (g[j]) m &= ~(1 << g[j]); c[i] = m; }
    return c;
  }
  // סופר פתרונות עד limit
  function solve(g, limit = 2, rnd) {
    const a = g.slice(), R = new Array(9).fill(1022), C = R.slice(), B = R.slice(); let n = 0, first = null;
    for (let i = 0; i < 81; i++) if (a[i]) { const b = 1 << a[i]; if (!(R[ROW(i)] & C[COL(i)] & B[BOX(i)] & b)) return { n: 0 }; R[ROW(i)] ^= b; C[COL(i)] ^= b; B[BOX(i)] ^= b; }
    (function go() {
      let best = -1, bm = 0, bc = 10;
      for (let i = 0; i < 81; i++) if (!a[i]) { const m = R[ROW(i)] & C[COL(i)] & B[BOX(i)], k = bits(m); if (k < bc) { bc = k; best = i; bm = m; if (k < 2) break; } }
      if (best < 0) { n++; if (!first) first = a.slice(); return; }
      let ds = digs(bm); if (rnd) ds = ds.map(d => [rnd(), d]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
      const r = ROW(best), c = COL(best), b = BOX(best);
      for (const d of ds) { const x = 1 << d; a[best] = d; R[r] ^= x; C[c] ^= x; B[b] ^= x; go(); R[r] ^= x; C[c] ^= x; B[b] ^= x; a[best] = 0; if (n >= limit) return; }
    })();
    return { n, sol: first };
  }
  const combos = (a, k) => k === 0 ? [[]] : a.flatMap((x, i) => combos(a.slice(i + 1), k - 1).map(r => [x, ...r]));

  // הצעד ההגיוני הפשוט ביותר במצב נתון
  function step(g, c) {
    const elim = (cells, mask) => cells.filter(i => c[i] & mask).map(i => [i, c[i] & mask]);
    for (let u = 26; u >= 0; u--) for (let d = 1; d <= 9; d++) {
      const p = UNITS[u].filter(i => c[i] >> d & 1);
      if (p.length === 1 && !UNITS[u].some(i => g[i] === d))
        return { lv: u >= 18 ? 1 : 1.5, name: 'מקום יחיד', place: [p[0], d], hi: UNITS[u], text: `ב${uname(u)} נשאר מקום אחד בלבד לספרה ${d}.` };
    }
    for (let i = 0; i < 81; i++) if (!g[i] && bits(c[i]) === 1)
      return { lv: 2, name: 'ספרה יחידה', place: [i, low(c[i])], hi: [i], text: `בתא המסומן נשארה רק אפשרות אחת: ${low(c[i])}. כל שאר הספרות נפסלו.` };
    for (let d = 1; d <= 9; d++) for (let u = 0; u < 27; u++) {
      const p = UNITS[u].filter(i => c[i] >> d & 1); if (p.length < 2 || p.length > 3) continue;
      for (const v of (u >= 18 ? [ROW(p[0]), 9 + COL(p[0])] : [18 + BOX(p[0])])) {
        if (!p.every(i => UNITS[v].includes(i))) continue;
        const e = elim(UNITS[v].filter(i => !p.includes(i)), 1 << d);
        if (e.length) return { lv: 3, name: 'ספרה נעולה', elim: e, hi: p, text: `ב${uname(u)} הספרה ${d} יכולה להופיע רק בתאים המסומנים, וכולם ב${uname(v)}. לכן היא לא יכולה להופיע בשאר ${uname(v)}.` };
      }
    }
    const naked = (k, lv, nm) => {
      for (let u = 0; u < 27; u++) {
        const f = UNITS[u].filter(i => c[i] && bits(c[i]) <= k); if (f.length < k) continue;
        for (const s of combos(f, k)) { const m = s.reduce((x, i) => x | c[i], 0); if (bits(m) !== k) continue;
          const e = elim(UNITS[u].filter(i => !s.includes(i)), m);
          if (e.length) return { lv, name: nm, elim: e, hi: s, text: `ב${uname(u)}, ${k === 2 ? 'שני' : 'שלושת'} התאים המסומנים חייבים להכיל את ${digs(m).join(', ')}. לכן אפשר למחוק את הספרות האלה משאר ${uname(u)}.` }; }
      }
    };
    const hidden = (k, lv, nm) => {
      for (let u = 0; u < 27; u++) {
        const pos = {}; for (let d = 1; d <= 9; d++) { const p = UNITS[u].filter(i => c[i] >> d & 1); if (p.length && p.length <= k) pos[d] = p; }
        const ds = Object.keys(pos).map(Number); if (ds.length < k) continue;
        for (const s of combos(ds, k)) { const cells = [...new Set(s.flatMap(d => pos[d]))]; if (cells.length !== k) continue;
          const m = s.reduce((x, d) => x | 1 << d, 0), e = elim(cells, 1022 & ~m);
          if (e.length) return { lv, name: nm, elim: e, hi: cells, text: `ב${uname(u)}, הספרות ${s.join(', ')} יכולות להיכנס רק לתאים המסומנים. לכן שום ספרה אחרת לא יכולה להיות שם.` }; }
      }
    };
    const fish = (k, lv, nm) => {
      for (let d = 1; d <= 9; d++) for (const [a, b, X] of [[0, 9, COL], [9, 0, ROW]]) {
        const L = []; for (let u = a; u < a + 9; u++) { const p = UNITS[u].filter(i => c[i] >> d & 1); if (p.length > 1 && p.length <= k) L.push([u, p]); }
        if (L.length < k) continue;
        for (const s of combos(L, k)) { const cells = s.flatMap(x => x[1]), xs = [...new Set(cells.map(X))]; if (xs.length !== k) continue;
          const e = elim(xs.flatMap(x => UNITS[b + x]).filter(i => !cells.includes(i)), 1 << d);
          if (e.length) return { lv, name: nm, elim: e, hi: cells, text: `הספרה ${d}: ב${a ? 'טורים' : 'שורות'} ${s.map(x => x[0] - a + 1).join(', ')} היא אפשרית רק ב${a ? 'שורות' : 'טורים'} ${xs.map(x => x + 1).join(', ')}. לכן אפשר למחוק אותה משאר התאים ב${a ? 'שורות' : 'טורים'} האלה.` }; }
      }
    };
    const xy = () => {
      const two = []; for (let i = 0; i < 81; i++) if (bits(c[i]) === 2) two.push(i);
      for (const p of two) { const w = two.filter(i => SEES[p][i] && bits(c[i] & c[p]) === 1);
        for (const [a, b] of combos(w, 2)) { const z = c[a] & c[b]; if (bits(z) !== 1 || z & c[p] || (c[a] | c[b] | c[p]) !== (c[p] | z)) continue; if ((c[a] & c[p]) === (c[b] & c[p])) continue;
          const e = elim([...Array(81).keys()].filter(i => i !== p && SEES[a][i] && SEES[b][i]), z);
          if (e.length) return { lv: 5, name: 'כנף XY', elim: e, hi: [p, a, b], text: `שלושת התאים המסומנים קשורים זה לזה: מה שלא יהיה בתא שמחבר ביניהם, באחד משני האחרים תהיה ${low(z)}. לכן אפשר למחוק ${low(z)} מכל תא שרואה את שניהם.` }; } }
    };
    return naked(2, 3, 'זוג גלוי') || hidden(2, 4, 'זוג חבוי') || naked(3, 4, 'שלישייה גלויה') || hidden(3, 4, 'שלישייה חבויה') || fish(2, 5, 'X-Wing') || xy() || fish(3, 5, 'Swordfish') || force(g, c);
  }
  // הנחה וסתירה: השרשרת הקצרה ביותר שפוסלת אפשרות
  function force(g, c) { let best = null;
    for (let i = 0; i < 81; i++) if (c[i]) for (const d of digs(c[i])) { const q = c.slice(), h = g.slice(); let x = [i, d], n = 0, bad = '';
      while (x && (!best || n < best.n)) { const [j, e] = x; x = null; h[j] = e; q[j] = 0; n++; for (const k of PEERS[j]) q[k] &= ~(1 << e);
        for (let k = 0; k < 81 && !bad; k++) if (!h[k]) { if (!q[k]) bad = [[k], `לתא בשורה ${ROW(k) + 1}, טור ${COL(k) + 1} לא נשארת אף ספרה`]; else if (!x && !(q[k] & q[k] - 1)) x = [k, low(q[k])]; }
        for (let u = 0; u < 27 && !bad; u++) { let one = 0, two = 0, has = 0; for (const k of UNITS[u]) { if (h[k]) has |= 1 << h[k]; else { two |= one & q[k]; one |= q[k]; } } const miss = 1022 & ~has & ~one; if (miss) bad = [UNITS[u], `ב${uname(u)} לא נשאר מקום לספרה ${low(miss)}`]; else if (!x) { const m = one & ~two & ~has; if (m) { const e2 = low(m); x = [UNITS[u].find(k => !h[k] && q[k] >> e2 & 1), e2]; } } }
        if (bad) { if (!best || n < best.n) best = { n, i, d, bad }; break; } } }
    return best && { lv: best.n <= 7 ? 6 : 7, name: 'הנחה וסתירה', elim: [[best.i, 1 << best.d]], hi: best.bad[0], text: `נניח שבתא עם המסגרת יש ${best.d}. אחרי ${best.n === 1 ? 'צעד אחד' : best.n + ' צעדים'} שנובעים מזה, ${best.bad[1]}. זו סתירה, ולכן אין שם ${best.d}.` }; }
  function apply(g, c, s) {
    if (s.place) { const [i, d] = s.place; g[i] = d; c[i] = 0; for (const j of PEERS[i]) c[j] &= ~(1 << d); }
    else for (const [i, m] of s.elim) c[i] &= ~m;
  }
  function grade(p) { const g = p.slice(), c = cands(g); let lv = 0, hard = 0, fc = 0; while (g.includes(0)) { const s = step(g, c); if (!s) return null; lv = Math.max(lv, s.lv); if (s.lv >= 3) hard++; if (s.lv >= 6) fc++; apply(g, c, s); } return { lv, hard, fc }; }
  return { UNITS, PEERS, ROW, COL, BOX, cands, solve, step, apply, grade, digs, bits };
})();
if (typeof module !== 'undefined') module.exports = Sudoku;
