const DATA = JSON.parse(document.getElementById('data').textContent);
const FORK = 2, LAST = 9, OTHER = { 君主: '统帅', 统帅: '君主' };
const INKS = i => i < 4 ? '#1b2438' : '#e6eef0';
const book = document.getElementById('book'), map = document.getElementById('map'), hint = document.getElementById('hint');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- 版面 ---------- */
let W, H, M, VX, VY, R, tall, sheets = [];
const X = (road, i) => i <= FORK ? 0 : (road === '君主' ? -1 : 1) * R * .66 * (1 - (i - FORK - 1) / (LAST - FORK - 1));
const Y = (road, i) => X(road, i) * .5; // 两个洞口一高一低
const holesOf = i => i === LAST ? [] : i === FORK ? [[-R * .66, -R * .33, R * .55], [R * .66, R * .33, R * .55]] : [[0, 0, i > FORK ? R * .84 : R]];
const sideAt = (road, i) => { // 另一条路的洞口：越往里离得越近
  const r = R * .24, t = (i - 3) / 5, d = R * .84 + r * (1.55 - 1.75 * t), a = tall ? (road === '君主' ? .1 : -.1) * 0 + (road === '君主' ? .75 : -.75) : (road === '君主' ? .62 : -.62);
  return [Math.cos(a) * d, Math.sin(a) * d, r];
};

