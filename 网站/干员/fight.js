// 敌人、普通攻击、特效层
const foes = [], bits = [], marks = [], ghosts = [];
let now = 0;
const sleepers = [];
const mark = (life, draw) => { const m = { t: 0, life, draw }; marks.push(m); return m; };
const footing = (x, z) => map.top(Math.round(x), Math.round(z));
function onRoute(s) { const R = map.route, i = clamp(Math.floor(s), 0, R.length - 2), k = clamp(s - i, 0, 1), a = R[i], b = R[i + 1]; return [mix(a[0], b[0], k), mix(a[1], b[1], k)]; }
function foe(o) { const e = { x: 0, z: 0, y: 0, lift: 0, size: 1, hp: 9000, max: 9000, flash: 0, lean: 0, spin: 0, born: 0, seed: Math.random() * 9, speed: .62, ...o }; e.max = e.hp; foes.push(e); return e; }
function bodyOf(e, out) {
  const k = e.size * smooth(0, .35, e.born), f = e.flash, y = e.y + e.lift, d = [.085 + f, .092 + f, .105 + f], sway = Math.sin(now * 7 + e.seed) * .05 * (e.still ? 0 : 1), lx = (e.lean + sway) * k, r = e.spin;
  if (e.cut) return;
  if (!e.lift) out.push({ x: e.x, y: e.y + .004, z: e.z, sx: .44 * k, sy: .025, sz: .44 * k, kind: 7, rgb: e.turned ? [.85, .88, .9] : [.82, .13, .17], rot: .785 });
  out.push({ x: e.x, y, z: e.z, sx: .34 * k, sy: .5 * k, sz: .3 * k, kind: 6, seed: 0, rgb: d, taper: .5, lx, rot: r }, { x: e.x + lx * .72, y: y + .33 * k, z: e.z, sx: .4 * k, sy: .1 * k, sz: .26 * k, kind: 6, seed: 0, rgb: d, taper: .35, rot: r }, { x: e.x + lx, y: y + .44 * k, z: e.z, sx: .25 * k, sy: .3 * k, sz: .25 * k, kind: 6, seed: e.turned ? 0 : 1, rgb: d, taper: .72, rot: r });
}
function shatter(x, y, z, n = 9, rgb = [.1, .11, .13], force = 1) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, v = (.6 + Math.random() * 1.6) * force; bits.push({ x, y: y + Math.random() * .5, z, vx: Math.cos(a) * v, vy: 1.2 + Math.random() * 2.4 * force, vz: Math.sin(a) * v, r: Math.random() * 3, s: .05 + Math.random() * .1, t: 0, life: .7 + Math.random() * .5, rgb }); } }
function kill(e) { const i = foes.indexOf(e); if (i < 0) return; foes.splice(i, 1); e.dead = true; shatter(e.x, e.y, e.z, 9); }
function hurt(e, n, o = {}) { if (e.dead) return; e.hp -= n; e.flash = .55; if (o.show) number(e, n, o.color); if (e.hp <= 0 && !o.keep) kill(e); }

