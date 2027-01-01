const $ = id => document.getElementById(id), world = $('world'), page = $('page');
const known = ['神圣烧烤架', '圣光瘟疫', '死亡上帝', '逆丧尸'], ORDER = [...known.filter(n => ITEMS[n]), ...Object.keys(ITEMS).filter(n => !known.includes(n))]; // 新写的往下接着挖
let tall, W, H, S, WW, shaftX, shaftW, rooms = [], open = null, moving = false, deep = 0, worldH = 0, rockTop = 0;
const LAYERS = [['#7f5638', '#f4ecdc'], ['#714a36', '#f4ecdc'], ['#643f35', '#f4ecdc'], ['#583634', '#f4ecdc'], ['#4c2e33', '#f2e8dc'], ['#402731', '#f2e8dc'], ['#34202c', '#f2e8dc'], ['#291925', '#f0e6dc'], ['#1d121b', '#f0e6dc'], ['#ece6d6', '#2a2724']];

/* ---------- 地面和地层 ---------- */
function wave(y, amp, n, w = WW, x0 = 0) { const p = jit(3), q = jit(3); return many(n + 1, i => [x0 + i / n * w, y + Math.sin(i * .9 + p) * amp + Math.sin(i * 2.3 + q) * amp * .45]); }
const tree = (x, y, s, kind) => at(x, y, s, kind ? line('M0 0V-40', 5) + path('M0 -128L-22 -84H-12L-32 -50H-16L-40 -16H40L16 -50H32L12 -84H22Z', C.leaf, 2.2, 2) + line('M-8 -92L4 -84M-14 -58L8 -48M-20 -26L14 -20', 1.5) : line('M0 0V-62M0 -34L-14 -52M0 -28L15 -48', 4.5) + path('M-34 -58Q-46 -84 -24 -96Q-18 -120 4 -116Q30 -118 32 -94Q48 -80 34 -60Q18 -44 0 -52Q-18 -44 -34 -58Z', C.leaf, 2.2, 2) + line('M-18 -84Q-10 -92 -2 -86M8 -98Q16 -102 22 -94M4 -68Q14 -74 22 -68', 1.5));
function paintGround(land) {
  seed = 21; const g = $('ground'); g.setAttribute('width', WW); g.setAttribute('height', worldH); const deepH = rockTop - land, bands = [['#d3a869', 0], ['#c2915a', .2], ['#b07a4b', .47], ['#97643f', .74]]; const E = tall ? 9 : 700; let out = `<rect x="${-E}" width="${WW + E * 2}" height="${land + 20}" fill="${'#c9d6c8'}"/>`;
  out += path(oval(WW * (tall ? .43 : .78), land * (tall ? .6 : .34), tall ? 15 : 34), '#e8855a', 2); const cloud = (x, y, s) => at(x, y, s, path('M-50 0Q-62 -16 -40 -20Q-34 -42 -8 -34Q14 -50 30 -28Q56 -30 52 -8Q52 0 44 0Z', C.white, 2)); out += cloud(WW * (tall ? .2 : .6), land * (tall ? .12 : .3), tall ? .5 : .85) + cloud(WW * .93, land * (tall ? .56 : .22), tall ? .4 : .7);
  const hill = (y, amp, col) => path(poly([[-9, land + 30], ...wave(y, amp, 9).map(p => [p[0], p[1]]), [WW + 9, land + 30]]), col, 2, 0); out += hill(land - (tall ? 46 : 74), tall ? 14 : 24, '#a9bf9f') + hill(land - (tall ? 22 : 34), tall ? 8 : 13, '#8fae86');
  bands.forEach(([col, k], i) => { const top = i ? wave(land + deepH * k, 13, tall ? 9 : 30, WW + E * 2, -E) : many(tall ? 41 : 81, j => [-E + j / (tall ? 40 : 80) * (WW + E * 2), land + Math.sin(j * .8) * 2]); out += path(poly([[-E, worldH], [-E, top[0][1]], ...top, [WW + E, top[top.length - 1][1]], [WW + E, worldH]]), col, i ? 1.8 : 2.4, 0); });
  // 每层土不一样的颗粒：草根、碎石、卵石、裂缝
  for (let i = 0; i < WW / 9; i++) { const x = rnd() * WW; out += line(`M${N(x)} ${land}l${N(jit(4))} ${N(-5 - rnd() * 8)}`, 1.6, '#4d6b42'); if (i % 3 === 0) out += line(`M${N(x)} ${land + 3}q${N(jit(9))} ${N(9 + rnd() * 9)} ${N(jit(12))} ${N(20 + rnd() * 26)}`, 1.3, '#8a5f35'); }
  const wideW = WW + E * 2, area = wideW * deepH / 5200; for (let i = 0; i < area; i++) { const k = rnd(), x = -E + rnd() * wideW, y = land + 40 + k * (deepH - 60); if (k < .2) out += line(`M${N(x)} ${N(y)}h${N(5 + rnd() * 12)}`, 1.5, '#a87b42'); else if (k < .47) out += `<circle cx="${N(x)}" cy="${N(y)}" r="${N(1.2 + rnd() * 2)}" fill="#8d6238"/>`; else if (k < .74) { const r = 5 + rnd() * 12; out += path(oval(x, y, r, r * .66), i % 2 ? '#c69a68' : '#96683f', 1.5); } else out += line(`M${N(x)} ${N(y)}l${N(12 + rnd() * 10)} ${N(jit(6))}l${N(6 + rnd() * 8)} ${N(6 + rnd() * 8)}`, 1.6, '#6d452c'); }
  // 地上：入口的水泥房、树、路牌
  const cx = shaftX + shaftW / 2, b = tall ? .62 : 1, dome = at(cx, land, b, path('M-86 0V-66L-70 -84H70L86 -66V0Z', '#b9b8ab', 2.6, 2.4) + path(box(-52, -62, 104, 62), '#57544d', 2.2) + line('M-86 -66H86M-70 -84V-96H-34V-84M46 -84V-116M46 -112H62', 2.2) + path(oval(46, -119, 4), C.red, 1.6));
  const trees = tall ? [[.42, .5, 1], [.55, .42, 0], [.93, .5, 1]] : [[.035, .82, 1], [.09, .7, 0], [.3, .78, 0], [.355, .95, 1], [.62, .85, 1], [.68, .66, 1], [.86, .84, 0], [.955, 1, 1]]; out += trees.map(([x, s, k]) => tree(WW * x, land + 2, s, k)).join('') + dome; g.innerHTML = out;
}
function paintShaft(land) {
  const s = $('shaft'), x = shaftX, w = shaftW, end = rockTop; s.setAttribute('width', WW); s.setAttribute('height', worldH);
  s.innerHTML = `<rect x="${x - 8}" y="${land}" width="${w + 16}" height="${end - land}" fill="#8f8b80"/>` + line(`M${x - 8} ${land}V${end}H${x + w + 8}V${land}`, 2.4) + `<rect x="${x}" y="${land - (tall ? 36 : 58)}" width="${w}" height="${end - land + (tall ? 36 : 58)}" fill="#3b3934"/>` + line(`M${x} ${land}V${end}M${x + w} ${land}V${end}`, 2)
    + many((end - land) / 46, i => line(`M${x} ${land + 24 + i * 46}h${w * .13}M${x + w} ${land + 24 + i * 46}h${-w * .13}`, 2, '#77736a')).join('') + rooms.map(r => { const lit = r.name === '圣光瘟疫', y = r.floor, h = tall ? 92 : 108, a = r.x < x ? r.x + r.w : x + w, b = r.x < x ? x : r.x; return `<rect x="${a - 3}" y="${y - h}" width="${b - a + 6}" height="${h}" fill="${lit ? '#e9e2c8' : '#6a675e'}"/>` + line(`M${a} ${y - h}H${b}M${a} ${y}H${b}`, 2.2); }).join('') + `<g id="bore"></g><g id="cable"></g><g id="car">${path(box(3, -64, w - 6, 64), C.tan, 2.2) + path(box(9, -56, w - 18, 34), C.white, 1.8) + line(`M${w / 2} -64V0M3 -14H${w - 3}`, 1.6) + (tall ? '' : at(w * .32, -22, .62, path('M-13 0Q-14 -22 -8 -28H8Q14 -22 13 0Z', C.white, 2) + path(oval(0, -40, 10.5, 12), C.skin, 2) + path('M-11 -42Q-12 -55 0 -55Q12 -55 11 -42Q5 -48 -11 -42Z', INK, 1)))}</g><g id="drill"></g>`;
}