function paint(road, i) {
  const dpr = Math.min(devicePixelRatio || 1, 1.5), cv = document.createElement('canvas'), c = cv.getContext('2d');
  cv.width = (W + 2 * M) * dpr; cv.height = (H + 2 * M) * dpr;
  Object.assign(cv.style, { left: -M + 'px', top: -M + 'px', width: W + 2 * M + 'px', height: H + 2 * M + 'px' });
  c.scale(dpr, dpr); c.translate(M + VX, M + VY); // 原点在洞口中心
  seed = i * 97 + (road === '统帅' ? 5000 : 11);
  const x0 = -VX - M, y0 = -VY - M, w = W + 2 * M, h = H + 2 * M, blue = i > 3, ink = INKS(i), far = Math.hypot(w, h) * .62;
  const holes = holesOf(i), hr = i === LAST ? R : holes[0][2];
  // 纸
  c.fillStyle = blue ? '#dfe6e6' : PAPER[i]; c.fillRect(x0, y0, w, h);
  if (i === 3 || blue) { // 刷上去的感光液，四边露出纸和刷痕
    c.fillStyle = blue ? PAPER[i] : '#8fb0c1';
    const l = -VX + 10, r = W - VX - 10;
    for (let k = 0; k < (blue ? 230 : 90); k++) {
      const y = -VY + 12 + (H - 24) * (blue ? k / 230 : rnd()), t = 6 + rnd() * 16;
      c.globalAlpha = blue ? .5 + rnd() * .5 : .05 + rnd() * .09;
      stroke(c, [0, .2, .5, .8, 1].map((q, n) => [l + jit(16) + (r - l + jit(16)) * q, y + jit(3)]), t * 2.2);
    }
    if (blue) { c.globalAlpha = .9; c.fillRect(l + 26, -VY + 30, r - l - 52, H - 60); }
    c.globalAlpha = 1;
  }
  // 光：由中心照过来，边缘沉下去
  const vg = c.createRadialGradient(0, 0, hr * .9, 0, 0, far);
  vg.addColorStop(0, blue ? 'rgb(120 178 214 / .3)' : 'rgb(255 255 255 / .55)'); vg.addColorStop(.35, 'rgb(20 50 90 / 0)'); vg.addColorStop(1, blue ? 'rgb(2 10 28 / .62)' : 'rgb(24 48 84 / .3)');
  c.fillStyle = vg; c.fillRect(x0, y0, w, h);
  c.fillStyle = c.createPattern(grain, 'repeat'); c.fillRect(x0, y0, w, h);
  c.fillStyle = c.strokeStyle = ink; c.lineCap = 'round';

  const side = road && i < LAST ? sideAt(road, i) : null, tag = side && [side[0] + (tall ? 0 : side[2] * .3), road === '君主' ? side[1] + side[2] + 36 : side[1] - side[2] - 34];
  const open = tall ? (x, y) => y < H * .54 - VY && Math.abs(x) < W : (x, y) => x > -VX + W * .43 + Math.sin(y * .02) * 14;
  const clear = (x, y) => open(x, y) && !(side && (Math.hypot(x - side[0], y - side[1]) < side[2] + 12 || Math.abs(x - tag[0]) < 58 && Math.abs(y - tag[1]) < 44));
  const free = (x, y, pad = 0) => holes.every(([a, b, r]) => Math.hypot(x - a, y - b) > r + pad) && (i !== LAST || Math.hypot(x, y) > R + pad);
  const inside = (x, y) => x > x0 && x < -x0 + w && y > y0 && y < y0 + h;
  const facing = (x, y) => { const q = holes.length > 1 ? (x < 0 ? holes[0] : holes[1]) : [0, 0]; return Math.atan2(q[1] - y, q[0] - x); };

  // 铅笔辅助线
  c.save(); c.globalAlpha = blue ? .2 : .3; c.strokeStyle = blue ? ink : '#5a6270';
  for (const [a, b, r] of holes.length ? holes : [[0, 0, R]]) { for (const g of [1.07, 1.42]) { c.lineWidth = .8; c.beginPath(); c.arc(a + jit(2), b + jit(2), r * g, jit(1), TAU + jit(.4)); c.stroke(); } }
  for (let k = 0; k < 8; k++) { const a = k * TAU / 8 + .2; thin(c, [[Math.cos(a) * hr * 1.03, Math.sin(a) * hr * 1.03], [Math.cos(a) * hr * 2.6, Math.sin(a) * hr * 2.6]], .6); }
  c.restore();
  // 刻线：顺着球面的弧，离光越远越密
  c.save();
  for (let r = hr * 1.1, k = 0; r < far * 1.15; r += Math.max(2.6, 9 - k * .07), k++) for (let a = rnd(); a < TAU + 1;) {
    const len = .05 + rnd() * .3, q = r + jit(1.2), pts = []; for (let t = 0; t <= 6; t++) pts.push([Math.cos(a + len * t / 6) * q, Math.sin(a + len * t / 6) * q]);
    if (inside(...pts[3]) && free(...pts[3], 8) && free(...pts[0], 6) && free(...pts[6], 6)) { c.globalAlpha = (clear(...pts[3]) ? 1 : .35) * (blue ? .16 : .06 + Math.min(.26, k * .004)); stroke(c, pts, .8 + rnd() * .8); }
    a += len + .02 + rnd() * .09;
  }
  c.restore();
  // 洞口的排线
  for (const [a, b, r] of holes) for (let k = 0; k < r * 1.5; k++) { const t = rnd() * TAU, l = 4 + rnd() * rnd() * 34; c.globalAlpha = .55; seg(c, a + Math.cos(t) * r * .99, b + Math.sin(t) * r * .99, a + Math.cos(t + .02) * (r + l), b + Math.sin(t + .02) * (r + l), 1, .4); }
  c.globalAlpha = .92;

  const u = Math.max(9, R * .062); // 人的高度
  const rings = (from, to, gap, step, fn) => { for (let r = from, k = 0; r < to; r += gap, k++) { const n = Math.floor(TAU * r / step); for (let j = 0; j < n; j++) { const a = (j + (k % 2) / 2) / n * TAU, x = Math.cos(a) * r, y = Math.sin(a) * r; if (inside(x, y) && clear(x, y) && free(x, y, u * .5)) fn(x, y, a, r, k, j); } } };
  const key = road ? road + (9 - i) : String(9 - i);
  const art = {
    9() { rings(hr * 1.18, far, u * 2.5, u * 2.3, (x, y, a, r) => { if (rnd() < .42) return; const near = rnd() < 1.5 - r / hr * .55; x += jit(u); y += jit(u); if (free(x, y, u * 1.3)) person(c, x, y, facing(x, y) + (near ? jit(.15) : jit(2.6)), u * (1 + jit(.15)), { light: facing(x, y) }); }); },
    8() { rings(hr * 1.14, far, u * 2, u * 1.35, (x, y) => { if (rnd() < .12) return; person(c, x + jit(u * .3), y + jit(u * .3), facing(x, y) + jit(.06), u * (1 + jit(.08)), { shadow: 1.6 }); }); },
    7() {
      for (const [a, b, r] of holes) for (let k = 0; k < 34; k++) { const t = k / 34 * TAU, x = a + Math.cos(t) * r * 1.42, y = b + Math.sin(t) * r * 1.42; if (free(x, y, u * 1.4) && clear(x - u * 2.4, y) && !holes.some(([p, q, z], n) => Math.abs(x - p) < 62 && Math.abs(y - (n ? q - z - 42 : q + z + 42)) < 52) && (tall ? Math.abs(x) > u * 2.4 : true)) person(c, x, y, t + Math.PI, u * 1.2, { lance: true, shadow: 1.8 }); }
      rings(hr * 3.1, far, u * 2, u * 1.4, (x, y) => person(c, x, y, facing(x, y), u, { shadow: 1.5 }));
    },
    君主6() {
      const wall = hr * 1.62;
      rings(hr * 1.16, wall * .93, u * 1.9, u * 1.7, (x, y) => person(c, x, y, facing(x, y), u * 1.15, { kneel: true, bow: jit(.3), shadow: 1.5 }));
      for (let k = 0; k < 96; k++) { const a = k / 96 * TAU, g = k % 2 ? 0 : u * .8, a2 = (k + 1) / 96 * TAU, p = (q, r) => [Math.cos(q) * r, Math.sin(q) * r]; if (!clear(...p(a, wall))) continue; seg(c, ...p(a, wall + g + u), ...p(a2, wall + g + u), 1.7); seg(c, ...p(a2, wall + u), ...p(a2, wall + u * 1.8), 1.7); seg(c, ...p(a, wall), ...p(a2, wall), 1.7); for (let q = 0; q < 4; q++) seg(c, ...p(a + q * .016, wall + 2), ...p(a + q * .016, wall + u), .9); }
      for (let k = 0; k < 26; k++) { const a0 = k / 26 * TAU, tilt = rnd() * TAU; for (let q = 0; q < 26; q++) { const r = wall + u * 3 + rnd() * hr * .95, a = a0 + jit(.1), x = Math.cos(a) * r, y = Math.sin(a) * r; if (clear(x, y)) seg(c, x, y, x + Math.cos(tilt) * u * 2.2, y + Math.sin(tilt) * u * 2.2, 1.1, .8); } }
    },
    君主5() { // 人排成政令的字行
      for (let y = y0; y < y0 + h; y += u * 2.7) for (let x = x0; x < x0 + w;) { const word = 2 + rnd() * 6; for (let k = 0; k < word; k++, x += u * .72) if (clear(x, y) && free(x, y, u * 1.2)) person(c, x, y + jit(1.2), -Math.PI / 2 + (rnd() < .3 ? jit(.7) : 0), u * (1 + jit(.25)), { kneel: rnd() < .25, shadow: 1.1, light: facing(x, y) }); x += u * 1.5; }
    },
    君主4() { // 万物都被号令弯开
      for (let k = 0; k < 520; k++) { let x = x0 + rnd() * w, y = y0 + rnd() * h, pts = []; for (let t = 0; t < 26; t++) { const r = Math.hypot(x, y), g = Math.pow(hr / r, 2.2) * 2.1, vx = Math.sin(y * .003) * .2 + x / r * g - y / r * g * .9, vy = 1 + y / r * g + x / r * g * .9, l = Math.hypot(vx, vy); if (!free(x, y, 9) || !clear(x, y)) break; pts.push([x, y]); x += vx / l * 7; y += vy / l * 7; } if (pts.length > 5) { c.globalAlpha = .35 + rnd() * .6; stroke(c, pts, 1 + rnd() * 1.7); } }
      c.globalAlpha = .95; rings(hr * 1.3, hr * 1.9, u * 5, u * 5, (x, y) => person(c, x, y, facing(x, y) + .5, u * 1.1, { bow: .5, shadow: 2 }));
    },
    君主3() { rings(hr * 1.15, far, u * 1.75, u * 1.25, (x, y, a, r) => person(c, x, y, a + Math.PI, u * 1.1, { bow: 1.25 + jit(.12), shadow: 1.3 })); },
    君主2() { rings(hr * 1.4, far, u * 2.6, u * 2.3, (x, y, a) => { const q = a + jit(.25); person(c, x, y, a + Math.PI + jit(.5), u * 1.1, { shadow: 1.4, string: rnd() < .75 && [Math.cos(q) * hr, Math.sin(q) * hr] }); }); },
    君主1() {
      for (const [g, n, l] of [[1.03, 72, .5], [1.6, 96, .42], [2.12, 120, .36]]) for (let k = 0; k < n; k++) { const a = k / n * TAU, d = Math.PI / n, r1 = hr * g, r2 = hr * (g + l * (k % 4 ? k % 2 ? .45 : .68 : 1)), p = (q, r) => [Math.cos(q) * r, Math.sin(q) * r]; if (!clear(...p(a, r1))) continue; seg(c, ...p(a - d, r1), ...p(a, r2), 1.5, .3); seg(c, ...p(a + d, r1), ...p(a, r2), 1.5, .3); for (let q = 1; q < 5; q++) seg(c, ...p(a + d * (1 - q / 5), r1), ...p(a + d * (1 - q / 5) * .3, r1 + (r2 - r1) * .7), .8, .2); if (k % 4 === 0) { c.beginPath(); c.arc(...p(a, r2 + 4), 2.6, 0, TAU); c.fill(); } }
    },
    统帅6() { let prev = null; rings(hr * 1.2, far, u * 2.5, u * 1.5, (x, y, a, r, k, j) => { if (Math.floor(a * r / (u * 9)) % 3 === 2 || Math.floor((r - hr) / (u * 7.5)) % 2 && k % 3 === 2) { prev = null; return; } const q = person(c, x, y, a + Math.PI, u * 1.05, { shadow: 1.1 }); if (prev && Math.hypot(prev[0] - q[0], prev[1] - q[1]) < u * 2.2) thin(c, [prev, [(prev[0] + q[0]) / 2 + Math.cos(a) * 4, (prev[1] + q[1]) / 2 + Math.sin(a) * 4], q], .9); prev = q; }); },
    统帅5() { // 九种初级战术的草图
      for (let k = 0; k < 9; k++) {
        const a = -Math.PI / 2 + k / 9 * TAU + .2, q = hr * (tall ? 1.3 : 1.36), x = Math.cos(a) * q * 1.12, y = Math.sin(a) * q, s = u * 1.35; c.save(); c.translate(x, y); c.rotate(jit(.12));
        if (clear(x, y)) [
          () => { for (const t of [-1, 0, 1]) { block(c, t * s * 1.3, s, 0, s, s * .5, 1); arrow(c, [[t * s * 1.3, s * .5], [t * s * .9, -s * .4], [t * s * .3, -s * 1.5]]); } },
          () => { for (let t = -3; t <= 3; t++) block(c, Math.sin(t * .42) * s * 2, -Math.cos(t * .42) * s * 1.6 + s, t * .42, s * .7, s * .45, 1); },
          () => { block(c, 0, 0, 0, s * 1.6, s * 1.6, 0); seg(c, -s * .5, 0, s * .5, 0, 3); seg(c, 0, -s * .5, 0, s * .5, 3); },
          () => { for (let t = 0; t < 8; t++) seg(c, 0, 0, Math.cos(t * TAU / 8) * s * 1.6, Math.sin(t * TAU / 8) * s * 1.6, 1.6); },
          () => { for (let t = 0; t < 4; t++) block(c, 0, (t - 1.5) * s * .75, 0, s * 1.8 - t * 6, s * .4, t % 2); },
          () => { for (let t = 0; t < 4; t++) block(c, (t - 1.5) * s, Math.sin(t * 1.4) * s * .5, .2, s * .6, s * .4, 1); arrow(c, [[-s * 2, s * 1.2], [0, s * 1.6], [s * 2, s * .9]]); },
          () => { for (let t = 0; t < 3; t++) thin(c, Array.from({ length: 14 }, (_, n) => [(n - 7) * s * .3, (t - 1) * s * .6 + Math.sin(n + t) * 3]), 1.2); arrow(c, [[0, s * 1.6], [0, 0], [0, -s * 1.7]]); },
          () => { for (let t = 1; t < 5; t++) { c.lineWidth = 1.1; c.beginPath(); c.arc(0, 0, t * s * .36, 0, TAU); c.stroke(); } },
          () => { block(c, -s, 0, 0, s, s * .6, 1); block(c, s, 0, 0, s, s * .6, 0); arrow(c, [[-s, -s * .6], [0, -s * 1.3], [s, -s * .6]]); arrow(c, [[s, s * .6], [0, s * 1.3], [-s, s * .6]]); },
        ][k]();
        c.restore();
      }
      rings(hr * 1.85, far, u * 1.9, u * 1.3, (x, y, a, r) => { if (Math.floor(a * r / (u * 8)) % 4) person(c, x, y, a + Math.PI, u * .9, { shadow: 1 }); });
    },
    统帅4() { // 军气
      rings(hr * 1.5, far, u * 6.5, u * 6, (x, y, a) => { block(c, x, y, a + Math.PI / 2, u * 3.6, u * 1.5, 1); for (let k = 0; k < 9; k++) { const o = jit(u * 1.8), pts = []; for (let t = 0; t < 12; t++) { const r = -u - t * u * .33, s = o + Math.sin(t * .8 + k) * t * .7; pts.push([x + Math.cos(a) * r - Math.sin(a) * s, y + Math.sin(a) * r + Math.cos(a) * s]); } if (pts.every(p => free(...p, 3))) { c.globalAlpha = .7; stroke(c, pts, 1.3); c.globalAlpha = .92; } } });
    },
    统帅3() { rings(hr * 1.22, far, u * 3, u * 3.4, (x, y, a, r, k, j) => { block(c, x, y, a + Math.PI / 2, u * 2.3, u * 1.15, (j + k) % 3); if (k % 3 === 2 && j % 3 === 0) arrow(c, [[x, y], [x - Math.cos(a - .1) * u * 2.5, y - Math.sin(a - .1) * u * 2.5], [x - Math.cos(a) * u * 5, y - Math.sin(a) * u * 5]], 2.4); }); },
    统帅2() {
      for (let k = 0; k < 24; k++) { const pts = []; for (let t = 0; t <= 200; t++) { const a = t / 200 * TAU, r = hr * (1.1 + k * .085) * (1 + .1 * Math.sin(a * 3 + 1) + .06 * Math.sin(a * 5 + k * .12)); pts.push([Math.cos(a) * r, Math.sin(a) * r]); } for (let t = 0; t < 200; t += 5) { const q = pts.slice(t, t + 6); if (q.every(p => clear(...p) && free(...p, 5))) { c.globalAlpha = k % 4 ? .5 : .95; stroke(c, q, k % 4 ? 1.1 : 2.2); } } }
      c.globalAlpha = 1; rings(hr * 1.4, far, u * 7, u * 8, (x, y, a) => { c.save(); c.fillStyle = PAPER[i]; c.beginPath(); c.arc(x, y, u * 1.7, 0, TAU); c.fill(); c.restore(); block(c, x, y, a + 1.57, u * 2.4, u * 1.2, 1); });
    },
    统帅1() { for (let k = 0; k < 2600; k++) { const a = rnd() * TAU, r = hr * 1.05 + Math.pow(rnd(), 1.3) * far * .8, x = Math.cos(a) * r, y = Math.sin(a) * r, t = a + Math.PI - .55 + jit(.12), l = u * (1.4 + rnd() * 2.6), x2 = x + Math.cos(t) * l, y2 = y + Math.sin(t) * l; if (clear(x, y) && inside(x, y) && free(x2, y2, 2) && free((x + x2) / 2, (y + y2) / 2, 2)) { c.globalAlpha = .4 + rnd() * .6; seg(c, x, y, x2, y2, 1 + rnd() * 1.6, .5); } } },
    0() {
      rings(R * 1.18, far, u * 1.8, u * 1.35, (x, y, a, r) => { c.globalAlpha = Math.max(.2, 1.35 - r / R * .45); person(c, x, y, a + Math.PI, u, { kneel: true, bow: road === '君主' ? .4 : -.4, shadow: 3 }); });
      const gl = c.createRadialGradient(0, 0, R * .9, 0, 0, R * 1.9); gl.addColorStop(0, 'rgb(214 140 40 / .55)'); gl.addColorStop(.4, 'rgb(120 60 40 / .22)'); gl.addColorStop(1, 'rgb(40 20 40 / 0)'); c.save(); c.globalAlpha = 1; c.globalCompositeOperation = 'screen'; c.fillStyle = gl; c.fillRect(x0, y0, w, h); c.restore(); c.globalAlpha = 1;
      c.save(); cut(c, [0, 0, R]); c.clip(); c.fillStyle = '#d9a742'; c.fillRect(-R * 1.1, -R * 1.1, R * 2.2, R * 2.2);
      const s = R * .36; for (let y = -R * 1.2; y < R * 1.2; y += s) for (let x = -R * 1.2; x < R * 1.2; x += s) { c.save(); c.translate(x + jit(s * .12) + (Math.round(y / s) % 2) * s * .4, y + jit(s * .08)); c.rotate(jit(.09)); const g = c.createLinearGradient(0, 0, s, s); g.addColorStop(0, `hsl(${41 + jit(2)} 70% ${59 + jit(3)}%)`); g.addColorStop(1, `hsl(${42 + jit(2)} 74% ${63 + jit(3)}%)`); c.fillStyle = g; c.fillRect(-6, -6, s * 1.25, s * 1.25); c.fillStyle = 'rgb(255 240 190 / .35)'; c.fillRect(0, 0, s + 5, 1.2); c.restore(); }
      for (let k = 0; k < 150; k++) { c.fillStyle = rnd() < .6 ? 'rgb(120 72 10 / .3)' : 'rgb(255 246 210 / .5)'; const a = rnd() * TAU, r = Math.sqrt(rnd()) * R, t = rnd() * TAU, l = 6 + rnd() * 40; seg(c, Math.cos(a) * r, Math.sin(a) * r, Math.cos(a) * r + Math.cos(t) * l, Math.sin(a) * r + Math.sin(t) * l, 1, 2); }
      c.fillStyle = PAPER[9]; for (let k = 0; k < 110; k++) { const a = rnd() * TAU, r = R * (1 - rnd() * rnd() * .09); c.beginPath(); for (let q = 0; q < 6; q++) c.lineTo(Math.cos(a) * r + jit(5), Math.sin(a) * r + jit(5)); c.fill(); }
      c.fillStyle = c.createPattern(grain, 'repeat'); c.fillRect(-R * 1.1, -R * 1.1, R * 2.2, R * 2.2); c.restore();
    },
  };
  (art[key] ?? art[9 - i])();
  c.globalAlpha = 1;

  // 裁洞：纸的厚度，投在后面一层的影子，和从里面漏出来的一点金光
  for (const q of holes) {
    c.save(); c.globalCompositeOperation = 'destination-out'; cut(c, q); c.fillStyle = '#000'; c.fill(); c.restore();
    c.save(); cut(c, q); c.clip(); const g = c.createRadialGradient(q[0] - q[2] * .05, q[1] - q[2] * .07, q[2] * .78, q[0], q[1], q[2] * 1.03); g.addColorStop(0, 'rgb(3 12 30 / 0)'); g.addColorStop(1, 'rgb(3 12 30 / .62)'); c.fillStyle = g; c.fillRect(q[0] - q[2] * 1.2, q[1] - q[2] * 1.2, q[2] * 2.4, q[2] * 2.4); c.restore();
    cut(c, q, .6); c.lineWidth = 2.4; c.strokeStyle = blue ? '#c9d8dc' : '#fbfcfa'; c.stroke();
    cut(c, q, 2.2); c.lineWidth = .8; c.strokeStyle = blue ? 'rgb(3 12 30 / .7)' : 'rgb(27 36 56 / .55)'; c.stroke();
  }
  return cv;
}

