// 由干员名单生成地图：路线、站位、朝向、地形
const smooth = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const mix = (a, b, k) => a + (b - a) * k, clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
// 范围图里只出现一次的字符是干员自己；X0 两个都只有一次时，X 是自己
function offsets(grid) {
  const all = grid.join(''), n = ch => all.split(ch).length - 1, self = n('X') === 1 ? 'X' : '0', out = [];
  let sx = 0, sy = 0; grid.forEach((l, y) => { const x = l.indexOf(self); if (x >= 0) { sx = x; sy = y; } });
  grid.forEach((l, y) => [...l].forEach((ch, x) => { if (ch !== ' ') out.push([x - sx, y - sy]); }));
  return out;
}
const turn = ([f, s], [x, y]) => [f * x - s * y, f * y + s * x];
function rangeOf(op) {
  if (op.range) return offsets(op.range);
  const m = op.rangeText.match(/(\d+)x\d+/), R = m ? +m[1] >> 1 : 99, out = [];
  if (R < 99) for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) out.push([x, y]);
  return out;
}
function buildMap(ops, W) {
  const r = rng(11), route = [], posts = [], sweeps = [], isHigh = op => op.stats.可部署位置 === '高台';
  for (let i = 0; i < ops.length;) { const s = [ops[i++]]; if (i < ops.length && isHigh(ops[i]) !== isHigh(s[0])) s.push(ops[i++]); sweeps.push(s); }
  let row = 6, left = true; const go = (c, y) => { let p = route.at(-1); if (!p) { route.push([c, y]); return; } while (p[0] !== c || p[1] !== y) { p = [p[0] + Math.sign(c - p[0]), p[0] === c ? p[1] + Math.sign(y - p[1]) : p[1]]; route.push(p); } };
  go(1, 4);
  for (const s of sweeps) {
    const a = route.at(-1)[0], b = left ? W - 2 - (r() * 1.6 | 0) : 1 + (r() * 1.6 | 0), dir = Math.sign(b - a), span = Math.abs(b - a);
    go(a, row); go(b, row);
    for (const op of s) {
      const high = isHigh(op), k = s.length > 1 ? (high ? .22 + r() * .14 : .66 + r() * .12) : .45 + r() * .2;
      posts.push({ op, high, c: Math.round(a + dir * span * k), r: high ? row + (r() < .72 ? -1 : 1) : row });
    }
    row += 4 + (r() * 2 | 0); left = !left;
  }
  go(route.at(-1)[0], row); go(left ? W - 3 : 2, row); const H = row + 5;
  const on = new Map(route.map(([c, y], i) => [c + ',' + y, i])), high = new Map(), keep = new Set();
  posts.forEach(p => {
    const R = rangeOf(p.op), i = on.get(p.c + ',' + p.r), score = d => R.reduce((n, o) => { const [x, y] = turn(d, o); return n + (on.has((p.c + x) + ',' + (p.r + y)) ? 1 : 0); }, 0);
    p.dir = p.high ? [...DIRS].sort((a, b) => score(b) - score(a))[0] : [route[i - 1][0] - p.c, route[i - 1][1] - p.r];
    p.range = R; p.index = i; p.all = !R.length;
    p.cells = p.all ? [] : R.map(o => { const [x, y] = turn(p.dir, o); return [p.c + x, p.r + y]; });
    const far = p.op.blocks.flatMap(b => b.body.filter(x => x.grid).flatMap(x => offsets(x.grid)));
    [...p.cells, ...far.map(o => { const [x, y] = turn(p.dir, o); return [p.c + x, p.r + y]; })].forEach(c => keep.add(c + ''));
  });
  const free = (c, y) => c >= 0 && c < W && y > 3 && y < H - 2 && !on.has(c + ',' + y);
  posts.filter(p => p.high).forEach(p => { high.set(p.c + ',' + p.r, .56); for (const [x, y] of [[1, 0], [-1, 0], [0, p.r < 0 ? 1 : -1]]) if (r() < .55 && free(p.c + x, p.r + y)) high.set((p.c + x) + ',' + (p.r + y), .56); });
  for (let y = 4; y < H - 2; y++) for (let c = 0; c < W; c++) if (free(c, y) && !keep.has(c + ',' + y) && !on.has(c + ',' + (y - 1)) && r() < .2) high.set(c + ',' + y, .56);
  const top = (c, y) => high.get(c + ',' + y) ?? (on.has(c + ',' + y) ? -.07 : 0);
  posts.forEach(p => { p.y = top(p.c, p.r); });
  return { W, H, route, on, high, posts, top, boxes: dress(W, H, on, high, posts, top) };
}
// 地貌从上往下依次是废城、矿区、雪原、源石地带
const LAND = {
  high: [[.70, .73, .75], [.68, .57, .45], [.74, .80, .86], [.50, .49, .49]], road: [[.38, .41, .44], [.37, .31, .26], [.44, .51, .58], [.27, .26, .27]],
  floor: [[.59, .62, .64], [.58, .48, .38], [.70, .76, .82], [.37, .36, .37]], side: [[.60, .63, .65], [.54, .44, .35], [.66, .72, .78], [.36, .35, .36]],
  bit: [[.50, .53, .55], [.42, .34, .27], [.74, .80, .85], [.30, .30, .30]], fog: [[.835, .85, .86], [.87, .815, .73], [.86, .90, .94], [.66, .645, .64]],
};
const landAt = (y, H) => { const t = clamp(y / H, 0, .999) * 4, i = Math.min(3, t | 0), k = i < 3 ? smooth(.72, 1, t - i) : 0; return [i, k]; };
const landMix = (set, y, H) => { const [i, k] = landAt(y, H), a = LAND[set][i], b = LAND[set][Math.min(3, i + 1)]; return a.map((v, n) => mix(v, b[n], k)); };
function dress(W, H, on, high, posts, top) {
  const r = rng(29), B = [], taken = new Set(posts.map(p => p.c + ',' + p.r));
  const tone = (set, y, j = .05) => { const n = 1 + (r() - .5) * j * 2; return landMix(set, y, H).map(v => v * n); };
  const land = y => { const [i, k] = landAt(y, H); return r() < k ? Math.min(3, i + 1) : i; };
  const box = (x, y, z, sx, sy, sz, kind, rgb, o = {}) => B.push({ x, y, z, sx, sy, sz, kind, rgb, taper: 0, rot: 0, lx: 0, lz: 0, seed: r() * 99, ...o });
  const shard = (x, y, z, h, w, kind = 4) => box(x, y - .05, z, w, h, w, kind, kind === 4 ? [.07, .07, .08] : [.62, .77, .88], { taper: .72 + r() * .2, rot: r() * 3, lx: (r() - .5) * h * .8, lz: (r() - .5) * h * .5 });
  const lumps = (c, h, y, n, w) => { for (let i = 0; i < n; i++) { const s = (.06 + r() * .14) * w; box(c + (r() - .5) * .8, h, y + (r() - .5) * .8, s * 1.5, s * .8, s, 0, tone('bit', y), { rot: r() * 3 }); } };
  const drift = (c, h, y, w) => box(c, h - .01, y, w, w * .22, w * .7, 0, [.84, .89, .93], { taper: .62, rot: r() * 3 });
  const rail = (c, y, len) => { for (const o of [-.16, .16]) box(c + o, .0, y, .045, .05, len, 0, [.24, .23, .23]); for (let i = -len / 2 + .15; i < len / 2; i += .3) box(c, -.005, y + i, .56, .03, .09, 0, [.33, .25, .19]); };
  for (let y = -9; y < H + 9; y++) for (let c = -13; c < W + 13; c++) {
    const inside = c >= 0 && c < W && y >= 0 && y < H, k = c + ',' + y, L = land(y);
    if (inside) {
      const h = top(c, y);
      if (high.has(k)) { box(c, -.4, y, .97, h + .4, .97, 2, tone('high', y)); if (L === 2 && !taken.has(k) && r() < .5) drift(c + (r() - .5) * .3, h, y + (r() - .5) * .3, .3 + r() * .35); }
      else if (on.has(k)) box(c, -.4, y, .99, .4 + h, .99, 1, tone('road', y, .03));
      else box(c, -.4, y, .985, .4, .985, 0, tone('floor', y));
      if (!on.has(k) && !taken.has(k) && y > 3) {
        const q = r();
        if (L === 0) { if (q < .05) shard(c, h, y, .2 + r() * .2, .1); else if (q < .25) lumps(c, h, y, 3, 1); }
        else if (L === 1) { if (q < .16) lumps(c, h, y, 4, 1.35); else if (q < .22 && !high.has(k)) rail(c, y, .98); else if (q < .27) { box(c, h, y, .34, .3, .34, 5, [.70, .40, .15], { rot: r() }); } }
        else if (L === 2) { if (q < .12) for (let i = 0; i < 3; i++) shard(c + (r() - .5) * .7, h, y + (r() - .5) * .7, .15 + r() * .4, .1 + r() * .12, 8); else if (q < .34) drift(c + (r() - .5) * .4, h, y + (r() - .5) * .4, .35 + r() * .5); }
        else if (q < .27) for (let i = 0, n = 2 + r() * 3 | 0; i < n; i++) shard(c + (r() - .5) * .7, h, y + (r() - .5) * .7, (.18 + r() * .5) * 1.3, .1 + r() * .16); else if (q < .4) lumps(c, h, y, 3, 1);
      }
      continue;
    }
    const out = Math.max(c < 0 ? -c : c - W + 1, y < 0 ? -y : y - H + 1), near = out < 2, q = r();
    if (r() < .16 && !near) { box(c, -.9, y, .985, .5 + r() * .3, .985, 0, tone('side', y)); continue; }
    if (L === 3 && q < .35 || L === 2 && q < .2 && !near) { box(c, -.4, y, .98, .4, .98, 0, tone('floor', y)); for (let i = 0; i < 2 + r() * 3; i++) shard(c + (r() - .5) * .8, 0, y + (r() - .5) * .8, .6 + r() * (1 + out * .16), .2 + r() * .3, L === 3 ? 4 : 8); continue; }
    if (L === 1 && q < .24 && !near) { const h = .5 + r() * (.6 + out * .22); box(c, -.4, y, 1.5, h + .4, 1.4, 0, tone('bit', y, .12), { taper: .55 + r() * .2, rot: r() }); continue; }
    if (L === 1 && q > .955 && !near) { const h = 1.6 + r() * 1.6; box(c, -.4, y, .98, .4, .98, 0, tone('floor', y)); for (const s of [-.9, .9]) box(c + s, 0, y, .13, h, .13, 0, [.75, .42, .14]); box(c, h, y, 2.7, .16, .2, 5, [.75, .42, .14]); box(c + .3, h - .7, y, .03, .7, .03, 0, [.15, .15, .15]); box(c + .3, h - .95, y, .3, .26, .3, 0, [.3, .28, .27]); continue; }
    const t = r(), h = near ? r() * .35 : (r() ** 2) * (.5 + out * .34) * [1, .55, .7, 1][L] + r() * .3;
    if (t < [.16, .2, .07, .1][L] && !near) box(c, -.4, y, 1.7, 1.1, .8, 5, r() < [.3, .6, .3, .1][L] ? [.72, .4, .16] : tone('side', y), { rot: r() < .5 ? 0 : Math.PI / 2 });
    else { box(c, -.4, y, .98, h + .4, .98, h > .9 && L !== 1 ? 3 : 0, tone('side', y, .08)); if (L === 2 && h > .3) box(c, h, y, 1.0, .09, 1.0, 0, [.86, .90, .94]); if (h > 1.4 && r() < .5) box(c + .2, h - .02, y, .1, .5 + r(), .1, 0, [.3, .32, .34]); }
  }
  // 红门、蓝门
  const gate = (p, rgb) => { const y = top(...p); for (const s of [-.42, .42]) box(p[0] + s, y, p[1], .1, 1.05, .16, 7, rgb); box(p[0], y + 1.05, p[1], .98, .1, .2, 7, rgb); box(p[0], y + .004, p[1], .74, .012, .74, 7, rgb); };
  const R = [...on.keys()].map(k => k.split(',').map(Number)); gate(R[0], [.86, .13, .17]); gate(R.at(-1), [.05, .55, .86]);
  return B.sort((a, b) => a.z - b.z);
}