/* ---------- 房间 ---------- */
function makeRoom(name, x, y, w) {
  const e = el('section', 'room'), low = tall ? 128 : 152, k = tall ? .86 : 1, poster = el('div', 'poster', `<div class="paper"><h2>${name}</h2><div class="text">${ITEMS[name]}</div></div>`), paper = poster.firstChild, [title, text] = paper.children; e.tabIndex = 0; e.ariaLabel = name; Object.assign(e.style, { left: x + 'px', top: y + 'px', width: w + 'px' });
  const f = tall ? 17 : 11.2; Object.assign(poster.style, { left: (tall ? 14 : 24) + 'px', right: (tall ? 14 : 24) + 'px', top: (tall ? 244 : 20) + 'px', padding: tall ? '16px 16px 18px' : '12px 18px 13px', fontSize: f + 'px', lineHeight: tall ? 1.62 : 1.56 }); title.style.fontSize = (tall ? 30 : 23) + 'px'; title.style.marginBottom = (tall ? 8 : 5) + 'px'; if (!tall) Object.assign(text.style, { columnCount: 2, columnGap: '24px' });
  const wall = el('div', 'low'); wall.style.height = low + 'px'; e.append(wall, poster); world.append(e);
  const window_ = tall ? clamp(H / S - 330, 300, 620) : 308; if (paper.offsetHeight > window_ + 40) { poster.classList.add('long'); poster.style.padding = tall ? '8px 16px' : '5px 22px'; paper.style.height = window_ + 'px'; paper.style.padding = tall ? '10px 0 16px' : '9px 0 12px'; text.style.columnCount = 'auto'; if (!tall) poster.style.fontSize = '12.6px'; snug(paper, window_); paper.onscroll = () => poster.style.setProperty('--up', N(paper.scrollTop / (paper.scrollHeight - paper.clientHeight) * 100) / 100); }
  const floor = 15, h = Math.ceil(poster.offsetHeight + poster.offsetTop + (tall ? 26 : 178 + floor)), base = tall ? 218 : h; e.style.height = h + 'px';
  const art = svg('svg', { width: w, height: h }), stage = svg('g', { transform: `translate(0 ${base - floor}) scale(${k})` }), sw = w / k; art.append(svg('g', {}, `<rect x="0" y="${base - floor}" width="${w}" height="${floor}" fill="#b4ae9c"/>` + (tall ? `<rect y="${base}" width="${w}" height="9" fill="#8f8b80"/>` + line(`M0 ${base}H${w}M0 ${base + 9}H${w}`, 2.2) : '') + line(`M0 ${base - floor}H${w}`, 2.4) + many(w / 34, i => line(`M${i * 34 + 10} ${base - floor}l-7 ${floor}`, 1.3, '#7d786a')).join('')), stage); e.append(art); if (tall) wall.style.cssText = `top:${base - low}px;height:${low}px`; seed = 5;
  const r = { name, e, paper, x, y, w, h, floor: y + base, tick: (ROOMS[name] ?? plain(name))(stage, sw), t: 0 }; r.tick(0, .001); e.onclick = () => { if (getSelection().isCollapsed) open || reading === r ? leave() : enter(r); }; e.onkeydown = ev => { if (ev.target === e && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); e.onclick(); } }; return r;
}

