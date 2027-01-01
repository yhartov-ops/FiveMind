// מסכים, שמירה, לוח יומי, טיימר ורמזים
const $ = (q, e = document) => e.querySelector(q), app = $('#app'), layer = $('#layer');
const GROUPS = [['היגיון', ['s', 'k', 'n', 'm', 'c', 'w', 'l']], ['תכנון ותנועה', ['t', 'o', 'i', 'f', 'b']], ['נגד המחשב', ['r', 'v']]];
const ORDER = ['s', 'n', 't', 'c', 'm', 'o', 'k', 'w', 'l', 'f', 'b', 'i'], GOAL = 4, sud = g => g === 's' || g === 'k';
const DAYLV = [0, 1, 1, 2, 2, 3, 3], EPOCH = Date.UTC(2026, 11, 27);
const MARK = {
  c: `<svg class="mk" viewBox="-17 -17 34 34"><rect x="-17" y="-17" width="34" height="34" rx="6" fill="#ecd05a"/>${crown(0, -1, .9, '#1b1738')}</svg>`,
  b: '<svg class="mk" viewBox="0 0 34 34"><rect width="34" height="34" rx="6" fill="#110e26"/><path d="M0 24H18V0" fill="none" stroke="#ff5470" stroke-width="7" opacity=".35"/><path d="M0 24H18V0" fill="none" stroke="#ff5470" stroke-width="3"/><path d="M11 31L25 17" stroke="#e8edff" stroke-width="4" stroke-linecap="round"/></svg>',
  i: `<svg class="mk" viewBox="-17 -17 34 34"><rect x="-17" y="-17" width="34" height="34" rx="6" fill="#d6f0fa"/>${stone(34, true)}</svg>`,
  s: '<svg class="mk" viewBox="0 0 34 34"><rect width="34" height="34" rx="6" fill="#6a5cc4"/><text x="17" y="25" text-anchor="middle" font-size="22" font-weight="600" fill="#fff">9</text></svg>',
  w: `<svg class="mk" viewBox="-17 -17 34 34"><rect x="-17" y="-17" width="34" height="34" rx="6" fill="#b374e0"/>${crown(-6, -5, .52, '#1b1738')}${crown(6, 6, .52, '#1b1738')}</svg>`,
  n: '<svg class="mk" viewBox="0 0 34 34"><rect width="34" height="34" rx="6" fill="#f2f4fa"/><path fill="#2b3e8f" d="M8 8h6v6H8zM20 8h6v6h-6zM8 14h18v6H8zM14 20h6v6h-6z"/></svg>',
  m: '<svg class="mk" viewBox="0 0 34 34"><rect width="34" height="34" rx="6" fill="#7d90ae"/><path d="M13 27V7" stroke="#1c2230" stroke-width="2.6" stroke-linecap="round"/><path d="M14 7l12 5.5-12 5.5z" fill="#ffce4d"/></svg>',
  o: '<svg class="mk" viewBox="0 0 34 34"><rect width="34" height="34" rx="6" fill="#e6dccb"/><rect x="7" y="7" width="20" height="20" rx="2" fill="#c98a3f"/><path d="M10.5 10.5h13v13h-13zM10.5 23.5l13-13" fill="none" stroke="#8f5a20" stroke-width="2"/></svg>',
  r: '<svg class="mk" viewBox="0 0 34 34"><rect width="34" height="34" rx="6" fill="#1f7a52"/><circle cx="12" cy="17" r="7" fill="#22252e"/><circle cx="23" cy="17" r="7" fill="#f5f4ef"/></svg>',
  v: '<svg class="mk" viewBox="0 0 34 34"><rect width="34" height="34" rx="6" fill="#2456b8"/><circle cx="11" cy="11" r="5" fill="#14306b"/><circle cx="23" cy="11" r="5" fill="#ffd24a"/><circle cx="11" cy="23" r="5" fill="#e8413c"/><circle cx="23" cy="23" r="5" fill="#e8413c"/></svg>',
  k: '<svg class="mk" viewBox="0 0 34 34"><rect width="34" height="34" rx="6" fill="#0d3346"/><rect x="4" y="4" width="26" height="26" fill="none" stroke="#9fd3e4" stroke-width="1.6" stroke-dasharray="3 2.4"/><text x="17" y="24" text-anchor="middle" font-size="16" font-weight="600" fill="#ffd479">45</text></svg>',
  t: `<svg class="mk" viewBox="0 0 34 34"><rect width="34" height="34" rx="6" fill="#3b404a"/><g transform="translate(2.5 9.5) scale(.255)">${GAMES.t.car({ o: 0, l: 2 }, 0)}</g></svg>`,
  l: '<svg class="mk" viewBox="0 0 34 34"><rect width="34" height="34" rx="6" fill="#0f2f33"/><path d="M8 8h18v9h-9v9H8z" fill="none" stroke="#ffc95c" stroke-width="3.4" stroke-linejoin="round"/></svg>',
  f: '<svg class="mk" viewBox="0 0 34 34"><rect width="34" height="34" rx="6" fill="#15161f"/><path d="M9 9v16h9" fill="none" stroke="#ff5470" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M18 9h7v16" fill="none" stroke="#4f9dff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
};
const IC = Object.fromEntries(Object.entries({
  back: '<path d="M9 5l7 7-7 7"/>', undo: '<path d="M8 5L4 9l4 4M4 9h9a6 6 0 010 12H9"/>', reset: '<path d="M20 11a8 8 0 10-2 6M20 5v6h-6"/>', hint: '<path d="M9 18h6M10 21h4M8.5 15a6 6 0 117 0"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 113.4 2.3c-.6.3-.9.7-.9 1.4M12 16.6v.1"/>', gear: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>', stat: '<path d="M5 20v-7M12 20V5M19 20v-10"/>',
  ok: '<path d="M5 13l5 5L20 7"/>', del: '<path d="M9 5h11v14H9l-6-7zM12 9.5l5 5M17 9.5l-5 5"/>', note: '<path d="M4 20l1-4L16 5l3 3L8 19z"/>', fill: '<path d="M5 5h.1M12 5h.1M19 5h.1M5 12h.1M12 12h.1M19 12h.1M5 19h.1M12 19h.1M19 19h.1" stroke-width="3.4"/>', pal: '<path d="M12 3a9 9 0 100 18c1.6 0 2-1 1.6-2.2-.5-1.5.4-2.8 2-2.8H18a3 3 0 003-3c0-5.5-4-10-9-10z"/><path d="M7.5 12h.1M9.5 7.8h.1M14.5 7.8h.1" stroke-width="3"/>', brush: '<rect x="5" y="5" width="14" height="14" rx="2" fill="currentColor"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', dig: '<circle cx="11" cy="11" r="6"/><path d="M16 16l4 4"/>', flag: '<path d="M7 21V4l11 4.5-11 4.5"/>', fwd: '<path d="M15 5l-7 7 7 7"/>'
}).map(([k, v]) => [k, `<svg class="ic" viewBox="0 0 24 24">${v}</svg>`]));

