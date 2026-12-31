// 从 咒术.md 算出每张札的内容、大小和位置，写成 网站/咒术/data.js。由根目录的 build.mjs 调用
// 每张札贴在哪里记在 spots.json：电脑和手机各一面。旧的不动，新的从墙脚找空隙，填不下墙再往下长
import fs from 'node:fs';
const file = f => new URL(f, import.meta.url), TRY = +(process.env.TRY ?? 0); // TRY=250：假装多了250个，只看效果，不记位置
const text = fs.readFileSync(file('../../咒术.md'), 'utf8').replace(/\r/g, '');
const clean = s => s.split('\n').map(l => l.trim().replace(/^`(.*)`$/, '$1')).filter(l => l && !/^-+$/.test(l));
const spells = text.split(/^## /m).slice(1).map(block => {
  const [head, ...parts] = block.split(/^### /m), [title, ...rest] = head.split('\n'), m = /^(\d+)\.\s*(.+)$/.exec(title.trim());
  const subs = parts.map(p => { const [t, ...b] = p.split('\n'), [, kind, name = ''] = /^(\S+?)(?:\s*-\s*(.+))?$/.exec(t.trim()) ?? [0, t.trim()]; return { kind, name, text: clean(b.join('\n')) }; }).filter(s => s.name || s.text.length);
  return { no: m?.[1] ?? '', name: m?.[2] ?? title.trim(), text: clean(rest.join('\n')), more: subs.filter(s => s.kind !== '领域展开'), domains: subs.filter(s => s.kind === '领域展开') };
});
const real = spells.length; for (let i = 0; i < TRY; i++) spells.push({ ...spells[(i * 7) % real] });

/* ---------- 拼音首字母 ---------- */
const order = new Intl.Collator('zh-CN-u-co-pinyin'), FIRST = [...'阿八嚓哒妸发旮哈讥咔垃妈拏噢妑七呥扨它穵夕丫帀'], LETTER = 'abcdefghjklmnopqrstwxyz';
const POLY = { 长: 'cz', 重: 'zc', 行: 'xh', 降: 'jx', 调: 'dt', 乐: 'ly', 藏: 'cz', 弹: 'dt', 单: 'ds', 还: 'hf', 会: 'hk', 传: 'cz', 朝: 'cz', 恶: 'ew', 省: 'sx', 盛: 'sc', 曾: 'zc', 宿: 'sx', 率: 'ls', 参: 'cs', 差: 'c', 召: 'z', 解: 'j', 术: 's' };
const initial = ch => { if (/[a-z0-9]/i.test(ch)) return ch.toLowerCase(); if (!/\p{Script=Han}/u.test(ch)) return ''; if (POLY[ch]) return POLY[ch]; let k = 0; while (k < 22 && order.compare(FIRST[k + 1], ch) <= 0) k++; return LETTER[k]; };

