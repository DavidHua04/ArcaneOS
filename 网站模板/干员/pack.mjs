// 读 明日方舟干员.md，写成 网站/干员/data.js。由根目录的 build.mjs 调用
import fs from 'node:fs';
const text = fs.readFileSync(new URL('../../明日方舟干员.md', import.meta.url), 'utf8').replace(/\r/g, ''), isGrid = l => /^ *[X0]+ *$/.test(l);
const ops = text.split(/^## /m).slice(1).map(part => {
  const blocks = part.split(/^### /m).slice(1).map(b => {
    const lines = b.split('\n'), title = lines.shift().trim(), body = [];
    for (const l of lines) {
      if (/^---\s*$/.test(l) || !l.trim()) continue;
      const last = body.at(-1);
      if (isGrid(l)) { if (last?.grid) last.grid.push(l.trimEnd()); else body.push({ grid: [l.trimEnd()] }); } else body.push({ text: l.trim() });
    }
    return { title, body };
  });
  const stats = {}; let range = null, rangeText = '';
  const at = blocks.findIndex(b => b.title === '属性'), attr = at < 0 ? { body: [] } : blocks.splice(at, 1)[0];
  for (const b of attr.body) {
    if (b.grid) { range = b.grid; continue; }
    const [, k, v] = b.text.match(/^(.+?)：(.*)$/) ?? [];
    if (/范围/.test(k)) rangeText = v; else if (k) stats[k] = v;
  }
  return { name: part.split('\n')[0].trim(), stats, range, rangeText, blocks };
});
const max = {};
for (const k of ['生命上限', '攻击力', '防御力', '法术抗性']) max[k] = Math.max(1, ...ops.map(o => +o.stats[k] || 0));
const art = new URL('图/', import.meta.url), have = fs.existsSync(art) ? fs.readdirSync(art) : [];
export const images = have.filter(f => ops.some(o => f === o.name + '.webp'));
export const data = `const OPS = ${JSON.stringify(ops)};\nconst MAX = ${JSON.stringify(max)};\nconst PICS = ${JSON.stringify(images.map(f => f.slice(0, -5)))};\n`;
export const report = `${ops.length}个干员，${images.length}个有立绘`;