/* ---- שמירה ---- */
const S = { set: { snd: 1, vib: 1, auto: 1, strict: 1, lim: 1, clock: 1, all: 0, th: 'night', sth: 'night', tab: 0, bk: '' }, done: {}, cur: {}, vs: {}, skill: { s: 1, n: 1, m: 1, o: 1, w: 0, k: 1, t: 1, c: 0, l: 0, f: 1, b: 0, i: 0 }, seen: {} };
try { const o = JSON.parse(localStorage.getItem('fivemind') || '{}'); if (o.set && o.set.lim == null) o.set.strict = 1; for (const k in S) Object.assign(S[k], o[k]); } catch (e) { }
const save = () => { try { localStorage.setItem('fivemind', JSON.stringify(S)); } catch (e) { } };

function theme() { const t = APPTH[S.set.th] ? S.set.th : 'night'; document.documentElement.dataset.th = t; try { if (window.Android && Android.bar) Android.bar(APPTH[t][1], t === 'light'); } catch (e) { } }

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
const rec = g => Math.min(GAMES[g].levels.length - 1, Math.max(0, Math.floor(S.skill[g])));
const mmss = t => `${(t / 60) | 0}:${String((t | 0) % 60).padStart(2, '0')}`;
const cache = {}; const puz = p => cache[p.key] || (cache[p.key] = GAMES[p.g].load(p.v));

/* ---- ניווט ---- */
let stack = [], P = null;
function go(fn, ...a) { stack.push([fn, a]); show(); }
function show() { stopPlay(); vsStop(); close(); const [f, a] = stack[stack.length - 1]; app.scrollTop = 0; f(...a); }
function back() { if (layer.innerHTML) { const c = layer.onclose; close(); if (c) c(); else if (P) paint(); return true; } if (stack.length > 1) { stack.pop(); show(); return true; } return false; }
window.onBack = back;
function close() { const sg = $('.stage'); if (sg) sg.classList.remove('up'); layer.innerHTML = ''; layer.className = ''; layer.onclose = null; if (P) P.hint = null; }
function sheet(html, dim, onclose) { const sg = $('.stage'); if (sg) sg.classList.toggle('up', html.includes('class="res"') || html.includes('id="ag"')); layer.innerHTML = `<div class="sheet">${html}</div>`; layer.className = dim ? 'dim' : ''; layer.onclose = onclose || null; return layer.firstChild; }
layer.addEventListener('click', e => { if (e.target === layer) back(); });
const on = (q, fn, root = app) => root.querySelectorAll(q).forEach(e => e.onclick = () => fn(e));
const head = (t, extra = '') => `<div class="top"><button class="ib" data-back aria-label="חזרה">${IC.back}</button><h1>${t}</h1>${extra}</div>`;

