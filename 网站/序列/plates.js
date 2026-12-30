// 往里走时每一层的版画：一种底纹，加一种小图案。图案都是正着画的，上方朝外，1 是 U
/* ---------- 小图案 ---------- */
const P = (c, pts, w = 1.2, close = false) => poly(c, pts, close, w);
const fill = (c, pts) => { c.beginPath(); pts.forEach(p => c.lineTo(p[0] * U, p[1] * U)); c.fill(); };
const O = (c, x, y, q, w = 1.2) => ell(c, x, y, q, q, w);
const curve = (c, n, f, w = 1.4) => stroke(c, Array.from({ length: n + 1 }, (_, i) => f(i / n).map(v => v * U)), w);
const ngon = (n, q, a = -Math.PI / 2, x = 0, y = 0) => Array.from({ length: n }, (_, i) => [x + Math.cos(a + i / n * TAU) * q, y + Math.sin(a + i / n * TAU) * q]);
const spark = (n, a, b) => Array.from({ length: n * 2 }, (_, i) => { const t = i / n * Math.PI - Math.PI / 2, q = i % 2 ? b : a; return [Math.cos(t) * q, Math.sin(t) * q]; });
const box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const body = c => { dot(c, 0, -.78, .2); fill(c, [[-.3, -.5], [.3, -.5], [.2, .15], [.17, .95], [.03, .95], [0, .3], [-.03, .95], [-.17, .95], [-.2, .15]]); };
const G = {
  figure: c => body(c),
  bone: c => { sg(c, -.65, .3, .65, -.3, 2.6, .1); for (const s of [-1, 1]) for (const q of [-.14, .14]) dot(c, s * .7 + q * .5, -s * .32 + q, .17); },
  heart: c => { for (const s of [-1, 1]) curve(c, 10, t => [s * Math.sin(t * Math.PI) * .75 * (1 - t * .25), -.45 + t * 1.25 - Math.sin(t * Math.PI) * .35], 1.7); for (let t = -.4; t < .5; t += .2) sg(c, t - .1, 0, t + .1, -.3, .8, .1); },
  drop: c => { for (const s of [-1, 1]) curve(c, 10, t => [s * Math.sin(Math.pow(t, 1.5) * Math.PI) * .55, -.95 + t * 1.75], 1.5); sg(c, .15, .5, .3, .15, 1, .1); },
  orb: c => { O(c, 0, 0, .72, 1.4); for (let k = 1; k < 5; k++) ell(c, 0, 0, .72 - k * .11, .72 - k * .11, .8, .1, 1.5); ell(c, 0, 0, .72, .22, .8); },
  ring: c => { O(c, 0, 0, .75, 1.4); O(c, 0, 0, .6, .8); ell(c, 0, 0, .46, .46, .9, 3.5, 4.4); },
  wing: c => { for (let k = 0; k < 6; k++) for (const s of [-1, 1]) curve(c, 6, t => [s * (.08 + t * (1.05 - k * .1)), -.1 + k * .16 - Math.sin(t * 2.2) * (.75 - k * .1)], 1.2); },
  chain: c => { for (const x of [-.72, 0, .72]) { ell(c, x, 0, .46, .27, 1.8); ell(c, x, 0, .3, .13, .7); } },
  gear: c => { O(c, 0, 0, .62, 1.3); O(c, 0, 0, .22, 1.2); for (let k = 0; k < 9; k++) { const a = k / 9 * TAU; sg(c, Math.cos(a) * .64, Math.sin(a) * .64, Math.cos(a) * .92, Math.sin(a) * .92, 3.4, .1); } },
  wrench: c => { sg(c, -.5, .6, .35, -.4, 3.4, .1); ell(c, .52, -.58, .34, .34, 2.4, -.2, 4.2); O(c, -.58, .68, .16, 1.6); },
  mech: c => { P(c, box(-.5, -.45, 1, .75), 1.5, true); P(c, box(-.24, -.92, .48, .4), 1.4, true); sg(c, -.14, -.72, .14, -.72, 2, .1); for (const s of [-1, 1]) { P(c, [[s * .5, -.4], [s * .85, -.2], [s * .8, .35]], 2.2); P(c, [[s * .26, .3], [s * .34, .95], [s * .1, .95]], 2.4); } O(c, 0, -.08, .17, 1.2); },
  shield: c => { P(c, [[-.7, -.75], [0, -.92], [.7, -.75], [.62, .2], [0, .95], [-.62, .2]], 1.6, true); sg(c, 0, -.8, 0, .8, 1.2, .1); for (let y = -.6; y < .5; y += .18) sg(c, .06, y, .58 - Math.max(0, y) * .5, y, .8, .1); },
  ship: c => { P(c, [[-.95, .3], [.95, .3], [.6, .75], [-.65, .75]], 1.5, true); sg(c, 0, .3, 0, -.95, 1.6, .1); P(c, [[.08, -.85], [.75, .15], [.08, .15]], 1.2, true); P(c, [[-.08, -.6], [-.6, .15], [-.08, .15]], 1.2, true); for (let y = .42; y < .7; y += .12) sg(c, -.75, y, .75, y, .8, .1); },
  coffin: c => { P(c, [[-.25, -.95], [.25, -.95], [.5, -.4], [.28, .95], [-.28, .95], [-.5, -.4]], 1.5, true); sg(c, 0, -.7, 0, .3, 1.4, .1); sg(c, -.22, -.4, .22, -.4, 1.4, .1); },
  fish: c => { for (const s of [-1, 1]) curve(c, 8, t => [-.85 + t * 1.3, s * Math.sin(t * Math.PI) * .4], 1.4); P(c, [[.45, 0], [.95, -.38], [.8, 0], [.95, .38]], 1.2, true); dot(c, -.55, -.08, .08); for (let x = -.25; x < .4; x += .17) sg(c, x, -.25, x + .06, .25, .8, .1); },
  blob: c => { const q = Array.from({ length: 25 }, (_, i) => { const a = i / 24 * TAU, r = .72 + .16 * Math.sin(a * 3 + 1) + .1 * Math.sin(a * 5); return [Math.cos(a) * r, Math.sin(a) * r]; }); P(c, q, 1.5, true); ell(c, .1, .1, .4, .35, .9, .2, 1.8); },
  cell: c => { P(c, box(-.45, -.65, .9, 1.45), 1.5, true); fill(c, box(-.18, -.88, .36, .2)); for (let y = .62; y > -.4; y -= .26) sg(c, -.32, y, .32, y, 2.8, .1); },
  cube: c => { P(c, [[0, -.85], [.75, -.42], [.75, .42], [0, .85], [-.75, .42], [-.75, -.42]], 1.4, true); P(c, [[-.75, -.42], [0, 0], [.75, -.42]], 1.2); sg(c, 0, 0, 0, .85, 1.2, .1); for (let t = .15; t < 1; t += .17) sg(c, .75 * t, -.42 * t + .06, .75 * t, .85 - .43 * t, .8, .1); },
  star: c => { P(c, spark(4, .98, .24), 1.3, true); sg(c, 0, -.9, 0, .9, .8, .1); sg(c, -.9, 0, .9, 0, .8, .1); dot(c, 0, 0, .12); },
  atom: c => { for (let k = 0; k < 3; k++) { c.save(); c.rotate(k * Math.PI / 3); ell(c, 0, 0, .95, .34, 1.1); dot(c, .95, 0, .09); c.restore(); } dot(c, 0, 0, .18); },
  sword: c => { fill(c, [[0, -1.5], [.11, -1.25], [.09, .45], [-.09, .45], [-.11, -1.25]]); sg(c, -.42, .5, .42, .5, 2.4, .1); sg(c, 0, .5, 0, 1.05, 2, .1); dot(c, 0, 1.15, .12); },
  mask: c => { P(c, [[-.6, -.7], [0, -.85], [.6, -.7], [.62, .1], [0, .92], [-.62, .1]], 1.5, true); for (const s of [-1, 1]) fill(c, [[s * .12, -.2], [s * .32, -.36], [s * .48, -.2], [s * .3, -.1]]); curve(c, 6, t => [-.25 + t * .5, .38 + Math.sin(t * Math.PI) * .14], 1.4); },
  face: c => { O(c, 0, 0, .75, 1.4); for (const s of [-1, 1]) dot(c, s * .26, -.12, .1); sg(c, -.2, .35, .2, .35, 1.4, .2); },
  shard: c => { P(c, [[-.2, -.95], [.5, -.3], [.25, .9], [-.55, .25]], 1.4, true); P(c, [[-.2, -.95], [.02, .1], [.25, .9]], .9); P(c, [[-.55, .25], [.02, .1], [.5, -.3]], .9); },
  hand: c => { [[-.42, -.55], [-.17, -.9], [.09, -.95], [.34, -.72]].forEach(([x, y], k) => sg(c, -.33 + k * .22, .1, x, y, 3, .1)); sg(c, .4, .35, .75, -.1, 3, .1); P(c, [[-.42, .05], [.38, .05], [.45, .5], [.2, .9], [-.25, .9], [-.45, .5]], 1.4, true); for (let y = .2; y < .8; y += .15) sg(c, -.3, y, .3, y, .8, .1); },
  fist: c => { for (let k = 0; k < 4; k++) P(c, box(-.62 + k * .3, -.6, .28, .62), 1.4, true); P(c, [[-.62, .02], [.6, .02], [.5, .5], [.32, .92], [-.32, .92], [-.55, .45]], 1.4, true); sg(c, -.55, .22, .25, .18, 2.4, .1); },
  banner: c => { sg(c, -.5, -.95, -.5, .95, 1.8, .1); P(c, [[-.5, -.85], [.7, -.75], [.4, -.4], [.7, -.05], [-.5, -.1]], 1.4, true); for (let x = -.35; x < .4; x += .18) sg(c, x, -.75, x - .05, -.18, .8, .1); },
  scroll: c => { P(c, box(-.5, -.7, 1, 1.4), 1.3, true); for (const y of [-.8, .8]) sg(c, -.68, y, .68, y, 3, .1); for (let y = -.5; y < .55; y += .2) sg(c, -.34, y, .1 + rnd() * .28, y, 1, .1); },
  rune: c => { O(c, 0, 0, .85, 1.1); P(c, ngon(3, .8), 1.2, true); P(c, ngon(3, .8, Math.PI / 2), 1.2, true); O(c, 0, 0, .22, 1.2); },
  node: c => { const q = [[0, -.75], [.7, -.1], [.35, .75], [-.5, .55], [-.7, -.25]]; for (const [a, b] of [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [0, 3], [1, 4]]) sg(c, ...q[a], ...q[b], 1, .1); q.forEach(p => dot(c, ...p, .15)); },
  speech: c => { P(c, [[-.8, -.7], [.8, -.7], [.8, .3], [.1, .3], [-.25, .8], [-.25, .3], [-.8, .3]], 1.4, true); for (const y of [-.42, -.18, .06]) sg(c, -.55, y, .2 + rnd() * .35, y, 1.2, .1); },
  quill: c => { sg(c, -.45, .95, .35, -.6, 1.6, .1); for (const s of [-1, 1]) for (let t = 0; t < 7; t++) { const x = -.05 + t * .07, y = .2 - t * .16; sg(c, x, y, x + s * .28 + .1, y - .28, .9, .1); } },
  book: c => { for (const s of [-1, 1]) { P(c, [[0, -.5], [s * .45, -.66], [s * .95, -.52], [s * .95, .5], [s * .45, .38], [0, .55]], 1.3, true); for (let y = -.32; y < .3; y += .17) sg(c, s * .15, y + .03, s * (.5 + rnd() * .32), y - .02, .9, .1); } },
  lock: c => { P(c, box(-.6, -.1, 1.2, .95), 1.6, true); ell(c, 0, -.12, .4, .62, 2, Math.PI, TAU); dot(c, 0, .28, .13); sg(c, 0, .3, 0, .6, 1.8, .1); },
  door: c => { P(c, [[-.55, .95], [-.55, -.3]], 1.6); P(c, [[.55, .95], [.55, -.3]], 1.6); ell(c, 0, -.3, .55, .6, 1.6, Math.PI, TAU); P(c, [[-.36, .95], [-.36, -.25]], .9); P(c, [[.36, .95], [.36, -.25]], .9); ell(c, 0, -.25, .36, .42, .9, Math.PI, TAU); sg(c, -.75, .95, .75, .95, 2, .1); for (let x = -.24; x < .3; x += .12) sg(c, x, -.45, x, .9, .7, .1); },
  tower: c => { P(c, [[-.4, .95], [-.32, -.4], [.32, -.4], [.4, .95]], 1.5, true); P(c, [[-.45, -.4], [0, -1.05], [.45, -.4]], 1.5, true); fill(c, box(-.09, -.2, .18, .3)); for (let y = .25; y < .9; y += .16) sg(c, -.35, y, .35, y, .8, .1); },
  house: c => { P(c, box(-.6, -.15, 1.2, 1.05), 1.4, true); P(c, [[-.8, -.12], [0, -.92], [.8, -.12]], 1.6); fill(c, box(-.14, .35, .28, .55)); P(c, box(.25, .1, .22, .22), 1, true); },
  foot: c => { c.save(); c.translate(-.32 * U, .25 * U); for (let k = 0; k < 2; k++) { c.beginPath(); c.ellipse(k * .64 * U, -k * .5 * U, .2 * U, .36 * U, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(k * .64 * U, (-k * .5 + .55) * U, .15 * U, .14 * U, 0, 0, TAU); c.fill(); } c.restore(); },
  paw: c => { c.beginPath(); c.ellipse(0, .3 * U, .42 * U, .36 * U, 0, 0, TAU); c.fill(); for (const [x, y] of [[-.55, -.15], [-.2, -.5], [.2, -.5], [.55, -.15]]) { c.beginPath(); c.ellipse(x * U, y * U, .14 * U, .2 * U, 0, 0, TAU); c.fill(); } },
  lantern: c => { P(c, [[-.4, -.35], [.4, -.35], [.5, .65], [-.5, .65]], 1.5, true); ell(c, 0, -.5, .28, .4, 1.2, Math.PI, TAU); sg(c, -.55, .72, .55, .72, 2.4, .1); c.save(); c.translate(0, .55 * U); c.rotate(-Math.PI / 2); flame(c, .75, .2); c.restore(); },
  tree: c => { c.save(); c.translate(0, .95 * U); c.rotate(-Math.PI / 2); branch(c, 0, 0, 0, .9, 3); c.restore(); },
  hammer: c => { sg(c, -.35, .95, .1, -.35, 2.4, .1); c.save(); c.translate(.12 * U, -.5 * U); c.rotate(.34); P(c, box(-.6, -.24, 1.2, .48), 1.6, true); for (let x = -.45; x < .5; x += .16) sg(c, x, -.18, x, .18, .9, .1); c.restore(); },
  leaf: c => { for (const s of [-1, 1]) curve(c, 9, t => [s * Math.sin(t * Math.PI) * .45, .85 - t * 1.75], 1.4); sg(c, 0, 1, 0, -.75, 1, .1); for (let y = .5; y > -.5; y -= .22) for (const s of [-1, 1]) sg(c, 0, y, s * .3, y - .2, .8, .1); },
  bowl: c => { ell(c, 0, .05, .8, .75, 1.6, 0, Math.PI); ell(c, 0, .05, .8, .16, 1.2); sg(c, -.3, .85, .3, .85, 2, .1); for (const x of [-.3, 0, .3]) curve(c, 8, t => [x + Math.sin(t * 6) * .08, -.18 - t * .7], 1); },
  monk: c => { dot(c, 0, -.62, .2); fill(c, [[-.28, -.36], [.28, -.36], [.4, .3], [.75, .55], [.6, .72], [-.6, .72], [-.75, .55], [-.4, .3]]); O(c, 0, -.62, .4, 1); },
  lotus: c => { for (const a of [-1.1, -.55, 0, .55, 1.1]) { c.save(); c.translate(0, .55 * U); c.rotate(a); for (const s of [-1, 1]) curve(c, 8, t => [s * Math.sin(t * Math.PI) * .22, -t * 1.2], 1.2); c.restore(); } ell(c, 0, .62, .7, .16, 1.1); },
  kneel: c => { c.save(); c.rotate(-Math.PI / 2 + Math.PI); person(c, 0, 0, 0, U * 1.5, { kneel: true, bow: .5, light: 0, shadow: .8 }); c.restore(); },
  cross: c => { P(c, [[-.14, -.95], [.14, -.95], [.14, -.4], [.6, -.4], [.6, -.12], [.14, -.12], [.14, .95], [-.14, .95], [-.14, -.12], [-.6, -.12], [-.6, -.4], [-.14, -.4]], 1.4, true); for (let y = -.8; y < .9; y += .14) sg(c, -.1, y, .1, y - .04, .8, .1); },
  arrowhead: c => { sg(c, 0, 1, 0, -.6, 1.8, .1); fill(c, [[0, -1.1], [.26, -.5], [0, -.64], [-.26, -.5]]); for (const s of [-1, 1]) for (const y of [.55, .72, .89]) sg(c, 0, y, s * .22, y + .18, 1.1, .1); },
  lance: c => { body(c); sg(c, .46, .95, .46, -1.35, 1.8, .1); fill(c, [[.46, -1.6], [.56, -1.25], [.36, -1.25]]); },
  balance: c => { sg(c, 0, -.85, 0, .85, 2, .1); sg(c, -.75, -.6, .75, -.6, 1.6, .1); sg(c, -.35, .88, .35, .88, 2.6, .1); for (const s of [-1, 1]) { P(c, [[s * .75, -.6], [s * .98, .1], [s * .52, .1]], .9, true); ell(c, s * .75, .1, .26, .18, 1.4, 0, Math.PI); } },
  sun: c => { O(c, 0, 0, .42, 1.5); for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; sg(c, Math.cos(a) * .55, Math.sin(a) * .55, Math.cos(a) * (k % 2 ? .78 : 1.05), Math.sin(a) * (k % 2 ? .78 : 1.05), 1.6, .1); } dot(c, 0, 0, .14); },
  magnet: c => { ell(c, 0, .1, .62, .7, 1.4, 0, Math.PI); ell(c, 0, .1, .28, .34, 1.4, 0, Math.PI); for (const s of [-1, 1]) { P(c, [[s * .62, .1], [s * .62, -.7], [s * .28, -.7], [s * .28, .1]], 1.4); fill(c, box(s * .45 - .17, -.7, .34, .26)); } },
  plus: (c, k) => { O(c, 0, 0, .62, 1.3); sg(c, -.34, 0, .34, 0, 2, .1); if (k % 2) sg(c, 0, -.34, 0, .34, 2, .1); },
  coil: c => { for (let y = -.7; y <= .7; y += .23) ell(c, 0, y, .55, .16, 1.4); sg(c, 0, -1, 0, -.75, 1.4, .1); sg(c, 0, .75, 0, 1, 1.4, .1); },
  stairs: c => { P(c, [[-.9, .8], [-.9, .4], [-.45, .4], [-.45, 0], [0, 0], [0, -.4], [.45, -.4], [.45, -.8], [.9, -.8], [.9, .8]], 1.5, true); for (let x = -.75; x < .9; x += .2) sg(c, x, .7, x, .5 - (Math.floor((x + .9) / .45)) * .4, .8, .1); },
  hourglass: c => { for (const y of [-.9, .9]) sg(c, -.55, y, .55, y, 2.6, .1); for (const s of [-1, 1]) P(c, [[s * .45, -.85], [s * .4, -.45], [s * .05, 0], [s * .4, .45], [s * .45, .85]], 1.3); fill(c, [[-.36, .85], [0, .4], [.36, .85]]); fill(c, [[-.26, -.36], [.26, -.36], [0, -.04]]); },
  magnifier: c => { O(c, -.15, -.25, .55, 1.8); O(c, -.15, -.25, .44, .8); sg(c, .25, .18, .75, .85, 3.4, .1); ell(c, -.15, -.25, .3, .3, .9, 3.4, 4.6); },
  turtle: c => { ell(c, 0, .1, .7, .55, 1.5); P(c, ngon(6, .32, 0, 0, .1), 1, true); for (const [x, y] of ngon(6, .32, 0, 0, .1)) sg(c, x, y, x * 2, (y - .1) * 1.6 + .1, .9, .1); O(c, 0, -.62, .18, 1.4); for (const s of [-1, 1]) for (const y of [-.3, .5]) sg(c, s * .5, y, s * .82, y + (y < 0 ? -.14 : .14), 2.6, .1); },
  scarecrow: c => { sg(c, 0, -.4, 0, 1, 2, .1); sg(c, -.85, -.2, .85, -.2, 2, .1); O(c, 0, -.65, .24, 1.3); sg(c, -.42, -.85, .42, -.85, 1.8, .1); for (const s of [-1, 1]) for (let k = 0; k < 5; k++) sg(c, s * .85, -.2, s * (1.05 + jit(.1)), -.4 + k * .1, .8, .1); for (let x = -.3; x < .35; x += .12) sg(c, x * .6, -.1, x, .6, 1, .2); },
  cat: c => { P(c, [[-.6, -.85], [-.3, -.5], [.3, -.5], [.6, -.85], [.62, .1], [.3, .6], [-.3, .6], [-.62, .1]], 1.5, true); for (const s of [-1, 1]) { ell(c, s * .27, -.08, .13, .17, 1.2); sg(c, s * .15, .25, s * .85, .15, .8, .1); sg(c, s * .15, .32, s * .85, .38, .8, .1); } dot(c, 0, .2, .07); },
  infinity: c => curve(c, 40, t => { const a = t * TAU, q = 1 / (1 + Math.sin(a) ** 2); return [Math.cos(a) * q, Math.sin(a) * Math.cos(a) * q * 1.3]; }, 2.6),
  skull: c => { ell(c, 0, -.2, .6, .58, 1.5); for (const s of [-1, 1]) dot(c, s * .24, -.14, .16); P(c, [[-.3, .32], [-.3, .72], [.3, .72], [.3, .32]], 1.4); for (const x of [-.12, .06]) sg(c, x, .4, x, .7, 1, .1); fill(c, [[0, .05], [.07, .2], [-.07, .2]]); },
  head: c => { O(c, 0, -.15, .55, 1.4); P(c, [[-.2, .38], [-.2, .6], [-.75, .95], [.75, .95], [.2, .6], [.2, .38]], 1.4); curve(c, 24, t => [Math.cos(t * 11) * (.38 - t * .3), -.15 + Math.sin(t * 11) * (.38 - t * .3)], 1.1); },
  eye: c => { for (const s of [-1, 1]) curve(c, 8, t => [-1 + t * 2, s * Math.sin(t * Math.PI) * .52], 1.6); O(c, 0, 0, .34, 1.1); dot(c, 0, 0, .19); for (let x = -.6; x < .7; x += .24) sg(c, x, -.62 + x * x * .35, x * 1.15, -.9 + x * x * .4, 1, .1); },
  closedeye: c => { curve(c, 10, t => [-.9 + t * 1.8, Math.sin(t * Math.PI) * .42], 2.2); for (let x = -.7; x < .8; x += .28) sg(c, x, .4 - x * x * .45, x * 1.15, .78 - x * x * .5, 1.2, .1); },
  fork: c => { for (const s of [-1, 1]) sg(c, s * .28, -.95, s * .28, .1, 2, .1); ell(c, 0, .1, .28, .24, 2, 0, Math.PI); sg(c, 0, .32, 0, 1, 2, .1); for (const s of [-1, 1]) for (const q of [.2, .4]) ell(c, s * .4, -.55, q, q * 1.3, .8, s > 0 ? -.7 : Math.PI - .7, s > 0 ? .7 : Math.PI + .7); },
  gem: c => { P(c, [[-.5, -.65], [.5, -.65], [.85, -.2], [0, .9], [-.85, -.2]], 1.5, true); sg(c, -.85, -.2, .85, -.2, 1.1, .1); for (const s of [-1, 1]) { P(c, [[s * .5, -.65], [s * .28, -.2], [0, .9]], .9); P(c, [[s * .28, -.2], [0, -.65]], .9); } },
  vase: c => { for (const s of [-1, 1]) curve(c, 12, t => [s * (.2 + Math.sin(Math.pow(t, .8) * Math.PI * .95) * .42), -.85 + t * 1.7], 1.5); ell(c, 0, -.85, .22, .07, 1.2); sg(c, -.25, .88, .25, .88, 2, .1); for (const y of [-.1, .05, .4]) sg(c, -.5, y, .5, y, .9, .2); },
  key: c => { O(c, 0, -.6, .34, 1.8); O(c, 0, -.6, .14, 1); sg(c, 0, -.26, 0, .95, 2.4, .1); for (const y of [.6, .85]) sg(c, 0, y, .34, y, 2.4, .1); },
  crown: c => { P(c, [[-.75, .55], [-.85, -.45], [-.4, .05], [0, -.75], [.4, .05], [.85, -.45], [.75, .55]], 1.6, true); sg(c, -.72, .72, .72, .72, 2.4, .1); for (const [x, y] of [[-.85, -.55], [0, -.88], [.85, -.55]]) dot(c, x, y, .11); },
  clock: (c, k) => { O(c, 0, 0, .85, 1.5); for (let t = 0; t < 12; t++) { const a = t / 12 * TAU; sg(c, Math.cos(a) * .66, Math.sin(a) * .66, Math.cos(a) * .78, Math.sin(a) * .78, 1.2, .1); } const a = k * 1.7; sg(c, 0, 0, Math.cos(a) * .58, Math.sin(a) * .58, 1.6, .1); sg(c, 0, 0, Math.cos(a * 2.3) * .38, Math.sin(a * 2.3) * .38, 2.4, .1); },
  coin: c => { O(c, 0, 0, .75, 1.5); O(c, 0, 0, .6, .8); P(c, box(-.2, -.2, .4, .4), 1.4, true); for (let y = -.5; y < .55; y += .13) if (Math.abs(y) > .26) sg(c, -.3, y, .3, y, .8, .1); },
  digit: c => { c.font = `${U * 1.7}px Palatino, serif`; c.textAlign = 'center'; c.fillText('0123456789+=×'[rnd() * 13 | 0], 0, .55 * U); },
  hex: c => { P(c, ngon(6, .85), 1.4, true); P(c, ngon(6, .62), .9, true); for (let y = -.4; y < .45; y += .2) sg(c, -.42, y, .42, y, .8, .1); },
  polygon: (c, k) => { P(c, ngon(3 + k % 7, .85), 1.4, true); O(c, 0, 0, .88, .7); },
  bullet: c => { for (const s of [-1, 1]) curve(c, 8, t => [s * .26 * Math.min(1, Math.sin(Math.min(1, t * 2) * Math.PI / 2)), -1 + t * 1.3], 1.4); P(c, box(-.28, .3, .56, .6), 1.4, true); sg(c, -.34, .95, .34, .95, 2, .1); for (const x of [-.14, 0, .14]) sg(c, x, .36, x, .84, .8, .1); },
  feather: c => { curve(c, 8, t => [Math.sin(t * 1.5) * .3, 1 - t * 1.9], 1.4); for (let t = .25; t < 1; t += .07) { const x = Math.sin(t * 1.5) * .3, y = 1 - t * 1.9; for (const s of [-1, 1]) sg(c, x, y, x + s * .42 * Math.sin(t * 2.6), y - .22, .9, .1); } },
  bird: c => { for (const s of [-1, 1]) { curve(c, 8, t => [s * t * 1.05, -Math.sin(t * 2.6) * .55 + .1], 2.4); for (let t = .3; t < 1; t += .15) sg(c, s * t * 1.05, -Math.sin(t * 2.6) * .55 + .1, s * (t * 1.05 - .06), .35 - t * .15, 1, .1); } fill(c, [[0, -.3], [.14, .1], [.06, .6], [-.06, .6], [-.14, .1]]); },
  flame: c => { c.save(); c.translate(0, .95 * U); c.rotate(-Math.PI / 2); flame(c, 1.95, .5); c.restore(); },
  torch: c => { P(c, [[-.18, .1], [.18, .1], [.07, 1.05], [-.07, 1.05]], 1.5, true); sg(c, -.26, .08, .26, .08, 2.4, .1); c.save(); c.rotate(-Math.PI / 2); flame(c, 1.2, .36); c.restore(); },
  target: c => { for (const q of [.8, .5]) O(c, 0, 0, q, 1.2); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; sg(c, Math.cos(a) * .3, Math.sin(a) * .3, Math.cos(a) * 1.05, Math.sin(a) * 1.05, 1.4, .1); } dot(c, 0, 0, .08); },
  gun: c => { P(c, [[-.12, -1.1], [.12, -1.1], [.14, .1], [.5, .3], [.42, .85], [.1, .7], [-.14, .3]], 1.5, true); for (let y = -.95; y < .1; y += .16) sg(c, -.08, y, .1, y, .8, .1); ell(c, .3, .15, .16, .16, 1, 0, TAU); },
  trap: c => { ell(c, 0, 0, .8, .6, 1.6); for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; fill(c, [[Math.cos(a - .14) * .8, Math.sin(a - .14) * .6], [Math.cos(a + .14) * .8, Math.sin(a + .14) * .6], [Math.cos(a) * .45, Math.sin(a) * .3]]); } dot(c, 0, 0, .12); },
  bottle: c => { P(c, [[-.16, -.95], [.16, -.95], [.16, -.4], [.55, .4], [.45, .9], [-.45, .9], [-.55, .4], [-.16, -.4]], 1.5, true); for (let y = .3; y < .85; y += .13) sg(c, -.42, y, .42, y, .9, .1); O(c, .1, .05, .08, .9); },
  moon: c => { ell(c, 0, 0, .8, .8, 1.6, .9, 5.4); curve(c, 14, t => { const a = .95 + t * 4.4; return [.38 + Math.cos(a) * .6, Math.sin(a) * .66]; }, 1.4); dot(c, .55, -.1, .07); },
  mountain: c => { P(c, [[-1, .75], [-.35, -.35], [-.12, .05], [.25, -.85], [1, .75]], 1.6, true); for (let t = .1; t < .9; t += .13) sg(c, .25 + t * .75, -.85 + t * 1.6, .2 + t * .35, -.6 + t * 1.6, .9, .1); },
  cloud: c => { for (const [x, y, q] of [[-.5, .15, .36], [-.05, -.15, .48], [.5, .12, .38]]) ell(c, x, y, q, q, 1.4, 2.6, 6.8); sg(c, -.85, .5, .88, .5, 1.6, .1); curve(c, 12, t => [Math.cos(t * 7) * (.26 - t * .2), -.1 + Math.sin(t * 7) * (.26 - t * .2)], .9); },
  card: (c, k) => { c.rotate(jit(.15)); P(c, box(-.55, -.85, 1.1, 1.7), 1.4, true); if (k % 3) { const q = k % 3 === 1 ? ngon(4, .32) : box(-.22, -.22, .44, .44); fill(c, q); } else for (let y = -.7; y < .75; y += .18) sg(c, -.42, y, .42, y, .8, .1); },
  crate: c => { P(c, box(-.75, -.7, 1.5, 1.4), 1.6, true); P(c, box(-.58, -.53, 1.16, 1.06), 1, true); sg(c, -.56, .5, .56, -.5, 2.4, .1); for (let x = -.45; x < .5; x += .18) sg(c, x, -.5, x, .5, .7, .1); },
  dice: (c, k) => { P(c, box(-.65, -.65, 1.3, 1.3), 1.5, true); const n = k % 6 + 1, q = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, 1], [-1, 1], [1, -1]], 5: [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]], 6: [[-1, -1], [1, 1], [-1, 1], [1, -1], [-1, 0], [1, 0]] }[n]; q.forEach(([x, y]) => dot(c, x * .34, y * .34, .13)); },
  tooth: c => { P(c, [[-.46, .9], [0, -.95], [.46, .9]], 1.6, true); for (const x of [.05, .15, .25]) sg(c, x, .8, x * .3, -.4 + x, .9, .1); },
  plate: c => { O(c, 0, 0, .6, 1.4); O(c, 0, 0, .4, .9); for (const x of [-.88, .88]) sg(c, x, -.6, x, .7, 1.8, .1); for (const x of [-1, -.88, -.76]) sg(c, x, -.75, x, -.4, .9, .1); },
  bug: c => { ell(c, 0, .15, .28, .62, 1.5); O(c, 0, -.62, .2, 1.4); for (const s of [-1, 1]) { for (const y of [-.2, .15, .5]) P(c, [[s * .26, y], [s * .65, y - .18], [s * .85, y + .2]], 1.2); sg(c, s * .1, -.78, s * .4, -1.1, 1, .1); } for (let y = -.2; y < .65; y += .16) sg(c, -.22, y, .22, y, .8, .1); },
  chalice: c => { ell(c, 0, -.55, .55, .72, 1.6, 0, Math.PI); ell(c, 0, -.55, .55, .14, 1.2); sg(c, 0, .15, 0, .75, 2.2, .1); ell(c, 0, .82, .42, .12, 1.6); for (let x = -.35; x < .4; x += .14) sg(c, x, -.36, x * .6, -.02, .8, .1); },
  knot: c => { for (const s of [-1, 1]) curve(c, 24, t => { const a = t * TAU; return [s * .28 + Math.cos(a) * .55, Math.sin(a) * .42 + s * .1]; }, 2.2); sg(c, -.95, .75, -.3, .25, 2, .1); sg(c, .95, .75, .3, .25, 2, .1); },
  spool: c => { for (const y of [-.75, .75]) { ell(c, 0, y, .6, .14, 1.6); } for (let y = -.55; y < .6; y += .11) curve(c, 5, t => [-.42 + t * .84, y + Math.sin(t * Math.PI) * .08], 1.2); curve(c, 8, t => [.42 + t * .55, .5 + Math.sin(t * 5) * .16], 1.1); },
  puppet: c => { body(c); sg(c, -.6, -1.5, .6, -1.5, 2, .1); for (const [x, y] of [[-.28, -.45], [.28, -.45], [0, -.95]]) sg(c, x * 1.8, -1.5, x, y, .8, .1); },
  needle: c => { sg(c, 0, 1, 0, -.95, 1.8, .1); ell(c, 0, .82, .1, .24, 1.2); curve(c, 14, t => [Math.sin(t * 7) * .34 * (1 - t * .4), .8 - t * 1.4], 1); },
  scissors: c => { for (const s of [-1, 1]) { sg(c, s * .42, -.95, -s * .22, .4, 2.4, .1); ell(c, -s * .36, .66, .24, .28, 1.6); } dot(c, .06, -.14, .08); },
  cylinder: c => { for (const y of [-.65, -.2, .25, .7]) ell(c, 0, y, .65, .2, 1.3, y > -.6 ? 0 : 0, y > -.6 ? Math.PI : TAU); for (const s of [-1, 1]) sg(c, s * .65, -.65, s * .65, .7, 1.4, .1); for (const y of [-.25, .2, .65]) dot(c, .42, y, .06); },
  ghost: c => { P(c, [[-.55, .9], [-.55, -.3]], 1.5); P(c, [[.55, .9], [.55, -.3]], 1.5); ell(c, 0, -.3, .55, .6, 1.5, Math.PI, TAU); P(c, [[-.55, .9], [-.32, .62], [-.1, .9], [.12, .62], [.34, .9], [.55, .62]], 1.4); for (const s of [-1, 1]) dot(c, s * .2, -.3, .11); },
  virus: c => { P(c, ngon(6, .5), 1.4, true); P(c, ngon(3, .5), .9, true); for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; sg(c, Math.cos(a) * .5, Math.sin(a) * .5, Math.cos(a) * .85, Math.sin(a) * .85, 1.1, .1); dot(c, Math.cos(a) * .92, Math.sin(a) * .92, .08); } },
  camera: c => { P(c, box(-.75, -.35, 1.1, .7), 1.6, true); P(c, [[.35, -.15], [.8, -.4], [.8, .4], [.35, .15]], 1.4, true); O(c, -.3, 0, .2, 1.2); dot(c, -.3, 0, .08); P(c, [[-.2, .35], [-.2, .85], [-.6, .85]], 1.8); },
  prism: c => { P(c, ngon(3, .85), 1.6, true); sg(c, -1.1, .25, -.35, 0, 1.2, .1); for (let k = 0; k < 5; k++) sg(c, .34, -.02 + k * .05, 1.15, -.1 + k * .17, 1, .1); for (let t = -.3; t < .4; t += .14) sg(c, t, .36, t * .4, -.3 + Math.abs(t), .7, .1); },
  window: c => { P(c, box(-.9, -.7, 1.8, 1.4), 1.4, true); sg(c, -.9, -.35, .9, -.35, 1.2, .1); for (const y of [-.08, .16, .4]) sg(c, -.65, y, rnd() * .7, y, 1.2, .1); for (const x of [-.72, -.54, -.36]) dot(c, x, -.52, .055); },
  candle: c => { P(c, box(-.22, -.1, .44, 1.05), 1.5, true); for (let y = .05; y < .9; y += .16) sg(c, 0, y, .18, y, .9, .1); sg(c, 0, -.1, 0, -.3, 1.2, .1); curve(c, 12, t => [Math.sin(t * 7) * .16 * t, -.35 - t * .85], 1.1); },
  mirror: c => { ell(c, 0, -.3, .52, .66, 1.8); ell(c, 0, -.3, .42, .55, .8); sg(c, 0, .38, 0, 1.05, 3, .1); for (const x of [-.16, .02, .18]) sg(c, x - .1, -.1, x + .1, -.45, .9, .1); },
};
const letters = text => c => { c.font = `${U * 1.75}px ${KAI}`; c.textAlign = 'center'; c.textBaseline = 'middle'; const s = [...text]; c.fillText(s[rnd() * s.length | 0], 0, 0); };

