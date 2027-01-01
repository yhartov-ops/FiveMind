// נונוגרם: צובעים לפי מספרים. מצב תא: 0 לא ידוע, 1 צבוע, 2 ריק
const Nono = (() => {
  const clue = a => { const o = []; let k = 0; for (const x of a) { if (x === 1) k++; else if (k) { o.push(k); k = 0; } } if (k) o.push(k); return o.length ? o : [0]; };
  const unhex = (h, n) => { const o = []; for (const c of h) { const v = parseInt(c, 16); for (let b = 3; b >= 0; b--) o.push(v >> b & 1); } return o.slice(0, n * n); };
  const line = (n, t, i) => [...Array(n)].map((_, k) => t ? k * n + i : i * n + k);
  // מה מחויב בשורה אחת. null אם אין אף סידור מתאים
  function force(a, cl) { const n = a.length, b = cl[0] === 0 ? [] : cl, m = b.length, W = m + 1;
    const fit = (i, l) => { if (i + l > n) return false; for (let k = i; k < i + l; k++) if (a[k] === 2) return false; return true; };
    const suf = new Uint8Array((n + 2) * W); // suf[i][j]: מתא i אפשר לסדר את הקבוצות מ-j
    for (let i = n + 1; i >= 0; i--) for (let j = m; j >= 0; j--) { let v = 0; if (i >= n) v = j === m ? 1 : 0; else { if (a[i] !== 1 && suf[(i + 1) * W + j]) v = 1; if (!v && j < m && fit(i, b[j]) && (i + b[j] === n || a[i + b[j]] !== 1) && suf[Math.min(n + 1, i + b[j] + 1) * W + j + 1]) v = 1; } suf[i * W + j] = v; }
    if (!suf[0]) return null; const F = new Uint8Array(n), E = new Uint8Array(n), seen = new Uint8Array((n + 2) * W), q = [[0, 0]];
    while (q.length) { const [i, j] = q.pop(); if (i >= n || seen[i * W + j]) continue; seen[i * W + j] = 1; if (a[i] !== 1 && suf[(i + 1) * W + j]) { E[i] = 1; q.push([i + 1, j]); } if (j < m && fit(i, b[j]) && (i + b[j] === n || a[i + b[j]] !== 1) && suf[Math.min(n + 1, i + b[j] + 1) * W + j + 1]) { for (let k = 0; k < b[j]; k++) F[i + k] = 1; if (i + b[j] < n) E[i + b[j]] = 1; q.push([i + b[j] + 1, j + 1]); } }
    return a.map((x, k) => x || (F[k] && !E[k] ? 1 : E[k] && !F[k] ? 2 : 0)); }
  function load(pic) { const n = Math.sqrt(pic.length), R = [], C = []; for (let i = 0; i < n; i++) { R.push(clue(line(n, 0, i).map(k => pic[k]))); C.push(clue(line(n, 1, i).map(k => pic[k]))); } return { n, R, C }; }
  // השורה או הטור שמגלים הכי הרבה
  function step(z, s) { let best = null; for (const t of [0, 1]) for (let i = 0; i < z.n; i++) { const L = line(z.n, t, i), a = L.map(k => s[k]); if (!a.includes(0)) continue; const f = force(a, (t ? z.C : z.R)[i]); if (!f) continue; const set = []; f.forEach((v, k) => { if (v && !a[k]) set.push([L[k], v]); }); if (set.length && (!best || set.length > best.set.length)) best = { t, i, set }; } return best; }
  function solve(z) { const n = z.n, s = Array(n * n).fill(0); let rounds = 0, ch = true; while (ch) { ch = false; for (const t of [0, 1]) { rounds++; for (let i = 0; i < n; i++) { const L = line(n, t, i), a = L.map(k => s[k]); if (!a.includes(0)) continue; const f = force(a, (t ? z.C : z.R)[i]); if (!f) return null; f.forEach((v, k) => { if (v !== a[k]) { s[L[k]] = v; ch = true; } }); } } } return s.includes(0) ? null : { s, rounds }; }
  return { clue, unhex, line, force, load, step, solve };
})();
if (typeof module !== 'undefined') module.exports = Nono;
