// 首页的格子、每一话的分页、打穿纸面
const root = document.getElementById('root'), names = [...['铸甲', '群鸦', '等式', '调色盘', '价值交换', '信标', '细胞殖民地'].filter(n => STANDS[n]), ...Object.keys(STANDS).filter(n => !LOOK[n])];
let now = null, stopPlay = null; const phone = () => innerWidth <= 760;

/* ---------- 首页 ---------- */
// 手刻的“替身”：每一笔是一根两头粗细不同的楔子
const STROKES = ['8 15 46 12 9 7', '3 31 49 27 8 10', '27 3 25 31 8 9', '25 31 4 54 9 3', '28 31 47 51 6 11', '58 15 95 12 9 7', '53 31 99 27 8 10', '76 3 74 31 8 9', '74 31 53 54 9 3', '77 31 98 52 6 13', '27 60 26 100 9 8', '26 62 76 59 9 9', '75 58 77 101 9 11', '28 79 74 77 8 8', '27 98 76 96 9 9', '170 0 154 15 10 4', '139 14 139 69 9 9', '138 17 186 13 9 9', '184 12 184 101 10 11', '184 100 164 91 12 2', '140 33 183 31 8 8', '140 50 183 48 8 8', '118 71 196 65 9 7', '199 46 116 103 11 3'].map(s => s.split(' ').map(Number));
const brand = () => { const d = STROKES.map(([a, b, c, e, p, q]) => { const m = Math.hypot(c - a, e - b), nx = -(e - b) / m / 2, ny = (c - a) / m / 2; return poly([[a + nx * p, b + ny * p], [a - nx * p, b - ny * p], [c - nx * q, e - ny * q], [c + nx * q, e + ny * q]]); }).join(''); return `<g transform="skewY(-7)"><path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="9" transform="translate(4 5)"/><path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="7"/><path d="${d}" fill="#fff"/></g>`; };
// 每排几格、多高；多出来的按同样的节奏往下排，边框每次斜得不一样
function board() {
  const small = phone(), W = small ? 400 : 1480, rows = [], rest = names.slice(); seed = 12;
  if (small) { rows.push({ h: 210, cells: ['#'], share: [1] }); let i = 0; while (rest.length) { const n = i++ % 2 ? 2 : 1, c = rest.splice(0, n); rows.push({ h: n > 1 ? 330 : 350, cells: c, share: c.length > 1 ? (i % 4 ? [1, 1.12] : [1.12, 1]) : [1] }); } }
  else { rows.push({ h: 620, cells: ['#', ...rest.splice(0, 2)], share: [.74, 1.12, 1] }); let i = 0; while (rest.length) { const c = rest.splice(0, i++ % 2 ? 2 : 3); rows.push({ h: c.length > 2 ? 610 : 560, cells: c, share: c.length > 2 ? [.8, 1, .94] : c.length > 1 ? [1.2, 1] : [1] }); } }
  const gap = small ? 4 : 7, tilt = small ? 9 : 24; let y = 0, out = '', titles = '', top = [0, 0];
  const H = rows.reduce((a, r) => a + r.h, 0), layers = [];
  rows.forEach((r, ri) => {
    const last = ri === rows.length - 1, bottom = last ? [H, H] : (k => [y + r.h + k, y + r.h - k])((ri % 2 ? 1 : -1) * tilt * (.6 + rnd() * .5)), sum = r.share.reduce((a, b) => a + b, 0); let u = 0;
    const cuts = [0, ...r.share.map(v => u += v / sum * W)].map((x, i, a) => i && i < a.length - 1 ? (k => [x + k, x - k])((i % 2 ? 1 : -1) * tilt * (.7 + rnd() * .9)) : [x, x]), lerp = (p, x) => p[0] + (p[1] - p[0]) * x / W;
    r.cells.forEach((name, i) => { const l = cuts[i], q = cuts[i + 1], g0 = i ? gap : 0, g1 = i < r.cells.length - 1 ? gap : 0, x0 = l[0] + g0, x1 = q[0] - g1, x2 = q[1] - g1, x3 = l[1] + g0, t = ri ? gap : 0, b = last ? 0 : gap;
      layers.push({ name, ri, pts: [[x0, lerp(top, x0) + t], [x1, lerp(top, x1) + t], [x2, lerp(bottom, x2) - b], [x3, lerp(bottom, x3) - b]] }); });
    top = bottom; y += r.h; });
  for (const { name, pts, ri } of layers) {
    const x = Math.min(pts[0][0], pts[3][0]), w = Math.max(pts[1][0], pts[2][0]) - x, y0 = Math.min(pts[0][1], pts[1][1]), h = Math.max(pts[2][1], pts[3][1]) - y0, id = 'c' + ++uid, inner = pts.map(p => [p[0] - x, p[1] - y0]);
    if (name === '#') { const s = Math.min(w / 235, h / (small ? 172 : 150)); out += `<g transform="translate(${N(x)} ${N(y0)})"><clipPath id="${id}"><path d="${poly(inner)}"/></clipPath><g clip-path="url(#${id})">${flat(area(w, h), '#ff3f6c') + dots(area(w, h), 2, false, 'opacity=".22"') + rush(w * .5, h * (small ? .42 : .42), h * .34, w + h, 70, '#ffd400') + at(w * .5 - 100 * s, h * (small ? .42 : .42) - 50 * s, brand(), s)}</g>${line(poly(inner), small ? 4 : 7)}<a href="../../index.html"><g transform="translate(${small ? w - 130 : 34} ${N(h - (small ? 44 : 92))}) rotate(-3)">${shape(small ? 'M0 0H112V30H0Z' : 'M0 0H176V46H0Z', '#fff', { shade: '#fff', w: 4 })}<text x="${small ? 56 : 88}" y="${small ? 21 : 32}" text-anchor="middle" font-size="${small ? 16 : 24}" fill="${INK}">所有设定集</text></g></a></g>`; continue; }
    const p = scene(name, 0, w, h, { zoom: small ? 1 : 1.04, out: ri > (small ? 1 : 0) ? (small ? 18 : 46) : 0, cx: name.length > 2 ? .52 : .53 }), rise = ri ? (small ? 60 : 170) : 0, up = [[inner[0][0], inner[0][1] - rise], [inner[1][0], inner[1][1] - rise], inner[2], inner[3]], size = small ? Math.min(36, h * .76 / name.length) : Math.min(74, h * .62 / name.length), right = look(name).at[0] < -20 && !PICS[name];
    out += `<g class="cell-link" role="link" tabindex="0" data-name="${name}" aria-label="${name}" transform="translate(${N(x)} ${N(y0)})"><clipPath id="${id}"><path d="${poly(inner)}"/></clipPath><clipPath id="${id}u"><path d="${poly(up)}"/></clipPath><g clip-path="url(#${id})">${p.back}</g><path class="edge" d="${poly(inner)}" fill="none" stroke="${INK}" stroke-width="${small ? 4 : 7}" stroke-linejoin="round"/><g clip-path="url(#${id}u)">${p.fig}${p.who ? at(p.who.x, p.who.y, person(look(name).who), p.who.s) : ''}</g>${line(`M${N(inner[1][0])} ${N(inner[1][1])}L${N(inner[2][0])} ${N(inner[2][1])}L${N(inner[3][0])} ${N(inner[3][1])}L${N(inner[0][0])} ${N(inner[0][1])}`, small ? 4 : 7)}</g>`;
    titles += at(x, y0, PICS[name] ? titled(name, Math.max(inner[0][0], inner[3][0] * .6) + (small ? 6 : 16), small ? 16 : 34, small ? Math.min(34, w * .2) : name.length > 2 ? 70 : 64) : lettering(right ? Math.min(inner[1][0], inner[2][0]) - size * .72 - (small ? 4 : 14) : Math.max(inner[0][0], inner[3][0]) + size * .72 + (small ? 4 : 14), (small ? 16 : 36) + size * .06, name, size));
  }
  return `<svg viewBox="-4 -4 ${W + 8} ${N(H + 8)}">${DEFS}${out}${titles}</svg>`;
}
function home() {
  now = null; stopPlay?.(); stopPlay = null; document.documentElement.style.setProperty('--bg', '#fff'); document.title = '替身'; root.innerHTML = `<div id="home">${board()}</div>`;
  const box = root.firstChild; for (const e of box.querySelectorAll('.cell-link')) { const open = () => dive(box, e); e.addEventListener('click', open); e.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); open(); } }); }
}
// 点一格：镜头撞进去
async function dive(box, e) {
  const r = e.querySelector('.edge').getBoundingClientRect(), name = e.dataset.name; if (box.dataset.busy) return; box.dataset.busy = 1; homeY = scrollY;
  if (!calm) { const s = Math.max(innerWidth / r.width, innerHeight / r.height), o = box.getBoundingClientRect(), x = innerWidth / 2 - (r.x + r.width / 2 - o.x) * s - o.x, y = innerHeight / 2 - (r.y + r.height / 2 - o.y) * s - o.y; await box.animate([{ transform: 'none' }, { transform: `translate(${x}px, ${y}px) scale(${s})` }], { duration: 300, easing: 'cubic-bezier(.6,0,.9,.6)', fill: 'forwards' }).finished; }
  location.hash = '#' + encodeURIComponent(name);
}
let homeY = 0;