/* ---------- 底纹 ---------- */
// 沿着一条线走，遇到不能画的地方就断开
function trail(c, n, f, w) { let run = []; const flush = () => { if (run.length > 2) stroke(c, run, w); run = []; }; for (let i = 0; i <= n; i++) { const p = f(i / n); if (OK(...p)) run.push(p); else flush(); if (run.length > 26) { const last = run.at(-1); flush(); run = [last]; } } flush(); }
const pol = (a, q) => [Math.cos(a) * q, Math.sin(a) * q];
const F = {
  waves: (c, r) => { for (let q = r * 1.1, k = 0; q < FAR; q += U * .72, k++) trail(c, Math.ceil(q / 3), t => { const a = t * TAU; return pol(a, q + Math.sin(a * Math.round(q / U * 1.3) + k * 1.9) * U * .2); }, 1.2); },
  rays: (c, r) => { for (let k = 0; k < 168; k++) { const a = k / 168 * TAU, q = r * (k % 2 ? 1.12 : 1.05), l = FAR * (k % 4 ? k % 2 ? .42 : .7 : 1); trail(c, 22, t => pol(a, q + (l - q) * t), k % 4 ? 1 : 1.8); } },
  swirl: (c, r) => { for (let k = 0; k < 84; k++) { const a = k / 84 * TAU, e = .75 + rnd() * .5; trail(c, 46, t => pol(a + 1.5 * Math.log(1 + t * 2.6) * e, r * 1.06 + (FAR - r) * t), k % 3 ? 1 : 2.1); } },
  threads: (c, r) => { for (let k = 0; k < 96; k++) { const a = k / 96 * TAU, p = rnd() * 6, q = rnd() * 6; trail(c, 40, t => pol(a + Math.sin(t * 5.6 + p) * .07 + Math.sin(t * 13 + q) * .025, r * 1.04 + (FAR - r) * t), .8 + rnd()); } },
  grid: (c, r) => { const push = (x, y) => { const d = Math.hypot(x, y) || 1, f = 1 + .42 * (r / d) ** 2; return [x * f, y * f]; }, s = U * 1.7; for (let v = -FAR; v < FAR; v += s) for (const flip of [0, 1]) trail(c, 90, t => { const u = -FAR + t * 2 * FAR; return Math.hypot(u, v) < r * .72 ? [0, 0] : flip ? push(v, u) : push(u, v); }, 1); },
  web: (c, r) => { const n = 22, a0 = rnd(); for (let k = 0; k < n; k++) trail(c, 30, t => pol(a0 + k / n * TAU, r * 1.04 + (FAR - r) * t), 1.3); for (let q = r * 1.16; q < FAR; q += U * 1.35) for (let k = 0; k < n; k++) trail(c, 7, t => pol(a0 + (k + t) / n * TAU, q - Math.sin(t * Math.PI) * q * .035), 1); },
  dots: (c, r) => { for (let k = 0; k < 4200; k++) { const a = rnd() * TAU, q = r * 1.04 + (FAR - r) * Math.pow(rnd(), 1.7), [x, y] = pol(a, q), z = 1.1 + rnd() * 1.6; if (OK(x, y)) c.fillRect(x, y, z, z); } },
  cracks: (c, r) => { const go = (x, y, a, l, w) => { let p = [[x, y]]; for (let k = 0; k < l; k++) { a += jit(.42); x += Math.cos(a) * U * .5; y += Math.sin(a) * U * .5; if (!OK(x, y)) break; p.push([x, y]); if (w > .9 && rnd() < .17) go(x, y, a + (rnd() < .5 ? -.75 : .75), l * .5, w * .6); } if (p.length > 2) stroke(c, p, w); }; for (let k = 0; k < 30; k++) { const a = k / 30 * TAU + jit(.08); go(...pol(a, r * 1.02), a, 16 + rnd() * 22, 2.6); } },
  orbits: (c, r) => { for (let k = 0; k < 13; k++) { const A = r * (1.3 + k * .15), B = A * (.86 + rnd() * .1), tilt = rnd() * Math.PI, f = a => { const x = Math.cos(a) * A, y = Math.sin(a) * B; return [x * Math.cos(tilt) - y * Math.sin(tilt), x * Math.sin(tilt) + y * Math.cos(tilt)]; }; trail(c, 150, t => f(t * TAU), k % 3 ? .9 : 1.7); for (let j = 0; j < 2; j++) { const p = f(rnd() * TAU); if (OK(...p)) { c.beginPath(); c.arc(...p, U * (.14 + rnd() * .16), 0, TAU); c.fill(); } } } },
  contour: (c, r) => { const p = rnd() * 6; for (let k = 0; k < 40 && r * (1.1 + k * .07) < FAR * 1.1; k++) trail(c, 190, t => { const a = t * TAU; return pol(a, r * (1.1 + k * .07) * (1 + Math.min(1, k / 9) * (.09 * Math.sin(a * 3 + p) + .055 * Math.sin(a * 5 + k * .11)))); }, k % 4 ? .9 : 2); },
  dark: (c, r) => { for (let y = -FAR; y < FAR; y += 4.2) for (let x = -FAR; x < FAR;) { const l = 14 + rnd() * 46, d = Math.hypot(x + l / 2, y); if (d > r * .9 && rnd() < 1.35 - (d - r) / (FAR - r) * 1.1) trail(c, 5, t => [x + l * t, y + jit(.5)], 1.7); x += l + 2; } },
  mosaic: (c, r) => { for (let q = r * 1.08; q < FAR; q += U * 1.55) { const n = Math.round(TAU * q / (U * 1.9)), o = rnd(); for (let k = 0; k < n; k++) { const a = (k + o) / n * TAU, s = TAU / n, z = [[.06, .08], [.94, .08], [.94, .92], [.06, .92]].map(([u, v]) => pol(a + s * (u + jit(.1)), q + U * 1.55 * (v + jit(.09)))); if (!z.every(p => OK(...p))) continue; c.lineWidth = 1; c.beginPath(); z.forEach(p => c.lineTo(...p)); c.closePath(); c.stroke(); if (rnd() < .3) for (let t = .15; t < 1; t += .16) seg(c, z[0][0] + (z[1][0] - z[0][0]) * t, z[0][1] + (z[1][1] - z[0][1]) * t, z[3][0] + (z[2][0] - z[3][0]) * t, z[3][1] + (z[2][1] - z[3][1]) * t, .8, .2); } } },
  bolts: (c, r) => { for (let k = 0; k < 40; k++) { let a = k / 40 * TAU + jit(.05), q = r * 1.03, run = [pol(a, q)]; const end = r + (FAR - r) * (k % 2 ? .55 + rnd() * .3 : 1); while (q < end) { q += U * (.35 + rnd() * .6); a += jit(U * .75 / q); const p = pol(a, q); if (!OK(...p)) break; run.push(p); if (rnd() < .22) trail(c, 4, t => [p[0] + Math.cos(a + .6) * U * t * 1.4, p[1] + Math.sin(a + .6) * U * t * 1.4], 1); } for (let j = 1; j < run.length; j++) seg(c, ...run[j - 1], ...run[j], k % 2 ? 1.3 : 2.3, .2); } },
  scales: (c, r) => { for (let q = r * 1.1, k = 0; q < FAR; q += U * .85, k++) { const n = Math.round(TAU * q / (U * 1.5)); for (let j = 0; j < n; j++) { const a = (j + k % 2 / 2) / n * TAU, h = Math.PI / n; trail(c, 7, t => pol(a - h + 2 * h * t, q + Math.sin(t * Math.PI) * U * .75), 1.3); } } },
  bricks: (c, r) => { for (let q = r * 1.08, k = 0; q < FAR; q += U * 1.05, k++) { trail(c, Math.ceil(q / 4), t => pol(t * TAU, q + jit(.4)), 1.2); const n = Math.round(TAU * q / (U * 2.1)); for (let j = 0; j < n; j++) { const a = (j + k % 2 / 2) / n * TAU; trail(c, 3, t => pol(a, q + U * 1.05 * t), 1.2); if (rnd() < .2) for (let t = .2; t < .9; t += .2) trail(c, 3, s => pol(a + (.12 + s * .76) / n * TAU, q + U * 1.05 * t), .7); } } },
  ripples: (c, r) => { for (let k = 0; k < 9; k++) { const [x, y] = pol(k / 9 * TAU + jit(.2), r * 1.35 + rnd() * (FAR - r) * .7), m = 4 + rnd() * 6; for (let j = 1; j < m; j++) trail(c, 44, t => [x + Math.cos(t * TAU) * U * j * .62, y + Math.sin(t * TAU) * U * j * .62], 1.8 - j * .12); } },
  smoke: (c, r) => { for (let k = 0; k < 150; k++) { const a = rnd() * TAU, q = r * 1.1 + rnd() * (FAR - r), [x, y] = pol(a, q), s = rnd() < .5 ? -1 : 1, z = U * (.9 + rnd() * 1.5), b = rnd() * TAU; trail(c, 26, t => { const g = b + s * t * 7.5, m = z * (1 - t * .85); return [x + Math.cos(g) * m + Math.cos(a) * t * z, y + Math.sin(g) * m + Math.sin(a) * t * z]; }, 1.3); } },
  beams: (c, r) => { for (let k = 0; k < 28; k++) { const a = k / 28 * TAU, h = Math.PI / 28; for (const s of [-1, 1]) trail(c, 26, t => pol(a + s * h * .5, r * 1.04 + (FAR - r) * t), 1.3); if (k % 2) for (let q = r * 1.08; q < FAR; q += 7) trail(c, 4, t => pol(a - h * .45 + h * .9 * t, q), .8); } },
  rain: (c, r) => { for (let k = 0; k < 1100; k++) { const x = jit(FAR), y = jit(FAR), l = U * (.8 + rnd() * 1.9); trail(c, 4, t => [x - l * .3 * t, y + l * t], .8 + rnd() * .8); } },
  maze: (c, r) => { for (let q = r * 1.1; q < FAR; q += U * 1.05) for (let a = rnd(); a < TAU + .5;) { const l = (.8 + rnd() * 5) * U / q * 1.6; trail(c, Math.ceil(l * q / 5) + 2, t => pol(a + l * t, q), 2); if (rnd() < .6) trail(c, 3, t => pol(a + l, q + U * 1.05 * t), 2); a += l + U * .9 / q; } },
};

