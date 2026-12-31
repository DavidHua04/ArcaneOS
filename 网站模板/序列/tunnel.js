// 一个起点里面的所有路：一层层带洞的纸。nodes 是每一层，roads 里是每条路依次经过哪些层
const { name: START, seed: SEED, nodes, roads } = JSON.parse(document.getElementById('data').textContent);
const book = document.getElementById('book'), map = document.getElementById('map'), hint = document.getElementById('hint');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, LORD = roads.every(r => ['君主', '统帅'].includes(r.name));
const hashOf = str => { let h = 2166136261; for (const ch of str) h = Math.imul(h ^ ch.codePointAt(0), 16777619); return (h >>> 0) % 99991; };

/* ---------- 路的形状 ---------- */
roads.forEach((r, k) => r.path.forEach((id, i) => { const s = nodes[id]; s.i = i; (s.roads ??= []).push(k); s.kids ??= []; const next = r.path[i + 1]; if (next !== undefined && !s.kids.includes(nodes[next])) { s.kids.push(nodes[next]); nodes[next].up = s; } }));
for (const s of nodes) { s.last = Math.max(...s.roads.map(k => roads[k].path.length)) - 1; s.fork = s.kids.length > 1; }
const first = s => roads[s.roads[0]].name;
// 旁边那条路走到同一个序列时，从侧面的小洞口能看见它
const besides = s => s.n === undefined || !s.kids.length || s.gap ? [] : nodes.filter(o => o !== s && o.i === s.i && o.n === s.n && !o.gap && o.kids.length && !s.fork && !o.roads.some(k => s.roads.includes(k)));
const ordered = [], groups = [];
(function walk(s, parent) { // 每次分叉，后面的每一支各是一组
  const g = { el: document.createElement('div'), roads: s.roads, fork: s.up, parent, which: s.up?.kids.indexOf(s) }; g.el.className = 'group'; (parent?.el ?? book).append(g.el); groups.push(g);
  for (let q = s; ; q = q.kids[0]) { q.group = g; ordered.push(q); if (q.kids.length !== 1) { for (const kid of q.kids) walk(kid, g); break; } }
})(nodes[roads[0].path[0]]);

/* ---------- 版面 ---------- */
let L, W, H, M, VX, VY, R, tall;
function offset(s) { // 从分叉的洞口进去，越往里越回到正中
  let x = 0, y = 0;
  for (let q = s; q.up; q = q.up) if (q.up.fork) { const f = q.up, [a, b] = f.holes[f.kids.indexOf(q)], span = s.last - f.i - 1, t = span > 0 ? 1 - (s.i - f.i - 1) / span : 1; x += a * t; y += b * t; }
  return [x, y];
}
function measure() {
  W = document.documentElement.clientWidth; H = document.documentElement.clientHeight; L = layoutOf(W, H); ({ VX, VY, R, tall } = L); M = Math.max(W * .1, 60);
  for (const s of nodes) {
    const near = besides(s); s.holes = s.fork ? splitHoles(s.kids.length, R) : s.kids.length ? [[0, 0, R * (s.n < 7 && !near.length ? .8 : near.length ? .84 : 1)]] : [];
    const after = near[0]?.roads[0] > s.roads[0], a = tall ? .75 : .62, angles = near.length === 1 ? [after ? a : -a] : [-a, a, tall ? -2.4 : -2.55, 2.55], span = s.last - 4;
    let top = s; while (top.up && !top.up.fork) top = top.up; const t = Math.min(1, (s.i - top.i) / Math.max(1, span - top.i + 3));
    s.sides = near.slice(0, 4).map((o, k) => { const r = R * .24, d = R * .84 + r * (1.55 - 1.45 * t), x = Math.cos(angles[k]) * d, y = Math.sin(angles[k]) * d, down = angles[k] > 0, half = Math.max(58, o.roads.map(j => roads[j].name).join('、').length * 11.5 + 8), edge = W - VX - half - 6; return { o, x, y, r, down, lx: Math.max(-VX + half + 6, Math.min(edge, x + (tall ? 0 : r * .3))), ly: down ? y + r + 36 : y - r - 34, half }; });
    s.off = null;
  }
  for (const s of nodes) s.off = offset(s);
}
const spec = s => ({ n: s.n, seed: s.i ? hashOf(first(s) + s.n) : SEED + 5, start: START, road: first(s), holes: s.holes, sides: s.sides, gap: s.gap, end: s.kids.length ? null : s.gold ? 'gold' : 'dark', lord: LORD });

