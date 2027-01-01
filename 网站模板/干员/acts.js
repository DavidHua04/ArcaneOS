// 演技能用的工具。D 是一场戏：在干员自己站的那块地上，f 是往前几格，s 是往右几格
let playing = 0, shake = 0, pace = 1; const ghostBodies = [], props = [];
const STOP = Symbol('换戏了');
const wait = (d, step) => { const id = playing; return new Promise((ok, no) => sleepers.push({ t: 0, d, step, ok, no: () => no(STOP), dead: () => id !== playing })); };
const CYAN = '#9fdcff', HEAL = '#a4f0b8', RED = '#e0303a', GOLD = '#ffb03a', VIOLET = '#b79cff';
const rep = async (n, gap, step) => { for (let i = 0; i < n; i++) { await step(i); await wait(gap); } };
const ease = k => 1 - (1 - k) ** 3, bump = k => Math.sin(Math.min(1, k) * Math.PI);

/* —— 场上的物件，全部用方块搭 —— */
const PROPS = {
  floor(p, out) { for (const [x, z] of p.cells) out.push({ x, y: footing(x, z) + .012, z, sx: .94 * p.k, sy: .012, sz: .94 * p.k, kind: 9, rgb: p.c }); },
  eye(p, out, b) { b(0, .02, 0, .62, .03, .62, 7, p.c ?? [.95, .97, 1], { rot: .785 }); b(0, .05, 0, .3, .03, .3, 6, [.1, .11, .13], { rot: .785 }); b(0, .3 + Math.sin(now * 3 + p.x) * .05, 0, .13, .2, .13, 7, [1, 1, 1], { rot: now * 2, taper: .6 }); },
  wax(p, out, b) { b(0, 0, 0, .2, .52, .2, 7, p.c ?? [.8, .82, .84], { taper: .15 }); b(0, .54, 0, .11, .22, .11, 7, p.lit ? [1.2, .75, .3] : [.4, .4, .42], { taper: .9, rot: now * 3 }); },
  doll(p, out, b) { const c = [.78, .62, .34]; b(0, .28, 0, .2, .42, .16, 0, c, { taper: .2 }); b(0, .5, 0, .66, .1, .1, 0, c); b(0, .7, 0, .2, .2, .2, 0, c, { taper: .3 }); b(-.09, 0, 0, .08, .3, .08, 0, c); b(.09, 0, 0, .08, .3, .08, 0, c); b(0, .66, 0, .23, .04, .23, 7, [.7, .12, .15]); },
  ghost(p, out, b) { const w = Math.sin(now * 4 + p.x * 3) * .05, c = p.c ?? [.78, .84, .92]; b(0, .16 + w, 0, .3, .5, .24, 7, c, { taper: .35, lx: w }); b(0, .56 + w, 0, .24, .26, .22, 6, [.12, .13, .16], { taper: .6, seed: 1 }); b(0, .04 + w, 0, .16, .16, .14, 7, c, { taper: -.5 }); },
  crate(p, out, b) { b(0, 0, 0, .5, .44, .5, 5, [.86, .5, .15]); b(0, .44, 0, .54, .06, .54, 0, [.9, .9, .9]); if (p.lift > .05) { b(0, 1.3, 0, 1, .16, 1, 7, [.94, .95, .96], { taper: .5 }); for (const [u, v] of [[-.3, -.3], [.3, .3], [-.3, .3], [.3, -.3]]) b(u, .5, v, .02, .8, .02, 6, [.2, .2, .2], { seed: 0 }); } },
  shroom(p, out, b) { b(0, 0, 0, .14, .24, .14, 0, [.86, .82, .7]); b(0, .22, 0, .52, .22, .52, 7, [.76, .16, .2], { taper: .6 }); b(.08, .34, .1, .1, .05, .1, 7, [1, 1, .9]); b(-.1, .3, .16, .08, .05, .08, 7, [1, 1, .9]); },
  lamp(p, out, b) { b(0, 0, 0, .34, .1, .34, 6, [.12, .13, .15], { seed: 0 }); b(0, .1, 0, .09, .5, .09, 6, [.15, .16, .18], { seed: 0 }); b(0, .56, 0, .34, .24, .34, 6, [.12, .13, .15], { seed: 0 }); b(p.f[0] * .18, .59, p.f[1] * .18, .2, .17, .2, 7, [1.25, 1.12, .8]); },
  head(p, out, b) { b(0, 0, 0, .36, .5, .32, 6, [.09, .1, .11], { seed: 0, taper: .3 }); b(0, .46, 0, .46, .34, .4, 6, [.12, .13, .15], { seed: 0, taper: .15 }); b(p.f[0] * .2, .53, p.f[1] * .2, .24, .2, .24, 7, [1.25, 1.12, .8]); },
  turtle(p, out, b) { b(0, .1, 0, .62, .3, .52, 0, [.35, .5, .42], { taper: .55 }); b(0, .1, 0, .68, .08, .58, 0, [.7, .66, .5]); b(p.f[0] * .4, .12, p.f[1] * .4, .16, .14, .16, 0, [.62, .66, .48]); for (const [u, v] of [[-.24, -.2], [.24, .2], [-.24, .2], [.24, -.2]]) b(u, 0, v, .12, .12, .12, 0, [.6, .64, .46]); },
  vine(p, out, b) { const w = Math.sin(now * 3 + p.z) * .06; for (const [u, v, h, l] of [[-.2, .1, .8, .3], [.16, -.12, 1.05, -.2], [.05, .22, .7, -.4], [-.08, -.2, .9, .35]]) { b(u, 0, v, .15, h, .15, 0, [.24, .4, .22], { taper: .85, lx: l + w, lz: w }); b(u + l * .5, h * .5, v, .16, .05, .06, 0, [.5, .62, .3], { rot: h * 5 }); } },
  sprout(p, out, b) { for (const [u, v, r] of [[.35, 0, 0], [-.35, .1, 1], [.1, .36, 2], [0, -.34, 1.5]]) b(u, 0, v, .44, .09, .1, 0, [.36, .28, .18], { rot: r, taper: .4 }); },
  fence(p, out, b) { const side = p.f[0] ? 1 : 0; for (const o of [-.32, 0, .32]) b(side ? 0 : o, 0, side ? o : 0, .16, .62, .16, 0, [.46, .33, .2], { taper: .3 }); b(0, .2, 0, side ? .08 : .92, .08, side ? .92 : .08, 0, [.36, .26, .16]); b(0, .4, 0, side ? .08 : .92, .08, side ? .92 : .08, 0, [.36, .26, .16]); },
  gun(p, out, b) { const [x, z] = p.f, r = p.recoil ?? 0; b(0, 0, 0, .6, .2, .6, 6, [.16, .17, .19], { seed: 0, taper: .15 }); b(0, .18, 0, .34, .24, .34, 6, [.24, .26, .28], { seed: 0 }); b(x * (.3 - r * .15), .3, z * (.3 - r * .15), x ? .6 : .15, .15, x ? .15 : .6, 6, [.1, .11, .12], { seed: 0 }); for (let i = 0; i < (p.n ?? 0); i++) b(0, .44 + i * .08, 0, .26 - i * .03, .04, .26 - i * .03, 7, [.1, .62, .9]); },
  mech(p, out, b) { const n = p.n ?? 1, r = Math.sin(now * 5 + p.x) * .02; b(-.14, 0, 0, .13, .26, .16, 6, [.2, .22, .24], { seed: 0 }); b(.14, 0, 0, .13, .26, .16, 6, [.2, .22, .24], { seed: 0 }); b(0, .24 + r, 0, .5, .34, .34, 6, [.5, .54, .57], { seed: 0, taper: -.15 }); b(0, .58 + r, 0, .24, .18, .24, 6, [.3, .32, .35], { seed: 0 }); b(0, .63 + r, .1, .2, .06, .1, 7, [.1, .75, 1.1]); for (const o of [-.36, .36]) b(o, .22 + r, .04, .13 + n * .02, .36, .18, 6, [.34, .37, .4], { seed: 0 }); if (n > 1) for (const o of [-.28, .28]) b(o, .56 + r, -.08, .12, .3 + n * .05, .12, 6, [.6, .33, .12], { seed: 0, taper: .3 }); },
  soulgem(p, out, b) { b(0, .08, 0, .34, .72, .34, 8, [.6, .66, .95], { taper: .65, rot: now * .8 }); },
  light(p, out, b) { const c = 1 + .15 * Math.sin(now * 9); b(0, 0, 0, .26, .66, .26, 7, [1.05 * c, 1.02 * c, .86 * c], { taper: .5, rot: now }); b(0, .62, 0, .2, .26, .2, 7, [1.1, 1.08, .95], { taper: .7, rot: -now }); },
  gate(p, out, b) { for (const o of [-.42, .42]) b(p.f[0] ? 0 : o, 0, p.f[0] ? o : 0, .1, 1, .1, 7, p.c); b(0, 1, 0, p.f[0] ? .12 : .96, .1, p.f[0] ? .96 : .12, 7, p.c); },
  bomb(p, out, b) { b(0, 0, 0, .16, .34, .16, 7, [.8, .24, .16]); b(.2, 0, .06, .16, .34, .16, 7, [.8, .24, .16]); b(.1, .1, .03, .42, .06, .24, 6, [.1, .1, .1], { seed: 0 }); },
  orb(p, out, b) { b(0, .3, 0, .34, .34, .34, 7, p.c ?? [.6, .5, 1], { rot: now * 3, taper: .3 }); b(0, .24, 0, .2, .46, .2, 7, [1, 1, 1], { rot: -now * 4 }); },
  ice(p, out, b) { b(0, 0, 0, .72, 1.02, .66, 8, [.62, .77, .9], { taper: .28, rot: .5 }); },
  cage(p, out, b) { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + now * .4; b(Math.cos(a) * 1.05, 0, Math.sin(a) * 1.05, .13, .95, .13, 7, [.56, .34, .92], { taper: .5, rot: a }); } },
  crow(p, out, b) { const w = Math.sin(now * 16 + p.seed) * .16; b(0, .5, 0, .13, .13, .26, 6, [.07, .07, .09], { seed: 0, rot: p.a ?? 0 }); for (const o of [-.17, .17]) b(o, .54 + Math.abs(w), 0, .26, .04, .16, 6, [.08, .08, .1], { seed: 0, rot: p.a ?? 0, lx: o * w * 3 }); },
  rock(p, out, b) { b(0, 0, 0, .5, .5, .5, 7, [.34, .18, .58], { rot: now * 2, taper: .2 }); b(0, .1, 0, .36, .6, .36, 7, [.12, .08, .2], { rot: 1 }); },
  sword(p, out, b) { const [x, z] = p.f; b(0, .4, 0, x ? 1.1 : .07, .13, x ? .07 : 1.1, 7, [1.2, 1.02, .6]); b(-x * .4, .32, -z * .4, x ? .08 : .4, .3, x ? .4 : .08, 7, [1, .75, .3]); },
};
function propsOut(out) { for (const p of props) { p.t += .016; const k = p.k * smooth(0, .25, p.t); const b = (x, y, z, sx, sy, sz, kind, rgb, o = {}) => out.push({ x: p.x + x * k, y: p.y + (p.lift ?? 0) + y * k, z: p.z + z * k, sx: sx * k, sy: sy * k, sz: sz * k, kind, rgb, seed: 0, ...o, lx: (o.lx ?? 0) * k, lz: (o.lz ?? 0) * k }); if (p.kind === 'floor') PROPS.floor({ ...p, k: smooth(0, .3, p.t) }, out); else if (!p.hide) PROPS[p.kind](p, out, b); } }

