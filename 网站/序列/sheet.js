// 一张带洞口的纸。球面里看到的第一张和隧道里的每一张都由这里画
const layoutOf = (W, H) => { const tall = H > W; return { W, H, tall, ...(tall ? { VX: W * .5, VY: H * .28, R: Math.min(W * .37, H * .22) } : { VX: W * .7, VY: H * .5, R: Math.min(H * .37, W * .235) }) }; };
const textStyle = ({ W, H, tall }, bottom) => tall ? { left: '1.25rem', right: '1.25rem', top: H * .54 + 'px', bottom: bottom + 24 + 'px' } : { left: 'clamp(1.25rem, 5vw, 5rem)', width: W * .335 + 'px', top: Math.max(24, H * .08) + 'px', maxHeight: H * .92 - bottom - 60 + 'px' };
const inkOf = n => n > 5 ? INK : '#e6eef0';

// 路在这里分成几条，就开几个洞
const splitHoles = (n, R) => n === 2 ? [[-R * .66, -R * .33, R * .55], [R * .66, R * .33, R * .55]]
  : n === 3 ? [[-R * .62, -R * .4, R * .45], [R * .62, -R * .46, R * .45], [0, R * .62, R * .45]]
  : Array.from({ length: n }, (_, k) => { const cols = Math.ceil(n / 2), row = k < cols ? -1 : 1, m = row < 0 ? cols : n - cols, i = row < 0 ? k : k - cols; return [(i - (m - 1) / 2) * R * 1.2, row * R * .58 + (i % 2 ? .05 : -.05) * R, R * (n < 5 ? .46 : .4)]; });

