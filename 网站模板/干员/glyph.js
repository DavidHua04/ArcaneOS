// 职业与技能的图标（100 见方，evenodd），以及立在场上的牌
const JOBS = {
  先锋: 'M18 92V8H30V92ZM36 12H90L73 31L90 50H36Z',
  近卫: 'M86 6L94 14L91 35L47 71L29 53L65 9ZM20 52L48 80L40 88L32 80L16 95L5 84L20 68L12 60Z',
  重装: 'M50 5L89 17V52L50 95L11 52V17ZM50 20L25 28V46L50 74L75 46V28ZM44 33H56V56H44Z',
  狙击: 'M46 3H54V26H46ZM46 74H54V97H46ZM3 46H26V54H3ZM74 46H97V54H74ZM50 15L85 50L50 85L15 50ZM50 29L29 50L50 71L71 50ZM44 44H56V56H44Z',
  术师: 'M50 3L68 39L50 57L32 39ZM27 46L44 63L36 95L6 67ZM73 46L94 67L64 95L56 63Z',
  医疗: 'M37 7H63V37H93V63H63V93H37V63H7V37H37Z',
  辅助: 'M50 4L96 50L50 96L4 50ZM50 21L21 50L50 79L79 50ZM50 35L65 50L50 65L35 50Z',
  特种: 'M61 3L76 18L41 61L29 49ZM25 54L46 75L34 79L21 95L5 79L21 66ZM70 39L95 64L81 70L75 95L57 77L64 59Z',
  策士: 'M45 95L5 42L24 21ZM50 95L33 13H67ZM55 95L76 21L95 42Z',
};
const jobOf = op => op.stats.职业.slice(0, 2);
const CARD = { w: 512, h: 768 };
const HEAVY = '900 {}px "Source Han Sans SC","Noto Sans SC","HarmonyOS Sans SC","Microsoft YaHei",sans-serif';
const NUM = '700 {}px Bahnschrift,"DIN Alternate","Roboto Condensed","Arial Narrow",sans-serif';
const font = (f, s) => f.replace('{}', s);