/* ---------- 岩层 ---------- */
const FOSSIL = [ // 每层石头里嵌着的东西，和这一层写的事有关
  () => path(box(-30, -9, 60, 18), '#a5744c', 1.8) + line('M-18 -9V9M18 -9V9M-30 0H30', 1.6), // 封存的箱子
  () => line('M-34 -6Q-10 6 6 -4T36 2M-12 0Q-10 14 -22 18M8 -4Q16 10 12 20M20 -2Q30 8 34 16', 2.6, '#c49a6c'), // 根
  () => many(5, i => line(`M${-30 + i * 14} -16q${i % 2 ? 7 : -7} 9 0 17t0 17`, 2.4, i % 2 ? '#c98a5e' : '#e0b98c')).join(''), // 一条条途径
  () => path('M-5 -18H5V-8Q16 -2 14 10Q12 18 0 18Q-12 18 -14 10Q-16 -2 -5 -8Z', '#c9c2a6', 1.9) + path('M-13 6Q0 1 13 6Q13 18 0 18Q-13 18 -13 6Z', C.red, 1.4) + line('M-7 -18H7', 3), // 魔药
  () => path('M-16 -14Q0 -20 16 -14Q18 6 0 19Q-18 6 -16 -14Z', '#e6ddc6', 1.9) + `<path d="M-10 -5q4 -4 8 0q-4 3 -8 0M2 -5q4 -4 8 0q-4 3 -8 0" fill="${INK}"/>` + line('M-7 7Q0 13 7 7', 1.8), // 面具
  () => many(5, i => at((i - 2) * 9, Math.abs(i - 2) * 4, 1, path('M-5 12V-6L0 -17L5 -6V12Z', i % 2 ? '#b98a92' : '#d8b3b0', 1.7) + line('M0 -17V12', 1))).join(''), // 聚在一起的晶体
  () => path('M-13 20V-8Q-13 -20 0 -20Q13 -20 13 -8V20Z', '#a08778', 1.9) + path('M-3 1a3.5 3.5 0 1 1 6 0L5 11H-5Z', INK, 0), // 门和锁孔
  () => path('M-24 0Q0 -20 24 0Q0 18 -24 0Z', '#e9dfcb', 1.9) + path(oval(0, 0, 8), C.red, 1.6) + `<circle r="3.4" fill="${INK}"/>`, // 灵视
  () => path('M-9 20V2L-16 -8L-12 -11L-6 -4V-18H-2V-4H1V-21H5V-4H8V-16H12V6Q12 14 8 20Z', '#bfae9d', 1.8), // 扮演的手
  () => '',
];
function makeRock() {
  const rock = el('div'); rock.id = 'rock'; rock.style.cssText = `top:${rockTop}px;width:${WW}px`; world.append(rock); const bar = tall ? 74 : 86, mid = shaftX + shaftW / 2;
  ROCK.layers.forEach((p, i) => {
    const [col, ink] = LAYERS[i], no = 9 - i, e = el('div', 'layer'), head = el('button'), next = LAYERS[Math.min(9, i + 1)][0]; e.style.cssText = `background:${col};color:${ink}`; head.style.height = bar + 'px'; head.ariaExpanded = false; seed = 60 + i * 7;
    const edge = wave(0, 6 + i * .9, tall ? 9 : 22); let art = (i ? `<rect x="-9" y="-1" width="${WW + 18}" height="20" fill="${LAYERS[i - 1][0]}"/>` : `<rect x="-9" y="-1" width="${WW + 18}" height="20" fill="#97643f"/>`) + path(poly([[-9, 22], [-9, edge[0][1]], ...edge, [WW + 9, edge[edge.length - 1][1]], [WW + 9, 22]]), col, 0, 0) + line(poly(edge, false), 2.4, i === 9 ? INK : '#1d1513'); const xs = []; for (let x = tall ? WW * .5 : 250; x < WW - 24; x += (tall ? 40 : 52) + rnd() * (tall ? 60 : 150)) if (tall || Math.abs(x - mid) > shaftW / 2 + 40) xs.push(x);
    art += xs.map(x => { const z = (tall ? .5 : .62) + rnd() * rnd() * (tall ? .5 : .85); return at(x, clamp(bar * (.3 + rnd() * .62), 24 * z + 12, bar - 8), z, `<g transform="rotate(${N(jit(i === 6 || i === 3 ? 20 : 65))})">${FOSSIL[i]()}</g>`); }).join('') + many(tall ? 7 : 26, () => { const x = rnd() * WW, y = 16 + rnd() * (bar - 24); return line(`M${N(x)} ${N(y)}l${N(6 + rnd() * 14)} ${N(jit(4))}`, 1.4, i === 9 ? '#b9b19c' : 'rgb(0 0 0 / .32)'); }).join('');
    head.append(svg('svg', { width: WW, height: bar }, art)); const lv = el('span', 'level', '序列' + no); Object.assign(lv.style, { left: (tall ? 56 : 60) + 'px', top: (tall ? 26 : 28) + 'px', fontSize: (tall ? 23 : 32) + 'px' }); head.append(lv);
    const gap = el('div', 'gap'), in_ = el('div', 'text', (i ? '' : `<p class="name">${ROCK.title.replace('：', ' ')}</p>${ROCK.html}`) + `<h3>${p.title}</h3>${p.html}`); gap.inert = true; in_.style.cssText = tall ? 'padding:6px 18px 34px 56px;font-size:17px;line-height:1.66' : `padding:6px 60px 46px;font-size:19px;line-height:1.72;column-count:2;column-gap:${shaftW + 96}px`; in_.querySelector('h3').style.fontSize = (tall ? 24 : 32) + 'px'; const name = in_.querySelector('.name'); if (name) { name.style.cssText = `font-size:${tall ? 34 : 58}px;color:#f0c9a4`; in_.querySelector('h3').style.marginTop = '1em'; }
    gap.append(in_); gap.onclick = ev => { ev.stopPropagation(); if (getSelection().isCollapsed) fill(i); }; e.append(head, gap); rock.append(e); const L = { e, head, gap, dug: false, grow: 0 }; layers.push(L); head.onclick = ev => { ev.stopPropagation(); if (open) return leave(); L.dug ? fill(i) : dig(i); };
  });
}
let layers = [], busy = false, bitY = 0, digging = 0;
const slide = (L, from, to, ms) => new Promise(done => { const t0 = performance.now(), go = n => { const t = calm ? 1 : Math.min(1, (n - t0) / ms), k = Math.floor(t * 40) / 40; L.gap.style.height = from + (to - from) * ease(t < 1 ? k : 1) + 'px'; size(); t < 1 ? requestAnimationFrame(go) : done(); }; requestAnimationFrame(go); });
async function dig(i) { // 只能一层一层往下：点得再深，也得先把上面的挖开
  if (busy) return; busy = true; for (let k = 0; k <= i; k++) { const L = layers[k]; if (L.dug) continue; digging = 1; const h = L.gap.firstChild.offsetHeight; L.dug = true; L.head.ariaExpanded = true; L.gap.inert = false; await slide(L, 0, h, k === i ? 1100 : 420); L.gap.style.height = 'auto'; } digging = 0; busy = false; size();
}
async function fill(i) { if (busy) return; busy = true; const y = layers[i].head.getBoundingClientRect().top; if (y < 0) scrollBy({ top: y - 60, behavior: calm ? 'auto' : 'smooth' }); for (let k = 9; k >= i; k--) { const L = layers[k]; if (!L.dug) continue; L.dug = false; L.head.ariaExpanded = false; L.gap.inert = true; await slide(L, L.gap.offsetHeight, 0, k === i ? 620 : 200); } busy = false; size(); }
function size() { const rock = $('rock'); worldH = rockTop + rock.offsetHeight; page.style.height = Math.ceil(worldH * S) + 'px'; world.style.height = worldH + 'px'; }

