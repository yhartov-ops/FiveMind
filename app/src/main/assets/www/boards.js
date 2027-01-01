// ציור ואינטראקציה של ארבעת הלוחות. לכל משחק: load, fresh, draw, solved, hint
const GAMES = {};
const JEWEL = ['#ea5a78', '#f2954a', '#ecd05a', '#83cc68', '#38b7a4', '#4fa9e8', '#7d86f0', '#b374e0', '#e592c4', '#a7b0c6', '#a5714d', '#c9f0b0'];
const svg = (w, body, extra = '') => `<svg viewBox="0 0 ${w} ${w}" ${extra}>${body}</svg>`;

/* ---------- סודוקו (משמש גם את קילר, כשיש z.K) ---------- */
GAMES.s = {
  name: 'סודוקו', levels: ['קל', 'בינוני', 'קשה', 'מומחה', 'אלוף', 'מאסטר', 'אגדה'], par: [300, 480, 780, 1080, 1500, 1800, 2400],
  rules: ['בכל שורה, טור וריבוע של 3×3 מופיעות הספרות 1 עד 9, כל אחת פעם אחת.', 'מקישים על תא ואז על ספרה. הקשה נוספת על אותה ספרה מוחקת.', '"הערות" רושם ספרות קטנות בתא. "מילוי" רושם את כל האפשרויות בכל התאים.', 'המספר הקטן מתחת לכל ספרה הוא כמה ממנה עוד חסרות.', 'ספרה שגויה מסומנת מיד באדום. אחרי 3 טעויות המשחק נפסל ומתחילים מחדש. אפשר לשנות את זה בהגדרות.', 'ריבוע שהושלם מסומן בירוק.', 'סמל הפלטה למעלה מחליף את צבעי הלוח.'],
  load(v) { const p = [...v].map(Number); let q; return { p, get sol() { return q || (q = Sudoku.solve(p, 1).sol); } }; },
  fresh: z => ({ g: z.p.slice(), n: Array(81).fill(0), x: Array(81).fill(0) }),
  solved: (z, s) => !s.g.includes(0) && s.g.every((d, i) => d === z.sol[i]),
  clash: (z, s, i, d) => Sudoku.PEERS[i].some(j => s.g[j] === d) || !!z.K && z.K.cells[z.K.ids[i]].some(j => j !== i && s.g[j] === d),
  // ריבועים של 3×3 שהושלמו. כשטעויות לא מסומנות, בודקים רק שאין ספרה כפולה
  boxes: (z, s, strict) => [0, 1, 2, 3, 4, 5, 6, 7, 8].filter(b => { const u = Sudoku.UNITS[18 + b]; return u.every(i => s.g[i] && (!strict || s.g[i] === z.sol[i])) && new Set(u.map(i => s.g[i])).size === 9; }),
  draw(z, s, o = {}) {
    const T = SUDTH[o.th] || SUDTH.night, K = z.K, C = 40, W = 360, h = o.hint, sel = o.sel, sd = sel != null ? s.g[sel] : 0; let b = `<rect width="${W}" height="${W}" rx="8" fill="${T.bg}"/>`;
    const rows = new Set(), cols = new Set(); if (sel != null) { rows.add(Sudoku.ROW(sel)); cols.add(Sudoku.COL(sel)); if (o.all && sd) s.g.forEach((d, i) => { if (d === sd) { rows.add(Sudoku.ROW(i)); cols.add(Sudoku.COL(i)); } }); }
    const done = this.boxes(z, s, o.strict), flash = o.flash || [];
    for (let i = 0; i < 81; i++) { const r = Sudoku.ROW(i), c = Sudoku.COL(i), x = c * C, y = r * C; let f = done.includes(Sudoku.BOX(i)) ? T.dn : '';
      if (sel != null && !h) { if (i === sel) f = T.sel; else if (sd && s.g[i] === sd) f = T.same; else if (rows.has(r) || cols.has(c)) f = T.rc; else if (!f && Sudoku.BOX(i) === Sudoku.BOX(sel)) f = T.bx; }
      if (h && h.hi.includes(i)) f = T.hi; if (h && h.place && h.place[0] === i) f = T.pl; if (h && h.bad === i) f = T.err;
      if (f) b += `<rect x="${x}" y="${y}" width="${C}" height="${C}" fill="${f}"/>`;
      const d = s.g[i], cut = h && h.elim ? (h.elim.find(e => e[0] === i) || [0, 0])[1] : 0;
      if (d) { const giv = z.p[i], bad = !giv && (o.strict ? d !== z.sol[i] : this.clash(z, s, i, d));
        if (bad) b += `<rect class="${i === o.pop ? 'fade' : ''}" x="${x + 1}" y="${y + 1}" width="38" height="38" rx="4" fill="${T.err}"/>`;
        b += `<text class="${o.wave != null || flash.includes(Sudoku.BOX(i)) ? 'wave' : i === o.pop ? 'pop' : ''}" ${o.wave != null ? `style="animation-delay:${(r + c) * 45}ms"` : flash.includes(Sudoku.BOX(i)) ? `style="animation-delay:${(r % 3 + c % 3) * 60}ms"` : ''} x="${x + 20}" y="${y + (K ? 32 : 29)}" text-anchor="middle" font-size="${K ? 24 : 26}" font-weight="${giv || bad ? 600 : 400}" fill="${bad ? T.et : giv ? T.giv : T.usr}">${d}</text>`; }
      else for (const k of Sudoku.digs(s.n[i] | cut)) { const q = cut >> k & 1; b += `<text x="${x + (K ? 11 : 8) + (k - 1) % 3 * (K ? 10 : 12)}" y="${y + (K ? 18 : 13) + ((k - 1) / 3 | 0) * (K ? 9 : 12)}" text-anchor="middle" font-size="${K ? 9.5 : 11}" font-weight="${q || k === sd ? 700 : 400}" fill="${q ? T.bad : k === sd ? T.usr : T.note}">${k}</text>`; }
      if (cut) b += `<rect x="${x + 2}" y="${y + 2}" width="36" height="36" rx="4" fill="none" stroke="${T.bad}" stroke-width="2"/>`;
    }
    let l = '', L = ''; for (let k = 1; k < 9; k++) { const q = `M${k * C} 0V${W}M0 ${k * C}H${W}`; if (k % 3) l += q; else L += q; }
    b += `<path d="${l}" stroke="${T.line}" stroke-width="1"/><path d="${L}" stroke="${T.box}" stroke-width="2.2"/>`;
    for (const q of done) b += `<rect class="${flash.includes(q) ? 'fade' : ''}" x="${q % 3 * 120 + 1.5}" y="${(q / 3 | 0) * 120 + 1.5}" width="117" height="117" rx="5" fill="none" stroke="${T.dl}" stroke-width="2.6"/>`;
    if (K) { let e = ''; const g = 3.2, same = (r, c, k) => r >= 0 && c >= 0 && r < 9 && c < 9 && K.ids[r * 9 + c] === k;
      for (let i = 0; i < 81; i++) { const r = Sudoku.ROW(i), c = Sudoku.COL(i), k = K.ids[i], x = c * C, y = r * C, X = x + C, Y = y + C, u = same(r - 1, c, k), d = same(r + 1, c, k), a = same(r, c - 1, k), w = same(r, c + 1, k);
        if (!u) e += `M${a ? x - (same(r - 1, c - 1, k) ? -g : 0) : x + g} ${y + g}H${w ? X + (same(r - 1, c + 1, k) ? g : 0) : X - g}`; if (!d) e += `M${a ? x + (same(r + 1, c - 1, k) ? g : 0) : x + g} ${Y - g}H${w ? X + (same(r + 1, c + 1, k) ? g : 0) : X - g}`;
        if (!a) e += `M${x + g} ${u ? y - (same(r - 1, c - 1, k) ? g : 0) : y + g}V${d ? Y + (same(r + 1, c - 1, k) ? g : 0) : Y - g}`; if (!w) e += `M${X - g} ${u ? y - (same(r - 1, c + 1, k) ? g : 0) : y + g}V${d ? Y + (same(r + 1, c + 1, k) ? g : 0) : Y - g}`; }
      b += `<path d="${e}" fill="none" stroke="${T.cage}" stroke-width="1.1" stroke-dasharray="3.2 2.4"/>`;
      K.cells.forEach((cs, j) => { const i = cs[0], x = Sudoku.COL(i) * C, y = Sudoku.ROW(i) * C, sum = cs.reduce((a, q) => a + s.g[q], 0), full = cs.every(q => s.g[q]), bad = sum > K.sums[j] || full && sum !== K.sums[j], t = String(K.sums[j]), w = t.length * 6.2 + 1.5; const sf = done.includes(Sudoku.BOX(i)) && sel == null ? T.dn : sel != null && !h && (i === sel ? T.sel : rows.has(Sudoku.ROW(i)) || cols.has(Sudoku.COL(i)) ? T.rc : 0);
        b += `<rect x="${x + 1.5}" y="${y + 1.5}" width="${w}" height="10.5" fill="${sf || T.bg}"/><text x="${x + 2.4}" y="${y + 10.6}" font-size="10.5" font-weight="600" fill="${bad ? T.bad : T.sum}">${t}</text>`; }); }
    return svg(W, b);
  },
  hint(z, s) {
    const w = s.g.findIndex((d, i) => d && d !== z.sol[i]); if (w >= 0) return { bad: w, hi: [], name: 'יש טעות', text: `הספרה ${s.g[w]} בתא המסומן לא נכונה. כדאי למחוק אותה לפני שממשיכים.`, act: 'מחיקה', do: t => { t.g[w] = 0; } };
    let h; if (z.K) { z.K.memo = {}; h = Killer.step(z.K, s.g.slice(), Killer.base(z.K, s.g).map((m, i) => m & ~s.x[i])); } else h = Sudoku.step(s.g, Sudoku.cands(s.g).map((m, i) => m & ~s.x[i])); if (!h) return null;
    return { ...h, act: h.place ? 'הצבת הספרה' : 'מחיקת האפשרויות', do: t => { if (h.place) this.put(t, ...h.place, z); else for (const [i, m] of h.elim) { t.x[i] |= m; t.n[i] &= ~m; } } };
  },
  fill(z, s) { let c; if (z.K) { z.K.memo = {}; c = Killer.base(z.K, s.g); Killer.tidy(z.K, s.g, c); } else c = Sudoku.cands(s.g); s.n = c.map((m, i) => m & ~s.x[i]); },
  put(s, i, d, z) { s.g[i] = d; s.n[i] = 0; for (const j of Sudoku.PEERS[i]) s.n[j] &= ~(1 << d); if (z && z.K) for (const j of z.K.cells[z.K.ids[i]]) if (j !== i) s.n[j] &= ~(1 << d); }
};
GAMES.k = { ...GAMES.s, name: 'סודוקו קילר', levels: GAMES.s.levels.slice(0, 5), par: [420, 660, 960, 1260, 1680],
  rules: ['כל חוקי הסודוקו חלים גם כאן.', 'בכל קבוצה מקווקוות, סכום הספרות שווה למספר הקטן שבפינה.', 'אותה ספרה לא חוזרת פעמיים באותה קבוצה.', 'טיפ: הסכום של כל שורה, טור או ריבוע הוא תמיד 45.', '"מילוי" רושם רק ספרות שמתאימות לצירופים האפשריים.', 'ספרה שגויה מסומנת מיד באדום, ואחרי 3 טעויות המשחק נפסל. אפשר לשנות את זה בהגדרות.'],
  load(v) { const [a, b, c] = v.split('|'), K = Killer.load([...a].map(x => x.charCodeAt(0) - 48), b.split(',').map(Number)), p = Array(81).fill(0); K.cells.forEach((cs, j) => { if (cs.length === 1) p[cs[0]] = K.sums[j]; }); return { K, p, sol: [...c].map(Number) }; } };