const gridOf = (op, i) => { const b = op.blocks.filter(b => /^技能/.test(b.title))[i], g = b?.body.find(x => x.grid); return g && offsets(g.grid); };
const over = e => [e.x, e.y + e.lift + .95 * e.size, e.z], chest = k => [k.x, k.y + (k.lift ?? 0) + .72 * (k.scale ?? 1), k.z];
function floating(at, text, color = '#fff', big = 1) { say(at, String(text), color, .26 * big, 1.1, .1); }
// 头顶的小牌子：眩晕、束缚、减速……
function tag(e, part, d = 1, bg = 'rgba(14,16,18,.9)') { const path = new Path2D(PART[part]); let b; const m = mark(d, (g, k) => { if (e.dead) { m.gone = true; return; } const p = e.size ? over(e) : [e.x, e.y + 1.6 * (e.scale ?? 1), e.z], [x, y, s] = project(p[0], p[1] + .3, p[2]), r = Math.max(9, s * .15) * (1.4 - .4 * smooth(0, .12, k)); b ??= seat(x, y, r * 2.2, r * 2.2, m); b.x = x; b.y = y + r * .4; g.globalAlpha = 1 - smooth(.9, 1, k); poly(g, [[x - r, y - r], [x + r * .6, y - r], [x + r, y - r * .6], [x + r, y + r], [x - r, y + r]], bg); g.translate(x, y); g.scale(r / 62, r / 62); g.fillStyle = '#fff'; g.fill(path, 'evenodd'); }); }
function beam(a, b, c = '#fff', w = .12, d = .3) { mark(d, (g, k) => { const p = project(...a), q = project(...b), W = p[2] * w * (1 - k * k); g.strokeStyle = c; g.lineWidth = W; g.lineCap = 'butt'; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = W * .4; g.stroke(); }); }
function puff(at, R, c, d = .8, n = 9) { const L = Array.from({ length: n }, () => [Math.random() * 6.3, Math.random(), .35 + Math.random() * .5]); mark(d, (g, k) => { for (const [a, r, q] of L) { const u = ease(k), [x, y, s] = project(at[0] + Math.cos(a) * R * r * u, at[1] + .1 + q * .5 * u, at[2] + Math.sin(a) * R * r * u), z = s * .24 * q * (1 + u); g.globalAlpha = .75 * (1 - k); poly(g, [[x - z, y], [x - z * .4, y - z * .8], [x + z * .7, y - z * .6], [x + z, y + z * .2], [x + z * .2, y + z * .8], [x - z * .7, y + z * .6]], c); } }); }