/* ---------- 每条路每一层用什么：序列8到序列0，“底纹 图案”，没有写的留空 ---------- */
const PLATES = {
  体魄: 'scales|dots bone|smoke heart|waves drop|ripples ring|cracks|rays chain|beams monk|rays figure',
  械武者: 'swirl fist|orbits gear|grid wrench|web figure|bricks mech|beams shield|rays wing|bolts gear|orbits mech',
  冥海: 'waves fish|waves coffin|waves ship|swirl chain',
  凝聚体: 'rays blob|ripples cell|orbits orb|dots cube|swirl star|contour orb|bolts atom|swirl|rays digit',
  剑客: 'rays sword|scales sword|smoke sword|swirl sword|contour sword|ripples sword|beams sword|dark sword|rays sword',
  变形学者: 'ripples mask|mosaic cube|contour shard|threads hand|mosaic face|contour blob|bricks banner|web =变|swirl =化',
  奥术师: 'smoke scroll|dots atom|orbits rune|rays star|grid node|ripples atom|swirl rune|bolts figure|orbits star',
  密院: 'beams speech|threads quill|swirl book|bricks figure|dark lock|web book|bricks door|grid tower|bricks tower',
  求道者: 'grid scroll|threads monk|maze foot|contour lantern|cracks tree|rays hammer|cracks sword',
  善人: 'rain coffin|threads leaf|smoke bowl|waves ship|rays monk|smoke lotus|web lotus',
  圣教军: 'beams kneel|rays cross|bricks shield|beams arrowhead|mosaic cross|scales lance|grid balance|beams star|rays sun',
  奇异电场: 'dots plus|web node|contour magnet|ripples node|bolts plus|dots atom|bolts coil|grid cube|bolts star',
  完美者: 'ripples =忆|beams stairs|orbits rune|bricks =名|contour hourglass|grid magnifier|dark door|threads heart|orbits ring',
  悖论: 'grid =是非|waves =？|dots =≈|rays turtle|threads scarecrow|swirl =真假|bricks door|ripples cat|maze infinity',
  怪谈: 'smoke mask|web quill|dots scroll|maze =律|dark hand|cracks skull|swirl rune|smoke house|dark =诡',
  收容者: 'grid lock|ripples head|bricks shield|contour plus|dots scroll|waves fork|beams eye|grid cube|threads lock',
  收藏家: 'bricks crate|grid gem|rays hammer|bricks book|web balance|grid vase|ripples key|scales gem|orbits crown',
  时光游商: 'ripples clock|rain hourglass|beams eye|waves crown|swirl clock|dark key|scales wing|scales eye|orbits coin',
  机械崇拜: 'web hand|grid wrench|cracks gear|rain digit|beams gear|rays lantern|bricks gear|orbits hex|rays gear',
  枪手: 'rays bullet|swirl bullet|waves feather|smoke bird|dots flame|grid bullet|dark target|cracks bullet|rays gun',
  游猎手: 'threads trap|dark figure|smoke bottle|dots skull|mosaic arrowhead|swirl foot|threads arrowhead',
  猎魔人: 'threads trap|ripples shield|cracks rune|dots foot|dark moon',
  践行者: 'rays fist|beams figure|bricks heart|beams mountain',
  梦宿: 'waves moon|threads moon|maze door|ripples cloud|smoke foot|smoke|swirl house|swirl eye|orbits moon',
  欺瞒: 'ripples card|threads mask|mosaic card|waves speech|rain quill|scales cloud|dots ring|mosaic mask|swirl mask',
  玩家: 'grid eye|grid crate|bricks =！|ripples heart||||' + '|grid dice',
  球: 'ripples ring|orbits orb|smoke orb|contour orb|mosaic orb|grid orb|web orb|rays polygon|ripples orb',
  秘宴: 'orbits plate|swirl tooth|swirl flame|web plate|dots bug|||beams bowl|rays chalice',
  绳匠: 'swirl knot|threads spool|grid knot|threads puppet|waves needle|cracks spool||threads scissors|',
  虚拟术士: 'bricks cylinder|rain digit|grid ghost|web bug|mosaic cube|dots figure|ripples virus|beams digit|orbits digit',
  虚空: 'contour foot|rays rune|ripples door|dark bug|swirl door|orbits star|grid star|web cube|dark star',
  诡镜: 'grid mirror|contour heart|beams shard|ripples figure|cracks mirror|grid figure|mosaic mask|orbits mirror|web mirror',
  逐焰者: 'smoke flame|rays flame|swirl flame|smoke figure|bricks flame|waves flame|beams torch|orbits star|rays sun',
  降灵巫妖: 'bricks skull|smoke ghost|web rune|dots bug',
  隐秘监视: 'cracks eye|grid camera|scales eye|beams prism|orbits eye|web camera|rays eye|dots eye|swirl eye',
  集群: 'rain figure|beams torch|web node|bricks shield|ripples tower|dots figure|grid node|orbits figure|web figure',
  面向对象: 'bricks cube|web window|mosaic window',
  黑物: 'dark figure|rays lantern|dots candle|dark candle|smoke blob|dark paw|scales drop|dark closedeye|dark',
};
// 新写的路还没有配图时，按层数轮着用底纹，图案用起点洞口的那一种
const SPARE = ['waves', 'grid', 'swirl', 'contour', 'bricks', 'web', 'beams', 'orbits', 'rays'];