// s: { n 序列, seed, start, road, holes, end, gap, sides }；detail 为 0 时只画纸和洞口
function paintSheet(L, s, k, M, detail = 1) {
  const { W, H, VX, VY, R, tall } = L, cv = document.createElement('canvas'), c = cv.getContext('2d'), n = s.n, blue = n < 6, ink = s.end === 'dark' ? '#8fa6bd' : inkOf(n), paper = s.end === 'dark' ? '#061020' : PAPER[9 - n];
  cv.width = (W + 2 * M) * k; cv.height = (H + 2 * M) * k; Object.assign(cv.style, { left: -M + 'px', top: -M + 'px', width: W + 2 * M + 'px', height: H + 2 * M + 'px' });
  c.scale(k, k); c.translate(M + VX, M + VY); seed = s.seed; c.lineCap = 'round'; // 原点在洞口中心
  const x0 = -VX - M, y0 = -VY - M, w = W + 2 * M, h = H + 2 * M, far = Math.hypot(w, h) * .62, holes = s.holes, many = holes.length > 1, hr = holes.length === 1 ? holes[0][2] : R;
  c.fillStyle = blue ? '#dfe6e6' : paper; c.fillRect(x0, y0, w, h);
  if (n < 7) { // 刷上去的感光液，四边露出纸和刷痕
    c.fillStyle = blue ? paper : '#8fb0c1'; const l = -VX + 10, r = W - VX - 10, m = detail ? blue ? 230 : 90 : 40;
    for (let j = 0; j < m; j++) { const y = -VY + 12 + (H - 24) * (blue ? j / m : rnd()), t = (6 + rnd() * 16) * (detail ? 1 : 3); c.globalAlpha = blue ? .5 + rnd() * .5 : .05 + rnd() * .09; stroke(c, [0, .2, .5, .8, 1].map((q, i) => [l + jit(16) + (r - l + jit(16)) * q, y + jit(3)]), t * 2.2); }
    if (blue) { c.globalAlpha = .9; c.fillRect(l + 26, -VY + 30, r - l - 52, H - 60); } c.globalAlpha = 1;
  }
  const vg = c.createRadialGradient(0, 0, hr * .9, 0, 0, far); vg.addColorStop(0, s.end === 'dark' ? 'rgb(0 0 0 / .4)' : blue ? 'rgb(120 178 214 / .3)' : 'rgb(255 255 255 / .55)'); vg.addColorStop(.35, 'rgb(20 50 90 / 0)'); vg.addColorStop(1, blue ? 'rgb(2 10 28 / .62)' : 'rgb(24 48 84 / .3)'); c.fillStyle = vg; c.fillRect(x0, y0, w, h);
  paperGrain(c); c.fillRect(x0, y0, w, h); c.fillStyle = c.strokeStyle = ink;
  const inside = (x, y) => x > x0 && x < x0 + w && y > y0 && y < y0 + h;
  const free = (x, y, pad = 0) => holes.length ? holes.every(([a, b, r]) => Math.hypot(x - a, y - b) > r + pad) : s.end !== 'gold' || Math.hypot(x, y) > R + pad;
  const open = tall ? (x, y) => y < H * .54 - VY - 14 && Math.abs(x) < W : (x, y) => x > -VX + W * .43 + Math.sin(y * .02) * 14;
  const clear = (x, y) => open(x, y) && !(s.sides ?? []).some(q => Math.hypot(x - q.x, y - q.y) < q.r + 12 || Math.abs(x - q.lx) < q.half + 10 && Math.abs(y - q.ly) < 36) && !(many && holes.some(([a, b, r]) => Math.abs(x - a) < 70 && Math.abs(y - (b < 0 ? b - r - 24 : b + r + 24)) < 26));
  if (detail) {
    // 顺着球面的弧，离光越远越密
    for (let r = hr * 1.1, i = 0; r < far * 1.1; r += Math.max(3, 9 - i * .07), i++) for (let a = rnd(); a < TAU + 1;) { const l = .05 + rnd() * .3, p = [0, .25, .5, .75, 1].map(t => [Math.cos(a + l * t) * r, Math.sin(a + l * t) * r]); if (inside(...p[2]) && free(...p[0], 6) && free(...p[2], 8) && free(...p[4], 6)) { c.globalAlpha = (clear(...p[2]) ? n < 9 && s.road !== undefined && !s.lord ? .5 : 1 : .4) * (blue ? .16 : .06 + Math.min(.24, i * .004)); stroke(c, p, .8 + rnd() * .8); } a += l + .02 + rnd() * .09; }
    c.save(); c.globalAlpha = blue ? .2 : .3; c.strokeStyle = blue ? ink : PENCIL; for (const [a, b, r] of holes) for (const g of many ? [1.07] : [1.07, 1.42]) { c.lineWidth = .8; c.beginPath(); c.arc(a + jit(2), b + jit(2), r * g, jit(1), TAU + jit(.4)); c.stroke(); } c.restore();
    c.fillStyle = c.strokeStyle = ink; c.globalAlpha = .92; U = Math.max(12, R * .08); FAR = Math.hypot(W - VX, Math.max(VY, H - VY)) + 40; OK = (x, y) => clear(x, y) && inside(x, y) && free(x, y, 6);
    const from = many ? R * 1.12 : hr;
    if (s.gap) redact(c, from);
    else if (s.lord) {
      const u = Math.max(9, R * .062), rings = (a, b, gap, step, fn) => { for (let r = a, i = 0; r < b; r += gap, i++) { const m = Math.floor(TAU * r / step); for (let j = 0; j < m; j++) { const t = (j + (i % 2) / 2) / m * TAU, x = Math.cos(t) * r, y = Math.sin(t) * r; if (inside(x, y) && clear(x, y) && free(x, y, u * .5)) fn(x, y, t, r, i, j); } } };
      const facing = (x, y) => { const q = many ? (x < 0 ? holes[0] : holes[1]) : [0, 0]; return Math.atan2(q[1] - y, q[0] - x); }, art = lordPlates({ c, hr: holes[0]?.[2] ?? R, R, u, far, x0, y0, w, h, holes, tall, clear, free, inside, facing, rings, paper });
      if (n) (art[s.road + n] ?? art[n])(); else rings(R * 1.18, far, u * 1.8, u * 1.35, (x, y, a, r) => { c.globalAlpha = Math.max(.2, 1.35 - r / R * .45); person(c, x, y, a + Math.PI, u, { kneel: true, bow: s.road === '君主' ? .4 : -.4, shadow: 3 }); });
    } else if (n === 9) motif(s.start)(c, from); else drawPlate(c, from, s.road, n, s.start);
    c.globalAlpha = 1;
  }
  if (s.end === 'gold') goldCore(c, R, x0, y0, w, h);
  for (const q of holes) { if (detail) { c.save(); c.translate(q[0], q[1]); c.fillStyle = ink; rimHatch(c, q[2]); c.restore(); } punch(c, q, blue ? '#c9d8dc' : '#fbfcfa'); }
  return cv;
}

