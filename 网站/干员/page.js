const $ = s => document.querySelector(s), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const fxc = $('#fx'), fx = fxc.getContext('2d'), phone = () => innerWidth < 760, calmMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
let M, opened = null, hover = null, act = null, rowPx = 80, lit = null, mouse = [0, 0], peek = false;
const WHITE = [1, 1, 1];
const naming = { alpha: 0, at: [0, 0, 0], h: 2, top: null };
function lightCells(cells, from) { const xs = cells.map(c => c[0]).concat(from.c), ys = cells.map(c => c[1]).concat(from.r), far = xs.length > 60; lit = { box: far ? null : [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)], cells: new Set(cells.map(([c, r]) => r * M.W + c).filter((_, i) => cells[i][0] >= 0 && cells[i][0] < M.W && cells[i][1] >= 0 && cells[i][1] < M.H)), from, t: 0 }; }
const rangeCells = p => { if (!p.all) return p.cells; const o = []; for (let y = 4; y < M.H - 2; y++) for (let x = 0; x < M.W; x++) o.push([x, y]); return o; };
function setup() {
  M = buildMap(OPS, phone() ? 7 : 11); M.posts.forEach(p => { p.card = { layer: 0, x: p.c, y: p.y, z: p.r, lift: 0, alpha: 1, glow: 0, tint: [1, 1, 1], push: 0, pd: [0, 0, 0] }; p.cd = Math.random(); });
  loadMap(M); M.posts.forEach(p => { p.card.layer = p.layer; }); layout(); portraits();
}
function layout() { resize(); home.d = M.W * (phone() ? 1.09 : 1.5) * FOV * view.h / 2 / view.w; const px = FOV * view.h / 2 / home.d; rowPx = px * Math.sin(home.pitch) * 1.03; $('#tall').style.height = (M.H - 7) * rowPx + view.h * .45 + 'px'; }
const home = { d: 18, pitch: .93 };
// 图/名字.webp 有的就换上立绘
function portraits() { for (const p of M.posts) if (PICS.includes(p.op.name)) { const i = new Image(); i.onload = () => { p.img = i; layCard(p, i); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); if (opened === p) loadBig(p, i); }; i.src = '图/' + encodeURIComponent(p.op.name) + '.webp'; } }
const scrollFor = p => clamp((p.r - 4.6) * rowPx, 0, 1e6);
let goal = {}, speed = 9;
function pose() {
  const small = phone();
  if (!opened) return { x: (M.W - 1) / 2, y: 0, z: 4.6 + scrollY / rowPx + (small ? 1.4 : 0), d: home.d, pitch: home.pitch, yaw: small ? 0 : -.09 + mouse[0] * .018, sx: 0, sy: 0, fog: home.d * 2.1 };
  const p = opened, sx = small ? 0 : -.5, sy = small ? .5 : 0;
  if (act || peek) { const b = act?.D.view ?? lit?.box ?? [p.c - 1, p.c + 3, p.r - 1, p.r + 1], w = Math.min(9, Math.max(b[1] - b[0] + 1.6, (b[3] - b[2] + 2.4) * (small ? 1.5 : .85), 4.6)); const far = w * FOV / 2 / (view.w / view.h) / (small ? .96 : .45); return { x: (b[0] + b[1]) / 2, y: .2, z: (b[2] + b[3]) / 2, d: far, pitch: .82, yaw: -.16 + mouse[0] * .03, sx: sx * .98, sy, fog: Math.max(44, far * 2.4) }; }
  return { x: p.c - (small ? .42 : .4), y: p.y + (small ? 1.3 : 1.02), z: p.r, d: small ? 11.6 : 6.4, pitch: .2, yaw: .42 + mouse[0] * .05, sx, sy, fog: small ? 34 : 21 };
}
function step(dt) {
  const g = pose(), k = 1 - Math.exp(-dt * (opened || closing > 0 ? 4.2 : 13)); closing -= dt;
  for (const n in g) cam[n] = calmMotion ? g[n] : mix(cam[n], g[n], k);
}
let closing = 0, last = performance.now(), jolt = [0, 0], frames = [];
function tick(t) {
  requestAnimationFrame(tick); const real = Math.min(.05, (t - last) / 1000); last = t; frames.push(t); if (frames.length > 90) frames.shift();
  step(real); shake = Math.max(0, shake - real * 1.1); const save = [cam.x, cam.y]; if (shake > 0 && !calmMotion) { cam.x += Math.sin(t * .09) * shake * .35; cam.y += Math.cos(t * .11) * shake * .35; }
  aim(); fight(real * pace);
  for (const p of M.posts) p.sp && charge(p, real);
  // 地块的亮度往目标走，从干员脚下往外铺
  if (lit) lit.t += real; for (let i = 0; i < M.W * M.H; i++) { const on = lit?.cells.has(i), o = i * 4; let v = tiles[o] / 255; if (on) { const d = Math.hypot(i % M.W - lit.from.c, (i / M.W | 0) - lit.from.r); if (lit.t > d * .035) v = Math.min(1, v + real * 9); } else v = Math.max(0, v - real * 6); tiles[o] = v * 255; }
  for (const p of M.posts) { const gone = opened && p !== opened && (act || peek ? act && Math.hypot(p.c - opened.c, p.r - opened.r) < 6 : p.r > opened.r - 5 || Math.abs(p.c - opened.c) < 3); p.card.alpha = mix(p.card.alpha, gone ? 0 : p.card.want ?? 1, 1 - Math.exp(-real * (p === opened ? 24 : 8))); }
  const bodies = [...ghostBodies]; foes.forEach(e => bodyOf(e, bodies)); propsOut(bodies); bits.forEach(b => bodies.push({ x: b.x, y: b.y, z: b.z, sx: b.s, sy: b.s * .8, sz: b.s, kind: 6, seed: 0, rgb: b.rgb, rot: b.r + b.t * 6, taper: .3 }));
  const cards = [...M.posts.map(p => p.card), ...ghosts].filter(k => k.alpha > .01).map(k => k.push ? Object.assign(Object.create(k), { x: k.x + k.pd[0] * k.push * .16, z: k.z + k.pd[2] * k.push * .16 }) : k);
  const want = opened && !act && !peek && ready ? .96 : 0; naming.alpha = mix(naming.alpha, want, 1 - Math.exp(-real * (want ? 5 : 14)));
  const own = opened && cards.find(k => k === opened.card || Object.getPrototypeOf(k) === opened.card); naming.top = naming.alpha > .3 ? own : null;
  render(t / 1000, cards, bodies, naming); [cam.x, cam.y] = save;
  fx.clearRect(0, 0, view.w, view.h); weather(fx, real); bars(fx); if (!opened) drawMini(); for (const m of marks) { fx.save(); m.draw(fx, clamp(m.t / m.life, 0, 1)); fx.restore(); } if (act?.D) hud(act.D);
}
// 天气：矿区扬尘，雪原下雪，源石地带飘火星。粒子的位置固定在场景里，跟着镜头循环
const FLAKES = Array.from({ length: 150 }, () => [Math.random(), Math.random(), Math.random(), .5 + Math.random()]);
function weather(g) {
  if (calmMotion) return; const [i, k] = landAt(cam.z, M.H), amount = [0, .45, 1, .5], now = performance.now() / 1000, W = 15, H = 5, Z = 15, wrap = (v, m) => ((v % m) + m) % m;
  for (const [L, q] of [[i, 1 - k], [Math.min(3, i + 1), k]]) { if (!amount[L] || q < .05) continue; const n = FLAKES.length * amount[L] * (phone() ? .5 : 1); for (let j = 0; j < n; j++) { const [a, b, c, s] = FLAKES[j]; let x, y, z; if (L === 2) { x = a * W + now * .35 + Math.sin(now * s + j) * .25; y = b * H - now * .75 * s; z = c * Z + now * .2; } else if (L === 1) { x = a * W + now * 1.5 * s; y = b * 1.6; z = c * Z + Math.sin(now * .7 + j) * .4; } else { x = a * W + Math.sin(now * s + j) * .4; y = b * H + now * .42 * s; z = c * Z; } x = cam.x - W / 2 + wrap(x - cam.x + W / 2, W); z = cam.z - Z / 2 + wrap(z - cam.z + Z / 2, Z); y = wrap(y, H); const [X, Y, S] = project(x, y, z); if (S <= 0 || S > 700) continue; const r = Math.min(5, S * [0, .012, .017, .013][L] * s); g.globalAlpha = q * Math.min(1, y * 3, (H - y) * 2) * [0, .3, .85, .9][L]; g.fillStyle = ['', '#f3e3c8', '#fff', '#ff9a3d'][L]; if (L === 1) g.fillRect(X, Y, r * 7, r * .7); else { g.beginPath(); g.moveTo(X, Y - r); g.lineTo(X + r, Y); g.lineTo(X, Y + r); g.lineTo(X - r, Y); g.fill(); } } }
  g.globalAlpha = 1;
}
// 左边的小地图
const mini = $('#mini'), mg = mini.getContext('2d'); let miniName = null;
function miniScale() { return Math.min(4.6, (view.h - 150) / M.H); }
function drawMini() {
  if (phone()) return; const u = miniScale(), pad = 7, w = Math.round(M.W * u + pad * 2), h = Math.round(M.H * u); if (mini.style.height !== h + 'px') { const q = Math.min(2, devicePixelRatio || 1); mini.width = w * q; mini.height = h * q; mini.style.width = w + 'px'; mini.style.height = h + 'px'; mg.setTransform(q, 0, 0, q, 0, 0); }
  const g = mg, X = c => pad + (c + .5) * u, Y = r => (r + .5) * u; g.clearRect(0, 0, w, h); g.fillStyle = '#14171a'; g.fillRect(0, 0, w, h); const top = groundAt(view.w / 2, 0)[1], bot = groundAt(view.w / 2, view.h)[1]; g.fillStyle = '#3d464c'; g.fillRect(0, Y(Math.max(0, top)), w, Math.max(6, (Math.min(M.H, bot) - Math.max(0, top)) * u));
  g.strokeStyle = '#8d979d'; g.lineWidth = 1.6; g.beginPath(); M.route.forEach(([c, r], i) => i ? g.lineTo(X(c), Y(r)) : g.moveTo(X(c), Y(r))); g.stroke(); for (const p of M.posts) { const on = p === hover || p === miniName, s = on ? 4.6 : 2.5; g.fillStyle = on ? '#ff7a14' : '#fff'; g.beginPath(); g.moveTo(X(p.c), Y(p.r) - s); g.lineTo(X(p.c) + s, Y(p.r)); g.lineTo(X(p.c), Y(p.r) + s); g.lineTo(X(p.c) - s, Y(p.r)); g.fill(); }
}
const miniAt = e => { const b = mini.getBoundingClientRect(), u = miniScale(), x = (e.clientX - b.left - 7) / u - .5, y = (e.clientY - b.top) / u - .5; return [M.posts.map(p => [Math.hypot((p.c - x) * .5, p.r - y), p]).sort((a, b) => a[0] - b[0])[0], y]; };
mini.addEventListener('pointermove', e => { const [[d, p], y] = miniAt(e); miniName = d < 4 ? p : null; const t = $('#mininame'); t.textContent = miniName ? p.op.name : ''; t.style.top = mini.getBoundingClientRect().top + (p.r + .5) * miniScale() + 'px'; t.style.left = mini.getBoundingClientRect().right + 'px'; if (e.buttons & 1) scrollTo(0, clamp((y - 6) * rowPx, 0, 1e6)); });
mini.addEventListener('pointerleave', () => { miniName = null; $('#mininame').textContent = ''; }); mini.addEventListener('pointerdown', e => { mini.setPointerCapture(e.pointerId); });
mini.addEventListener('click', e => { const [, y] = miniAt(e); scrollTo({ top: clamp((y - 6) * rowPx, 0, 1e6), behavior: calmMotion ? 'auto' : 'smooth' }); });
function hud(D) {
  const [x, y, s] = project(D.card.x, D.card.y + D.card.lift + 1.62, D.card.z), g = fx;
  if (D.bar != null) { const w = s * .9, h = Math.max(5, s * .07); g.fillStyle = 'rgba(14,16,18,.85)'; g.fillRect(x - w / 2 - 1, y - 1, w + 2, h + 2); g.fillStyle = '#f4f6f7'; g.fillRect(x - w / 2, y, Math.max(2, w * D.bar), h); }
  if (D.gauge) { const [a, b] = D.gauge(), Y = y - s * .16; g.textBaseline = 'alphabetic'; g.font = font(NUM, Math.max(26, s * .4)); const w = g.measureText(b).width; g.font = font(HEAVY, Math.max(14, s * .17)); const v = g.measureText(a).width, X = x - (w + v + 22) / 2; g.fillStyle = 'rgba(14,16,18,.88)'; const H = Math.max(34, s * .46); g.beginPath(); g.moveTo(X - 6, Y - H + 6); g.lineTo(X + w + v + 28, Y - H + 6); g.lineTo(X + w + v + 18, Y + 8); g.lineTo(X - 6, Y + 8); g.fill(); g.fillStyle = '#fff'; g.fillText(a, X + 4, Y - 1); g.font = font(NUM, Math.max(26, s * .4)); g.fillText(b, X + v + 12, Y); }
}

