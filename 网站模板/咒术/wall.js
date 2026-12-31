// 咒术：一面贴满札的墙。点一张，翻开；再点领域展开，折成一间屋子
const $ = id => document.getElementById(id), esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const SUMI = '#1d1b1a', SHEETS = ['#ece9e2', '#e6e2d9', '#efede8', '#dfdbd3', '#e9e7e4'], FACE = 'KaiTi, STKaiti, "Kaiti SC", serif';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const pause = ms => new Promise(r => setTimeout(r, calm ? 0 : ms));

const shadeOf = (hex, k) => { const n = parseInt(hex.slice(1), 16); return `rgb(${[16, 8, 0].map(b => { const v = n >> b & 255; return Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k); }).join(' ')})`; };

/* ---------- 每个咒术的图案和颜料：见 art.js ---------- */
SPELLS.forEach((s, i) => {
  s.i = i; s.domain = s.domains[0]; if (s.name === '魔鬼') s.domain = { name: '魔鬼', text: s.text, whole: true };
  s.open = !!s.domain && /开放式/.test(s.domain.text.join('')); s.size = [...s.text, ...s.more.flatMap(m => m.text), ...s.domains.flatMap(m => m.text)].join('').length;
  castOf(s);
});
// 图案的线有自己的粗细，放大整张画布才像木版上刻出来的
function stamp(c, s, x, y, size, turn = 0, bold = 2) { c.save(); c.translate(x, y); c.rotate(turn); c.scale(bold, bold); U = size / bold; s.draw(c, 0); c.restore(); }