function redact(c, r) { // 没写的几层：一行行涂黑
  for (let y = -FAR; y < FAR; y += U * 1.25) for (let x = -FAR; x < FAR;) { const l = U * (1.5 + rnd() * 6); if ([0, .25, .5, .75, 1].every(t => OK(x + l * t, y) && Math.hypot(x + l * t, y) > r * 1.05)) { c.globalAlpha = .75 + rnd() * .2; c.fillRect(x, y - U * .36, l, U * .72); } x += l + U * .5; }
}
function goldCore(c, R, x0, y0, w, h) { // 正中间：贴上去的金箔
  const gl = c.createRadialGradient(0, 0, R * .9, 0, 0, R * 1.9); gl.addColorStop(0, 'rgb(214 140 40 / .55)'); gl.addColorStop(.4, 'rgb(120 60 40 / .22)'); gl.addColorStop(1, 'rgb(40 20 40 / 0)'); c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = gl; c.fillRect(x0, y0, w, h); c.restore();
  c.save(); cut(c, [0, 0, R]); c.clip(); c.fillStyle = '#d9a742'; c.fillRect(-R * 1.1, -R * 1.1, R * 2.2, R * 2.2);
  const s = R * .36; for (let y = -R * 1.2; y < R * 1.2; y += s) for (let x = -R * 1.2; x < R * 1.2; x += s) { c.save(); c.translate(x + jit(s * .12) + (Math.round(y / s) % 2) * s * .4, y + jit(s * .08)); c.rotate(jit(.09)); const g = c.createLinearGradient(0, 0, s, s); g.addColorStop(0, `hsl(${41 + jit(2)} 70% ${59 + jit(3)}%)`); g.addColorStop(1, `hsl(${42 + jit(2)} 74% ${63 + jit(3)}%)`); c.fillStyle = g; c.fillRect(-6, -6, s * 1.25, s * 1.25); c.fillStyle = 'rgb(255 240 190 / .35)'; c.fillRect(0, 0, s + 5, 1.2); c.restore(); }
  for (let k = 0; k < 150; k++) { c.fillStyle = rnd() < .6 ? 'rgb(120 72 10 / .3)' : 'rgb(255 246 210 / .5)'; const a = rnd() * TAU, r = Math.sqrt(rnd()) * R, t = rnd() * TAU, l = 6 + rnd() * 40; seg(c, Math.cos(a) * r, Math.sin(a) * r, Math.cos(a) * r + Math.cos(t) * l, Math.sin(a) * r + Math.sin(t) * l, 1, 2); }
  c.fillStyle = PAPER[9]; for (let k = 0; k < 110; k++) { const a = rnd() * TAU, r = R * (1 - rnd() * rnd() * .09); c.beginPath(); for (let q = 0; q < 6; q++) c.lineTo(Math.cos(a) * r + jit(5), Math.sin(a) * r + jit(5)); c.fill(); }
  paperGrain(c); c.fillRect(-R * 1.1, -R * 1.1, R * 2.2, R * 2.2); c.restore();
}
