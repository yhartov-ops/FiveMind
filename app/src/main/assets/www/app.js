// מסכים, שמירה, לוח יומי, טיימר ורמזים
const $ = (q, e = document) => e.querySelector(q), app = $('#app'), layer = $('#layer');
const ORDER = ['c', 'b', 'i', 's'];
const DAYLV = [0, 1, 1, 2, 2, 3, 3], EPOCH = Date.UTC(2026, 11, 27);
const MARK = {
  c: `<svg class="mk" viewBox="-17 -17 34 34"><rect x="-17" y="-17" width="34" height="34" rx="6" fill="#ecd05a"/>${crown(0, -1, .9, '#1b1738')}</svg>`,
  b: '<svg class="mk" viewBox="0 0 34 34"><rect width="34" height="34" rx="6" fill="#110e26"/><path d="M0 24H18V0" fill="none" stroke="#ff5470" stroke-width="7" opacity=".35"/><path d="M0 24H18V0" fill="none" stroke="#ff5470" stroke-width="3"/><path d="M11 31L25 17" stroke="#e8edff" stroke-width="4" stroke-linecap="round"/></svg>',
  i: `<svg class="mk" viewBox="-17 -17 34 34"><rect x="-17" y="-17" width="34" height="34" rx="6" fill="#d6f0fa"/>${stone(34, true)}</svg>`,
  s: '<svg class="mk" viewBox="0 0 34 34"><rect width="34" height="34" rx="6" fill="#6a5cc4"/><text x="17" y="25" text-anchor="middle" font-size="22" font-weight="600" fill="#fff">9</text></svg>'
};
const IC = Object.fromEntries(Object.entries({
  back: '<path d="M9 5l7 7-7 7"/>', undo: '<path d="M8 5L4 9l4 4M4 9h9a6 6 0 010 12H9"/>', reset: '<path d="M20 11a8 8 0 10-2 6M20 5v6h-6"/>', hint: '<path d="M9 18h6M10 21h4M8.5 15a6 6 0 117 0"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 113.4 2.3c-.6.3-.9.7-.9 1.4M12 16.6v.1"/>', gear: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>', stat: '<path d="M5 20v-7M12 20V5M19 20v-10"/>',
  ok: '<path d="M5 13l5 5L20 7"/>', note: '<path d="M4 20l1-4L16 5l3 3L8 19z"/>', fill: '<path d="M5 5h.1M12 5h.1M19 5h.1M5 12h.1M12 12h.1M19 12h.1M5 19h.1M12 19h.1M19 19h.1" stroke-width="3.4"/>', fwd: '<path d="M15 5l-7 7 7 7"/>'
}).map(([k, v]) => [k, `<svg class="ic" viewBox="0 0 24 24">${v}</svg>`]));

/* ---- שמירה ---- */
const S = { set: { snd: 1, vib: 1, auto: 1, strict: 0, clock: 1 }, done: {}, cur: {}, skill: { s: 1, c: 0, b: 0, i: 0 }, seen: {} };
try { const o = JSON.parse(localStorage.getItem('fivemind') || '{}'); for (const k in S) Object.assign(S[k], o[k]); } catch (e) { }
const save = () => { try { localStorage.setItem('fivemind', JSON.stringify(S)); } catch (e) { } };

/* ---- צליל ורטט ---- */
let AC;
function tone(f, t = 0, d = .09, v = .12, type = 'sine') { if (!S.set.snd) return; try { AC = AC || new AudioContext(); if (AC.state === 'suspended') AC.resume(); const o = AC.createOscillator(), g = AC.createGain(), T = AC.currentTime + t; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, T); g.gain.linearRampToValueAtTime(v, T + .008); g.gain.exponentialRampToValueAtTime(.0001, T + d); o.connect(g).connect(AC.destination); o.start(T); o.stop(T + d + .02); } catch (e) { } }
const buzz = ms => { if (S.set.vib && window.Android) try { Android.vibrate(ms); } catch (e) { } };
const fx = { tap() { tone(520, 0, .05, .06, 'triangle'); buzz(8); }, put() { tone(660, 0, .1); tone(990, .03, .1, .05); buzz(14); }, slide() { tone(300, 0, .16, .05); tone(190, .17, .07, .12, 'triangle'); buzz(12); }, no() { tone(170, 0, .14, .1, 'triangle'); buzz(30); }, win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .1, .35, .1)); buzz(60); } };