/* ---------- כתרים ---------- */
const crown = (x, y, k, f, cl = '', st = '') => `<g transform="translate(${x} ${y}) scale(${k})"><path class="${cl}" style="${st}" fill="${f}" d="M-11 8L-13-6L-5.5 0L0-10L5.5 0L13-6L11 8Z M-11 10H11V13H-11Z"/></g>`;
GAMES.c = {
  name: 'כתרים', levels: ['6×6', '7×7', '8×8', '9×9', '10×10', '11×11', '12×12'], par: [60, 130, 240, 400, 600, 900, 1200],
  rules: ['בכל שורה, בכל טור ובכל אזור צבע יש בדיוק כתר אחד.', 'כתרים לא נוגעים זה בזה, גם לא באלכסון.', 'הקשה ראשונה מסמנת נקודה, כלומר "אין כאן כתר". הקשה שנייה מציבה כתר, ושלישית מנקה.', 'אפשר לגרור אצבע כדי לסמן הרבה נקודות בבת אחת.'],
  load(v) { const reg = [...v].map(x => parseInt(x, 36)), n = Math.sqrt(reg.length); return { n, reg, B: Crowns.mk(n, reg), sol: Crowns.solve(n, reg, 1)[0] }; },
  fresh: z => ({ m: Array(z.n * z.n).fill(0) }),
  solved: (z, s) => z.sol.every(i => s.m[i] === 2) && s.m.filter(x => x === 2).length === z.sol.length,
  dots(z, cr) { const d = new Uint8Array(z.n * z.n); cr.forEach(i => z.B.A[i].forEach(j => { d[j] = 1; })); return d; },
  clash: (z, cr) => new Set(cr.filter(i => cr.some(j => j !== i && z.B.A[i].has(j)))),
  logic(z, s, cr, dt) { return Crowns.step(z.B, s.m.map((v, i) => v === 0 && !dt[i] ? 1 : 0), cr); },
  draw(z, s, o = {}) {
    const n = z.n, C = 360 / n, h = o.hint, cr = []; s.m.forEach((v, i) => { if (v === 2) cr.push(i); }); let b = '', e = ''; const dt = o.auto ? this.dots(z, cr) : [], cl = this.clash(z, cr);
    for (let i = 0; i < n * n; i++) { const r = i / n | 0, c = i % n, x = c * C, y = r * C, v = s.m[i], g = z.reg[i];
      const dim = h && !h.hi.includes(i) && !(h.elim || []).includes(i) && !(h.places || []).includes(i);
      b += `<rect x="${x}" y="${y}" width="${C + .5}" height="${C + .5}" fill="${JEWEL[g]}" ${dim ? 'opacity=".42"' : ''}/>`;
      if (c && z.reg[i - 1] !== g) e += `M${x} ${y}v${C}`; if (r && z.reg[i - n] !== g) e += `M${x} ${y}h${C}`;
      if (v === 1 || !v && dt[i]) b += `<circle cx="${x + C / 2}" cy="${y + C / 2}" r="${C * .085}" fill="#1b1738" opacity=".62"/>`;
      if (v === 2) { const bad = cl.has(i) || h && h.bad === i; if (bad) b += `<rect x="${x + 2}" y="${y + 2}" width="${C - 4}" height="${C - 4}" rx="4" fill="#c4182f"/>`;
        b += crown(x + C / 2, y + C / 2, C / 40, bad ? '#fff' : '#1b1738', o.wave != null ? 'wave' : i === o.pop ? 'pop' : '', o.wave != null ? `animation-delay:${r * 90}ms` : ''); }
      if (h && ((h.elim || []).includes(i) || h.bad === i)) b += `<path d="M${x + C * .3} ${y + C * .3}l${C * .4} ${C * .4}m0 ${-C * .4}l${-C * .4} ${C * .4}" stroke="#b00020" stroke-width="4" stroke-linecap="round"/>`;
      if (h && h.places && h.places.includes(i)) b += `<circle class="pulse" cx="${x + C / 2}" cy="${y + C / 2}" r="${C * .36}" fill="none" stroke="#1b1738" stroke-width="4"/>`; }
    let l = ''; for (let k = 1; k < n; k++) l += `M${k * C} 0V360M0 ${k * C}H360`;
    return svg(360, `<defs><clipPath id="cp"><rect width="360" height="360" rx="8"/></clipPath></defs><g clip-path="url(#cp)"><rect width="360" height="360" fill="#1b1738"/>${b}<path d="${l}" stroke="#1b1738" stroke-opacity=".25"/><path d="${e}" stroke="#1b1738" stroke-width="3.4" stroke-linecap="square"/></g>`);
  },
  hint(z, s) {
    const wc = s.m.findIndex((v, i) => v === 2 && !z.sol.includes(i)); if (wc >= 0) return { bad: wc, hi: [wc], text: 'הכתר המסומן לא נמצא במקום הנכון.', act: 'הסרת הכתר', do: t => { t.m[wc] = 0; } };
    const wx = s.m.findIndex((v, i) => v === 1 && z.sol.includes(i)); if (wx >= 0) return { bad: wx, hi: [wx], text: 'סימנת כאן שאין כתר, אבל התא הזה עדיין אפשרי.', act: 'מחיקת הנקודה', do: t => { t.m[wx] = 0; } };
    const cr = []; s.m.forEach((v, i) => { if (v === 2) cr.push(i); }); const h = this.logic(z, s, cr, this.dots(z, cr)); if (!h) return null; const pl = h.place == null ? [] : [].concat(h.place); h.place = pl.length ? pl[0] : undefined;
    return { ...h, places: pl, act: h.elim ? 'סימון נקודות' : pl.length > 1 ? 'הצבת הכתרים' : 'הצבת הכתר', do: t => { if (h.elim) h.elim.forEach(i => t.m[i] = 1); else pl.forEach(i => { t.m[i] = 2; }); } };
  }
};

