// חילוץ מפקק, לולאה וחיבור צבעים
const DIRT = ['למעלה', 'ימינה', 'למטה', 'שמאלה'];
const near = (b, e) => { const r = b.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 360, (e.clientY - r.top) / r.height * 360]; };

/* ---------- חילוץ מפקק ---------- */
const CARS = [['#e8413c', 'האדומה'], ['#4fa9e8', 'הכחולה'], ['#ecd05a', 'הצהובה'], ['#83cc68', 'הירוקה'], ['#f2954a', 'הכתומה'], ['#b374e0', 'הסגולה'], ['#38b7a4', 'הטורקיז'], ['#e592c4', 'הוורודה'], ['#dfe4ee', 'הלבנה'], ['#8c6a4f', 'החומה'], ['#5f6fd6', 'האינדיגו'], ['#93a0b5', 'האפורה'], ['#b9d44c', 'הליים'], ['#c4546e', 'הבורדו']];
GAMES.t = {
  name: 'חילוץ מפקק', levels: ['קל', 'בינוני', 'קשה', 'מומחה', 'אלוף', 'מאסטר', 'אגדה'], par: [45, 110, 220, 360, 540, 720, 960], C: 57, M: 9,
  rules: ['מוציאים את המכונית האדומה דרך היציאה מימין.', 'גוררים כל רכב קדימה או אחורה, לאורך הכיוון שלו בלבד.', 'אי אפשר לקפוץ מעל רכב אחר.', 'הזזה אחת נחשבת מהלך אחד, לכל מרחק.'],
  load(v) { const [a, k] = v.split('|'); return { cs: Traffic.parse(a), par: +k }; },
  fresh: z => ({ p: z.cs.map(c => c.a), k: 0, last: -1 }), solved: (z, s) => s.p[0] === 4,
  under: (z, s) => `${s.k === 1 ? 'מהלך אחד' : s.k + ' מהלכים'}, אפשר ב-${z.par}`,
  xy(c, a) { return c.o ? [this.M + c.f * this.C, this.M + a * this.C] : [this.M + a * this.C, this.M + c.f * this.C]; },
  car(c, i) { const C = this.C, w = c.l * C - 6, h = C - 8, f = CARS[i % CARS.length][0], t = c.l === 3; // מצויר אופקית, החזית מימין
    return `<g transform="${c.o ? `translate(${C} 0) rotate(90)` : ''}"><g transform="translate(3 4)"><rect x="1" y="3" width="${w}" height="${h}" rx="${t ? 7 : 13}" fill="#000" opacity=".3"/><path d="M${w * .17} -1h${w * .13}M${w * .7} -1h${w * .13}M${w * .17} ${h + 1}h${w * .13}M${w * .7} ${h + 1}h${w * .13}" stroke="#15161a" stroke-width="5" stroke-linecap="round"/><rect width="${w}" height="${h}" rx="${t ? 7 : 13}" fill="${f}"/>${t ? `<rect x="5" y="5" width="${w * .68}" height="${h - 10}" rx="4" fill="#fff" opacity=".28"/><path d="M${w * .25} 5v${h - 10}M${w * .47} 5v${h - 10}" stroke="#000" stroke-opacity=".16" stroke-width="2"/><rect x="${w * .8}" y="7" width="${w * .09}" height="${h - 14}" rx="4" fill="#1d2733"/>` : `<rect x="${w * .24}" y="7" width="${w * .44}" height="${h - 14}" rx="8" fill="#000" opacity=".16"/><path d="M${w * .64} 8q${w * .12} ${h / 2 - 8} 0 ${h - 16}l${w * .08} 3q${w * .08} ${-(h / 2 - 11)} 0 ${-(h - 22)}z" fill="#1d2733"/><path d="M${w * .26} 10q${-w * .05} ${h / 2 - 10} 0 ${h - 20}l${-w * .06} 2q${-w * .05} ${-(h / 2 - 12)} 0 ${-(h - 24)}z" fill="#1d2733"/>`}<path d="M${w - 4} 9v5M${w - 4} ${h - 14}v5" stroke="#fff6c9" stroke-width="4" stroke-linecap="round"/></g></g>`; },
  draw(z, s, o = {}) { const C = this.C, M = this.M; let b = `<rect width="360" height="360" rx="10" fill="#767d8a"/><rect x="${M}" y="${M}" width="342" height="342" rx="4" fill="#3b404a"/><rect x="348" y="${M + 2 * C + 2}" width="13" height="${C - 4}" fill="#3b404a"/><path d="M344 ${M + 2.5 * C - 9}l8 9l-8 9" fill="none" stroke="#ffd84d" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`, l = '';
    for (let k = 1; k < 6; k++) for (let j = 1; j < 6; j++) l += `M${M + k * C - 4} ${M + j * C}h8M${M + k * C} ${M + j * C - 4}v8`; b += `<path d="${l}" stroke="#5a616e" stroke-width="2"/>`;
    z.cs.forEach((c, i) => { const [x, y] = this.xy(c, s.p[i]); b += `<g class="${o.wave != null && !i ? 'drive' : ''}"><g class="car" data-c="${i}" style="transform:translate(${x}px,${y}px)">${this.car(c, i)}</g></g>`; });
    if (o.hint) { const [i, a] = o.hint.mv, c = z.cs[i], [x, y] = this.xy(c, a); b += `<rect class="pulse" x="${x + 3}" y="${y + 3}" width="${(c.o ? 1 : c.l) * C - 6}" height="${(c.o ? c.l : 1) * C - 6}" rx="10" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="9 7"/>`; }
    return svg(360, b); },
  hint(z, s) { const p = Traffic.solve(z.cs, s.p); if (!p) return null; const [i, a] = p[0], c = z.cs[i], d = a - s.p[i], n = Math.abs(d);
    return { hi: [], mv: p[0], text: `${p.length === 1 ? 'נשאר מהלך אחד' : `אפשר לסיים מכאן ב-${p.length} מהלכים`}. הבא: ${c.l === 3 ? 'המשאית' : 'המכונית'} ${CARS[i % CARS.length][1]}, ${n === 1 ? 'משבצת אחת' : n === 2 ? 'שתי משבצות' : n + ' משבצות'} ${DIRT[c.o ? (d > 0 ? 2 : 0) : (d > 0 ? 1 : 3)]}.`, act: 'ביצוע המהלך', do: t => { this.mv(t, i, a); } }; },
  mv(s, i, a) { if (s.last !== i) s.k++; s.last = i; s.p[i] = a; },
  bind(b) { let i = -1, c, lo, hi, st, a0, cur, el;
    b.onpointerdown = e => { if (P.won) return; const [x, y] = near(b, e), q = Math.floor((x - this.M) / this.C), r = Math.floor((y - this.M) / this.C); if (q < 0 || r < 0 || q > 5 || r > 5) return; i = Traffic.grid(P.z.cs, P.s.p)[r * 6 + q]; if (i < 0) return; if (layer.innerHTML) { close(); paint(); }
      try { b.setPointerCapture(e.pointerId); } catch (_) { } c = P.z.cs[i];[lo, hi] = Traffic.range(P.z.cs, P.s.p, i); st = c.o ? y : x; a0 = cur = P.s.p[i]; el = b.querySelector(`[data-c="${i}"]`); el.style.transition = 'none'; };
    b.onpointermove = e => { if (i < 0) return; const [x, y] = near(b, e); cur = Math.max(lo, Math.min(hi, a0 + ((c.o ? y : x) - st) / this.C)); const [X, Y] = this.xy(c, cur); el.style.transform = `translate(${X}px,${Y}px)`; };
    b.onpointerup = b.onpointercancel = () => { if (i < 0) return; const j = i, a = Math.round(cur), [X, Y] = this.xy(c, a); i = -1; el.style.transition = ''; el.style.transform = `translate(${X}px,${Y}px)`; if (a === a0) return; snap(); this.mv(P.s, j, a); fx.slide(); $('.under').textContent = this.under(P.z, P.s); if (this.solved(P.z, P.s)) return win(140); keep(); }; }
};