/* ---------- 组装 ---------- */
const place = (e, x, y) => { e.style.left = VX + x + 'px'; e.style.top = VY + y + 'px'; return e; };
const button = (cls, html, label, act) => { const b = el('button', cls, html); if (label) b.ariaLabel = label; b.onclick = act; return b; };
function build() {
  measure(); for (const s of ordered) s.div?.remove();
  for (const s of ordered) {
    const div = s.div = el('section', 'sheet'), end = !s.kids.length && !s.gold; div.style.cssText = `z-index:${20 - s.i};transform-origin:${VX}px ${VY}px;--ink:${end ? '#c9d6e2' : inkOf(s.n)}`;
    s.t = el('div', 'text', s.html); Object.assign(s.t.style, textStyle(L, 90)); s.extra = [];
    if (s.fork) s.kids.forEach((kid, k) => {
      const [x, y, r] = s.holes[k], names = kid.roads.map(q => roads[q].name).join('、'), act = () => enter(kid), b = place(button('hole', '', '走进' + names, act), x - r, y - r); b.style.width = b.style.height = r * 2 + 'px';
      const l = place(button('name', names, '', act), x, y < 0 ? y - r - (tall ? 34 : 44) : y + r + (tall ? 8 : 12)); if (s.kids.length > 2 || names.length > 5) l.style.fontSize = tall ? '1.15rem' : '1.35rem'; s.extra.push(b, l);
    });
    else if (s.kids.length) { const r = s.holes[0][2], b = place(button('hole', '', '往里走', () => go(at + 1)), -r, -r); b.style.width = b.style.height = r * 2 + 'px'; s.extra.push(b); }
    for (const q of s.sides) {
      const names = q.o.roads.map(k => roads[k].name).join('、'), act = () => cross(q.o), b = place(button('hole', '', '去' + names, act), q.x - q.r, q.y - q.r); b.style.width = b.style.height = q.r * 2 + 'px';
      const l = place(button('name side', `${names}<small>${q.o.title}</small>`, '', act), q.lx, q.down ? q.y + q.r + 8 : q.y - q.r - 58); s.extra.push(b, l);
    }
    div.append(...s.extra, s.t); s.group.el.append(div); s.cv = s.low = null; s.level = -1;
  }
  for (const s of ordered) paint(s, 0);
  paint(here(), 2); drawMap(); paintFrame(); work();
}

/* ---------- 先画粗的，再把眼前的几张画细 ---------- */
const DPR = () => Math.min(devicePixelRatio || 1, 1.5);
function paint(s, level) {
  let cv = paintSheet(L, spec(s), level === 2 ? DPR() : level ? .5 : .25, M, level ? 1 : 0);
  if (level < 2) { s.bare = cv; if (s.sides.length) { cv = document.createElement('canvas'); cv.width = s.bare.width; cv.height = s.bare.height; cv.style.cssText = s.bare.style.cssText; cv.getContext('2d').drawImage(s.bare, 0, 0); } s.low = cv; }
  const c = cv.getContext('2d'), k = cv.width / (W + 2 * M);
  if (s.sides.length) { c.save(); c.setTransform(k, 0, 0, k, (M + VX) * k, (M + VY) * k); for (const q of s.sides) { const src = q.o.bare, a = R * 1.35, z = src ? src.width / (W + 2 * M) : 1; c.save(); cut(c, [q.x, q.y, q.r]); c.fillStyle = q.o.roads.some(k => nodes[roads[k].path.at(-1)].gold) ? '#e2b04a' : '#061020'; c.fill(); c.clip(); if (src) c.drawImage(src, (M + VX - a) * z, (M + VY - a) * z, a * 2 * z, a * 2 * z, q.x - q.r, q.y - q.r, q.r * 2, q.r * 2); c.restore(); cut(c, [q.x, q.y, q.r], .5); c.lineWidth = 2.4; c.strokeStyle = s.n < 6 ? '#c9d8dc' : '#fbfcfa'; c.stroke(); } c.restore(); }
  show(s, cv, level);
}
function show(s, cv, level) { s.edge ??= (() => { const e = s.low.getContext('2d').getImageData(1, s.low.height >> 1, 1, 1).data; return `0 0 0 30vmax rgb(${e[0]} ${e[1]} ${e[2]})`; })(); cv.style.boxShadow = s.edge; s.cv?.remove(); s.div.prepend(cv); s.cv = cv; s.level = level; }
let job = 0;
function work() { if (!job) job = setTimeout(() => { job = 0; if (raf) return work(); const mine = s => s.roads.includes(road), far = s => Math.abs(s.i - at) + (mine(s) ? 0 : 3);
  let next = null; const want = (s, level, cost) => { if (!next || cost < next.cost) next = { s, level, cost }; };
  for (const s of ordered) { const d = Math.abs(s.i - at), close = mine(s) && d < 2; if (close && s.level < 2) want(s, 2, d + (s.level < 1 ? 0 : .5)); else if (!s.drawn) want(s, 1, far(s) + 1); else if (!close && s.level === 2 && d > 2) want(s, -1, 50); }
  if (!next) return; const { s, level } = next;
  if (level === -1) show(s, s.low, 1); else { if (level === 1) s.drawn = true; if (level === 2) for (const q of s.sides) if (!q.o.drawn) { q.o.drawn = true; paint(q.o, 1); } paint(s, level); }
  paintFrame(); work(); }, 30); }