/* ---------- 组装 ---------- */
const place = (e, x, y) => { e.style.left = VX + x + 'px'; e.style.top = VY + y + 'px'; return e; };

function build() {
  W = document.documentElement.clientWidth; H = document.documentElement.clientHeight; tall = H > W; M = Math.max(W * .1, 60);
  [VX, VY, R] = tall ? [W * .5, H * .28, Math.min(W * .37, H * .22)] : [W * .7, H * .5, Math.min(H * .37, W * .235)];
  sheets = [];
  for (const g of document.querySelectorAll('.group')) g.replaceChildren();
  for (const [road, from, to] of [['', 0, FORK], ['君主', 3, LAST], ['统帅', 3, LAST]]) for (let i = from; i <= to; i++) {
    const s = DATA[road || '君主'][9 - i], div = el('section', 'sheet');
    div.style.cssText = `z-index:${20 - i};transform-origin:${VX}px ${VY}px;--ink:${INKS(i)}`;
    const cv = paint(road, i); div.append(cv);
    const t = el('div', 'text', `<p class="seq">序列${9 - i}</p><h1>${s.name}</h1>${s.en ? `<p class="en" lang="en">${s.en}</p>` : ''}${s.html}`);
    Object.assign(t.style, tall ? { left: '1.25rem', right: '1.25rem', top: H * .54 + 'px', bottom: '7rem' } : { left: 'clamp(1.25rem, 5vw, 5rem)', width: W * .335 + 'px', top: Math.max(24, H * .08) + 'px', maxHeight: H * .92 - 150 + 'px' });
    const extra = [];
    if (i === FORK) ['君主', '统帅'].forEach((n, k) => {
      const x = (k ? 1 : -1) * R * .66, y = x / 2, b = place(el('button', 'hole'), x - R * .55, y - R * .55); b.style.width = b.style.height = R * 1.1 + 'px'; b.ariaLabel = '走进' + n; b.onclick = () => enter(n);
      const l = place(el('button', 'name', n), x, k ? y - R * .55 - (tall ? 40 : 62) : y + R * .55 + (tall ? 12 : 26)); l.onclick = b.onclick; extra.push(b, l);
    });
    else if (i < LAST) { const r = holesOf(i)[0][2], b = place(el('button', 'hole'), -r, -r); b.style.width = b.style.height = r * 2 + 'px'; b.ariaLabel = '往里走'; b.onclick = () => go(at + 1); extra.push(b); }
    const edge = cv.getContext('2d').getImageData(3, cv.height >> 1, 1, 1).data; cv.style.boxShadow = `0 0 0 30vmax rgb(${edge[0]} ${edge[1]} ${edge[2]})`;
    div.append(...extra, t);
    document.getElementById('g' + road).append(div);
    sheets.push({ road, i, div, cv, t, extra });
  }
  for (const s of sheets) if (s.i > FORK && s.i < LAST) { // 从旁边的小洞口看见另一条路
    const o = sheets.find(q => q.road === OTHER[s.road] && q.i === s.i), [x, y, r] = sideAt(s.road, s.i), c = s.cv.getContext('2d'), k = o.cv.width / (W + 2 * M), z = r * 2 / (R * 2.7);
    const src = document.createElement('canvas'); src.width = o.cv.width; src.height = o.cv.height; src.getContext('2d').drawImage(o.cv, 0, 0); s.side = { x, y, r, src, k, z };
  }
  for (const s of sheets) if (s.side) {
    const { x, y, r, src, k } = s.side, c = s.cv.getContext('2d'), a = R * 1.35;
    c.save(); cut(c, [x, y, r]); c.fillStyle = '#e2b04a'; c.fill(); c.clip(); c.drawImage(src, (M + VX - a) * k, (M + VY - a) * k, a * 2 * k, a * 2 * k, x - r, y - r, r * 2, r * 2); c.restore();
    cut(c, [x, y, r], .5); c.lineWidth = 2.4; c.strokeStyle = s.i > 3 ? '#c9d8dc' : '#fbfcfa'; c.stroke();
    const o = OTHER[s.road], b = place(el('button', 'hole'), x - r, y - r); b.style.width = b.style.height = r * 2 + 'px'; b.ariaLabel = '去' + o; b.onclick = () => cross(o);
    const l = place(el('button', 'name', `${o}<small>${DATA[o][9 - s.i].name}</small>`), x + (tall ? 0 : r * .3), s.road === '君主' ? y + r + 8 : y - r - 62); l.style.fontSize = '1.35rem'; l.onclick = b.onclick;
    s.div.append(b, l); s.extra.push(b, l); delete s.side;
  }
  for (const s of sheets) s.cv.getContext('2d');
  drawMap(); paintFrame();
}