/* —— 画在上层的东西，坐标都从场景投影过来 —— */
const at3 = e => [e.x, e.y + e.lift + .45 * e.size, e.z];
// 场上的字各占各的位置：先找空位，实在没有就顶掉最旧的一个
const said = [];
const SEATS = [[0, 0], [.95, .1], [-.95, .1], [0, -1.05], [.95, -.95], [-.95, -.95], [0, -2.1], [.95, -2], [-.95, -2]];
const hits = (a, b) => Math.abs(a.x - b.x) < (a.w + b.w) / 2 && Math.abs(a.y - b.y) < (a.h + b.h) / 2;
const seat = (x, y, w, h, m) => { const b = { x, y, w, h, m }; said.push(b); return b; };
function say(at, text, color, size, life, up) {
  let b, dx = 0, dy = 0;
  const m = mark(life, (g, k) => {
    const [x, y, s] = project(...at), u = Math.min(1, k * 7), px = Math.max(17, s * size), Y = y - s * (up + .37 * k); g.font = font(/^[\x00-\x7f]+$/.test(text) ? NUM : HEAVY, px);
    if (!b) {
      const w = g.measureText(text).width + 6, h = px * .95; for (let i = said.length; i--;) if (said[i].m.gone || !marks.includes(said[i].m)) said.splice(i, 1);
      const put = SEATS.map(([i, j]) => ({ x: x + i * w, y: Y + j * h, w, h })), free = put.find(q => !said.some(o => hits(q, o))) ?? put[0];
      for (const o of said) if (hits(free, o) && o.m.text) { o.m.gone = true; o.m.t = o.m.life; }
      dx = free.x - x; dy = free.y - Y; b = seat(free.x, free.y, w, h, m);
    }
    b.x = x + dx; b.y = Y + dy; g.font = font(/^[\x00-\x7f]+$/.test(text) ? NUM : HEAVY, px * (1.45 - .45 * u)); g.globalAlpha = 1 - smooth(.7, 1, k); g.textAlign = 'center'; g.lineWidth = 5; g.lineJoin = 'round'; g.strokeStyle = 'rgba(14,16,18,.88)'; g.strokeText(text, b.x, b.y); g.fillStyle = color; g.fillText(text, b.x, b.y);
  }); m.text = true; return m;
}
function number(e, n, color = '#fff') { say(at3(e), String(Math.round(n)), color, .27, .95, .35); }
const poly = (g, p, c) => { g.fillStyle = c; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.fill(); };
function spark(p, c = '#fff', big = 1) { const a0 = Math.random() * 3; mark(.22, (g, k) => { const [x, y, s] = project(...p), R = s * .42 * big * (.5 + k); for (let i = 0; i < 4; i++) { const a = a0 + i * 1.57, w = .16 * (1 - k); poly(g, [[x + Math.cos(a) * R, y + Math.sin(a) * R], [x + Math.cos(a + 1.57) * R * w, y + Math.sin(a + 1.57) * R * w], [x + Math.cos(a - 1.57) * R * w, y + Math.sin(a - 1.57) * R * w]], c); } }); }
function slash(p, dir, c = '#fff', big = 1) { const t = Math.random() < .5 ? 1 : -1; mark(.24, (g, k) => { const [x, y, s] = project(...p), R = s * .62 * big, a = Math.atan2(dir[1], dir[0]) * .6 + t * .5, q = smooth(0, .6, k); g.save(); g.translate(x, y); g.rotate(a); g.scale(1, .55 * t); g.globalAlpha = 1 - smooth(.55, 1, k); g.fillStyle = c; g.beginPath(); const A = -1.7, B = -1.7 + 3.2 * q; g.arc(0, 0, R, A, B); g.arc(R * -.16, 0, R * .86, B, A, true); g.fill(); g.restore(); }); }
function tracer(a, b, c = '#fff', w = 2.5) { mark(.16, (g, k) => { const p = project(...a), q = project(...b), u = smooth(0, .5, k), v = smooth(.25, 1, k); g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(mix(p[0], q[0], v), mix(p[1], q[1], v)); g.lineTo(mix(p[0], q[0], u), mix(p[1], q[1], u)); g.stroke(); }); }
function bolt(a, e, hit) { const m = mark(.34, (g, k) => { const b = at3(e), u = k * k * .4 + k * .6, P = [0, 1, 2].map(i => mix(a[i], b[i], u) + (i === 1 ? Math.sin(k * 3.14) * .35 : 0)), [x, y, s] = project(...P), r = s * .1; poly(g, [[x, y - r * 1.5], [x + r, y], [x, y + r * 1.5], [x - r, y]], '#fff'); }); m.end = () => { spark(at3(e), '#fff', .8); hit(); }; }
function shell(a, b, hit) { const m = mark(1, (g, k) => { const P = [mix(a[0], b[0], k), mix(a[1], b[1], k) + Math.sin(k * 3.14) * 3, mix(a[2], b[2], k)], [x, y, s] = project(...P); poly(g, [[x, y - s * .12], [x + s * .07, y], [x, y + s * .12], [x - s * .07, y]], '#14171a'); }); m.end = hit; }
// 贴在地上的方圈，往外推开
function ring(x, y, z, R, c = '#fff', life = .5) { mark(life, (g, k) => { const q = 1 - (1 - k) ** 3, r = R * q, w = R * .16 * (1 - k); g.globalAlpha = 1 - k * k; const sq = r => [[-r, 0], [0, -r], [r, 0], [0, r]].map(([a, b]) => project(x + a, y + .03, z + b)); g.fillStyle = c; g.beginPath(); sq(r).forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); sq(Math.max(0, r - w)).reverse().forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill(); }); }
function bars(g) {
  for (const e of foes) { if (e.hp >= e.max && !e.line && !e.el || e.cut || e.noBar) continue; const [x, y, s] = project(e.x, e.y + e.lift + .92 * e.size, e.z), w = s * .58 * Math.min(e.size, 1.3), h = Math.max(3, s * .045); g.fillStyle = 'rgba(14,16,18,.8)'; g.fillRect(x - w / 2 - 1, y - 1, w + 2, h + 2); g.fillStyle = '#e0303a'; g.fillRect(x - w / 2, y, w * clamp(e.hp / e.max, 0, 1), h); if (e.el) { g.fillStyle = 'rgba(14,16,18,.8)'; g.fillRect(x - w / 2 - 1, y + h + 1, w + 2, h + 1); g.fillStyle = e.el.c; g.fillRect(x - w / 2, y + h + 2, w * e.el.v, h - 1); } if (e.line) { g.fillStyle = '#fff'; g.fillRect(x - w / 2 + w * e.line - 1, y - h, 2, h * 3); } }
  for (const k of ghosts) if (k.hp != null && k.alpha > .5) { const [x, y, s] = project(k.x, k.y + k.lift + 1.55 * k.scale, k.z), w = s * .62, h = Math.max(4, s * .055); g.fillStyle = 'rgba(14,16,18,.85)'; g.fillRect(x - w / 2 - 1, y - 1, w + 2, h + 2); g.fillStyle = k.hp < .3 ? '#ff8a2a' : '#f4f6f7'; g.fillRect(x - w / 2, y, w * clamp(k.hp, 0, 1), h); }
}

