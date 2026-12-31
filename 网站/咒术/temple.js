// 旧道观的一面墙：屋檐、木柱、木板、石基、青苔。全用刻刀和短线画，不用图片
const sheetCanvas = (w, h, k = 1) => { const cv = el('canvas'), c = cv.getContext('2d'); cv.width = Math.round(w * k); cv.height = Math.round(h * k); c.scale(k, k); return [cv, c]; };
const pick = a => a[rnd() * a.length | 0], line = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n, i));

/* ---------- 木头：能接着铺的板和柱 ---------- */
const PLANK = 118;
function planks() {
  const w = 1600, h = PLANK * 9, [cv, c] = sheetCanvas(w, h); seed = 5;
  for (let y = 0, i = 0; y < h; y += PLANK, i++) { c.fillStyle = ['#3d3732', '#37322e', '#413a35'][(i * 2 + (i > 4)) % 3]; c.fillRect(0, y, w, PLANK); c.fillStyle = '#1b1816'; for (let k = 0; k < 26; k++) { const x = rnd() * w, q = y + 4 + rnd() * (PLANK - 8), l = 90 + rnd() * 420, p = rnd() * 9; c.globalAlpha = .14 + rnd() * .3; for (const o of [0, -w]) stroke(c, line(8, (t, j) => [x + o + l * t, q + Math.sin(j * .7 + p) * 2.4]), 1.6); } c.globalAlpha = 1; c.fillRect(0, y, w, 2.5); }
  return cv.toDataURL();
}
function pillar(w) {
  const h = 1400, [cv, c] = sheetCanvas(w, h); seed = 23; c.fillStyle = '#4a4139'; c.fillRect(0, 0, w, h); c.fillStyle = '#15110f';
  for (let k = 0; k < w * 1.6; k++) { const x = rnd() * w, y = rnd() * h, l = 160 + rnd() * 640, p = rnd() * 9, a = .6 + rnd() * 2; c.globalAlpha = .16 + rnd() * .5; const q = .8 + rnd() * 1.7; for (const o of [0, -h]) stroke(c, line(12, (t, i) => [x + Math.sin(i * .6 + p) * a, y + o + l * t]), q); }
  if (w > 24) for (let k = 0; k < 4; k++) { const x = w * (.3 + rnd() * .4), y = 120 + k * 330 + rnd() * 140; c.strokeStyle = '#15110f'; for (let r = 1; r < 6; r++) { c.globalAlpha = .7 - r * .08; c.lineWidth = 1.3; c.beginPath(); c.ellipse(x, y, r * 2.1, r * 4.4, 0, 0, TAU); c.stroke(); } } // 木节
  c.globalAlpha = 1; const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgb(0 0 0 / .72)'); g.addColorStop(.3, 'rgb(0 0 0 / 0)'); g.addColorStop(.55, 'rgb(255 240 220 / .05)'); g.addColorStop(1, 'rgb(0 0 0 / .8)'); c.fillStyle = g; c.fillRect(0, 0, w, h); return cv.toDataURL();
}