/* ---------- קרן אור ---------- */
const LIGHT = [0, '#ff5470', '#4be58a', '#ffd84d', '#5b9dff', '#ff7af0', '#4fe8f0', '#ffffff'];
const LNAME = [0, 'אדום', 'ירוק', 'צהוב (אדום + ירוק)', 'כחול', 'ורוד (אדום + כחול)', 'תכלת (ירוק + כחול)', 'לבן (שלושת הצבעים)'];
GAMES.b = {
  name: 'קרן אור', levels: ['קל', 'בינוני', 'קשה', 'מומחה', 'אלוף'], par: [40, 90, 180, 300, 480],
  rules: ['מסובבים את המראות בהקשה, עד שכל נורה מקבלת בדיוק את הצבע שלה.', 'מראה מחזירה אור משני הצדדים.', 'מפצל, הריבוע עם הקו המקווקו, גם מחזיר את הקרן וגם מעביר אותה הלאה.', 'שתי קרניים שפוגעות באותה נורה מתערבבות: אדום + ירוק = צהוב, אדום + כחול = ורוד, ירוק + כחול = תכלת, ושלושתן יחד = לבן.', 'לא כל המראות נחוצות.'],
  load(v) { const [a, q] = v.split('|'), T = Beam.parse(a), n = Math.sqrt(T.length), sol = {}; let k = 0; T.forEach((t, i) => { if (Beam.turn(t)) { if (q[k] !== '?') sol[i] = +q[k]; k++; } }); return { n, T, sol }; },
  fresh: z => { const o = {}, a = {}; z.T.forEach((t, i) => { if (Beam.turn(t)) { o[i] = +t[1]; a[i] = +t[1] * 90; } }); return { o, a, k: 0 }; },
  solved: (z, s) => Beam.ok(z.T, Beam.trace(z.n, z.T, s.o).got),
  light(z, s, wave) {
    const C = 360 / z.n, r = Beam.trace(z.n, z.T, s.o), P = i => [(i % z.n + .5) * C, ((i / z.n | 0) + .5) * C], path = {}, uni = {};
    for (const [i, d, c, j] of r.seg) { const [x, y] = P(i); let [X, Y] = j < 0 ? [x + Beam.D[d][1] * C / 2, y + Beam.D[d][0] * C / 2] : P(j); if (j >= 0 && z.T[j] === '##') { X -= Beam.D[d][1] * C * .44; Y -= Beam.D[d][0] * C * .44; }
      const key = d === 0 || d === 3 ? [X, Y, x, y].join() : [x, y, X, Y].join(); uni[key] = (uni[key] || 0) | c; }
    for (const k in uni) { const [x, y, X, Y] = k.split(','); path[uni[k]] = (path[uni[k]] || '') + `M${x} ${y}L${X} ${Y}`; }
    let b = ''; for (const c in path) b += `<g fill="none" stroke-linecap="round" stroke="${LIGHT[c]}"><path d="${path[c]}" stroke-width="${C * .34}" opacity=".13"/><path d="${path[c]}" stroke-width="${C * .17}" opacity=".32"/><path d="${path[c]}" stroke-width="${C * .075}"/><path d="${path[c]}" stroke="#fff" stroke-width="${C * .025}" opacity=".85"/></g>`;
    z.T.forEach((t, i) => { if (t[0] !== 'T') return; const [x, y] = P(i), g = r.got[i] || 0, w = +t[1], on = g === w, R = C * .27;
      b += `<g class="${wave ? 'wave' : ''}">${on ? `<circle cx="${x}" cy="${y}" r="${C * .46}" fill="${LIGHT[w]}" opacity=".28"/>` : ''}<circle cx="${x}" cy="${y}" r="${R}" fill="${on ? LIGHT[w] : '#17142f'}" stroke="${LIGHT[w]}" stroke-width="${C * .075}"/>${on ? `<path d="M${x - R * .45} ${y}l${R * .35} ${R * .38}l${R * .6} ${-R * .75}" fill="none" stroke="#17142f" stroke-width="${C * .07}" stroke-linecap="round" stroke-linejoin="round"/>` : g ? `<circle cx="${x}" cy="${y}" r="${R * .42}" fill="${LIGHT[g]}"/>` : ''}</g>`; });
    return b;
  },
  draw(z, s, o = {}) {
    const n = z.n, C = 360 / n; let b = `<rect width="360" height="360" rx="8" fill="#110e26"/>`, m = '', dots = '';
    for (let y = 1; y < n; y++) for (let x = 1; x < n; x++) dots += `M${x * C} ${y * C}h.01`;
    b += `<path d="${dots}" stroke="#4a4280" stroke-width="3" stroke-linecap="round"/>`;
    z.T.forEach((t, i) => { const x = (i % n + .5) * C, y = ((i / n | 0) + .5) * C, q = C * .3, hi = o.hint && o.hint.hi.includes(i);
      if (t === '##') b += `<rect x="${x - C * .42}" y="${y - C * .42}" width="${C * .84}" height="${C * .84}" rx="4" fill="#3a3365"/><path d="M${x - C * .2} ${y + C * .2}L${x + C * .2} ${y - C * .2}" stroke="#54499060" stroke-width="3"/>`;
      if (Beam.turn(t)) { b += `<circle cx="${x}" cy="${y}" r="${C * .44}" fill="${hi ? '#7a5f2c' : '#241f48'}"/>`; if (hi) b += `<circle class="pulse" cx="${x}" cy="${y}" r="${C * .44}" fill="none" stroke="#ffc95c" stroke-width="3"/>`;
        m += `<g transform="translate(${x} ${y})"><g class="mir" data-m="${i}" style="transform:rotate(${s.a[i]}deg)"><rect x="${-q}" y="${-q}" width="${2 * q}" height="${2 * q}" fill="none"/>${t[0] === 'P' ? `<rect x="${-q * .98}" y="${-q * .98}" width="${q * 1.96}" height="${q * 1.96}" rx="3" fill="#cfe6ff1c" stroke="#b9c9f5" stroke-width="2"/><path d="M${-q * .98} ${q * .98}L${q * .98} ${-q * .98}" stroke="#fff" stroke-width="${C * .06}" stroke-dasharray="${C * .09} ${C * .08}"/>` : `<path d="M${-q} ${q}L${q} ${-q}" stroke="#e8edff" stroke-width="${C * .1}" stroke-linecap="round"/>`}</g></g>`; }
      if (t[0] === 'S') { const S = Beam.src(t); m += `<g transform="translate(${x} ${y}) rotate(${S.dir * 90})"><rect x="${-C * .3}" y="${-C * .22}" width="${C * .6}" height="${C * .62}" rx="6" fill="#d9d4f2"/><rect x="${-C * .16}" y="${-C * .42}" width="${C * .32}" height="${C * .24}" rx="3" fill="${LIGHT[S.col]}"/><circle cy="${C * .1}" r="${C * .13}" fill="${LIGHT[S.col]}"/></g>`; } });
    return svg(360, `${b}<g id="${o.mini ? '' : 'light'}">${GAMES.b.light(z, s, o.wave != null)}</g>${m}`);
  },
  hint(z, s) {
    // המראה השגויה הראשונה שהאור פוגע בה
    const r = Beam.trace(z.n, z.T, s.o); let x = -1;
    for (const g of r.seg) { const j = g[3]; if (j >= 0 && j in z.sol && s.o[j] !== z.sol[j]) { x = j; break; } }
    if (x < 0) return null; const p = r.seg.find(g => g[3] === x), d = Beam.REF[z.sol[x]][p[1]];
    return { hi: [x], text: `הקרן שמגיעה למ${z.T[x][0] === 'P' ? 'פצל המסומן צריכה להתפצל' : 'ראה המסומנת צריכה לפנות'} ${['למעלה', 'ימינה', 'למטה', 'שמאלה'][d]}.`, act: 'סיבוב', do: t => { GAMES.b.turn(t, x); } };
  },
  turn(s, i) { s.o[i] ^= 1; s.a[i] += 90; s.k++; }
};

