// 纸和刻刀：所有页面共用的画笔
const PAPER = ['#e7e9e6', '#d8e0e1', '#c2d2d8', '#a3becb', '#24598a', '#184b7a', '#113c68', '#0b2c53', '#07203f', '#061831'];
const INK = '#1b2438', PENCIL = '#5a6270', KAI = '"Palatino Linotype", Palatino, KaiTi, STKaiti, "Kaiti SC", serif';
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };

/* ---------- 随机与画笔 ---------- */
let seed = 1;
const rnd = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const jit = a => (rnd() - .5) * 2 * a;
const TAU = Math.PI * 2;

const grain = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d'), d = x.createImageData(256, 256);
  for (let i = 0; i < d.data.length; i += 4) { const v = rnd() < .5 ? 0 : 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = rnd() * rnd() * 30; }
  x.putImageData(d, 0, 0); return c;
})();

// 一笔：两端细、中间粗，像刻刀走过
function stroke(c, pts, w) {
  const n = pts.length - 1, L = [], R = [];
  for (let i = 0; i <= n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const t = i / n, k = w * (.18 + .82 * Math.sin(Math.PI * Math.min(1, t * .85 + .1))) / 2;
    L.push([pts[i][0] - (b[1] - a[1]) / l * k, pts[i][1] + (b[0] - a[0]) / l * k]);
    R.unshift([pts[i][0] + (b[1] - a[1]) / l * k, pts[i][1] - (b[0] - a[0]) / l * k]);
  }
  c.beginPath(); L.concat(R).forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fill();
}
const seg = (c, x1, y1, x2, y2, w, j = .6) => stroke(c, [0, .33, .66, 1].map(t => [x1 + (x2 - x1) * t + jit(j), y1 + (y2 - y1) * t + jit(j)]), w);
const thin = (c, pts, w = .7) => { c.lineWidth = w; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); };

// 人：头朝光，影子背光拖开
function person(c, x, y, face, h, o = {}) {
  const ux = Math.cos(face), uy = Math.sin(face), bow = o.bow ?? 0, tall = h * (o.kneel ? .55 : 1);
  const long = (o.shadow ?? 2.4) * h, back = o.light ?? face;
  c.save(); c.globalAlpha *= .5;
  for (let k = -1; k <= 1; k++) seg(c, x - Math.sin(back) * k * h * .1, y + Math.cos(back) * k * h * .1, x - Math.cos(back) * long * (1 - Math.abs(k) * .3) + jit(2), y - Math.sin(back) * long * (1 - Math.abs(k) * .3) + jit(2), h * .1, .4);
  c.restore();
  const mx = x + ux * tall * .55, my = y + uy * tall * .55, f2 = face + bow;
  const hx = mx + Math.cos(f2) * tall * .4, hy = my + Math.sin(f2) * tall * .4;
  const px = -uy, py = ux, b = h * .15;
  c.beginPath(); c.moveTo(x + px * b * 1.25, y + py * b * 1.25); c.quadraticCurveTo(mx + px * b, my + py * b, hx, hy); c.quadraticCurveTo(mx - px * b, my - py * b, x - px * b * 1.25, y - py * b * 1.25); c.fill();
  c.beginPath(); c.arc(hx + Math.cos(f2) * h * .1, hy + Math.sin(f2) * h * .1, h * .125, 0, TAU); c.fill();
  if (o.lance) seg(c, x + px * h * .28 - ux * h * .2, y + py * h * .28 - uy * h * .2, x + px * h * .28 + ux * h * 2.1, y + py * h * .28 + uy * h * 2.1, h * .085, .3);
  if (o.string) { c.save(); c.globalAlpha *= .75; thin(c, [[hx, hy], o.string], .7); c.restore(); }
  return [hx, hy];
}

// 战阵图里的方块
function block(c, x, y, a, w, h, solid) {
  c.save(); c.translate(x, y); c.rotate(a + jit(.03));
  c.lineWidth = 1.1; c.strokeRect(-w / 2, -h / 2, w, h);
  if (solid) for (let t = -w / 2 + 3; t < w / 2; t += 3.2) seg(c, t, -h / 2, t - 3, h / 2, 1.1, .3);
  else thin(c, [[-w / 2, h / 2], [w / 2, -h / 2]], 1);
  c.restore();
}
function arrow(c, pts, w = 1.8) {
  stroke(c, pts, w);
  const [a, b] = pts.slice(-2), t = Math.atan2(b[1] - a[1], b[0] - a[0]);
  for (const s of [-1, 1]) seg(c, b[0], b[1], b[0] - Math.cos(t + s * .45) * 9, b[1] - Math.sin(t + s * .45) * 9, w, .2);
}

function cut(c, [x, y, r], grow = 0) { // 手裁的洞口，不完全圆
  const s = seed; seed = Math.round(x * 7 + r * 13); const p = [rnd() * 9, rnd() * 9, rnd() * 9]; seed = s;
  c.beginPath();
  for (let i = 0; i <= 160; i++) { const a = i / 160 * TAU, q = r + grow + r * (.012 * Math.sin(a * 3 + p[0]) + .008 * Math.sin(a * 7 + p[1]) + .004 * Math.sin(a * 19 + p[2])); c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
  c.closePath();
}

/* ---------- 纸面和洞口 ---------- */
const paperGrain = c => { c.fillStyle = c.createPattern(grain, 'repeat'); };
function punch(c, q, edge = '#fbfcfa') { // 裁洞，露出纸的厚度和投下的影子
  const [x, y, r] = q;
  c.save(); c.globalCompositeOperation = 'destination-out'; cut(c, q); c.fillStyle = '#000'; c.fill(); c.restore();
  c.save(); cut(c, q); c.clip(); const g = c.createRadialGradient(x - r * .05, y - r * .08, r * .72, x, y, r * 1.03); g.addColorStop(0, 'rgb(3 12 30 / 0)'); g.addColorStop(1, 'rgb(3 12 30 / .6)'); c.fillStyle = g; c.fillRect(x - r * 1.2, y - r * 1.2, r * 2.4, r * 2.4); c.restore();
  cut(c, q, .6); c.lineWidth = 2.2; c.strokeStyle = edge; c.stroke();
  cut(c, q, 2); c.lineWidth = .8; c.strokeStyle = 'rgb(27 36 56 / .55)'; c.stroke();
}
function rimHatch(c, r) { for (let k = 0; k < r * 1.6; k++) { const t = rnd() * TAU, l = 3 + rnd() * rnd() * r * .13; c.save(); c.globalAlpha *= .6; seg(c, Math.cos(t) * r, Math.sin(t) * r, Math.cos(t + .02) * (r + l), Math.sin(t + .02) * (r + l), 1, .4); c.restore(); } }