/* ---------- 镜头 ---------- */
let reading = null; // 手机上正在看的那间；电脑上看 open
// 卷着的时候，下面的轴停在两行字中间，也不让标题单独留在最后
function snug(paper, full) {
  const box = paper.getBoundingClientRect(), k = paper.offsetHeight / box.height, seen = paper.clientHeight - 8, walk = document.createTreeWalker(paper, NodeFilter.SHOW_TEXT), range = document.createRange(); let end = 0;
  for (let n; n = walk.nextNode();) { if (!n.data.trim() || n.parentElement.closest('h2, h3, h4')) continue; range.selectNodeContents(n); for (const q of range.getClientRects()) { const low = (q.bottom - box.top) * k; if (low <= seen && low > end) end = low; } }
  if (end > seen * .6) paper.style.height = full - (seen - end - 3) + 'px';
}
function unroll(r) { if (reading && reading !== r) { reading.paper.classList.remove('read'); reading.paper.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); } reading = r; r?.paper.classList.add('read'); }
let cam = null; const put = c => { cam = c; world.style.transform = `translate(${c[0]}px, ${c[1]}px) scale(${c[2]})`; };
function glide(to, ms = 900) { const from = cam, t0 = performance.now(); moving = true; world.style.willChange = 'transform'; return new Promise(done => { const go = n => { const t = calm ? 1 : Math.min(1, (n - t0) / ms), k = t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2, s = from[2] * (to[2] / from[2]) ** k, u = to[2] === from[2] ? k : (s - from[2]) / (to[2] - from[2]); put([from[0] + (to[0] - from[0]) * u, from[1] + (to[1] - from[1]) * u, s]); t < 1 ? requestAnimationFrame(go) : (moving = false, world.style.willChange = '', done()); }; requestAnimationFrame(go); }); }
async function enter(r) {
  if (moving || busy) return; unroll(r); if (tall) { scrollTo({ top: r.y * S - 14, behavior: calm ? 'auto' : 'smooth' }); return; } // 手机上房间已经占满屏幕，不用再推近
  open = r; held = scrollY; const s = Math.min(W / (r.w + 34), H / (r.h + 34)); history.replaceState(null, '', '#' + encodeURIComponent(r.name)); await glide([W / 2 - (r.x + r.w / 2) * s, scrollY + H / 2 - (r.y + r.h / 2) * s, s]);
}
async function leave() { if (tall) return unroll(null); if (!open || moving) return; unroll(null); history.replaceState(null, '', location.pathname + location.search); await glide([0, 0, S], 700); open = null; }
let held = 0; for (const k of ['wheel', 'touchmove']) addEventListener(k, e => { if (!open || e.target.closest?.('.long .read')) return; e.preventDefault(); if (k === 'wheel') open.paper.scrollTop += e.deltaY * (e.deltaMode ? 18 : 1); }, { passive: false }); addEventListener('scroll', () => { if (open && scrollY !== held) scrollTo(0, held); });
page.onclick = () => { if (open && getSelection().isCollapsed) leave(); }; addEventListener('keydown', e => { if (e.key === 'Escape') leave(); const step = { ArrowDown: .2, ArrowUp: -.2, PageDown: .9, PageUp: -.9 }[e.key]; if (open && step) { e.preventDefault(); open.paper.scrollBy({ top: step * open.paper.clientHeight, behavior: calm ? 'auto' : 'smooth' }); } });