/* ---------- 一话 ---------- */
function rowsOf(name, form) {
  const { blocks } = STANDS[name].forms[form], out = []; let flip = 0;
  for (let i = 0; i < blocks.length; i++) { const b = blocks[i], art = artFor(name, form, b);
    if (art) { out.push({ cells: flip++ % 2 ? [{ art }, { b }] : [{ b }, { art }] }); continue; }
    const c = blocks[i + 1]; if (c && b.size < 330 && c.size < 330 && !artFor(name, form, c) && !c.group) { out.push({ cells: [{ b, pair: 1 }, { b: c, pair: 1 }] }); i++; continue; }
    out.push({ cells: [{ b, wide: b.size > 190 }] }); }
  return out;
}
const isDraft = f => f.blocks.every(b => !b.size);
function chapter(name, form) {
  const all = STANDS[name].forms, f = all[form], was = all[form - 1]; now = { name, form }; stopPlay?.(); stopPlay = null; document.documentElement.style.setProperty('--bg', bgOf(name, form)); document.title = `${name}　替身`;
  const page = document.createElement('article'); page.className = 'page' + (isDraft(f) ? ' draft' : ''); const rows = rowsOf(name, form), cell = c => c.art ? '<div class="cell art-cell"></div>' : `<section class="cell text${c.wide ? ' wide' : ''}${c.pair ? ' pair' : ''}">${c.b.group ? `<div class="group">${c.b.group}</div>` : ''}<h3><span>${c.b.title}</span></h3><div class="body">${c.b.html}</div></section>`;
  const kind = v => v.length > 1 ? ' class="words"' : '';
  page.innerHTML = `<header><a class="home-link" href="#">替身</a><nav>${all.map((q, i) => `<a href="#${encodeURIComponent(name)}/${i}"${i === form ? ' aria-current="page"' : ''}>${q.name}</a>`).join('')}</nav></header><div class="row"><div class="cell art-cell splash" style="height:${phone() ? 470 : PICS[name] ? 780 : 660}px"></div></div>
    <dl class="stats">${f.stats.map(s => { const old = was?.stats.find(q => q.key === s.key)?.value; return `<div><dt>${s.key}</dt><dd>${old && old !== s.value ? `<s${kind(old)}>${old}</s>` : ''}<b${kind(s.value)}>${s.value}</b><small>${s.note}</small></dd></div>`; }).join('')}</dl>
    ${rows.map(r => `<div class="row">${r.cells.map(cell).join('')}</div>`).join('')}<div class="row"><div class="cell art-cell last" style="height:${phone() ? 270 : 360}px"></div></div>`;
  root.replaceChildren(page); page.rows = rows; frame(page, name, form); stopPlay = PLAY[name]?.(page, form) ?? null; return page;
}
// 量好每段字占多大，再照着画斜边框
function frame(page, name, form) {
  const W = page.clientWidth, box = page.getBoundingClientRect(), small = phone(), all = STANDS[name].forms, art = [null, ...page.rows.flatMap(r => r.cells.map(c => c.art ?? null)), null]; seed = hash(name) + form; let out = '', n = 0; const spots = [], cells = [...page.querySelectorAll('.cell')], tilt = small ? 5 : 15;
  for (const row of page.querySelectorAll('.row')) { const list = [...row.children], order = list.slice().sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top || a.getBoundingClientRect().left - b.getBoundingClientRect().left), lean = (rnd() > .5 ? 1 : -1) * tilt * (.5 + rnd() * .5), slope = [jit(small ? 3 : 7), jit(small ? 3 : 7)];
    order.forEach((e, i) => { const b = e.getBoundingClientRect(), x = b.x - box.x, y = b.y - box.y, w = b.width, h = b.height, l = !small && i ? 6 : 0, r = !small && i < order.length - 1 ? 6 : 0, gl = l ? lean : 0, gr = r ? lean : 0, yt = u => slope[0] * (u / W - .5) * 2, yb = u => slope[1] * (u / W - .5) * 2;
      const pts = [[l + gl, yt(x)], [w - r + gr, yt(x + w)], [w - r - gr, h + yb(x + w)], [l - gl, h + yb(x)]], id = 'p' + ++uid, k = cells.indexOf(e); let inner = flat(poly(pts), '#fff'), over = '', cls = '';
      if (e.classList.contains('splash')) { const size = small ? Math.min(54, h * .72 / name.length) : Math.min(118, h * .78 / name.length), right = look(name).at[0] < -20 && !PICS[name], p = scene(name, form, w, h, { zoom: (small ? 1 : 1.02) + form * .05, cx: small ? .54 : .52 }); cls = 'splash-art';
        inner = `<g class="spot">${p.back}${p.fig}</g>`; over = PICS[name] ? titled(name, small ? 12 : 26, small ? 14 : 28, small ? (name.length > 2 ? 40 : 46) : name.length > 2 ? 112 : 116) : lettering(right ? w - size * .8 - 14 : size * .8 + 14, small ? 14 : 26, name, size); page.splash = { x, y, w, h, eye: [x + p.eye[0], y + p.eye[1]], s: p.s, pic: p.pic, who: p.who ? { x: x + p.who.x, y: y + p.who.y, s: p.who.s } : { x: x + w * .4, y: y + h, s: 1 } }; if (!PLAY[name] && p.who) inner += at(p.who.x, p.who.y, person(look(name).who), p.who.s); spots.push({ x, y, w, h, pts, splash: true }); }
      else if (e.classList.contains('last')) { const next = all[form + 1]; if (next) { inner = burst(name, form, next.name)(w, h); cls = 'burst hit'; } else { const other = names[(names.indexOf(name) + 1) % names.length], p = PICS[other] ? null : scene(other, 0, w, h, { zoom: 1.7, person: false, cx: .6 }); inner = p ? p.back + p.fig : zoomIn(...(SPOT[other]?.face ?? [512, 260]), w > 700 ? 900 : 560, 0)(w, h, other, 0); over = lettering(w * .09 + 14, 18, other, Math.min(70, h * .8 / other.length)); cls = 'onward hit'; e.dataset.to = other; } }
      else if (art[k]) { inner = `<g class="spot">${art[k](w, h, name, form)}</g>`; spots.push({ x, y, w, h, pts }); }
      out += `<g transform="translate(${N(x)} ${N(y)})" class="${cls}" ${cls.includes('hit') ? 'tabindex="0" role="button"' : ''}><clipPath id="${id}"><path d="${poly(pts)}"/></clipPath><g clip-path="url(#${id})">${inner}</g>${line(poly(pts), small ? 4 : 5.5) + over}</g>`; }); }
  page.querySelectorAll('.art, .fx').forEach(e => e.remove()); const H = page.clientHeight; page.append(svg('svg', { class: 'art', viewBox: `0 0 ${W} ${H}` }, DEFS + out + '<g class="actors"></g>'), svg('svg', { class: 'fx', viewBox: `0 0 ${W} ${H}` })); page.spots = spots;
  const press = (e, f) => { if (!e) return; e.addEventListener('click', f); e.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); f(); } }); };
  press(page.querySelector('.burst'), () => punch(page, name, form)); press(page.querySelector('.onward'), () => { location.hash = '#' + encodeURIComponent(names[(names.indexOf(name) + 1) % names.length]); });
}
// 打穿这一页：旧页钉在原处，破口从拳头那里撕开，下面就是新的一页
let punching = false;
async function punch(page, name, form) {
  if (punching) return; const to = `#${encodeURIComponent(name)}/${form + 1}`; if (calm) { location.hash = to; return; }
  punching = true; const hitBox = page.querySelector('.burst').getBoundingClientRect(), cx = clamp(hitBox.x + hitBox.width / 2, 40, innerWidth - 40), cy = clamp(hitBox.y + hitBox.height / 2, 60, innerHeight - 60), nap = ms => new Promise(r => setTimeout(r, ms));
  const f = page.querySelector('.fist'); f.style.transition = 'transform .13s steps(3)'; f.style.transform = 'scale(.72)'; await nap(150); f.style.transform = 'scale(2.6)'; await nap(120);
  stopPlay?.(); stopPlay = null; const old = document.createElement('div'); old.id = 'old'; old.style.setProperty('--was', bgOf(name, form)); const r = page.getBoundingClientRect(); page.style.left = r.x + 'px'; page.style.top = r.y + 'px'; page.style.width = r.width + 'px'; old.append(page); page.querySelectorAll('.breathe, .spin, .sway, .float, .pulse, .tilt').forEach(e => e.style.animation = 'none');
  const tear = svg('svg', { id: 'tear' }); document.body.append(old, tear); history.pushState(null, '', to); chapter(name, form + 1); scrollTo(0, 0);
  const far = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy)) * 1.35, shape0 = many(30, i => [i / 30 * TURN, .78 + (i % 2) * .3 + jit(.14)]), cracks = many(11, i => { const a = i / 11 * TURN + jit(.2); return many(4, k => [a + jit(.13), .4 + k * .5]); }), bits = many(16, () => ({ a: rnd() * TURN, v: .6 + rnd(), s: 12 + rnd() * 26, r: rnd() * 360 }));
  for (const q of [.13, .15, .3, .34, .62, 1]) { const pts = shape0.map(([a, k]) => [cx + Math.cos(a) * far * q * k, cy + Math.sin(a) * far * q * k]), hole = poly(pts); old.style.clipPath = `path(evenodd, "M0 0H${innerWidth}V${innerHeight}H0Z${hole}")`;
    tear.innerHTML = line(cracks.map(c => 'M' + c.map(([a, k]) => `${N(cx + Math.cos(a) * far * q * (.7 + k * .5))} ${N(cy + Math.sin(a) * far * q * (.7 + k * .5))}`).join('L')).join(''), 5) + line(hole, 26) + line(hole, 19, '#fff') + bits.map(b => at(cx + Math.cos(b.a) * far * q * b.v, cy + Math.sin(b.a) * far * q * b.v, flat('M-10 -6L8 -9L11 5L-4 10Z', '#fff') + line('M-10 -6L8 -9L11 5L-4 10Z', 2), b.s / 12, b.r + q * 300)).join(''); await nap(92); }
  old.remove(); tear.remove(); punching = false;
}

/* ---------- 去哪一页 ---------- */
function route() {
  const [n, f = 0] = location.hash.slice(1).split('/').map(decodeURIComponent), name = STANDS[n] ? n : null;
  if (!name) { home(); scrollTo(0, homeY); return; } const form = clamp(+f || 0, 0, STANDS[name].forms.length - 1); if (now?.name === name && now.form === form) return; chapter(name, form); scrollTo(0, 0);
}
function start() { addEventListener('hashchange', route); route(); let w = innerWidth, wait; addEventListener('resize', () => { if (innerWidth === w) return; w = innerWidth; clearTimeout(wait); wait = setTimeout(() => { const y = scrollY / document.documentElement.scrollHeight; now ? chapter(now.name, now.form) : home(); scrollTo(0, y * document.documentElement.scrollHeight); }, 160); }); addEventListener('pointerdown', () => document.body.classList.remove('keys')); addEventListener('keydown', e => { if (e.key === 'Tab') document.body.classList.add('keys'); if (e.key === 'Escape' && now) location.hash = ''; }); }
