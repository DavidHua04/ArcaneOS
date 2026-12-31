// 印刷的画法：先铺一块平涂的颜色，再套一道黑线。两版对得不太准，像旧挂图
const INK = '#2a2724', C = { white: '#f6f3e8', paper: '#ebe9dc', green: '#7dab8f', deep: '#35644c', red: '#c5402d', orange: '#dd7a35', tan: '#d6a566', brown: '#8d5330', steel: '#a9aba2', dark: '#57544d', pink: '#e2a08c', skin: '#e9c39c', leaf: '#5d8a4e' };
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, jit = a => (rnd() - .5) * 2 * a, many = (n, f) => Array.from({ length: Math.max(0, Math.round(n)) }, (_, i) => f(i)), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), N = v => +v.toFixed(1);
const path = (d, fill, w = 2, o = 1.4) => (fill ? `<path d="${d}" fill="${fill}" transform="translate(${o} ${N(o * .7)})"/>` : '') + (w ? `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>` : '');
const poly = (pts, close = true) => 'M' + pts.map(p => N(p[0]) + ' ' + N(p[1])).join('L') + (close ? 'Z' : '');
const box = (x, y, w, h, r = 0) => r ? `M${x + r} ${y}h${w - 2 * r}q${r} 0 ${r} ${r}v${h - 2 * r}q0 ${r} ${-r} ${r}h${2 * r - w}q${-r} 0 ${-r} ${-r}v${2 * r - h}q0 ${-r} ${r} ${-r}Z` : `M${x} ${y}h${w}v${h}h${-w}Z`;
const oval = (x, y, a, b = a) => `M${N(x - a)} ${N(y)}a${N(a)} ${N(b)} 0 1 0 ${N(a * 2)} 0a${N(a)} ${N(b)} 0 1 0 ${N(-a * 2)} 0Z`;
const line = (d, w = 2, col = INK) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const at = (x, y, s, inner, more = '') => `<g transform="translate(${N(x)} ${N(y)}) ${s === 1 ? '' : `scale(${s})`}" ${more}>${inner}</g>`;
const svg = (tag, attrs = {}, inner = '') => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in attrs) e.setAttribute(k, attrs[k]); e.innerHTML = inner; return e; };
const el = (tag, cls = '', html = '') => { const e = document.createElement(tag); if (cls) e.className = cls; e.innerHTML = html; return e; };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ease = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