/* ---------- קרח ---------- */
const stone = (C, main) => `<ellipse cy="${C * .05}" rx="${C * .4}" ry="${C * .39}" fill="#2c5570" opacity=".35"/><circle r="${C * .39}" fill="${main ? '#8d98a8' : '#6d7a8c'}"/><circle r="${C * .39}" fill="none" stroke="#ffffff" stroke-opacity=".35" stroke-width="1.5"/><circle r="${C * .27}" fill="${main ? '#e8413c' : '#28507a'}"/><path d="M${-C * .15} 0H${C * .13}" stroke="${main ? '#ffd9d2' : '#a9cbe8'}" stroke-width="${C * .12}" stroke-linecap="round"/>`;
GAMES.i = {
  name: 'קרח', levels: ['3–4 מהלכים', '5–6 מהלכים', '7–8 מהלכים', '9–11 מהלכים', '12–17 מהלכים', '18–21 מהלכים', '22+ מהלכים'], par: [40, 90, 180, 300, 480, 720, 960],
  rules: ['מביאים את האבן האדומה למרכז המטרה.', 'מחליקים אבן באצבע לאחד מארבעת הכיוונים. היא נעצרת רק כשהיא פוגעת בקיר, בגוש שלג או באבן אחרת.', 'האבן האדומה צריכה לעצור על המטרה. לעבור מעליה לא מספיק.', 'האבנים הכחולות משמשות כמעצורים, וגם אותן מותר להזיז.'],
  load(v) { const [w, p, g, k] = v.split('|'); return { w, n: Math.sqrt(w.length), p: p.split(',').map(Number), goal: +g, par: +k }; },
  fresh: z => ({ p: z.p.slice(), k: 0 }),
  solved: (z, s) => s.p[0] === z.goal,
  at: (z, i) => { const C = 360 / z.n; return [(i % z.n + .5) * C, ((i / z.n | 0) + .5) * C]; },
  draw(z, s, o = {}) {
    const n = z.n, C = 360 / n; let b = `<rect width="360" height="360" rx="8" fill="#d6f0fa"/>`, l = ''; for (let k = 1; k < n; k++) l += `M${k * C} 0V360M0 ${k * C}H360`;
    b += `<path d="${l}" stroke="#a9d8ea" stroke-width="1.5"/><path d="M20 120L70 60M250 340L340 230M150 30L175 5" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/>`;
    const [gx, gy] = this.at(z, z.goal); [[.46, '#2f7fc4'], [.34, '#fff'], [.22, '#e8413c'], [.09, '#fff']].forEach(([r, f]) => b += `<circle cx="${gx}" cy="${gy}" r="${C * r}" fill="${f}"/>`);
    [...z.w].forEach((t, i) => { if (t !== '#') return; const [x, y] = this.at(z, i), h = C / 2; b += `<rect x="${x - h + 2}" y="${y - h + 5}" width="${C - 4}" height="${C - 6}" rx="${C * .18}" fill="#7fb6cf"/><rect x="${x - h + 2}" y="${y - h + 2}" width="${C - 4}" height="${C - 9}" rx="${C * .18}" fill="#fbfeff"/>`; });
    s.p.forEach((q, k) => { const [x, y] = this.at(z, q); b += `<g class="stone" data-s="${k}" style="transform:translate(${x}px,${y}px)">${k === o.sel ? `<circle r="${C * .46}" fill="none" stroke="#1b1738" stroke-width="3"/>` : ''}<g class="${o.wave != null && !k ? 'wave' : ''}">${stone(C, !k)}</g></g>`; });
    if (o.hint) { const [k, d] = o.hint.mv, [x, y] = this.at(z, s.p[k]); b += `<g class="pulse" transform="translate(${x} ${y}) rotate(${d * 90})"><path d="M0 ${-C * .5}V${-C * .98}M${-C * .2} ${-C * .78}L0 ${-C * 1.02}L${C * .2} ${-C * .78}" fill="none" stroke="#1b1738" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g>`; }
    return svg(360, b);
  },
  hint(z, s) { const p = Ice.bfs(z.n, z.w, s.p, z.goal); if (!p) return { mv: [0, 0], hi: [], dead: 1, text: 'מהמצב הזה כבר אי אפשר להגיע למטרה. כדאי לחזור כמה מהלכים או להתחיל מחדש.', act: 'התחלה מחדש', do: t => { t.p = z.p.slice(); t.k = 0; } };
    const [k, d] = p[0]; return { hi: [], mv: p[0], text: `${p.length === 1 ? 'נשאר מהלך אחד' : `אפשר לסיים מכאן ב-${p.length} מהלכים`}. הבא: להחליק את האבן ${k ? 'הכחולה' : 'האדומה'} ${['למעלה', 'ימינה', 'למטה', 'שמאלה'][d]}.`, act: 'ביצוע המהלך', do: t => { t.p[k] = Ice.slide(z.n, z.w, t.p, k, d); t.k++; } }; }
};