/* ---------- 青苔 ---------- */
// 先刻好几丛，再到处印：底是一团暗的，上面一簇簇短线朝光
const MOSS = [];
function carveMoss() {
  if (MOSS.length) return; seed = 91;
  for (let n = 0; n < 18; n++) {
    const [cv, c] = sheetCanvas(96, 64, 2), rx = 26 + rnd() * 16, ry = 11 + rnd() * 11, inside = () => { const a = rnd() * TAU, r = Math.sqrt(rnd()); return [48 + Math.cos(a) * rx * r, 34 + Math.sin(a) * ry * r]; };
    c.fillStyle = '#1c2119'; for (let k = 0; k < 26; k++) { const [x, y] = inside(); c.beginPath(); c.ellipse(x, y, 3 + rnd() * 6, 2.5 + rnd() * 4, rnd() * 3, 0, TAU); c.fill(); }
    for (const [col, m, lift] of [['#2f3828', 150, 2], ['#465239', 130, 0], ['#69755180', 60, -3], ['#7d8963', 24, -4]]) { c.fillStyle = col; for (let k = 0; k < m; k++) { let [x, y] = inside(); y += lift; const a = -Math.PI / 2 + (x - 48) / rx * .9 + jit(.5), l = 2.4 + rnd() * 3.6; stroke(c, [[x, y], [x + Math.cos(a) * l * .5 + jit(.4), y + Math.sin(a) * l * .5], [x + Math.cos(a) * l, y + Math.sin(a) * l]], 1.5); } }
    if (n % 3 === 0) { c.strokeStyle = c.fillStyle = '#8a8f6c'; c.lineWidth = .6; for (let k = 0; k < 5; k++) { const x = 48 + jit(rx * .7), y = 34 - ry * .7, l = 5 + rnd() * 6; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + jit(2), y - l * .6, x + jit(3), y - l); c.stroke(); c.beginPath(); c.arc(x + jit(2), y - l, .9, 0, TAU); c.fill(); } } // 孢子
    MOSS.push(cv);
  }
}
// size：一丛有多宽
const clump = (x, y, size, turn = 0, squash = 1) => ({ x, y, size, turn: turn + jit(.15), squash, flip: rnd() < .5 ? -1 : 1, n: rnd() * 18 | 0, r: size });
function printMoss(c, q) { c.save(); c.translate(q.x, q.y); c.rotate(q.turn); c.scale(q.size / 78 * q.flip, q.size / 78 * q.squash); c.drawImage(MOSS[q.n], -48, -34, 96, 64); c.restore(); }

/* ---------- 哪里潮，哪里长 ---------- */
// scene：{ W, total, left, right, top, base, post, slips:[{x,y,w,h,i}], small }。墙脚最潮，越往上越干
const dampAt = (scene, y) => { const reach = Math.min(1500, scene.base * .55); return Math.min(1, Math.max(0, (y - scene.base + reach) / reach)) ** 1.7; };
function growth(scene) {
  const { W, left, right, top, base, post, slips, small } = scene, under = [], over = [], unit = small ? .72 : 1; seed = 404;
  for (let y = PLANK; y < base; y += PLANK) { const d = dampAt(scene, y); for (let x = left; x < right; x += 17 * unit) { const patch = Math.sin(x * .011 + y * .7) + Math.sin(x * .031 + y) * .6; if (rnd() < .012 + d * (.35 + patch * .4)) under.push(clump(x + jit(9), y + 1 + rnd() * 5 * d, (13 + rnd() * 16 + d * 26 * rnd()) * unit, 0, .75)); } } // 木板缝
  for (const s of slips) { const d = dampAt(scene, s.y + s.h); seed = s.i * 53 + 9; if (rnd() > .04 + d * 1.1) continue; const n = Math.round((s.w + s.h) / 26 * d * (.4 + rnd() * 1.2)) + 1, side = rnd() < .5; for (let k = 0; k < n; k++) { const q = (9 + rnd() * 9 + d * 7) * unit; if (rnd() < .62) over.push(clump(s.x + (side ? rnd() ** 1.6 : 1 - rnd() ** 1.6) * s.w, s.y + s.h + q * .16, q, 0, .8)); else over.push(clump(side ? s.x - q * .12 : s.x + s.w + q * .12, s.y + s.h * (1 - rnd() ** 1.7 * .7), q * .85, side ? -1.4 : 1.4, .7)); } } // 札的下边和一侧，只压纸边
  seed = 71; for (const [x0, x1] of post) { const w = x1 - x0; for (let y = top; y < base; y += 11 * unit) { const d = dampAt(scene, y); for (const x of [x0, x1]) if (rnd() < d * .8) over.push(clump(x + (x === x0 ? 1 : -1) * rnd() * w * .3 * d, y, (10 + d * 22 * rnd()) * unit, x === x0 ? -1.3 : 1.3, .8)); if (rnd() < d * d * .8) over.push(clump(x0 + rnd() * w, y, (12 + rnd() * 20) * unit)); } } // 柱子
  const crest = x => (9 + 11 * (1 + Math.sin(x * .0093 + 1)) * (1 + Math.sin(x * .027)) * .5 + 6 * Math.sin(x * .071)) * unit; for (let x = -10; x < W + 10; x += 9 * unit) { const h = Math.max(8, crest(x)); for (let k = 0; k < h / 9 + 1; k++) over.push(clump(x + jit(8), base + 10 - rnd() * h, (16 + rnd() * 16) * unit, 0, .72)); } // 墙脚连成一片
  for (let x = left; x < right; x += 6 * unit) { const reach = 110 * unit * Math.max(0, Math.sin(x * .017 + 2) * .6 + Math.sin(x * .043) * .4) ** 1.2 + 14; for (let k = 0; k < reach / 13; k++) { const up = rnd() ** 1.5 * reach; under.push(clump(x + jit(6), base - up, (7 + 13 * (1 - up / reach) + rnd() * 6) * unit, jit(.8), .8)); } } // 顺着木板往上爬的舌头
  over.sort((a, b) => a.y - b.y); return { under, over };
}
// 雨水从檐下和墙上流过的痕迹
function stains(c, scene, y0, y1) { const { left, right, top, base } = scene; seed = 312; for (let k = 0; k < (right - left) / 15; k++) { const x = left + rnd() * (right - left), up = rnd() < .45, y = up ? top - 40 : rnd() * base, l = up ? 160 + rnd() * 620 : 120 + rnd() * 480, w = 3 + rnd() * 13, p = rnd() * 6, a = .1 + rnd() * .2, dark = rnd() < .72; if (y > y1 || y + l < y0) { continue; } c.globalAlpha = a; c.fillStyle = dark ? '#0e0c0b' : '#6b655c'; stroke(c, line(10, (t, i) => [x + Math.sin(i * .8 + p) * 2, y + l * t]), w); } c.globalAlpha = 1; }