/* ---------- 走动 ---------- */
let pos = 0, at = 0, road = null, raf = 0, last = 0, idle = 0, camX = 0;
const wanted = () => X(road ?? '君主', at);
function enter(n) { road = n; go(FORK + 1); }
function cross(n) { road = n; settle(); }
function go(i, n) {
  if (n) road = n;
  if (i < 0) { if (at === 0 && pos < .05) location.href = document.getElementById('out').href; return; }
  if (i > FORK && !road) { at = FORK; bump(); return settle(); }
  at = Math.max(0, Math.min(LAST, i)); settle();
}
let push = 0; const bump = () => { push = .1; };
function settle() { if (calm) { pos = at; camX = wanted(); } last = 0; if (!raf) raf = requestAnimationFrame(step); drawMap(); }
function step(now) {
  raf = 0; const dt = Math.min(.05, last ? (now - last) / 1000 : .016); last = now;
  const k = 1 - Math.exp(-dt * 4.2), goal = at + push; push *= Math.exp(-dt * 6); if (push < .002) push = 0;
  pos += (goal - pos) * k; camX += (wanted() - camX) * (1 - Math.exp(-dt * 5));
  if (Math.abs(at - pos) < .002 && !push && Math.abs(wanted() - camX) < .3) { pos = at; camX = wanted(); if (at <= FORK) { road = null; drawMap(); } } else raf = requestAnimationFrame(step);
  paintFrame();
  if (!raf && performance.now() < until) raf = requestAnimationFrame(step);
}
let front = null, upper = null, until = 0;
function paintFrame() {
  const scale = d => 1 / (1 + .5 * d), mid = VX - camX * scale(FORK - pos), through = pos > FORK + .3 && road, now = performance.now();
  const want = through ? road : null;
  if (want !== front) { // 换景：新的盖在旧的上面显影，旧的留到显影结束
    upper = want ?? OTHER[front]; front = want; until = calm ? 0 : now + 450;
    if (!calm) document.getElementById("g" + upper).animate([{ opacity: 0 }, { opacity: 1 }], 450);
  }
  const busy = now < until;
  for (const n of ['君主', '统帅']) {
    const g = document.getElementById('g' + n);
    g.style.visibility = through && n !== road && !busy ? 'hidden' : 'visible'; g.dataset.off = g.style.visibility === 'hidden' ? 1 : '';
    g.style.zIndex = n === upper ? 2 : 1;
    g.style.clipPath = through || busy && n !== upper ? 'none' : n === '君主' ? `inset(0 ${Math.max(0, W - mid)}px 0 0)` : `inset(0 0 0 ${Math.max(0, mid)}px)`;
  }
  document.getElementById('g').style.zIndex = 3;
  for (const s of sheets) {
    const d = s.i - pos, k = scale(d), shown = d > -.98 && !(s.road && document.getElementById('g' + s.road).dataset.off), live = Math.abs(d) < .3 && (!s.road || s.road === road);
    s.div.style.visibility = shown ? 'visible' : 'hidden';
    // 字印在纸上：不单独变淡，只被前面的纸遮住；看不见时才卷回开头
    const under = busy && s.road && s.road !== upper ? Math.max(0, 1 - (now - until + 450) / 140) : 1, seen = shown ? Math.min(1, Math.max(0, (1 - d) * 5)) * under : 0;
    s.t.style.opacity = seen; if (!seen && s.t.scrollTop) s.t.scrollTop = 0;
    if (!shown) { s.t.inert = true; continue; }
    s.div.style.transform = `translate(${(X(s.road, s.i) - camX) * k}px, ${(Y(s.road, s.i) - camX * .5) * k}px) scale(${k})`;
    s.div.style.opacity = d < -.25 ? Math.max(0, 1 - (-d - .25) / .6) : 1;
    for (const e of [s.t, ...s.extra]) { e.style.pointerEvents = live ? 'auto' : 'none'; e.inert = !live; if (e.classList.contains('name')) e.style.opacity = Math.max(0, 1 - Math.abs(d) * 2.6); }
  }
  map.classList.toggle('dark', pos > 3.45);
}