/* ---------- לולאה ---------- */
GAMES.l = {
  name: 'לולאה', levels: ['5×5', '6×6', '7×7', '8×8', '10×10'], par: [60, 150, 270, 420, 720],
  rules: ['מציירים קו אחד סגור שעובר בין הנקודות, בלי הצטלבויות ובלי קצוות פתוחים.', 'כל מספר אומר כמה מארבע הצלעות סביבו הן חלק מהקו.', 'הקשה ליד צלע מציירת קו. הקשה נוספת מסמנת X, כלומר "אין כאן קו", ושלישית מנקה.', 'אפשר גם לגרור אצבע מנקודה לנקודה.'],
  load(v) { const cl = [...v].map(x => x === '.' ? -1 : +x), n = Math.sqrt(cl.length); let q; return { n, cl, G: Loop.geo(n), get sol() { return q || (q = Loop.solve(n, cl).s); } }; },
  fresh: z => ({ e: Array(z.G.E).fill(0) }), solved: (z, s) => Loop.check(z.n, z.cl, s.e),
  under(z, s) { let a = 0, k = 0; z.cl.forEach((c, i) => { if (c < 0) return; a++; if (z.G.cell[i].filter(e => s.e[e] === 1).length === c) k++; }); return `${k} מתוך ${a} מספרים מסודרים`; },
  M: 18, pt(z, v) { const C = 324 / z.n; return [this.M + v % (z.n + 1) * C, this.M + (v / (z.n + 1) | 0) * C]; },
  draw(z, s, o = {}) { const n = z.n, C = 324 / n, M = this.M, h = o.hint, G = z.G; let b = '<rect width="360" height="360" rx="8" fill="#0f2f33"/>';
    if (o.wave != null) { let ins = ''; for (let r = 0; r < n; r++) { let on = 0; for (let c = 0; c < n; c++) { if (s.e[(n + 1) * n + r * (n + 1) + c] === 1) on ^= 1; if (on) ins += `M${M + c * C} ${M + r * C}h${C}v${C}h${-C}z`; } } b += `<path class="fade" d="${ins}" fill="#ffc95c" opacity=".28"/>`; }
    if (h) for (const i of h.hi) if (i >= 0) b += `<rect x="${M + i % n * C + 3}" y="${M + (i / n | 0) * C + 3}" width="${C - 6}" height="${C - 6}" rx="6" fill="#8a6a1e"/>`;
    z.cl.forEach((c, i) => { if (c < 0) return; const k = G.cell[i].filter(e => s.e[e] === 1).length, x = G.cell[i].filter(e => s.e[e] === 2).length, bad = k > c || 4 - x < c; b += `<text x="${M + (i % n + .5) * C}" y="${M + ((i / n | 0) + .5) * C + C * .17}" text-anchor="middle" font-size="${C * .48}" font-weight="600" fill="${bad ? '#ff7a66' : k === c ? '#5d9a97' : '#eafdfb'}">${c}</text>`; });
    let li = '', red = '', xs = '', gh = ''; const deg = G.vert.map(a => a.filter(e => s.e[e] === 1).length);
    const seg = e => { const [a, c] = G.ends[e], [x, y] = this.pt(z, a), [X, Y] = this.pt(z, c); return `M${x} ${y}L${X} ${Y}`; };
    s.e.forEach((v, e) => { const [a, c] = G.ends[e]; if (v === 1) { if (deg[a] > 2 || deg[c] > 2 || h && h.bad === e) red += seg(e); else li += seg(e); } else { const [x, y] = this.pt(z, a), [X, Y] = this.pt(z, c); if (v === 2 && !o.mini) { const q = C * .07, mx = (x + X) / 2, my = (y + Y) / 2; xs += `M${mx - q} ${my - q}l${2 * q} ${2 * q}m0 ${-2 * q}l${-2 * q} ${2 * q}`; } else if (!o.mini) gh += seg(e); } });
    b += `<path d="${gh}" stroke="#23555a" stroke-width="1.5"/><path d="${xs}" stroke="#ff9d8a" stroke-width="2" stroke-linecap="round"/><path d="${li}" stroke="#ffc95c" stroke-width="${C * .13}" stroke-linecap="round"/><path d="${red}" stroke="#ff5a4a" stroke-width="${C * .13}" stroke-linecap="round"/>`;
    let d = ''; for (let v = 0; v < G.vert.length; v++) { const [x, y] = this.pt(z, v); d += `M${x} ${y}h.01`; } b += `<path d="${d}" stroke="#bfe5e2" stroke-width="${Math.max(4.5, C * .11)}" stroke-linecap="round"/>`;
    if (h && h.set) b += `<path class="pulse" d="${h.set.map(seg).join('')}" stroke="${h.v === 1 ? '#fff' : '#ff7a66'}" stroke-width="${C * .15}" stroke-linecap="round" ${h.v === 2 ? `stroke-dasharray="2 ${C * .2}"` : ''}/>`;
    if (h && h.vx != null) { const [x, y] = this.pt(z, h.vx); b += `<circle cx="${x}" cy="${y}" r="${C * .2}" fill="none" stroke="#fff" stroke-width="3"/>`; }
    return svg(360, b); },
  hint(z, s) { const w = s.e.findIndex((v, e) => v && v !== z.sol[e]); if (w >= 0) return { bad: w, set: [w], v: s.e[w] === 1 ? 2 : 1, hi: [], text: s.e[w] === 1 ? 'הקו המסומן לא במקום הנכון.' : 'סימנת X בצלע שיש בה קו.', act: 'מחיקת הסימון', do: t => { t.e[w] = 0; } };
    const q = s.e.slice(), pre = []; let h; // סימוני X מובנים מאליהם נרשמים יחד עם הצעד המעניין הראשון
    while ((h = Loop.step(z.n, z.cl, q)) && h.v === 2 && h.lv < 2) h.set.forEach(e => { q[e] = 2; pre.push(e); }); if (!h) return null;
    return { ...h, act: h.v === 1 ? 'ציור הקו' : 'סימון X', do: t => { pre.forEach(e => t.e[e] = 2); h.set.forEach(e => t.e[e] = h.v); } }; },
  bind(b) { let on = 0, moved, v0, val, sx, sy; const M = this.M;
    const vert = (x, y) => { const n = P.z.n, C = 324 / n, c = Math.round((x - M) / C), r = Math.round((y - M) / C); return c < 0 || r < 0 || c > n || r > n || Math.hypot(x - M - c * C, y - M - r * C) > C * .42 ? -1 : r * (n + 1) + c; };
    const edge = (x, y) => { let best = -1, d = 1e9; const C = 324 / P.z.n; P.z.G.ends.forEach(([a, c], e) => { const [x1, y1] = this.pt(P.z, a), [x2, y2] = this.pt(P.z, c), q = Math.hypot(x - (x1 + x2) / 2, y - (y1 + y2) / 2); if (q < d) { d = q; best = e; } }); return d < C * .55 ? best : -1; };
    b.onpointerdown = e => { if (P.won) return; on = 1; moved = 0; val = 0; [sx, sy] = near(b, e); v0 = vert(sx, sy); try { b.setPointerCapture(e.pointerId); } catch (_) { } };
    b.onpointermove = e => { if (!on || P.won) return; const [x, y] = near(b, e); if (Math.hypot(x - sx, y - sy) > 324 / P.z.n * .5) moved = 1; const v = vert(x, y); if (v < 0 || v === v0) return; if (v0 >= 0) { const k = P.z.G.ends.findIndex(([a, c]) => a === v0 && c === v || a === v && c === v0); if (k >= 0) { if (!val) { snap(); val = P.s.e[k] === 1 ? -1 : 1; } moved = 1; P.s.e[k] = val === 1 ? 1 : 0; fx.tap(); if (layer.innerHTML) close(); paint(); } } v0 = v; };
    b.onpointerup = e => { if (!on) return; on = 0; if (P.won) return; if (val) return changed(); if (moved) return; const k = edge(...near(b, e)); if (k < 0) return; snap(); P.s.e[k] = (P.s.e[k] + 1) % 3; P.s.e[k] === 1 ? fx.put() : fx.tap(); changed(); }; b.onpointercancel = () => { if (on && val) changed(); on = 0; }; }
};