function stageOf(p) {
  const S = p.op.stats, atk = +S.攻击力, arts = /法术/.test(S.职业), F = [p.dir[0], 0, p.dir[1]], D = {
    p, atk, card: p.card, gauge: null, bar: null, arm: null, F, s: wait, thread, beam, puff, tag, floating, ring, mark,
    cell: (f, s) => { const [x, y] = turn(p.dir, [f, s]); return [p.c + x, p.r + y]; },
    spot: (f, s) => { const [x, y] = turn(p.dir, [f, s]), X = clamp(p.c + x, -.3, map.W - .7), Z = clamp(p.r + y, 3, map.H - 2); return [X, footing(X, Z), Z]; },
    high: (f, s) => { const [x, , z] = D.spot(f, s); return map.high.has(Math.round(x) + ',' + Math.round(z)); },
    foe: (f, s, o = {}) => { if (D.high(f, s)) for (const [a, b] of [[0, 1], [0, -1], [1, 0], [-1, 0], [0, 2], [0, -2], [-1, 1], [-1, -1], [1, 1], [1, -1]]) if (f + a > .5 && !D.high(f + a, s + b)) { f += a; s += b; break; } const [x, y, z] = D.spot(f, s); ring(x, y, z, .6, '#d8242f', .45); return foe({ x, y, z, f, side: s, still: true, ...o }); },
    foes: (l, o) => l.map((q, i) => D.foe(q[0], q[1], { size: .88 + (i * 7 % 4) * .08, ...o })),
    async walk(e, f, s, d, k0 = k => k) { const x0 = e.x, z0 = e.z, [x, , z] = D.spot(f, s); e.still = false; await wait(d, k => { if (e.dead) return; k = k0(k); e.x = mix(x0, x, k); e.z = mix(z0, z, k); e.y = footing(e.x, e.z); }); e.f = f; e.side = s; e.still = true; },
    slide: (e, f, s, d = .3) => D.walk(e, f, s, d, ease),
    light: grid => lightCells((grid ?? (p.all ? [[0, 0]] : p.range)).map(o => D.cell(...o)), p),
    look: (f0, f1, s0, s1) => { const a = D.cell(f0, s0), b = D.cell(f1, s1); D.view = [Math.min(a[0], b[0]), Math.max(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[1], b[1])]; },
    around: (f, s, R = 1) => { const o = []; for (let i = -R; i <= R; i++) for (let j = -R; j <= R; j++) o.push([f + i, s + j]); return o; },
    row: (f0, f1, s = 0) => Array.from({ length: f1 - f0 + 1 }, (_, i) => [f0 + i, s]),
    head: () => [p.card.x, p.card.y + p.card.lift + 1.05, p.card.z], face: e => [e.x - p.card.x, e.z - p.card.z],
    // 伤害：类型 p 物理、a 法术、t 真实
    hit(e, m = 1, t = arts ? 'a' : 'p', o = {}) { if (e.dead) return 0; const n = t === 'p' ? Math.max(m * atk * .05, m * atk - (o.def ?? 200)) : t === 'a' ? m * atk * .8 : m * atk; hurt(e, n, { show: true, color: t === 'a' ? CYAN : t === 't' ? '#ffd9a0' : '#fff', ...o }); return n; },
    raw(e, n, c = '#fff', o = {}) { if (!e.dead) hurt(e, n, { show: true, color: c, ...o }); },
    lunge(e) { p.card.push = 1; p.card.pd = e ? V3.unit([e.x - p.card.x, 0, e.z - p.card.z]) : F; },
    cut(e, m = 1, t, o = {}) { D.lunge(e); slash(at3(e), D.face(e), o.c ?? '#fff', o.big ?? 1.3); return D.hit(e, m, t, o); },
    async orb(e, m = 1, t = 'a', o = {}) { bolt(D.head(), e, () => {}); await wait(.34); return D.hit(e, m, t, o); },
    shot(e, m = 1, t = 'p', o = {}) { tracer(D.head(), at3(e), o.c ?? '#fff', o.w ?? 3); spark(at3(e), '#fff', 1); return D.hit(e, m, t, o); },
    async lob(q, R, m, t = 'a', c = '#fff', o = {}) { let go; shell(o.from ?? D.head(), q, () => go = 1); await wait(1.02); D.boom(q, R, c); D.near(q, R).forEach(e => D.hit(e, m, t, o)); },
    near: (q, R) => foes.filter(e => !e.dead && Math.max(Math.abs(e.x - q[0]), Math.abs(e.z - q[2])) <= R + .1),
    boom(q, R = 1.4, c = '#fff', n = 10) { ring(...q, R * 1.5, c, .5); spark([q[0], q[1] + .35, q[2]], c, 1.5 + R * .5); shatter(...q, n, [.35, .36, .38], .8 + R * .25); shake = Math.max(shake, .05 + R * .04); },
    kill: e => kill(e), killAll: () => [...foes].forEach(kill),
    // 队友：临时搬来的牌
    ally(f, s, name, o = {}) { const q = map.posts.find(x => x.op.name === name) ?? map.posts[0], [x, y, z] = D.spot(f, s), k = { layer: q.layer, name, x, y, z, f, side: s, lift: 2.4, alpha: 0, want: 1, scale: .82, glow: 0, tint: [1, 1, 1], push: 0, pd: F, hp: null, ...o }; ghosts.push(k); if (!o.still) wait(.34, u => { k.alpha = Math.min(k.want, u * 3); k.lift = 2.4 * (1 - u * u); }).then(() => ring(x, y, z, .8), () => {}); return k; },
    async leave(k, d = .4) { const a = k.alpha; await wait(d, u => { k.lift = u * u * 3; k.alpha = a * (1 - u); }); const i = ghosts.indexOf(k); if (i >= 0) ghosts.splice(i, 1); },
    by(k, e, n, o = {}) { k.push = 1; k.pd = V3.unit([e.x - k.x, 0, e.z - k.z]); if (o.far) { tracer(chest(k), at3(e), '#fff', 3); spark(at3(e)); } else slash(at3(e), [e.x - k.x, e.z - k.z], '#fff', 1.1); D.raw(e, n, o.c, o); },
    // 敌人打过来；to 是打完剩下的生命比例
    async smack(e, k, to, o = {}) { const self = k === p.card, get = () => self ? D.bar : k.hp, set = v => { if (self) D.bar = v; else k.hp = v; }; await wait(.22, u => { e.lean = -.25 * u; }); await wait(.07, u => { e.lean = mix(-.25, .3, u); }); if (o.far) tracer(at3(e), chest(k), RED, 3); slash(chest(k), [k.x - e.x, k.z - e.z], RED, 1.3); k.glow = .6; k.tint = [1, .35, .35]; const v = get(); wait(.3, u => { if (to != null && v != null) set(mix(v, to, u)); k.glow = .6 * (1 - u); e.lean = .3 * (1 - u); }).catch(() => {}); },
    block(k, c = '#fff') { const q = chest(k); mark(.45, (g, u) => { const [x, y, s] = project(...q), r = s * (.62 + .2 * u); g.globalAlpha = .9 * (1 - u); g.strokeStyle = c; g.lineWidth = s * .07 * (1 - u) + 1; g.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + .52; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r * 1.15); } g.closePath(); g.stroke(); }); },
    // 元素损伤：头顶多一条，满了就爆
    elem(e, v, kind = '神经') { if (e.dead) return false; const c = { 神经: '#5aa7ff', 凋亡: '#b061e8' }[kind] ?? '#ff8a2a', q = e.el ??= { v: 0, c }; q.c = c; const a = q.v, b = Math.min(1, a + v); if (b >= 1) { q.v = 0; ring(e.x, e.y, e.z, 1.5, c, .6); spark(at3(e), c, 2.2); puff(at3(e), .8, c, .7, 7); floating(over(e), kind + '损伤', c, .9); if (kind === '神经') tag(e, 'star', 1.2); D.raw(e, 1000, '#ffd9a0'); return true; } wait(.25, k => { q.v = mix(a, b, k); }).catch(() => {}); return false; },
    // 折线电弧
    arc(a, b, c = CYAN, d = .3) { const J = Array.from({ length: 6 }, () => [(Math.random() - .5) * .3, (Math.random() - .5) * .3]); mark(d, (g, k) => { g.strokeStyle = c; g.lineWidth = project(...a)[2] * .055 * (1 - k) + 1; g.beginPath(); for (let i = 0; i <= 7; i++) { const u = i / 7, j = J[i - 1] ?? [0, 0], [x, y] = project(mix(a[0], b[0], u) + j[0], mix(a[1], b[1], u) + j[1], mix(a[2], b[2], u)); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.globalAlpha = .8; g.strokeStyle = '#fff'; g.lineWidth *= .4; g.stroke(); }); },
    // 飞过去的东西，沿抛物线
    fly(a, b, o = {}) { const { h = .5, d = .35, c = '#fff', r = .1, part } = o, path = part && new Path2D(PART[part]); mark(d, (g, k) => { const e = typeof b === 'function' ? b() : b, [x, y, s] = project(mix(a[0], e[0], k), mix(a[1], e[1], k) + Math.sin(k * Math.PI) * h, mix(a[2], e[2], k)); g.translate(x, y); if (path) { g.rotate(k * (o.spin ?? 0)); g.scale(s * r / 40, s * r / 40); g.fillStyle = c; g.fill(path, 'evenodd'); g.lineWidth = 6; g.strokeStyle = 'rgba(14,16,18,.7)'; g.stroke(path); } else poly(g, [[0, -s * r * 1.4], [s * r, 0], [0, s * r * 1.4], [-s * r, 0]], c); }); return wait(d); },
    // 地上的一面钟，turns 为负就倒着走
    dial(f, s, R = 1.4, o = {}) { const { d = 1.4, turns = 1, c = '#fff' } = o, [x, y, z] = D.spot(f, s), P = (r, a) => project(x + Math.sin(a) * r, y + .05, z - Math.cos(a) * r); return mark(d, (g, k) => { const a = -1.57 * 0 + turns * 6.283 * k; g.globalAlpha = Math.min(1, k * 6, (1 - k) * 5); g.strokeStyle = c; g.lineWidth = 2.5; g.beginPath(); for (let i = 0; i <= 40; i++) { const q = P(R, i / 40 * 6.283); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); } for (let i = 0; i < 12; i++) { const u = P(R * (i % 3 ? .9 : .8), i * .5236), v = P(R, i * .5236); g.moveTo(u[0], u[1]); g.lineTo(v[0], v[1]); } g.stroke(); const m = P(0, 0); for (const [l, q, w] of [[.78, a, 4], [.5, a / 12 + 1, 7]]) { const e = P(R * l, q); g.lineWidth = w; g.beginPath(); g.moveTo(m[0], m[1]); g.lineTo(e[0], e[1]); g.stroke(); } }); },
    // 绕着一点转的碎片：沙、毒雾、灵魂
    swirl(f, s, R = 1.4, o = {}) { const { d = 2, c = '#fff', n = 34, h = 1.2, a = .7 } = o, [x, y, z] = D.spot(f, s), L = Array.from({ length: n }, () => [Math.random() * 6.3, .25 + Math.random() * .75, Math.random() * h, 2.5 + Math.random() * 3, .5 + Math.random()]); return mark(d, (g, k) => { g.fillStyle = c; for (const [t, r, v, w, q] of L) { const A = t + now * w, [u, b, m] = project(x + Math.cos(A) * R * r, y + .08 + v, z + Math.sin(A) * R * r), l = m * .16 * q; g.globalAlpha = a * Math.min(1, k * 8, (1 - k) * 5); const dx = -Math.sin(A) * l, dy = Math.cos(A) * l * .5; g.beginPath(); g.moveTo(u - dx, b - dy); g.lineTo(u + dy * .3, b - dx * .3); g.lineTo(u + dx, b + dy); g.lineTo(u - dy * .3, b + dx * .3); g.fill(); } }); },
    async float(es, d = .5, h = .5) { const L = es.filter(e => !e.dead); L.forEach(e => { e.still = true; }); await wait(d, k => L.forEach(e => { e.lift = h * Math.sin(k * Math.PI); })); L.forEach(e => { e.lift = 0; }); },
    async rise(e, d = .5) { await wait(d, k => { e.lean = -.45 * (1 - k); e.lift = -.12 * (1 - k); }); e.noBar = false; },
    scare(es, d = 1.6, far = 1.4) { es.filter(e => !e.dead).forEach(e => { tag(e, 'skull', d, '#5b2f94'); D.walk(e, e.f + (e.f < 0 ? -far : far), e.side * 1.25, d); }); },
    // 一直罩着的护盾，off() 收掉
    dome(k, c = CYAN) { const m = mark(1e9, g => { const [x, y, s] = project(...chest(k)), r = s * .78 * (k.scale ?? 1); g.strokeStyle = c; g.fillStyle = 'rgba(160,220,255,.16)'; g.lineWidth = 2.5; g.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + .52; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r * 1.15); } g.closePath(); g.fill(); g.stroke(); }); return { off() { m.t = 2e9; D.block(k, c); } }; },
    heal(k, n) { ring(k.x, k.y, k.z, .9, HEAL, .6); floating(chest(k), '+' + Math.round(n), HEAL); k.glow = .5; k.tint = [.6, 1, .72]; wait(.4, u => { k.glow = .5 * (1 - u); }).catch(() => {}); },
    pulse(k, c = [1, 1, 1], d = .5, v = .6) { k.tint = c; return wait(d, u => { k.glow = v * (1 - u); }); },
    num(label, v, unit = '') { const g = { v, to: (t, d = .4) => { const a = g.v; return wait(d, u => { g.v = mix(a, t, u); }); } }; D.gauge = () => [label, Math.round(g.v) + unit]; return g; },
    prop(kind, f, s, o = {}) { const [x, y, z] = D.spot(f, s), q = { kind, x, y, z, k: 1, t: 0, f: p.dir, seed: Math.random() * 9, ...o }; props.push(q); return q; },
    floor(list, c = [1, .47, .06]) { const q = { kind: 'floor', cells: list.map(o => D.cell(...o)).filter(([x, z]) => x >= 0 && x < map.W && z >= 0 && z < map.H), c, t: 0, k: 1 }; props.push(q); return q; },
    drop(q) { const i = props.indexOf(q); if (i >= 0) props.splice(i, 1); },
    async crash(q, n = 8, c = [.5, .5, .5]) { shatter(q.x, q.y, q.z, n, c); D.drop(q); },
    // 围墙：沿着一片格子的外沿立起来的光
    fence(list, c = '#fff', h = .8) { const has = new Set(list.map(q => q + '')), E = []; for (const [f, s] of list) for (const [a, b] of DIRS) if (!has.has([f + a, s + b] + '')) { const m = [f + a / 2, s + b / 2]; E.push([[m[0] - b / 2, m[1] - a / 2], [m[0] + b / 2, m[1] + a / 2]].map(q => { const [x, y] = turn(p.dir, q); return [p.c + x, p.r + y]; })); } const w = { h: 0, a: .22, on: true }; const m = mark(1e9, g => { for (const [a, b] of E) { const q = [project(a[0], .02, a[1]), project(b[0], .02, b[1]), project(b[0], w.h, b[1]), project(a[0], w.h, a[1])]; g.globalAlpha = w.a; poly(g, q, c); g.globalAlpha = Math.min(1, w.a * 3.4); g.strokeStyle = c; g.lineWidth = 2; g.beginPath(); g.moveTo(...q[0]); g.lineTo(...q[1]); g.moveTo(...q[3]); g.lineTo(...q[2]); g.stroke(); } }); wait(.5, u => { w.h = h * ease(u); }).catch(() => {}); w.off = () => { m.t = 2e9; }; return w; },
    async fade(k, a, d = .3) { const v = k.want ?? 1; await wait(d, u => { k.want = mix(v, a, u); if (k !== p.card) k.alpha = k.want; }); },
    async hop(f, s, d = .3) { const k = p.card, [x, y, z] = D.spot(f, s), x0 = k.x, y0 = k.y, z0 = k.z; await wait(d, u => { k.x = mix(x0, x, u); k.z = mix(z0, z, u); k.y = mix(y0, y, u); }); },
    async jump(f, s) { const k = p.card; puff(chest(k), .7, '#fff', .4, 6); await D.fade(k, 0, .15); const [x, y, z] = D.spot(f, s); Object.assign(k, { x, y, z }); await D.fade(k, 1, .15); ring(x, y, z, 1.2); },
    async die(k) { shatter(k.x, k.y + .3, k.z, 12, [.2, .21, .23]); const a = k.want ?? 1; await wait(.35, u => { k.want = a * (1 - u); if (k !== p.card) k.alpha = k.want; }); },
    async back(k, hp = 1) { if (k === p.card) D.bar = hp; else k.hp = hp; ring(k.x, k.y, k.z, 1); await wait(.3, u => { k.want = u; if (k !== p.card) k.alpha = u; }); },
    async fall(e, d = .35) { e.noBar = true; await wait(d, k => { e.lean = -.45 * k; e.lift = -.12 * k; }); },
  };
  return D;
}
// 一根线：从 a() 连到 b()，k 是放出去的长度
function thread(a, b, c = '#fff') { const t = { k: 0, live: true, w: 2 }; const m = mark(1e9, g => { const A = a(), B = b(), p0 = project(...A), P = A.map((v, i) => mix(v, B[i], t.k)), q = project(...P), sag = (1 - t.k) * 30 + 4; g.strokeStyle = c; g.lineWidth = t.w; g.shadowColor = 'rgba(10,12,14,.9)'; g.shadowBlur = 3; g.beginPath(); g.moveTo(p0[0], p0[1]); g.quadraticCurveTo((p0[0] + q[0]) / 2, (p0[1] + q[1]) / 2 + sag, q[0], q[1]); g.stroke(); g.shadowBlur = 0; const s = q[2] * .05; poly(g, [[q[0], q[1] - s * 1.6], [q[0] + s, q[1]], [q[0], q[1] + s * 1.6], [q[0] - s, q[1]]], c); }); t.cut = () => { m.t = 2e9; }; return t; }
function sweep(D, big) { D.card.push = 1; D.card.pd = [D.p.dir[0], 0, D.p.dir[1]]; const [x, y, z] = D.spot(.7, 0); slash([x, y + .45, z], D.p.dir, '#fff', big); }
// 斩开：上下两截错开
async function cleave(es, d = .7) {
  const halves = es.filter(e => !e.dead).map(e => { e.cut = true; e.hp = 0; const k = e.size, b = { x: e.x, y: e.y, z: e.z, sx: .34 * k, sy: .3 * k, sz: .3 * k, kind: 6, seed: 0, rgb: [.09, .095, .11], taper: .28, rot: .2 }, t = { ...b, y: e.y + .3 * k, sx: .3 * k, sy: .42 * k, sz: .26 * k, taper: .7, seed: 1 }; const q = [b, t]; ghostBodies.push(...q); return { e, b, t, y0: t.y, s: Math.random() < .5 ? -1 : 1 }; });
  halves.forEach(h => { const [x, y, z] = [h.e.x, h.e.y + .35, h.e.z]; mark(.3, (g, k) => { const [a, b, s] = project(x, y, z), w = s * .8 * smooth(0, .4, k), t = s * .05 * (1 - k); poly(g, [[a - w, b + w * .3], [a, b - t], [a + w, b - w * .3], [a, b + t]], '#fff'); }); });
  await wait(d, k => halves.forEach(h => { h.t.x = h.e.x + h.s * .34 * smooth(0, .7, k); h.t.y = h.y0 - .28 * smooth(.25, 1, k) ** 2; h.t.rot = .2 + h.s * k * 1.3; h.t.lx = h.s * .3 * k; }));
  halves.forEach(h => { ghostBodies.splice(ghostBodies.indexOf(h.b), 1); ghostBodies.splice(ghostBodies.indexOf(h.t), 1); h.e.cut = false; kill(h.e); });
}

