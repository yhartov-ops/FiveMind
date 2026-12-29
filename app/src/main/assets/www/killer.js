// סודוקו קילר: קבוצות עם סכום. משתמש בטכניקות של Sudoku ומוסיף צירופים וכלל ה-45
const Killer = (() => {
  const S = typeof module !== 'undefined' ? require('./sudoku.js') : Sudoku;
  const memo = {};
  // כל קבוצות הספרות השונות בגודל k ובסכום s
  function sets(k, s) { const key = k * 100 + s; if (memo[key]) return memo[key]; const o = []; (function go(d, k, s, m) { if (!k) { if (!s) o.push(m); return; } for (let x = d; x <= 9 && x <= s; x++) go(x + 1, k - 1, s - x, m | 1 << x); })(1, k, s, 0); return memo[key] = o; }
  const sees = (a, b) => a !== b && (S.ROW(a) === S.ROW(b) || S.COL(a) === S.COL(b) || S.BOX(a) === S.BOX(b));
  // מסנן אפשרויות של תאים שסכומם sum. diff: האם שני תאים חייבים להיות שונים
  function filter(cells, sum, c, val, diff) {
    const n = cells.length, D = cells.map(i => val[i] ? 1 << val[i] : c[i]), out = new Array(n).fill(0), pick = new Array(n), ord = [...Array(n).keys()].sort((a, b) => S.bits(D[a]) - S.bits(D[b]));
    const lo = new Array(n + 1).fill(0), hi = lo.slice(); for (let k = n - 1; k >= 0; k--) { const ds = S.digs(D[ord[k]]); if (!ds.length) return null; lo[k] = lo[k + 1] + ds[0]; hi[k] = hi[k + 1] + ds[ds.length - 1]; }
    (function go(k, s) { if (k === n) { if (s === 0) { for (let j = 0; j < n; j++) out[j] |= 1 << pick[j]; return true; } return false; } if (s < lo[k] || s > hi[k]) return false; const x = ord[k]; let any = false;
      for (let d = 1; d <= 9; d++) { if (!(D[x] >> d & 1)) continue; let ok = true; for (let j = 0; j < k && ok; j++) if (pick[ord[j]] === d && diff(cells[x], cells[ord[j]])) ok = false; if (!ok) continue; pick[x] = d; if (go(k + 1, s - d)) any = true; } return any; })(0, sum);
    return out;
  }
  function load(ids, sums) { const cells = sums.map(() => []); ids.forEach((k, i) => cells[k].push(i));
    const virt = [], name = (t, a, k) => k === 1 ? `${t[0]} ${a + 1}` : `${t[1]} ${a + 1}–${a + k}`;
    const add = (set, k, nm) => { const inS = new Uint8Array(81); set.forEach(i => inS[i] = 1); let sIn = 0, sTouch = 0; const inn = [], outt = [];
      cells.forEach((cs, j) => { const a = cs.filter(i => inS[i]); if (!a.length) return; sTouch += sums[j]; if (a.length === cs.length) sIn += sums[j]; else { inn.push(...a); outt.push(...cs.filter(i => !inS[i])); } });
      if (inn.length && inn.length <= 3) virt.push({ cells: inn, sum: 45 * k - sIn, unit: set, text: `הסכום של ${nm} הוא ${45 * k}. הקבוצות שנמצאות כולן בפנים מסתכמות ל-${sIn}, ולכן ${inn.length === 1 ? 'בתא המסומן יש' : 'התאים המסומנים מסתכמים ל-'}${inn.length === 1 ? ' ' : ''}${45 * k - sIn}.` });
      if (outt.length && outt.length <= 2) virt.push({ cells: outt, sum: sTouch - 45 * k, unit: set, text: `הסכום של ${nm} הוא ${45 * k}. כל הקבוצות שנוגעות בו מסתכמות ל-${sTouch}, ולכן ${outt.length === 1 ? 'בתא שבולט החוצה יש' : 'התאים שבולטים החוצה מסתכמים ל-'}${outt.length === 1 ? ' ' : ''}${sTouch - 45 * k}.` }); };
    for (let b = 0; b < 9; b++) add(S.UNITS[18 + b], 1, `ריבוע ${b + 1}`);
    for (let k = 1; k <= 3; k++) for (let a = 0; a + k <= 9; a++) { add([].concat(...S.UNITS.slice(a, a + k)), k, name(['שורה', 'שורות'], a, k)); add([].concat(...S.UNITS.slice(9 + a, 9 + a + k)), k, name(['טור', 'טורים'], a, k)); }
    virt.forEach((v, i) => { v.id = 'v' + i; }); return { ids, sums, cells, virt, memo: {} }; }
  const cageDiff = () => true;
  // דילוג על קבוצה שלא השתנתה מאז הבדיקה האחרונה
  function same(K, id, cs, g, c) { let k = 0; for (const i of cs) k = k * 1024 + (g[i] ? 1 << g[i] : c[i]); if (K.memo[id] === k) return true; K.memo[id] = k; return false; }
  // סינון לפי צירופים בכל הקבוצות, עד שאין שינוי
  function tidy(K, g, c) { let ch = true; while (ch) { ch = false; K.cells.forEach((cs, j) => { if (cs.every(i => g[i]) || same(K, 'c' + j, cs, g, c)) return; const f = filter(cs, K.sums[j], c, g, cageDiff); if (!f) return; cs.forEach((i, x) => { if (!g[i] && c[i] & ~f[x]) { c[i] &= f[x]; ch = true; } }); }); } }
  function base(K, g) { const c = S.cands(g); K.cells.forEach(cs => cs.forEach(i => { if (g[i]) cs.forEach(j => c[j] &= ~(1 << g[i])); })); return c; }
  function step(K, g, c) {
    tidy(K, g, c); const single = () => { const s = S.step(g, c); return s && s.lv <= 2 ? s : null; };
    const s = single(); if (s) { const j = K.ids[s.place[0]], cs = K.cells[j]; if (cs.length > 1) { const used = cs.filter(i => g[i]).reduce((m, i) => m | 1 << g[i], 0), left = K.sums[j] - cs.reduce((a, i) => a + g[i], 0), op = sets(cs.filter(i => !g[i]).length, left).filter(m => !(m & used)); s.text = `${op.length <= 5 ? `בקבוצה של ${K.sums[j]} נשאר סכום ${left}, והצירופים הם ${op.map(m => S.digs(m).join('+')).join(', ')}. ` : 'אחרי שבודקים אילו צירופים אפשריים בקבוצות: '}${s.text}`; } return s; }
    for (const v of K.virt) { if (v.cells.every(i => g[i]) || same(K, v.id, v.cells, g, c)) continue; const f = filter(v.cells, v.sum, c, g, (a, b) => sees(a, b) || K.ids[a] === K.ids[b]); if (!f) continue; const e = []; v.cells.forEach((i, x) => { if (!g[i] && c[i] & ~f[x]) e.push([i, c[i] & ~f[x]]); });
      if (e.length) return v.cells.length === 1 ? { lv: 2.5, name: 'כלל ה-45', place: [v.cells[0], v.sum], hi: v.unit, text: v.text } : { lv: 3, name: 'כלל ה-45', elim: e, hi: v.cells, text: v.text + ' הספרות שלא מתאימות לסכום הזה נמחקות.' }; }
    return S.step(g, c);
  }
  function apply(K, g, c, s) { S.apply(g, c, s); if (s.place) for (const j of K.cells[K.ids[s.place[0]]]) c[j] &= ~(1 << s.place[1]); }
  function grade(K, g0) { const g = g0 ? g0.slice() : Array(81).fill(0), c = base(K, g); let lv = 0, cnt = 0; while (g.includes(0)) { const s = step(K, g, c); if (!s) return { g, c, lv: 0 }; lv = Math.max(lv, s.lv); if (s.lv >= 2.5) cnt++; apply(K, g, c, s); } return { g, lv, cnt, ok: 1 }; }
  return { load, step, grade, base, tidy, sets, apply };
})();
if (typeof module !== 'undefined') module.exports = Killer;