/* ---------- 屋檐 ---------- */
function eaves(c, W, small) {
  const g = small ? .68 : 1, step = 50 * g, low = c.createLinearGradient(0, 70 * g, 0, 330 * g); low.addColorStop(0, 'rgb(8 6 5 / .92)'); low.addColorStop(.35, 'rgb(8 6 5 / .5)'); low.addColorStop(1, 'rgb(8 6 5 / 0)'); c.fillStyle = low; c.fillRect(0, 70 * g, W, 260 * g);
  c.fillStyle = '#0d0b0a'; c.fillRect(0, 0, W, 84 * g); seed = 61; const off = (W / 2) % step;
  for (let x = off - step; x < W + step; x += step) { const w = 25 * g, y = 53 * g, h = 25 * g; c.fillStyle = '#5a5047'; c.fillRect(x - w / 2, y, w, h); c.strokeStyle = '#1a1512'; for (let r = 2; r < 12; r += 2.7) { c.lineWidth = .9; c.beginPath(); c.ellipse(x + 2 * g, y + h * .55, r * g, r * .85 * g, 0, 0, TAU); c.stroke(); } } // 椽头
  c.fillStyle = '#26221f'; c.fillRect(0, 0, W, 30 * g); c.fillStyle = '#0d0b0a'; c.fillRect(0, 29 * g, W, 3 * g);
  for (let x = off - step * 1.5; x < W + step; x += step) { const y = 30 * g; c.fillStyle = '#39342f'; c.strokeStyle = '#0d0b0a'; c.lineWidth = 2.2 * g; c.beginPath(); c.moveTo(x + 14 * g, y - 8 * g); c.lineTo(x + step - 14 * g, y - 8 * g); c.quadraticCurveTo(x + step - 15 * g, y + 9 * g, x + step / 2, y + 17 * g); c.quadraticCurveTo(x + 15 * g, y + 9 * g, x + 14 * g, y - 8 * g); c.fill(); c.stroke(); // 滴水
    c.fillStyle = '#4b453f'; c.beginPath(); c.arc(x, y - 4 * g, 16.5 * g, 0, TAU); c.fill(); c.stroke(); c.strokeStyle = '#8d857a'; c.lineWidth = 1.3 * g; c.beginPath(); c.arc(x, y - 4 * g, 12.5 * g, 0, TAU); c.stroke(); c.lineWidth = 1.8 * g; c.fillStyle = '#8d857a'; for (let k = 0; k < 3; k++) { const a = k / 3 * TAU + .4, u = x + Math.cos(a) * 5.4 * g, v = y - 4 * g + Math.sin(a) * 5.4 * g; c.beginPath(); c.arc(u, v, 2.5 * g, 0, TAU); c.fill(); c.beginPath(); c.arc(x, y - 4 * g, 7.6 * g, a, a + 1.5); c.stroke(); } } // 瓦当，三巴纹
  for (let k = 0; k < W / 42; k++) printMoss(c, clump(rnd() * W, (rnd() < .7 ? 3 : 26) * g, (16 + rnd() * 30) * g));
}