/* ---------- 走动 ---------- */
let road = 0, at = 0, pos = 0, raf = 0, last = 0, push = 0, swap = null; const cam = { x: 0, y: 0 };
const nodeAt = i => nodes[roads[road].path[i]], here = () => nodeAt(at), end = () => roads[road].path.length - 1;
const bump = () => { push = .1; settle(); };
function enter(kid) { if (!kid.roads.includes(road)) road = kid.roads[0]; at = kid.i; settle(); }
function cross(o) { const old = here(), from = road; road = o.roads[0]; const now = nodes[roads[road].path[o.i]]; let a = old.group, b = now.group; while (a.parent && !a.parent.roads.includes(road)) a = a.parent; while (b.parent && !b.parent.roads.includes(from)) b = b.parent; at = o.i; swap = calm ? null : { from: a, to: b, t0: performance.now() }; settle(); }
function go(i) { if (i < 0) { if (at === 0 && pos < .05) location.href = document.getElementById('out').href; return; } if (i === at + 1 && here().fork) return bump(); if (i > end()) return; at = i; settle(); }
function settle() { const [x, y] = here().off; if (calm) { pos = at; cam.x = x; cam.y = y; } last = 0; if (!raf) raf = requestAnimationFrame(step); drawMap(); }
function step(now) {
  raf = 0; const dt = Math.min(.05, last ? (now - last) / 1000 : .016), [x, y] = here().off; last = now; const goal = at + push; push *= Math.exp(-dt * 6); if (push < .002) push = 0;
  pos += (goal - pos) * (1 - Math.exp(-dt * 4.2)); const q = 1 - Math.exp(-dt * 5); cam.x += (x - cam.x) * q; cam.y += (y - cam.y) * q; if (swap && now - swap.t0 > 450) swap = null;
  if (Math.abs(at - pos) < .002 && !push && Math.hypot(x - cam.x, y - cam.y) < .3 && !swap) { pos = at; cam.x = x; cam.y = y; work(); } else raf = requestAnimationFrame(step);
  paintFrame();
}
function paintFrame() {
  const scale = d => 1 / (1 + .5 * d), age = swap ? performance.now() - swap.t0 : 0;
  for (const g of groups) { // 走在上面的那一支垫在底下，其他几支只从自己的洞口里露出来
    let seen = 1; const f = g.fork, mine = g.roads.includes(road); g.el.style.zIndex = mine ? 1 : 2; g.el.style.clipPath = 'none';
    if (f && !mine) {
      seen = 1 - Math.min(1, Math.max(0, (pos - f.i - .03) / .27)); if (swap?.from === g) { seen = 1; g.el.style.zIndex = 0; }
      else { const k = scale(f.i - pos), [x, y, r] = f.holes[g.which]; g.el.style.clipPath = `circle(${Math.max(0, r * k * 1.04)}px at ${VX + (f.off[0] - cam.x + x) * k}px ${VY + (f.off[1] - cam.y + y) * k}px)`; }
    }
    if (swap?.to === g) { seen = Math.min(1, age / 450); g.el.style.zIndex = 3; }
    g.hidden = seen <= 0 || g.parent?.hidden; g.el.style.opacity = seen; g.el.style.visibility = g.hidden ? 'hidden' : 'visible';
  }
  for (const s of ordered) {
    const d = s.i - pos, k = scale(d), shown = d > -.98 && !s.group.hidden, live = Math.abs(d) < .3 && s === here(); s.div.style.visibility = shown ? 'visible' : 'hidden';
    // 字印在纸上：不单独变淡，只被前面的纸遮住；看不见时才卷回开头
    let old = false; if (swap) for (let g = s.group; g; g = g.parent) old ||= g === swap.from; const seen = shown ? Math.min(1, Math.max(0, (1 - d) * 5)) * (old ? Math.max(0, 1 - age / 140) : 1) : 0;
    s.t.style.opacity = seen; if (!seen && s.t.scrollTop) s.t.scrollTop = 0; if (!shown) { s.t.inert = true; continue; }
    s.div.style.transform = `translate(${(s.off[0] - cam.x) * k}px, ${(s.off[1] - cam.y) * k}px) scale(${k})`; s.div.style.opacity = d < -.25 ? Math.max(0, 1 - (-d - .25) / .6) : 1;
    for (const e of [s.t, ...s.extra]) { e.style.pointerEvents = live ? 'auto' : 'none'; e.inert = !live; if (e.classList.contains('name')) e.style.opacity = Math.max(0, 1 - Math.abs(d) * 2.6); }
  }
  const n = nodeAt(Math.min(end(), Math.max(0, Math.round(pos - .05)))).n; map.classList.toggle('dark', n < 6);
}

