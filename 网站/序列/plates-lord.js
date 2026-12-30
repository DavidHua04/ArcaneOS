// 君主和统帅的版画：每一层都是单独画的。e 是这张纸的尺寸和避让规则
const lordPlates = e => {
  const { c, hr, R, u, far, x0, y0, w, h, holes, tall, clear, free, inside, facing, rings, paper } = e;
  return {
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
      c.globalAlpha = 1; rings(hr * 1.4, far, u * 7, u * 8, (x, y, a) => { c.save(); c.fillStyle = paper; c.beginPath(); c.arc(x, y, u * 1.7, 0, TAU); c.fill(); c.restore(); block(c, x, y, a + 1.57, u * 2.4, u * 1.2, 1); });
    },
    统帅1() { for (let k = 0; k < 2600; k++) { const a = rnd() * TAU, r = hr * 1.05 + Math.pow(rnd(), 1.3) * far * .8, x = Math.cos(a) * r, y = Math.sin(a) * r, t = a + Math.PI - .55 + jit(.12), l = u * (1.4 + rnd() * 2.6), x2 = x + Math.cos(t) * l, y2 = y + Math.sin(t) * l; if (clear(x, y) && inside(x, y) && free(x2, y2, 2) && free((x + x2) / 2, (y + y2) / 2, 2)) { c.globalAlpha = .4 + rnd() * .6; seg(c, x, y, x2, y2, 1 + rnd() * 1.6, .5); } } },
  };
};