/* ---------- 石基和泥地 ---------- */
function footing(c, W, y, small) {
  const g = small ? .7 : 1, H = 118 * g; seed = 18; c.fillStyle = '#0f0d0b'; c.fillRect(0, y, W, 400);
  const stone = (x, y, w, h, col) => { c.fillStyle = col; const r = 5 * g, p = [[x + r, y], [x + w - r, y + jit(1.5)], [x + w, y + r], [x + w + jit(1.5), y + h - r], [x + w - r, y + h], [x + r, y + h + jit(1.5)], [x, y + h - r], [x + jit(1.5), y + r]]; c.beginPath(); p.forEach(q => c.lineTo(...q)); c.fill(); c.save(); c.clip(); for (let k = 0; k < w * h / 130; k++) { const u = x + rnd() * w, v = y + rnd() * h, l = 4 + rnd() * 12; c.globalAlpha = .12 + rnd() * .3; c.fillStyle = rnd() < .6 ? '#15120f' : '#a39b8e'; stroke(c, [[u, v], [u + l * .5, v + l * .22], [u + l, v + l * .5]], 1.4); } c.globalAlpha = .4; c.fillStyle = '#b5ac9e'; c.fillRect(x, y, w, 1.6); c.restore(); c.globalAlpha = 1; };
  for (let x = -40; x < W;) { const w = (230 + rnd() * 160) * g; stone(x, y, w - 3, 26 * g, pick(['#57524b', '#504b45', '#5c574f'])); x += w; }
  for (let x = -70; x < W;) { const w = (120 + rnd() * 130) * g; stone(x, y + 30 * g, w - 4, H - 30 * g, pick(['#403c37', '#46413b', '#3a3632'])); x += w; }
  const by = y + H; c.fillStyle = '#1a1612'; c.beginPath(); c.moveTo(0, by + 4); for (let x = 0; x <= W; x += 14) c.lineTo(x, by + Math.sin(x * .05) * 2 + jit(2)); c.lineTo(W, by + 400); c.lineTo(0, by + 400); c.fill();
  for (let k = 0; k < W / 5; k++) { const x = rnd() * W, v = by + 6 + rnd() * 70, l = 8 + rnd() * 34; c.globalAlpha = .3; c.fillStyle = rnd() < .5 ? '#4a4238' : '#080605'; stroke(c, [[x, v], [x + l / 2, v + jit(2)], [x + l, v]], 1.6); } c.globalAlpha = 1;
  const wet = []; for (let x = -10; x < W; x += 13 * g) { if (Math.sin(x * .013) + rnd() > .35) wet.push(clump(x, y + (24 + rnd() * 8) * g, (12 + rnd() * 18) * g, 0, .7)); if (rnd() < .75) wet.push(clump(x, by - 2 + rnd() * 9, (20 + rnd() * 30) * g)); if (rnd() < .3) wet.push(clump(x, by + 12 + rnd() * 60, (24 + rnd() * 46) * g, 0, .5)); } wet.forEach(q => printMoss(c, q));
}