/* ---- בית ---- */
function boardsHtml(date) {
  return `<div class="boards">${ORDER.map(g => { const p = daily(g, date), z = puz(p), r = S.done[p.key], c = S.cur[p.key], G = GAMES[g];
    return `<button class="bd ${r ? 'done' : ''}" data-d="${g}"><div class="pic">${G.draw(z, c ? c.s : G.fresh(z), { mini: 1, auto: 1, th: S.set.sth })}${r ? `<div class="ok">${IC.ok}</div>` : ''}</div><b>${G.name}</b><span>${r ? 'נפתר ב-' + mmss(r.t) : c ? 'באמצע, ' + mmss(c.t) : G.levels[p.lv]}</span></button>`; }).join('')}</div>`;
}
const ring = (n, now) => { n = Math.min(n, GOAL); const L = 2 * Math.PI * 13, N = GOAL, st = c => `style="fill:none;stroke:var(${c})"`; return `<svg width="34" height="34" viewBox="0 0 34 34"><circle cx="17" cy="17" r="13" stroke-width="4" ${n === N ? 'style="fill:var(--gold);stroke:var(--gold)"' : st(now ? '--soft' : '--line')}/>${n && n < N ? `<circle cx="17" cy="17" r="13" ${st('--gold')} stroke-width="4" stroke-dasharray="${L * n / N} ${L}" transform="rotate(-90 17 17)" stroke-linecap="round"/>` : ''}${n === N ? '<path d="M11 17l4 4 8-8" fill="none" stroke="#2b1e00" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' : ''}</svg>`; };
function home() {
  const t = today(), wd = ((dnum(t) % 7) + 7) % 7, st = streak(), sun = shift(t, -wd);
  app.innerHTML = `<div class="page home"><div class="top"><h1 style="flex:1">חמש דקות</h1><button class="ib" id="st" aria-label="נתונים">${IC.stat}</button><button class="ib" id="se" aria-label="הגדרות">${IC.gear}</button></div>
  <div class="tabs" role="tablist"><button role="tab" data-t="0" aria-selected="${!S.set.tab}">הלוחות של היום</button><button role="tab" data-t="1" aria-selected="${!!S.set.tab}">משחק חופשי</button></div>
  ${S.set.tab ? GROUPS.map(([t, a]) => `<h2>${t}</h2>` + a.map(g => `<button class="row" data-g="${g}">${MARK[g]}<div class="g"><b>${(GAMES[g] || VS[g]).name}</b><small>מתאים לך עכשיו: ${GAMES[g] ? GAMES[g].levels[rec(g)] : vsBest(g)}</small></div>${IC.fwd}</button>`).join('')).join('') : `<div class="wnote"><span>${dlong(t)}</span>${st ? `<em>${st === 1 ? 'יום אחד ברצף' : st + ' ימים ברצף'}</em>` : ''}</div>
  <button class="week" id="wk" aria-label="לוח שנה">${[...'אבגדהוש'].map((c, i) => `<div class="${i === wd ? 'now' : ''}">${ring(dayDone(shift(sun, i)), i === wd)}${c}</div>`).join('')}</button>
  ${boardsHtml(t)}<p class="wnote" style="margin-top:22px">4 לוחות ביום ממלאים את העיגול. הלוחות קלים בראשון והכי קשים בשבת. הקשה על ימי השבוע פותחת לוחות קודמים.</p>`}</div>`;
  on('[data-t]', e => { S.set.tab = +e.dataset.t; save(); home(); });
  on('[data-d]', e => go(play, daily(e.dataset.d, t))); on('[data-g]', e => GAMES[e.dataset.g] ? go(game, e.dataset.g) : go(vsGame, e.dataset.g));
  $('#st').onclick = () => go(stats); $('#se').onclick = () => go(settings); if ($('#wk')) $('#wk').onclick = () => go(cal, t);
}
function game(g) {
  const G = GAMES[g], r = rec(g);
  app.innerHTML = `<div class="page">${head(G.name, `<button class="ib" id="hp" aria-label="איך משחקים">${IC.help}</button>`)}
  ${DEMO[g] ? `<button class="row" id="dm">${MARK[g]}<div class="g"><b>הדגמה צעד אחר צעד</b><small>לומדים לשחק על לוח אמיתי, בערך 2 דקות</small></div>${IC.fwd}</button>` : ''}
  ${G.levels.map((n, l) => { const c = cnt(g, l), i = nextFree(g, l), cur = S.cur[`f-${g}-${l}-${i}`]; return `<button class="row" data-l="${l}"><div class="g"><b>${n}</b><small class="${l === r ? 'rec' : ''}">${cur ? 'להמשיך את לוח ' + (i + 1) : l === r ? 'מתאים לך עכשיו' : c === 150 ? 'הכול נפתר' : 'לוח ' + (i + 1)}</small><div class="bar"><i style="width:${c / 1.5}%"></i></div></div><span class="n">${c}/150</span></button>`; }).join('')}
  <p class="wnote" style="margin-top:16px">ההמלצה משתנה לפי הזמן ומספר הרמזים בלוחות שפתרת.</p></div>`;
  on('[data-back]', back); on('[data-l]', e => go(play, free(g, +e.dataset.l, nextFree(g, +e.dataset.l)))); $('#hp').onclick = () => rules(g); if ($('#dm')) $('#dm').onclick = () => demo(g);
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
  ${Object.keys(S.vs).length ? `<h2>נגד המחשב</h2><table class="stat"><tr><th>משחק</th><th>ניצחונות</th><th>הפסדים</th><th>תיקו</th></tr>${Object.entries(S.vs).filter(([g]) => VS[g]).map(([g, r]) => `<tr><td>${VS[g].name}</td>${[0, 1, 2].map(k => `<td>${r.reduce((a, x) => a + x[k], 0)}</td>`).join('')}</tr>`).join('')}</table>` : ''}
  ${ORDER.map(g => { const G = GAMES[g], b = G.levels.map((_, l) => Math.min(...D.filter(([k, r]) => !r.h && (k.startsWith(`f-${g}-${l}-`) || k[0] === 'd' && k.endsWith('-' + g) && r.l === l)).map(x => x[1].t))); return b.some(isFinite) ? `<h2>${G.name}: הזמן הכי טוב</h2><table class="stat">${b.map((t, l) => isFinite(t) ? `<tr><td>${G.levels[l]}</td><td>${mmss(t)}</td></tr>` : '').join('')}</table>` : ''; }).join('')}</div>`;
  on('[data-back]', back);
}
const thTile = (k, t) => `<button class="tile" data-k="${k}"><svg viewBox="0 0 60 60"><rect width="60" height="60" rx="8" fill="${t[1]}"/><rect x="8" y="10" width="44" height="26" rx="4" fill="${t[2]}"/><rect x="8" y="42" width="44" height="9" rx="4" fill="${t[3]}"/></svg>${t[0]}</button>`;
const sudTile = (k, T) => `<button class="tile" data-k="${k}"><svg viewBox="0 0 60 60"><rect width="60" height="60" rx="8" fill="${T.bg}"/><path fill="${T.rc}" d="M0 20h60v20H0zM20 0h20v60H20z"/><rect x="20" y="20" width="20" height="20" fill="${T.sel}"/><path d="M20 0V60M40 0V60M0 20H60M0 40H60" stroke="${T.box}" stroke-width="1.5"/><g font-size="15" font-weight="600" text-anchor="middle"><text x="10" y="15.5" fill="${T.giv}">4</text><text x="30" y="35.5" fill="${T.usr}">7</text><text x="50" y="55.5" fill="${T.giv}">1</text></g></svg>${T.name}</button>`;
const tiles = (id, list, cur) => `<div class="tiles" id="${id}">${list}</div>`;
function wire(id, key, cb, root = app) { const m = () => root.querySelectorAll(`#${id} .tile`).forEach(e => e.classList.toggle('cur', e.dataset.k === S.set[key])); m(); on(`#${id} .tile`, e => { S.set[key] = e.dataset.k; save(); m(); fx.tap(); cb(); }, root); }
const sudTiles = () => tiles('sth', Object.entries(SUDTH).map(([k, T]) => sudTile(k, T)).join(''));
function settings() {
  const rows = [['snd', 'צלילים', ''], ['vib', 'רטט', ''], ['clock', 'הצגת שעון', 'הזמן נמדד גם כשהשעון מוסתר'], ['all', 'סודוקו: הארת כל המופעים', 'מאיר שורה וטור של כל התאים עם אותה ספרה'], ['strict', 'סודוקו: סימון מיידי של טעות', 'כשכבוי, מסומנות רק ספרות כפולות'], ['lim', 'סודוקו: פסילה אחרי 3 טעויות', 'פועל רק כשסימון מיידי של טעות דלוק'], ['auto', 'כתרים: נקודות אוטומטיות', 'סימון התאים שכתר חוסם']];
  app.innerHTML = `<div class="page">${head('הגדרות')}<h2 style="margin-top:14px">צבעי האפליקציה</h2>${tiles('ath', Object.entries(APPTH).map(([k, t]) => thTile(k, t)).join(''))}<h2>צבעי לוח הסודוקו</h2>${sudTiles()}<h2>משחק</h2>${rows.map(([k, a, b]) => `<button class="row ${S.set[k] ? 'on' : ''}" data-sw="${k}" role="switch" aria-checked="${!!S.set[k]}"><div class="g"><b>${a}</b>${b ? `<small>${b}</small>` : ''}</div><span class="sw"></span></button>`).join('')}
  <h2>גיבוי</h2><p class="wnote" style="display:block">שומר לקובץ את כל הלוחות שנפתרו, הזמנים, המשחקים שבאמצע וההגדרות.${S.set.bk ? ` גיבוי אחרון: ${dlong(S.set.bk, { day: 'numeric', month: 'long' })}.` : ''}</p><div class="two2"><button class="cta" id="bk">גיבוי לקובץ</button><button class="cta two" id="rt">שחזור מקובץ</button></div>
  <p class="wnote" style="margin-top:24px">גרסה ${window.Android && Android.version ? Android.version() : 'לבדיקה'}</p></div>`;
  on('[data-back]', back); wire('ath', 'th', theme); wire('sth', 'sth', () => { });
  on('[data-sw]', e => { const k = e.dataset.sw; S.set[k] ^= 1; save(); e.classList.toggle('on', !!S.set[k]); e.setAttribute('aria-checked', !!S.set[k]); fx.tap(); });
  $('#bk').onclick = () => { if (window.Android) Android.saveFile(`FiveMind-${today()}.json`, JSON.stringify({ app: 'fivemind', v: 1, date: today(), data: S })); }; $('#rt').onclick = () => { if (window.Android) Android.openFile(); };
}
function msg(t, p) { const e = sheet(`<h3>${t}</h3><p>${p}</p><button class="cta">הבנתי</button>`, true); $('.cta', e).onclick = back; }
window.onSaved = ok => { if (ok) { S.set.bk = today(); save(); if (stack[stack.length - 1][0] === settings) settings(); msg('הגיבוי נשמר', 'כדאי לשמור עותק גם ב-Drive או במחשב, כדי שיהיה זמין בטלפון חדש.'); } else msg('הגיבוי לא נשמר', 'לא הייתה אפשרות לכתוב לקובץ. נסה לבחור תיקייה אחרת.'); };
// שחזור ממזג: שום לוח שכבר נפתר בטלפון לא נמחק
window.onRestore = txt => { let d; try { d = JSON.parse(txt); } catch (e) { } if (!d || d.app !== 'fivemind' || !d.data || typeof d.data.done !== 'object') return msg('אי אפשר לשחזר מהקובץ הזה', 'זה לא קובץ גיבוי של חמש דקות. שם הקובץ מתחיל ב-FiveMind ומסתיים ב-json.');
  const o = d.data; let n = 0; for (const k in o.done) { const r = o.done[k]; if (!/^[df]-/.test(k) || !r || typeof r.t !== 'number') continue; if (!S.done[k]) n++; if (!S.done[k] || r.t < S.done[k].t) S.done[k] = r; delete S.cur[k]; }
  for (const k in o.cur || {}) if (!S.done[k] && !S.cur[k]) S.cur[k] = o.cur[k]; for (const g in VS) if (o.vs && Array.isArray(o.vs[g])) S.vs[g] = vsLevels.map((_, l) => [0, 1, 2].map(k => Math.max(+((o.vs[g][l] || [])[k]) || 0, ((S.vs[g] || [])[l] || [])[k] || 0))); for (const g of ORDER) if (o.skill && o.skill[g] > S.skill[g]) S.skill[g] = o.skill[g]; Object.assign(S.seen, o.seen); if (o.set && o.set.lim == null) delete o.set.strict; Object.assign(S.set, o.set); save(); theme(); if (stack[stack.length - 1][0] === settings) settings();
  msg('השחזור הושלם', `${n === 0 ? 'לא היו בקובץ לוחות חדשים' : n === 1 ? 'נוסף לוח אחד שנפתר' : `נוספו ${n} לוחות שנפתרו`}. מה שכבר היה בטלפון נשאר.`); };
function rules(g, cb) { const e = sheet(`<h3>${GAMES[g].name}</h3><ul>${GAMES[g].rules.map(r => `<li>${r}</li>`).join('')}</ul><button class="cta">הבנתי</button>${DEMO[g] && !(P && P.p.demo) ? '<button class="cta two" id="dm">הדגמה צעד אחר צעד</button>' : ''}`, true, cb); $('.cta', e).onclick = back; if ($('#dm', e)) $('#dm', e).onclick = () => { if (P) stack.pop(); demo(g); }; }

/* ---- משחק ---- */
function stopPlay() { if (!P) return; clearInterval(P.iv); if (P.ro) P.ro.disconnect(); keep(); P = null; }
function keep() { if (!P || P.won || P.p.demo) return; if (P.touched) S.cur[P.p.key] = { s: P.s, t: P.t, h: P.h, m: P.m }; save(); }
function play(p) {
  const G = GAMES[p.g], z = puz(p), c = S.cur[p.key];
  P = { p, G, z, s: c ? JSON.parse(JSON.stringify(c.s)) : G.fresh(z), t: c ? c.t : 0, h: c ? c.h : 0, m: c && c.m || 0, touched: !!c, hist: [], sel: null, note: 0, hint: null };
  const sd = sud(p.g);
  app.innerHTML = `<div class="play"><div class="top"><button class="ib" data-back aria-label="חזרה">${IC.back}</button><div class="t"><b>${G.name}</b><small>${p.date ? (p.date === today() ? 'הלוח היומי' : dlong(p.date, { day: 'numeric', month: 'long' })) : p.demo ? 'הדגמה' : 'לוח ' + (p.i + 1)}${p.demo ? '' : ', ' + G.levels[p.lv]}</small></div><div class="clock"></div>${sd ? `<button class="ib" id="pl" aria-label="צבעי הלוח">${IC.pal}</button>` : ''}<button class="ib" id="hp" aria-label="איך משחקים">${IC.help}</button></div>
  <div class="stage"><div class="board"></div></div><div class="under"></div>
  ${sd ? `<div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => `<button data-n="${d}"></button>`).join('')}</div>` : ''}
  <div class="tools"><button id="un">${IC.undo}ביטול</button><button id="rs">${IC.reset}מחדש</button>${sd ? `<button id="er">${IC.del}מחיקה</button><button id="nt">${IC.note}הערות</button><button id="fl">${IC.fill}מילוי</button>` : ''}${G.mode ? '<button id="md"></button>' : ''}<button id="hn">${IC.hint}רמז</button></div></div>`;
  if (G.mode) $('#md').onclick = () => { P.note ^= 1; fx.tap(); paint(); };
  const st = $('.stage'), bd = $('.board'), fit = () => { const k = Math.max(100, Math.min(st.clientWidth, st.clientHeight)); bd.style.width = bd.style.height = k + 'px'; };
  P.ro = new ResizeObserver(fit); P.ro.observe(st); fit();
  on('[data-back]', back); $('#hp').onclick = () => rules(p.g);
  $('#un').onclick = undo; $('#hn').onclick = hint;
  $('#rs').onclick = () => { if (!P.hist.length && !P.touched || P.won) return; snap(); P.s = G.fresh(z); P.sel = null; changed(); fx.tap(); };
  if (sd) { on('[data-n]', e => digit(+e.dataset.n)); $('#er').onclick = erase; $('#nt').onclick = () => { P.note ^= 1; fx.tap(); paint(); }; $('#fl').onclick = () => { if (P.won) return; snap(); G.fill(z, P.s); changed(); fx.tap(); }; $('#pl').onclick = () => { const e = sheet(`<h3>צבעי הלוח</h3>${sudTiles()}`); wire('sth', 'sth', () => paint(), e); }; }
  if (G.bind) G.bind(bd); else input(bd); paint();
  P.iv = setInterval(() => { if (!P || P.won || document.hidden || layer.className === 'dim') return; P.t++; clock(); if (P.t % 5 === 0) keep(); }, 1000); clock();
  if (p.demo) return guide(p.g);
  if (DEMO[p.g] && !S.seen['d' + p.g]) { S.seen['d' + p.g] = S.seen[p.g] = 1; save(); rules(p.g); }
  else if (!S.seen[p.g]) { S.seen[p.g] = 1; save(); rules(p.g); }
}
const clock = () => { const e = $('.clock'); if (e) e.textContent = S.set.clock ? mmss(P.t) : ''; };
const snap = () => { P.hist.push(JSON.stringify(P.s)); if (P.hist.length > 300) P.hist.shift(); P.touched = true; };
function undo() { if (P.won || !P.hist.length) return; const a = P.s.a; P.s = JSON.parse(P.hist.pop()); fx.tap(); if (layer.innerHTML) close(); paint(); keep(); }
function paint(x = {}) {
  const b = $('.board'); if (!P || !b) return; const o = { hint: P.hint, sel: P.sel, auto: S.set.auto, strict: S.set.strict, all: S.set.all, th: S.set.sth, ...x };
  b.innerHTML = P.G.draw(P.z, P.s, o); const u = $('.under'), s = P.s, z = P.z;
  if (P.G.under) u.textContent = P.G.under(z, s);
  if (sud(P.p.g)) { const lim = S.set.strict && S.set.lim && !P.p.demo; u.innerHTML = [lim ? `<span class="${P.m ? 'err' : ''}">טעויות: ${P.m} מתוך 3</span>` : '', P.note ? 'מצב הערות פעיל' : ''].filter(Boolean).join(', '); P.dn = P.G.boxes(z, s, S.set.strict); $('#nt').classList.toggle('act', !!P.note); $('.pad').classList.toggle('nt', !!P.note); document.querySelectorAll('.pad button').forEach((e, i) => { const l = 9 - s.g.filter(d => d === i + 1).length; e.innerHTML = `${i + 1}<small>${l > 0 ? l : '&nbsp;'}</small>`; e.classList.toggle('z', l <= 0); }); }
  if (P.p.g === 'c' || P.p.g === 'w') u.textContent = `${s.m.filter(v => v === 2).length} מתוך ${z.sol.length} כתרים`;
  if (P.G.mode) { const m = P.G.mode, k = P.note ? 2 : 0; $('#md').innerHTML = IC[m[k]] + m[k + 1]; $('#md').classList.toggle('act', !!P.note); }
  if (P.p.g === 'b') bulbs();
  if (P.p.g === 'i') u.textContent = `${s.k === 1 ? 'מהלך אחד' : s.k + ' מהלכים'}, אפשר ב-${z.par}`;
}
function bulbs() { const z = P.z, g = Beam.trace(z.n, z.T, P.s.o).got; let a = 0, k = 0; z.T.forEach((t, i) => { if (t[0] === 'T') { a++; if (g[i] === +t[1]) k++; } }); $('.under').textContent = a === 1 ? (k ? 'הנורה דולקת' : 'נורה אחת להדליק') : `${k} מתוך ${a} נורות דולקות`; }
function changed(x = {}) { if (sud(P.p.g) && P.dn) { const n = P.G.boxes(P.z, P.s, S.set.strict).filter(b => !P.dn.includes(b)); if (n.length) { x = { ...x, flash: n }; tone(784, .06, .18, .08); tone(1175, .14, .25, .07); buzz(25); } } if (layer.innerHTML) close(); const w = P.G.solved(P.z, P.s); if (w) return win(); paint(x); keep(); }
function digit(d) {
  const s = P.s, i = P.sel; if (P.won || i == null || P.z.p[i]) return; if (P.note) { if (s.g[i]) return; snap(); s.n[i] ^= 1 << d; fx.tap(); return changed(); }
  snap(); if (s.g[i] === d) { s.g[i] = 0; fx.tap(); return changed(); }
  P.G.put(s, i, d, P.z); const bad = P.G.clash(P.z, s, i, d) || S.set.strict && P.z.sol[i] !== d; bad ? fx.no() : fx.put(); if (S.set.strict && P.z.sol[i] !== d && !P.p.demo) P.m++; changed({ pop: i }); if (S.set.strict && S.set.lim && P.m >= 3) lose();
}
function erase() { const s = P.s, i = P.sel; if (P.won || i == null || P.z.p[i] || !s.g[i] && !s.n[i]) return; snap(); s.g[i] = 0; s.n[i] = 0; fx.tap(); changed(); }
// 3 טעויות: הלוח נפסל, ומה שנשמר ממנו נמחק. אפשר להתחיל אותו מההתחלה
function lose(h1 = '3 טעויות, המשחק נפסל', h2 = 'אפשר להתחיל את אותו לוח מההתחלה, עם שעון מאופס.') { const p = P.p; P.won = true; clearInterval(P.iv); delete S.cur[p.key]; save(); buzz(120); tone(220, .1, .3, .1, 'triangle'); tone(160, .35, .5, .1, 'triangle');
  const me = P; setTimeout(() => { if (P !== me) return; const e = sheet(`<h3>${h1}</h3><p>${h2}</p><button class="cta" id="ag">התחלה מחדש</button><button class="cta two" id="hm">${p.date ? 'חזרה ללוחות' : 'חזרה לרמות'}</button>`, true, () => { stack.pop(); show(); }); $('#ag', e).onclick = () => { stack.pop(); go(play, p); }; $('#hm', e).onclick = back; }, 700); }