/* ---------- 摆开图案：越往里图案越大、越少 ---------- */
const ARRANGE = { // [大小, 圈距, 间距, 最多几圈]
  8: [1.1, 3.4, 2.9, 9], 7: [1.35, 3.6, 3.1, 9], 6: [1.6, 3.8, 3.4, 2], 5: [1.25, 5.4, 2.9, 9], 4: [2, 4.2, 3.1, 2],
  3: [1.45, 3.7, 4.4, 9], 2: [2.3, 4.2, 3, 2], 1: [2.7, 5, 3.3, 1], 0: [1.5, 3.6, 3, 9],
};
function drawPlate(c, r, road, n, start) {
  const [field, glyph] = (PLATES[road]?.split('|')[8 - n] || SPARE[8 - n]).split(' '), known = PLATES[road]?.split('|')[8 - n];
  const base = U, ok = OK, alpha = c.globalAlpha, spots = [], [size, gap, wide, most] = ARRANGE[n];
  const draw = glyph?.[0] === '=' ? letters(glyph.slice(1)) : G[glyph];
  if (draw) for (let k = 0, q = r * 1.1 + base * size * 1.25; k < most && q < FAR; k++, q += gap * size * base * .8) {
    const m = Math.max(5, Math.floor(TAU * q / (wide * size * base)));
    for (let j = 0; j < m; j++) { const a = (j + k % 2 / 2) / m * TAU - Math.PI / 2, [x, y] = pol(a, q), z = size * base * 1.15; if ([[0, 0], [z, 0], [-z, 0], [0, z], [0, -z]].every(([u, v]) => ok(x + u, y + v))) spots.push([x, y, a, j + k]); }
  }
  // 图案周围留白，底纹绕开
  const cell = size * base * 2.6, map = new Map(); for (const s of spots) { const id = Math.floor(s[0] / cell) + ',' + Math.floor(s[1] / cell); (map.get(id) ?? map.set(id, []).get(id)).push(s); }
  const near = (x, y) => { const i = Math.floor(x / cell), j = Math.floor(y / cell); for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++) for (const s of map.get(a + ',' + b) ?? []) if (Math.hypot(x - s[0], y - s[1]) < size * base * 1.22) return true; return false; };
  OK = (x, y) => ok(x, y) && Math.hypot(x, y) > r * 1.01 && !near(x, y);
  c.globalAlpha = alpha * .58; F[field](c, r); OK = ok; c.globalAlpha = alpha;
  if (!known) motif(start)(c, r);
  U = base * size; for (const [x, y, a, k] of spots) { c.save(); c.translate(x, y); c.rotate(a + Math.PI / 2); draw(c, k); c.restore(); } U = base;
}