/* —— 档案 —— */
const RATE = 4, INIT = /^初始：(\d+)，消耗：(\d+)/;
let ready = false;
function gridEl(g) { const all = g.join(''), self = all.split('X').length === 2 ? 'X' : '0', w = Math.max(...g.map(l => l.length)), e = el('div', 'grid'); e.style.setProperty('--w', w); g.forEach((l, y) => [...l].forEach((ch, x) => { if (ch === ' ') return; const c = el('i', ch === self ? 'self' : ''); c.style.gridArea = `${y + 1}/${x + 1}`; e.append(c); })); return e; }
function lines(b, box, p) { b.body.forEach(x => { if (x.grid) { const g = gridEl(x.grid), cells = offsets(x.grid).map(o => { const [u, v] = turn(p.dir, o); return [p.c + u, p.r + v]; }); g.onpointerenter = e => { if (act || e.pointerType !== 'mouse') return; peek = true; lightCells(cells, p); }; g.onpointerleave = e => { if (act || e.pointerType !== 'mouse') return; peek = false; lit = null; }; box.append(g); } else box.append(el('p', '', x.text)); }); }
const drawn = layers => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 100 100'); s.setAttribute('class', 'si'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = layers.map(p => `<path class="${p.c}" fill-rule="evenodd" d="${p.d}" transform="translate(${p.x} ${p.y}) rotate(${p.r}) scale(${p.s})"/>`).join(''); return s; };
const icon = (d, c) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 100 100'); s.setAttribute('class', c); s.setAttribute('aria-hidden', 'true'); s.innerHTML = `<path fill-rule="evenodd" d="${d}"/>`; return s; };
function fill(p) {
  const { op } = p, S = op.stats, f = $('#file .in'); f.replaceChildren(); f.scrollTop = 0; p.sp = [];
  const top = el('div', 'top'), jt = el('div', 'job'); top.append(icon(JOBS[jobOf(op)], 'jobicon')); const [, j, note] = S.职业.match(/^(.+?)(（.*）)?$/); f.setAttribute('aria-label', op.name); jt.append(el('b', '', j)); if (note) jt.append(el('span', '', note.slice(1, -1))); top.append(jt); const c = el('div', 'cost'); c.append(el('b', '', S.部署费用), el('span', '', '部署费用')); top.append(c); f.append(top);
  const mid = el('div', 'mid'), st = el('dl', 'stats'); for (const k of ['生命上限', '攻击力', '防御力', '法术抗性']) { const d = el('div'); d.append(el('dt', '', k), el('dd', '', S[k])); d.style.setProperty('--v', S[k] / MAX[k]); st.append(d); }
  const sm = el('dl', 'small'); for (const k of Object.keys(S)) if (!['生命上限', '攻击力', '防御力', '法术抗性', '职业', '部署费用'].includes(k)) { const d = el('div'); d.append(el('dt', '', k), el('dd', '', S[k])); sm.append(d); }
  const rg = el('button', 'reach'); rg.type = 'button'; rg.append(op.range ? gridEl(op.range) : el('b', '', op.rangeText), el('span', '', '攻击范围')); const show = v => { if (act) return; peek = v; if (v) lightCells(rangeCells(p), p); else lit = null; }; rg.onpointerenter = e => e.pointerType === 'mouse' && show(true); rg.onpointerleave = e => e.pointerType === 'mouse' && show(false); rg.onclick = () => { if (!matchMedia('(hover:hover)').matches || !peek) show(!peek); };
  mid.append(st, rg, sm); f.append(mid);
  const tl = el('div', 'talents'); f.append(tl); let n = 0;
  for (const b of op.blocks) {
    const [kind, ...r] = b.title.replace(/ -$/, '').split(' - '), title = r.join(' - ').trim() || kind;
    if (!/^技能/.test(kind)) { const s = el('section'); s.append(el('h2', '', title), el('small', '', kind)); lines(b, s, p); tl.append(s); continue; }
    const s = el('section', 'skill'), bt = el('button', 'use'), i = n++, head = b.body.find(x => x.text && INIT.test(x.text)), m = head?.text.match(INIT), tx = el('div', 'tx'); bt.type = 'button'; bt.setAttribute('aria-label', '施放' + title);
    const pic = iconOf(op, title, i + 1); bt.append(pic ? drawn(pic) : el('b', 'ch', [...title][0])); const k = { bt, i, title, b, cost: m ? +m[2] : 0, sp: m ? +m[1] : 0, passive: !m }; p.sp.push(k); if (m) { bt.append(el('i', 'num')); } bt.classList.toggle('passive', !m);
    bt.onclick = () => cast(p, k); const hd = el('h2', '', title); tx.append(hd, el('small', '', kind)); lines(b, tx, p); s.append(bt, tx); f.append(s); paint(k);
  }
  const nav = el('nav', 'turns'), at = M.posts.indexOf(p); for (const [d, c] of [[-1, 'prev'], [1, 'next']]) { const q = M.posts[at + d]; if (!q) { nav.append(el('i')); continue; } const b = el('button', c); b.type = 'button'; b.append(icon(PART.tri.replace('M0-40L38 32H-38Z', 'M20 50L74 12V88Z'), 'tri'), el('span', '', q.op.name)); b.onclick = () => goto(q.op.name); nav.append(b); } f.append(nav);
}
function paint(k) { if (k.passive) return; const q = Math.min(1, k.sp / k.cost), full = q >= 1; k.bt.style.setProperty('--q', q); k.bt.classList.toggle('full', full); const t = full ? '' : Math.floor(k.sp) + '/' + k.cost; const e = k.bt.querySelector('.num'); if (e.textContent !== t) e.textContent = t; }
function charge(p, dt) { if (p !== opened || !ready) return; for (const k of p.sp) if (!k.passive && k.sp < k.cost && act?.k !== k) { k.sp = Math.min(k.cost, k.sp + dt * RATE); paint(k); } }
function clearStage() { playing++; foes.length = 0; ghosts.length = 0; ghostBodies.length = 0; props.length = 0; if (opened) Object.assign(opened.card, { x: opened.c, y: opened.y, z: opened.r, want: 1, tint: WHITE, push: 0, glow: 0 }); marks.length = 0; bits.length = 0; flash = 0; pace = 1; lit = null; if (act) { act.k.bt.classList.remove('live'); act.D.card.glow = 0; } act = null; }
async function cast(p, k) {
  if (!k.passive && k.sp < k.cost) { k.bt.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'translateX(0)' }], 180); return; }
  clearStage(); peek = false; const D = stageOf(p), me = act = { k, D }; k.sp = 0; paint(k); k.bt.classList.add('live');
  try { await wait(.75); const own = ACTS[p.op.name] ?? {}, play = own[k.title + (k.i + 1)] ?? own[k.title]; D.light(); await (play ? play.call(own, D) : byWords(D, k.b)); if (act === me) clearStage(); } catch (e) { if (e !== STOP) throw e; }
}
async function open(name) {
  const p = M.posts.find(p => p.op.name === name); if (!p || p === opened) return; clearStage(); calm.on = false; hover = null; peek = false; ready = false; opened = p; document.body.classList.add('in'); fill(p); loadName(p.op.name); loadBig(p, p.img); nameInk = landAt(p.r, M.H)[0] === 2 ? 1 : 0;
  const n = [...p.op.name].length; naming.h = Math.min(phone() ? 1.95 : 2.5, n * (phone() ? .9 : 1)); { const off = .62 + (n < 3 ? .07 : 0) + naming.h * nameAspect * .5 + (phone() ? .1 : .16); naming.at = [p.c - off * Math.cos(.42) - .12, p.y + .02 + (2.3 - naming.h) * .5, p.r - off * Math.sin(.42) - .12]; }
  scrollTo(0, scrollFor(p)); document.title = p.op.name;
  const id = playing, k = p.card; try { pace = 1; await wait(.42, u => { k.lift = 2.6 * smooth(0, 1, u); }); await wait(.26); await wait(.17, u => { k.lift = 2.6 * (1 - u * u); }); k.lift = 0; shake = .22; ring(k.x, k.y, k.z, 1.7, '#fff', .55); shatter(k.x, k.y, k.z, 14, [.62, .64, .66], 1.1); ready = true; $('#file').classList.add('on'); } catch (e) { k.lift = 0; if (id === playing || opened === p) ready = true; $('#file').classList.toggle('on', !!opened); if (e !== STOP) throw e; }
}
function shut() { if (!opened) return; clearStage(); opened.sp = null; opened.card.lift = 0; opened = null; closing = 1.2; ready = false; calm.on = true; calm.next = .5; document.body.classList.remove('in'); $('#file').classList.remove('on'); document.title = '明日方舟干员'; }
const route = () => { const n = decodeURIComponent(location.hash.slice(1)); if (n && M.posts.some(p => p.op.name === n)) { shut(); closing = 0; open(n); } else shut(); };
addEventListener('hashchange', route);
addEventListener('unhandledrejection', e => { if (e.reason === STOP) e.preventDefault(); });
const goto = n => { if (n) location.hash = n; else { history.pushState(null, '', location.pathname + location.search); route(); } };