/* ---------- 摆放 ---------- */
function build() {
  tall = innerWidth < 760; W = document.documentElement.clientWidth; H = innerHeight; WW = tall ? 400 : 1480; S = W / WW; world.replaceChildren(svg('svg', { id: 'ground' }), svg('svg', { id: 'shaft' })); world.style.width = WW + 'px'; rooms = []; layers = [];
  shaftW = tall ? 26 : 84; shaftX = tall ? 9 : (WW - shaftW) / 2; const land = tall ? 210 : 330;
  const w = tall ? 332 : 654, L = shaftX - 26 - w, R = tall ? 54 : shaftX + shaftW + 26; let left = land + (tall ? 84 : 96), right = land + 300;
  ORDER.forEach((name, i) => { const side = tall ? 1 : i % 2; const r = makeRoom(name, side ? R : L, side && !tall ? right : left, w); rooms.push(r); if (side && !tall) right += r.h + 90; else left += r.h + 90; });
  rockTop = Math.max(...rooms.map(r => r.y + r.h)) + (tall ? 90 : 130); worldH = rockTop + 860; makeRock(); size(); paintGround(land); paintShaft(land); $('shaft').style.zIndex = 2; $('ground').after($('shaft'));
  const h1 = el('h1', '', '收容物'); Object.assign(h1.style, { left: (tall ? 118 : 250) + 'px', top: (tall ? 34 : 62) + 'px', fontSize: (tall ? 62 : 128) + 'px' }); world.append(h1);
  const home = el('a'); home.id = 'home'; home.href = '../../index.html'; const k = tall ? .72 : 1; Object.assign(home.style, { left: (tall ? 262 : 1130) + 'px', top: land - 92 * k + 'px', transformOrigin: '50% 100%' }); home.append(svg('svg', { width: 132 * k, height: 92 * k, viewBox: '0 0 132 92' }, line('M66 92V8', 6) + path('M8 14H112L126 31L112 48H8Z', C.white, 2.4) + `<text x="60" y="37" font-family="SimHei, 'Heiti SC', sans-serif" font-size="17" text-anchor="middle" fill="${INK}" letter-spacing="1">所有设定集</text>`)); home.ariaLabel = '所有设定集'; world.append(home); world.land = land; put([0, 0, S]); bitY = rockTop; carY = land;
}