/* ---- תאריכים ולוחות ---- */
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const today = () => iso(new Date());
const dnum = s => { const [y, m, d] = s.split('-').map(Number); return Math.round((Date.UTC(y, m - 1, d) - EPOCH) / 864e5); };
const shift = (s, k) => { const [y, m, d] = s.split('-').map(Number); return iso(new Date(y, m - 1, d + k)); };
const dlong = (s, o = { weekday: 'long', day: 'numeric', month: 'long' }) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('he-IL', o); };
function daily(g, date) { const n = Math.max(0, dnum(date)), w = n % 7, W = (n / 7) | 0, lv = DAYLV[w], L = DATA.day[g][lv]; return { key: `d-${date}-${g}`, g, lv, date, v: L[(lv ? W * 2 + (w + 1) % 2 : W) % L.length] }; }
const free = (g, lv, i) => ({ key: `f-${g}-${lv}-${i}`, g, lv, i, v: DATA.free[g][lv][i] });
const nextFree = (g, lv) => { const L = DATA.free[g][lv]; let i = L.findIndex((_, k) => !S.done[`f-${g}-${lv}-${k}`]); return i < 0 ? Math.random() * L.length | 0 : i; };
const cnt = (g, lv) => DATA.free[g][lv].reduce((n, _, k) => n + (S.done[`f-${g}-${lv}-${k}`] ? 1 : 0), 0);
const dayDone = d => ORDER.filter(g => S.done[`d-${d}-${g}`]).length;
const onTime = d => ORDER.some(g => { const r = S.done[`d-${d}-${g}`]; return r && r.d === d; });
function streak() { let d = today(), n = 0; if (!onTime(d)) d = shift(d, -1); while (onTime(d)) { n++; d = shift(d, -1); } return n; }
const rec = g => Math.min(4, Math.max(0, Math.floor(S.skill[g])));
const mmss = t => `${(t / 60) | 0}:${String((t | 0) % 60).padStart(2, '0')}`;
const cache = {}; const puz = p => cache[p.key] || (cache[p.key] = GAMES[p.g].load(p.v));

/* ---- ניווט ---- */
let stack = [], P = null;
function go(fn, ...a) { stack.push([fn, a]); show(); }
function show() { stopPlay(); close(); const [f, a] = stack[stack.length - 1]; app.scrollTop = 0; f(...a); }
function back() { if (layer.innerHTML) { const c = layer.onclose; close(); if (c) c(); else if (P) paint(); return true; } if (stack.length > 1) { stack.pop(); show(); return true; } return false; }
window.onBack = back;
function close() { layer.innerHTML = ''; layer.className = ''; layer.onclose = null; if (P) P.hint = null; }
function sheet(html, dim, onclose) { layer.innerHTML = `<div class="sheet">${html}</div>`; layer.className = dim ? 'dim' : ''; layer.onclose = onclose || null; return layer.firstChild; }
layer.addEventListener('click', e => { if (e.target === layer) back(); });
const on = (q, fn, root = app) => root.querySelectorAll(q).forEach(e => e.onclick = () => fn(e));
const head = (t, extra = '') => `<div class="top"><button class="ib" data-back aria-label="חזרה">${IC.back}</button><h1>${t}</h1>${extra}</div>`;