/* —— 指点 —— */
function pick(x, y) { let best = null, bz = -1e9; for (const p of M.posts) { const k = p.card, a = project(k.x, k.y, k.z), b = project(k.x, k.y + CH * .92, k.z - .35); const w = a[2] * CW * .5; if (x > a[0] - w && x < a[0] + w && y < a[1] + a[2] * .12 && y > b[1] - a[2] * .08 && k.z > bz) { best = p; bz = k.z; } } return best; }
const topmost = $('#sky');
topmost.addEventListener('pointermove', e => { mouse = [e.clientX / view.w * 2 - 1, e.clientY / view.h * 2 - 1]; if (e.pointerType !== 'mouse' || opened) return; const p = pick(e.clientX, e.clientY); if (p !== hover) { hover = p; topmost.style.cursor = p ? 'pointer' : ''; if (p) lightCells(rangeCells(p), p); else lit = null; } });
topmost.addEventListener('pointerleave', () => { if (!opened && hover) { hover = null; lit = null; } });
topmost.addEventListener('click', e => { if (opened) { goto(''); return; } const p = pick(e.clientX, e.clientY); if (p) goto(p.op.name); });
addEventListener('keydown', e => { if (e.key === 'Escape') { if (document.activeElement === find && find.value) { find.value = ''; suggest(); } else if (opened) goto(''); find.blur(); } else if (opened && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { const q = M.posts[M.posts.indexOf(opened) + (e.key === 'ArrowLeft' ? -1 : 1)]; if (q) goto(q.op.name); } else if (!opened && document.activeElement !== find && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && e.key !== ' ') find.focus(); });

/* —— 找人 —— */
const find = $('#find'), list = $('#list'); let pickN = 0;
function suggest() { const q = find.value.trim().toLowerCase(), hits = q ? M.posts.filter(p => p.op.name.toLowerCase().includes(q)) : []; pickN = 0; list.replaceChildren(...hits.slice(0, 8).map((p, i) => { const b = el('button', i ? '' : 'at', p.op.name); b.type = 'button'; b.onclick = () => fly(p); return b; })); if (hits[0]) { scrollTo({ top: scrollFor(hits[0]), behavior: calmMotion ? 'auto' : 'smooth' }); lightCells(rangeCells(hits[0]), hits[0]); } else lit = null; }
function fly(p) { find.value = ''; suggest(); find.blur(); goto(p.op.name); }
find.addEventListener('input', e => { if (!e.isComposing) suggest(); }); find.addEventListener('compositionend', suggest);
find.addEventListener('keydown', e => { const b = [...list.children]; if (e.key === 'Enter' && !e.isComposing && b.length) { b[pickN].click(); e.preventDefault(); } else if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && b.length) { b[pickN].className = ''; pickN = (pickN + (e.key === 'ArrowDown' ? 1 : -1) + b.length) % b.length; b[pickN].className = 'at'; e.preventDefault(); const p = M.posts.find(p => p.op.name === b[pickN].textContent); scrollTo({ top: scrollFor(p), behavior: 'smooth' }); lightCells(rangeCells(p), p); } });

let wasPhone = phone(); addEventListener('resize', () => { if (phone() !== wasPhone) { location.reload(); return; } const z = scrollY / rowPx; layout(); scrollTo(0, z * rowPx); });
history.scrollRestoration = 'manual'; setup(); Object.assign(cam, pose()); for (let i = 0; i < 9; i++) { aim(); const [, a] = groundAt(view.w / 2, 0), [, b] = groundAt(view.w / 2, view.h); newcomer(a, b); } marks.length = 0; foes.forEach(e => { e.born = 1; }); route(); requestAnimationFrame(tick);