// 没有专门编排的技能：看说明里写了什么，照着演
async function byWords(D, block) {
  const w = block.body.map(b => b.text ?? '').join(''), has = r => r.test(w), g = block.body.find(b => b.grid); D.light(g && offsets(g.grid)); D.look(-1, 4, -1.5, 1.5);
  const at = (g ? offsets(g.grid) : D.p.range).filter(o => o[0] > 0).sort((a, b) => Math.abs(a[1]) - Math.abs(b[1]) || a[0] - b[0]).slice(0, 3), es = D.foes(at.length ? at : [[.8, 0]], { hp: 9000 }), friend = has(/友方|干员|队友|治疗/) ? D.ally(1, 1, '重装师', { hp: .5 }) : null; await wait(.8);
  if (has(/部署费用|部署点数/)) { const n = D.num('部署费用', 10); await n.to(16, .5); }
  if (friend && has(/恢复|治疗/)) { D.heal(friend, D.atk); friend.hp = 1; await wait(.5); } if (friend && has(/护盾|护甲/)) { const q = D.dome(friend); await wait(.8); q.off(); }
  if (has(/伤害|攻击/)) for (let i = 0; i < 3; i++) { for (const e of has(/范围|所有|全体|周围/) ? es : [es[i % es.length]]) { D.p.high ? D.shot(e, 1.4) : D.cut(e, 1.4); if (has(/眩晕/)) D.tag(e, 'star', .8); if (has(/减速|束缚|禁锢/)) D.tag(e, 'link', .8); } await wait(.7); }
  await wait(.5);
}