/* —— 平时的战场：看得见的地方总有敌人在走 —— */
const calm = { on: true, next: 0 };
function spread(zTop, zBot) {
  const R = map.route, ok = []; for (let i = 2; i < R.length - 3; i++) if (R[i][1] > zTop && R[i][1] < zBot && !map.posts.some(p => !p.high && Math.abs(p.index - i) < 2)) ok.push(i);
  return ok;
}
function newcomer(zTop, zBot) { const ok = spread(zTop, zBot); if (!ok.length) return; const s = ok[Math.random() * ok.length | 0], [x, z] = onRoute(s); if (foes.some(e => Math.hypot(e.x - x, e.z - z) < .8)) return; const big = Math.random() < .14; foe({ s, x, z, y: footing(x, z), hp: big ? 26000 : 5000 + Math.random() * 6000, size: big ? 1.45 : .92 + Math.random() * .2, speed: big ? .35 : .5 + Math.random() * .25 }); ring(x, footing(x, z), z, .7, '#d8242f', .5); }
function inReach(p, e) { if (p.all) return Math.abs(e.z - p.r) < 9; const c = Math.round(e.x), r = Math.round(e.z); return p.cells.some(q => q[0] === c && q[1] === r); }
function strike(p, e, o = {}) {
  const S = p.op.stats, atk = +S.攻击力 * (o.mult ?? 1), job = jobOf(p.op), arts = /法术/.test(S.职业) || o.arts, dmg = o.exact ?? Math.max(atk * .05, arts ? atk * .8 : atk - 300), from = [p.card.x, p.card.y + .95, p.card.z], hit = () => hurt(e, dmg, o), d = [e.x - p.c, e.z - p.r];
  if (p.op.name === '地鸣') { const b = [e.x, e.y, e.z]; shell(from, b, () => { ring(...b, 2, '#fff', .55); shatter(...b, 12, [.4, .4, .4], 1.2); spark([b[0], b[1] + .3, b[2]], '#ff8a2a', 2); foes.filter(x => Math.hypot(x.x - b[0], x.z - b[2]) < 2).forEach(x => hurt(x, 900)); }); }
  else if (job === '狙击') { tracer(from, at3(e), '#fff', 3); spark(at3(e), '#fff', 1.1); hit(); }
  else if (p.high || arts) bolt(from, e, hit);
  else { p.card.push = 1; p.card.pd = V3.unit([d[0], 0, d[1]]); slash(at3(e), d, '#fff', o.big ?? 1); hit(); }
}
function fight(dt) {
  now += dt;
  for (let i = sleepers.length; i--;) { const s = sleepers[i]; if (s.dead()) { sleepers.splice(i, 1); s.no(); } else if ((s.t += dt) >= s.d) { sleepers.splice(i, 1); s.step?.(1); s.ok(); } else s.step?.(s.t / s.d); }
  for (let i = marks.length; i--;) { const m = marks[i]; m.t += dt; if (m.t >= m.life) { marks.splice(i, 1); m.end?.(); } }
  for (let i = bits.length; i--;) { const b = bits[i]; if ((b.t += dt) > b.life) { bits.splice(i, 1); continue; } b.vy -= 9 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; const f = footing(b.x, b.z) ?? 0; if (b.y < f) { b.y = f; b.vy *= -.3; b.vx *= .6; b.vz *= .6; } }
  for (const e of foes) { e.born += dt; e.flash = Math.max(0, e.flash - dt * 4); }
  for (const p of map.posts) if (p.card.push) p.card.push = Math.max(0, p.card.push - dt * 5);
  if (!calm.on) return;
  const [, a] = groundAt(view.w / 2, 0), [, b] = groundAt(view.w / 2, view.h), near = foes.filter(e => e.z > a - 1 && e.z < b + 1);
  if ((calm.next -= dt) < 0 && near.length < map.W) { newcomer(a, b); calm.next = near.length < 5 ? .12 : .9; }
  for (const p of map.posts) p.held = [];
  for (const e of [...foes].sort((x, y) => y.s - x.s)) {
    if (e.z < a - 4 || e.z > b + 5) { foes.splice(foes.indexOf(e), 1); continue; }
    const g = map.posts.find(p => !p.high && p.index - e.s < .95 && p.index - e.s > 0), cap = g ? (g.op.stats.阻挡数 === '无限' ? 99 : +g.op.stats.阻挡数) : 0;
    const w = e.size > 1.3 ? 2 : 1; e.still = false;
    if (g && g.held.reduce((s, x) => s + (x.size > 1.3 ? 2 : 1), 0) + w <= Math.max(cap, cap ? w : 0)) { g.held.push(e); e.still = true; const n = g.held.length - 1; e.off = mix(e.off ?? 0, ((n + 1 >> 1) * (n % 2 ? 1 : -1)) * .2, .1); }
    else { e.s += e.speed * dt; e.off = mix(e.off ?? 0, 0, .05); }
    if (e.s >= map.route.length - 1.2) { foes.splice(foes.indexOf(e), 1); continue; }
    const [x, z] = onRoute(e.s), [x2, z2] = onRoute(e.s + .1); e.x = x + (z2 !== z ? 1 : 0) * e.off; e.z = z + (x2 !== x ? 1 : 0) * e.off; e.y = footing(e.x, e.z);
  }
  for (const p of map.posts) { if (p.r < a - 1 || p.r > b + 2 || p.card.lift > .1) continue; if ((p.cd -= dt) > 0) continue; const t = foes.filter(e => e.born > .4 && inReach(p, e)).sort((x, y) => p.all ? y.hp - x.hp : y.s - x.s)[0]; if (!t) { p.cd = .15; continue; } p.cd = parseFloat(p.op.stats.攻击间隔); strike(p, t); }
}