/* ---- בית ---- */
function boardsHtml(date) {
  return `<div class="boards">${ORDER.map(g => { const p = daily(g, date), z = puz(p), r = S.done[p.key], c = S.cur[p.key], G = GAMES[g];
    return `<button class="bd ${r ? 'done' : ''}" data-d="${g}"><div class="pic">${G.draw(z, c ? c.s : G.fresh(z), { mini: 1, auto: 1 })}${r ? `<div class="ok">${IC.ok}</div>` : ''}</div><b>${G.name}</b><span>${r ? 'נפתר ב-' + mmss(r.t) : c ? 'באמצע, ' + mmss(c.t) : G.levels[p.lv]}</span></button>`; }).join('')}</div>`;
}
const ring = (n, now) => { const L = 2 * Math.PI * 13; return `<svg width="34" height="34" viewBox="0 0 34 34"><circle cx="17" cy="17" r="13" fill="${n === 4 ? '#ffc95c' : 'none'}" stroke="${now ? '#8f83cf' : '#433b78'}" stroke-width="4"/>${n && n < 4 ? `<circle cx="17" cy="17" r="13" fill="none" stroke="#ffc95c" stroke-width="4" stroke-dasharray="${L * n / 4} ${L}" transform="rotate(-90 17 17)" stroke-linecap="round"/>` : ''}${n === 4 ? '<path d="M11 17l4 4 8-8" fill="none" stroke="#2b1e00" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' : ''}</svg>`; };
function home() {
  const t = today(), wd = ((dnum(t) % 7) + 7) % 7, st = streak(), sun = shift(t, -wd);
  app.innerHTML = `<div class="page home"><div class="top"><h1 style="flex:1">הלוחות של היום</h1><button class="ib" id="st" aria-label="נתונים">${IC.stat}</button><button class="ib" id="se" aria-label="הגדרות">${IC.gear}</button></div>
  <p class="date">${dlong(t)}</p>${boardsHtml(t)}
  <button class="week" id="wk" aria-label="לוח שנה">${[...'אבגדהוש'].map((c, i) => `<div class="${i === wd ? 'now' : ''}">${ring(dayDone(shift(sun, i)), i === wd)}${c}</div>`).join('')}</button>
  <div class="wnote"><span>קל בראשון, הכי קשה בשבת</span>${st ? `<em>${st === 1 ? 'יום אחד ברצף' : st + ' ימים ברצף'}</em>` : ''}</div>
  <h2>משחק חופשי</h2>${ORDER.map(g => `<button class="row" data-g="${g}">${MARK[g]}<div class="g"><b>${GAMES[g].name}</b><small>מתאים לך עכשיו: ${GAMES[g].levels[rec(g)]}</small></div>${IC.fwd}</button>`).join('')}</div>`;
  on('[data-d]', e => go(play, daily(e.dataset.d, t))); on('[data-g]', e => go(game, e.dataset.g));
  $('#st').onclick = () => go(stats); $('#se').onclick = () => go(settings); $('#wk').onclick = () => go(cal, t);
}
function game(g) {
  const G = GAMES[g], r = rec(g);
  app.innerHTML = `<div class="page">${head(G.name, `<button class="ib" id="hp" aria-label="איך משחקים">${IC.help}</button>`)}
  ${G.levels.map((n, l) => { const c = cnt(g, l), i = nextFree(g, l), cur = S.cur[`f-${g}-${l}-${i}`]; return `<button class="row" data-l="${l}"><div class="g"><b>${n}</b><small class="${l === r ? 'rec' : ''}">${cur ? 'להמשיך את לוח ' + (i + 1) : l === r ? 'מתאים לך עכשיו' : c === 150 ? 'הכול נפתר' : 'לוח ' + (i + 1)}</small><div class="bar"><i style="width:${c / 1.5}%"></i></div></div><span class="n">${c}/150</span></button>`; }).join('')}
  <p class="wnote" style="margin-top:16px">ההמלצה משתנה לפי הזמן ומספר הרמזים בלוחות שפתרת.</p></div>`;
  on('[data-back]', back); on('[data-l]', e => go(play, free(g, +e.dataset.l, nextFree(g, +e.dataset.l)))); $('#hp').onclick = () => rules(g);
}
function cal(sel, ym = sel.slice(0, 7)) {
  const [y, m] = ym.split('-').map(Number), n = new Date(y, m, 0).getDate(), lead = new Date(y, m - 1, 1).getDay(), t = today(); let c = '';
  for (let i = 0; i < lead; i++) c += '<div></div>';
  for (let d = 1; d <= n; d++) { const s = `${ym}-${String(d).padStart(2, '0')}`; c += `<button data-s="${s}" class="${s === sel ? 'sel' : ''} ${s === t ? 'td' : ''}" ${s > t || dnum(s) < 0 ? 'disabled' : ''}>${d}${ring(dayDone(s)).replace(/(width|height)="34" /g, '$1="20" ')}</button>`; }
  const mv = k => iso(new Date(y, m - 1 + k, 1)).slice(0, 7), pv = mv(-1) >= '2026-12', nx = mv(1) <= t.slice(0, 7);
  app.innerHTML = `<div class="page">${head('לוחות מימים קודמים')}<div class="top"><button class="ib" id="pv" ${pv ? '' : 'style="visibility:hidden"'} aria-label="חודש קודם">${IC.back}</button><div style="flex:1;text-align:center;font-weight:600">${dlong(ym + '-01', { month: 'long', year: 'numeric' })}</div><button class="ib" id="nx" ${nx ? '' : 'style="visibility:hidden"'} aria-label="חודש הבא">${IC.fwd}</button></div>
  <div class="cal">${[...'אבגדהוש'].map(x => `<i>${x}</i>`).join('')}${c}</div><h2 style="margin-bottom:14px">${dlong(sel)}</h2>${boardsHtml(sel)}</div>`;
  const re = (a, b) => { stack[stack.length - 1] = [cal, [a, b]]; const y0 = app.scrollTop; cal(a, b); app.scrollTop = y0; };
  on('[data-back]', back); on('[data-s]', e => re(e.dataset.s, ym)); $('#pv').onclick = () => re(sel, mv(-1)); $('#nx').onclick = () => re(sel, mv(1)); on('[data-d]', e => go(play, daily(e.dataset.d, sel)));
}
function stats() {
  const D = Object.entries(S.done), by = g => D.filter(([k]) => k[0] === 'd' ? k.endsWith('-' + g) : k[2] === g).map(x => x[1]);
  const tb = ORDER.map(g => { const a = by(g), c = a.filter(r => !r.h).length; return `<tr><td>${GAMES[g].name}</td><td>${a.length}</td><td>${a.length ? mmss(a.reduce((s, r) => s + r.t, 0) / a.length) : '–'}</td><td>${a.length ? Math.round(c / a.length * 100) + '%' : '–'}</td></tr>`; }).join('');
  app.innerHTML = `<div class="page">${head('נתונים')}<div class="res" style="margin:14px 0 18px"><div><b>${streak()}</b>ימים ברצף</div><div><b>${D.length}</b>לוחות שנפתרו</div><div><b>${mmss(D.reduce((s, [, r]) => s + r.t, 0) / 60)}</b>שעות משחק</div></div>
  <table class="stat"><tr><th>משחק</th><th>נפתרו</th><th>זמן ממוצע</th><th>בלי רמז</th></tr>${tb}</table>
  ${ORDER.map(g => { const G = GAMES[g], b = G.levels.map((_, l) => Math.min(...D.filter(([k, r]) => !r.h && (k.startsWith(`f-${g}-${l}-`) || k[0] === 'd' && k.endsWith('-' + g) && r.l === l)).map(x => x[1].t))); return b.some(isFinite) ? `<h2>${G.name}: הזמן הכי טוב</h2><table class="stat">${b.map((t, l) => isFinite(t) ? `<tr><td>${G.levels[l]}</td><td>${mmss(t)}</td></tr>` : '').join('')}</table>` : ''; }).join('')}</div>`;
  on('[data-back]', back);
}
function settings() {
  const rows = [['snd', 'צלילים', ''], ['vib', 'רטט', ''], ['clock', 'הצגת שעון', 'הזמן נמדד גם כשהשעון מוסתר'], ['auto', 'כתרים: נקודות אוטומטיות', 'סימון התאים שכתר חוסם'], ['strict', 'סודוקו: סימון מיידי של טעות', 'כשכבוי, מסומנות רק ספרות כפולות']];
  app.innerHTML = `<div class="page">${head('הגדרות')}${rows.map(([k, a, b]) => `<button class="row ${S.set[k] ? 'on' : ''}" data-k="${k}" role="switch" aria-checked="${!!S.set[k]}"><div class="g"><b>${a}</b>${b ? `<small>${b}</small>` : ''}</div><span class="sw"></span></button>`).join('')}<p class="wnote" style="margin-top:20px">גרסה ${window.Android && Android.version ? Android.version() : 'לבדיקה'}</p></div>`;
  on('[data-back]', back); on('[data-k]', e => { const k = e.dataset.k; S.set[k] ^= 1; save(); e.classList.toggle('on', !!S.set[k]); e.setAttribute('aria-checked', !!S.set[k]); fx.tap(); });
}
function rules(g, cb) { const e = sheet(`<h3>${GAMES[g].name}</h3><ul>${GAMES[g].rules.map(r => `<li>${r}</li>`).join('')}</ul><button class="cta">הבנתי</button>`, true, cb); $('.cta', e).onclick = back; }

