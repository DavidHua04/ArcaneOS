// 洞里面：一层层更深的纸，写到序列0的才看得见金色
const Q = [1, .87, .8, .74, .68, .6, .52, .45, .39, .34, .3, .27], q = k => Q[k], SP = 256, OUT = 1.8;
const layers = PAPER.slice(0, 9).map((col, i) => {
  const cv = el('canvas'); cv.width = cv.height = SP * 2; const c = cv.getContext('2d'), r = SP / OUT, dark = i > 3; seed = 300 + i * 31;
  c.translate(SP, SP); c.beginPath(); c.arc(0, 0, SP - 1, 0, TAU); c.fillStyle = col; c.fill(); paperGrain(c); c.fill();
  c.fillStyle = dark ? '#e6eef0' : INK;
  for (let rad = r * 1.03; rad < SP; rad += 4.5) for (let a = rnd(); a < TAU + 1;) { const l = .1 + rnd() * .4; c.globalAlpha = dark ? .22 : .2; stroke(c, [0, .5, 1].map(t => [Math.cos(a + l * t) * rad, Math.sin(a + l * t) * rad]), 1); a += l + .06; }
  c.globalAlpha = .75; if (i % 2) for (let j = 0; j < 46; j++) { if (rnd() < .3) continue; const a = j / 46 * TAU + jit(.05); seg(c, Math.cos(a) * r * 1.05, Math.sin(a) * r * 1.05, Math.cos(a) * r * (1.13 + rnd() * .1), Math.sin(a) * r * (1.13 + rnd() * .1), 2, .3); }
  c.globalAlpha = 1; const g = c.createRadialGradient(0, 0, r, 0, 0, SP); g.addColorStop(0, 'rgb(3 12 30 / 0)'); g.addColorStop(.12, 'rgb(3 12 30 / .22)'); g.addColorStop(.3, 'rgb(3 12 30 / .5)'); g.addColorStop(.75, 'rgb(3 12 30 / .75)'); g.addColorStop(1, 'rgb(3 12 30 / .8)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, SP - 1, 0, TAU); c.fill();
  punch(c, [0, 0, r], dark ? '#c9d8dc' : '#fbfcfa'); return cv;
});
const core = (() => { const cv = el('canvas'); cv.width = cv.height = 256; const c = cv.getContext('2d'); seed = 9; c.beginPath(); c.arc(128, 128, 127, 0, TAU); c.clip(); for (let y = 0; y < 256; y += 52) for (let x = -20; x < 270; x += 52) { c.save(); c.translate(x + jit(5) + (y % 104 ? 22 : 0), y + jit(4)); c.rotate(jit(.09)); c.fillStyle = `hsl(${41 + jit(2)} 72% ${60 + jit(4)}%)`; c.fillRect(-4, -4, 64, 64); c.fillStyle = 'rgb(255 240 190 / .4)'; c.fillRect(-4, -4, 64, 1.5); c.restore(); } return cv; })();
function well(D, s, x, y, r, from, sx, sy, wide = 1) { // r：第 from-1 层洞口的半径
  const base = r / q(from - 1), n = s.depth;
  const put = (img, k, half) => { const f = 1 - q(k) / q(from - 1); D.save(); D.translate(x + sx * f, y + sy * f); D.rotate(s.seed + k * 1.7); D.drawImage(img, -half, -half, half * 2, half * 2); D.restore(); };
  if (s.gold) put(core, 10, base * q(9) * 1.35); else { const f = 1 - q(n + 1) / q(from - 1), R0 = Math.max(base * q(Math.max(n, from - 1)) * 1.5, 1); D.beginPath(); D.arc(x + sx * f, y + sy * f, R0, 0, TAU); const g = D.createRadialGradient(x, y, 0, x, y, R0); g.addColorStop(0, '#02060f'); g.addColorStop(.6, '#040d1f'); g.addColorStop(1, '#0a2444'); D.fillStyle = g; D.fill(); }
  for (let k = Math.min(9, n); k >= from; k--) put(layers[k - 1], k, base * q(k) * OUT);
}