function drawMap() {
  const w = map.clientWidth, h = map.clientHeight, y = (n, i) => i <= FORK ? h / 2 : h / 2 + (n === '君主' ? -1 : 1) * h * .36 * Math.sin(Math.PI * Math.min(1, (LAST - i) / (LAST - FORK)) * .62) * (i === FORK + 1 ? .8 : 1);
  const line = n => 'M' + Array.from({ length: 10 }, (_, i) => `${i / 9 * w} ${y(n, i)}`).join('L');
  map.querySelectorAll('svg, button').forEach(e => e.remove());
  map.insertAdjacentHTML('afterbegin', `<svg aria-hidden="true"><path d="${line('君主')}"/><path d="${line('统帅')}"/></svg>`);
  for (const n of ['君主', '统帅']) for (let i = 0; i < 10; i++) {
    if (n === '统帅' && (i <= FORK || i === LAST)) continue;
    const b = el('button', i === LAST ? 'heart' : ''); b.style.left = i / 9 * w + 'px'; b.style.top = y(n, i) + 'px'; b.ariaLabel = (i > FORK && i < LAST ? n + ' ' : '') + '序列' + (9 - i);
    if (i === at && (i <= FORK || i === LAST || n === road)) b.setAttribute('aria-current', 'step');
    b.onclick = () => go(i, i > FORK && i < LAST ? n : i === LAST ? road ?? n : null); map.append(b);
  }
  hint.textContent = at === 0 ? '滚动，或者点洞口，往里走' : at === FORK ? '路在这里分开，选一个洞口' : '';
}