// 三个人各有一幅牌面，其余的人用职业徽记
const FACES = {
  罪偶(g) {
    g.lineWidth = 3; g.strokeStyle = '#dfe3e6';
    const bar = (x, y, a, l) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#eef0f1'; g.beginPath(); g.moveTo(-l, -9); g.lineTo(l, -13); g.lineTo(l + 16, 0); g.lineTo(l, 13); g.lineTo(-l, 9); g.lineTo(-l - 16, 0); g.fill(); g.restore(); };
    const joint = (x, y, s, c = '#eef0f1') => { g.fillStyle = c; g.beginPath(); g.moveTo(x, y - s * 1.5); g.lineTo(x + s, y); g.lineTo(x, y + s * 2.1); g.lineTo(x - s, y); g.fill(); g.fillStyle = 'rgba(12,14,16,.45)'; g.beginPath(); g.moveTo(x, y - s * 1.5); g.lineTo(x + s, y); g.lineTo(x, y + s * 2.1); g.fill(); };
    const ends = [[96, 390, 22], [176, 300, 18], [262, 452, 34], [348, 270, 18], [430, 410, 24]], tops = [[110, 150], [190, 132], [262, 118], [338, 100], [414, 84]];
    ends.forEach(([x, y], i) => { g.beginPath(); g.moveTo(...tops[i]); g.lineTo(x, y); g.stroke(); });
    bar(262, 118, -.215, 190); bar(262, 118, 1.2, 74);
    ends.forEach(([x, y, s]) => joint(x, y, s));
    g.strokeStyle = 'rgba(223,227,230,.35)'; g.beginPath(); g.moveTo(96, 430); g.lineTo(262, 372); g.lineTo(430, 456); g.stroke();
  },
  关钏(g) {
    g.save(); g.translate(262, 330); g.rotate(-.5);
    g.fillStyle = '#c9ced2'; g.fillRect(-9, 60, 18, 420);
    g.fillStyle = '#eef0f1'; g.beginPath(); g.moveTo(-20, 92); g.bezierCurveTo(-150, 10, -160, -170, -40, -330); g.bezierCurveTo(-84, -180, -40, -70, 40, -20); g.lineTo(64, 34); g.lineTo(22, 92); g.fill();
    g.fillStyle = 'rgba(12,14,16,.5)'; g.beginPath(); g.moveTo(-20, 92); g.bezierCurveTo(-116, 10, -130, -160, -40, -330); g.bezierCurveTo(-100, -170, -62, -50, 22, 10); g.lineTo(22, 92); g.fill();
    g.fillStyle = '#eef0f1'; g.beginPath(); g.moveTo(-34, 96); g.lineTo(36, 96); g.lineTo(22, 124); g.lineTo(-22, 124); g.fill();
    g.restore();
    g.strokeStyle = 'rgba(238,240,241,.5)'; g.lineWidth = 3;
    for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(470 + i * 26, 60, 420 + i * 22, 2.3, 2.95 - i * .1); g.stroke(); }
  },
  里兹(g) {
    g.fillStyle = '#eef0f1'; g.beginPath(); g.moveTo(60, 84); g.lineTo(214, 58); g.lineTo(214, 520); g.lineTo(60, 520); g.fill();
    g.fillStyle = 'rgba(12,14,16,.5)'; g.beginPath(); g.moveTo(154, 68); g.lineTo(214, 58); g.lineTo(214, 520); g.lineTo(154, 520); g.fill();
    g.fillStyle = '#16191c'; for (const y of [150, 290, 430]) g.fillRect(60, y, 94, 7);
    const r = rng(5); for (let i = 0; i < 26; i++) { const x = 226 + (i % 6) * 48 + r() * 18, y = 120 + (i / 6 | 0) * 88 + r() * 44, s = 38 - (i % 6) * 3; g.fillStyle = i % 5 ? '#c8242f' : '#f0505a'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + s * 1.7, y - s * .52); g.lineTo(x + s * 1.25, y); g.lineTo(x + s * 1.7, y + s * .52); g.fill(); }
  },
};
function rng(seed) { let a = seed * 2654435761 >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

const TONE = { w: '#eef1f2', g: '#7f8a91', k: '#1b1f22' };
function paintIcon(g, layers) { for (const p of layers) { g.save(); g.translate(p.x, p.y); g.rotate(p.r * Math.PI / 180); g.scale(p.s, p.s); g.fillStyle = TONE[p.c]; g.fill(new Path2D(p.d), 'evenodd'); g.restore(); } }
// 牌面用第三个技能的图标；画了立绘的人直接用立绘
const lastSkill = op => { const b = op.blocks.filter(b => /^技能/.test(b.title)), i = b.length - 1; return b[i] ? iconOf(op, titleOf(b[i]), i + 1) : null; };
const titleOf = b => b.title.split(' - ').slice(1).join(' - ').trim() || b.title.replace(/ -\s*$/, '').split(' - ')[0].trim();
function drawCard(op, img) {
  const c = document.createElement('canvas'), { w, h } = CARD; c.width = w; c.height = h;
  const g = c.getContext('2d'), shape = new Path2D('M14 14H424L498 88V754H70L14 698Z'), icon = new Path2D(JOBS[jobOf(op)] ?? JOBS.近卫);
  if (img) { const s = Math.max(w / img.width, 640 / img.height); g.drawImage(img, (w - img.width * s) / 2, 650 - img.height * s, img.width * s, img.height * s); g.fillStyle = '#0a0b0d'; g.beginPath(); g.moveTo(0, 628); g.lineTo(w, 606); g.lineTo(w, 748); g.lineTo(60, 762); g.lineTo(0, 708); g.fill(); }
  else {
    g.save(); g.clip(shape);
    const bg = g.createLinearGradient(0, 0, w, h); bg.addColorStop(0, '#30363b'); bg.addColorStop(.55, '#1a1d20'); bg.addColorStop(1, '#0e1012'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,.045)'; for (let i = -3; i < 9; i++) { g.beginPath(); g.moveTo(i * 130, h); g.lineTo(i * 130 + 330, 0); g.lineTo(i * 130 + 380, 0); g.lineTo(i * 130 + 50, h); g.fill(); }
    const face = lastSkill(op);
    if (FACES[op.name]) FACES[op.name](g); else { g.save(); g.translate(76, 116); g.scale(3.86, 3.86); if (face) paintIcon(g, face); else { g.fillStyle = TONE.w; g.fill(icon, 'evenodd'); } g.restore(); }
    g.fillStyle = '#0a0b0d'; g.beginPath(); g.moveTo(0, 566); g.lineTo(w, 536); g.lineTo(w, h); g.lineTo(0, h); g.fill();
    g.save(); g.translate(30, 34); g.scale(.66, .66); g.fillStyle = '#f4f6f7'; g.fill(icon, 'evenodd'); g.restore();
  }
  g.fillStyle = '#f4f6f7'; g.textAlign = 'left'; g.textBaseline = 'middle'; const mid = img ? 684 : 656;
  const n = op.name, wide = [...n].reduce((s, ch) => s + (/[\x00-\xff]/.test(ch) ? .58 : 1), 0);
  if (wide > 5 && !img) { const chars = [...n], m = Math.ceil(chars.length / 2); g.font = font(HEAVY, Math.min(84, 440 / m)); g.fillText(chars.slice(0, m).join(''), 42, 608); g.fillText(chars.slice(m).join(''), 42, 694); }
  else { const s = Math.min(img ? 116 : 150, 446 / wide); g.font = font(HEAVY, s); g.fillText(n, 36, mid); }
  if (!img) { g.restore(); g.lineWidth = 7; g.strokeStyle = '#f0f2f3'; g.stroke(shape); }
  return c;
}
function drawName(name) {
  const c = document.createElement('canvas'), g = c.getContext('2d'), chars = [...name], cjk = !/^[\x00-\x7f]+$/.test(name), S = chars.length > 5 ? 200 : 300;
  if (cjk) { c.width = S * 1.04; c.height = S * chars.length * .98; g.font = font(HEAVY, S); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; chars.forEach((ch, i) => g.fillText(ch, c.width / 2, S * .98 * (i + .5) + S * .03)); }
  else { g.font = font(HEAVY, S); const w = g.measureText(name).width; c.width = S * 1.04; c.height = w + 20; g.font = font(HEAVY, S); g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.translate(c.width / 2, 10); g.rotate(Math.PI / 2); g.fillText(name, 0, 0); }
  return c;
}