/* ---------- חיבור צבעים ---------- */
const PIPE = [['#ff5470', 'האדום'], ['#4f9dff', 'הכחול'], ['#ffd84d', 'הצהוב'], ['#4be58a', 'הירוק'], ['#ff9640', 'הכתום'], ['#b06cf0', 'הסגול'], ['#4fe8f0', 'התכלת'], ['#ffa6dc', 'הוורוד'], ['#e8ecf7', 'הלבן'], ['#a8714a', 'החום'], ['#2c8f86', 'הטורקיז'], ['#a3ad2e', 'הזית']];
GAMES.f = {
  name: 'חיבור צבעים', levels: ['5×5', '6×6', '7×7', '8×8', '9×9', '10×10', '11×11'], par: [30, 60, 120, 210, 330, 480, 660],
  rules: ['גוררים קו בין כל שתי נקודות באותו צבע.', 'קווים לא מצטלבים.', 'בסוף כל משבצת בלוח מלאה.', 'גרירה על קו אחר חותכת אותו. הקשה על נקודה מוחקת את הקו שלה.'],
  load(v) { const [a, q] = v.split('|'), n = Math.sqrt(a.length), t = [...a].map(x => x === '.' ? -1 : parseInt(x, 36)), k = Math.max(...t) + 1, e = [...Array(k)].map((_, c) => t.flatMap((x, i) => x === c ? [i] : []));
    const sol = e.map(([a0, b0], c) => { const p = [a0]; while (p[p.length - 1] !== b0) { const x = p[p.length - 1], y = [x - n, x + n, x % n ? x - 1 : -1, x % n < n - 1 ? x + 1 : -1].find(j => j >= 0 && parseInt(q[j], 36) === c && !p.includes(j)); p.push(y); } return p; }); return { n, t, k, e, q: [...q].map(x => parseInt(x, 36)), sol }; },
  fresh: z => ({ p: z.e.map(() => []) }), full: (z, s, c) => s.p[c].length > 1 && z.t[s.p[c][s.p[c].length - 1]] === c,
  solved(z, s) { return s.p.every((_, c) => this.full(z, s, c)) && s.p.reduce((a, p) => a + p.length, 0) === z.n * z.n; },
  under(z, s) { const k = s.p.filter((_, c) => this.full(z, s, c)).length, m = s.p.reduce((a, p) => a + p.length, 0); return k === z.k && m < z.n * z.n ? 'הכול מחובר, אבל נשארו משבצות ריקות' : `${k} מתוך ${z.k} זוגות, ${Math.round(m / z.n / z.n * 100)}% מהלוח`; },
  draw(z, s, o = {}) { const n = z.n, C = 360 / n, h = o.hint, xy = i => [(i % n + .5) * C, ((i / n | 0) + .5) * C]; let b = '<rect width="360" height="360" rx="8" fill="#15161f"/>', l = '';
    s.p.forEach((p, c) => p.forEach(i => b += `<rect x="${i % n * C}" y="${(i / n | 0) * C}" width="${C}" height="${C}" fill="${PIPE[c][0]}" opacity=".17"/>`));
    for (let k = 1; k < n; k++) l += `M${k * C} 0V360M0 ${k * C}H360`; b += `<path d="${l}" stroke="#3b3d50" stroke-width="1.5"/>`;
    const ln = (p, c, w, x = '') => p.length > 1 ? `<path ${x} d="M${p.map(i => xy(i).join(' ')).join('L')}" fill="none" stroke="${PIPE[c][0]}" stroke-width="${C * w}" stroke-linecap="round" stroke-linejoin="round"/>` : '';
    s.p.forEach((p, c) => b += ln(p, c, .34, h && h.bad === c ? 'class="pulse"' : '')); if (h && h.c != null) b += ln(z.sol[h.c], h.c, .2, 'class="pulse"');
    z.t.forEach((c, i) => { if (c < 0) return; const [x, y] = xy(i); b += `<circle class="${o.wave != null ? 'wave' : ''}" cx="${x}" cy="${y}" r="${C * .33}" fill="${PIPE[c][0]}"/>${this.full(z, s, c) ? `<circle cx="${x}" cy="${y}" r="${C * .1}" fill="#15161f"/>` : ''}`; });
    return svg(360, b); },
  hint(z, s) { const w = s.p.findIndex((p, c) => p.some(i => z.q[i] !== c)); if (w >= 0) return { bad: w, hi: [], text: `הקו ${PIPE[w][1]} עובר במשבצת ששייכת לצבע אחר.`, act: 'מחיקת הקו', do: t => { t.p[w] = []; } };
    const c = z.sol.map((p, i) => [p.length, i]).filter(x => !this.full(z, s, x[1])).sort((a, b) => a[0] - b[0])[0]; if (!c) return null; return { c: c[1], hi: [], text: `כך עובר הקו ${PIPE[c[1]][1]}.`, act: 'ציור הקו', do: t => { t.p[c[1]] = z.sol[c[1]].slice(); } }; },
  bind(b) { let c = -1, old, fresh; const cell = e => { const [x, y] = near(b, e), n = P.z.n, C = 360 / n, q = Math.floor(x / C), r = Math.floor(y / C); return q < 0 || r < 0 || q >= n || r >= n ? -1 : r * n + q; };
    const stepTo = j => { const z = P.z, s = P.s, p = s.p[c], x = p[p.length - 1], n = z.n; if (j === x) return true; const at = p.indexOf(j); if (at >= 0) { p.length = at + 1; return true; } if (Math.abs((j / n | 0) - (x / n | 0)) + Math.abs(j % n - x % n) !== 1) return false; if (z.t[j] >= 0 && z.t[j] !== c) return false; if (p.length > 1 && z.t[x] === c) return false;
      s.p.forEach((q, k) => { if (k !== c) { const a = q.indexOf(j); if (a >= 0) q.length = a <= 1 ? 0 : a; } }); p.push(j); if (z.t[j] === c) fx.put(); return true; };
    b.onpointerdown = e => { if (P.won) return; const i = cell(e); if (i < 0) return; const s = P.s; c = P.z.t[i]; if (c < 0) c = s.p.findIndex(p => p.includes(i)); if (c < 0) return; if (layer.innerHTML) close(); old = JSON.stringify(s); fresh = P.z.t[i] === c; if (fresh) { s.p[c] = [i]; } else s.p[c].length = s.p[c].indexOf(i) + 1; try { b.setPointerCapture(e.pointerId); } catch (_) { } fx.tap(); paint(); };
    b.onpointermove = e => { if (c < 0 || P.won) return; const j = cell(e), n = P.z.n; if (j < 0) return; let g = 0, ch = false; for (;;) { const p = P.s.p[c], x = p[p.length - 1]; if (x === j || g++ > 2 * n) break; if (p.includes(j)) { stepTo(j); ch = true; break; } const dr = (j / n | 0) - (x / n | 0), dq = j % n - x % n, A = x + Math.sign(dr) * n, B = x + Math.sign(dq); const o = Math.abs(dr) >= Math.abs(dq) ? [dr ? A : -1, dq ? B : -1] : [dq ? B : -1, dr ? A : -1]; if (!(o[0] >= 0 && stepTo(o[0]) || o[1] >= 0 && stepTo(o[1]))) break; ch = true; } if (ch) paint(); };
    b.onpointerup = b.onpointercancel = () => { if (c < 0) return; if (P.s.p[c].length < 2) P.s.p[c] = []; c = -1; const now = JSON.stringify(P.s); if (now !== old) { P.hist.push(old); P.touched = true; changed(); } else paint(); }; }
};
