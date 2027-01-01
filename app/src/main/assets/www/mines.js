// שולה מוקשים בלי ניחושים
const Mines = (() => {
  const cache = {};
  const nbs = n => cache[n] || (cache[n] = [...Array(n * n)].map((_, i) => { const r = i / n | 0, c = i % n, a = []; for (let y = -1; y < 2; y++) for (let x = -1; x < 2; x++) if ((y || x) && r + y >= 0 && r + y < n && c + x >= 0 && c + x < n) a.push((r + y) * n + c + x); return a; }));
  function load(n, mine, start) { const N = nbs(n); return { n, mine, start, N, num: mine.map((m, i) => N[i].reduce((a, j) => a + mine[j], 0)), total: mine.reduce((a, b) => a + b, 0) }; }
  function open(z, o, i) { const q = [i]; while (q.length) { const x = q.pop(); if (o[x]) continue; o[x] = 1; if (!z.num[x] && !z.mine[x]) q.push(...z.N[x]); } }
  // f: דגלים נכונים
  function step(z, o, f) { const C = [], seen = new Set(); const bad = (a, b) => a.every(x => b.includes(x));
    let left = z.total, unk = []; for (let i = 0; i < o.length; i++) { if (f[i]) left--; else if (!o[i]) unk.push(i); }
    if (!unk.length) return null;
    for (let i = 0; i < o.length; i++) if (o[i] && z.num[i]) { const u = z.N[i].filter(j => !o[j] && !f[j]); if (!u.length) continue; const r = z.num[i] - z.N[i].filter(j => f[j]).length;
      if (r === 0) return { lv: 1, safe: u, hi: [i], text: `סביב ה-${z.num[i]} המסומן כבר נמצאו כל המוקשים, ולכן שאר התאים סביבו בטוחים.` };
      if (r === u.length) return { lv: 1, mine: u, hi: [i], text: `סביב ה-${z.num[i]} המסומן נשארו בדיוק ${r === 1 ? 'תא סגור אחד ומוקש אחד' : `${r} תאים סגורים ו-${r} מוקשים`}. לכן ${r === 1 ? 'הוא מוקש' : 'כולם מוקשים'}.` }; C.push({ i, u, r }); }
    for (const A of C) for (const B of C) { if (A === B || Math.abs((A.i / z.n | 0) - (B.i / z.n | 0)) > 2 || Math.abs(A.i % z.n - B.i % z.n) > 2) continue; const d = B.u.filter(x => !A.u.includes(x)); if (!d.length || d.length === B.u.length) continue;
      if (bad(A.u, B.u) && A.r === B.r) return { lv: 2, safe: d, hi: [A.i, B.i], text: `המוקשים שחסרים ל-${z.num[A.i]} נמצאים כולם בתאים שמשותפים גם ל-${z.num[B.i]}, וזה מספיק לשניהם. לכן שאר התאים ליד ה-${z.num[B.i]} בטוחים.` };
      if (B.r - A.r === d.length) return { lv: 2, mine: d, hi: [A.i, B.i], text: `משווים בין שני המספרים המסומנים: גם אם כל המוקשים שחסרים ל-${z.num[A.i]} משותפים לשניהם, ל-${z.num[B.i]} עדיין חסר. לכן ${d.length === 1 ? 'התא הנוסף הוא מוקש' : 'התאים הנוספים הם מוקשים'}.` }; }
    if (left === 0) return { lv: 2, safe: unk, hi: [], text: 'כל המוקשים כבר סומנו, ולכן כל שאר התאים בטוחים.' }; if (left === unk.length) return { lv: 2, mine: unk, hi: [], text: 'מספר התאים הסגורים שווה למספר המוקשים שנשארו, ולכן כולם מוקשים.' };
    // בדיקת כל הסידורים האפשריים בכל אזור גבול
    const par = new Map(), find = x => { while (par.get(x) !== x) x = par.get(x); return x; }; for (const c of C) for (const x of c.u) if (!par.has(x)) par.set(x, x); for (const c of C) for (const x of c.u) par.set(find(x), find(c.u[0])); const G = {}; for (const x of par.keys()) (G[find(x)] = G[find(x)] || []).push(x);
    for (const k in G) { let v = G[k]; if (v.length > 26) continue; const cs = C.filter(c => v.includes(c.u[0])); const ord = [], q = [v[0]]; const inq = new Set(q); while (q.length) { const x = q.shift(); ord.push(x); for (const c of cs) if (c.u.includes(x)) for (const y of c.u) if (!inq.has(y)) { inq.add(y); q.push(y); } } v = ord; const at = new Map(v.map((x, i) => [x, i])), by = v.map(() => []); const rem = cs.map(c => c.r), un = cs.map(c => c.u.length); cs.forEach((c, j) => c.u.forEach(x => by[at.get(x)].push(j)));
      const val = new Uint8Array(v.length), m = new Uint8Array(v.length), s = new Uint8Array(v.length); let nodes = 0;
      (function go(i, used) { if (nodes++ > 60000) return; if (i === v.length) { const rest = unk.length - v.length; if (used > left || left - used > rest) return; for (let x = 0; x < v.length; x++) if (val[x]) m[x] = 1; else s[x] = 1; return; } for (const b of [0, 1]) { let good = true; for (const j of by[i]) { rem[j] -= b; un[j]--; if (rem[j] < 0 || rem[j] > un[j]) good = false; } if (good) { val[i] = b; go(i + 1, used + b); } for (const j of by[i]) { rem[j] += b; un[j]++; } } })(0, 0);
      if (nodes > 60000) continue; const safe = v.filter((_, i) => s[i] && !m[i]), mine = v.filter((_, i) => m[i] && !s[i]); const hi = a => C.filter(c => c.u.some(x => a.includes(x))).map(c => c.i);
      if (safe.length) return { lv: 3, safe, hi: hi(safe), text: `בדיקה של כל הסידורים שמתאימים למספרים המסומנים: באף אחד מהם אין מוקש ${safe.length === 1 ? 'בתא הזה' : 'בתאים האלה'}.` }; if (mine.length) return { lv: 3, mine, hi: hi(mine), text: `בדיקה של כל הסידורים שמתאימים למספרים המסומנים: בכולם יש מוקש ${mine.length === 1 ? 'בתא הזה' : 'בתאים האלה'}.` }; }
    return null; }
  function grade(z) { const o = z.mine.map(() => 0), f = o.slice(); open(z, o, z.start); let c = [0, 0, 0, 0], k = 0; for (;;) { if (o.every((v, i) => v || z.mine[i])) return { c, k, first: 0 }; const h = step(z, o, f); if (!h) return null; c[h.lv]++; k++; if (h.safe) h.safe.forEach(i => open(z, o, i)); else h.mine.forEach(i => f[i] = 1); } }
  return { load, open, step, grade };
})();
if (typeof module !== 'undefined') module.exports = Mines;