let sum = 0, lock = 0, inText = 0;
addEventListener('wheel', e => {
  e.preventDefault();
  const t = e.target.closest?.('.text');
  if (t && t.scrollHeight > t.clientHeight + 2) { const b = t.scrollTop; t.scrollTop += e.deltaY; if (t.scrollTop !== b) { inText = performance.now(); return; } if (performance.now() - inText < 260) { inText = performance.now(); return; } }
  const now = performance.now(); if (now - idle > 220) sum = 0; idle = now; if (now < lock) return;
  sum += e.deltaY; if (Math.abs(sum) > 50) { go(at + Math.sign(sum)); sum = 0; lock = now + 420; }
}, { passive: false });
addEventListener('keydown', e => { const d = { ArrowDown: 1, ArrowRight: 1, PageDown: 1, ArrowUp: -1, ArrowLeft: -1, PageUp: -1 }[e.key]; if (!d) return; e.preventDefault(); if (at === FORK && !road && /Left|Right/.test(e.key)) return enter(d < 0 ? '君主' : '统帅'); go(at + d); });
let ty = null, tt = null, ts = 0; addEventListener('touchstart', e => { ty = e.touches[0].clientY; tt = e.target.closest?.('.text'); ts = tt?.scrollTop; }, { passive: true });
addEventListener('touchend', e => { const d = ty - e.changedTouches[0].clientY; if (Math.abs(d) > 45 && !(tt && Math.abs(tt.scrollTop - ts) > 2)) go(at + Math.sign(d)); });
let rs; addEventListener('resize', () => { clearTimeout(rs); rs = setTimeout(() => { build(); camX = wanted(); paintFrame(); }, 200); });
build();