/* ---- משחק ---- */
function stopPlay() { if (!P) return; clearInterval(P.iv); if (P.ro) P.ro.disconnect(); keep(); P = null; }
function keep() { if (!P || P.won) return; if (P.touched) S.cur[P.p.key] = { s: P.s, t: P.t, h: P.h }; save(); }
function play(p) {
  const G = GAMES[p.g], z = puz(p), c = S.cur[p.key];
  P = { p, G, z, s: c ? JSON.parse(JSON.stringify(c.s)) : G.fresh(z), t: c ? c.t : 0, h: c ? c.h : 0, touched: !!c, hist: [], sel: null, note: 0, hint: null };
  const sd = p.g === 's';
  app.innerHTML = `<div class="play"><div class="top"><button class="ib" data-back aria-label="חזרה">${IC.back}</button><div class="t"><b>${G.name}</b><small>${p.date ? (p.date === today() ? 'הלוח היומי' : dlong(p.date, { day: 'numeric', month: 'long' })) : 'לוח ' + (p.i + 1)}, ${G.levels[p.lv]}</small></div><div class="clock"></div><button class="ib" id="hp" aria-label="איך משחקים">${IC.help}</button></div>
  <div class="stage"><div class="board"></div></div><div class="under"></div>
  ${sd ? `<div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => `<button data-n="${d}"></button>`).join('')}</div>` : ''}
  <div class="tools"><button id="un">${IC.undo}ביטול</button><button id="rs">${IC.reset}מחדש</button>${sd ? `<button id="nt">${IC.note}הערות</button><button id="fl">${IC.fill}מילוי</button>` : ''}<button id="hn">${IC.hint}רמז</button></div></div>`;
  const st = $('.stage'), bd = $('.board'), fit = () => { const k = Math.max(100, Math.min(st.clientWidth, st.clientHeight)); bd.style.width = bd.style.height = k + 'px'; };
  P.ro = new ResizeObserver(fit); P.ro.observe(st); fit();
  on('[data-back]', back); $('#hp').onclick = () => rules(p.g);
  $('#un').onclick = undo; $('#hn').onclick = hint;
  $('#rs').onclick = () => { if (!P.hist.length && !P.touched || P.won) return; snap(); P.s = G.fresh(z); P.sel = null; changed(); fx.tap(); };
  if (sd) { on('[data-n]', e => digit(+e.dataset.n)); $('#nt').onclick = () => { P.note ^= 1; fx.tap(); paint(); }; $('#fl').onclick = () => { if (P.won) return; snap(); const c = Sudoku.cands(P.s.g); P.s.n = c.map((m, i) => m & ~P.s.x[i]); changed(); fx.tap(); }; }
  input(bd); paint();
  P.iv = setInterval(() => { if (!P || P.won || document.hidden || layer.className === 'dim') return; P.t++; clock(); if (P.t % 5 === 0) keep(); }, 1000); clock();
  if (!S.seen[p.g]) { S.seen[p.g] = 1; save(); rules(p.g); }
}
const clock = () => { const e = $('.clock'); if (e) e.textContent = S.set.clock ? mmss(P.t) : ''; };
const snap = () => { P.hist.push(JSON.stringify(P.s)); if (P.hist.length > 300) P.hist.shift(); P.touched = true; };
function undo() { if (P.won || !P.hist.length) return; const a = P.s.a; P.s = JSON.parse(P.hist.pop()); fx.tap(); if (layer.innerHTML) close(); paint(); keep(); }
function paint(x = {}) {
  const b = $('.board'); if (!P || !b) return; const o = { hint: P.hint, sel: P.sel, auto: S.set.auto, strict: S.set.strict, ...x };
  b.innerHTML = P.G.draw(P.z, P.s, o); const u = $('.under'), s = P.s, z = P.z;
  if (P.p.g === 's') { u.textContent = P.note ? 'מצב הערות פעיל' : ''; $('#nt').classList.toggle('act', !!P.note); $('.pad').classList.toggle('nt', !!P.note); document.querySelectorAll('.pad button').forEach((e, i) => { const l = 9 - s.g.filter(d => d === i + 1).length; e.innerHTML = `${i + 1}<small>${l > 0 ? l : '&nbsp;'}</small>`; e.classList.toggle('z', l <= 0); }); }
  if (P.p.g === 'c') u.textContent = `${s.m.filter(v => v === 2).length} מתוך ${z.n} כתרים`;
  if (P.p.g === 'b') bulbs();
  if (P.p.g === 'i') u.textContent = `${s.k === 1 ? 'מהלך אחד' : s.k + ' מהלכים'}, אפשר ב-${z.par}`;
}
function bulbs() { const z = P.z, g = Beam.trace(z.n, z.T, P.s.o).got; let a = 0, k = 0; z.T.forEach((t, i) => { if (t[0] === 'T') { a++; if (g[i] === +t[1]) k++; } }); $('.under').textContent = a === 1 ? (k ? 'הנורה דולקת' : 'נורה אחת להדליק') : `${k} מתוך ${a} נורות דולקות`; }
function changed(x) { if (layer.innerHTML) close(); const w = P.G.solved(P.z, P.s); if (w) return win(); paint(x); keep(); }
function digit(d) {
  const s = P.s, i = P.sel; if (P.won || i == null || P.z.p[i]) return; if (P.note) { if (s.g[i]) return; snap(); s.n[i] ^= 1 << d; fx.tap(); return changed(); }
  snap(); if (s.g[i] === d) { s.g[i] = 0; fx.tap(); return changed(); }
  GAMES.s.put(s, i, d); const bad = Sudoku.PEERS[i].some(j => s.g[j] === d) || S.set.strict && P.z.sol[i] !== d; bad ? fx.no() : fx.put(); changed({ pop: i });
}
function input(b) {
  const N = P.z.n || 9, cell = e => { const r = b.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * N), y = Math.floor((e.clientY - r.top) / r.height * N); return x < 0 || y < 0 || x >= N || y >= N ? -1 : y * N + x; };
  let d0 = -1, sx = 0, sy = 0, drag = 0, paintTo = 1, last = -1; const g = P.p.g;
  b.onpointerdown = e => { if (P.won) return; d0 = last = cell(e); sx = e.clientX; sy = e.clientY; drag = 0; try { b.setPointerCapture(e.pointerId); } catch (x) { }
    if (g === 's' && d0 >= 0) { P.sel = P.sel === d0 ? null : d0; if (layer.innerHTML) close(); paint(); }
    if (g === 'i') { const k = P.s.p.indexOf(d0); if (k >= 0 && P.sel !== k) { P.sel = k; if (!P.hint) paint(); } } };
  b.onpointermove = e => { if (P.won || d0 < 0) return;
    if (g === 'i') { const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.max(Math.abs(dx), Math.abs(dy)) < 18 || drag) return; drag = 1; if (P.sel == null) P.sel = 0; move(P.sel, Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0)); }
    if (g === 'c') { const c = cell(e); if (c < 0 || c === last) return; const m = P.s.m; if (!drag) { drag = 1; paintTo = m[d0] === 1 ? 0 : 1; snap(); if (m[d0] !== 2) m[d0] = paintTo; } last = c; if (m[c] !== 2 && m[c] !== paintTo) { m[c] = paintTo; fx.tap(); } if (layer.innerHTML) close(); paint(); } };
  b.onpointerup = e => { const c = cell(e); if (P.won || d0 < 0) return; const s = P.s;
    if (g === 'c') { if (drag) changed(); else if (c === d0) { snap(); const vis = s.m[c] || (S.set.auto && s.m.some((v, j) => v === 2 && P.z.B.A[j].has(c)) ? 1 : 0); s.m[c] = vis === 0 ? 1 : vis === 1 ? 2 : 0; s.m[c] === 2 ? fx.put() : fx.tap(); changed({ pop: c }); } }
    if (g === 'b' && c === d0 && Beam.turn(P.z.T[c])) { snap(); GAMES.b.turn(s, c); fx.tap(); if (layer.innerHTML) { close(); paint(); return turnEnd(); } const m = b.querySelector(`[data-m="${c}"]`); m.style.transform = `rotate(${s.a[c]}deg)`; $('#light').innerHTML = GAMES.b.light(P.z, s); turnEnd(); }
    d0 = -1; };
  b.onpointercancel = () => { d0 = -1; };
}
function turnEnd() { bulbs(); if (P.G.solved(P.z, P.s)) return win(200); keep(); }
function move(k, d) { const s = P.s, t = Ice.slide(P.z.n, P.z.w, s.p, k, d); if (t === s.p[k]) return fx.no(); snap(); if (layer.innerHTML) close(); s.p[k] = t; s.k++; glide(k); }
function glide(k) { const [x, y] = GAMES.i.at(P.z, P.s.p[k]), e = $(`[data-s="${k}"]`), me = P; fx.slide(); e.style.transform = `translate(${x}px,${y}px)`; const w = P.G.solved(P.z, P.s); if (w) return win(260); keep(); clearTimeout(P.gl); P.gl = setTimeout(() => { if (P === me && !P.won && !P.hint) paint(); }, 240); $('.under').textContent = `${P.s.k === 1 ? 'מהלך אחד' : P.s.k + ' מהלכים'}, אפשר ב-${P.z.par}`; }
function hint() {
  if (P.won) return; if (P.p.g === 'i') paint();
  const h = P.G.hint(P.z, P.s); if (!h) return; P.h++; P.touched = true;
  const e = sheet(`${h.name ? `<h3>${h.name}</h3>` : ''}<p>${h.text}</p><div class="two2"><button class="cta" id="do">${h.act}</button><button class="cta two" id="no">אמשיך לבד</button></div>`); P.hint = h; P.sel = P.p.g === 's' ? null : P.sel; paint(); keep(); fx.tap();
  $('#do', e).onclick = () => { snap(); if (P.p.g === 'i' && !h.dead) { close(); paint(); const k = h.mv[0]; h.do(P.s); $('.stone').getBoundingClientRect(); glide(k); return; } h.do(P.s); if (h.place) fx.put(); else fx.tap(); changed(); if (P && P.p.g === 'b' && !P.won) bulbs(); };
  $('#no', e).onclick = () => { close(); paint(); };
}
function win(wait = 0) {
  const me = P, { p, G, s, z } = P; P.won = true; P.sel = null; clearTimeout(P.gl); const old = S.done[p.key], r = { t: P.t, h: P.h, d: today(), l: p.lv }; if (s.k != null) r.k = s.k; delete S.cur[p.key];
  if (!old || r.t < old.t) S.done[p.key] = old ? { ...r, d: old.d } : r;
  // התאמת הקושי: מתקדמים כשפותרים מהר ובלי רמזים, יורדים כשנתקעים
  if (!old) { const q = P.t / G.par[p.lv], k = S.skill, was = k[p.g]; let v = was; if (p.lv >= rec(p.g) && P.h === 0) v += q < 1 ? .34 : q < 1.8 ? .15 : 0; if (p.lv <= rec(p.g) && (P.h > 3 || q > 3)) v -= .3; if (P.h === 0 && q < 1 && p.lv > was) v = Math.max(v, p.lv); k[p.g] = Math.min(4.5, Math.max(0, v)); }
  save(); setTimeout(() => { if (P === me) { paint({ wave: 1 }); fx.win(); } }, wait);
  setTimeout(() => { if (P !== me) return; const n = p.date ? ORDER.find(g => !S.done[`d-${p.date}-${g}`]) : null, nx = p.date ? n && daily(n, p.date) : free(p.g, p.lv, nextFree(p.g, p.lv)), up = !p.date && rec(p.g) > p.lv;
    const st = p.date === today() ? streak() : 0;
    const e = sheet(`<h3>${p.date && !n ? 'כל ארבעת הלוחות נפתרו' : 'נפתר'}</h3><div class="res"><div><b>${mmss(P.t)}</b>${old && old.t <= P.t ? 'שיא: ' + mmss(old.t) : 'זמן'}</div>${p.g === 'i' ? `<div><b>${s.k}</b>${s.k <= z.par ? 'מהלכים, המינימום' : 'מהלכים, אפשר ב-' + z.par}</div>` : ''}<div><b>${P.h}</b>רמזים</div>${st ? `<div><b>${st}</b>${st === 1 ? 'יום ברצף' : 'ימים ברצף'}</div>` : ''}</div>
    ${nx ? `<button class="cta" id="nx">${p.date ? 'ללוח הבא: ' + GAMES[n].name : 'ללוח הבא'}</button>` : ''}${up ? `<button class="cta two" id="up">לעלות לרמה: ${G.levels[p.lv + 1]}</button>` : ''}<button class="cta two" id="hm">${p.date ? 'חזרה ללוחות' : 'חזרה לרמות'}</button>`, false, () => { stack.pop(); show(); });
    const rep = q => { stack.pop(); go(play, q); }; if (nx) $('#nx', e).onclick = () => rep(nx); if (up) $('#up', e).onclick = () => rep(free(p.g, p.lv + 1, nextFree(p.g, p.lv + 1))); $('#hm', e).onclick = back; }, wait + 950);
}
document.addEventListener('visibilitychange', () => { if (document.hidden) keep(); else if (!P && stack.length && stack[stack.length - 1][0] === home) home(); });
go(home);
