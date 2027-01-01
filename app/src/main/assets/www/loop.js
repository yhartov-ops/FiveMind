// לולאה: קו סגור אחד. קשתות: אופקיות (n+1)*n ואז אנכיות n*(n+1)
const Loop = (() => {
  const cache = {};
  function geo(n) { if (cache[n]) return cache[n]; const H = (r, c) => r * n + c, V = (r, c) => (n + 1) * n + r * (n + 1) + c, E = 2 * n * (n + 1), cell = [], vert = [], ends = new Array(E), of = [...Array(E)].map(() => []);
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { const e = [H(r, c), H(r + 1, c), V(r, c), V(r, c + 1)]; e.forEach(x => of[x].push(cell.length)); cell.push(e); }
    for (let r = 0; r <= n; r++) for (let c = 0; c <= n; c++) { const a = []; if (c) a.push(H(r, c - 1)); if (c < n) a.push(H(r, c)); if (r) a.push(V(r - 1, c)); if (r < n) a.push(V(r, c)); vert.push(a); }
    for (let r = 0; r <= n; r++) for (let c = 0; c < n; c++) ends[H(r, c)] = [r * (n + 1) + c, r * (n + 1) + c + 1]; for (let r = 0; r < n; r++) for (let c = 0; c <= n; c++) ends[V(r, c)] = [r * (n + 1) + c, (r + 1) * (n + 1) + c];
    return cache[n] = { E, cell, vert, ends, of }; }
  // הקצה השני של המסלול שמתחיל בצומת v
  function tip(G, s, v) { let p = -1, x = v; for (;;) { let e = -1; for (const y of G.vert[x]) if (s[y] === 1 && y !== p) { e = y; break; } if (e < 0) return x; p = e; x = G.ends[e][0] === x ? G.ends[e][1] : G.ends[e][0]; if (x === v) return x; } }
  // מצב קשת: 0 לא ידוע, 1 קו, 2 אין קו
  function cellRule(G, cl, s, i) { if (cl[i] < 0) return 0; let a = 0, u = 0; for (const e of G.cell[i]) { if (s[e] === 1) a++; else if (!s[e]) u++; } if (a > cl[i] || a + u < cl[i]) return -1; return !u ? 0 : a === cl[i] ? 2 : a + u === cl[i] ? 1 : 0; }
  function vertRule(G, s, v) { let a = 0, u = 0; for (const e of G.vert[v]) { if (s[e] === 1) a++; else if (!s[e]) u++; } if (a > 2 || a === 1 && !u) return -1; return !u ? 0 : a === 2 ? 2 : u === 1 ? (a ? 1 : 2) : 0; }
  // האם קו ב-e סוגר לולאה מוקדמת. 0 לא, 1 כן, 2 הלולאה השלמה
  function closes(G, cl, s, e) { const [a, b] = G.ends[e]; if (!G.vert[a].some(x => s[x] === 1) || !G.vert[b].some(x => s[x] === 1) || tip(G, s, a) !== b) return 0; let len = 1, tot = 1, x = a, p = -1; for (;;) { let y = -1; for (const q of G.vert[x]) if (s[q] === 1 && q !== p) { y = q; break; } if (y < 0) break; len++; p = y; x = G.ends[y][0] === x ? G.ends[y][1] : G.ends[y][0]; if (x === b) break; }
    for (let i = 0; i < s.length; i++) if (s[i] === 1) tot++; if (tot !== len) return 1; for (let i = 0; i < cl.length; i++) if (cl[i] >= 0) { let k = 0; for (const q of G.cell[i]) if (s[q] === 1 || q === e) k++; if (k !== cl[i]) return 1; } return 2; }
  // התפשטות מהירה מקשת אחת. מחזיר אורך שרשרת אם נוצרה סתירה, אחרת 0
  function prop(G, cl, s, e0, v0, cap = 1e9) { const q = [[e0, v0]]; let n = 0, at = -1;
    while (q.length) { const [e, v] = q.shift(); if (s[e]) { if (s[e] !== v) return { n: n + 1, at: G.of[e][0] }; continue; }
      if (v === 1) { const c = closes(G, cl, s, e); if (c === 1) return { n: n + 1, at: G.of[e][0], loop: 1 }; }
      s[e] = v; if (++n > cap) return null;
      for (const i of G.of[e]) { const r = cellRule(G, cl, s, i); if (r < 0) return { n, at: i }; if (r) for (const x of G.cell[i]) if (!s[x]) q.push([x, r]); }
      for (const u of G.ends[e]) { const r = vertRule(G, s, u); if (r < 0) return { n, at: G.of[e][0] }; if (r) for (const x of G.vert[u]) if (!s[x]) q.push([x, r]); } }
    return null; }
  // הצעד הפשוט הבא, עם הסבר
  function step(n, cl, s, maxLv = 5) { const G = geo(n), un = a => a.filter(e => !s[e]);
    for (let i = 0; i < cl.length; i++) { const r = cellRule(G, cl, s, i); if (r > 0) return { lv: 1, set: un(G.cell[i]), v: r, hi: [i], text: r === 2 ? (cl[i] ? `סביב ה-${cl[i]} המסומן כבר יש מספיק קווים, ולכן בשאר הצלעות אין קו.` : 'סביב 0 אין אף קו.') : `סביב ה-${cl[i]} המסומן נשארו בדיוק מספיק צלעות בלי X, ולכן בכולן יש קו.` }; }
    for (let v = 0; v < G.vert.length; v++) { const r = vertRule(G, s, v); if (r > 0) { const k = G.vert[v].filter(e => s[e] === 1).length; return { lv: 1.5, set: un(G.vert[v]), v: r, hi: [], vx: v, text: k === 2 ? 'הקו כבר עובר דרך הנקודה המסומנת, ולכן אין ממנה קווים נוספים.' : k === 1 ? 'הקו מגיע לנקודה המסומנת, ויש לו רק דרך אחת להמשיך.' : 'לנקודה המסומנת נשארה רק צלע אחת. קו שייכנס לשם לא יוכל לצאת, ולכן אין שם קו.' }; } }
    for (let e = 0; e < G.E; e++) if (!s[e]) { const c = closes(G, cl, s, e); if (c === 1) return { lv: 2, set: [e], v: 2, hi: [], text: 'קו כאן היה סוגר לולאה קטנה לפני שכל המספרים הסתדרו. לכן אין כאן קו.' }; if (c === 2) return { lv: 2, set: [e], v: 1, hi: [], text: 'הקו הזה סוגר את הלולאה, וכל המספרים מסתדרים.' }; }
    let best = null; const caps = maxLv <= 3 ? [4] : maxLv <= 4 ? [4, 10] : [4, 10, 1e9];
    for (const cap of caps) { for (let e = 0; e < G.E; e++) if (!s[e]) for (const v of [1, 2]) { const t = s.slice(), r = prop(G, cl, t, e, v, cap); if (r && (!best || r.n < best.n)) best = { n: r.n, e, v, at: r.at }; if (best && best.n <= 2) break; } if (best) break; }
    if (best) return { lv: best.n <= 4 ? 3 : best.n <= 10 ? 4 : 5, set: [best.e], v: 3 - best.v, hi: [best.at], text: `נניח ש${best.v === 1 ? 'יש כאן קו' : 'אין כאן קו'}. ${best.n <= 4 ? 'תוך צעד או שניים' : 'כשממשיכים מזה צעד אחרי צעד,'} נוצרת סתירה ליד התא המסומן. לכן ${best.v === 1 ? 'אין כאן קו' : 'יש כאן קו'}.` };
    return null; }
  // פותר מהיר לבדיקה בזמן יצירה
  function solve(n, cl, maxLv = 5) { const G = geo(n), s = new Uint8Array(G.E); let lv = 0, hard = 0;
    const settle = (e, v) => prop(G, cl, s, e, v);
    for (let i = 0; i < cl.length; i++) { const r = cellRule(G, cl, s, i); if (r < 0) return null; if (r) for (const e of G.cell[i]) if (!s[e] && settle(e, r)) return null; }
    for (;;) { let done = true, ch = false; for (let e = 0; e < G.E; e++) if (!s[e]) { done = false; const c = closes(G, cl, s, e); if (c) { if (c === 1) { if (settle(e, 2)) return null; } else if (prop(G, cl, s.slice(), e, 2)) { s[e] = 1; for (let k = 0; k < G.E; k++) if (!s[k]) s[k] = 2; return { s, lv, hard }; } if (c === 1) { lv = Math.max(lv, 2); ch = true; } } }
      if (done) return check(n, cl, s) ? { s, lv, hard } : null; if (ch) continue; if (maxLv < 3) return null;
      let found = false; for (const [cap, L] of [[4, 3], [10, 4], [1e9, 5]]) { if (L > maxLv) break; for (let e = 0; e < G.E; e++) if (!s[e]) for (const v of [1, 2]) { if (s[e]) break; const t = s.slice(), r = prop(G, cl, t, e, v, cap); if (r && r.n <= cap) { if (settle(e, 3 - v)) return null; found = true; lv = Math.max(lv, L); hard++; } } if (found) break; }
      if (!found) return null; } }
  function check(n, cl, s) { const G = geo(n); let tot = 0, a = -1; for (let e = 0; e < G.E; e++) if (s[e] === 1) { tot++; a = e; } if (!tot) return false; for (let i = 0; i < cl.length; i++) if (cl[i] >= 0 && G.cell[i].filter(e => s[e] === 1).length !== cl[i]) return false; for (const v of G.vert) { const k = v.filter(e => s[e] === 1).length; if (k && k !== 2) return false; } let x = G.ends[a][0], p = -1, len = 0; const x0 = x; do { const e = G.vert[x].find(q => s[q] === 1 && q !== p); p = e; x = G.ends[e][0] === x ? G.ends[e][1] : G.ends[e][0]; len++; } while (x !== x0); return len === tot; }
  return { geo, step, solve, check };
})();
if (typeof module !== 'undefined') module.exports = Loop;
