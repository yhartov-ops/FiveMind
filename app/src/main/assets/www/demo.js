// הדגמות מודרכות ללולאה ולסודוקו קילר: כל צעד מוסבר על לוח אמיתי, והסוף נשאר למשתמש
const DEMO = {
  l: { v: '23.030...2030.32', prep: z => z,
    steps(z) { const T = [], s = this.start = GAMES.l.fresh(z), full = { e: Array.from(z.sol) }, zero = z.cl.flatMap((c, i) => c === 0 ? [i] : []);
      T.push({ show: full, wave: 1, t: 'המטרה', x: 'לצייר גדר אחת סגורה בין הנקודות. כך נראה לוח פתור: קו אחד, בלי הצטלבויות ובלי קצוות פתוחים.' });
      T.push({ h: { hi: [1] }, t: 'מה אומרים המספרים', x: 'לכל משבצת יש 4 צלעות. המספר אומר כמה מהן הן חלק מהגדר. סביב ה-3 המסומן יש גדר בשלוש צלעות, ואחת נשארת ריקה.' });
      const add = (h, t, x) => { T.push({ h: { set: h.set, v: h.v, hi: h.hi, vx: h.vx }, t, x, do: st => h.set.forEach(e => { st.e[e] = h.v; }) }); h.set.forEach(e => { s.e[e] = h.v; }); };
      add({ set: [...new Set(zero.flatMap(i => z.G.cell[i]))], v: 2, hi: zero }, 'מתחילים מהאפסים', 'סביב 0 אין אף צלע של גדר. מסמנים שם X, כדי לזכור שאין שם קו.');
      const left = () => z.sol.reduce((a, v, e) => a + (v === 1 && s.e[e] !== 1 ? 1 : 0), 0); let h; while (left() > 2 && (h = Loop.step(z.n, z.cl, s.e, 3))) add(h, h.v === 1 ? 'כאן יש קו' : 'כאן אין קו', h.text);
      T.push({ t: 'עכשיו תורך', x: 'נשארו רק שני קווים כדי לסגור את הגדר. הקשה בין שתי נקודות מציירת קו, והקשה נוספת הופכת אותו ל-X. אם נתקעת, יש כפתור רמז.', last: 1 }); return T; } },
  k: { get v() { return DATA.free.k[0][2]; }, blank: [35, 13, 14, 65, 74, 41, 42, 23, 32],
    prep(z) { const K = z.K, c = K.virt.find(v => v.cells.length === 1 && v.cells[0] === 6 && v.text.includes('ריבוע')); this.c = c; const b = new Set([...this.blank, ...K.cells[K.ids[6]]]); z.p = z.sol.map((d, i) => b.has(i) ? 0 : d); return z; },
    steps(z) { const K = z.K, T = [], n = i => z.sol[i], sum = i => K.sums[K.ids[i]], put = (i, d) => st => GAMES.k.put(st, i, d, z), add = (i, hi, t, x) => T.push({ h: { place: [i, n(i)], hi }, t, x, do: put(i, n(i)) });
      T.push({ t: 'זה סודוקו עם סכומים', x: 'הכללים הרגילים נשארים: בכל שורה, טור וריבוע יש 1 עד 9. במקום הרבה ספרות פתיחה יש קבוצות בקו מקווקו. בהדגמה הזו רוב הלוח כבר מלא.' });
      T.push({ h: { hi: [34, 35] }, t: 'המספר בפינה הוא הסכום', x: `שני התאים המסומנים הם קבוצה אחת, והמספר הקטן בפינה הוא ${sum(35)}. כלומר שתי הספרות יחד הן ${sum(35)}. בתוך קבוצה ספרה לא חוזרת פעמיים.` });
      add(35, [34], 'משלימים לסכום', `כבר יש כאן ${n(34)}, והסכום הוא ${sum(35)}. לכן חסר ${n(35)}.`);
      T.push({ h: { hi: [13, 14] }, t: 'יש סכומים עם צירוף אחד', x: `שני תאים שסכומם ${sum(13)}: אין אפשרות אחרת חוץ מ-7 ו-9 (8+8 אסור). ככה גם 3 הוא תמיד 1+2, 4 הוא 1+3 ו-17 הוא 8+9. נשאר לגלות מי איפה.` });
      const two = [[13, 14], [14, 13]].map(([a, b]) => [a, b, [9 + Sudoku.COL(a), 18 + Sudoku.BOX(a)].find(u => Sudoku.UNITS[u].some(i => z.p[i] === n(b)))]).find(x => x[2] != null), [a, b, u] = two;
      add(a, Sudoku.UNITS[u].filter(i => i !== a), 'מי איפה', `ב${u < 18 ? 'טור' : 'ריבוע'} המסומן כבר יש ${n(b)}. לכן בתא הזה לא יכול להיות ${n(b)}, ונשאר ${n(a)}.`); add(b, [a], 'והשני', `${sum(a)} פחות ${n(a)} הם ${n(b)}.`);
      add(6, this.c.unit.filter(i => i !== 6), 'כלל ה-45', `${this.c.text} הסיבה: 1+2+3 ועד 9 הם תמיד 45.`);
      T.push({ t: 'עכשיו תורך', x: `נשארו ${[...new Set([...this.blank, ...K.cells[K.ids[6]]])].length - 4} תאים ריקים. בחר תא, בדוק כמה חסר לסכום של הקבוצה, והקש על הספרה. בהדגמה טעויות לא נספרות.`, last: 1 }); return T; } }
};
function demo(g) { S.seen['d' + g] = 1; S.seen[g] = 1; save(); const D = DEMO[g]; delete cache['demo-' + g]; const p = { key: 'demo-' + g, g, lv: 0, i: 0, v: D.v, demo: 1 }; D.prep(puz(p)); go(play, p); }
// מריץ את הצעדים. הלוח נעול עד שמגיע התור של המשתמש
function guide(g) { const me = P, T = DEMO[g].steps(P.z); P.won = true; let i = 0, real = P.s;
  const free = () => { P.won = false; P.s = real; close(); paint(); };
  const run = () => { if (P !== me) return; const q = T[i]; P.s = q.show || real;
    const e = sheet(`<h3>${q.t}</h3><p>${q.x}</p><div class="two2"><button class="cta" id="gn">${q.last ? 'אני מסיים' : 'הבא'}</button>${q.last ? '' : `<button class="cta two" id="gs">${i + 1} מתוך ${T.length}, דילוג</button>`}</div>`, false, () => { stack.pop(); show(); });
    P.hint = q.h ? { hi: [], ...q.h } : null; paint(q.wave ? { wave: 1 } : {});
    $('#gn', e).onclick = () => { if (q.last) return free(); if (q.do) { q.do(real); q.h.place || q.h.v === 1 ? fx.put() : fx.tap(); } else fx.tap(); i++; run(); };
    if (!q.last) $('#gs', e).onclick = () => { for (; i < T.length - 1; i++) if (T[i].do) T[i].do(real); run(); }; };
  run(); }

theme(); go(home);