/* ---------- 札的大小跟着字数走 ---------- */
const GRAIN = 4; // 一个小号字宽合几格
const columns = name => { const out = []; for (const p of name.split('，').map(q => [...q.replace(/["“”]/g, '')])) { const m = Math.ceil(p.length / Math.ceil(p.length / 6)); for (let k = 0; k < p.length; k += m) out.push(p.slice(k, k + m)); } return out; };
const seen = {};
for (const s of spells) {
  const size = [s, ...s.more, ...s.domains].flatMap(m => m.text).join('').length, cols = columns(s.name), rows = Math.max(2, ...cols.map(c => c.length));
  s.f = size <= 60 ? 1 : size <= 170 ? 1.22 : size <= 300 ? 1.6 : size <= 560 ? 2.2 : 3; s.pic = s.f >= 1.6 ? s.f * 1.5 : 0;
  s.gw = Math.ceil((cols.length * 1.12 + .62) * s.f * GRAIN); s.gh = Math.ceil((rows * 1.1 + .84) * s.f * GRAIN + s.pic * GRAIN);
  s.py = [s.name, ...s.domains.map(d => d.name)].map(n => [...n].map(initial).filter(Boolean)); seen[s.name] = (seen[s.name] ?? 0) + 1; s.key = s.name + (seen[s.name] > 1 ? '#' + seen[s.name] : '');
}

/* ---------- 贴 ---------- */
class Wall {
  constructor(cols, rows) { Object.assign(this, { cols, rows, used: new Uint8Array(cols * rows), at: [] }); }
  take(x, y, w, h) { for (let j = y; j < y + h; j++) this.used.fill(1, j * this.cols + x, j * this.cols + x + w); }
  free(x, y, w, h) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (this.used[j * this.cols + i]) return false; return true; }
  grow(h) { const old = this.used; this.rows += h; this.used = new Uint8Array(this.cols * this.rows); this.used.set(old); }
  // 离 (tx,ty) 越近越好，贴着别的札更好
  place(i, tx, ty) {
    const s = spells[i], { cols, rows, used } = this; let best = 1e9, at = null;
    for (let y = 0; y + s.gh <= rows; y++) { const dy = Math.abs(y - ty) * 1.2; if (dy >= best) continue; for (let x = 0; x + s.gw <= cols; x++) { const d = dy + Math.abs(x - tx) * .12 + (y ? used[(y - 1) * cols + x] ? 0 : 5 : 0) + (x ? used[y * cols + x - 1] ? 0 : 5 : 0); if (d < best && this.free(x, y, s.gw, s.gh)) { best = d; at = [x, y]; } } }
    if (at) { this.take(...at, s.gw, s.gh); this.at[i] = at; } return at;
  }
}
const saved = fs.existsSync(file('spots.json')) ? JSON.parse(fs.readFileSync(file('spots.json'), 'utf8')) : {}, walls = {}, added = new Set();
for (const [kind, cols] of [['wide', 220], ['slim', 83]]) {
  const old = saved[kind]; let wall;
  if (old) {
    wall = new Wall(old.cols, old.rows); const late = [];
    spells.forEach((s, i) => { const p = old.spots[s.key]; if (p && p[2] === s.gw && p[3] === s.gh) { wall.at[i] = [p[0], p[1]]; wall.take(...p); } else late.push([i, p]); }); // 字数变了、换了大小的，在原处附近重贴
    for (const [i, p] of late) { while (!wall.place(i, p?.[0] ?? i * 37 % cols, p?.[1] ?? wall.rows)) wall.grow(spells[i].gh); added.add(spells[i].name); }
  } else { // 第一次：编号从上到下，先贴大张，再用小张补空
    const big = spells.map((s, i) => i).sort((a, b) => spells[b].gw * spells[b].gh - spells[a].gw * spells[a].gh || a - b), area = spells.reduce((a, s) => a + s.gw * s.gh, 0) / cols;
    const fit = rows => { const w = new Wall(cols, rows); for (const i of big) if (!w.place(i, i * 37 % cols, i / spells.length * rows - spells[i].gh / 2)) return null; return w; };
    let lo = Math.floor(area), hi = Math.ceil(area * 1.5); wall = fit(hi); while (hi - lo > 2) { const mid = lo + hi >> 1, w = fit(mid); if (w) { hi = mid; wall = w; } else lo = mid; }
  }
  walls[kind] = wall;
}
if (!TRY) fs.writeFileSync(file('spots.json'), JSON.stringify(Object.fromEntries(Object.entries(walls).map(([k, w]) => [k, { cols: w.cols, rows: w.rows, spots: Object.fromEntries(spells.map((s, i) => [s.key, [...w.at[i], s.gw, s.gh]])) }]))).replace(/\],"/g, '],\n"') + '\n');
export const data = 'const WALLS = ' + JSON.stringify(Object.fromEntries(Object.entries(walls).map(([k, w]) => [k, { cols: w.cols, rows: w.rows, at: w.at }]))) + ';\nconst SPELLS = ' + JSON.stringify(spells) + ';\n';
export const report = (spells.length + '个咒术，墙高 ' + walls.wide.rows + ' / ' + walls.slim.rows + ' 格。新贴或重贴：' + (added.size > 20 ? added.size + '张' : [...added].join('、') || '无'));