/* ---------- 一张札 ---------- */
// 名字竖着写，太长的分成几列
function columns(name) { const parts = name.split('，').map(p => [...p.replace(/["“”]/g, '')]), out = []; for (const p of parts) { const n = Math.ceil(p.length / 6), m = Math.ceil(p.length / n); for (let k = 0; k < p.length; k += m) out.push(p.slice(k, k + m)); } return out; }
const sheetOf = s => SHEETS[(s.i * 7) % SHEETS.length];
function slipArt(s, w, h, f, picture, across = false) {
  const cv = el('canvas'), k = Math.min(devicePixelRatio || 1, 2), c = cv.getContext('2d'); cv.width = w * k; cv.height = h * k; c.scale(k, k); seed = s.i * 97 + 11;
  const paper = s.open ? '#292524' : sheetOf(s), ink = s.open ? '#efece5' : SUMI, e = Math.min(1.2, f * .05);
  c.fillStyle = paper; c.beginPath(); for (const [x, y, dx, dy] of [[0, 0, 1, 0], [w, 0, 0, 1], [w, h, -1, 0], [0, h, 0, -1]]) for (let t = 0; t < 1; t += .1) { const l = dx ? w : h; c.lineTo(x + dx * l * t - (dy && x ? rnd() * e : 0) + (dy && !x ? rnd() * e : 0), y + dy * l * t + (dx && !y ? rnd() * e : 0) - (dx && y ? rnd() * e : 0)); } c.fill();
  c.globalAlpha = .5; c.fillStyle = c.createPattern(grain, 'repeat'); c.fillRect(0, 0, w, h); c.globalAlpha = 1; c.fillStyle = c.strokeStyle = ink;
  if (!across && s.damp !== undefined) weather(c, s, w, h, f);
  c.fillStyle = c.strokeStyle = ink; const b = f * .16; c.lineWidth = Math.max(1, f * .07); c.strokeRect(b, b, w - b * 2, h - b * 2); if (picture) { c.lineWidth = Math.max(.6, f * .025); c.strokeRect(b * 1.75, b * 1.75, w - b * 3.5, h - b * 3.5); }
  if (picture) across ? stamp(c, s, w - h * .5, h * .5, h * .25, 0, 1.6) : stamp(c, s, w / 2, f * .38 + picture * .55, picture * .42, 0, Math.max(1, picture / 34));
  c.font = `700 ${f}px ${FACE}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = f * (f < 24 ? .025 : .045); c.lineJoin = 'round';
  const put = (ch, x, y) => { c.fillText(ch, x, y); c.strokeText(ch, x, y); };
  if (across) { const l = [...s.name], q = Math.min(f, (w - h * 1.35) / l.length); c.font = `700 ${q}px ${FACE}`; l.forEach((ch, i) => put(ch, h * .3 + q * (i + .5), h * .52)); }
  else { const cols = columns(s.name), top = (picture ? picture * 1.05 : 0) + f * .42, room = h - top - f * .42, x0 = w / 2 + (cols.length - 1) * f * .56; cols.forEach((col, i) => { const step = Math.min(f * 1.3, room / col.length), y = top + (room - step * col.length) / 2; col.forEach((ch, j) => put(ch, x0 - i * f * 1.12, y + step * (j + .52))); }); }
  if (s.domain && !s.domain.whole) { const y = Math.round(h * .5) + (picture ? picture * .4 : 0), g = c.createLinearGradient(0, y - f * .3, 0, y + f * .2); g.addColorStop(0, 'rgb(0 0 0 / 0)'); g.addColorStop(.6, `rgb(0 0 0 / ${s.open ? .4 : .2})`); g.addColorStop(.61, `rgb(255 255 255 / ${s.open ? .12 : .32})`); g.addColorStop(1, 'rgb(255 255 255 / 0)'); c.fillStyle = g; if (!across) c.fillRect(0, y - f * .3, w, f * .42); }
  if (!across) curl(c, s, w, h, f); return cv;
}
function weather(c, s, w, h, f) {
  const d = s.damp, tone = s.open ? '70 74 58' : '128 104 62'; c.save(); c.globalCompositeOperation = s.open ? 'source-atop' : 'multiply'; const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, `rgb(${tone} / ${.03 + d * .16})`); g.addColorStop(1, `rgb(${tone} / ${.08 + d * .42})`); c.fillStyle = g; c.fillRect(0, 0, w, h);
  if (rnd() < .2 + d * .8) for (let k = 0; k < 2; k++) { const x = rnd() * w, y = h * (.65 + rnd() * .4), r = f * (.8 + rnd() * 1.5); c.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU; c.lineTo(x + Math.cos(a) * r * (1 + Math.sin(a * 3 + x) * .06), y + Math.sin(a) * r * .8 * (1 + Math.cos(a * 4 + x) * .05)); } c.fillStyle = `rgb(${tone} / .13)`; c.fill(); c.strokeStyle = `rgb(${tone} / .26)`; c.lineWidth = 1; c.stroke(); }
  c.restore();
}
function curl(c, s, w, h, f) { // 翘起来的角
  seed = s.i * 19 + 2; if (s.damp === undefined || rnd() > .1 + s.damp * .3) return; const r = Math.min(w * .3, f * .5) * (.7 + rnd() * .5), left = rnd() < .5; c.save(); if (left) { c.translate(w, 0); c.scale(-1, 1); } c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.moveTo(w + 2, h - r); c.lineTo(w + 2, h + 2); c.lineTo(w - r, h + 2); c.fill(); c.globalCompositeOperation = 'source-over'; c.fillStyle = s.open ? '#8d877c' : '#b9b0a0'; c.beginPath(); c.moveTo(w, h - r); c.quadraticCurveTo(w - r * .55, h - r * .95, w - r * .8, h - r * .8); c.quadraticCurveTo(w - r * .95, h - r * .5, w - r, h); c.fill(); c.strokeStyle = 'rgb(0 0 0 / .5)'; c.lineWidth = .8; c.stroke(); c.restore();
}

/* ---------- 贴到墙上 ---------- */
// 札的位置在 build.mjs 里定好，这里只管照着贴。一屏一屏地画，滚到附近才画
const GRAIN = 4, TILE = 500; let W = 0, H = 0, tall = false, unit = 5, scene, woods = {};
const queue = new Set(); let painting = 0;
function paintSome() { // 每一帧只画一小会儿，眼前的先画，滚动才不会顿
  painting = 0; const t = performance.now(), mid = scrollY + H / 2, away = e => Math.max(0, Math.abs(e.offsetTop + e.offsetHeight / 2 - mid) - e.offsetHeight / 2), order = [...queue].map(e => [away(e), e]).sort((a, b) => a[0] - b[0]);
  for (const [far, e] of order) { queue.delete(e); if (!e.firstChild) e.append(e.paint()); if (performance.now() - t > (far < H / 2 ? 24 : 5)) break; } if (queue.size) painting = requestAnimationFrame(paintSome);
}
const near = new IntersectionObserver(list => { for (const { target, isIntersecting } of list) if (isIntersecting) queue.add(target); else { queue.delete(target); target.replaceChildren(); } if (queue.size && !painting) painting = requestAnimationFrame(paintSome); }, { rootMargin: '1600px 0px' });
function build() {
  sway = speed = 0; const mid = W && (scrollY + H / 2) / scene.total; W = document.documentElement.clientWidth; H = innerHeight; tall = W <= 832; document.documentElement.style.setProperty('--sheet', SHEETS[0]); near.disconnect(); queue.clear(); carveMoss();
  const plan = tall ? WALLS.slim : WALLS.wide; unit = tall ? Math.min(6, (W - 22) / plan.cols) : Math.min(6.6, W * .72 / plan.cols);
  const inner = plan.cols * unit, left = (W - inner) / 2, right = left + inner, thick = tall ? Math.min(46, left - 1) : Math.min(58, W * .036), top = tall ? 214 : 290, base = top + plan.rows * unit + (tall ? 70 : 96), total = base + (tall ? 128 : 176), side = left - (tall ? 0 : 5);
  SPELLS.forEach((s, i) => { s.x = left + plan.at[i][0] * unit; s.y = top + plan.at[i][1] * unit; s.w = s.gw * unit - 1.6; s.h = s.gh * unit - 1.6; });
  scene = { W, total, left, right, top, base, small: tall, post: [[side - thick, side], [W - side, W - side + thick]], slips: SPELLS }; for (const s of SPELLS) s.damp = dampAt(scene, s.y + s.h / 2);
  const wall = $('wall'), { under, over } = growth(scene); wall.style.height = total + 'px'; woods.plank ??= planks(); woods['p' + thick] ??= pillar(Math.round(thick));
  const board = el('div', 'board'); Object.assign(board.style, { left: side + 'px', width: W - side * 2 + 'px', height: base + 6 + 'px', backgroundImage: 'url(' + woods.plank + ')' }); const parts = [board];
  const layer = (cls, paint) => { for (let y = 0; y < total; y += TILE) { const h = Math.min(TILE, total - y), d = el('div', cls); Object.assign(d.style, { top: y + 'px', height: h + 'px' }); d.paint = () => { const [cv, c] = sheetCanvas(W, h, Math.min(devicePixelRatio || 1, 1.5)); c.translate(0, -y); paint(c, y, y + h); return cv; }; parts.push(d); } };
  layer('layer', (c, y0, y1) => { stains(c, scene, y0, y1); for (const q of under) if (q.y + q.r > y0 && q.y - q.r < y1) printMoss(c, q); });
  SPELLS.forEach((s, i) => { const b = s.el = el('button', 'slip'); b.ariaLabel = s.name; b.spell = s; seed = i * 31 + 3; Object.assign(b.style, { left: s.x + 'px', top: s.y + 'px', width: s.w + 'px', height: s.h + 'px' }); b.style.setProperty('--turn', jit(s.f > 2 ? .5 : 1.3) + 'deg'); b.style.setProperty('--paper', s.open ? '#292524' : sheetOf(s)); b.paint = () => slipArt(s, s.w, s.h, s.f * unit * GRAIN, s.pic * unit * GRAIN); b.onclick = () => read(s); parts.push(b); });
  for (const [x0] of scene.post) { const p = el('div', 'post'); Object.assign(p.style, { left: x0 + 'px', width: thick + 'px', height: base + 8 + 'px', backgroundImage: 'url(' + woods['p' + thick] + ')' }); parts.push(p); }
  layer('layer front', (c, y0, y1) => { if (y0 < 400) eaves(c, W, tall); if (y1 > base) footing(c, W, base, tall); for (const q of over) if (q.y + q.r > y0 && q.y - q.r < y1) printMoss(c, q); });
  const name = el('h1', '', '咒术'), tag = el('a', '', '所有设定集'); name.id = 'title'; tag.id = 'tag'; tag.href = '../../index.html'; tag.style.left = tall ? '20px' : (left - thick) / 2 - 21 + 'px'; parts.push(name, tag); wall.replaceChildren(...parts);
  for (const e of parts) if (e.paint) near.observe(e);
  const blank = $('blank'), w = tall ? 0 : Math.min(108, left - 22); Object.assign(blank.style, tall ? { left: '', width: '', height: '' } : { left: right + (left - w) / 2 + 2 + 'px', width: w + 'px', height: w * 3.1 + 'px' }); paintBlank(); if (mid) scrollTo(0, mid * total - H / 2);
}

/* ---------- 敕令：写下名字，札从墙上揭下来，排到眼前 ---------- */
const held = new Map(), MOST = () => tall ? 20 : 44, rectOf = e => e.getBoundingClientRect();
function paintBlank() { // 满墙只有这一张是空的
  const b = $('blank'), w = b.offsetWidth, h = b.offsetHeight, f = w * .34, [cv, c] = sheetCanvas(w, h, Math.min(devicePixelRatio || 1, 2)); seed = 8; c.fillStyle = '#efede8'; c.beginPath(); for (let i = 0; i <= 60; i++) { const t = i / 60 * 4, k = t | 0, q = t % 1; c.lineTo(...[[w * q, rnd() * 1.4], [w - rnd() * 1.4, h * q], [w * (1 - q), h - rnd() * 1.4], [rnd() * 1.4, h * (1 - q)]][k % 4]); } c.fill(); c.globalAlpha = .5; c.fillStyle = c.createPattern(grain, 'repeat'); c.fillRect(0, 0, w, h); c.globalAlpha = 1;
  c.strokeStyle = c.fillStyle = SUMI; c.lineWidth = Math.max(1.4, w * .03); c.strokeRect(w * .06, w * .06, w * .88, h - w * .12); c.lineWidth = .8; c.strokeRect(w * .105, w * .105, w * .79, h - w * .21); c.font = '700 ' + f + 'px ' + FACE; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = f * .03; ['敕', '令'].forEach((ch, i) => { const y = w * .2 + f * (.5 + i * 1.02); c.fillText(ch, w / 2, y); c.strokeText(ch, w / 2, y); });
  const y = w * .2 + f * 2.2; for (const x of [.3, .5, .7]) { c.beginPath(); c.arc(w * x, y + (x === .5 ? -1 : 3) * w * .012 + w * .04, w * .028, 0, TAU); c.fill(); } b.querySelector('canvas')?.remove(); b.prepend(cv); fitName(); // 符头三点
}
function fitName() { const q = $('find'), n = Math.max(1, [...q.value].reduce((a, c) => a + (/[\x00-\xff]/.test(c) ? .6 : 1), 0)); q.style.fontSize = Math.min($('blank').offsetWidth * .46, q.offsetHeight * .92 / n) + 'px'; }
const spelt = (q, py) => py.some((_, i) => i + q.length <= py.length && [...q].every((c, k) => py[i + k].includes(c)));
function search(q) {
  const named = [], told = []; for (const s of SPELLS) { const n = (s.name + '\n' + s.domains.map(d => d.name).join('\n')).toLowerCase(); if (n.includes(q) || s.no === q || /^[a-z]+$/.test(q) && s.py.some(p => spelt(q, p))) named.push(s); else if ([...s.text, ...s.more.flatMap(m => [m.name, ...m.text]), ...s.domains.flatMap(m => m.text)].join('\n').toLowerCase().includes(q)) told.push(s); }
  const lead = s => { const n = s.name.toLowerCase(); return n === q ? 0 : n.startsWith(q) || spelt(q, s.py[0].slice(0, q.length)) ? 1 : 2; }; named.sort((a, b) => lead(a) - lead(b) || a.i - b.i); return [named, told];
}
function peel(s) { const f = (tall ? 21 : 26) * Math.sqrt(s.f), u = f / s.f / GRAIN, w = s.gw * u, h = s.gh * u, b = el('button', 'slip'); b.ariaLabel = s.name; b.spell = s; seed = s.i * 31 + 3; b.style.cssText = 'width:' + w + 'px;height:' + h + 'px;--turn:' + jit(1) + 'deg'; b.append(slipArt(s, w, h, f, s.pic / s.f * f)); b.onclick = () => read(s); return b; }
const across = (a, b) => 'translate(' + (a.left - b.left) + 'px,' + (a.top - b.top) + 'px) scale(' + a.width / b.width + ',' + a.height / b.height + ')';
function seek() {
  fitName(); if (now || busy) return; const q = $('find').value.trim().toLowerCase(), [named, told] = q ? search(q) : [[], []], show = [named.slice(0, MOST()), told.slice(0, Math.max(0, MOST() - named.length))], list = show.flat(), tray = $('tray'), before = new Map([...held].map(([s, b]) => [s, rectOf(b)]));
  for (const [s, b] of [...held]) if (!list.includes(s)) { held.delete(s); s.held = null; const r = before.get(s), to = rectOf(s.el); b.remove(); Object.assign(b.style, { position: 'fixed', left: r.left + 'px', top: r.top + 'px' }); b.inert = true; $('air').append(b); b.animate([{ transformOrigin: '0 0', transform: 'none' }, { transformOrigin: '0 0', transform: across(to, r) }], { duration: calm ? 0 : 340, easing: 'cubic-bezier(.4,0,.3,1)', fill: 'forwards' }).finished.then(() => { b.remove(); if (!s.held) s.el.style.visibility = ''; }); }
  tray.classList.toggle('on', !!q); document.body.classList.toggle('finding', !!q); const box = el('div'), rest = named.length + told.length - list.length;
  for (const group of show) { if (!group.length) continue; const row = el('div', 'row'); for (const s of group) { let b = held.get(s); if (!b) { b = peel(s); held.set(s, b); s.held = b; } b.getAnimations().forEach(a => a instanceof CSSTransition || a.cancel()); row.append(b); } box.append(row); }
  if (q && !list.length) box.append(el('p', '', '无应')); if (rest > 0) box.append(el('p', '', '余' + rest + '道'));
  tray.replaceChildren(box); tray.scrollTop = 0; let i = 0; for (const s of list) { const b = held.get(s), a = before.get(s) ?? rectOf(s.el), was = before.has(s); const from = across(a, rectOf(b)); b.animate(was ? [{ transformOrigin: '0 0', transform: from, zIndex: 3 }, { transformOrigin: '0 0', transform: 'none', zIndex: 3 }] : [{ transformOrigin: '0 0', transform: from + ' perspective(500px) rotateX(0deg)', zIndex: 3 }, { transformOrigin: '0 0', transform: from + ' perspective(500px) rotateX(38deg)', zIndex: 3, offset: .3 }, { transformOrigin: '0 0', transform: 'translate(0, 0) scale(1, 1) perspective(500px) rotateX(0deg)', zIndex: 3 }], { duration: calm ? 0 : was ? 260 : 580, delay: calm || was ? 0 : Math.min(i++ * 14, 260), easing: 'cubic-bezier(.3,.1,.2,1)', fill: 'backwards' }); s.el.style.visibility = 'hidden'; }
}
const clearFind = () => { $('find').value = ''; $('blank').classList.remove('writing'); $('find').blur(); seek(); };
const writing = () => { $('blank').classList.toggle('writing', document.activeElement === $('find') || !!$('find').value.trim()); if (tall) paintBlank(); };
let typing; $('find').oninput = e => { fitName(); if (e.isComposing) return; clearTimeout(typing); typing = setTimeout(seek, 90); }; $('find').addEventListener('compositionend', seek); $('find').onfocus = $('find').onblur = writing;
$('find').onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) { clearTimeout(typing); seek(); const first = $('tray').querySelector('.slip'); if (first && !$('blank').classList.contains('burning')) { $('find').blur(); burn(); setTimeout(() => read(first.spell), calm ? 0 : 420); } } };
// 敕令一下，符就烧掉：火从下往上走，烧完再垂下一张空的
let spent = false, burning = 0;
async function burn() {
  if (calm) { spent = true; return; } const b = $('blank'), w = b.offsetWidth, h = b.offsetHeight, m = 26, [cv, c] = sheetCanvas(w + m * 2, h + m * 2, Math.min(devicePixelRatio || 1, 2)), face = b.querySelector('canvas'), field = $('find'), id = ++burning; spent = true; b.classList.add('burning'); cv.id = 'ash'; Object.assign(cv.style, { left: -m + 'px', top: -m + 'px', width: w + m * 2 + 'px', height: h + m * 2 + 'px' }); b.append(cv);
  const edge = (x, k, o = 0) => h * (1.1 - k * 1.25) + Math.sin(x * .09 + k * 7) * 7 + Math.sin(x * .23 - k * 11) * 4 + (x / w - .5) ** 2 * 34 - o, flakes = many(20, () => [Math.random() * w, Math.random(), 14 + Math.random() * 40, 1.5 + Math.random() * 3]), t0 = performance.now();
  await new Promise(done => { const go = at => { const k = Math.floor(Math.min(1, (at - t0) / 1050) * 22) / 22, cut = (l, t) => `polygon(${-9 - l}px ${-9 - t}px, ${w + 9 - l}px ${-9 - t}px, ${line(24, q => { const x = (1 - q) * w; return (x - l).toFixed(1) + 'px ' + (edge(x, k) - t).toFixed(1) + 'px'; }).join(', ')})`; face.style.clipPath = cut(0, 0); field.style.clipPath = cut(field.offsetLeft, field.offsetTop); c.clearRect(0, 0, w + m * 2, h + m * 2); c.save(); c.translate(m, m); if (k < 1) for (const [o, d, col] of [[14, 0, '#1b1513'], [5, -1, '#a93a26'], [2, -2, '#e8c9a8']]) { c.fillStyle = col; c.beginPath(); for (const x of line(24, t => t * w)) c.lineTo(x, Math.max(-6, edge(x, k, o))); for (const x of line(24, t => (1 - t) * w)) c.lineTo(x, Math.max(-6, edge(x, k, d))); c.fill(); } for (const [x, p, l, r] of flakes) { const v = (k - p * .8) / .35; if (v <= 0 || v >= 1) continue; c.fillStyle = v < .4 ? '#a93a26' : '#3a332f'; c.beginPath(); c.ellipse(x + Math.sin(v * 5 + x) * 9, edge(x, p * .8) - v * l * 1.6, r * (1 - v * .6), r * .55, v * 4, 0, TAU); c.fill(); } c.restore(); at - t0 < 1150 ? requestAnimationFrame(go) : done(); }; requestAnimationFrame(go); });
  cv.remove(); if (id !== burning) return; b.classList.remove('burning'); face.style.clipPath = ''; field.value = ''; field.style.clipPath = ''; b.classList.remove('writing'); paintBlank(); b.animate([{ translate: '0 ' + (tall ? 130 : -h * 1.7) + 'px' }, { translate: '0 ' + (tall ? -5 : 9) + 'px', offset: .7 }, { translate: '0 0' }], { duration: 760, easing: 'cubic-bezier(.3,.1,.3,1)' }); if (!now && !busy) settle(); nudge(1.6);
}
const settle = () => { if (!spent) return; spent = false; $('find').value = ''; seek(); }; // 合上以后，揭下来的都回到墙上
/* 悬着的符纸：滚得急，晃得大 */
let sway = 0, speed = 0, swinging = 0, lastY = scrollY;
function swing() { speed += -sway * .045 - speed * .055; sway += speed; $('blank').style.setProperty('--sway', sway.toFixed(3) + 'deg'); swinging = Math.abs(sway) + Math.abs(speed) > .02 ? requestAnimationFrame(swing) : (sway = speed = 0, $('blank').style.setProperty('--sway', '0deg'), 0); }
function nudge(v) { if (calm || tall) return; speed += Math.max(-.7, Math.min(.7, v)); if (!swinging) swinging = requestAnimationFrame(swing); }
addEventListener('scroll', () => { const d = scrollY - lastY; lastY = scrollY; nudge(d * .004); }, { passive: true }); $('blank').addEventListener('pointerenter', () => nudge(.28));
/* 檐下偶尔滴一滴水 */
function drip() { setTimeout(drip, 2600 + Math.random() * 4200); if (calm || document.hidden || now || scrollY > 260 || !scene) return; const g = tall ? .68 : 1, step = 50 * g, n = Math.floor(W / step), x = W / 2 % step + step * (Math.floor(Math.random() * n) - .0) , e = el('div', 'bead'); Object.assign(e.style, { left: x - step / 2 - 2.5 + 'px', top: 46 * g + 'px' }); $('wall').append(e); const far = H + scrollY - 40; e.animate([{ transform: 'scale(.2)', transformOrigin: '50% 0' }, { transform: 'scale(1)', transformOrigin: '50% 0', offset: .55, easing: 'cubic-bezier(.5,0,.9,.5)' }, { transform: `translateY(${far}px) scale(.8, 1.7)`, transformOrigin: '50% 0' }], { duration: 2100 }).finished.then(() => e.remove()); }
setTimeout(drip, 1800);
$('tray').onclick = e => { if (!e.target.closest('.slip')) clearFind(); };

/* ---------- 翻开 ---------- */
const homeOf = (s, x, y, w, h) => { const r = rectOf(faceOf(s)); return `translate(${r.left - x}px, ${r.top - y}px) scale(${r.width / w}, ${r.height / h})`; };
const faceOf = s => s.held ?? s.el; // 在墙上，还是已经揭到眼前
let now = null, busy = false; const paras = t => t.map(p => `<p>${esc(p)}</p>`).join('');
const move = (e, frames, ms, easing = 'cubic-bezier(.3,.1,.2,1)') => { const a = e.animate(frames, { duration: calm ? 0 : ms, easing, fill: 'forwards' }); return a.finished; };
const reset = e => e.getAnimations().forEach(a => a.cancel());
async function read(s) {
  if (busy) return; if (now) await close(); busy = true; now = s; history.replaceState(null, '', '#' + encodeURIComponent(s.name));
  if (s.domain?.whole) { busy = false; return expand(); }
  const box = $('open'), leaf = $('leaf'), fold = $('fold'), slip = rectOf(faceOf(s)); box.style.setProperty('--sheet', sheetOf(s)); box.style.setProperty('--pigment', s.pigment);
  seed = s.i + 40; $('words').innerHTML = paras(s.text) + s.more.map(m => `<section class="patch" style="--turn:${jit(.7).toFixed(2)}deg"><h2><small>${esc(m.kind)}</small>${esc(m.name)}</h2>${paras(m.text)}</section>`).join('') || '<p>阙文</p>';
  const own = s.text.join('').length + s.more.length * 200; box.dataset.size = own < 48 ? 'huge' : own < 110 ? 'big' : own < 260 ? 'mid' : ''; fold.hidden = !s.domain; if (s.domain) fold.innerHTML = `<b>${esc(s.domain.name || s.name)}</b><span>领域展开</span>`;
  box.style.cssText += ';left:0;top:0;height:auto;width:' + (tall ? W - 16 + 'px' : 'auto') + ';max-height:none'; leaf.style.height = ''; const most = H * (tall ? .94 : .8), least = tall ? 0 : Math.min(most, own < 48 ? 340 : 400), fixed = tall ? 86 + (s.domain ? 83 : 0) : 0;
  if (tall) { leaf.style.height = Math.min(most - fixed, $('words').scrollHeight) + 'px'; } else box.style.height = Math.max(least, Math.min(most, $('words').scrollHeight + 4)) + 'px';
  $('words').scrollTop = 0; const bw = box.offsetWidth, bh = box.offsetHeight, cw = $('cover').offsetWidth, ch = $('cover').offsetHeight, cx = slip.left + slip.width / 2, cy = slip.top + slip.height / 2;
  const x = tall ? 8 : Math.max(16, Math.min(W - bw - 16, cx - cw / 2)), y = Math.max(12, Math.min(H - bh - 12, cy - bh / 2)); box.style.left = x + 'px'; box.style.top = y + 'px';
  const cols = columns(s.name), f = tall ? 46 : Math.min(cw / (cols.length * 1.12 + .75), (ch - 170) / (Math.max(...cols.map(c => c.length)) * 1.12)); $('cover').replaceChildren(slipArt(s, cw, ch, Math.min(f, 84), tall ? 40 : 96, tall));
  const axis = tall ? 'rotateX' : 'rotateY', sign = tall ? -1 : 1; reset(box); reset(leaf); reset(fold); leaf.style.transform = `${axis}(${sign * 179}deg)`; fold.style.visibility = leaf.style.visibility = 'hidden'; box.style.visibility = 'visible'; document.body.classList.add('reading');
  const from = homeOf(s, x, y, cw, ch); s.home = [x, y, cw, ch]; faceOf(s).style.visibility = 'hidden';
  await move(box, [{ transform: from }, { transform: 'none' }], 340); leaf.style.visibility = 'visible';
  const patches = [...$('words').querySelectorAll('.patch')]; if (!calm) patches.forEach(e => { e.style.visibility = 'hidden'; });
  await move(leaf, [{ transform: `${axis}(${sign * 170}deg)` }, { transform: `${axis}(0deg)` }], 460); if (!calm) patches.forEach((e, i) => setTimeout(() => { e.style.visibility = ''; e.animate([{ transform: `translate(26px, -34px) rotate(${i % 2 ? -7 : 7}deg) scale(1.16)`, boxShadow: '0 22px 22px rgb(0 0 0 / .4)' }, { transform: `rotate(var(--turn)) scale(.985)`, boxShadow: '0 1px 2px rgb(0 0 0 / .4)', offset: .7 }, { transform: 'rotate(var(--turn))' }], { duration: 270, easing: 'cubic-bezier(.4,0,.6,1)' }); }, i * 120)); if (s.domain) { fold.style.visibility = 'visible'; await move(fold, [{ transform: `${axis}(${sign * 160}deg)` }, { transform: `${axis}(${sign * 24}deg)` }], 300); }
  busy = false; $('words').focus({ preventScroll: true });
}
async function close() {
  if (!now) return; const s = now, box = $('open'), axis = tall ? 'rotateX' : 'rotateY', sign = tall ? -1 : 1; busy = true;
  if (!s.domain?.whole) { document.body.classList.remove('reading'); if (s.domain) { await move($('fold'), [{ transform: `${axis}(${sign * 24}deg)` }, { transform: `${axis}(${sign * 165}deg)` }], 150); $('fold').style.visibility = 'hidden'; } await move($('leaf'), [{ transform: 'none' }, { transform: `${axis}(${sign * 172}deg)` }], 240); $('leaf').style.visibility = 'hidden'; await move(box, [{ transform: 'none' }, { transform: homeOf(s, ...s.home) }], 240); box.style.visibility = 'hidden'; faceOf(s).style.visibility = ''; }
  now = null; busy = false; history.replaceState(null, '', location.pathname + location.search); settle(); faceOf(s).focus({ preventScroll: true });
}

/* ---------- 领域：一格一格地动 ---------- */
const FPS = 11; let playing = 0;
function play(faces) { // 像连环画那样一格一格翻，不是滑过去的
  cancelAnimationFrame(playing); const live = faces.filter(q => q.move); if (!live.length || calm) return; const t0 = performance.now(); let last = 0;
  const tick = at => { const n = Math.floor((at - t0) / 1000 * FPS); if (n > last) { last = n; for (const q of live) q.step(n / FPS); } playing = requestAnimationFrame(tick); }; playing = requestAnimationFrame(tick);
}
const halt = () => cancelAnimationFrame(playing);
function draw(s, side, w, h, clearing) { // 一个面：不动的一层，会动的一层
  const q = new Face(side, w, h, s, clearing, tall), k = Math.min(devicePixelRatio || 1, side === 'back' ? 1.5 : 1.2), [still, c] = q.sheet(side === 'open' ? 1 : k); seed = s.i * 13 + side.length * 7 + side.charCodeAt(0); q.c = c;
  if (side !== 'open') { c.fillStyle = q.base; c.fillRect(0, 0, w, h); } c.fillStyle = q.dark; if (side !== 'open') for (let i = 0; i < 90; i++) { c.globalAlpha = .1 + rnd() * .18; const y = rnd() * h, x = rnd() * w, l = 120 + rnd() * 400; stroke(c, line(6, (t, j) => [x + l * t, y + Math.sin(j + i) * 2]), 1.8); } c.globalAlpha = 1; // 木纹会印到纸上
  q.move = SCENES[s.scene](q); if (side !== 'open') { c.globalAlpha = .55; c.fillStyle = c.createPattern(grain, 'repeat'); c.fillRect(0, 0, w, h); c.globalAlpha = 1; c.strokeStyle = q.dark; c.lineWidth = 5; c.strokeRect(0, 0, w, h); }
  q.sheets = [still]; if (q.move) { const [cv, d] = q.sheet(side === 'back' ? Math.min(k, 1.25) : 1); q.c = d; q.sheets.push(cv); q.step = t => { d.clearRect(0, 0, w, h); q.move(t); }; q.step(calm ? 6 : 0); } return q;
}

/* ---------- 领域展开：合拢的屋子 ---------- */
const HINGE = { left: ['rotateY', -90], right: ['rotateY', 90], top: ['rotateX', 90], bottom: ['rotateX', -90] };
const LAID = 'rotateX(88deg)'; // 立起来的东西，合上时朝里躺平
function makeRoom(s) {
  const D = tall ? 210 : 540, f = 1000 / (1000 + D), box = $('box'), w = Math.round(W * 1.03), h = Math.round(H * 1.03); box.replaceChildren(); PRINTS.clear();
  const say = el('div', '', `<h2>${esc(s.domain.name || s.name)}</h2><div>${paras(s.domain.text)}</div>`), n = s.domain.text.join('').length; say.id = 'say'; const size = (tall ? n < 45 ? 24 : n < 110 ? 20 : 17 : n < 45 ? 33 : n < 90 ? 26 : n < 200 ? 21 : 18) / f, limit = tall ? w * .82 : Math.min(w * .72, size * (n < 45 ? 20 : 28)), big = Math.min((tall ? n < 45 ? 56 : 44 : n < 45 ? 124 : n < 110 ? 92 : 68) / f, limit / ((s.domain.name || s.name).length + .4)); Object.assign(say.style, { width: 'max-content', maxWidth: limit + 'px', fontSize: size + 'px', lineHeight: 1.65 }); say.children[0].style.cssText = `white-space:nowrap;font-size:${big}px;margin-bottom:${size * .7}px`; say.children[1].style.maxHeight = h * (tall ? .74 : .7) + 'px';
  const back = el('div', 'face'); Object.assign(back.style, { inset: 0, boxShadow: `0 0 0 3px ${shadeOf(s.pigment, -.45)}` }); back.append(say); box.style.visibility = 'hidden'; $('room').classList.add('on'); box.append(back); for (let q = size, d = say.children[1]; d.scrollHeight > d.clientHeight + 2 && q * f > 13.5;) { q *= .95; say.style.fontSize = q + 'px'; if (!tall) say.style.maxWidth = Math.min(w * .84, limit * 1.3) + 'px'; } const sw = say.offsetWidth + 2, sh = say.offsetHeight; say.style.width = sw + 'px'; const x = (w - sw) / 2, y = (h - sh) / 2; say.style.left = x + 'px'; say.style.top = y + 'px'; const clearing = [x, y, x + sw, y + sh], faces = [draw(s, 'back', w, h, clearing)]; back.prepend(...faces[0].sheets);
  const sides = {}; for (const side in HINGE) { const e = sides[side] = el('div', 'face'), flat = side === 'top' || side === 'bottom', fw = flat ? w : D, fh = flat ? D : h; Object.assign(e.style, { width: fw + 'px', height: fh + 'px', [side]: 0, [flat ? 'left' : 'top']: 0, transformOrigin: side === 'left' ? '0 50%' : side === 'right' ? '100% 50%' : side === 'top' ? '50% 0' : '50% 100%' }); const q = draw(s, side, fw, fh); faces.push(q); e.append(...q.sheets); box.append(e); }
  const stands = s.stand.length ? [.36, .76].map((at, level) => { // 离墙多远；字的位置按远近折算过来
    const z = D * at, r = f * (1000 + D - z) / 1000, near = v => (v - w / 2) * r + w / 2, high = v => (v - h / 2) * r + h / 2, ph = Math.round(h * (s.stand[0] === 'trunks' ? 1 : .6)), q = new Face('stand', w, ph, s, [near(x), high(y) - h + ph, near(x + sw), high(y + sh) - h + ph], tall), [cv, c] = sheetCanvas(w, ph, 1.2); q.c = c; seed = s.i * 17 + level * 5; standees(q, s.stand, level);
    const e = el('div', 'stand'); e.style.height = ph + 'px'; e.at = `translateZ(${z}px)`; e.style.transform = e.at + LAID; e.style.visibility = 'hidden'; e.append(cv); box.append(e); return e; }) : [];
  box.style.visibility = ''; return { box, sides, D, faces, stands };
}
const rise = stands => Promise.all(stands.map(async (e, i) => { await pause(i * 130); e.style.visibility = 'visible'; await move(e, [{ transform: e.at + LAID }, { transform: e.at + 'rotateX(-5deg)', offset: .72 }, { transform: e.at + 'rotateX(1.5deg)', offset: .88 }, { transform: e.at + 'rotateX(0deg)' }], 620, 'cubic-bezier(.3,.1,.3,1)'); }));
let room = null;
async function expand() {
  if (busy || !now?.domain) return; busy = true; const s = now; document.documentElement.style.setProperty('--pigment', s.pigment); if (s.open) { await soak(s); busy = false; return; }
  const src = (s.domain.whole ? faceOf(s) : $('fold')).getBoundingClientRect(); room = makeRoom(s); const { box, sides, D, faces, stands } = room, q = (1000 + D) / 1000, k = Math.max(.05, src.height / H), at = `translate3d(${(src.left + src.width / 2 - W / 2) * q}px, ${(src.top + src.height / 2 - H / 2) * q}px, ${-D}px) scale(${src.width / W * q}, ${k * q})`; room.at = at;
  const order = ['left', 'right', 'top', 'bottom']; order.forEach((side, i) => { const [axis, a] = HINGE[side]; sides[side].style.transform = `${axis}(${Math.sign(a) * (1.2 - i * .3)}deg)`; });
  if (!s.domain.whole) $('fold').style.visibility = 'hidden';
  const grow = move(box, [{ transform: at }, { transform: `translateZ(${-D}px)` }], 620); await pause(330);
  await Promise.all([grow, ...order.map(async (side, i) => { const [axis, a] = HINGE[side]; await pause(Math.floor(i / 2) * 190); await move(sides[side], [{ transform: `${axis}(${Math.sign(a) * (1.2 - i * .3)}deg)` }, { transform: `${axis}(${a * 1.018}deg)`, offset: .8, easing: 'ease-in-out' }, { transform: `${axis}(${a}deg)` }], 720, 'cubic-bezier(.45,0,.2,1)'); })]);
  play(faces); await rise(stands); document.body.classList.add('inside'); busy = false;
}

/* ---------- 开放式：不合拢，染到墙上 ---------- */
// 颜料怎样漫开：k 从 0 到 1，(x, y) 是札的位置。每一种都交回一圈轮廓
const ragged = (a, p) => Math.sin(a * 3 + p) * .5 + Math.sin(a * 7 + p * 2) * .3 + Math.sin(a * 13 + p) * .2;
const POUR = {
  bleed: (k, x, y) => { const R = Math.hypot(W, H) * 1.25 * k; return [line(110, t => { const a = t * TAU, r = R * (1 + ragged(a, 2) * .17); return [x + Math.cos(a) * r, y + Math.sin(a) * r]; })]; },
  pour: k => [[[0, -9], ...line(70, t => [t * W, H * Math.min(1.02, Math.max(0, k * 1.9 - .45 - ragged(t * 9, 1) * .4))]), [W, -9]]],
  flood: k => [[[0, H + 9], ...line(60, t => [t * W, H * (1.06 - k * 1.14) + Math.sin(t * 13 + k * 9) * 22 * (1 - k)]), [W, H + 9]]],
  sweep: k => [[[-9, 0], ...line(60, t => [W * (k * 1.7 - .35 + ragged(t * 6, 4) * .3 - t * .1), t * H]), [-9, H]]],
  turn: (k, x, y) => { const R = Math.hypot(W, H); return [[[x, y], ...line(60, t => { const a = -Math.PI / 2 + t * TAU * k; return [x + Math.cos(a) * R, y + Math.sin(a) * R]; })]]; },
  blocks: k => { const g = Math.max(70, W / 15), out = [], keep = seed; seed = 5; for (let y = 0; y < H; y += g) for (let x = 0; x < W; x += g) { const m = Math.min(1, Math.max(0, k * 2.4 - rnd() * 1.4)) / 2 * (g + 1); if (m) out.push([[x + g / 2 - m, y + g / 2 - m], [x + g / 2 + m, y + g / 2 - m], [x + g / 2 + m, y + g / 2 + m], [x + g / 2 - m, y + g / 2 + m]]); } seed = keep; return out; },
};
const outline = pieces => `path("${pieces.map(p => 'M' + p.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L') + 'Z').join('') || 'M0 0Z'}")`;
const spill = (s, from, to, ms) => new Promise(done => { const e = $('dye'), way = POUR[s.pour] ?? POUR.bleed, t0 = performance.now(), go = at => { const t = calm ? 1 : Math.min(1, Math.max(0, (at - t0) / ms)), k = from + (to - from) * ease(t); e.style.clipPath = $('tint').style.clipPath = k >= 1 ? 'none' : outline(way(k, ...s.from)); t < 1 ? requestAnimationFrame(go) : done(); }; go(t0); });
async function soak(s) {
  const src = $('fold').getBoundingClientRect(), x = src.left + src.width / 2, y = src.top + src.height / 2, p = $('spread'); p.innerHTML = `<h2>${esc(s.domain.name)}</h2><div>${paras(s.domain.text)}</div>`; const n = s.domain.text.join('').length; p.dataset.size = n < 45 ? 'huge' : n < 110 ? 'big' : ''; reset(p); PRINTS.clear();
  const w = p.offsetWidth, h = p.offsetHeight, l = W / 2 - w / 2, t = H * .47 - h / 2, q = draw(s, 'open', W, H, [l, t, l + w, t + h]); s.from = [x, y]; $('tint').style.background = shadeOf(s.pigment, .2); $('dye').style.clipPath = $('tint').style.clipPath = outline([]); $('dye').replaceChildren(...q.sheets);
  p.style.visibility = 'visible'; document.body.classList.add('dyed'); $('open').style.visibility = $('leaf').style.visibility = $('fold').style.visibility = 'hidden'; faceOf(s).style.visibility = '';
  await Promise.all([move(p, [{ transform: `translate(${x - W / 2}px, ${y - H * .47}px) translate(-50%, -50%) scale(.13, .8)` }, { transform: 'translate(-50%, -50%) scale(1, 1)' }], 560), spill(s, 0, 1, 1250)]);
  play([q]); document.body.classList.add('inside');
}
async function shut() {
  if (busy || !now || !document.body.classList.contains('inside')) return; busy = true; document.body.classList.remove('inside'); halt(); const s = now;
  if (s.open) { const [x, y] = s.from; await Promise.all([spill(s, 1, 0, 620), move($('spread'), [{ transform: 'translate(-50%, -50%)' }, { transform: `translate(${x - W / 2}px, ${y - H * .47}px) translate(-50%, -50%) scale(.13, .8)` }], 460)]); document.body.classList.remove('dyed'); $('dye').replaceChildren(); $('spread').style.visibility = 'hidden'; faceOf(s).style.visibility = 'hidden'; $('open').style.visibility = $('leaf').style.visibility = 'visible'; }
  else { const { box, sides, D, at, stands } = room; await Promise.all([...stands].reverse().map(async (e, i) => { await pause(i * 60); await move(e, [{ transform: e.at + 'rotateX(0deg)' }, { transform: e.at + LAID }], 230, 'cubic-bezier(.5,0,.8,.5)'); e.style.visibility = 'hidden'; }));
    await Promise.all(Object.keys(HINGE).map((side, i) => { const [axis, a] = HINGE[side]; return move(sides[side], [{ transform: `${axis}(${a}deg)` }, { transform: `${axis}(${Math.sign(a) * (1.2 - i * .3)}deg)` }], 400); })); await move(box, [{ transform: `translateZ(${-D}px)` }, { transform: at }], 320); $('room').classList.remove('on'); reset(box); box.replaceChildren(); room = null; }
  PRINTS.clear(); if (!s.domain.whole) $('fold').style.visibility = 'visible'; busy = false; if (s.domain.whole) await close(); else $('fold').focus({ preventScroll: true });
}
$('fold').onclick = expand; $('shade').onclick = () => { if (!busy) close(); };
addEventListener('click', e => { // 领域里点哪儿都收起；刚选中了字的那一下不算
  if (!document.body.classList.contains('inside')) return; e.preventDefault(); e.stopPropagation(); if (getSelection().isCollapsed) shut();
}, true);
addEventListener('keydown', e => {
  if (busy) return; if ((e.key === 'Enter' || e.key === ' ') && document.body.classList.contains('inside')) { e.preventDefault(); return shut(); } if (e.key === 'Escape') return document.body.classList.contains('inside') ? shut() : now ? close() : clearFind();
  if (now || e.ctrlKey || e.metaKey || e.altKey || document.activeElement === $('find')) return; if (e.key === '/') { e.preventDefault(); $('find').focus(); }
});
for (const kind of ['wheel', 'touchmove']) addEventListener(kind, e => { if ((now || busy) && !e.target.closest?.('#words, #say div, #spread div')) e.preventDefault(); }, { passive: false }); // 翻开时墙不动

let timer; addEventListener('resize', () => { clearTimeout(timer); timer = setTimeout(() => { if (document.documentElement.clientWidth === W && (tall || innerHeight === H)) return; const s = now; for (const id of ['open', 'leaf', 'fold', 'spread']) { reset($(id)); $(id).style.visibility = 'hidden'; } halt(); $('dye').replaceChildren(); room = null; $('room').classList.remove('on'); $('box').replaceChildren(); document.body.className = ''; now = null; busy = false; for (const q of held.keys()) q.held = null; held.clear(); build(); seek(); if (s) read(s); }, 200); });
document.fonts.ready.then(() => { build(); const s = SPELLS.find(q => q.name === decodeURIComponent(location.hash.slice(1))); if (s) { scrollTo(0, s.y + s.h / 2 - H / 2); read(s); } });
