// 墨线、网点、撞色。所有形状先铺暗面，再把错开一点的亮面盖上去，最后勾线
const INK = '#17131c', N = v => Math.round(v * 10) / 10, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), TURN = Math.PI * 2, many = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, jit = v => (rnd() - .5) * 2 * v;
const hash = s => { let n = 7; for (const c of s) n = (n * 31 + c.codePointAt(0)) % 99991; return n + 1; };
const svg = (tag, attrs = {}, inner = '') => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in attrs) e.setAttribute(k, attrs[k]); e.innerHTML = inner; return e; };
const poly = pts => 'M' + pts.map(p => N(p[0]) + ' ' + N(p[1])).join('L') + 'Z', at = (x, y, inner, s = 1, r = 0) => `<g transform="translate(${N(x)} ${N(y)}) rotate(${N(r)}) scale(${s})">${inner}</g>`;
const oval = (x, y, a, b = a) => `M${N(x - a)} ${N(y)}a${N(a)} ${N(b)} 0 1 0 ${N(2 * a)} 0a${N(a)} ${N(b)} 0 1 0 ${N(-2 * a)} 0Z`;
const line = (d, w = 3, col = INK, more = '') => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`, flat = (d, fill, more = '') => `<path d="${d}" fill="${fill}" ${more}/>`;
let uid = 0;
// shade：暗面；dx、dy：亮面往哪边错；over：画在里面、不出边的花纹
function shape(d, fill, { shade = INK, dx = -7, dy = -4, w = 4, over = '', rim = INK } = {}) {
  const id = 's' + ++uid; return `<clipPath id="${id}"><path d="${d}"/></clipPath>${w > 4.3 ? `<clipPath id="${id}b"><path d="${d}" transform="translate(${dx * 2.6} ${dy * 2})"/></clipPath>` : ''}<path d="${d}" fill="${shade}"/><g clip-path="url(#${id})"><path d="${d}" transform="translate(${dx} ${dy})" fill="${fill}"/>${over}${w > 4.3 ? `<path d="${d}" transform="translate(${dx} ${dy})" fill="url(#dot-ink-1)"/><path d="${d}" transform="translate(${dx * 2.6} ${dy * 2})" fill="${fill}"/><g clip-path="url(#${id}b)">${over}</g>` : ''}</g>` + (w ? line(d, w, rim) : '');
}
// 沿着关节走的一条粗细会变的肢体
function spine(pts, radii, step = 7) {
  const out = [], P = i => pts[clamp(i, 0, pts.length - 1)];
  for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < step; k++) { const t = k / step, f = j => { const a = P(i - 1)[j], b = P(i)[j], c = P(i + 1)[j], d = P(i + 2)[j]; return .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3); }; out.push([f(0), f(1), radii[i] + (radii[i + 1] - radii[i]) * t]); }
  const l = pts.length - 1; out.push([...pts[l], radii[l]]);
  return out.map((p, i) => { const a = out[Math.max(0, i - 1)], b = out[Math.min(out.length - 1, i + 1)], m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return { x: p[0], y: p[1], r: p[2], nx: -(b[1] - a[1]) / m, ny: (b[0] - a[0]) / m }; });
}
const limb = (pts, radii) => { const s = spine(pts, radii), a = s[0], z = s[s.length - 1]; return 'M' + s.map(p => `${N(p.x + p.nx * p.r)} ${N(p.y + p.ny * p.r)}`).join('L') + `A${N(z.r)} ${N(z.r)} 0 0 0 ${N(z.x - z.nx * z.r)} ${N(z.y - z.ny * z.r)}L` + s.reverse().map(p => `${N(p.x - p.nx * p.r)} ${N(p.y - p.ny * p.r)}`).join('L') + `A${N(a.r)} ${N(a.r)} 0 0 0 ${N(a.x + a.nx * a.r)} ${N(a.y + a.ny * a.r)}Z`; };
// 绕着肢体一圈圈的线，像等高线
const rings = (pts, radii, gap = 1, bend = .45) => spine(pts, radii).filter((_, i) => i % gap === 0).map(p => `M${N(p.x + p.nx * p.r)} ${N(p.y + p.ny * p.r)}Q${N(p.x - p.ny * -p.r * bend)} ${N(p.y + p.nx * -p.r * bend)} ${N(p.x - p.nx * p.r)} ${N(p.y - p.ny * p.r)}`).join('');
// 网点和六边形花纹，全页共用
const DEFS = `<defs>${[[INK, 'ink'], ['#ffffff', 'white']].map(([c, n]) => [[3, 1], [5, 1.7], [9, 3]].map(([s, r], i) => `<pattern id="dot-${n}-${i}" width="${s * 2}" height="${s * 2}" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><circle cx="${s / 2}" cy="${s / 2}" r="${r}" fill="${c}"/><circle cx="${s * 1.5}" cy="${s * 1.5}" r="${r}" fill="${c}"/></pattern>`).join('')).join('')}
<pattern id="hex" width="26" height="45" patternUnits="userSpaceOnUse"><path d="M13 0V8L26 15V30L13 37V45M13 8L0 15V30L13 37" fill="none" stroke="#c8203c" stroke-width="2"/></pattern><pattern id="hexhot" width="26" height="45" patternUnits="userSpaceOnUse"><path d="M13 0V8L26 15V30L13 37V45M13 8L0 15V30L13 37" fill="none" stroke="#ff8a1f" stroke-width="3.4"/></pattern></defs>`;
const dots = (d, size = 1, white = false, more = '') => `<path d="${d}" fill="url(#dot-${white ? 'white' : 'ink'}-${size})" ${more}/>`;
// 往一点收的速度线
const rush = (cx, cy, inner, outer, n, col = INK) => flat(many(n, i => { const a = (i + rnd() * .7) / n * TURN, w = .004 + rnd() * .017, r = inner * (.85 + rnd() * .5); return poly([[cx + Math.cos(a) * r, cy + Math.sin(a) * r], [cx + Math.cos(a - w) * outer, cy + Math.sin(a - w) * outer], [cx + Math.cos(a + w) * outer, cy + Math.sin(a + w) * outer]]); }).join(''), col);
// 撕出来的破口
const jag = (cx, cy, r, n = 18, rough = .3) => many(n, i => { const a = i / n * TURN, q = r * (1 - rough / 2 + (i % 2 ? rough : 0) + jit(rough * .3)); return [cx + Math.cos(a) * q, cy + Math.sin(a) * q]; });