/* ---------- 左下角的小图 ---------- */
function drawMap() {
  const w = map.clientWidth, h = map.clientHeight, long = Math.max(...roads.map(r => r.path.length)) - 1, gold = roads.every(r => nodes[r.path.at(-1)].gold), lane = k => roads.length < 2 ? 0 : (k / (roads.length - 1) - .5) * h * .8;
  const x = s => s.i / long * w, y = s => { if (s.gold && gold && s.i === long) return h / 2; const v = s.roads.reduce((a, k) => a + lane(k), 0) / s.roads.length; return h / 2 + v * (gold ? Math.min(1, Math.sin(Math.PI * (long - s.i) / long) * 1.25 + .12) : 1); };
  map.querySelectorAll('svg, button').forEach(e => e.remove());
  map.insertAdjacentHTML('afterbegin', `<svg aria-hidden="true">${roads.map(r => `<path d="M${r.path.map(id => x(nodes[id]) + ' ' + y(nodes[id])).join('L')}"/>`).join('')}</svg>`);
  const seen = new Set(); const mine = s => s.roads.includes(road); // 几条路的终点叠在一起时，点到的是正在走的这条
  for (const s of [...nodes.filter(mine), ...nodes.filter(s => !mine(s))]) { const p = x(s) + ',' + y(s); if (seen.has(p)) continue; seen.add(p); const b = button(s.gold ? 'heart' : s.gap ? 'blank' : '', '', (s.roads.length < roads.length ? first(s) + ' ' : '') + s.where, () => { if (!s.roads.includes(road)) { if (s.i === at) return cross(s); road = s.roads[0]; } at = s.i; settle(); }); b.style.left = x(s) + 'px'; b.style.top = y(s) + 'px'; if (s === here()) b.setAttribute('aria-current', 'step'); map.append(b); }
  hint.textContent = here().fork ? '路在这里分开，选一个洞口' : at === 0 ? '滚动，或者点洞口，往里走' : '';
}

let sum = 0, lock = 0, inText = 0, idle = 0;
addEventListener('wheel', e => {
  e.preventDefault(); const t = e.target.closest?.('.text');
  if (t && t.scrollHeight > t.clientHeight + 2) { const b = t.scrollTop; t.scrollTop += e.deltaY; if (t.scrollTop !== b) { inText = performance.now(); return; } if (performance.now() - inText < 260) { inText = performance.now(); return; } }
  const now = performance.now(); if (now - idle > 220) sum = 0; idle = now; if (now < lock) return;
  sum += e.deltaY; if (Math.abs(sum) > 50) { go(at + Math.sign(sum)); sum = 0; lock = now + 420; }
}, { passive: false });
addEventListener('keydown', e => { if (e.key === 'Escape') { location.href = document.getElementById('out').href; return; } const d = { ArrowDown: 1, ArrowRight: 1, PageDown: 1, ArrowUp: -1, ArrowLeft: -1, PageUp: -1 }[e.key]; if (!d) return; e.preventDefault(); go(at + d); });
let ty = null, tt = null, ts = 0; addEventListener('touchstart', e => { ty = e.touches[0].clientY; tt = e.target.closest?.('.text'); ts = tt?.scrollTop; }, { passive: true });
addEventListener('touchend', e => { const d = ty - e.changedTouches[0].clientY; if (Math.abs(d) > 45 && !(tt && Math.abs(tt.scrollTop - ts) > 2)) go(at + Math.sign(d)); });
function open() { // 地址里写了哪条路，就从它自己的第一层开始
  const k = roads.findIndex(r => r.name === decodeURIComponent(location.hash.slice(1))); if (k < 0) return; road = k; at = Math.max(0, roads[k].path.findIndex(id => nodes[id].roads.length === 1)); if (roads.length === 1) at = 0;
}
addEventListener('hashchange', () => { open(); settle(); });
let rs; new ResizeObserver(() => { clearTimeout(rs); rs = setTimeout(() => { if (document.documentElement.clientWidth === W && document.documentElement.clientHeight === H) return; for (const s of nodes) s.drawn = false; build(); [cam.x, cam.y] = here().off; paintFrame(); }, 200); }).observe(document.documentElement);
open(); build(); pos = at; [cam.x, cam.y] = here().off; paintFrame();