function input(b) {
  const N = P.z.n || 9, cell = e => { const r = b.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * N), y = Math.floor((e.clientY - r.top) / r.height * N); return x < 0 || y < 0 || x >= N || y >= N ? -1 : y * N + x; };
  let d0 = -1, sx = 0, sy = 0, drag = 0, paintTo = 1, last = -1; const g = P.p.g;
  b.onpointerdown = e => { if (P.won) return; d0 = last = cell(e); sx = e.clientX; sy = e.clientY; drag = 0; try { b.setPointerCapture(e.pointerId); } catch (x) { }
    if (sud(g) && d0 >= 0) { P.sel = P.sel === d0 ? null : d0; if (layer.innerHTML) close(); paint(); }
    if (g === 'i') { const k = P.s.p.indexOf(d0); if (k >= 0 && P.sel !== k) { P.sel = k; if (!P.hint) paint(); } } };
  b.onpointermove = e => { if (P.won || d0 < 0) return;
    if (g === 'i') { const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.max(Math.abs(dx), Math.abs(dy)) < 18 || drag) return; drag = 1; if (P.sel == null) P.sel = 0; move(P.sel, Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0)); }
    if (g === 'c' || g === 'w') { const c = cell(e); if (c < 0 || c === last) return; const m = P.s.m; if (!drag) { drag = 1; paintTo = m[d0] === 1 ? 0 : 1; snap(); if (m[d0] !== 2) m[d0] = paintTo; } last = c; if (m[c] !== 2 && m[c] !== paintTo) { m[c] = paintTo; fx.tap(); } if (layer.innerHTML) close(); paint(); } };
  b.onpointerup = e => { const c = cell(e); if (P.won || d0 < 0) return; const s = P.s;
    if (g === 'c' || g === 'w') { if (drag) changed(); else if (c === d0) { snap(); const vis = s.m[c] || (S.set.auto && P.G.dots(P.z, s.m.flatMap((v, j) => v === 2 ? [j] : []))[c] ? 1 : 0); s.m[c] = vis === 0 ? 1 : vis === 1 ? 2 : 0; s.m[c] === 2 ? fx.put() : fx.tap(); changed({ pop: c }); } }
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
  const e = sheet(`${h.name ? `<h3>${h.name}</h3>` : ''}<p>${h.text}</p><div class="two2"><button class="cta" id="do">${h.act}</button><button class="cta two" id="no">אמשיך לבד</button></div>`); P.hint = h; P.sel = sud(P.p.g) ? null : P.sel; paint(); keep(); fx.tap();
  $('#do', e).onclick = () => { snap(); if (P.p.g === 'i' && !h.dead) { close(); paint(); const k = h.mv[0]; h.do(P.s); $('.stone').getBoundingClientRect(); glide(k); return; } h.do(P.s); if (h.place) fx.put(); else fx.tap(); changed(); if (P && P.p.g === 'b' && !P.won) bulbs(); };
  $('#no', e).onclick = () => { close(); paint(); };
}
function win(wait = 0) {
  if (P.p.demo) { const me = P, g = P.p.g; P.won = true; P.sel = null; paint({ wave: 1 }); fx.win(); setTimeout(() => { if (P !== me) return; const e = sheet('<h3>זהו, הבנת את הרעיון</h3><p>עכשיו אפשר להתחיל מהלוח הראשון ברמה הכי קלה. כפתור הרמז מסביר כל צעד גם שם.</p><button class="cta" id="d1">ללוח הראשון</button><button class="cta two" id="d2">חזרה</button>', false, () => { stack.pop(); show(); }); $('#d1', e).onclick = () => { stack.pop(); go(play, free(g, 0, nextFree(g, 0))); }; $('#d2', e).onclick = back; }, 1000); return; }
  const me = P, { p, G, s, z } = P; P.won = true; P.sel = null; clearTimeout(P.gl); const old = S.done[p.key], r = { t: P.t, h: P.h, d: today(), l: p.lv }; if (s.k != null) r.k = s.k; delete S.cur[p.key];
  if (!old || r.t < old.t) S.done[p.key] = old ? { ...r, d: old.d } : r;
  // התאמת הקושי: מתקדמים כשפותרים מהר ובלי רמזים, יורדים כשנתקעים
  if (!old) { const q = P.t / G.par[p.lv], k = S.skill, was = k[p.g]; let v = was; if (p.lv >= rec(p.g) && P.h === 0) v += q < 1 ? .34 : q < 1.8 ? .15 : 0; if (p.lv <= rec(p.g) && (P.h > 3 || q > 3)) v -= .3; if (P.h === 0 && q < 1 && p.lv > was) v = Math.max(v, p.lv); k[p.g] = Math.min(G.levels.length - .5, Math.max(0, v)); }
  save(); setTimeout(() => { if (P === me) { paint({ wave: 1 }); fx.win(); } }, wait);
  setTimeout(() => { if (P !== me) return; const n = p.date ? ORDER.find(g => !S.done[`d-${p.date}-${g}`]) : null, nx = p.date ? n && daily(n, p.date) : free(p.g, p.lv, nextFree(p.g, p.lv)), up = !p.date && rec(p.g) > p.lv;
    const st = p.date === today() ? streak() : 0;
    const e = sheet(`<h3>${p.date && !n ? 'כל הלוחות של היום הזה נפתרו' : 'נפתר'}</h3>${G.reveal && G.reveal(z) ? `<p>${G.reveal(z)}</p>` : ''}<div class="res"><div><b>${mmss(P.t)}</b>${old && old.t <= P.t ? 'שיא: ' + mmss(old.t) : 'זמן'}</div>${'ito'.includes(p.g) ? `<div><b>${s.k}</b>${p.g === 'o' ? 'דחיפות' : 'מהלכים'}, ${s.k <= z.par ? 'המינימום' : 'אפשר ב-' + z.par}</div>` : ''}<div><b>${P.h}</b>רמזים</div>${sud(p.g) && S.set.strict ? `<div><b>${P.m}</b>טעויות</div>` : ''}${st ? `<div><b>${st}</b>${st === 1 ? 'יום ברצף' : 'ימים ברצף'}</div>` : ''}</div>
    ${nx ? `<button class="cta" id="nx">${p.date ? 'ללוח הבא: ' + GAMES[n].name : 'ללוח הבא'}</button>` : ''}${up ? `<button class="cta two" id="up">לעלות לרמה: ${G.levels[p.lv + 1]}</button>` : ''}<button class="cta two" id="hm">${p.date ? 'חזרה ללוחות' : 'חזרה לרמות'}</button>`, false, () => { stack.pop(); show(); });
    const rep = q => { stack.pop(); go(play, q); }; if (nx) $('#nx', e).onclick = () => rep(nx); if (up) $('#up', e).onclick = () => rep(free(p.g, p.lv + 1, nextFree(p.g, p.lv + 1))); $('#hm', e).onclick = back; }, wait + 950);
}
document.addEventListener('visibilitychange', () => { if (document.hidden) keep(); else if (!P && stack.length && stack[stack.length - 1][0] === home) home(); });