/* ---------- 一直在动的 ---------- */
let tapped = -1e9; addEventListener('click', () => { tapped = performance.now(); }, true); let carY = 0, last = performance.now(), acc = 0;
function tick(n) {
  requestAnimationFrame(tick); const dt = Math.min(.1, (n - last) / 1000); last = n; if (moving) return; acc += dt; if (acc < 1 / 24) return; const d = Math.min(acc, .1); acc = 0;
  for (const r of calm && n - tapped > 4000 ? [] : rooms) { const b = r.e.getBoundingClientRect(); if (b.bottom < 0 || b.top > H) continue; r.t += d; r.tick(r.t, d); }
  const firstWhole = layers.find(l => !l.dug), rockY = $('rock').offsetTop, tip = firstWhole ? rockY + firstWhole.e.offsetTop : worldH - 60; bitY += (tip - bitY) * Math.min(1, d * 7); const want = clamp((open ? open.y + open.h : (scrollY + H * .62) / S), world.land, bitY - 30); carY += (want - carY) * Math.min(1, d * 3); const top = world.land - 44, m = shaftX + shaftW / 2;
  $('car').setAttribute('transform', `translate(${shaftX} ${N(carY)})`); $('cable').innerHTML = line(`M${m - 5} ${top}V${N(carY - 64)}M${m + 5} ${top}V${N(carY - 64)}`, 1.6, '#a9a498'); const a = digging ? performance.now() / 45 : 0, b = tall ? .5 : 1; $('bore').innerHTML = (bitY > rockTop + 2 ? `<rect x="${shaftX}" y="${rockTop - 3}" width="${shaftW}" height="${N(bitY - rockTop - 22 * b)}" fill="#3b3934"/>` + line(`M${shaftX} ${rockTop}V${N(bitY - 24 * b)}M${shaftX + shaftW} ${rockTop}V${N(bitY - 24 * b)}`, 2.2) : ''); $('drill').innerHTML = at(m, bitY + (digging ? Math.sin(a) * 2 : 0), b, path('M-34 -34H34L26 -14L0 26L-26 -14Z', C.steel, 2.4) + many(3, i => { const v = ((i + (a % 1)) / 3); return line(`M${N(-30 + v * 26)} ${N(-30 + v * 42)}Q0 ${N(-20 + v * 42)} ${N(30 - v * 26)} ${N(-34 + v * 42)}`, 2); }).join(''));
}
{ const g = document.createElement('canvas'); g.width = g.height = 220; const c = g.getContext('2d'); for (let i = 0; i < 5200; i++) { c.fillStyle = i % 2 ? 'rgb(255 250 235 / .16)' : 'rgb(40 30 20 / .13)'; c.fillRect(rnd() * 220, rnd() * 220, 1 + rnd(), 1 + rnd()); } $('grain').style.background = `url(${g.toDataURL()})`; }
build(); requestAnimationFrame(tick);
let timer; addEventListener('resize', () => { clearTimeout(timer); timer = setTimeout(() => { if (document.documentElement.clientWidth === W && (tall || innerHeight === H)) return; const n = layers.filter(l => l.dug).length; open = reading = null; moving = busy = false; build(); if (n) dig(n - 1); }, 200); });
{ const r = rooms.find(r => r.name === decodeURIComponent(location.hash.slice(1))); if (r) { scrollTo(0, (r.y + r.h / 2) * S - H / 2); enter(r); } }
